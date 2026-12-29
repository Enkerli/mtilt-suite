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
// USB audio: the computer records what the Cardenza plays (an audio input, stereo 16-bit at 44.1 kHz), and what the
// computer plays comes out of the speaker with it.
//
// Three tasks, as Clair's firmware: this one (keys, lights, screen, at 100 Hz), the audio task on core 1, which owns
// the sound, and its partner on core 0. Every event reaches the audio task through a queue, and it reads USB MIDI
// itself, between blocks. A sound is two hosts of the same engine: the audio task renders one and the partner the
// other, at the same time; each new note goes to the host holding fewer. A new engine is made here (it allocates its
// voices) and handed over whole; the audio task hands the old one back to be deleted.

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
#define MENAGERIE_NO_WINDCORE 1   // Vane's WindCore at this precision costs about eight times a block here (cardenza-vane has the board's own copy)
#include "MenagerieBorrowed.hpp"
#include "font5x7.h"
#include "UsbAudio.hpp"
#include "CardTask.hpp"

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
constexpr int kPolyphony = 6;       // voices an engine renders at most, half on each core
constexpr int kBlock = 128;         // frames a block: 2.9 ms
constexpr uint8_t kPanic = 0xFF;    // our own messages: everything silent at once,
constexpr uint8_t kSound = 0xFE;    // a new sound (the pointer in `sound`),
constexpr uint8_t kDrift = 0xFD;    // drift on or off (data[1])

/** Voices an engine plays here: three a core, or fewer where a voice costs too much. Chosen from six-note chords on the
 *  board (scratchpad mg_cost.py; the log's "cost:" lines), for a worst block under about 85% of its 2.9 ms. Core 1
 *  (I2S, USB) does the same work about 30% slower than core 0, so an odd count leaves core 0 the extra voice. Three
 *  voices on core 1 took: granular 90%, vector 88%, Clair 87%, wavefolding 70%, wavetable and wavesequence 50 to 60%
 *  with worst blocks near 90%; one additive voice of 16 partials 68%; the rest 9 to 54%. Clair at five voices still
 *  had worst blocks of 88% (three on core 0, 63%). */
int VoicesFor(int engine)
{
    const char* id = mg::kEngines[engine].id;
    if (std::strcmp(id, "additive") == 0 || std::strcmp(id, "granular") == 0) return 2;
    if (std::strcmp(id, "vector") == 0) return 3;
    if (std::strcmp(id, "clair") == 0) return 4;
    if (std::strcmp(id, "wavefold") == 0 || std::strcmp(id, "wavetable") == 0 || std::strcmp(id, "wavesequence") == 0) return 5;
    return kPolyphony;
}

/** Additive's partials on the board, at most: each is a sine for every sample (48 of them made one voice cost more
 *  than a core). */
constexpr float kAdditivePartials = 16;

/** Granular's grains sounding at once (grains a second times grain size), at most: each costs a window and a sample
 *  read every sample. Both presets stay under it (7.2 and 4.8); drift, wandering, took one voice past a whole block. */
constexpr float kGrainOverlap = 8;

/** What plays: one engine with a preset, and its loudness, on two hosts (core 1's, core 0's). Made on the keys' task,
 *  played on the audio task. */
struct Sound
{
    mg::Host host[2];
    int engine = 0, preset = -1;
    int voices = kPolyphony;            // both hosts together
    int cap[2] = {kPolyphony / 2, kPolyphony / 2};  // core 1's host, core 0's
    float gain = 0.5f;
    int8_t hostOf[128];                 // the host each held note went to (-1: none)
    int held[2] = {0, 0};               // notes held on each host
    Sound() { std::fill(std::begin(hostOf), std::end(hostOf), static_cast<int8_t>(-1)); }
    bool split() const { return cap[1] > 0; }
    /** Off the audio task: the engine, its voices shared between the hosts (core 0's takes the odd one). */
    void setEngine(int e, int count)
    {
        engine = e;
        voices = count;
        cap[0] = std::max(1, count / 2);
        cap[1] = count - cap[0];
        host[0].setEngine(e, kRate, cap[0]);
        if (split()) host[1].setEngine(e, kRate, cap[1]);
    }
    /** Settings for both hosts, in the engine's order, tamed for the board (Additive's partials, Granular's overlap). */
    template <typename In> void setParams(const In* values)
    {
        const mg::EngineInfo& e = mg::kEngines[engine];
        mg::real p[mg::kMaxParams];
        int density = -1, size = -1;
        for (int i = 0; i < e.paramCount; ++i)
        {
            p[i] = static_cast<mg::real>(values[i]);
            const char* id = e.params[i].id;
            if (std::strcmp(id, "partials") == 0 && p[i] > kAdditivePartials) p[i] = kAdditivePartials;
            if (std::strcmp(id, "density") == 0) density = i;
            if (std::strcmp(id, "size") == 0) size = i;
        }
        if (density >= 0 && size >= 0 && p[density] * p[size] > kGrainOverlap) p[density] = kGrainOverlap / p[size];
        for (auto& h : host) h.setParams(p);
    }
    /** MIDI for the engine: a note to one host (on: the one holding fewer; off: the one it went to), the rest to both. */
    void midi(const uint8_t* d, int size)
    {
        const int kind = d[0] & 0xF0;
        if (size >= 3 && (kind == 0x90 || kind == 0x80))
        {
            const int note = d[1] & 0x7F;
            const bool on = kind == 0x90 && d[2] > 0;
            int h = hostOf[note];
            if (on && h < 0)
            {
                h = split() && held[1] * cap[0] <= held[0] * cap[1] ? 1 : 0;  // the emptier host, for its size
                ++held[h];
                hostOf[note] = static_cast<int8_t>(h);
            }
            else if (!on && h >= 0)
            {
                --held[h];
                hostOf[note] = -1;
            }
            if (h >= 0) { host[h].midi(d, size); return; }
        }
        if (kind == 0xB0 && size >= 3 && (d[1] == 120 || d[1] == 123)) forget();
        for (auto& h : host) h.midi(d, size);
    }
    void allOff() { for (auto& h : host) h.allOff(); forget(); }
    bool anySound() const { return host[0].anySound() || (split() && host[1].anySound()); }
private:
    void forget() { std::fill(std::begin(hostOf), std::end(hostOf), static_cast<int8_t>(-1)); held[0] = held[1] = 0; }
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

// The partner on core 0: renders host[1] of the sound it is given into its own block, while the audio task renders
// host[0]. Each wakes the other with a task notification (which orders their memory too).
TaskHandle_t g_audioTask = nullptr;
TaskHandle_t g_partnerTask = nullptr;
Sound* g_partnerSound = nullptr;
float g_partnerOut[kBlock];
std::atomic<int> g_partnerUs{0};    // how long the partner's last block took

void PartnerTask(void*)
{
    for (;;)
    {
        ulTaskNotifyTake(pdTRUE, portMAX_DELAY);
        std::fill(std::begin(g_partnerOut), std::end(g_partnerOut), 0.0f);
        const int64_t start = esp_timer_get_time();
        if (g_partnerSound) g_partnerSound->host[1].render(g_partnerOut, 0, kBlock);
        g_partnerUs.store(static_cast<int>(esp_timer_get_time() - start), std::memory_order_relaxed);
        xTaskNotifyGive(g_audioTask);
    }
}

// What the screen shows of the audio task, written there, read here.
std::atomic<int> g_loadPermille{0};
std::atomic<int> g_peakLoadPermille{0};
std::atomic<int> g_voices{0};
// What the sound that just left cost while it sounded (the log, one line per sound): its engine, preset, the mean
// and the worst of its blocks with sound, in per mille of a block; ready says a report waits.
std::atomic<int> g_reportEngine{-1}, g_reportPreset{-1}, g_reportMean{0}, g_reportWorst{0}, g_reportBlocks{0};
std::atomic<int> g_reportOwn{0}, g_reportPartner{0};  // mean of each core's own rendering, per mille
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
bool g_driftOn = false;

// Drift walks on the keys' task, 100 times a second, not here: the engines' setting ranges are doubles, which this
// FPU does not have, so each step (a pow for every setting) took about 15% of a block. The keys' task leaves each
// step in one of two slots, tagged with its engine, and names it in g_driftReady; the audio task takes it and gives
// the slot back (-1). The keys' task writes a slot only once the last one is taken, and the two in turn, so neither
// task ever has a slot the other is using.
struct DriftSlot { int engine; mg::real p[mg::kMaxParams]; };
DriftSlot g_driftSlots[2];
std::atomic<int> g_driftReady{-1};

void Handle(const uint8_t* data, int size)
{
    if (size <= 0 || g_sound == nullptr) return;
    Sound& host = *g_sound;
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
        if (!g_driftOn && g_sound->preset >= 0) g_sound->setParams(mg::kEngines[g_sound->engine].presets[g_sound->preset].values);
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
    int64_t ownSum = 0, partnerSum = 0;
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
                    g_reportOwn.store(static_cast<int>(ownSum / soundBlocks), std::memory_order_relaxed);
                    g_reportPartner.store(static_cast<int>(partnerSum / soundBlocks), std::memory_order_relaxed);
                    g_reportReady.store(true, std::memory_order_release);
                }
                soundSum = 0; soundBlocks = 0; soundWorst = 0; ownSum = 0; partnerSum = 0;
                if (g_sound) { g_sound->allOff(); xQueueSend(g_retired, &g_sound, portMAX_DELAY); }
                g_sound = event.sound;
                std::fill(std::begin(g_heldBySustain), std::end(g_heldBySustain), false);
                for (auto& n : g_sounding) n.store(0, std::memory_order_relaxed);
                continue;
            }
            Handle(event.data, event.size);
        }
        uint8_t packet[4];
        for (int i = 0; i < 32 && USB::MidiRead(packet); ++i) Handle(packet + 1, BytesOfUsbMidi(packet[0]));

        const int64_t start = esp_timer_get_time();
        std::fill(std::begin(mono), std::end(mono), 0.0f);
        int live = 0, ownPermille = 0;
        if (g_sound)
        {
            const bool split = g_sound->split() && g_partnerTask != nullptr;
            if (split) { g_partnerSound = g_sound; xTaskNotifyGive(g_partnerTask); }
            g_sound->host[0].render(mono, 0, kBlock);
            ownPermille = static_cast<int>((esp_timer_get_time() - start) * 1000 / blockUs);
            if (split)
            {
                ulTaskNotifyTake(pdTRUE, portMAX_DELAY);
                for (int i = 0; i < kBlock; ++i) mono[i] += g_partnerOut[i];
            }
            const int slot = g_driftReady.load(std::memory_order_acquire);
            if (slot >= 0)
            {
                if (g_driftOn && g_driftSlots[slot].engine == g_sound->engine) g_sound->setParams(g_driftSlots[slot].p);
                g_driftReady.store(-1, std::memory_order_release);
            }
            live = g_sound->anySound() ? 1 : 0;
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
            ownSum += ownPermille;
            partnerSum += static_cast<int64_t>(g_partnerUs.load(std::memory_order_relaxed)) * 1000 / blockUs;
        }
        int held = 0;
        for (const auto& n : g_sounding) held += n.load(std::memory_order_relaxed) > 0;
        g_voices.store(std::min(held, g_sound ? g_sound->voices : kPolyphony) + (held == 0 ? live : 0), std::memory_order_relaxed);

        cardenza::UsbAudioExchange(pcm, sizeof(pcm) / (2 * sizeof(int16_t)));   // the computer records it, and plays along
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
    sound->setEngine(s.engine(), VoicesFor(s.engine()));
    if (e.presetCount > 0)
    {
        sound->preset = s.preset;
        sound->setParams(e.presets[s.preset].values);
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

/** Drift, while it is on: the walk from the preset's settings, stepped here about 100 times a second and handed to the
 *  audio task (g_driftSlots). It starts again from the preset whenever the sound changes. */
void WalkDrift(const State& s)
{
    static mg::Drift drift;
    static int engine = -1, preset = -1, next = 0;
    static int64_t last = 0;
    if (!s.drift) { engine = -1; return; }
    const int64_t now = esp_timer_get_time();
    if (engine != s.engine() || preset != s.preset)
    {
        engine = s.engine();
        preset = s.preset;
        const mg::EngineInfo& e = mg::kEngines[engine];
        mg::real home[mg::kMaxParams];
        for (int i = 0; i < e.paramCount; ++i) home[i] = static_cast<mg::real>(e.presetCount ? e.presets[preset].values[i] : e.params[i].def);
        drift.start(engine, home, 0.08f, 0.3f);
        last = now;
        return;
    }
    if (now - last < 10000 || g_driftReady.load(std::memory_order_acquire) >= 0) return;
    DriftSlot& slot = g_driftSlots[next];
    drift.step(static_cast<mg::real>((now - last) * 1e-6), slot.p);
    slot.engine = engine;
    last = now;
    g_driftReady.store(next, std::memory_order_release);
    next = 1 - next;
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

    // The title line: the name, which engine of how many, USB.
    Text(6, 5, "MENAGERIE", kAccent);
    std::snprintf(buffer, sizeof(buffer), "%d/%d", s.engineSlot + 1, g_engineCount);
    Text(66, 5, buffer, kDim);
    // USB: MIDI when connected; AUDIO while the computer records the Cardenza or plays to it
    const char* link = usb && (USB::AudioInputActive() || USB::AudioOutputActive()) ? "USB AUDIO" : "USB MIDI";
    Text(Display::WIDTH - 6 - TextWidth(link), 5, link, usb ? kAccent : kFaint);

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
    usb.audio = true;           // the computer records the Cardenza, and can play through its speaker
    usb.keyboard = false;
    usb.consumer = false;
    if (!USB::Init(usb)) ESP_LOGW(kTag, "USB not started (no USB MIDI or audio)");

    const esp_app_desc_t* app = esp_app_get_description();
    g_frame = static_cast<uint16_t*>(heap_caps_aligned_alloc(4, Display::WIDTH * Display::HEIGHT * 2, MALLOC_CAP_SPIRAM));
    if (g_frame == nullptr) g_frame = static_cast<uint16_t*>(heap_caps_malloc(Display::WIDTH * Display::HEIGHT * 2, MALLOC_CAP_8BIT));

    // The audio tasks first, while internal RAM is free: their stacks must be there, and the engines' many small
    // allocations, which come next, can spill into PSRAM when it runs out (the simulator has less internal RAM
    // than the board, and there the engines used to leave no room for the audio task's stack: no sound at all).
    // Until MakeSound below hands them a sound, they play silence.
    g_events = xQueueCreate(64, sizeof(Event));
    g_retired = xQueueCreate(4, sizeof(Sound*));
    bool audio = report.audio;
    if (audio) audio = i2s_channel_enable(Audio::GetTxChannel()) == ESP_OK;
    if (audio)
    {
        const bool partner = xTaskCreatePinnedToCore(PartnerTask, "menagerie-partner", 6144, nullptr, 10, &g_partnerTask, 0) == pdPASS;
        if (!partner) g_partnerTask = nullptr;   // a sound then plays on one core
        if (xTaskCreatePinnedToCore(AudioTask, "menagerie-audio", 8192, nullptr, 10, &g_audioTask, 1) != pdPASS)
            ESP_LOGE(kTag, "no RAM for the audio task: no sound (internal RAM free: %u bytes)",
                     static_cast<unsigned>(heap_caps_get_free_size(MALLOC_CAP_INTERNAL)));
        if (!partner) ESP_LOGW(kTag, "no RAM for the partner task: every voice on core 1");
    }
    else ESP_LOGE(kTag, "no audio output: the keys and the screen go on without sound");

    // The engines, and what they build once (the wavetables, the made-here sample), here, before any sound.
    mg::useBorrowed();
    for (int e = 0; e < mg::kEngineCount; ++e)
        if (!mg::kEngines[e].needsStudy && std::strcmp(mg::kEngines[e].id, "windcore") != 0) g_engines[g_engineCount++] = e;   // left out above
    const int64_t prepStart = esp_timer_get_time();
    mg::prepare();
    ESP_LOGI(kTag, "tables built in %d ms", static_cast<int>((esp_timer_get_time() - prepStart) / 1000));

    State state;
    Load(state);

    MakeSound(state);
    if (state.drift) Send(kDrift, 1);

    ESP_LOGI(kTag, "%s %s ready: %s, %s, %d voices", app->project_name, app->version, state.info().name,
             state.info().presetCount ? state.info().presets[state.preset].name : "defaults", VoicesFor(state.engine()));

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
        WalkDrift(state);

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
            ESP_LOGI(kTag, "cost: %s, %s: mean %d.%d%%, worst block %d.%d%% (%d blocks with sound; core 1 %d%%, core 0 %d%%)", e.name,
                     preset >= 0 && preset < e.presetCount ? e.presets[preset].name : "defaults", mean / 10, mean % 10,
                     worst / 10, worst % 10, g_reportBlocks.load(), g_reportOwn.load() / 10, g_reportPartner.load() / 10);
            g_reportReady.store(false, std::memory_order_release);
        }
        // Once a minute: what the engine costs (for 203cli log).
        if (pacer.Tick() % 6000 == 5999)
        {
            ESP_LOGI(kTag, "dsp %d.%d%% (worst block %d.%d%%), %s", g_loadPermille.load() / 10, g_loadPermille.load() % 10,
                     g_peakLoadPermille.load() / 10, g_peakLoadPermille.load() % 10, state.info().name);
            g_peakLoadPermille.store(0);
        }
        cardenza::KeepCardTaskAwake();   // around CardenzaHAL's card task freeze (firmware/shared/CardTask.hpp)
        pacer.Wait();
    }
}
