// SPDX-License-Identifier: CC0-1.0
// ProgGenie for the Cardenza: chord progressions walked from the suite's corpus statistics (packages/proggen, the
// same walk as Progression Studio: the same seed gives the same chords), voice-led, looping in Clair's electric
// piano (packages/clair/cpp) and out over USB MIDI. Pick what follows any chord from the corpus's own suggestions.
//
// The keys (keyboard/legends.h; HOME stays the system menu's):
//   ok                   a new progression (the next seed);  del  the seed before
//   space                play, stop (the loop);  esc  stop, all notes off
//   1 2 3 4              the walk: method (markov, cadence, circle), variety, temperature, smart (trigram context)
//   5 6                  the harmonic rhythm, the bars (4 8 12 16)
//   7 8                  voice leading (strict, loose, none), the voicing (close, open, drop 2 ...)
//   shift + 1..8         the same, backwards
//   9 0                  tempo down, up;  tab  tap the tempo;  - =  the key down, up;  opt  major, minor
//   , /                  the slot before, after
//   z x c v b n          put the corpus's 1st .. 6th next chord into the slot (held while stopped: it sounds)
//   ctrl                 undo the last chord put in;  alt  chord names or Roman numerals
//   ; .                  the sound (Clair's six)
// USB MIDI in is played too; what ProgGenie plays goes out on channel 1.
//
// Three tasks: this one (keys, lights, screen, the generator and the loop, at 100 Hz) and two that render the synth
// (core 1 and core 0, block by block). Everything for the synth reaches it through a queue.

#include <algorithm>
#include <atomic>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstring>

#include <driver/i2s_std.h>
#include <esp_app_desc.h>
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
#include "font5x7.h"
#include "genie.h"
#include "UsbAudio.hpp"
#include "CardTask.hpp"

namespace {

namespace Audio = CardenzaHAL::Audio;
namespace Display = CardenzaHAL::Display;
namespace Keyboard = CardenzaHAL::Keyboard;
namespace Storage = CardenzaHAL::Storage;
namespace USB = CardenzaHAL::USB;

constexpr char kTag[] = "proggenie";

uint32_t NowMs() { return static_cast<uint32_t>(esp_timer_get_time() / 1000); }

// ---- The audio side (Clair's firmware's) -------------------------------------------------------------------------

constexpr double kRate = 44100;
constexpr int kPolyphony = 10;      // a voicing and its bass, and the tails of the one before (the oldest stolen)
constexpr int kBlock = 128;         // frames a block: 2.9 ms
constexpr uint8_t kPanic = 0xFF;    // our own message: everything silent at once

struct Event
{
    uint8_t data[3];
    uint8_t size;
    bool out;                       // also to USB MIDI (what ProgGenie plays, not what it hears)
};

QueueHandle_t g_events = nullptr;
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

std::atomic<int> g_patch{clair::kClearwater};
std::atomic<int> g_voices{0};
std::atomic<int> g_loadPermille{0};
std::atomic<int> g_peakLoadPermille{0};

void Send(uint8_t status, uint8_t a = 0, uint8_t b = 0, bool out = false)
{
    const Event event{{status, a, b}, static_cast<uint8_t>((status & 0xE0) == 0xC0 ? 2 : 3), out};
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
        return;
    }
    if ((data[0] >> 4) == 0xC)
    {
        const int patch = data[1] % clair::kSoundCount;
        g_synth->setPatch(clair::bank(patch));
        g_patch.store(patch, std::memory_order_relaxed);
        return;
    }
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
        while (xQueueReceive(g_events, &event, 0) == pdTRUE)
        {
            Handle(event.data, event.size);
            if (event.out && USB::Mounted())
            {
                const uint8_t packet[4] = {static_cast<uint8_t>(event.data[0] >> 4), event.data[0], event.data[1], event.data[2]};
                USB::MidiWrite(packet);
            }
        }
        uint8_t packet[4];
        for (int i = 0; i < 32 && USB::MidiRead(packet); ++i) Handle(packet + 1, BytesOfUsbMidi(packet[0]));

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

// ---- The state ---------------------------------------------------------------------------------------------------

constexpr int kSuggestLeft = 3, kSuggestRow = 3;     // z x c v b n
constexpr int kTempoMin = 40, kTempoMax = 220;
constexpr int kChordVelocity = 76, kBassVelocity = 92;

/** Notes sounding as one chord (the loop's or an audition), to be let go together. */
struct Sounding
{
    int count = 0;
    uint8_t notes[genie::kMaxNotes + 1];

    void Strike(const genie::Slot& slot)
    {
        Release();
        Send(0x90, slot.bass, kBassVelocity, true);
        notes[count++] = slot.bass;
        for (int i = 0; i < slot.count; ++i)
        {
            bool doubled = false;
            for (int k = 0; k < count; ++k) doubled |= notes[k] == slot.notes[i];
            if (doubled) continue;
            Send(0x90, slot.notes[i], kChordVelocity, true);
            notes[count++] = slot.notes[i];
        }
    }
    void Release()
    {
        for (int i = 0; i < count; ++i) Send(0x80, notes[i], 0, true);
        count = 0;
    }
};

struct State
{
    genie::Settings settings;
    genie::Progression prog;
    genie::Suggestion next[genie::kSuggestions];
    int nextCount = 0;
    int selected = 0;
    int bpm = 96;
    bool roman = false;
    bool shift = false;
    bool held[Keyboard::KEY_COUNT + 1] = {};
    // the loop
    bool playing = false;
    int strike = 0;
    uint32_t strikeAt = 0;
    Sounding loop, audition;
    // undo: one chord put in
    int undoSlot = -1, undoLabel = -1;
    uint32_t lastTap = 0;
    uint32_t generateMs = 0;
    char toast[44] = {};
    uint32_t toastUntil = 0;
};

void Say(State& s, const char* text, uint32_t ms = 2500)
{
    std::snprintf(s.toast, sizeof s.toast, "%s", text);
    s.toastUntil = NowMs() + ms;
}

void Save(const State& s)
{
    if (!Storage::IsMounted()) return;
    Storage::SettingsFile& f = Storage::AppSettings();
    const genie::Settings& g = s.settings;
    f.SetInt("minor", g.minor);
    f.SetInt("tonic", g.tonic);
    f.SetInt("method", g.method);
    f.SetInt("variety", g.variety);
    f.SetInt("temp", g.temperature);
    f.SetInt("smart", g.smart);
    f.SetInt("rhythm", g.rhythm);
    f.SetInt("bars", g.bars);
    f.SetInt("lead", g.lead);
    f.SetInt("shape", g.shape);
    f.SetInt("seed", static_cast<int>(g.seed));
    f.SetInt("bpm", s.bpm);
    f.SetInt("roman", s.roman ? 1 : 0);
    f.SetInt("patch", g_patch.load(std::memory_order_relaxed));
}

int LoadPatch()
{
    if (!Storage::IsMounted()) return clair::kClearwater;
    return Storage::AppSettings().GetInt("patch", clair::kClearwater, 0, clair::kSoundCount - 1);
}

void Load(State& s)
{
    if (!Storage::IsMounted()) return;
    const Storage::SettingsFile& f = Storage::AppSettings();
    genie::Settings& g = s.settings;
    g.minor = static_cast<uint8_t>(f.GetInt("minor", 0, 0, 1));
    g.tonic = static_cast<uint8_t>(f.GetInt("tonic", 0, 0, 11));
    g.method = static_cast<uint8_t>(f.GetInt("method", genie::kMarkov, 0, genie::kMethodCount - 1));
    g.variety = static_cast<uint8_t>(f.GetInt("variety", genie::kFresh, 0, genie::kVarietyCount - 1));
    g.temperature = static_cast<uint8_t>(f.GetInt("temp", 2, 0, genie::kTemperatureCount - 1));
    g.smart = static_cast<uint8_t>(f.GetInt("smart", 0, 0, genie::kSmartCount - 1));
    g.rhythm = static_cast<uint8_t>(f.GetInt("rhythm", genie::kHalf, 0, genie::kRhythmCount - 1));
    g.bars = static_cast<uint8_t>(f.GetInt("bars", 1, 0, genie::kBarsCount - 1));
    g.lead = static_cast<uint8_t>(f.GetInt("lead", genie::kStrict, 0, genie::kLeadCount - 1));
    g.shape = static_cast<uint8_t>(f.GetInt("shape", genie::kClose, 0, genie::kShapeCount - 1));
    g.seed = static_cast<uint32_t>(f.GetInt("seed", 1, 1, 999999));
    s.bpm = f.GetInt("bpm", 96, kTempoMin, kTempoMax);
    s.roman = f.GetInt("roman", 0, 0, 1) == 1;
}

uint32_t BeatMs(const State& s) { return 60000u / static_cast<uint32_t>(s.bpm); }

void Suggest(State& s) { s.nextCount = genie::Suggest(s.settings, s.prog, s.selected, s.next); }

void Generate(State& s)
{
    const int64_t start = esp_timer_get_time();
    genie::Generate(s.settings, s.prog);
    s.generateMs = static_cast<uint32_t>((esp_timer_get_time() - start) / 1000);
    s.selected = std::min(s.selected, s.prog.count - 1);
    s.undoSlot = -1;
    if (s.playing)
    {
        s.strike = 0;
        s.strikeAt = NowMs();
        s.loop.Strike(s.prog.slots[s.prog.strike[0].slot]);
    }
    Suggest(s);
    ESP_LOGI(kTag, "seed %u: %d chords, %d bars in %u ms", static_cast<unsigned>(s.settings.seed), s.prog.count, s.prog.bars,
             static_cast<unsigned>(s.generateMs));
}

void Revoice(State& s)
{
    genie::Revoice(s.settings, s.prog);
    Suggest(s);
}

void Start(State& s)
{
    if (s.prog.strikes == 0) return;
    s.playing = true;
    s.strike = 0;
    s.strikeAt = NowMs();
    s.audition.Release();
    s.loop.Strike(s.prog.slots[s.prog.strike[0].slot]);
}

void Stop(State& s)
{
    s.playing = false;
    s.loop.Release();
}

/** The loop: the next strike when this one's beats are up (kept on the beat grid, not on the tick). */
void Poll(State& s, uint32_t now)
{
    if (!s.playing || s.prog.strikes == 0) return;
    const uint32_t beat = BeatMs(s);
    for (int guard = 0; guard < 4; ++guard)
    {
        const uint32_t length = s.prog.strike[s.strike].beats * beat;
        if (static_cast<int32_t>(now - (s.strikeAt + length)) < 0) return;
        s.strikeAt += length;
        if (static_cast<int32_t>(now - s.strikeAt) > static_cast<int32_t>(4 * beat)) s.strikeAt = now;   // after a stall
        s.strike = (s.strike + 1) % s.prog.strikes;
        s.loop.Strike(s.prog.slots[s.prog.strike[s.strike].slot]);
    }
}

// ---- The keys ----------------------------------------------------------------------------------------------------

template <class T>
void Step(T& value, int count, int by)
{
    value = static_cast<T>((value + count + by) % count);
}

void Setting(State& s, int which)
{
    genie::Settings& g = s.settings;
    const int by = s.shift ? -1 : 1;
    char text[44];
    switch (which)
    {
    case 1: Step(g.method, genie::kMethodCount, by); std::snprintf(text, sizeof text, "METHOD: %s", genie::MethodName(g.method)); break;
    case 2: Step(g.variety, genie::kVarietyCount, by); std::snprintf(text, sizeof text, "VARIETY: %s", genie::VarietyName(g.variety)); break;
    case 3:
        Step(g.temperature, genie::kTemperatureCount, by);
        std::snprintf(text, sizeof text, "TEMPERATURE %g", genie::TemperatureOf(g));
        break;
    case 4: Step(g.smart, genie::kSmartCount, by); std::snprintf(text, sizeof text, "SMART CONTEXT: %s", genie::SmartName(g.smart)); break;
    case 5: Step(g.rhythm, genie::kRhythmCount, by); std::snprintf(text, sizeof text, "RHYTHM: %s", genie::RhythmName(g.rhythm)); break;
    case 6: Step(g.bars, genie::kBarsCount, by); std::snprintf(text, sizeof text, "%d BARS", genie::BarsOf(g)); break;
    case 7: Step(g.lead, genie::kLeadCount, by); std::snprintf(text, sizeof text, "VOICE LEADING: %s", genie::LeadName(g.lead)); break;
    case 8: Step(g.shape, genie::kShapeCount, by); std::snprintf(text, sizeof text, "VOICING: %s", genie::ShapeName(g.shape)); break;
    default: return;
    }
    Say(s, text);
    if (which >= 7) Revoice(s);   // the same chords, voiced anew
    else Generate(s);             // the same seed, walked anew
    Save(s);
}

void Put(State& s, int index)
{
    if (index >= s.nextCount)
    {
        Say(s, s.nextCount ? "NOT THAT MANY NEXT CHORDS" : "NO NEXT CHORD IN THE CORPUS");
        return;
    }
    s.undoSlot = s.selected;
    s.undoLabel = s.prog.slots[s.selected].label;
    genie::Replace(s.settings, s.prog, s.selected, s.next[index].label);
    if (!s.playing) s.audition.Strike(s.prog.slots[s.selected]);
    Suggest(s);
}

void KeyDown(State& s, int number)
{
    const auto at = Keyboard::KeyPosition(number);
    if (at.y == kSuggestRow && at.x >= kSuggestLeft && at.x < kSuggestLeft + genie::kSuggestions)
    {
        Put(s, at.x - kSuggestLeft);
        return;
    }
    switch (number)
    {
    case Keyboard::kKeyEsc: Stop(s); s.audition.Release(); Send(kPanic); return;
    case Keyboard::kKeyShift: s.shift = true; return;
    case Keyboard::kKeyOk:
        s.settings.seed = s.settings.seed >= 999999 ? 1 : s.settings.seed + 1;
        Generate(s);
        Save(s);
        return;
    case Keyboard::kKeyDel:
        if (s.settings.seed <= 1) { Say(s, "THE FIRST SEED"); return; }
        s.settings.seed -= 1;
        Generate(s);
        Save(s);
        return;
    case Keyboard::kKeySpace: if (s.playing) Stop(s); else Start(s); return;
    case Keyboard::kKeyTab:
    {
        const uint32_t now = NowMs(), gap = now - s.lastTap;
        s.lastTap = now;
        if (gap >= 270 && gap <= 1500)
        {
            s.bpm = std::clamp(static_cast<int>((60000 + gap / 2) / gap), kTempoMin, kTempoMax);
            Save(s);
        }
        return;
    }
    case Keyboard::kKeyLeft:
    case Keyboard::kKeyRight:
        if (s.prog.count == 0) return;
        s.selected = (s.selected + (number == Keyboard::kKeyRight ? 1 : s.prog.count - 1)) % s.prog.count;
        Suggest(s);
        if (!s.playing) s.audition.Strike(s.prog.slots[s.selected]);
        return;
    case Keyboard::kKeyUp:
    case Keyboard::kKeyDown:
    {
        const int patch = (g_patch.load() + (number == Keyboard::kKeyUp ? 1 : clair::kSoundCount - 1)) % clair::kSoundCount;
        Send(0xC0, static_cast<uint8_t>(patch));
        g_patch.store(patch);
        Save(s);
        return;
    }
    case Keyboard::kKeyCtrl:
        if (s.undoSlot < 0) { Say(s, "NOTHING TO UNDO"); return; }
        genie::Replace(s.settings, s.prog, s.undoSlot, s.undoLabel);
        s.selected = s.undoSlot;
        s.undoSlot = -1;
        Suggest(s);
        Say(s, "UNDONE");
        return;
    case Keyboard::kKeyAlt: s.roman = !s.roman; Save(s); return;
    case Keyboard::kKeyOpt:
        s.settings.minor = s.settings.minor ? 0 : 1;
        Generate(s);
        Save(s);
        return;
    default: break;
    }
    if (at.y != 0) return;
    if (at.x >= 1 && at.x <= 8) Setting(s, at.x);
    else if (at.x == 9 || at.x == 10)
    {
        s.bpm = std::clamp(s.bpm + (at.x == 9 ? -4 : 4), kTempoMin, kTempoMax);
        Save(s);
    }
    else if (at.x == 11 || at.x == 12)
    {
        s.settings.tonic = static_cast<uint8_t>((s.settings.tonic + (at.x == 11 ? 11 : 1)) % 12);
        Revoice(s);   // the same progression in the new key
        Save(s);
    }
}

void KeyUp(State& s, int number)
{
    const auto at = Keyboard::KeyPosition(number);
    const bool suggestion = at.y == kSuggestRow && at.x >= kSuggestLeft && at.x < kSuggestLeft + genie::kSuggestions;
    if (suggestion || number == Keyboard::kKeyLeft || number == Keyboard::kKeyRight) s.audition.Release();
    if (number == Keyboard::kKeyShift) s.shift = false;
}

void Lights(const State& s, uint32_t now)
{
    Keyboard::LedFrame leds{};
    auto set = [&](int number, int perceived) {
        const auto at = Keyboard::KeyPosition(number);
        leds[at.y * Keyboard::LED_COLUMNS + at.x] = Keyboard::Light::PerceivedToLevel(perceived);
    };
    auto setAt = [&](int x, int y, int perceived) { set(y * 14 + x + 1, perceived); };
    for (int x = 1; x <= 8; ++x) setAt(x, 0, s.held[x + 1] ? 15 : x <= 4 ? 6 : 4);
    for (int x = 9; x <= 12; ++x) setAt(x, 0, 3);
    for (int i = 0; i < genie::kSuggestions; ++i)
        setAt(kSuggestLeft + i, kSuggestRow, i < s.nextCount ? (s.held[kSuggestRow * 14 + kSuggestLeft + i + 1] ? 15 : 10 - i) : 1);
    set(Keyboard::kKeyEsc, 3);
    set(Keyboard::kKeyOk, 10);
    set(Keyboard::kKeyDel, s.settings.seed > 1 ? 5 : 1);
    set(Keyboard::kKeyTab, now % BeatMs(s) < 80 ? 12 : 3);
    set(Keyboard::kKeyShift, s.shift ? 15 : 4);
    set(Keyboard::kKeySpace, s.playing ? 15 : 6);
    set(Keyboard::kKeyCtrl, s.undoSlot >= 0 ? 8 : 1);
    set(Keyboard::kKeyAlt, s.roman ? 9 : 4);
    set(Keyboard::kKeyOpt, 5);
    set(Keyboard::kKeyLeft, 6);
    set(Keyboard::kKeyRight, 6);
    set(Keyboard::kKeyUp, 3);
    set(Keyboard::kKeyDown, 3);
    Keyboard::setLEDFrame(leds);
}

// ---- The screen --------------------------------------------------------------------------------------------------

constexpr uint16_t Rgb(int r, int g, int b) { return static_cast<uint16_t>(((r & 0xF8) << 8) | ((g & 0xFC) << 3) | (b >> 3)); }

constexpr uint16_t kBackground = Rgb(14, 18, 30);
constexpr uint16_t kInk = Rgb(236, 236, 244);
constexpr uint16_t kDim = Rgb(128, 134, 160);
constexpr uint16_t kFaint = Rgb(44, 52, 76);
constexpr uint16_t kAccent = Rgb(250, 204, 90);     // the genie's gold
constexpr uint16_t kCool = Rgb(120, 200, 255);
constexpr uint16_t kWarn = Rgb(255, 120, 110);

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

/** Text, at most `max` characters (0: all). */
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

int TextWidth(const char* s, int scale = 1) { return static_cast<int>(std::strlen(s)) * font5x7::kAdvance * scale; }

/** A chord's text in a cell: centred, cut to fit. */
void CellText(int x, int y, int w, const char* s, uint16_t c)
{
    const int fit = std::max(1, (w - 2) / font5x7::kAdvance);
    const int len = std::min(static_cast<int>(std::strlen(s)), fit);
    Text(x + (w - len * font5x7::kAdvance + 1) / 2, y, s, c, 1, fit);
}

constexpr int kGridY = 16, kRowH = 17, kRows = 4, kBarsPerRow = 2;

/** The bars, two to a row, four rows at a time (the window follows the loop, or the selected slot). */
void DrawGrid(const State& s)
{
    const genie::Progression& p = s.prog;
    const int barW = (Display::WIDTH - 8) / kBarsPerRow;
    int focusBar = 0;
    for (int k = 0; k < p.strikes; ++k)
        if (s.playing ? k == s.strike : (!p.strike[k].held && p.strike[k].slot == s.selected)) focusBar = p.strike[k].bar;
    const int totalRows = (p.bars + kBarsPerRow - 1) / kBarsPerRow;
    const int firstRow = std::clamp(focusBar / kBarsPerRow - 1, 0, std::max(0, totalRows - kRows));
    int beat = 0, bar = -1;
    for (int k = 0; k < p.strikes; ++k)
    {
        const genie::Strike& st = p.strike[k];
        if (st.bar != bar) { bar = st.bar; beat = 0; }
        const int row = st.bar / kBarsPerRow - firstRow;
        if (row >= 0 && row < kRows)
        {
            const int barX = 4 + (st.bar % kBarsPerRow) * barW;
            const int x = barX + beat * barW / 4, w = std::max(6, st.beats * barW / 4);
            const int y = kGridY + row * kRowH;
            const bool now = s.playing && k == s.strike;
            const bool sel = !st.held && st.slot == s.selected;
            const genie::Slot& slot = p.slots[st.slot];
            if (now) Fill(x + 1, y + 1, w - 2, kRowH - 2, kAccent);
            if (sel) Outline(x + 1, y + 1, w - 2, kRowH - 2, now ? kInk : kCool);
            const char* text = st.held ? "%" : s.roman ? slot.roman : slot.symbol;
            CellText(x, y + 5, w, text, now ? kBackground : st.held ? kDim : kInk);
            if (beat == 0) Fill(barX, y + 2, 1, kRowH - 4, kFaint);
        }
        beat += st.beats;
    }
    // where the window is, when the bars do not fit
    if (totalRows > kRows)
    {
        const int h = kRows * kRowH, thumb = h * kRows / totalRows;
        Fill(Display::WIDTH - 3, kGridY, 1, h, kFaint);
        Fill(Display::WIDTH - 3, kGridY + h * firstRow / totalRows, 1, thumb, kDim);
    }
}

void Draw(const State& s, bool usb, uint32_t now)
{
    Fill(0, 0, Display::WIDTH, Display::HEIGHT, kBackground);
    char buffer[64];
    const genie::Settings& g = s.settings;

    // The title line: the name, the key, the tempo, USB MIDI.
    Text(6, 4, "PROGGENIE", kAccent);
    std::snprintf(buffer, sizeof buffer, "%s %s", genie::TonicName(g), g.minor ? "MINOR" : "MAJOR");
    Text(68, 4, buffer, kInk);
    std::snprintf(buffer, sizeof buffer, "%d BPM", s.bpm);
    Text(146, 4, buffer, s.playing && now % BeatMs(s) < 90 ? kAccent : kDim);
    Text(Display::WIDTH - 6 - TextWidth("USB"), 4, "USB", usb ? kAccent : kFaint);

    DrawGrid(s);

    // The walk and the voicing.
    const int y1 = kGridY + kRows * kRowH + 3;
    std::snprintf(buffer, sizeof buffer, "%s %s T%g SMART %s", genie::MethodName(g.method), genie::VarietyName(g.variety),
                  genie::TemperatureOf(g), genie::SmartName(g.smart));
    Text(6, y1, buffer, kDim);
    std::snprintf(buffer, sizeof buffer, "SEED %u", static_cast<unsigned>(g.seed));
    Text(Display::WIDTH - 6 - TextWidth(buffer), y1, buffer, kInk);
    std::snprintf(buffer, sizeof buffer, "%s x%d  %s %s", genie::RhythmName(g.rhythm), genie::BarsOf(g), genie::LeadName(g.lead),
                  genie::ShapeName(g.shape));
    Text(6, y1 + 10, buffer, kDim);

    // What may follow the slot before the selected one: z .. n.
    const int y2 = y1 + 21, cellW = 34;
    Text(6, y2 + 3, "NEXT", kDim);
    for (int i = 0; i < genie::kSuggestions; ++i)
    {
        const int x = 36 + i * cellW;
        if (i >= s.nextCount) { Outline(x, y2, cellW - 2, 13, kFaint); continue; }
        const bool chosen = s.next[i].label == s.prog.slots[s.selected].label;
        if (chosen) Fill(x, y2, cellW - 2, 13, kCool);
        else Outline(x, y2, cellW - 2, 13, i == 0 ? kDim : kFaint);
        CellText(x, y2 + 3, cellW - 2, s.roman ? s.next[i].roman : s.next[i].symbol, chosen ? kBackground : kInk);
    }

    // The bottom line: what just happened, else the slot and the sound.
    const int y3 = Display::HEIGHT - 10;
    if (static_cast<int32_t>(s.toastUntil - now) > 0) Text(6, y3, s.toast, kAccent);
    else
    {
        const genie::Slot& slot = s.prog.slots[s.selected];
        std::snprintf(buffer, sizeof buffer, "%d/%d %s", s.selected + 1, s.prog.count, s.roman ? slot.symbol : slot.roman);
        Text(6, y3, buffer, kCool);
        std::snprintf(buffer, sizeof buffer, "%s", clair::soundName(g_patch.load(std::memory_order_relaxed)));
        for (char* c = buffer; *c; ++c) *c = static_cast<char>(*c >= 'a' && *c <= 'z' ? *c - 'a' + 'A' : *c);
        const int load = g_loadPermille.load(std::memory_order_relaxed);
        Text(Display::WIDTH - 6 - TextWidth(buffer), y3, buffer, load > 850 ? kWarn : kDim);
    }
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
    usb.product = "ProgGenie";
    usb.audio = true;           // the computer records the Cardenza, and can play through its speaker
    usb.keyboard = false;
    usb.consumer = false;
    if (!USB::Init(usb)) ESP_LOGW(kTag, "USB not started (no USB MIDI or audio)");

    const esp_app_desc_t* app = esp_app_get_description();

    genie::Begin();
    static State state;
    Load(state);

    g_events = xQueueCreate(128, sizeof(Event));
    static clair::Synth synth;
    g_synth = &synth;
    g_synth->setSampleRate(kRate, kPolyphony);
    const int patch = LoadPatch();
    g_synth->setPatch(clair::bank(patch));
    g_patch.store(patch);

    bool audio = report.audio;
    if (audio) audio = i2s_channel_enable(Audio::GetTxChannel()) == ESP_OK;
    if (audio)
    {
        xTaskCreatePinnedToCore(VoiceTask, "genie-voices", 4096, nullptr, 10, &g_voiceTask, 0);
        xTaskCreatePinnedToCore(AudioTask, "genie-audio", 6144, nullptr, 10, &g_audioTask, 1);
    }
    else ESP_LOGE(kTag, "no audio output: the keys and the screen go on without sound");

    Generate(state);
    ESP_LOGI(kTag, "%s %s ready: %s %s, seed %u, %d BPM, %s", app->project_name, app->version, genie::TonicName(state.settings),
             state.settings.minor ? "minor" : "major", static_cast<unsigned>(state.settings.seed), state.bpm, clair::soundName(patch));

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
        Poll(state, NowMs());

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
