// SPDX-License-Identifier: Unlicense
// Vane's sound on the Cardenza (see audio.h). This file runs from IRAM (linker.lf): WindCore's step is the hot loop.
// WindCore's tables stay in flash: they are read once a control tick, from the windcore component's headers.

#include "audio.h"

#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstring>
#include <new>

#include <driver/i2s_std.h>
#include <esp_heap_caps.h>
#include <esp_log.h>
#include <esp_timer.h>
#include <freertos/FreeRTOS.h>
#include <freertos/queue.h>
#include <freertos/task.h>

#include "audio/audio.h"
#include "usb/usb.h"

#include "Room.h"
#include "WindCore.h"
#include "UsbAudio.hpp"

namespace sound {

namespace Audio = CardenzaHAL::Audio;
namespace USB = CardenzaHAL::USB;

std::atomic<int> g_preset{0};
std::atomic<float> g_positions[vane::kControls];
std::atomic<uint32_t> g_changes{0};
std::atomic<int> g_sounding{-1};
std::atomic<int> g_breathPermille{0};
std::atomic<bool> g_fromController{false};
std::atomic<int> g_loadPermille{0};
std::atomic<int> g_peakLoadPermille{0};
std::atomic<int> g_roomPermille{0};
std::atomic<int> g_peakPermille{0};
std::atomic<int> g_overruns{0};
std::atomic<int> g_worstBusyPermille{0};

namespace {

constexpr char kTag[] = "vane-sound";
constexpr float kRate = 44100;
constexpr int kBlock = 128;                        // 2.9 ms
constexpr float kBlockSeconds = kBlock / kRate;
constexpr float kGain = 0.6f;                     // medium breath peaks near 0.45; full breath goes to the limiter
constexpr int kRouteEveryBlocks = 2;                // breath routes rebuild WindCore's tables at most every 5.8 ms
constexpr float kRouteStep = 0.004f;                // and only for a move this large

struct Event
{
    uint8_t kind, index;
    float value;
};

struct Block
{
    float x[kBlock];
};

QueueHandle_t g_events = nullptr;
QueueHandle_t g_blocks = nullptr;

windcore::Character* g_character = nullptr;
windcore::Engine* g_engine = nullptr;
Room* g_room = nullptr;
vane::Limiter g_limiter;

uint32_t NowMs() { return static_cast<uint32_t>(esp_timer_get_time() / 1000); }

/** Everything core 1 owns: the engine's settings, the player, the breath. */
struct Voice
{
    vane::Player<windcore::Engine> player{*g_engine};
    vane::Breath breath;
    int preset = 0;
    float base[vane::kControls] = {};       // the preset and the edits
    float applied[vane::kControls] = {};    // what WindCore has now (base and the breath route)
    int route = -1;                         // the control breath moves (-1: none)
    float routeAmount = 0;
    int sinceRoute = 0;

    void Apply(const float* positions)
    {
        std::memcpy(applied, positions, sizeof applied);
        if (g_character->set(applied)) g_engine->p = g_character->params;
    }

    void Publish()
    {
        for (int i = 0; i < vane::kControls; ++i) g_positions[i].store(base[i], std::memory_order_relaxed);
        g_preset.store(preset, std::memory_order_relaxed);
        g_changes.fetch_add(1, std::memory_order_release);
    }

    void Preset(int index, const float* positions)
    {
        preset = std::clamp(index, 0, vane::kPresetCount - 1);
        const vane::Preset& p = vane::kPresets[preset];
        if (positions != nullptr) std::memcpy(base, positions, sizeof base);
        else vane::PresetPositions(preset, base);
        route = p.breathTo != nullptr ? windcore::Character::find(p.breathTo) : -1;
        routeAmount = p.breathAmount;
        g_room->setParams(p.roomMix, p.roomSize, p.roomTone);
        Apply(base);
        Publish();
    }

    void Set(int control, float value)
    {
        if (control < 0 || control >= vane::kControls) return;
        base[control] = std::clamp(value, 0.0f, 1.0f);
        if (control != route) Apply(Routed(g_breathPermille.load(std::memory_order_relaxed) / 1000.0f));
        Publish();
    }

    const float* Routed(float breathNow)
    {
        static float out[vane::kControls];
        std::memcpy(out, base, sizeof out);
        if (route >= 0) out[route] = std::clamp(base[route] + routeAmount * breathNow, 0.0f, 1.0f);
        return out;
    }

    /** Once a block: the breath, and what it moves. */
    void Tick(uint32_t now)
    {
        const float b = breath.Tick(now, kBlockSeconds);
        g_engine->setBreath(b);
        g_breathPermille.store(static_cast<int>(b * 1000), std::memory_order_relaxed);
        g_fromController.store(breath.FromController(now), std::memory_order_relaxed);
        if (route >= 0 && ++sinceRoute >= kRouteEveryBlocks)
        {
            const float* r = Routed(b);
            if (std::fabs(r[route] - applied[route]) >= kRouteStep)
            {
                Apply(r);
                sinceRoute = 0;
            }
        }
    }
};

Voice* g_voice = nullptr;

void Handle(const Event& e)
{
    Voice& v = *g_voice;
    switch (e.kind)
    {
    case kNoteOn: v.player.Press(e.index); break;
    case kNoteOff: v.player.Release(e.index); break;
    case kAllOff: v.player.AllOff(); break;
    case kPreset: v.Preset(e.index, nullptr); break;
    case kSet: v.Set(e.index, e.value); break;
    case kLevel: v.breath.SetLevel(e.index); break;
    case kSwell: v.breath.Swell(e.index != 0); break;
    default: break;
    }
}

/** USB MIDI: notes into the player; CC 2, CC 11 and pressure (channel or poly, MPE's too) as breath; pitch bend
 *  (two semitones on channel 1, 48 on the others: MPE's member channels); program change 0..5: the sounds. */
void Midi(const uint8_t* m, int size)
{
    if (size < 2) return;
    Voice& v = *g_voice;
    const int type = m[0] >> 4, channel = m[0] & 0x0F;
    const uint32_t now = NowMs();
    switch (type)
    {
    case 0x9:
        if (size < 3) return;
        if (m[2] > 0) { v.player.Press(m[1]); return; }
        [[fallthrough]];
    case 0x8: v.player.Release(m[1]); return;
    case 0xA: if (size >= 3) v.breath.Controller(m[2] / 127.0f, now); return;
    case 0xD: v.breath.Controller(m[1] / 127.0f, now); return;
    case 0xB:
        if (size < 3) return;
        if (m[1] == 2 || m[1] == 11) v.breath.Controller(m[2] / 127.0f, now);
        else if (m[1] == 120 || m[1] == 123) v.player.AllOff();
        return;
    case 0xE:
    {
        if (size < 3) return;
        const int raw = (m[2] << 7 | m[1]) - 8192;
        v.player.Bend(raw / 8192.0f * (channel == 0 ? 2.0f : 48.0f));
        return;
    }
    case 0xC: if (m[1] < vane::kPresetCount) v.Preset(m[1], nullptr); return;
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

void WindTask(void*)
{
    const int64_t blockUs = static_cast<int64_t>(kBlock * 1e6 / kRate);
    float load = 0;
    Block block;
    for (;;)
    {
        const int64_t busy = esp_timer_get_time();
        Event e;
        while (xQueueReceive(g_events, &e, 0) == pdTRUE) Handle(e);
        uint8_t packet[4];
        for (int i = 0; i < 32 && USB::MidiRead(packet); ++i) Midi(packet + 1, BytesOfUsbMidi(packet[0]));
        g_voice->Tick(NowMs());
        g_sounding.store(g_voice->player.Sounding(), std::memory_order_relaxed);

        const int64_t start = esp_timer_get_time();
        windcore::Engine& engine = *g_engine;
        for (int i = 0; i < kBlock; ++i) block.x[i] = engine.tickHost();
        const int permille = static_cast<int>((esp_timer_get_time() - start) * 1000 / blockUs);
        load += (permille - load) * 0.02f;
        g_loadPermille.store(static_cast<int>(load), std::memory_order_relaxed);
        if (permille > g_peakLoadPermille.load(std::memory_order_relaxed)) g_peakLoadPermille.store(permille, std::memory_order_relaxed);
        // the whole block: events, MIDI, the breath and its tables, the engine
        const int busyPermille = static_cast<int>((esp_timer_get_time() - busy) * 1000 / blockUs);
        if (busyPermille > 1000) g_overruns.fetch_add(1, std::memory_order_relaxed);
        if (busyPermille > g_worstBusyPermille.load(std::memory_order_relaxed)) g_worstBusyPermille.store(busyPermille, std::memory_order_relaxed);

        xQueueSend(g_blocks, &block, portMAX_DELAY);
    }
}

void RoomTask(void*)
{
    i2s_chan_handle_t tx = Audio::GetTxChannel();
    const int64_t blockUs = static_cast<int64_t>(kBlock * 1e6 / kRate);
    static Block block;
    static float left[kBlock], right[kBlock];
    static int16_t pcm[kBlock * 2];
    float load = 0;
    for (;;)
    {
        xQueueReceive(g_blocks, &block, portMAX_DELAY);
        const int64_t start = esp_timer_get_time();
        for (int i = 0; i < kBlock; ++i) left[i] = right[i] = block.x[i] * kGain;
#ifndef VANE_NO_ROOM
        g_room->process(left, right, kBlock);
#endif
        g_limiter.Process(left, right, kBlock);
        float peak = 0;
        for (int i = 0; i < kBlock; ++i)
        {
            const float l = std::clamp(left[i], -1.0f, 1.0f), r = std::clamp(right[i], -1.0f, 1.0f);
            peak = std::max(peak, std::max(std::fabs(left[i]), std::fabs(right[i])));
            pcm[2 * i] = static_cast<int16_t>(std::lrintf(l * 32767.0f));
            pcm[2 * i + 1] = static_cast<int16_t>(std::lrintf(r * 32767.0f));
        }
        const int permille = static_cast<int>((esp_timer_get_time() - start) * 1000 / blockUs);
        load += (permille - load) * 0.02f;
        g_roomPermille.store(static_cast<int>(load), std::memory_order_relaxed);
        const int peakPermille = static_cast<int>(peak * 1000);
        if (peakPermille > g_peakPermille.load(std::memory_order_relaxed)) g_peakPermille.store(peakPermille, std::memory_order_relaxed);

        cardenza::UsbAudioExchange(pcm, sizeof(pcm) / (2 * sizeof(int16_t)));   // the computer records it, and plays along
        std::size_t written = 0;
        i2s_channel_write(tx, pcm, sizeof(pcm), &written, portMAX_DELAY);
    }
}

template <class T>
T* Make(uint32_t caps)
{
    void* memory = heap_caps_malloc(sizeof(T), caps);
    return memory != nullptr ? new (memory) T : nullptr;
}

}  // namespace

void Reserve()
{
    // The engine before anything else, in one piece of internal RAM (the HAL and Wi-Fi leave no 42 KB block): its
    // 32 KB delay buffer is read every step.
    g_engine = Make<windcore::Engine>(MALLOC_CAP_INTERNAL | MALLOC_CAP_8BIT);
}

bool Start(int preset, const float* positions, int level, char* report, int size)
{
    const unsigned before = static_cast<unsigned>(heap_caps_get_largest_free_block(MALLOC_CAP_INTERNAL));
    // The character's tables are read once a control tick: anywhere.
    g_character = Make<windcore::Character>(MALLOC_CAP_8BIT);
    g_room = Make<Room>(MALLOC_CAP_8BIT);
    if (g_engine == nullptr || g_character == nullptr || g_room == nullptr)
    {
        std::snprintf(report, size, "no sound: no memory (engine %u bytes, largest internal block %u)",
                      static_cast<unsigned>(sizeof(windcore::Engine)), before);
        return false;
    }
    // The room's eight lines (about 114 KB) in PSRAM: every allocation over 1 KB goes there while it prepares.
    heap_caps_malloc_extmem_enable(1024);
    g_room->prepare(kRate);
    g_limiter.Prepare(kRate);
    heap_caps_malloc_extmem_enable(CONFIG_SPIRAM_MALLOC_ALWAYSINTERNAL);

    g_engine->p = g_character->params;
    g_engine->shared = &g_character->tables;
    g_engine->prepare(kRate);

    static Voice voice;   // after the engine: the player keeps a reference to it
    g_voice = &voice;
    g_voice->breath.SetLevel(level);
    g_voice->Preset(preset, positions);

    g_events = xQueueCreate(64, sizeof(Event));
    g_blocks = xQueueCreate(2, sizeof(Block));
    if (i2s_channel_enable(Audio::GetTxChannel()) != ESP_OK)
    {
        std::snprintf(report, size, "no sound: the I2S channel did not start");
        return false;
    }
    xTaskCreatePinnedToCore(RoomTask, "vane-room", 4096, nullptr, 10, nullptr, 0);
    xTaskCreatePinnedToCore(WindTask, "vane-wind", 6144, nullptr, 10, nullptr, 1);
    std::snprintf(report, size, "sound: WindCore %u + %u bytes, room ready, internal RAM free %u",
                  static_cast<unsigned>(sizeof(windcore::Engine)), static_cast<unsigned>(sizeof(windcore::Character)),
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
