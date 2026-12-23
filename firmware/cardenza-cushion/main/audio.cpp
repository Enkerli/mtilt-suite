// SPDX-License-Identifier: Unlicense
// Cushion's sound on the Cardenza (see audio.h). This file runs from IRAM (linker.lf): the room's loops are inlined
// into it from components/cushion/CushionReverb.h.

#include "audio.h"

#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstring>
#include <new>

#include <driver/i2s_std.h>
#include <esp_heap_caps.h>
#include <esp_log.h>
#include <esp_memory_utils.h>
#include <esp_timer.h>
#include <freertos/FreeRTOS.h>
#include <freertos/queue.h>
#include <freertos/task.h>

#include "audio/audio.h"
#include "usb/usb.h"

namespace sound {

namespace Audio = CardenzaHAL::Audio;
namespace USB = CardenzaHAL::USB;
namespace cc = cushion::cardenza;

std::atomic<int> g_preset{0};
std::atomic<float> g_knobs[cc::kKnobCount];
std::atomic<uint32_t> g_changes{0};
std::atomic<bool> g_bypass{false};
std::atomic<bool> g_hostPlaying{false};
std::atomic<bool> g_hostRecording{false};
std::atomic<int> g_inPermille{0};
std::atomic<int> g_outPermille{0};
std::atomic<int> g_limitPermille{1000};
std::atomic<int> g_blockPermille{0};
std::atomic<int> g_tailPermille{0};
std::atomic<int> g_worstPermille{0};
std::atomic<int> g_overruns{0};
std::atomic<int> g_tailOverruns{0};
std::atomic<int> g_worstBeginUs{0};
std::atomic<uint32_t> g_auditionNotes{0};

namespace {

constexpr char kTag[] = "cushion-sound";
constexpr float kRate = 44100;
constexpr int kBlock = 128;                                   // 2.9 ms
constexpr int64_t kBlockUs = static_cast<int64_t>(kBlock * 1e6 / kRate);
constexpr int kMidiFirstCc = 20;                              // CC 20 .. 33: the knobs, in the panel's order

struct Event
{
    uint8_t kind, index;
    float value;
};

QueueHandle_t g_events = nullptr;
TaskHandle_t g_blockTask = nullptr;
TaskHandle_t g_tailTask = nullptr;

cushion::Reverb* g_room = nullptr;
cc::Audition* g_audition = nullptr;
cc::Limiter g_limiter;

/** Everything core 0 owns: the knobs as set, and what the room is given (bypass: MIX at 0). */
struct Control
{
    int preset = 0;
    cushion::Params knobs;
    bool bypass = false;

    void Apply()
    {
        cushion::Params p = knobs;
        if (bypass) p.mix = 0;
        g_room->setParams(p);
    }

    void Publish()
    {
        for (int i = 0; i < cc::kKnobCount; ++i) g_knobs[i].store(cc::Get(knobs, i), std::memory_order_relaxed);
        g_preset.store(preset, std::memory_order_relaxed);
        g_bypass.store(bypass, std::memory_order_relaxed);
        g_changes.fetch_add(1, std::memory_order_release);
    }

    void Preset(int index, const float* values)
    {
        preset = std::clamp(index, 0, cc::PresetCount() - 1);
        knobs = cc::PresetParams(preset);
        if (values != nullptr)
            for (int i = 0; i < cc::kKnobCount; ++i) cc::Set(knobs, i, values[i]);
        Apply();
        Publish();
    }

    void Set(int knob, float value)
    {
        cc::Set(knobs, knob, value);
        Apply();
        Publish();
    }

    void Step(int knob, float direction)
    {
        if (knob < 0 || knob >= cc::kKnobCount) return;
        cc::Step(knobs, knob, direction > 0 ? 1 : -1, std::fabs(direction) > 1.5f);
        Apply();
        Publish();
    }
};

Control g_control;

void Handle(const Event& e)
{
    switch (e.kind)
    {
    case kPreset: g_control.Preset(e.index, nullptr); break;
    case kSet: g_control.Set(e.index, e.value); break;
    case kStep: g_control.Step(e.index, e.value); break;
    case kPluck: g_audition->Pluck(e.index, e.value > 0 ? e.value : 0.8f); break;
    case kBurst: g_audition->Burst(); break;
    case kClick: g_audition->Click(); break;
    case kBypass:
        g_control.bypass = e.index != 0;
        g_control.Apply();
        g_control.Publish();
        break;
    case kSilence:
        g_audition->Silence();
        g_room->reset();
        break;
    default: break;
    }
}

/** USB MIDI: CC 20 .. 33 the knobs (0 .. 127 across each one's range), program change 0 .. 9 the presets, notes the
 *  audition's plucks (velocity), CC 120 / 123 silence. */
void Midi(const uint8_t* m, int size)
{
    if (size < 2) return;
    const int type = m[0] >> 4;
    switch (type)
    {
    case 0x9:
        if (size >= 3 && m[2] > 0) g_audition->Pluck(m[1], m[2] / 127.0f);
        return;
    case 0xB:
        if (size < 3) return;
        if (m[1] >= kMidiFirstCc && m[1] < kMidiFirstCc + cc::kKnobCount)
        {
            cc::SetPosition(g_control.knobs, m[1] - kMidiFirstCc, m[2] / 127.0f);
            g_control.Apply();
            g_control.Publish();
        }
        else if (m[1] == 120 || m[1] == 123) g_audition->Silence();
        return;
    case 0xC:
        if (m[1] < cc::PresetCount()) g_control.Preset(m[1], nullptr);
        return;
    default: return;
    }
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

void Track(std::atomic<int>& smoothed, float& state, int permille, std::atomic<int>& overruns)
{
    state += (permille - state) * 0.02f;
    smoothed.store(static_cast<int>(state), std::memory_order_relaxed);
    if (permille > g_worstPermille.load(std::memory_order_relaxed)) g_worstPermille.store(permille, std::memory_order_relaxed);
    if (permille > 1000) overruns.fetch_add(1, std::memory_order_relaxed);
}

/** Core 1: the tail, when core 0 has begun a block. */
void TailTask(void*)
{
    float load = 0;
    for (;;)
    {
        ulTaskNotifyTake(pdTRUE, portMAX_DELAY);
        const int64_t start = esp_timer_get_time();
        g_room->lateBlock(kBlock);
        Track(g_tailPermille, load, static_cast<int>((esp_timer_get_time() - start) * 1000 / kBlockUs), g_tailOverruns);
        xTaskNotifyGive(g_blockTask);
    }
}

/**
 * Core 0: a block, paced by the speaker's DMA, one block behind the input. In each block's time: the last tail is
 * waited for and copied; this block's input goes in (begin) and its tail starts on core 1; the block before is
 * finished (end: the mix, the limiter, out to the computer); then this block's reflections. The tail has nearly a
 * whole block's time on core 1, and core 0 never waits for it while the reflections run. The room computes what it
 * would in one go: begin, the tail and the reflections, end, block after block.
 */
void BlockTask(void*)
{
    i2s_chan_handle_t tx = Audio::GetTxChannel();
    static int16_t pcmIn[kBlock * 2], pcm[kBlock * 2];
    static float inL[2][kBlock], inR[2][kBlock], tailL[kBlock], tailR[kBlock], outL[kBlock], outR[kBlock], mono[kBlock];
    float load = 0, inPeak = 0, outPeak = 0, limit = 1;
    int sinceNotes = 0, now = 0;
    bool started = false;   // a block has begun (there is a tail to wait for and a block to finish)
    for (;;)
    {
        if (started) ulTaskNotifyTake(pdTRUE, portMAX_DELAY);   // the last block's tail
        const int64_t start = esp_timer_get_time();
        if (started)
        {
            std::memcpy(tailL, g_room->tail(0), sizeof tailL);
            std::memcpy(tailR, g_room->tail(1), sizeof tailR);
        }
        Event e;
        while (xQueueReceive(g_events, &e, 0) == pdTRUE) Handle(e);
        uint8_t packet[4];
        for (int i = 0; i < 32 && USB::MidiRead(packet); ++i) Midi(packet + 1, BytesOfUsbMidi(packet[0]));

        // This block's input: what the computer plays (at its volume), and the audition.
        const bool playing = USB::AudioOutputActive();
        const std::size_t got = playing ? USB::AudioRead(pcmIn, kBlock) : 0;
        const float gain = cc::HostGain(USB::HostMuted(), USB::HostVolume()) / 32768.0f;
        float* xL = inL[now];
        float* xR = inR[now];
        for (int i = 0; i < kBlock; ++i)
        {
            xL[i] = i < static_cast<int>(got) ? pcmIn[2 * i] * gain : 0.0f;
            xR[i] = i < static_cast<int>(got) ? pcmIn[2 * i + 1] * gain : 0.0f;
            mono[i] = 0;
        }
        g_audition->Process(mono, kBlock);
        float peak = 0;
        for (int i = 0; i < kBlock; ++i)
        {
            xL[i] += mono[i];
            xR[i] += mono[i];
            peak = std::max(peak, std::max(std::fabs(xL[i]), std::fabs(xR[i])));
        }
        inPeak = std::max(peak, inPeak * 0.97f);

        // The block before, finished: its dry input, its reflections (still in the room), its tail (the copy).
        if (started)
        {
            g_room->end(inL[1 - now], inR[1 - now], outL, outR, kBlock, tailL, tailR);
            limit = std::min(limit, g_limiter.Process(outL, outR, kBlock));
        }
        else std::fill(std::begin(outL), std::end(outL), 0.0f), std::fill(std::begin(outR), std::end(outR), 0.0f);

        // This block in: its tail on core 1, its reflections here.
        const int64_t beginAt = esp_timer_get_time();
        g_room->begin(xL, xR, kBlock);
        const int beginUs = static_cast<int>(esp_timer_get_time() - beginAt);
        if (beginUs > g_worstBeginUs.load(std::memory_order_relaxed)) g_worstBeginUs.store(beginUs, std::memory_order_relaxed);
        xTaskNotifyGive(g_tailTask);
        started = true;

        peak = 0;
        for (int i = 0; i < kBlock; ++i)
        {
            const float l = std::clamp(outL[i], -1.0f, 1.0f), r = std::clamp(outR[i], -1.0f, 1.0f);
            peak = std::max(peak, std::max(std::fabs(l), std::fabs(r)));
            pcm[2 * i] = static_cast<int16_t>(std::lrintf(l * 32767.0f));
            pcm[2 * i + 1] = static_cast<int16_t>(std::lrintf(r * 32767.0f));
        }
        outPeak = std::max(peak, outPeak * 0.97f);
        const bool recording = USB::AudioInputActive();
        if (recording) USB::AudioWrite(pcm, kBlock);

        g_room->earlyBlock(kBlock);
        now = 1 - now;

        // What the screen shows.
        g_inPermille.store(static_cast<int>(inPeak * 1000), std::memory_order_relaxed);
        g_outPermille.store(static_cast<int>(outPeak * 1000), std::memory_order_relaxed);
        g_hostPlaying.store(playing, std::memory_order_relaxed);
        g_hostRecording.store(recording, std::memory_order_relaxed);
        if (++sinceNotes >= 8)   // ~43 times a second: the lights
        {
            uint32_t notes = 0;
            for (int i = 0; i < 10; ++i)
                if (g_audition->Ringing(cc::kAuditionNotes[i])) notes |= 1u << i;
            g_auditionNotes.store(notes, std::memory_order_relaxed);
            g_limitPermille.store(static_cast<int>(limit * 1000), std::memory_order_relaxed);
            limit = 1;
            sinceNotes = 0;
        }
        Track(g_blockPermille, load, static_cast<int>((esp_timer_get_time() - start) * 1000 / kBlockUs), g_overruns);

        std::size_t written = 0;
        i2s_channel_write(tx, pcm, sizeof(pcm), &written, portMAX_DELAY);
    }
}

const char* Where(const void* p) { return p == nullptr ? "nowhere" : esp_ptr_internal(p) ? "internal RAM" : "PSRAM"; }

}  // namespace

void Reserve()
{
    // Before the HAL: the room in internal RAM (its state, read every sample), its two pre-delays there too
    // (33 KB each: the reflections read them 96 times a sample), its 16 lines in PSRAM (about 350 KB). While it
    // prepares, allocations over 40 KB go to PSRAM: the lines; the pre-delays and the allpasses stay inside.
    void* memory = heap_caps_malloc(sizeof(cushion::Reverb), MALLOC_CAP_INTERNAL | MALLOC_CAP_8BIT);
    if (memory == nullptr) return;
    g_room = new (memory) cushion::Reverb;
    cushion::Design d;
    d.lines = 16;
    d.erTaps = 48;
    d.quickRoom = true;
    d.clearLines = 2;
    d.coarseRamp = true;
    g_room->setDesign(d);
    heap_caps_malloc_extmem_enable(40000);
    g_room->prepare(kRate);
    heap_caps_malloc_extmem_enable(CONFIG_SPIRAM_MALLOC_ALWAYSINTERNAL);
}

bool Start(int preset, const float* knobs, char* report, int size)
{
    // The audition's loops are read in order, a few at a time: PSRAM is fine.
    void* memory = heap_caps_malloc(sizeof(cc::Audition), MALLOC_CAP_SPIRAM | MALLOC_CAP_8BIT);
    if (memory == nullptr) memory = heap_caps_malloc(sizeof(cc::Audition), MALLOC_CAP_8BIT);
    if (g_room == nullptr || memory == nullptr)
    {
        std::snprintf(report, size, "no sound: no memory (room %u bytes, largest internal block %u)",
                      static_cast<unsigned>(sizeof(cushion::Reverb)),
                      static_cast<unsigned>(heap_caps_get_largest_free_block(MALLOC_CAP_INTERNAL)));
        return false;
    }
    g_audition = new (memory) cc::Audition;
    g_audition->Prepare(kRate);
    g_limiter.Prepare(kRate);
    g_control.Preset(preset, knobs);
    g_room->reset();

    g_events = xQueueCreate(64, sizeof(Event));
    if (i2s_channel_enable(Audio::GetTxChannel()) != ESP_OK)
    {
        std::snprintf(report, size, "no sound: the I2S channel did not start");
        return false;
    }
    xTaskCreatePinnedToCore(TailTask, "cushion-tail", 4096, nullptr, 11, &g_tailTask, 1);
    xTaskCreatePinnedToCore(BlockTask, "cushion-block", 6144, nullptr, 10, &g_blockTask, 0);
    std::snprintf(report, size, "sound: room %u bytes, pre-delays in %s, lines in %s, internal RAM free %u",
                  static_cast<unsigned>(sizeof(cushion::Reverb)), Where(g_room->preBuffer(1)), Where(g_room->linesBuffer()),
                  static_cast<unsigned>(heap_caps_get_free_size(MALLOC_CAP_INTERNAL)));
    ESP_LOGI(kTag, "%s", report);
    return true;
}

void Post(Kind kind, int index, float value)
{
    const Event e{static_cast<uint8_t>(kind), static_cast<uint8_t>(index), value};
    if (g_events != nullptr) xQueueSend(g_events, &e, 0);
}

}  // namespace sound
