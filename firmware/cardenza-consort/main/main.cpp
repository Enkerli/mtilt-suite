// SPDX-License-Identifier: GPL-3.0-only
// Consort for the Cardenza: play a line over chords, then hear it arranged for a sax soli, a barbershop quartet or an
// SATB choir, in three versions, looping; keep the one you like and the arranger learns your taste. The suite's
// arranger (mvane yard's C port of it, components/mvane-core) on the board, Clair (packages/clair/cpp) as the sound.
//
// The keys (keyboard/legends.h; HOME stays the system menu's):
//   z x c v b n m        a chord on each degree of the mode (held: it sounds; voiced close, led from the last one)
//   a s d f g ... '      the melody, the mode's degrees from its tonic (C4 in C); q w e ... \ an octave up
//   shift (held)         the melody a semitone up
//   ok                   take: the last phrase (what followed the last silence of 1.5 s) becomes the take, and loops
//   space                the take: play, stop
//   1 2 3                arrange it for a sax soli, a barbershop quartet, an SATB choir;  4  as played
//   5 6 7                version 1, 2, 3;  8  keep the version heard (the taste learns from it)
//   9 0                  tempo down, up (the chords are read in spans of two beats);  tab  tap the tempo
//   - =                  the key down, up;  opt  the mode;  ctrl  chords of three or four voices
//   alt                  tuned (each chord the section strikes, one harmonic series) or equal temperament
//   , /                  the sound (Clair's six);  del  forget the take;  esc  stop, all notes off
// USB MIDI in is played and kept in the history too (an MPE controller's channels as they come).
//
// Three tasks: this one (keys, lights, screen, the history, arranging and the loop, at 100 Hz) and two that render
// the synth (core 1 and core 0, block by block). Everything for the synth reaches it through a queue; the audio task
// reads USB MIDI itself and hands what it heard back for the history.

#include <algorithm>
#include <atomic>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstring>

#include <driver/i2s_std.h>
#include <esp_app_desc.h>
#include <esp_heap_caps.h>
#include <esp_log.h>
#include <esp_timer.h>
#include <freertos/FreeRTOS.h>
#include <freertos/queue.h>
#include <freertos/task.h>

#include "audio/audio.h"
#include "cardenzaHAL.h"
#include "display/display.h"
#include "display/presenter.h"
#include "keyboard/keyboard.h"
#include "keyboard/led_light.h"
#include "keyboard/legends.h"
#include "storage/settings_file.h"
#include "storage/storage.h"
#include "usb/usb.h"

#include "Clair.hpp"
#include "Consort.hpp"
#include "font5x7.h"
#include "UsbAudio.hpp"
#include "CardTask.hpp"

namespace {

namespace Audio = CardenzaHAL::Audio;
namespace Display = CardenzaHAL::Display;
namespace Keyboard = CardenzaHAL::Keyboard;
namespace Storage = CardenzaHAL::Storage;
namespace USB = CardenzaHAL::USB;

constexpr char kTag[] = "consort";

uint32_t NowMs() { return static_cast<uint32_t>(esp_timer_get_time() / 1000); }

// ---- The audio side (Clair's firmware's, with USB MIDI handed back for the history) ------------------------------

constexpr double kRate = 44100;
constexpr int kPolyphony = 10;      // a section's five parts and what is played over them
constexpr int kBlock = 128;         // frames a block: 2.9 ms
constexpr uint8_t kPanic = 0xFF;    // our own message: everything silent at once

struct Event
{
    uint8_t data[3];
    uint8_t size;
};

struct Heard
{
    uint32_t ms;
    uint8_t data[3];
};

QueueHandle_t g_events = nullptr;   // to the synth
QueueHandle_t g_heard = nullptr;    // from USB MIDI, for the history
clair::Synth* g_synth = nullptr;    // made in app_main: its constructor computes in floating point
static_assert(kBlock == clair::Synth::kBlock, "blocks of the synth's own size");

TaskHandle_t g_audioTask = nullptr;
TaskHandle_t g_voiceTask = nullptr;
float g_otherLeft[kBlock], g_otherRight[kBlock];

void VoiceTask(void*)
{
    for (;;)
    {
        ulTaskNotifyTake(pdTRUE, portMAX_DELAY);
        g_synth->renderVoices(1, 2, g_otherLeft, g_otherRight);
        xTaskNotifyGive(g_audioTask);
    }
}

void RenderBlock(float* left, float* right)
{
    g_synth->beginBlock();
    xTaskNotifyGive(g_voiceTask);
    g_synth->renderVoices(0, 2, left, right);
    ulTaskNotifyTake(pdTRUE, portMAX_DELAY);
    g_synth->endBlock(left, right, g_otherLeft, g_otherRight);
}

std::atomic<int> g_patch{clair::kAirChoir};
std::atomic<int> g_voices{0};
std::atomic<int> g_loadPermille{0};
std::atomic<int> g_peakLoadPermille{0};
std::atomic<uint8_t> g_sounding[128];   // notes held, from every source (the lights and the screen)

void Send(uint8_t status, uint8_t a = 0, uint8_t b = 0)
{
    const Event event{{status, a, b}, static_cast<uint8_t>((status & 0xE0) == 0xC0 ? 2 : 3)};
    if (g_events != nullptr) xQueueSend(g_events, &event, 0);
}

int BytesOfUsbMidi(uint8_t cin)
{
    switch (cin & 0x0F)
    {
    case 0x8: case 0x9: case 0xA: case 0xB: case 0xE: return 3;
    case 0xC: case 0xD: return 2;
    default: return 0;
    }
}

void Handle(const uint8_t* data, int size)
{
    if (size <= 0) return;
    if (data[0] == kPanic)
    {
        g_synth->panic();
        for (auto& n : g_sounding) n.store(0, std::memory_order_relaxed);
        return;
    }
    const int op = data[0] >> 4;
    if (op == 0xC)
    {
        const int patch = data[1] % clair::kSoundCount;
        g_synth->setPatch(clair::bank(patch));
        g_patch.store(patch, std::memory_order_relaxed);
        return;
    }
    if (size >= 3 && (op == 0x9 || op == 0x8))
    {
        auto& count = g_sounding[data[1] & 0x7F];
        const uint8_t now = count.load(std::memory_order_relaxed);
        if (op == 0x9 && data[2] > 0) count.store(now < 255 ? now + 1 : now, std::memory_order_relaxed);
        else if (now > 0) count.store(now - 1, std::memory_order_relaxed);
    }
    if (op == 0xB && size >= 3 && (data[1] == 120 || data[1] == 123))
        for (auto& n : g_sounding) n.store(0, std::memory_order_relaxed);
    g_synth->midi(data, size);
}

void AudioTask(void*)
{
    i2s_chan_handle_t tx = Audio::GetTxChannel();
    static float left[kBlock], right[kBlock];
    static int16_t pcm[kBlock * 2];
    const int64_t blockUs = static_cast<int64_t>(kBlock * 1e6 / kRate);
    float load = 0;
    for (;;)
    {
        Event event;
        while (xQueueReceive(g_events, &event, 0) == pdTRUE) Handle(event.data, event.size);
        uint8_t packet[4];
        for (int i = 0; i < 32 && USB::MidiRead(packet); ++i)
        {
            const int size = BytesOfUsbMidi(packet[0]);
            Handle(packet + 1, size);
            if (size >= 2 && (packet[1] & 0xF0) != 0xC0)   // the history keeps what is played, not changes of sound
            {
                const Heard heard{NowMs(), {packet[1], packet[2], size == 3 ? packet[3] : uint8_t{0}}};
                xQueueSend(g_heard, &heard, 0);
            }
        }

        const int64_t start = esp_timer_get_time();
        RenderBlock(left, right);
        for (int i = 0; i < kBlock; ++i)
        {
            pcm[2 * i] = static_cast<int16_t>(std::lrintf(left[i] * 32767.0f));
            pcm[2 * i + 1] = static_cast<int16_t>(std::lrintf(right[i] * 32767.0f));
        }
        const int permille = static_cast<int>((esp_timer_get_time() - start) * 1000 / blockUs);
        load += (permille - load) * 0.02f;
        g_loadPermille.store(static_cast<int>(load), std::memory_order_relaxed);
        if (permille > g_peakLoadPermille.load(std::memory_order_relaxed)) g_peakLoadPermille.store(permille, std::memory_order_relaxed);
        g_voices.store(g_synth->liveCount(), std::memory_order_relaxed);

        cardenza::UsbAudioExchange(pcm, sizeof(pcm) / (2 * sizeof(int16_t)));   // the computer records it, and plays along
        std::size_t written = 0;
        i2s_channel_write(tx, pcm, sizeof(pcm), &written, portMAX_DELAY);
    }
}

// ---- The arranger ------------------------------------------------------------------------------------------------

consort::Engine g_engine;

void ToSynth(void*, uint8_t status, uint8_t d1, uint8_t d2) { Send(status, d1, d2); }

/** Played live: sounds, and goes into the history. */
void Play(uint8_t status, uint8_t d1, uint8_t d2)
{
    Send(status, d1, d2);
    g_engine.Heard(NowMs(), status, d1, d2);
}

// ---- The keys ----------------------------------------------------------------------------------------------------

constexpr int kChordRow = 3, kChordLeft = 3, kChordCount = 7;   // z .. m
constexpr int kHomeRow = 2, kHomeLeft = 2, kHomeCount = 11;     // a .. '
constexpr int kUpperRow = 1, kUpperLeft = 1, kUpperCount = 13;  // q .. \ (an octave over the home row)
constexpr int kMelodyVelocity = 100, kChordVelocity = 72;
constexpr int kTempoMin = 50, kTempoMax = 200;

/** The melody's degree on a key, or -1000 (not a melody key). */
int MelodyDegree(int x, int y)
{
    if (y == kHomeRow && x >= kHomeLeft && x < kHomeLeft + kHomeCount) return x - kHomeLeft;
    if (y == kUpperRow && x >= kUpperLeft && x < kUpperLeft + kUpperCount) return 7 + x - kUpperLeft;
    return -1000;
}

int ChordDegree(int x, int y) { return y == kChordRow && x >= kChordLeft && x < kChordLeft + kChordCount ? x - kChordLeft : -1; }

struct State
{
    int tonic = 0;           // pitch class
    int mode = 0;            // consort::kModes
    int bpm = 100;
    bool fourVoices = true;  // chords of four voices over the bass (else three)
    bool tuned = true;
    int patch = clair::kAirChoir;
    bool sharp = false;
    chord_voicing lastChord{};
    consort::Chord chordOf[Keyboard::KEY_COUNT + 1];   // what each chord key sounds
    int8_t sent[Keyboard::KEY_COUNT + 1];              // the melody note each key sounds (-1: none)
    bool held[Keyboard::KEY_COUNT + 1] = {};
    uint32_t lastTap = 0;
    char toast[40] = {};
    uint32_t toastUntil = 0;
    State() { std::fill(std::begin(sent), std::end(sent), static_cast<int8_t>(-1)); }
};

void Say(State& s, const char* text, uint32_t ms = 2500)
{
    std::snprintf(s.toast, sizeof s.toast, "%s", text);
    s.toastUntil = NowMs() + ms;
}

void SaveTaste()
{
    if (!Storage::IsMounted()) return;
    Storage::SettingsFile& settings = Storage::AppSettings();
    char key[8];
    for (int f = 0; f < ARR_NFEAT; ++f)
    {
        std::snprintf(key, sizeof key, "t%d", f);
        settings.SetInt(key, g_engine.TasteAt(f));
    }
    settings.SetInt("picks", g_engine.Picks());
}

void Save(const State& s)
{
    if (!Storage::IsMounted()) return;
    Storage::SettingsFile& settings = Storage::AppSettings();
    settings.SetInt("tonic", s.tonic);
    settings.SetInt("mode", s.mode);
    settings.SetInt("bpm", s.bpm);
    settings.SetInt("voices", s.fourVoices ? 4 : 3);
    settings.SetInt("tuned", s.tuned ? 1 : 0);
    settings.SetInt("patch", s.patch);
}

void Load(State& s)
{
    if (!Storage::IsMounted()) return;
    const Storage::SettingsFile& settings = Storage::AppSettings();
    s.tonic = settings.GetInt("tonic", 0, 0, 11);
    s.mode = settings.GetInt("mode", 0, 0, consort::kModeCount - 1);
    s.bpm = settings.GetInt("bpm", 100, kTempoMin, kTempoMax);
    s.fourVoices = settings.GetInt("voices", 4, 3, 4) == 4;
    s.tuned = settings.GetInt("tuned", 1, 0, 1) == 1;
    s.patch = settings.GetInt("patch", clair::kAirChoir, 0, clair::kSoundCount - 1);
    char key[8];
    for (int f = 0; f < ARR_NFEAT; ++f)
    {
        std::snprintf(key, sizeof key, "t%d", f);
        g_engine.SetTasteAt(f, static_cast<int16_t>(settings.GetInt(key, 0, -32767, 32767)));
    }
    g_engine.SetPicks(settings.GetInt("picks", 0, 0, 1000000));
}

uint32_t BeatMs(const State& s) { return 60000u / static_cast<uint32_t>(s.bpm); }

void ArrangeFor(State& s, int section)
{
    if (!g_engine.HasTake())
    {
        Say(s, "PLAY, THEN OK TO TAKE");
        return;
    }
    const int r = g_engine.Arrange(section, BeatMs(s));
    if (r == ART_ERR_NO_CHORDS) Say(s, "NO CHORDS UNDER THE LINE");
    else if (r != ART_OK) Say(s, "NO LINE IN THE TAKE");
}

void Take(State& s)
{
    const int notes = g_engine.Capture(NowMs());
    if (notes == 0)
    {
        Say(s, "NOTHING PLAYED YET");
        return;
    }
    char text[40];
    std::snprintf(text, sizeof text, "TAKE: %d NOTES, %u.%u S", notes, static_cast<unsigned>(g_engine.TakeMs() / 1000),
                  static_cast<unsigned>(g_engine.TakeMs() % 1000 / 100));
    Say(s, text);
    g_engine.Play(NowMs());
}

void KeyDown(State& s, int number)
{
    const auto at = Keyboard::KeyPosition(number);
    const int degree = MelodyDegree(at.x, at.y);
    if (degree > -1000)
    {
        const int note = consort::MelodyNote(s.mode, s.tonic, degree, s.sharp);
        if (note < 0 || note > 127) return;
        s.sent[number] = static_cast<int8_t>(note);
        Play(0x90, static_cast<uint8_t>(note), kMelodyVelocity);
        return;
    }
    const int chord = ChordDegree(at.x, at.y);
    if (chord >= 0)
    {
        s.chordOf[number] = consort::BuildChord(s.mode, s.tonic, chord, s.fourVoices, &s.lastChord);
        for (int k = 0; k < s.chordOf[number].n; ++k) Play(0x90, s.chordOf[number].notes[k], kChordVelocity);
        return;
    }
    switch (number)
    {
    case Keyboard::kKeyEsc: g_engine.Stop(); Send(kPanic); return;
    case Keyboard::kKeyShift: s.sharp = true; return;
    case Keyboard::kKeyOk: Take(s); return;
    case Keyboard::kKeySpace:
        if (g_engine.Playing()) g_engine.Stop();
        else if (g_engine.HasTake()) g_engine.Play(NowMs());
        else Say(s, "PLAY, THEN OK TO TAKE");
        return;
    case Keyboard::kKeyDel: g_engine.Clear(); Say(s, "TAKE FORGOTTEN"); return;
    case Keyboard::kKeyTab:
    {
        const uint32_t now = NowMs(), gap = now - s.lastTap;
        s.lastTap = now;
        if (gap >= 300 && gap <= 1200)
        {
            s.bpm = std::clamp(static_cast<int>((60000 + gap / 2) / gap), kTempoMin, kTempoMax);
            Save(s);
        }
        return;
    }
    case Keyboard::kKeyCtrl: s.fourVoices = !s.fourVoices; Say(s, s.fourVoices ? "CHORDS: FOUR VOICES" : "CHORDS: THREE VOICES"); Save(s); return;
    case Keyboard::kKeyOpt:
        s.mode = (s.mode + 1) % consort::kModeCount;
        s.lastChord = chord_voicing{};
        Save(s);
        return;
    case Keyboard::kKeyAlt:
        s.tuned = !s.tuned;
        g_engine.SetTuned(s.tuned);
        if (g_engine.Playing() && g_engine.Arranged()) g_engine.Play(NowMs());   // from the top, as now tuned
        Say(s, s.tuned ? "TUNED: EACH CHORD ONE SERIES" : "EQUAL TEMPERAMENT");
        Save(s);
        return;
    case Keyboard::kKeyLeft:
    case Keyboard::kKeyRight:
        s.patch = (s.patch + (number == Keyboard::kKeyRight ? 1 : clair::kSoundCount - 1)) % clair::kSoundCount;
        Send(0xC0, static_cast<uint8_t>(s.patch));
        Save(s);
        return;
    default: break;
    }
    if (at.y != 0) return;
    if (at.x >= 1 && at.x <= 3) ArrangeFor(s, at.x);   // soli, quartet, choir
    else if (at.x == 4) ArrangeFor(s, consort::kAsPlayed);
    else if (at.x >= 5 && at.x <= 7)
    {
        if (!g_engine.Arranged()) Say(s, g_engine.Busy() ? "ARRANGING" : "1 2 3: A SECTION FIRST");
        else if (at.x - 5 >= g_engine.Versions()) Say(s, "ONLY ONE VERSION");
        else g_engine.SetVersion(at.x - 5);
    }
    else if (at.x == 8)
    {
        if (g_engine.Keep())
        {
            SaveTaste();
            char text[40];
            std::snprintf(text, sizeof text, "KEPT VERSION %d: TASTE LEARNED", g_engine.Version() + 1);
            Say(s, text);
        }
        else Say(s, "ARRANGE FIRST, THEN KEEP");
    }
    else if (at.x == 9 || at.x == 10)
    {
        s.bpm = std::clamp(s.bpm + (at.x == 9 ? -4 : 4), kTempoMin, kTempoMax);
        Save(s);
    }
    else if (at.x == 11 || at.x == 12)
    {
        s.tonic = (s.tonic + (at.x == 11 ? 11 : 1)) % 12;
        s.lastChord = chord_voicing{};
        Save(s);
    }
}

void KeyUp(State& s, int number)
{
    if (s.sent[number] >= 0)
    {
        Play(0x80, static_cast<uint8_t>(s.sent[number]), 0);
        s.sent[number] = -1;
    }
    consort::Chord& c = s.chordOf[number];
    for (int k = 0; k < c.n; ++k) Play(0x80, c.notes[k], 0);
    c.n = 0;
    if (number == Keyboard::kKeyShift) s.sharp = false;
}

void Lights(const State& s, uint32_t now)
{
    Keyboard::LedFrame leds{};
    auto set = [&](int number, int perceived) {
        const auto at = Keyboard::KeyPosition(number);
        leds[at.y * Keyboard::LED_COLUMNS + at.x] = Keyboard::Light::PerceivedToLevel(perceived);
    };
    auto setAt = [&](int x, int y, int perceived) { set(y * 14 + x + 1, perceived); };
    for (int x = kHomeLeft; x < kHomeLeft + kHomeCount; ++x)
    {
        const int d = MelodyDegree(x, kHomeRow), note = consort::MelodyNote(s.mode, s.tonic, d, false);
        setAt(x, kHomeRow, g_sounding[note].load(std::memory_order_relaxed) ? 15 : d % 7 == 0 ? 8 : 3);
    }
    for (int x = kUpperLeft; x < kUpperLeft + kUpperCount; ++x)
    {
        const int d = MelodyDegree(x, kUpperRow), note = consort::MelodyNote(s.mode, s.tonic, d, false);
        setAt(x, kUpperRow, note < 128 && g_sounding[note].load(std::memory_order_relaxed) ? 15 : d % 7 == 0 ? 8 : 3);
    }
    for (int x = kChordLeft; x < kChordLeft + kChordCount; ++x) setAt(x, kChordRow, s.held[kChordRow * 14 + x + 1] ? 15 : 6);
    const bool take = g_engine.HasTake(), arranged = g_engine.Arranged();
    for (int x = 1; x <= 4; ++x)
        setAt(x, 0, !take ? 1 : (g_engine.Busy() ? g_engine.Wanted() : g_engine.Section()) == x % 4 ? 15 : 4);
    for (int v = 0; v < 3; ++v) setAt(5 + v, 0, !arranged || v >= g_engine.Versions() ? 1 : v == g_engine.Version() ? 15 : 5);
    setAt(8, 0, arranged && g_engine.Versions() > 1 ? 9 : 1);
    for (int x = 9; x <= 12; ++x) setAt(x, 0, 4);
    set(Keyboard::kKeyEsc, 3);
    set(Keyboard::kKeyDel, take ? 5 : 1);
    // tab: the tempo, flashing on the beat
    set(Keyboard::kKeyTab, now % BeatMs(s) < 80 ? 12 : 3);
    set(Keyboard::kKeyShift, s.sharp ? 15 : 4);
    set(Keyboard::kKeyOk, 9);
    set(Keyboard::kKeySpace, g_engine.Playing() ? 15 : take ? 6 : 1);
    set(Keyboard::kKeyCtrl, s.fourVoices ? 9 : 4);
    set(Keyboard::kKeyOpt, 5);
    set(Keyboard::kKeyAlt, s.tuned ? 9 : 4);
    set(Keyboard::kKeyLeft, 4);
    set(Keyboard::kKeyRight, 4);
    Keyboard::setLEDFrame(leds);
}

// ---- The screen --------------------------------------------------------------------------------------------------

constexpr uint16_t Rgb(int r, int g, int b) { return static_cast<uint16_t>(((r & 0xF8) << 8) | ((g & 0xFC) << 3) | (b >> 3)); }

constexpr uint16_t kBackground = Rgb(20, 14, 22);
constexpr uint16_t kInk = Rgb(238, 232, 236);
constexpr uint16_t kDim = Rgb(140, 124, 138);
constexpr uint16_t kFaint = Rgb(58, 46, 60);
constexpr uint16_t kAccent = Rgb(255, 178, 84);    // brass
constexpr uint16_t kWarn = Rgb(255, 120, 110);
// The parts, top to bottom: the lead bright, the others each its own colour.
constexpr uint16_t kPartInk[ARR_MAX_PARTS] = {Rgb(255, 178, 84), Rgb(120, 214, 232), Rgb(170, 150, 255), Rgb(130, 220, 140), Rgb(255, 130, 190)};

alignas(4) uint16_t g_frame[Display::WIDTH * Display::HEIGHT];

void Fill(int x, int y, int w, int h, uint16_t c)
{
    const int x0 = std::max(0, x), y0 = std::max(0, y);
    const int x1 = std::min(Display::WIDTH, x + w), y1 = std::min(Display::HEIGHT, y + h);
    for (int row = y0; row < y1; ++row)
        for (int col = x0; col < x1; ++col) g_frame[row * Display::WIDTH + col] = c;
}

void Outline(int x, int y, int w, int h, uint16_t c)
{
    Fill(x, y, w, 1, c);
    Fill(x, y + h - 1, w, 1, c);
    Fill(x, y, 1, h, c);
    Fill(x + w - 1, y, 1, h, c);
}

int Text(int x, int y, const char* s, uint16_t c, int scale = 1)
{
    int pen = x;
    for (; *s; ++s)
    {
        const font5x7::Glyph& g = font5x7::Find(*s);
        for (int row = 0; row < font5x7::kHeight; ++row)
            for (int col = 0; col < font5x7::kWidth; ++col)
                if (g.rows[row][col] == '#') Fill(pen + col * scale, y + row * scale, scale, scale, c);
        pen += font5x7::kAdvance * scale;
    }
    return pen - x;
}

int TextWidth(const char* s, int scale = 1) { return static_cast<int>(std::strlen(s)) * font5x7::kAdvance * scale; }

const char* PitchName(int pc)
{
    static const char* const names[12] = {"C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"};
    return names[((pc % 12) + 12) % 12];
}

/** The take as a piano roll: as played, or the section's parts in their colours; the loop's place. */
void DrawRoll(int x, int y, int w, int h, uint32_t now)
{
    Outline(x, y, w, h, kFaint);
    if (!g_engine.HasTake())
    {
        const char* hint = "PLAY A LINE OVER CHORDS, THEN OK";
        Text(x + (w - TextWidth(hint)) / 2, y + h / 2 - 3, hint, kDim);
        return;
    }
    const uint32_t length = std::max<uint32_t>(1, g_engine.TakeMs());
    const bool arranged = g_engine.Arranged();
    const art_take& a = g_engine.Arrangement();
    const int ver = g_engine.Version();
    int lo = 127, hi = 0;
    if (arranged)
    {
        for (int i = 0; i < a.nline; ++i)
            for (int p = 0; p < a.section->n; ++p)
                if (a.pitch[ver][i][p] != ARR_REST) lo = std::min<int>(lo, a.pitch[ver][i][p]), hi = std::max<int>(hi, a.pitch[ver][i][p]);
    }
    else
        for (int i = 0; i < g_engine.BarCount(); ++i) lo = std::min<int>(lo, g_engine.BarAt(i).pitch), hi = std::max<int>(hi, g_engine.BarAt(i).pitch);
    if (lo > hi) return;
    lo -= 1, hi += 1;
    const int inner = h - 4, span = hi - lo + 1, step = std::max(1, inner / span), thick = std::max(2, std::min(step, 4));
    auto px = [&](uint32_t t) { return x + 2 + static_cast<int>(static_cast<uint64_t>(t) * (w - 4) / length); };
    auto py = [&](int pitch) { return y + 2 + (hi - pitch) * inner / span; };
    if (arranged)
    {
        for (int p = a.section->n - 1; p >= 0; --p)
            for (int i = 0; i < a.nline; ++i)
            {
                const int pitch = a.pitch[ver][i][p];
                if (pitch == ARR_REST) continue;
                const int x0 = px(a.line[i].start), x1 = px(a.line[i].start + a.line[i].dur);
                Fill(x0, py(pitch), std::max(2, x1 - x0 - 1), thick, kPartInk[p]);
            }
    }
    else
        for (int i = 0; i < g_engine.BarCount(); ++i)
        {
            const consort::Bar& b = g_engine.BarAt(i);
            const int x0 = px(b.start), x1 = px(b.start + b.dur);
            Fill(x0, py(b.pitch), std::max(2, x1 - x0 - 1), thick, kDim);
        }
    if (g_engine.Playing() && g_engine.At(now) > 0) Fill(px(std::min(g_engine.At(now), length)), y + 1, 1, h - 2, kInk);
}

void Draw(const State& s, bool usb, uint32_t now)
{
    Fill(0, 0, Display::WIDTH, Display::HEIGHT, kBackground);
    char buffer[48];

    // The title line: the name, the key and mode, the tempo, USB MIDI.
    Text(6, 5, "CONSORT", kAccent);
    std::snprintf(buffer, sizeof buffer, "%s %s", PitchName(s.tonic), consort::ModeName(s.mode));
    Text(54, 5, buffer, kInk);
    std::snprintf(buffer, sizeof buffer, "%d BPM", s.bpm);
    Text(150, 5, buffer, kDim);
    Text(Display::WIDTH - 6 - TextWidth("USB"), 5, "USB", usb ? kAccent : kFaint);

    // What is heard, large; under it the version or what just happened.
    const bool busy = g_engine.Busy();
    const char* heading = busy ? "ARRANGING" : g_engine.HasTake() ? consort::SectionName(g_engine.Section()) : "PLAY";
    int pen = 6 + Text(6, 17, heading, busy ? kDim : kInk, 2);
    if (g_engine.Arranged())
    {
        std::snprintf(buffer, sizeof buffer, "  %d/%d", g_engine.Version() + 1, g_engine.Versions());
        Text(pen, 24, buffer, kAccent);
    }
    const char* detail = nullptr;
    if (static_cast<int32_t>(s.toastUntil - now) > 0) detail = s.toast;
    else if (busy) detail = consort::SectionName(g_engine.Wanted());
    else if (g_engine.Arranged())
    {
        const char* lean = g_engine.Lean(g_engine.Version());
        if (*lean)
        {
            std::snprintf(buffer, sizeof buffer, "MORE %s", lean);
            for (char* c = buffer; *c; ++c) *c = static_cast<char>(*c >= 'a' && *c <= 'z' ? *c - 'a' + 'A' : *c);
        }
        else std::snprintf(buffer, sizeof buffer, "THE PLAINEST");
        detail = buffer;
    }
    else if (g_engine.HasTake()) detail = "1 SOLI  2 QUARTET  3 CHOIR";
    else detail = "CHORDS: Z..M  LINE: A..'";
    if (detail != nullptr) Text(6, 36, detail, detail == s.toast ? kAccent : kDim);
    if (g_engine.Picks() > 0)
    {
        std::snprintf(buffer, sizeof buffer, "TASTE %d", g_engine.Picks());
        Text(Display::WIDTH - 6 - TextWidth(buffer), 24, buffer, kDim);
    }

    DrawRoll(4, 47, Display::WIDTH - 8, 54, now);

    // The chord keys: each degree's chord, lit while held.
    constexpr int cellW = 33, cellY = 105, cellH = 12;
    chord_voicing scratch{};
    for (int d = 0; d < kChordCount; ++d)
    {
        const consort::Chord c = consort::BuildChord(s.mode, s.tonic, d, s.fourVoices, &scratch);
        const int left = 4 + d * cellW;
        const bool held = s.held[kChordRow * 14 + kChordLeft + d + 1];
        if (held) Fill(left, cellY, cellW - 2, cellH, kAccent);
        else Outline(left, cellY, cellW - 2, cellH, kFaint);
        Text(left + (cellW - 2 - TextWidth(c.name)) / 2, cellY + 3, c.name, held ? kBackground : kInk);
    }

    // The settings and the sound.
    std::snprintf(buffer, sizeof buffer, "%s  %s  %s", s.fourVoices ? "4 VOICES" : "3 VOICES", s.tuned ? "TUNED" : "EQUAL",
                  clair::soundName(g_patch.load(std::memory_order_relaxed)));
    for (char* c = buffer; *c; ++c) *c = static_cast<char>(*c >= 'a' && *c <= 'z' ? *c - 'a' + 'A' : *c);
    Text(6, 123, buffer, kDim);
    const int load = g_loadPermille.load(std::memory_order_relaxed);
    std::snprintf(buffer, sizeof buffer, "DSP %d%%", (load + 5) / 10);
    Text(Display::WIDTH - 6 - TextWidth(buffer), 123, buffer, load > 850 ? kWarn : kFaint);
}

}  // namespace

extern "C" void app_main()
{
    CardenzaHAL::Init();
    const auto& report = CardenzaHAL::LastInitReport();
    if (!report.overall)
        ESP_LOGE(kTag, "HAL init incomplete: system=%d keyboard=%d audio=%d display=%d", report.system, report.keyboard,
                 report.audio, report.display);
    if (!report.system) return;
    USB::Config usb;
    usb.product = "Consort";
    usb.audio = true;           // the computer records the Cardenza, and can play through its speaker
    usb.keyboard = false;
    usb.consumer = false;
    if (!USB::Init(usb)) ESP_LOGW(kTag, "USB not started (no USB MIDI or audio)");

    const esp_app_desc_t* app = esp_app_get_description();

    // The arranger's memory (about 70 KB): PSRAM, which only this task touches.
    auto* memory = static_cast<consort::Memory*>(heap_caps_calloc(1, sizeof(consort::Memory), MALLOC_CAP_SPIRAM | MALLOC_CAP_8BIT));
    if (memory == nullptr) memory = static_cast<consort::Memory*>(heap_caps_calloc(1, sizeof(consort::Memory), MALLOC_CAP_8BIT));
    if (memory == nullptr)
    {
        ESP_LOGE(kTag, "no memory for the arranger (%u bytes)", static_cast<unsigned>(sizeof(consort::Memory)));
        return;
    }
    g_engine.Begin(memory, ToSynth, nullptr);

    static State state;
    Load(state);
    g_engine.SetTuned(state.tuned);

    g_events = xQueueCreate(128, sizeof(Event));
    g_heard = xQueueCreate(64, sizeof(Heard));
    static clair::Synth synth;
    g_synth = &synth;
    g_synth->setSampleRate(kRate, kPolyphony);
    g_synth->setPatch(clair::bank(state.patch));
    g_patch.store(state.patch);

    bool audio = report.audio;
    if (audio) audio = i2s_channel_enable(Audio::GetTxChannel()) == ESP_OK;
    if (audio)
    {
        xTaskCreatePinnedToCore(VoiceTask, "consort-voices", 4096, nullptr, 10, &g_voiceTask, 0);
        xTaskCreatePinnedToCore(AudioTask, "consort-audio", 6144, nullptr, 10, &g_audioTask, 1);
    }
    else ESP_LOGE(kTag, "no audio output: the keys and the screen go on without sound");

    ESP_LOGI(kTag, "%s %s ready: %s %s, %d BPM, %s", app->project_name, app->version, PitchName(state.tonic),
             consort::ModeName(state.mode), state.bpm, clair::soundName(state.patch));

    if (report.keyboard) Keyboard::enableLED(true);
    Display::FramePacer pacer;
    int64_t arrangeUs = 0;
    for (;;)
    {
        const uint32_t now = NowMs();
        Heard heard;
        while (g_heard != nullptr && xQueueReceive(g_heard, &heard, 0) == pdTRUE)
            g_engine.Heard(heard.ms, heard.data[0], heard.data[1], heard.data[2]);

        if (report.keyboard)
        {
            Keyboard::updateKeyList();
            bool down[Keyboard::KEY_COUNT + 1] = {};
            for (const auto& key : Keyboard::keyList()) down[Keyboard::KeyNumber(key)] = true;
            for (int n = 1; n <= static_cast<int>(Keyboard::KEY_COUNT); ++n)
            {
                if (down[n] && !state.held[n]) { state.held[n] = true; KeyDown(state, n); }
                else if (!down[n] && state.held[n]) { state.held[n] = false; KeyUp(state, n); }
            }
            Lights(state, now);
        }

        // Arranging: a chunk a tick, so the keys and the screen go on.
        if (g_engine.Busy())
        {
            const int64_t start = esp_timer_get_time();
            const bool more = g_engine.Step(NowMs());
            arrangeUs += esp_timer_get_time() - start;
            if (!more)
            {
                const art_take& a = g_engine.Arrangement();
                ESP_LOGI(kTag, "arranged %s: %d versions, %d line notes, %d chords, in %d ms", consort::SectionName(g_engine.Section()),
                         g_engine.Versions(), a.nline, a.nframes, static_cast<int>(arrangeUs / 1000));
                arrangeUs = 0;
            }
        }
        g_engine.Poll(NowMs());

        if (report.display && pacer.DrawTick())
        {
            Draw(state, USB::Mounted(), now);
            Display::PresentChanged(g_frame);
        }
        if (pacer.Tick() % 6000 == 5999)
        {
            ESP_LOGI(kTag, "dsp %d.%d%% (worst block %d.%d%%), voices %d", g_loadPermille.load() / 10, g_loadPermille.load() % 10,
                     g_peakLoadPermille.load() / 10, g_peakLoadPermille.load() % 10, g_voices.load());
            g_peakLoadPermille.store(0);
        }
        cardenza::KeepCardTaskAwake();   // around CardenzaHAL's card task freeze (firmware/shared/CardTask.hpp)
        pacer.Wait();
    }
}
