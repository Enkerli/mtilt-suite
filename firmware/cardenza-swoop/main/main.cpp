// SPDX-License-Identifier: CC0-1.0
// Swoop for the Cardenza: ribbons that follow a chord chart (packages/swoop), on keys. The page's ribbons are
// continuous; here each key row is a ribbon whose keys are its targets, rising from left to right, and a row plays
// like a finger on it: a key strikes, a second key glides there, two neighbours held together sit between their
// targets, tab bends every sounding row up a semitone (main/Swoop.hpp says it all). The sound is Menagerie's engines
// (packages/menagerie/cpp, as the page and the plugin play them), out of the speaker and over USB audio; the same
// MPE goes out over USB MIDI, for another instrument to play.
//
// The keys (keyboard/legends.h; HOME stays the system menu's):
//   row 2 (q..\)                guides (thirds and sevenths), or every chord tone (ctrl switches)
//   row 3 (shift a..ok)          a pentatonic set
//   row 4 (opt alt z..space)     tensions (colour tones)
//                                (the rows as built: the layout below changes which ribbon each one plays)
//   1 .. 8                       the chart's pads (a pad sounds until the next one; the same pad again lets it go)
//   9 0                          sound: previous, next
//   - =                          octave down, up (±2)
//   del                          the next chart (six built in: main/charts.h)
//   tab (held)                   bend every sounding row up a semitone
//   ctrl                         the first row: guides or every chord tone
//   esc                          everything off
//   fn (held), the layout:       a key in one row, then let go of fn: only that row plays (the others go silent and
//                                dark); the same again: every row back. A key in one row, then in another: the two
//                                rows trade ribbons. fn alone: every row back. fn and esc: the rows as built.
//   fn and ctrl                  one line (the rows share one voice, the latest key leading: as built) or a voice
//                                per row
//   fn and tab                   the bottom row alongside the line (its own voice, with the line) or in it
// USB MIDI in: notes play the sound (MPE included). USB MIDI out: Swoop's MPE (lower zone, ±48), pads included.
//
// Three tasks, as Menagerie's firmware (this file began as firmware/cardenza-menagerie/main/main.cpp): this one
// (keys, glide, lights, screen, at 100 Hz), the audio task on core 1, which owns the sound, and its partner on
// core 0. A sound is two hosts of the same engine; each new note goes to the host holding fewer.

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
#include "Swoop.hpp"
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

constexpr char kTag[] = "swoop";

// ---- The sounds ---------------------------------------------------------------------------------------------------

/** Swoop's sounds on the board: sustained ones (a ribbon holds its note) from engines that play six voices here
 *  (three rows and a pad of three), one sound for the rows and the pad. A synth lead first (Alex, 2026-12-27: Swoop
 *  plays a lead for now, the page's Hollow lead), Swoop 0.2's "Silk reed" next. Looked up by name at start. */
struct SoundName { const char* engine; const char* preset; const char* label; };
constexpr SoundName kSoundNames[] = {
    {"subtractive", "Hollow lead", "Hollow lead"}, {"waveguide", "Clarinet", "Silk reed"}, {"formant", "Choir oo", "Choir"},
    {"fm", "Reedy pad", "Reedy pad"}, {"waveguide", "Flute", "Flute"}, {"phasedist", "CZ-ish brass", "Brass"},
    {"subtractive", "Soft brass", "Soft brass"}, {"modal", "Bowed glass", "Bowed glass"},
};
constexpr int kSoundCount = sizeof(kSoundNames) / sizeof(kSoundNames[0]);
int g_soundEngine[kSoundCount], g_soundPreset[kSoundCount];

// ---- The audio side -----------------------------------------------------------------------------------------------

constexpr double kRate = 44100;
constexpr int kPolyphony = 6;       // voices an engine renders at most, half on each core
constexpr int kBlock = 128;         // frames a block: 2.9 ms
constexpr uint8_t kPanic = 0xFF;    // our own messages: everything silent at once,
constexpr uint8_t kSound = 0xFE;    // a new sound (the pointer in `sound`)

int VoicesFor(int) { return kPolyphony; }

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
    uint16_t heldOn[128], onSecond[128];  // by note, a bit per channel: held, and gone to core 0's host (MPE notes can
                                          // share a key; bits, not a table per channel: internal RAM is tight)
    int held[2] = {0, 0};               // notes held on each host
    Sound() { forget(); }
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
            const int note = d[1] & 0x7F, ch = d[0] & 0x0F;
            const bool on = kind == 0x90 && d[2] > 0;
            const uint16_t bit = static_cast<uint16_t>(1u << ch);
            int h = (heldOn[note] & bit) ? ((onSecond[note] & bit) ? 1 : 0) : -1;
            if (on && h < 0)
            {
                h = split() && held[1] * cap[0] <= held[0] * cap[1] ? 1 : 0;  // the emptier host, for its size
                ++held[h];
                heldOn[note] |= bit;
                if (h) onSecond[note] |= bit; else onSecond[note] &= static_cast<uint16_t>(~bit);
            }
            else if (!on && h >= 0)
            {
                --held[h];
                heldOn[note] &= static_cast<uint16_t>(~bit);
            }
            if (h >= 0) { host[h].midi(d, size); return; }
        }
        if (kind == 0xB0 && size >= 3 && (d[1] == 120 || d[1] == 123)) forget();
        for (auto& h : host) h.midi(d, size);
    }
    void allOff() { for (auto& h : host) h.allOff(); forget(); }
    bool anySound() const { return host[0].anySound() || (split() && host[1].anySound()); }
private:
    void forget() { std::fill(std::begin(heldOn), std::end(heldOn), uint16_t{0}); held[0] = held[1] = 0; }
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

void Send(uint8_t status, uint8_t a = 0, uint8_t b = 0, Sound* sound = nullptr)
{
    const Event event{{status, a, b}, static_cast<uint8_t>((status & 0xE0) == 0xC0 ? 2 : 3), sound};
    if (g_events != nullptr) xQueueSend(g_events, &event, sound ? portMAX_DELAY : pdMS_TO_TICKS(4));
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

struct State
{
    swoop::Player player;
    int sound = 0;            // index into kSoundNames
    bool bend = false;
    bool held[Keyboard::KEY_COUNT + 1] = {};
    // fn held: the layout gesture. fnRow: the row a key chose (-1: none yet); fnDone: something happened this hold.
    bool fn = false, fnDone = false, fnSwapped = false;
    int fnRow = -1;
};

/** Every message Swoop plays: to the sound (the audio task's queue) and out over USB MIDI. */
void Out(const uint8_t* d, int n)
{
    Send(d[0], n > 1 ? d[1] : 0, n > 2 ? d[2] : 0);
    if (USB::Mounted())
    {
        const uint8_t packet[4] = {static_cast<uint8_t>(d[0] >> 4), d[0], n > 1 ? d[1] : uint8_t{0}, n > 2 ? d[2] : uint8_t{0}};
        USB::MidiWrite(packet);
    }
}

void Save(const State& s)
{
    if (!Storage::IsMounted()) return;
    Storage::SettingsFile& settings = Storage::AppSettings();
    settings.SetInt("sound", s.sound);
    settings.SetInt("chart", s.player.chart());
    settings.SetInt("octave", s.player.octave());
    settings.SetInt("chord", s.player.chordFirst() ? 1 : 0);
    settings.SetInt("rows", sw_layout_pack_order(&s.player.layout()));   // the layout: the lanes' order, 2 bits each
    settings.SetInt("hidden", s.player.layout().hidden);                 // and the hidden lanes, a bit each
    settings.SetInt("line", s.player.line() ? 1 : 0);                     // one line, or a voice per row
    settings.SetInt("along", s.player.alongside() ? 1 : 0);              // the bottom row alongside the line
}

void Load(State& s)
{
    if (!Storage::IsMounted()) return;
    const Storage::SettingsFile& settings = Storage::AppSettings();
    s.sound = settings.GetInt("sound", 0, 0, kSoundCount - 1);
    s.player.chooseChart(settings.GetInt("chart", 0, 0, swoopcharts::kChartCount - 1), Out);
    s.player.setOctave(settings.GetInt("octave", 0, -2, 2), Out);
    if (settings.GetInt("chord", 0, 0, 1) != 0) s.player.toggleChordFirst(Out);
    s.player.setLayout(static_cast<uint8_t>(settings.GetInt("rows", 0xE4, 0, 255)), static_cast<uint8_t>(settings.GetInt("hidden", 0, 0, 14)), Out);
    s.player.setLine(settings.GetInt("line", 1, 0, 1) != 0, Out);
    s.player.setAlongside(settings.GetInt("along", 0, 0, 1) != 0, Out);
}

/** Make the sound the state names and hand it to the audio task. Off the audio task: it allocates. */
void MakeSound(State& s)
{
    Sound* old = nullptr;
    while (g_retired && xQueueReceive(g_retired, &old, 0) == pdTRUE) delete old;
    const int engine = g_soundEngine[s.sound], preset = g_soundPreset[s.sound];
    const mg::EngineInfo& e = mg::kEngines[engine];
    Sound* sound = new Sound();
    sound->setEngine(engine, VoicesFor(engine));
    if (preset >= 0 && preset < e.presetCount)
    {
        sound->preset = preset;
        sound->setParams(e.presets[preset].values);
        sound->gain = 0.5f * std::pow(10.0f, static_cast<float>(e.presets[preset].level) / 20.0f);
    }
    Send(kSound, 0, 0, sound);
    s.player.setup(Out);   // a new host: the zone and bend ranges again
}

void KeyDown(State& s, int number)
{
    const auto at = Keyboard::KeyPosition(number);
    const bool inGrid = at.x >= kGridLeft && at.x < kGridLeft + kGridColumns && at.y >= kGridTop && at.y < kGridTop + kGridRows;
    if (number == Keyboard::kKeyFn) { s.fn = true; s.fnDone = false; s.fnSwapped = false; s.fnRow = -1; return; }
    if (s.fn)
    {
        // The layout gesture: grid keys choose rows, esc puts them back as built; nothing plays meanwhile.
        if (inGrid)
        {
            const int row = at.y - kGridTop;
            if (s.fnRow < 0) s.fnRow = row;
            else if (row != s.fnRow) { s.player.swapRows(s.fnRow, row, Out); s.fnRow = -1; s.fnSwapped = true; Save(s); }
            s.fnDone = true;
        }
        else if (number == Keyboard::kKeyEsc) { s.player.resetLayout(Out); s.fnRow = -1; s.fnDone = true; Save(s); }
        else if (number == Keyboard::kKeyCtrl) { s.player.setLine(! s.player.line(), Out); s.fnDone = true; Save(s); }
        else if (number == Keyboard::kKeyTab) { s.player.setAlongside(! s.player.alongside(), Out); s.fnDone = true; Save(s); }
        return;
    }
    if (inGrid)
    {
        s.player.keyDown(at.y - kGridTop, at.x - kGridLeft, Out);
        return;
    }
    if (number == Keyboard::kKeyEsc) { s.player.allOff(Out); Send(kPanic); return; }
    if (number == Keyboard::kKeyTab) { s.bend = true; s.player.bend(true, Out); return; }
    if (number == Keyboard::kKeyCtrl) { s.player.toggleChordFirst(Out); Save(s); return; }
    if (number == Keyboard::kKeyDel) { s.player.chooseChart(s.player.chart() + 1, Out); Save(s); return; }
    if (at.y != 0) return;
    if (at.x >= 1 && at.x <= 8) { s.player.choosePad(at.x - 1, Out); return; }
    switch (at.x)
    {
    case 9: s.player.allOff(Out); s.sound = (s.sound + kSoundCount - 1) % kSoundCount; MakeSound(s); break;
    case 10: s.player.allOff(Out); s.sound = (s.sound + 1) % kSoundCount; MakeSound(s); break;
    case 11: s.player.setOctave(s.player.octave() - 1, Out); break;
    case 12: s.player.setOctave(s.player.octave() + 1, Out); break;
    default: return;
    }
    Save(s);
}

void KeyUp(State& s, int number)
{
    const auto at = Keyboard::KeyPosition(number);
    if (number == Keyboard::kKeyFn && s.fn)
    {
        s.fn = false;
        if (s.fnRow >= 0 && ! s.fnSwapped) s.player.focusRow(s.fnRow, Out);   // one row chosen: focus on it (or back)
        else if (! s.fnDone) s.player.showAllRows(Out);                       // fn alone: every row back
        s.fnRow = -1;
        Save(s);
        return;
    }
    if (at.x >= kGridLeft && at.x < kGridLeft + kGridColumns && at.y >= kGridTop && at.y < kGridTop + kGridRows)
        s.player.keyUp(at.y - kGridTop, at.x - kGridLeft, Out);
    else if (number == Keyboard::kKeyTab && s.bend) { s.bend = false; s.player.bend(false, Out); }
}

void Lights(const State& s)
{
    Keyboard::LedFrame leds{};
    auto set = [&](int x, int y, int perceived) { leds[y * Keyboard::LED_COLUMNS + x] = Keyboard::Light::PerceivedToLevel(perceived); };
    for (int row = 0; row < kGridRows; ++row)
    {
        const swoop::RowState& r = s.player.row(row);
        for (int col = 0; col < kGridColumns; ++col)
        {
            const int target = s.player.targetAt(row, col);
            bool held = false;
            for (int k = 0; k < r.heldCount; ++k) held = held || r.held[k] == col;
            const bool root = target >= 0 && (target % 12) == s.player.padInfo().root;
            const bool chosen = s.fn && s.fnRow == row;   // the layout gesture's row, lit across
            set(kGridLeft + col, kGridTop + row, chosen ? 11 : target < 0 ? 0 : held ? 15 : root ? 7 : 3);
        }
    }
    for (int i = 0; i < 8; ++i) set(1 + i, 0, i >= s.player.chartInfo().count ? 0 : i == s.player.pad() ? (s.player.padSounding() ? 15 : 9) : 4);
    set(9, 0, 5); set(10, 0, 5);
    set(11, 0, s.player.octave() > -2 ? 5 : 1);
    set(12, 0, s.player.octave() < 2 ? 5 : 1);
    set(0, 0, 3);                          // esc
    set(0, 1, s.bend ? 15 : 3);            // tab
    set(0, 2, s.fn ? 15 : s.player.layoutIsDefault() ? 2 : 7);   // fn: brighter while the layout isn't as built
    Keyboard::setLEDFrame(leds);
}

// ---- The screen ---------------------------------------------------------------------------------------------------

constexpr uint16_t Rgb(int r, int g, int b) { return static_cast<uint16_t>(((r & 0xF8) << 8) | ((g & 0xFC) << 3) | (b >> 3)); }

constexpr uint16_t kBackground = Rgb(32, 35, 41);   // the icon's ink tile
constexpr uint16_t kInk = Rgb(236, 232, 240);
constexpr uint16_t kDim = Rgb(124, 116, 144);
constexpr uint16_t kFaint = Rgb(48, 40, 66);
constexpr uint16_t kAccent = Rgb(255, 192, 171);   // the icon's peach
constexpr uint16_t kLime = Rgb(223, 255, 129);     // its lime
constexpr uint16_t kLavender = Rgb(173, 166, 255); // its lavender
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
    const swoop::Player& p = s.player;
    char buffer[64];

    // The title line: the name, the chart, USB.
    Text(6, 5, "SWOOP", kAccent);
    Text(44, 5, p.chartInfo().name, kDim, 1, 18);
    const char* link = usb && (USB::AudioInputActive() || USB::AudioOutputActive()) ? "USB AUDIO" : "USB MIDI";
    Text(Display::WIDTH - 6 - TextWidth(link), 5, link, usb ? kAccent : kFaint);

    // The pads, the one in play large.
    int x = 6;
    for (int i = 0; i < p.chartInfo().count; ++i)
    {
        const char* sym = p.chartInfo().pads[i].symbol;
        const bool on = i == p.pad();
        const int w = TextWidth(sym) + 6;
        if (on) Fill(x, 15, w, 11, p.padSounding() ? kAccent : kFaint);
        Text(x + 3, 17, sym, on ? (p.padSounding() ? kBackground : kInk) : kDim);
        x += w + 3;
    }

    // Each row as its keys lay it out: the target's name and degree, lit while held; the pitch it sounds, in cents.
    // Each ribbon keeps its colour wherever the layout puts it; a silent row shows a dash.
    const uint16_t inks[4] = {kAccent, kLime, kLavender, kWarm};
    const char* labels[4] = {p.chordFirst() ? "CHORD" : "GUIDES", "PENTA", "TENSIONS", "NEXT"};
    constexpr int cellW = 18, cellH = 26, top = 32;
    for (int row = 0; row < kGridRows; ++row)
    {
        const int y = top + row * (cellH + 4);
        const int lane = p.rowLane(row);
        if (lane < 0)
        {
            Text(6 + kGridColumns * cellW + 2, y + 2, s.fn && s.fnRow == row ? "FOCUS?" : "-", kFaint, 1, 8);
            continue;
        }
        const swoop::Ribbon& rib = p.ribbon(row);
        const swoop::RowState& r = p.row(row);
        for (int col = 0; col < kGridColumns; ++col)
        {
            const int left = 6 + col * cellW;
            if (col >= rib.count) continue;
            bool held = false;
            for (int k = 0; k < r.heldCount; ++k) held = held || r.held[k] == col;
            if (held) Fill(left, y, cellW - 2, cellH, inks[lane]);
            else Outline(left, y, cellW - 2, cellH, s.fn && s.fnRow == row ? kInk : kFaint);
            Text(left + (cellW - 2 - TextWidth(rib.names[col])) / 2, y + 4, rib.names[col], held ? kBackground : inks[lane], 1, 3);
            Text(left + (cellW - 2 - TextWidth(rib.degrees[col])) / 2, y + 15, rib.degrees[col], held ? kBackground : kDim, 1, 3);
        }
        Text(6 + kGridColumns * cellW + 2, y + 2, labels[lane], inks[lane], 1, 8);
        if (p.line() && ! p.inLine(row)) Text(6 + kGridColumns * cellW + 2 + TextWidth(labels[lane]) + 3, y + 2, "+", kInk);   // alongside
        const float pitch = p.pitchOf(row);   // its own voice's, or the line's when it leads
        if (pitch >= 0)
        {
            const int n = static_cast<int>(std::lround(pitch));
            const int cents = static_cast<int>(std::lround((pitch - n) * 100));
            std::snprintf(buffer, sizeof(buffer), "%s%+d", NoteName(n), cents);
            Text(6 + kGridColumns * cellW + 2, y + 14, buffer, kInk, 1, 8);
        }
    }

    // The sound, octave, bend, DSP.
    const int by = Display::HEIGHT - 12;
    Text(6, by, kSoundNames[s.sound].label, kInk, 1, 14);
    std::snprintf(buffer, sizeof(buffer), "Oct %+d", p.octave());
    Text(96, by, buffer, kDim);
    if (s.bend) Text(140, by, "BEND", kAccent);
    Text(176, by, p.line() ? (p.alongside() ? "LINE+1" : "LINE") : "ROWS", kDim);
    const int load = g_loadPermille.load(std::memory_order_relaxed);
    std::snprintf(buffer, sizeof(buffer), "DSP %d%%", (load + 5) / 10);
    Text(Display::WIDTH - 6 - TextWidth(buffer), by, buffer, load > 850 ? kWarm : kDim);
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
    usb.product = "Swoop";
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
    g_events = xQueueCreate(256, sizeof(Event));
    g_retired = xQueueCreate(4, sizeof(Sound*));
    bool audio = report.audio;
    if (audio) audio = i2s_channel_enable(Audio::GetTxChannel()) == ESP_OK;
    if (audio)
    {
        const bool partner = xTaskCreatePinnedToCore(PartnerTask, "swoop-partner", 6144, nullptr, 10, &g_partnerTask, 0) == pdPASS;
        if (!partner) g_partnerTask = nullptr;   // a sound then plays on one core
        if (xTaskCreatePinnedToCore(AudioTask, "swoop-audio", 8192, nullptr, 10, &g_audioTask, 1) != pdPASS)
            ESP_LOGE(kTag, "no RAM for the audio task: no sound (internal RAM free: %u bytes)",
                     static_cast<unsigned>(heap_caps_get_free_size(MALLOC_CAP_INTERNAL)));
        if (!partner) ESP_LOGW(kTag, "no RAM for the partner task: every voice on core 1");
    }
    else ESP_LOGE(kTag, "no audio output: the keys and the screen go on without sound");

    // The engines, and what they build once (the wavetables, the made-here sample), here, before any sound.
    mg::useBorrowed();
    const int64_t prepStart = esp_timer_get_time();
    mg::prepare();
    ESP_LOGI(kTag, "tables built in %d ms", static_cast<int>((esp_timer_get_time() - prepStart) / 1000));
    for (int i = 0; i < kSoundCount; ++i)
    {
        g_soundEngine[i] = mg::engineIndex(kSoundNames[i].engine);
        g_soundPreset[i] = -1;
        const mg::EngineInfo& e = mg::kEngines[g_soundEngine[i]];
        for (int k = 0; k < e.presetCount; ++k) if (std::strcmp(e.presets[k].name, kSoundNames[i].preset) == 0) g_soundPreset[i] = k;
        if (g_soundPreset[i] < 0) ESP_LOGW(kTag, "no preset %s/%s: its engine's defaults", kSoundNames[i].engine, kSoundNames[i].preset);
    }

    static State state;
    Load(state);
    MakeSound(state);

    ESP_LOGI(kTag, "%s %s ready: %s, %s, %d charts", app->project_name, app->version, kSoundNames[state.sound].label,
             state.player.chartInfo().name, swoopcharts::kChartCount);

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
        state.player.step(10, Out);   // the glide, every tick of this loop (FramePacer: 100 Hz)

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
                     g_peakLoadPermille.load() / 10, g_peakLoadPermille.load() % 10, kSoundNames[state.sound].label);
            g_peakLoadPermille.store(0);
        }
        cardenza::KeepCardTaskAwake();   // around CardenzaHAL's card task freeze (firmware/shared/CardTask.hpp)
        pacer.Wait();
    }
}
