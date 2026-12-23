// SPDX-License-Identifier: CC0-1.0
// Menagerie for the Cardenza: the suite's many-engine synth (packages/menagerie/cpp, the same engines as the page,
// the plugin and Vane, in float here), played on the keys as an isomorphic grid and from USB MIDI, out of the
// speaker. Fifteen engines (all but Fieldwork studies, which need a study from a file), their presets, and drift:
// the held sound wandering around its settings.
//
// The keys (keyboard/legends.h; HOME stays the system menu's):
//   rows 2-4 from the second column           the grid: a semitone to the right, a fourth up a row; z is C3
//     (q..\, shift a..ok, opt alt z..space)
//   1 2                                       engine: previous, next
//   3 4                                       preset: previous, next
//   5                                         drift on or off
//   7 8 9 0                                   velocity: soft, medium, firm, full
//   - =                                       octave down, up
//   tab (held)                                sustain
//   esc                                       all notes off
// USB MIDI: notes, CC1 mod, CC2/CC11 and pressure, bend; CC0 (bank select) chooses the engine by its number,
// program change the engine's preset.
//
// Two tasks, as Clair's firmware: this one (keys, lights, screen, at 100 Hz) and the audio task on core 1, which owns
// the sound: every event reaches it through a queue, and it reads USB MIDI itself, between blocks. A new engine is
// made here (it allocates its voices) and handed over whole; the audio task hands the old one back to be deleted.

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

#define MENAGERIE_NO_STUDY 1
#include "MenagerieBorrowed.hpp"
#include "font5x7.h"

namespace {

namespace Audio = CardenzaHAL::Audio;
namespace Display = CardenzaHAL::Display;
namespace Keyboard = CardenzaHAL::Keyboard;
namespace Storage = CardenzaHAL::Storage;
namespace USB = CardenzaHAL::USB;
namespace mg = menagerie;

constexpr char kTag[] = "menagerie";

// ---- The engines --------------------------------------------------------------------------------------------------

/** The engines this board plays: every one but the study (it needs a study from a file). */
int g_engines[mg::kEngineCount];
int g_engineCount = 0;

int EngineAt(int i) { return g_engines[((i % g_engineCount) + g_engineCount) % g_engineCount]; }

// ---- The audio side -----------------------------------------------------------------------------------------------

constexpr double kRate = 44100;
constexpr int kPolyphony = 6;       // voices an engine renders at most
constexpr int kBlock = 128;         // frames a block: 2.9 ms
constexpr uint8_t kPanic = 0xFF;    // our own messages: everything silent at once,
constexpr uint8_t kSound = 0xFE;    // a new sound (the pointer in `sound`),
constexpr uint8_t kDrift = 0xFD;    // drift on or off (data[1])

/** What plays: one engine with a preset, and its loudness. Made on the keys' task, played on the audio task. */
struct Sound
{
    mg::Host host;
    int engine = 0, preset = -1;
    float gain = 0.5f;
};

struct Event
{
    uint8_t data[3];
    uint8_t size;
    Sound* sound;
};

QueueHandle_t g_events = nullptr;
QueueHandle_t g_retired = nullptr;  // sounds the audio task let go of, for the keys' task to delete
Sound* g_sound = nullptr;           // the audio task's

// What the screen shows of the audio task, written there, read here.
std::atomic<int> g_loadPermille{0};
std::atomic<int> g_peakLoadPermille{0};
std::atomic<int> g_voices{0};
// What the sound that just left cost while it sounded (the log, one line per sound): its engine, preset, the mean
// and the worst of its blocks with sound, in per mille of a block; ready says a report waits.
std::atomic<int> g_reportEngine{-1}, g_reportPreset{-1}, g_reportMean{0}, g_reportWorst{0}, g_reportBlocks{0};
std::atomic<bool> g_reportReady{false};
std::atomic<uint8_t> g_sounding[128];
std::atomic<int> g_bankAsked{-1};      // USB MIDI asked for an engine (CC0) or a preset (program change): the keys'
std::atomic<int> g_programAsked{-1};   // task makes it

void Send(uint8_t status, uint8_t a = 0, uint8_t b = 0, Sound* sound = nullptr)
{
    const Event event{{status, a, b}, static_cast<uint8_t>((status & 0xE0) == 0xC0 ? 2 : 3), sound};
    if (g_events != nullptr) xQueueSend(g_events, &event, sound ? portMAX_DELAY : 0);
}

int BytesOfUsbMidi(uint8_t cin)
{
    switch (cin & 0x0F)
    {
    case 0x8: case 0x9: case 0xA: case 0xB: case 0xE: return 3;
    case 0xC: case 0xD: return 2;
    default: return 0;  // SysEx and the rest: not for the engines
    }
}

// Sustain, here: the host has no pedal of its own. Notes let go while it is down end when it comes up.
bool g_sustain = false;
bool g_heldBySustain[128] = {};
mg::Drift g_drift;
bool g_driftOn = false;

void StartDrift()
{
    if (g_sound) g_drift.start(g_sound->engine, g_sound->host.params(), 0.08f, 0.3f);
}

void Handle(const uint8_t* data, int size)
{
    if (size <= 0 || g_sound == nullptr) return;
    mg::Host& host = g_sound->host;
    const int op = data[0] >> 4;
    if (data[0] == kPanic)
    {
        host.allOff();
        g_sustain = false;
        std::fill(std::begin(g_heldBySustain), std::end(g_heldBySustain), false);
        for (auto& n : g_sounding) n.store(0, std::memory_order_relaxed);
        return;
    }
    if (data[0] == kDrift)
    {
        g_driftOn = data[1] != 0;
        if (g_driftOn) StartDrift();
        else if (g_sound->preset >= 0) host.setParams(mg::kEngines[g_sound->engine].presets[g_sound->preset].values);
        return;
    }
    if (op == 0xC) { g_programAsked.store(data[1]); return; }
    if (op == 0xB && size >= 3 && data[1] == 0) { g_bankAsked.store(data[2]); return; }
    if (op == 0xB && size >= 3 && data[1] == 64)
    {
        g_sustain = data[2] >= 64;
        if (!g_sustain)
            for (int n = 0; n < 128; ++n)
                if (g_heldBySustain[n]) { g_heldBySustain[n] = false; const uint8_t off[3] = {0x80, uint8_t(n), 0}; host.midi(off, 3); }
        return;
    }
    if (size >= 3 && (op == 0x9 || op == 0x8))
    {
        const int note = data[1] & 0x7F;
        auto& count = g_sounding[note];
        const uint8_t now = count.load(std::memory_order_relaxed);
        const bool on = op == 0x9 && data[2] > 0;
        if (on) count.store(now < 255 ? now + 1 : now, std::memory_order_relaxed);
        else if (now > 0) count.store(now - 1, std::memory_order_relaxed);
        if (!on && g_sustain) { g_heldBySustain[note] = true; return; }
        if (on) g_heldBySustain[note] = false;
    }
    if (op == 0xB && size >= 3 && (data[1] == 120 || data[1] == 123))
        for (auto& n : g_sounding) n.store(0, std::memory_order_relaxed);
    host.midi(data, size);
}

void AudioTask(void*)
{
    i2s_chan_handle_t tx = Audio::GetTxChannel();
    static float mono[kBlock];
    static int16_t pcm[kBlock * 2];
    const int64_t blockUs = static_cast<int64_t>(kBlock * 1e6 / kRate);
    float load = 0;
    int64_t soundSum = 0;
    int soundBlocks = 0, soundWorst = 0;
    for (;;)
    {
        Event event;
        while (xQueueReceive(g_events, &event, 0) == pdTRUE)
        {
            if (event.data[0] == kSound && event.sound)
            {
                if (g_sound && soundBlocks > 0 && !g_reportReady.load(std::memory_order_acquire))
                {
                    g_reportEngine.store(g_sound->engine, std::memory_order_relaxed);
                    g_reportPreset.store(g_sound->preset, std::memory_order_relaxed);
                    g_reportMean.store(static_cast<int>(soundSum / soundBlocks), std::memory_order_relaxed);
                    g_reportWorst.store(soundWorst, std::memory_order_relaxed);
                    g_reportBlocks.store(soundBlocks, std::memory_order_relaxed);
                    g_reportReady.store(true, std::memory_order_release);
                }
                soundSum = 0; soundBlocks = 0; soundWorst = 0;
                if (g_sound) { g_sound->host.allOff(); xQueueSend(g_retired, &g_sound, portMAX_DELAY); }
                g_sound = event.sound;
                std::fill(std::begin(g_heldBySustain), std::end(g_heldBySustain), false);
                for (auto& n : g_sounding) n.store(0, std::memory_order_relaxed);
                if (g_driftOn) StartDrift();
                continue;
            }
            Handle(event.data, event.size);
        }
        uint8_t packet[4];
        for (int i = 0; i < 32 && USB::MidiRead(packet); ++i) Handle(packet + 1, BytesOfUsbMidi(packet[0]));

        const int64_t start = esp_timer_get_time();
        std::fill(std::begin(mono), std::end(mono), 0.0f);
        int live = 0;
        if (g_sound)
        {
            g_sound->host.render(mono, 0, kBlock);
            if (g_driftOn)
            {
                mg::real p[mg::kMaxParams];
                g_drift.step(kBlock / static_cast<float>(kRate), p);
                g_sound->host.setParams(p);
            }
            live = g_sound->host.anySound() ? 1 : 0;
        }
        // worklet.js: half level, the preset's trim, and a soft limit
        const float g = g_sound ? g_sound->gain : 0.5f;
        for (int i = 0; i < kBlock; ++i)
        {
            const float v = mono[i] * g;
            const int16_t s = static_cast<int16_t>(std::lrintf(v / std::sqrt(1.0f + v * v) * 32767.0f));
            pcm[2 * i] = s;
            pcm[2 * i + 1] = s;
        }
        const int permille = static_cast<int>((esp_timer_get_time() - start) * 1000 / blockUs);
        load += (permille - load) * 0.02f;
        g_loadPermille.store(static_cast<int>(load), std::memory_order_relaxed);
        if (permille > g_peakLoadPermille.load(std::memory_order_relaxed)) g_peakLoadPermille.store(permille, std::memory_order_relaxed);
        if (live)
        {
            soundSum += permille;
            ++soundBlocks;
            soundWorst = std::max(soundWorst, permille);
        }
        int held = 0;
        for (const auto& n : g_sounding) held += n.load(std::memory_order_relaxed) > 0;
        g_voices.store(std::min(held, kPolyphony) + (held == 0 ? live : 0), std::memory_order_relaxed);

        std::size_t written = 0;
        i2s_channel_write(tx, pcm, sizeof(pcm), &written, portMAX_DELAY);
    }
}

// ---- The keys -----------------------------------------------------------------------------------------------------

constexpr int kGridLeft = 1, kGridColumns = 13, kGridTop = 1, kGridRows = 3;
constexpr int kAnchorX = 3, kAnchorNote = 48;  // z (x = 3 on the bottom row: ctrl opt alt z ...) is C3
constexpr int kVelocities[4] = {48, 76, 100, 127};
constexpr int kOctaveLimit = 3;

int GridNote(int x, int y, int octave) { return kAnchorNote + 12 * octave + (x - kAnchorX) + 5 * (kGridTop + kGridRows - 1 - y); }
bool OnGrid(int x, int y) { return x >= kGridLeft && x < kGridLeft + kGridColumns && y >= kGridTop && y < kGridTop + kGridRows; }

struct State
{
    int engineSlot = 0;      // index into g_engines
    int preset = 0;
    int octave = 0;
    int velocity = 2;        // index into kVelocities
    bool sustain = false;
    bool drift = false;
    int8_t sent[Keyboard::KEY_COUNT + 1];  // the note each grid key sent (-1: none), by key number
    bool held[Keyboard::KEY_COUNT + 1] = {};
    State() { std::fill(std::begin(sent), std::end(sent), static_cast<int8_t>(-1)); }
    int engine() const { return EngineAt(engineSlot); }
    const mg::EngineInfo& info() const { return mg::kEngines[engine()]; }
};

void Save(const State& s)
{
    if (!Storage::IsMounted()) return;
    Storage::SettingsFile& settings = Storage::AppSettings();
    settings.SetInt("engine", s.engineSlot);
    settings.SetInt("preset", s.preset);
    settings.SetInt("octave", s.octave);
    settings.SetInt("velocity", s.velocity);
    settings.SetInt("drift", s.drift ? 1 : 0);
}

void Load(State& s)
{
    if (!Storage::IsMounted()) return;
    const Storage::SettingsFile& settings = Storage::AppSettings();
    s.engineSlot = settings.GetInt("engine", 0, 0, g_engineCount - 1);
    s.preset = settings.GetInt("preset", 0, 0, 63);
    s.octave = settings.GetInt("octave", 0, -kOctaveLimit, kOctaveLimit);
    s.velocity = settings.GetInt("velocity", 2, 0, 3);
    s.drift = settings.GetInt("drift", 0, 0, 1) != 0;
}

/** Make the engine and preset the state names, and hand them to the audio task. Off the audio task: it allocates. */
void MakeSound(State& s)
{
    Sound* old = nullptr;
    while (g_retired && xQueueReceive(g_retired, &old, 0) == pdTRUE) delete old;
    const mg::EngineInfo& e = s.info();
    if (e.presetCount > 0) s.preset = ((s.preset % e.presetCount) + e.presetCount) % e.presetCount;
    else s.preset = 0;
    Sound* sound = new Sound();
    sound->engine = s.engine();
    sound->host.setEngine(sound->engine, kRate, kPolyphony);
    if (e.presetCount > 0)
    {
        sound->preset = s.preset;
        sound->host.setParams(e.presets[s.preset].values);
        sound->gain = 0.5f * std::pow(10.0f, static_cast<float>(e.presets[s.preset].level) / 20.0f);
    }
    Send(kSound, 0, 0, sound);
}

void KeyDown(State& s, int number)
{
    const auto at = Keyboard::KeyPosition(number);
    if (OnGrid(at.x, at.y))
    {
        const int note = GridNote(at.x, at.y, s.octave);
        if (note < 0 || note > 127) return;
        s.sent[number] = static_cast<int8_t>(note);
        Send(0x90, static_cast<uint8_t>(note), static_cast<uint8_t>(kVelocities[s.velocity]));
        return;
    }
    if (at.y != 0)
    {
        if (number == Keyboard::kKeyTab) { s.sustain = true; Send(0xB0, 64, 127); }
        return;
    }
    if (number == Keyboard::kKeyEsc) { Send(kPanic); return; }
    switch (at.x)
    {
    case 1: s.engineSlot = (s.engineSlot + g_engineCount - 1) % g_engineCount; s.preset = 0; MakeSound(s); break;
    case 2: s.engineSlot = (s.engineSlot + 1) % g_engineCount; s.preset = 0; MakeSound(s); break;
    case 3: --s.preset; MakeSound(s); break;
    case 4: ++s.preset; MakeSound(s); break;
    case 5: s.drift = !s.drift; Send(kDrift, s.drift ? 1 : 0); break;
    case 7: case 8: case 9: case 10: s.velocity = at.x - 7; break;
    case 11: if (s.octave > -kOctaveLimit) --s.octave; break;
    case 12: if (s.octave < kOctaveLimit) ++s.octave; break;
    default: return;
    }
    Save(s);
}

void KeyUp(State& s, int number)
{
    if (s.sent[number] >= 0)
    {
        Send(0x80, static_cast<uint8_t>(s.sent[number]), 64);
        s.sent[number] = -1;
    }
    if (number == Keyboard::kKeyTab && s.sustain) { s.sustain = false; Send(0xB0, 64, 0); }
}

/** What USB MIDI asked for (bank select, program change), made here. */
void FollowUsb(State& s)
{
    const int bank = g_bankAsked.exchange(-1);
    const int program = g_programAsked.exchange(-1);
    if (bank < 0 && program < 0) return;
    if (bank >= 0)
        for (int i = 0; i < g_engineCount; ++i)
            if (g_engines[i] == bank) { s.engineSlot = i; s.preset = 0; }
    if (program >= 0) s.preset = program;
    MakeSound(s);
    Save(s);
}

void Lights(const State& s)
{
    Keyboard::LedFrame leds{};
    auto set = [&](int x, int y, int perceived) { leds[y * Keyboard::LED_COLUMNS + x] = Keyboard::Light::PerceivedToLevel(perceived); };
    for (int y = kGridTop; y < kGridTop + kGridRows; ++y)
        for (int x = kGridLeft; x < kGridLeft + kGridColumns; ++x)
        {
            const int note = GridNote(x, y, s.octave);
            const bool sounding = note >= 0 && note < 128 && g_sounding[note].load(std::memory_order_relaxed) > 0;
            set(x, y, sounding ? 15 : note % 12 == 0 ? 7 : 2);
        }
    for (int x = 1; x <= 4; ++x) set(x, 0, 6);
    set(5, 0, s.drift ? 15 : 4);
    for (int v = 0; v < 4; ++v) set(7 + v, 0, v == s.velocity ? 12 : 3);
    set(11, 0, s.octave > -kOctaveLimit ? 5 : 1);
    set(12, 0, s.octave < kOctaveLimit ? 5 : 1);
    set(0, 0, 3);  // esc
    set(0, 1, s.sustain ? 15 : 3);  // tab
    Keyboard::setLEDFrame(leds);
}

// ---- The screen ---------------------------------------------------------------------------------------------------

constexpr uint16_t Rgb(int r, int g, int b) { return static_cast<uint16_t>(((r & 0xF8) << 8) | ((g & 0xFC) << 3) | (b >> 3)); }

constexpr uint16_t kBackground = Rgb(18, 14, 28);
constexpr uint16_t kInk = Rgb(236, 232, 240);
constexpr uint16_t kDim = Rgb(124, 116, 144);
constexpr uint16_t kFaint = Rgb(48, 40, 66);
constexpr uint16_t kAccent = Rgb(156, 120, 255);   // the icon's violet
constexpr uint16_t kWarm = Rgb(255, 196, 92);

// The frame in PSRAM (PresentChanged copies it into the HAL's own buffers): its 64 KB of internal RAM go to the engines'
// code instead, which runs from IRAM (linker.lf).
uint16_t* g_frame = nullptr;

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

/** Text at a whole-pixel scale, cut at maxChars; returns its width. */
int Text(int x, int y, const char* s, uint16_t c, int scale = 1, int maxChars = 64)
{
    int pen = x;
    for (int n = 0; *s && n < maxChars; ++s, ++n)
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

const char* NoteName(int note)
{
    static const char* const names[12] = {"C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"};
    return names[((note % 12) + 12) % 12];
}

void Draw(const State& s, bool usb)
{
    Fill(0, 0, Display::WIDTH, Display::HEIGHT, kBackground);
    const mg::EngineInfo& e = s.info();
    char buffer[64];

    // The title line: the name, which engine of how many, USB MIDI.
    Text(6, 5, "MENAGERIE", kAccent);
    std::snprintf(buffer, sizeof(buffer), "%d/%d", s.engineSlot + 1, g_engineCount);
    Text(66, 5, buffer, kDim);
    Text(Display::WIDTH - 6 - TextWidth("USB MIDI"), 5, "USB MIDI", usb ? kAccent : kFaint);

    // The engine, large; its family; the preset.
    Text(6, 17, e.name, kInk, 2, 19);
    Text(6, 35, e.family, kDim);
    std::snprintf(buffer, sizeof(buffer), "%s", e.presetCount ? e.presets[s.preset].name : "(defaults)");
    Text(6, 45, buffer, kAccent, 1, 36);
    if (e.presetCount)
    {
        std::snprintf(buffer, sizeof(buffer), "%d/%d", s.preset + 1, e.presetCount);
        Text(Display::WIDTH - 6 - TextWidth(buffer), 45, buffer, kDim);
    }

    // Octave, velocity, drift, voices, DSP.
    std::snprintf(buffer, sizeof(buffer), "Oct %+d", s.octave);
    Text(6, 57, buffer, kInk);
    std::snprintf(buffer, sizeof(buffer), "Vel %d", kVelocities[s.velocity]);
    Text(56, 57, buffer, kInk);
    Text(104, 57, "DRIFT", s.drift ? kWarm : kFaint);
    const int load = g_loadPermille.load(std::memory_order_relaxed);
    std::snprintf(buffer, sizeof(buffer), "DSP %d%%", (load + 5) / 10);
    Text(144, 57, buffer, load > 850 ? kWarm : kDim);
    if (s.sustain) Text(Display::WIDTH - 6 - TextWidth("SUS"), 57, "SUS", kWarm);

    // The grid as the keys lay it out: each cell its note, lit while it sounds.
    constexpr int cellW = 17, cellH = 19, gridX = (Display::WIDTH - kGridColumns * cellW) / 2, gridY = 72;
    for (int y = kGridTop; y < kGridTop + kGridRows; ++y)
        for (int x = kGridLeft; x < kGridLeft + kGridColumns; ++x)
        {
            const int note = GridNote(x, y, s.octave);
            const int left = gridX + (x - kGridLeft) * cellW, top = gridY + (y - kGridTop) * cellH;
            const bool valid = note >= 0 && note < 128;
            const bool sounding = valid && g_sounding[note].load(std::memory_order_relaxed) > 0;
            const bool tonic = valid && note % 12 == 0;
            if (sounding) Fill(left + 1, top + 1, cellW - 2, cellH - 2, kAccent);
            else Outline(left + 1, top + 1, cellW - 2, cellH - 2, tonic ? kDim : kFaint);
            if (!valid) continue;
            const char* name = NoteName(note);
            const uint16_t ink = sounding ? kBackground : tonic ? kInk : kDim;
            Text(left + (cellW - TextWidth(name)) / 2, top + 3, name, ink);
            if (tonic)
            {
                std::snprintf(buffer, sizeof(buffer), "%d", note / 12 - 1);
                Text(left + (cellW - TextWidth(buffer)) / 2, top + 10, buffer, ink);
            }
        }
}

}  // namespace

extern "C" void app_main()
{
    CardenzaHAL::Init();
    const auto& report = CardenzaHAL::LastInitReport();
    // Missing hardware is reported, never a reason to stop or restart: each part is used only if it came up.
    if (!report.overall)
        ESP_LOGE(kTag, "HAL init incomplete: system=%d keyboard=%d audio=%d display=%d", report.system, report.keyboard,
                 report.audio, report.display);
    if (!report.system) return;
    USB::Config usb;
    usb.product = "Menagerie";
    usb.audio = false;
    usb.keyboard = false;
    usb.consumer = false;
    if (!USB::Init(usb)) ESP_LOGW(kTag, "USB not started (no USB MIDI)");

    const esp_app_desc_t* app = esp_app_get_description();
    g_frame = static_cast<uint16_t*>(heap_caps_aligned_alloc(4, Display::WIDTH * Display::HEIGHT * 2, MALLOC_CAP_SPIRAM));
    if (g_frame == nullptr) g_frame = static_cast<uint16_t*>(heap_caps_malloc(Display::WIDTH * Display::HEIGHT * 2, MALLOC_CAP_8BIT));

    // The engines, and what they build once (the wavetables, the made-here sample), here, before any sound.
    mg::useBorrowed();
    for (int e = 0; e < mg::kEngineCount; ++e)
        if (!mg::kEngines[e].needsStudy) g_engines[g_engineCount++] = e;
    const int64_t prepStart = esp_timer_get_time();
    mg::prepare();
    ESP_LOGI(kTag, "tables built in %d ms", static_cast<int>((esp_timer_get_time() - prepStart) / 1000));


    State state;
    Load(state);

    g_events = xQueueCreate(64, sizeof(Event));
    g_retired = xQueueCreate(4, sizeof(Sound*));
    MakeSound(state);
    if (state.drift) Send(kDrift, 1);

    bool audio = report.audio;
    if (audio) audio = i2s_channel_enable(Audio::GetTxChannel()) == ESP_OK;
    if (audio) xTaskCreatePinnedToCore(AudioTask, "menagerie-audio", 8192, nullptr, 10, nullptr, 1);
    else ESP_LOGE(kTag, "no audio output: the keys and the screen go on without sound");

    ESP_LOGI(kTag, "%s %s ready: %s, %s, %d voices", app->project_name, app->version, state.info().name,
             state.info().presetCount ? state.info().presets[state.preset].name : "defaults", kPolyphony);

    if (report.keyboard) Keyboard::enableLED(true);
    Display::FramePacer pacer;
    for (;;)
    {
        if (report.keyboard)
        {
            Keyboard::updateKeyList();
            bool now[Keyboard::KEY_COUNT + 1] = {};
            for (const auto& key : Keyboard::keyList()) now[Keyboard::KeyNumber(key)] = true;
            for (int n = 1; n <= static_cast<int>(Keyboard::KEY_COUNT); ++n)
            {
                if (now[n] && !state.held[n]) KeyDown(state, n);
                else if (!now[n] && state.held[n]) KeyUp(state, n);
                state.held[n] = now[n];
            }
            Lights(state);
        }
        FollowUsb(state);

        if (report.display && pacer.DrawTick())
        {
            Draw(state, USB::Mounted());
            Display::PresentChanged(g_frame);
        }
        // When a sound is replaced: what it cost while it sounded (for 203cli log).
        if (g_reportReady.load(std::memory_order_acquire))
        {
            const mg::EngineInfo& e = mg::kEngines[g_reportEngine.load()];
            const int preset = g_reportPreset.load(), mean = g_reportMean.load(), worst = g_reportWorst.load();
            ESP_LOGI(kTag, "cost: %s, %s: mean %d.%d%%, worst block %d.%d%% (%d blocks with sound)", e.name,
                     preset >= 0 && preset < e.presetCount ? e.presets[preset].name : "defaults", mean / 10, mean % 10,
                     worst / 10, worst % 10, g_reportBlocks.load());
            g_reportReady.store(false, std::memory_order_release);
        }
        // Once a minute: what the engine costs (for 203cli log).
        if (pacer.Tick() % 6000 == 5999)
        {
            ESP_LOGI(kTag, "dsp %d.%d%% (worst block %d.%d%%), %s", g_loadPermille.load() / 10, g_loadPermille.load() % 10,
                     g_peakLoadPermille.load() / 10, g_peakLoadPermille.load() % 10, state.info().name);
            g_peakLoadPermille.store(0);
        }
        pacer.Wait();
    }
}
