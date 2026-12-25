// SPDX-License-Identifier: CC0-1.0
// PitchFold for the Cardenza: the suite's pitch-class-set quantizer (https://github.com/Enkerli/PitchFold, its own
// engine in components/pitchfold). Every note, from the keys or from USB MIDI, is folded onto a set of pitch classes
// (a scale, a mode, a chord, any of the 4096) and goes out over USB MIDI, and to Clair's electric piano
// (packages/clair/cpp) on the speaker.
//
// The keys (keyboard/legends.h; HOME stays the system menu's):
//   z s x d c v g b h n j m   one octave from C, as a tracker's keyboard: white keys below, black keys above
//   - =                       the keys' octave down, up
//   q w e r t y u i o p [ ]   C .. B: put a pitch class in the set, or take it out;  shift + one: the set's root
//   1 .. 8                    the bank's families (Diatonic, Pentatonic, Jazz Minor, Harmonic Minor, Symmetric,
//                             Bebop, Blues, Chordal); again: the next mode (shift: the one before)
//   ok                        the same notes from the next one up (Ionian, Dorian ...; shift: down)
//   , /                       the root a semitone down, up (the set moves with it)
//   9                         invert: the other notes;  0  bypass: every note passes
//   tab                       the snap: auto, nearest, up, down;  \  the voices: through, spread, chordize
//   space                     play the set up and down;  esc  stop, all notes off
//   ; .                       the sound (Clair's six);  del  sharps or flats
// USB MIDI in is folded the same way; everything folded goes out on USB MIDI.
//
// Three tasks: this one (keys, lights, screen, at 100 Hz) and two that render the synth (core 1 and core 0, block by
// block). The folding happens in the audio task, beside the synth: a key or a MIDI note is folded and sounds in the
// same block. Settings reach it through the queue, in order with the notes.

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
#include <esp_system.h>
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
#include "PitchFold.hpp"
#include "font5x7.h"
#include "UsbAudio.hpp"
#include "CardTask.hpp"

namespace {

namespace Audio = CardenzaHAL::Audio;
namespace Display = CardenzaHAL::Display;
namespace Keyboard = CardenzaHAL::Keyboard;
namespace Storage = CardenzaHAL::Storage;
namespace USB = CardenzaHAL::USB;
namespace pfc = pitchfold;

constexpr char kTag[] = "pitchfold";

uint32_t NowMs() { return static_cast<uint32_t>(esp_timer_get_time() / 1000); }

// ---- The audio side: the folder and Clair --------------------------------------------------------------------------

constexpr double kRate = 44100;
constexpr int kPolyphony = 12;      // Spread makes up to seven notes from one
constexpr int kBlock = 128;         // frames a block: 2.9 ms
constexpr int kKeyVelocity = 96;

enum Kind : uint8_t { kNoteOn, kNoteOff, kSettings, kPanic, kPatch };

struct Event
{
    Kind kind;
    uint8_t note, velocity;
    pfc::Settings settings;
};

QueueHandle_t g_events = nullptr;
clair::Synth* g_synth = nullptr;    // made in app_main: its constructor computes in floating point
static_assert(kBlock == clair::Synth::kBlock, "blocks of the synth's own size");

TaskHandle_t g_audioTask = nullptr;
TaskHandle_t g_voiceTask = nullptr;
float g_otherLeft[kBlock], g_otherRight[kBlock];

// What the screen and the lights read.
std::atomic<int> g_patch{clair::kClearwater};
std::atomic<int> g_lastIn{-1}, g_lastOut{-1}, g_lastCount{0};
std::atomic<uint32_t> g_sounding{0};       // the output's pitch classes down now
std::atomic<uint32_t> g_notesIn{0};        // notes folded since the start (the log)
std::atomic<int> g_loadPermille{0};
std::atomic<int> g_peakLoadPermille{0};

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

void Post(Kind kind, uint8_t note = 0, uint8_t velocity = 0, const pfc::Settings* settings = nullptr)
{
    Event event{kind, note, velocity, settings ? *settings : pfc::Settings{}};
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

/** A message to the synth and out over USB MIDI. */
void Emit(const uint8_t* data, int size)
{
    g_synth->midi(data, size);
    if (USB::Mounted())
    {
        const uint8_t packet[4] = {static_cast<uint8_t>(data[0] >> 4), data[0], size > 1 ? data[1] : uint8_t{0},
                                   size > 2 ? data[2] : uint8_t{0}};
        USB::MidiWrite(packet);
    }
}

void EmitNotes(const pfc::Out* out, int n)
{
    for (int i = 0; i < n; ++i)
    {
        const uint8_t channel = static_cast<uint8_t>(std::clamp<int>(out[i].channel, 1, 16) - 1);
        const uint8_t message[3] = {static_cast<uint8_t>((out[i].velocity ? 0x90 : 0x80) | channel), out[i].note,
                                    out[i].velocity ? out[i].velocity : uint8_t{0}};
        Emit(message, 3);
    }
}

struct Folding
{
    pfc::Folder folder;
    pfc::Settings settings;

    void On(int note, int velocity, int channel)
    {
        pfc::Out out[pfc::Folder::kMaxOut];
        EmitNotes(out, folder.NoteOn(note, velocity, channel, settings, out));
        g_lastIn.store(folder.LastIn(), std::memory_order_relaxed);
        g_lastOut.store(folder.LastOut(), std::memory_order_relaxed);
        g_lastCount.store(folder.LastCount(), std::memory_order_relaxed);
        g_notesIn.fetch_add(1, std::memory_order_relaxed);
    }
    void Off(int note)
    {
        pfc::Out out[pfc::Folder::kMaxOut];
        EmitNotes(out, folder.NoteOff(note, out));
    }
    void Panic()
    {
        folder.Panic([](const pfc::Out& o) { EmitNotes(&o, 1); });
        g_synth->panic();
        if (USB::Mounted())
            for (int ch = 0; ch < 16; ++ch)
            {
                const uint8_t packet[4] = {0x0B, static_cast<uint8_t>(0xB0 | ch), 123, 0};
                USB::MidiWrite(packet);
            }
    }
};

Folding g_folding;

/** USB MIDI in: notes are folded; all notes off is a panic; the rest goes to the synth and on out (as the plugin). */
void HandleUsb(const uint8_t* data, int size)
{
    if (size <= 0) return;
    const int type = data[0] >> 4, channel = (data[0] & 0x0F) + 1;
    if (type == 0x9 && size == 3 && data[2] > 0) g_folding.On(data[1], data[2], channel);
    else if ((type == 0x8 || type == 0x9) && size == 3) g_folding.Off(data[1]);
    else if (type == 0xB && size == 3 && (data[1] == 120 || data[1] == 123)) g_folding.Panic();
    else Emit(data, size);
}

void Handle(const Event& e)
{
    switch (e.kind)
    {
    case kNoteOn: g_folding.On(e.note, e.velocity, 1); break;
    case kNoteOff: g_folding.Off(e.note); break;
    case kSettings: g_folding.settings = e.settings; break;
    case kPanic: g_folding.Panic(); break;
    case kPatch:
        g_synth->setPatch(clair::bank(e.note % clair::kSoundCount));
        g_patch.store(e.note % clair::kSoundCount, std::memory_order_relaxed);
        break;
    }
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
        while (xQueueReceive(g_events, &event, 0) == pdTRUE) Handle(event);
        uint8_t packet[4];
        for (int i = 0; i < 32 && USB::MidiRead(packet); ++i) HandleUsb(packet + 1, BytesOfUsbMidi(packet[0]));
        g_sounding.store(g_folding.folder.SoundingPcs(), std::memory_order_relaxed);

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

        cardenza::UsbAudioExchange(pcm, sizeof(pcm) / (2 * sizeof(int16_t)));   // the computer records it, and plays along
        std::size_t written = 0;
        i2s_channel_write(tx, pcm, sizeof(pcm), &written, portMAX_DELAY);
    }
}

// ---- The state ---------------------------------------------------------------------------------------------------

constexpr int kKeysRow1 = 1;          // q .. ]: the twelve pitch classes, x 1 .. 12
constexpr int kRunStepMs = 150;       // space: the set up and down, a note each

struct State
{
    pfc::Settings settings;
    bool bypass = false;              // 0: every note passes (the set is kept)
    bool shift = false;
    bool held[Keyboard::KEY_COUNT + 1] = {};
    int sounding[Keyboard::KEY_COUNT + 1] = {};   // the note a key started (the octave may change while it is down)
    // space: a run through the set
    int run[32] = {};
    int runCount = 0, runAt = -1;
    uint32_t runNext = 0;
    int runNote = -1;
    char toast[44] = {};
    uint32_t toastUntil = 0;
};

void Say(State& s, const char* text, uint32_t ms = 2000)
{
    std::snprintf(s.toast, sizeof s.toast, "%s", text);
    s.toastUntil = NowMs() + ms;
}

/** What the folder is given: the settings, the whole octave when bypassed. */
pfc::Settings Effective(const State& s)
{
    pfc::Settings e = s.settings;
    if (s.bypass) e.mask = 0x0FFF;
    return e;
}

void Save(const State& s)
{
    if (!Storage::IsMounted()) return;
    Storage::SettingsFile& f = Storage::AppSettings();
    const pfc::Settings& g = s.settings;
    f.SetInt("mask", g.mask);
    f.SetInt("root", g.root);
    f.SetInt("snap", g.snap);
    f.SetInt("voice", g.voice);
    f.SetInt("octave", g.octave);
    f.SetInt("flats", g.flats ? 1 : 0);
    f.SetInt("family", g.family);
    f.SetInt("mode", g.mode);
    f.SetInt("bypass", s.bypass ? 1 : 0);
    f.SetInt("patch", g_patch.load(std::memory_order_relaxed));
}

void Load(State& s)
{
    if (!Storage::IsMounted()) return;
    const Storage::SettingsFile& f = Storage::AppSettings();
    pfc::Settings& g = s.settings;
    g.mask = static_cast<uint16_t>(f.GetInt("mask", 0x0AB5, 0, 0x0FFF));
    g.root = static_cast<int8_t>(f.GetInt("root", 0, 0, 11));
    g.snap = static_cast<uint8_t>(f.GetInt("snap", pfc::kAuto, 0, pfc::kSnapCount - 1));
    g.voice = static_cast<uint8_t>(f.GetInt("voice", pfc::kThrough, 0, pfc::kVoiceCount - 1));
    g.octave = static_cast<int8_t>(f.GetInt("octave", 4, 1, 7));
    g.flats = f.GetInt("flats", 0, 0, 1) == 1;
    g.family = static_cast<int8_t>(f.GetInt("family", 0, 0, dcScale::kNumFamilies - 1));
    g.mode = static_cast<int8_t>(f.GetInt("mode", 0, 0, 10));
    s.bypass = f.GetInt("bypass", 0, 0, 1) == 1;
}

int LoadPatch()
{
    if (!Storage::IsMounted()) return clair::kClearwater;
    return Storage::AppSettings().GetInt("patch", clair::kClearwater, 0, clair::kSoundCount - 1);
}

/** The settings changed: to the folder (in order with the notes), and to the card. */
void Changed(State& s)
{
    const pfc::Settings e = Effective(s);
    Post(kSettings, 0, 0, &e);
    Save(s);
}

void StopRun(State& s)
{
    if (s.runNote >= 0) Post(kNoteOff, static_cast<uint8_t>(s.runNote));
    s.runNote = -1;
    s.runAt = -1;
}

/** space: the set's notes from the root of the keys' octave, up an octave and back down. */
void StartRun(State& s)
{
    StopRun(s);
    const pfc::Settings e = Effective(s);
    const int base = 12 * (e.octave + 1) + e.root;
    int up[13], n = 0;
    for (int i = 0; i <= 12; ++i)
        if (pf::pcActive(e.mask, i) && base + i <= 127) up[n++] = base + i;
    if (n == 0) { Say(s, "THE SET IS EMPTY"); return; }
    s.runCount = 0;
    for (int i = 0; i < n; ++i) s.run[s.runCount++] = up[i];
    for (int i = n - 2; i >= 0; --i) s.run[s.runCount++] = up[i];
    s.runAt = 0;
    s.runNext = NowMs();
}

void PollRun(State& s, uint32_t now)
{
    if (s.runAt < 0 || static_cast<int32_t>(now - s.runNext) < 0) return;
    if (s.runNote >= 0) Post(kNoteOff, static_cast<uint8_t>(s.runNote));
    s.runNote = -1;
    if (s.runAt >= s.runCount) { s.runAt = -1; return; }
    s.runNote = s.run[s.runAt++];
    Post(kNoteOn, static_cast<uint8_t>(s.runNote), kKeyVelocity);
    s.runNext = now + (s.runAt == s.runCount ? 2 * kRunStepMs : kRunStepMs);
}

// ---- The keys ----------------------------------------------------------------------------------------------------

void KeyDown(State& s, int number)
{
    const auto at = Keyboard::KeyPosition(number);
    pfc::Settings& g = s.settings;
    const int note = pfc::NoteAt(g, at.x, at.y);
    if (note >= 0)
    {
        s.sounding[number] = note;
        Post(kNoteOn, static_cast<uint8_t>(note), kKeyVelocity);
        return;
    }
    const int dir = s.shift ? -1 : 1;
    char text[44];
    switch (number)
    {
    case Keyboard::kKeyEsc: StopRun(s); Post(kPanic); return;
    case Keyboard::kKeyShift: s.shift = true; return;
    case Keyboard::kKeyOk: pfc::NextMode(g, dir); s.bypass = false; Changed(s); return;
    case Keyboard::kKeyDel:
        g.flats = !g.flats;
        Say(s, g.flats ? "FLATS" : "SHARPS");
        Changed(s);
        return;
    case Keyboard::kKeySpace: if (s.runAt >= 0) StopRun(s); else StartRun(s); return;
    case Keyboard::kKeyTab:
        g.snap = static_cast<uint8_t>((g.snap + pfc::kSnapCount + dir) % pfc::kSnapCount);
        std::snprintf(text, sizeof text, "SNAP %s", pfc::SnapName(g.snap));
        Say(s, text);
        Changed(s);
        return;
    case Keyboard::kKeyLeft:
    case Keyboard::kKeyRight:
        g.root = static_cast<int8_t>((g.root + (number == Keyboard::kKeyRight ? 1 : 11)) % 12);
        Changed(s);
        return;
    case Keyboard::kKeyUp:
    case Keyboard::kKeyDown:
    {
        const int patch = (g_patch.load() + (number == Keyboard::kKeyUp ? 1 : clair::kSoundCount - 1)) % clair::kSoundCount;
        Post(kPatch, static_cast<uint8_t>(patch));
        g_patch.store(patch);
        std::snprintf(text, sizeof text, "%s", clair::soundName(patch));
        for (char* c = text; *c; ++c) *c = static_cast<char>(*c >= 'a' && *c <= 'z' ? *c - 'a' + 'A' : *c);
        Say(s, text);
        Save(s);
        return;
    }
    default: break;
    }
    if (at.y == kKeysRow1 && at.x >= 1 && at.x <= 12)
    {
        const int pc = at.x - 1;
        if (s.shift)
        {
            g.root = static_cast<int8_t>(pc);   // the set moves with its root
            std::snprintf(text, sizeof text, "ROOT %s", pfc::PcName(pc, g.flats));
            Say(s, text);
        }
        else pfc::TogglePc(g, pc);
        s.bypass = false;
        Changed(s);
        return;
    }
    if (at.y == kKeysRow1 && at.x == 13)
    {
        g.voice = static_cast<uint8_t>((g.voice + pfc::kVoiceCount + dir) % pfc::kVoiceCount);
        std::snprintf(text, sizeof text, "VOICES %s", pfc::VoiceName(g.voice));
        Say(s, text);
        Changed(s);
        return;
    }
    if (at.y != 0) return;
    if (at.x >= 1 && at.x <= 8)
    {
        pfc::PickFamily(g, at.x - 1, dir);
        s.bypass = false;
        Changed(s);   // (the set's name is on the second line)
    }
    else if (at.x == 9)
    {
        pfc::Invert(g);
        s.bypass = false;
        Say(s, "INVERTED: THE OTHER NOTES");
        Changed(s);
    }
    else if (at.x == 10)
    {
        s.bypass = !s.bypass;
        Say(s, s.bypass ? "EVERY NOTE PASSES" : "FOLDING AGAIN");
        Changed(s);
    }
    else if (at.x == 11 || at.x == 12)
    {
        g.octave = static_cast<int8_t>(std::clamp(g.octave + (at.x == 12 ? 1 : -1), 1, 7));
        std::snprintf(text, sizeof text, "KEYS FROM C%d", g.octave);
        Say(s, text);
        Changed(s);
    }
}

void KeyUp(State& s, int number)
{
    if (number == Keyboard::kKeyShift) s.shift = false;
    if (s.sounding[number] > 0)
    {
        Post(kNoteOff, static_cast<uint8_t>(s.sounding[number]));
        s.sounding[number] = 0;
    }
}

void Lights(const State& s, uint32_t now)
{
    Keyboard::LedFrame leds{};
    auto setAt = [&](int x, int y, int perceived) {
        leds[y * Keyboard::LED_COLUMNS + x] = Keyboard::Light::PerceivedToLevel(std::clamp(perceived, 0, 15));
    };
    auto set = [&](int number, int perceived) {
        const auto at = Keyboard::KeyPosition(number);
        setAt(at.x, at.y, perceived);
    };
    const pfc::Settings e = Effective(s);
    const uint32_t sounding = g_sounding.load(std::memory_order_relaxed);
    // the families: the one the set came from
    const dcScale::ScaleID id = dcScale::pcsRecognise(e.mask);
    for (int x = 1; x <= 8; ++x) setAt(x, 0, id.exact && id.family == x - 1 ? 15 : 4);
    setAt(9, 0, 5);
    setAt(10, 0, s.bypass ? 15 : 3);
    setAt(11, 0, 6);
    setAt(12, 0, 6);
    // the pitch classes: the root brightest, the set's notes lit, the notes sounding flash full
    for (int pc = 0; pc < 12; ++pc)
    {
        const bool in = pf::pcActive(e.mask, pc - e.root);
        int level = pc == e.root ? 12 : in ? 7 : 1;
        if (sounding & (1u << pc)) level = 15;
        setAt(1 + pc, kKeysRow1, level);
    }
    setAt(13, kKeysRow1, e.voice == pfc::kThrough ? 3 : 10);
    // the keyboard: a key whose note is in the set lit, one that folds dim
    for (int y = 2; y <= 3; ++y)
        for (int x = 0; x < 14; ++x)
        {
            const int semi = pfc::SemitoneAt(x, y);
            if (semi < 0) continue;
            const bool in = pf::pcActive(e.mask, semi - e.root);
            setAt(x, y, s.held[y * 14 + x + 1] ? 15 : in ? 9 : 2);
        }
    set(Keyboard::kKeyEsc, 3);
    set(Keyboard::kKeyOk, 8);
    set(Keyboard::kKeyDel, 3);
    set(Keyboard::kKeyTab, 6);
    set(Keyboard::kKeyShift, s.shift ? 15 : 4);
    set(Keyboard::kKeySpace, s.runAt >= 0 ? (now / 150 % 2 ? 15 : 6) : 6);
    set(Keyboard::kKeyLeft, 6);
    set(Keyboard::kKeyRight, 6);
    set(Keyboard::kKeyUp, 3);
    set(Keyboard::kKeyDown, 3);
    Keyboard::setLEDFrame(leds);
}

// ---- The screen --------------------------------------------------------------------------------------------------

constexpr uint16_t Rgb(int r, int g, int b) { return static_cast<uint16_t>(((r & 0xF8) << 8) | ((g & 0xFC) << 3) | (b >> 3)); }

constexpr uint16_t kBackground = Rgb(16, 14, 26);
constexpr uint16_t kInk = Rgb(236, 234, 244);
constexpr uint16_t kDim = Rgb(130, 126, 156);
constexpr uint16_t kFaint = Rgb(48, 44, 70);
constexpr uint16_t kAccent = Rgb(130, 224, 196);    // the set
constexpr uint16_t kFold = Rgb(250, 160, 100);      // a note moved
constexpr uint16_t kWarn = Rgb(255, 110, 110);

// The frame in PSRAM (PresentChanged copies it into the HAL's own buffers): 64 KB of internal RAM left free.
uint16_t* g_frame = nullptr;

void Fill(int x, int y, int w, int h, uint16_t c)
{
    const int x0 = std::max(0, x), y0 = std::max(0, y);
    const int x1 = std::min(Display::WIDTH, x + w), y1 = std::min(Display::HEIGHT, y + h);
    for (int row = y0; row < y1; ++row)
        for (int col = x0; col < x1; ++col) g_frame[row * Display::WIDTH + col] = c;
}

void Line(int x0, int y0, int x1, int y1, uint16_t c)
{
    const int steps = std::max(std::abs(x1 - x0), std::abs(y1 - y0));
    for (int i = 0; i <= steps; ++i)
    {
        const float t = steps == 0 ? 0.0f : static_cast<float>(i) / steps;
        Fill(static_cast<int>(std::lround(x0 + (x1 - x0) * t)), static_cast<int>(std::lround(y0 + (y1 - y0) * t)), 1, 1, c);
    }
}

void Disc(int cx, int cy, int r, uint16_t c)
{
    for (int dy = -r; dy <= r; ++dy)
    {
        const int w = static_cast<int>(std::sqrt(static_cast<float>(r * r - dy * dy)) + 0.5f);
        Fill(cx - w, cy + dy, 2 * w + 1, 1, c);
    }
}

void Ring(int cx, int cy, int r, uint16_t c)
{
    for (int a = 0; a < 64; ++a)
    {
        const float t = 6.2831853f * a / 64;
        Fill(cx + static_cast<int>(std::lround(r * std::sin(t))), cy - static_cast<int>(std::lround(r * std::cos(t))), 1, 1, c);
    }
}

int Text(int x, int y, const char* s, uint16_t c, int scale = 1, int max = 0)
{
    int pen = x;
    for (int n = 0; *s && (max == 0 || n < max); ++s, ++n)
    {
        const font5x7::Glyph& g = font5x7::Find(*s);
        for (int row = 0; row < font5x7::kHeight; ++row)
            for (int col = 0; col < font5x7::kWidth; ++col)
                if (g.rows[row][col] == '#') Fill(pen + col * scale, y + row * scale, scale, scale, c);
        pen += font5x7::kAdvance * scale;
    }
    return pen - x;
}

int TextWidth(const char* s, int scale = 1) { return static_cast<int>(std::strlen(s)) * font5x7::kAdvance * scale - scale; }

constexpr int kClockX = 190, kClockY = 62, kClockR = 24;

/** The twelve pitch classes as a clock (C at the top): the set's notes joined, its root ringed, what sounds lit. */
void DrawClock(const pfc::Settings& e, uint32_t sounding)
{
    int px[12], py[12];
    for (int pc = 0; pc < 12; ++pc)
    {
        const float t = 6.2831853f * pc / 12;
        px[pc] = kClockX + static_cast<int>(std::lround(kClockR * std::sin(t)));
        py[pc] = kClockY - static_cast<int>(std::lround(kClockR * std::cos(t)));
    }
    Ring(kClockX, kClockY, kClockR, kFaint);
    int first = -1, prev = -1;
    for (int pc = 0; pc < 12; ++pc)
    {
        if (!pf::pcActive(e.mask, pc - e.root)) continue;
        if (prev >= 0) Line(px[prev], py[prev], px[pc], py[pc], kDim);
        else first = pc;
        prev = pc;
    }
    if (first >= 0 && prev != first) Line(px[prev], py[prev], px[first], py[first], kDim);
    for (int pc = 0; pc < 12; ++pc)
    {
        const bool in = pf::pcActive(e.mask, pc - e.root), now = sounding & (1u << pc);
        if (now) Disc(px[pc], py[pc], 5, kFold);
        else if (in) Disc(px[pc], py[pc], 3, pc == e.root ? kAccent : kInk);
        else Disc(px[pc], py[pc], 1, kFaint);
        if (pc == e.root) Ring(px[pc], py[pc], 6, kAccent);
        const float t = 6.2831853f * pc / 12;
        const char* name = pfc::PcName(pc, e.flats);
        const int lx = kClockX + static_cast<int>(std::lround((kClockR + 13) * std::sin(t)));
        const int ly = kClockY - static_cast<int>(std::lround((kClockR + 12) * std::cos(t)));
        Text(lx - TextWidth(name) / 2, ly - 3, name, in ? (pc == e.root ? kAccent : kInk) : kFaint);
    }
}

/** Under everything: each of the twelve keys, and where it lands (moved: in the fold's colour). */
void DrawFoldMap(const pfc::Settings& e)
{
    int map[12];
    pfc::FoldMap(e, map);
    const int y = Display::HEIGHT - 26, w = 19, x0 = (Display::WIDTH - 12 * w) / 2;
    for (int pc = 0; pc < 12; ++pc)
    {
        const int x = x0 + pc * w;
        const char* in = pfc::PcName(pc, e.flats);
        const char* out = pfc::PcName(map[pc], e.flats);
        const bool moved = map[pc] != 12 * (e.octave + 1) + pc;
        Text(x + (w - TextWidth(in)) / 2, y, in, moved ? kDim : kInk);
        Fill(x + w / 2, y + 9, 1, 4, moved ? kFold : kFaint);
        Text(x + (w - TextWidth(out)) / 2, y + 15, out, moved ? kFold : kFaint);
    }
}

void Draw(const State& s, bool usb, uint32_t now)
{
    Fill(0, 0, Display::WIDTH, Display::HEIGHT, kBackground);
    char buffer[64], name[48];
    const pfc::Settings e = Effective(s);

    // The title line, and the set's name under it.
    Text(6, 4, "PITCHFOLD", kAccent);
    std::snprintf(buffer, sizeof buffer, "KEYS C%d", e.octave);
    Text(72, 4, buffer, kDim);
    Text(Display::WIDTH - 6 - TextWidth("USB"), 4, "USB", usb ? kAccent : kFaint);
    pfc::ScaleName(e.mask, name, sizeof name);
    std::snprintf(buffer, sizeof buffer, "%s %s", pfc::PcName(e.root, e.flats), name);
    Text(6, 16, buffer, s.bypass ? kWarn : kInk, 1, 29);   // (29: up to the clock's top label)

    // The last note: what came in, where it went.
    const int in = g_lastIn.load(std::memory_order_relaxed), out = g_lastOut.load(std::memory_order_relaxed);
    if (in >= 0)
    {
        pfc::NoteName(in, e.flats, buffer, sizeof buffer);
        int x = 6 + Text(6, 38, buffer, kDim, 2);
        x += Text(x + 4, 38, ">", kFaint, 2) + 10;
        if (out >= 0)
        {
            pfc::NoteName(out, e.flats, buffer, sizeof buffer);
            x += Text(x, 34, buffer, out == in ? kInk : kFold, 3);
            const int count = g_lastCount.load(std::memory_order_relaxed);
            if (count > 1)
            {
                std::snprintf(buffer, sizeof buffer, "+%d", count - 1);
                Text(x + 4, 34, buffer, kDim);
            }
        }
    }
    else Text(6, 38, "PLAY z .. m", kFaint, 2);

    // The snap and the voices, or what just happened.
    if (static_cast<int32_t>(s.toastUntil - now) > 0) Text(6, 66, s.toast, kAccent, 1, 22);   // (left of the clock)
    else
    {
        std::snprintf(buffer, sizeof buffer, "SNAP %s", pfc::SnapName(e.snap));
        Text(6, 66, buffer, kDim);
    }
    std::snprintf(buffer, sizeof buffer, "VOICES %s", pfc::VoiceName(e.voice));
    Text(6, 78, buffer, e.voice == pfc::kThrough ? kDim : kInk);
    if (s.bypass) Text(6, 90, "BYPASS", kWarn);
    else
    {
        std::snprintf(buffer, sizeof buffer, "%d NOTES", dcScale::pcsNoteCount(e.mask));
        Text(6, 90, buffer, kFaint);
    }

    DrawClock(e, g_sounding.load(std::memory_order_relaxed));
    DrawFoldMap(e);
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
    usb.product = "PitchFold";
    usb.audio = true;           // the computer records the Cardenza, and can play through its speaker
    usb.keyboard = false;
    usb.consumer = false;
    if (!USB::Init(usb)) ESP_LOGW(kTag, "USB not started (no USB MIDI or audio)");

    const esp_app_desc_t* app = esp_app_get_description();

    g_frame = static_cast<uint16_t*>(heap_caps_aligned_alloc(4, Display::WIDTH * Display::HEIGHT * 2, MALLOC_CAP_SPIRAM));
    if (g_frame == nullptr) g_frame = static_cast<uint16_t*>(heap_caps_malloc(Display::WIDTH * Display::HEIGHT * 2, MALLOC_CAP_8BIT));

    static State state;
    Load(state);

    g_events = xQueueCreate(128, sizeof(Event));
    static clair::Synth synth;
    g_synth = &synth;
    g_synth->setSampleRate(kRate, kPolyphony);
    const int patch = LoadPatch();
    g_synth->setPatch(clair::bank(patch));
    g_patch.store(patch);
    g_folding.settings = Effective(state);

    bool audio = report.audio;
    if (audio) audio = i2s_channel_enable(Audio::GetTxChannel()) == ESP_OK;
    if (audio)
    {
        xTaskCreatePinnedToCore(VoiceTask, "fold-voices", 4096, nullptr, 10, &g_voiceTask, 0);
        xTaskCreatePinnedToCore(AudioTask, "fold-audio", 6144, nullptr, 10, &g_audioTask, 1);
    }
    else ESP_LOGE(kTag, "no audio output: the keys and the screen go on without sound");

    char name[48];
    pfc::ScaleName(state.settings.mask, name, sizeof name);
    ESP_LOGI(kTag, "%s %s ready: %s %s, snap %s, voices %s, %s; reset reason %d, internal RAM free %u",
             app->project_name, app->version, pfc::PcName(state.settings.root, false), name,
             pfc::SnapName(state.settings.snap), pfc::VoiceName(state.settings.voice), clair::soundName(patch),
             static_cast<int>(esp_reset_reason()), static_cast<unsigned>(heap_caps_get_free_size(MALLOC_CAP_INTERNAL)));

    if (report.keyboard) Keyboard::enableLED(true);
    Display::FramePacer pacer;
    for (;;)
    {
        const uint32_t now = NowMs();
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
        PollRun(state, NowMs());

        if (report.display && pacer.DrawTick())
        {
            Draw(state, USB::Mounted(), now);
            Display::PresentChanged(g_frame);
        }
        if (pacer.Tick() % 6000 == 5999)
        {
            ESP_LOGI(kTag, "dsp %d.%d%% (worst block %d.%d%%), %u notes folded; reset reason %d, internal RAM free %u (largest %u)",
                     g_loadPermille.load() / 10, g_loadPermille.load() % 10, g_peakLoadPermille.load() / 10,
                     g_peakLoadPermille.load() % 10, static_cast<unsigned>(g_notesIn.load()),
                     static_cast<int>(esp_reset_reason()), static_cast<unsigned>(heap_caps_get_free_size(MALLOC_CAP_INTERNAL)),
                     static_cast<unsigned>(heap_caps_get_largest_free_block(MALLOC_CAP_INTERNAL)));
            g_peakLoadPermille.store(0);
        }
        cardenza::KeepCardTaskAwake();   // around CardenzaHAL's card task freeze (firmware/shared/CardTask.hpp)
        pacer.Wait();
    }
}
