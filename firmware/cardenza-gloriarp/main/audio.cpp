// SPDX-License-Identifier: CC0-1.0
// GloriArp's audio task: Clair's synth rendered on both cores (as the Clair firmware does), and the clock. The clock
// plays the loop main.cpp publishes and cuts what is played into bars while listening, block by block (2.9 ms), so
// a take's micro-timing and a musicker's are kept to the block, not to the keys' 10 ms poll.

#include "audio.h"

#include <algorithm>
#include <atomic>
#include <cmath>
#include <cstring>

#include <driver/i2s_std.h>
#include <esp_timer.h>
#include <freertos/FreeRTOS.h>
#include <freertos/queue.h>
#include <freertos/task.h>

#include "audio/audio.h"
#include "usb/usb.h"

#include "Clair.hpp"
#include "UsbAudio.hpp"

namespace gloriarp::audio {
namespace {

namespace HalAudio = CardenzaHAL::Audio;
namespace USB = CardenzaHAL::USB;

constexpr double kRate = 44100;
constexpr int kPolyphony = 10;
constexpr int kBlock = 128;
constexpr double kBarQ = 4;              // 4/4
constexpr double kEarly = 0.125;         // a note this close before a barline belongs to the next bar
constexpr float kShortest = 1.0f / 64;
static_assert(kBlock == clair::Synth::kBlock, "blocks of the synth's own size");

enum Kind : uint8_t { kMidi, kPanic, kRun, kStop, kPatch };

struct Event
{
    uint8_t kind;
    uint8_t data[3];
};

QueueHandle_t g_events = nullptr;
QueueHandle_t g_heard = nullptr;
clair::Synth* g_synth = nullptr;

TaskHandle_t g_audioTask = nullptr;
TaskHandle_t g_voiceTask = nullptr;
float g_otherLeft[kBlock], g_otherRight[kBlock];

std::atomic<int> g_patch{0};
std::atomic<int> g_voices{0};
std::atomic<int> g_loadPermille{0};
std::atomic<int> g_peakPermille{0};
std::atomic<int> g_bpm{96};
std::atomic<bool> g_listening{false};
std::atomic<float> g_position{-1};
std::atomic<uint8_t> g_sounding[128];

// The loop: two buffers, the clock reading one (g_active) while main fills the other (Draft) and hands it over
// (Publish, g_pending). Main empties g_pending while it writes, so the clock cannot change buffers under it.
Loop* g_loops[2] = {nullptr, nullptr};
std::atomic<int> g_active{0};
std::atomic<int> g_pending{-1};

// ---- The audio task's own state ----------------------------------------------------------------------------------

struct Sounding
{
    double end;          // quarter notes since the clock started
    uint8_t pitch, channel;
    bool out;
};

constexpr int kSoundingMax = 64;
Sounding g_playing[kSoundingMax];
int g_playingCount = 0;

struct Heard
{
    float start, len;
    uint8_t pitch, vel, ch;
    int bar;
    bool open;
};

constexpr int kHeardOpen = 128;
Heard g_caps[kHeardOpen];
int g_capCount = 0;

bool g_running = false;
double g_pos = 0;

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

int BytesOfUsbMidi(uint8_t cin)
{
    switch (cin & 0x0F)
    {
    case 0x8: case 0x9: case 0xA: case 0xB: case 0xE: return 3;
    case 0xC: case 0xD: return 2;
    default: return 0;
    }
}

void ClearSounding()
{
    for (auto& n : g_sounding) n.store(0, std::memory_order_relaxed);
}

/** To the synth (and USB MIDI when `out`), keeping count of the notes held for the lights. */
void ToSynth(const uint8_t* data, int size, bool out)
{
    if (size <= 0) return;
    const int op = data[0] >> 4;
    if (size >= 3 && (op == 0x9 || op == 0x8))
    {
        auto& count = g_sounding[data[1] & 0x7F];
        const uint8_t now = count.load(std::memory_order_relaxed);
        if (op == 0x9 && data[2] > 0) count.store(now < 255 ? now + 1 : now, std::memory_order_relaxed);
        else if (now > 0) count.store(now - 1, std::memory_order_relaxed);
    }
    if (op == 0xB && size >= 3 && (data[1] == 120 || data[1] == 123)) ClearSounding();
    g_synth->midi(data, size);
    if (out && USB::Mounted())
    {
        const uint8_t packet[4] = {static_cast<uint8_t>(data[0] >> 4), data[0], size > 1 ? data[1] : uint8_t(0),
                                   size > 2 ? data[2] : uint8_t(0)};
        USB::MidiWrite(packet);
    }
}

// ---- Hearing: notes cut into bars ---------------------------------------------------------------------------------

void HeardOn(uint8_t pitch, uint8_t vel, uint8_t ch)
{
    if (!g_running || !g_listening.load(std::memory_order_relaxed) || g_capCount == kHeardOpen) return;
    const int bar = static_cast<int>(std::floor((g_pos + kEarly) / kBarQ));
    const float start = static_cast<float>(std::max<double>(0, g_pos - bar * kBarQ));
    g_caps[g_capCount++] = {start, 0, pitch, vel, ch, bar, true};
}

void HeardOff(uint8_t pitch, uint8_t ch)
{
    for (int i = g_capCount - 1; i >= 0; --i)
    {
        Heard& h = g_caps[i];
        if (!h.open || h.pitch != pitch || h.ch != ch) continue;
        h.len = std::max(kShortest, static_cast<float>(g_pos - (h.bar * kBarQ + h.start)));
        h.open = false;
        return;
    }
}

void Hear(const uint8_t* data, int size)
{
    if (size < 3) return;
    const int op = data[0] >> 4;
    const uint8_t ch = static_cast<uint8_t>((data[0] & 0x0F) + 1);
    if (op == 0x9 && data[2] > 0) HeardOn(data[1], data[2], ch);
    else if (op == 0x8 || op == 0x9) HeardOff(data[1], ch);
}

/** Bar `bar` is over: its notes (held ones cut at the barline) go to main; the next bar's early notes stay. */
void FinishBar(int bar)
{
    static HeardBar out;
    out.index = bar;
    out.count = 0;
    int kept = 0;
    for (int i = 0; i < g_capCount; ++i)
    {
        const Heard& h = g_caps[i];
        if (h.bar > bar) { g_caps[kept++] = h; continue; }
        if (h.bar < bar || out.count == kHeardMax) continue;
        const float room = static_cast<float>(kBarQ) - h.start;
        out.notes[out.count++] = {h.start, h.open ? room : std::min(h.len, room), h.pitch, h.vel, h.ch};
    }
    g_capCount = kept;
    if (out.count > 0 && g_listening.load(std::memory_order_relaxed)) xQueueSend(g_heard, &out, 0);
}

// ---- Playing the loop ---------------------------------------------------------------------------------------------

void Release(int i)
{
    const Sounding& s = g_playing[i];
    const uint8_t off[3] = {static_cast<uint8_t>(0x80 | s.channel), s.pitch, 0};
    ToSynth(off, 3, s.out);
    g_playing[i] = g_playing[--g_playingCount];
}

void ReleaseDue(double until)
{
    for (int i = 0; i < g_playingCount;)
        if (g_playing[i].end < until) Release(i);
        else ++i;
}

void ReleaseAll()
{
    while (g_playingCount > 0) Release(g_playingCount - 1);
}

void Strike(const LoopNote& n, double at)
{
    const uint8_t channel = static_cast<uint8_t>((n.ch - 1) & 0x0F);
    for (int i = 0; i < g_playingCount; ++i)
        if (g_playing[i].pitch == n.pitch && g_playing[i].channel == channel) { Release(i); break; }
    if (g_playingCount == kSoundingMax) Release(0);
    const bool out = n.ch != kBackingChannel;
    const uint8_t on[3] = {static_cast<uint8_t>(0x90 | channel), n.pitch, n.vel};
    ToSynth(on, 3, out);
    g_playing[g_playingCount++] = {at + n.len, n.pitch, channel, out};
}

/** The loop's notes starting in [lo, hi), loop quarter notes; `base` is where this pass of the loop starts. */
void Range(const Loop& loop, double lo, double hi, double base)
{
    const LoopNote* first = std::lower_bound(loop.notes, loop.notes + loop.count, lo,
                                             [](const LoopNote& n, double v) { return n.start < v; });
    for (const LoopNote* n = first; n < loop.notes + loop.count && n->start < hi; ++n) Strike(*n, base + n->start);
}

void PlaySegment(double a, double b)
{
    const Loop& loop = *g_loops[g_active.load(std::memory_order_relaxed)];
    if (loop.count == 0 || loop.lengthQ <= 0) return;
    const double len = loop.lengthQ;
    const double base = std::floor(a / len) * len;
    const double lo = a - base, hi = b - base;
    Range(loop, lo, std::min(hi, len), base);
    if (hi > len) Range(loop, 0, hi - len, base + len);
}

void Adopt()
{
    const int p = g_pending.exchange(-1);
    if (p >= 0) g_active.store(p, std::memory_order_relaxed);
}

void Clock()
{
    if (!g_running)
    {
        Adopt();
        return;
    }
    const double a = g_pos;
    const double b = a + kBlock * g_bpm.load(std::memory_order_relaxed) / (60.0 * kRate);
    const double barEnd = (std::floor(a / kBarQ) + 1) * kBarQ;
    ReleaseDue(b);
    if (b >= barEnd)
    {
        PlaySegment(a, barEnd);
        FinishBar(static_cast<int>(std::floor(a / kBarQ)));
        Adopt();
        PlaySegment(barEnd, b);
    }
    else PlaySegment(a, b);
    g_pos = b;
    g_position.store(static_cast<float>(b), std::memory_order_relaxed);
}

void Handle(const Event& e)
{
    switch (e.kind)
    {
    case kPanic:
        ReleaseAll();
        g_synth->panic();
        ClearSounding();
        g_capCount = 0;
        return;
    case kRun:
        ReleaseAll();
        g_capCount = 0;
        g_pos = 0;
        g_running = true;
        Adopt();
        g_position.store(0, std::memory_order_relaxed);
        return;
    case kStop:
        ReleaseAll();
        g_capCount = 0;
        g_running = false;
        g_position.store(-1, std::memory_order_relaxed);
        return;
    case kPatch:
        g_synth->setPatch(clair::bank(e.data[0] % clair::kSoundCount));
        g_patch.store(e.data[0] % clair::kSoundCount, std::memory_order_relaxed);
        return;
    default:
        ToSynth(e.data, 3, true);
        Hear(e.data, 3);
        return;
    }
}

void AudioTask(void*)
{
    i2s_chan_handle_t tx = HalAudio::GetTxChannel();
    static float left[kBlock], right[kBlock];
    static int16_t pcm[kBlock * 2];
    const int64_t blockUs = static_cast<int64_t>(kBlock * 1e6 / kRate);
    float load = 0;
    for (;;)
    {
        Event event;
        while (xQueueReceive(g_events, &event, 0) == pdTRUE) Handle(event);
        uint8_t packet[4];
        for (int i = 0; i < 32 && USB::MidiRead(packet); ++i)
        {
            const int size = BytesOfUsbMidi(packet[0]);
            ToSynth(packet + 1, size, false);
            Hear(packet + 1, size);
        }
        Clock();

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
        if (permille > g_peakPermille.load(std::memory_order_relaxed)) g_peakPermille.store(permille, std::memory_order_relaxed);
        g_voices.store(g_synth->liveCount(), std::memory_order_relaxed);

        cardenza::UsbAudioExchange(pcm, sizeof(pcm) / (2 * sizeof(int16_t)));   // the computer records it, and plays along
        std::size_t written = 0;
        i2s_channel_write(tx, pcm, sizeof(pcm), &written, portMAX_DELAY);
    }
}

void Post(Kind kind, uint8_t a = 0, uint8_t b = 0, uint8_t c = 0)
{
    const Event e{kind, {a, b, c}};
    if (g_events != nullptr) xQueueSend(g_events, &e, 0);
}

}  // namespace

bool Start(int patch)
{
    g_loops[0] = new Loop;
    g_loops[1] = new Loop;
    g_events = xQueueCreate(64, sizeof(Event));
    g_heard = xQueueCreate(4, sizeof(HeardBar));
    static clair::Synth synth;
    g_synth = &synth;
    g_synth->setSampleRate(kRate, kPolyphony);
    g_synth->setPatch(clair::bank(patch % clair::kSoundCount));
    g_patch.store(patch % clair::kSoundCount);
    if (i2s_channel_enable(HalAudio::GetTxChannel()) != ESP_OK) return false;
    xTaskCreatePinnedToCore(VoiceTask, "gloriarp-voices", 4096, nullptr, 10, &g_voiceTask, 0);
    xTaskCreatePinnedToCore(AudioTask, "gloriarp-audio", 6144, nullptr, 10, &g_audioTask, 1);
    return true;
}

void Play(uint8_t status, uint8_t a, uint8_t b) { Post(kMidi, status, a, b); }
void Panic() { Post(kPanic); }
void SetPatch(int patch) { Post(kPatch, static_cast<uint8_t>(patch)); }
void Run(bool run) { Post(run ? kRun : kStop); }
void SetTempo(int bpm) { g_bpm.store(bpm, std::memory_order_relaxed); }
void SetListening(bool listening) { g_listening.store(listening, std::memory_order_relaxed); }

Loop& Draft()
{
    g_pending.store(-1);
    return *g_loops[1 - g_active.load()];
}

void Publish() { g_pending.store(1 - g_active.load()); }

bool NextHeard(HeardBar& out) { return g_heard != nullptr && xQueueReceive(g_heard, &out, 0) == pdTRUE; }

double Position() { return g_position.load(std::memory_order_relaxed); }
int Patch() { return g_patch.load(std::memory_order_relaxed); }
int Voices() { return g_voices.load(std::memory_order_relaxed); }
int LoadPermille() { return g_loadPermille.load(std::memory_order_relaxed); }
int TakePeakPermille() { return g_peakPermille.exchange(0); }
bool Sounding(int note) { return note >= 0 && note < 128 && g_sounding[note].load(std::memory_order_relaxed) > 0; }

}  // namespace gloriarp::audio
