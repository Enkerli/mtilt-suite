// SPDX-License-Identifier: CC0-1.0
// Exquisite Fingerings' audio task: Clair's synth rendered on both cores (as the Clair firmware does), fed by the
// keys' events and by USB MIDI in, block by block (128 frames, 2.9 ms).

#include "audio.h"

#include <atomic>
#include <cmath>

#include <driver/i2s_std.h>
#include <esp_timer.h>
#include <freertos/FreeRTOS.h>
#include <freertos/queue.h>
#include <freertos/task.h>

#include "audio/audio.h"
#include "usb/usb.h"

#include "Clair.hpp"
#include "UsbAudio.hpp"

namespace exquisite::audio {
namespace {

namespace HalAudio = CardenzaHAL::Audio;
namespace USB = CardenzaHAL::USB;

constexpr double kRate = 44100;
constexpr int kPolyphony = 10;
constexpr int kBlock = 128;
static_assert(kBlock == clair::Synth::kBlock, "blocks of the synth's own size");

enum Kind : uint8_t { kMidi, kPanic, kPatch };

struct Event
{
    uint8_t kind;
    uint8_t data[3];
};

QueueHandle_t g_events = nullptr;
clair::Synth* g_synth = nullptr;

TaskHandle_t g_audioTask = nullptr;
TaskHandle_t g_voiceTask = nullptr;
float g_otherLeft[kBlock], g_otherRight[kBlock];

std::atomic<int> g_patch{0};
std::atomic<int> g_voices{0};
std::atomic<int> g_loadPermille{0};
std::atomic<int> g_peakPermille{0};
std::atomic<uint8_t> g_sounding[128];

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

/** To the synth (and USB MIDI when `out`), keeping count of the notes held for the screen. */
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

void Handle(const Event& e)
{
    switch (e.kind)
    {
    case kPanic:
        g_synth->panic();
        ClearSounding();
        return;
    case kPatch:
        g_synth->setPatch(clair::bank(e.data[0] % clair::kSoundCount));
        g_patch.store(e.data[0] % clair::kSoundCount, std::memory_order_relaxed);
        return;
    default:
        ToSynth(e.data, 3, true);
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
        for (int i = 0; i < 32 && USB::MidiRead(packet); ++i) ToSynth(packet + 1, BytesOfUsbMidi(packet[0]), false);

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
    g_events = xQueueCreate(64, sizeof(Event));
    static clair::Synth synth;
    g_synth = &synth;
    g_synth->setSampleRate(kRate, kPolyphony);
    g_synth->setPatch(clair::bank(patch % clair::kSoundCount));
    g_patch.store(patch % clair::kSoundCount);
    if (i2s_channel_enable(HalAudio::GetTxChannel()) != ESP_OK) return false;
    xTaskCreatePinnedToCore(VoiceTask, "exquisite-voices", 4096, nullptr, 10, &g_voiceTask, 0);
    xTaskCreatePinnedToCore(AudioTask, "exquisite-audio", 6144, nullptr, 10, &g_audioTask, 1);
    return true;
}

void Play(uint8_t status, uint8_t a, uint8_t b) { Post(kMidi, status, a, b); }
void Panic() { Post(kPanic); }
void SetPatch(int patch) { Post(kPatch, static_cast<uint8_t>(patch)); }

int Patch() { return g_patch.load(std::memory_order_relaxed); }
int Voices() { return g_voices.load(std::memory_order_relaxed); }
int LoadPermille() { return g_loadPermille.load(std::memory_order_relaxed); }
int TakePeakPermille() { return g_peakPermille.exchange(0); }
bool Sounding(int note) { return note >= 0 && note < 128 && g_sounding[note].load(std::memory_order_relaxed) > 0; }

}  // namespace exquisite::audio
