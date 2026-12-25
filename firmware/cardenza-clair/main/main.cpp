// SPDX-License-Identifier: CC0-1.0
// Clair for the Cardenza: the suite's CC0 FM electric piano (packages/clair/cpp/Clair.hpp), played on the keys as an
// isomorphic grid and from USB MIDI (MPE included), out of the speaker.
//
// The keys (keyboard/legends.h; HOME stays the system menu's):
//   rows 2-4 from the second column           the grid: a semitone to the right, a fourth up a row; z is C3
//     (q..\, shift a..ok, opt alt z..space)
//   1-6                                       the six patches (USB MIDI program change 0-5 too)
//   7 8 9 0                                   velocity: soft, medium, firm, full
//   - =                                       octave down, up
//   tab (held)                                sustain
//   esc                                       all notes off
// At most four keys sound at once (the matrix reads four held keys); USB MIDI has the synth's every voice.
//
// Two tasks: this one (keys, lights, screen, at 100 Hz) and the audio task on core 1, which owns the synth: every
// event reaches it through a queue, and it reads USB MIDI itself, between blocks.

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
#include "UsbAudio.hpp"
#include "CardTask.hpp"

namespace {

namespace Audio = CardenzaHAL::Audio;
namespace Display = CardenzaHAL::Display;
namespace Keyboard = CardenzaHAL::Keyboard;
namespace Storage = CardenzaHAL::Storage;
namespace USB = CardenzaHAL::USB;

constexpr char kTag[] = "clair";

// ---- The audio side ---------------------------------------------------------------------------------------------

constexpr double kRate = 44100;
constexpr int kPolyphony = 10;      // voices the synth renders at most (more notes steal the quietest)
constexpr int kBlock = 128;         // frames a block: 2.9 ms
constexpr uint8_t kPanic = 0xFF;    // our own message: everything silent at once

struct Event
{
    uint8_t data[3];
    uint8_t size;
};

QueueHandle_t g_events = nullptr;
// The synth, made in app_main (a function's static there): its constructor computes in floating point, which a
// global's constructor would do before app_main, where the ESP32-S3's FPU is not ready (a coprocessor exception).
clair::Synth* g_synth = nullptr;
static_assert(kBlock == clair::Synth::kBlock, "blocks of the synth's own size");

// The voices are rendered on both cores: the audio task (core 1) takes the even ones and mixes, this worker
// (core 0) the odd ones, block by block.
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

// What the screen shows of the audio task, written there, read here.
std::atomic<int> g_patch{0};
std::atomic<int> g_voices{0};
std::atomic<int> g_loadPermille{0};      // the render's share of a block's time, smoothed
std::atomic<int> g_peakLoadPermille{0};  // the worst block since the screen last asked
std::atomic<uint8_t> g_sounding[128];    // notes held, from the keys and from USB MIDI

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
    default: return 0;  // SysEx and the rest: not for the synth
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
    if (op == 0xC)  // program change: one of the six sounds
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
        for (int i = 0; i < 32 && USB::MidiRead(packet); ++i) Handle(packet + 1, BytesOfUsbMidi(packet[0]));

        const int64_t start = esp_timer_get_time();
        RenderBlock(left, right);
        for (int i = 0; i < kBlock; ++i)
        {
            // Clair's output is already soft-clipped to (-1, 1).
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

// ---- The keys ---------------------------------------------------------------------------------------------------

constexpr int kGridLeft = 1, kGridColumns = 13, kGridTop = 1, kGridRows = 3;
constexpr int kAnchorX = 3, kAnchorNote = 48;  // z (x = 3 on the bottom row: ctrl opt alt z ...) is C3
constexpr int kVelocities[4] = {48, 76, 100, 127};
constexpr int kOctaveLimit = 3;

int GridNote(int x, int y, int octave) { return kAnchorNote + 12 * octave + (x - kAnchorX) + 5 * (kGridTop + kGridRows - 1 - y); }
bool OnGrid(int x, int y) { return x >= kGridLeft && x < kGridLeft + kGridColumns && y >= kGridTop && y < kGridTop + kGridRows; }

struct State
{
    int patch = 0;
    int octave = 0;
    int velocity = 2;        // index into kVelocities
    bool sustain = false;
    int8_t sent[Keyboard::KEY_COUNT + 1];  // the note each grid key sent (-1: none), by key number
    bool held[Keyboard::KEY_COUNT + 1] = {};
    State() { std::fill(std::begin(sent), std::end(sent), static_cast<int8_t>(-1)); }
};

void Save(const State& s)
{
    if (!Storage::IsMounted()) return;
    Storage::SettingsFile& settings = Storage::AppSettings();
    settings.SetInt("patch", s.patch);
    settings.SetInt("octave", s.octave);
    settings.SetInt("velocity", s.velocity);
}

void Load(State& s)
{
    if (!Storage::IsMounted()) return;
    const Storage::SettingsFile& settings = Storage::AppSettings();
    s.patch = settings.GetInt("patch", 0, 0, clair::kSoundCount - 1);
    s.octave = settings.GetInt("octave", 0, -kOctaveLimit, kOctaveLimit);
    s.velocity = settings.GetInt("velocity", 2, 0, 3);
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
    if (at.x >= 1 && at.x <= clair::kSoundCount)
    {
        s.patch = at.x - 1;
        Send(0xC0, static_cast<uint8_t>(s.patch));
        Save(s);
    }
    else if (at.x >= 7 && at.x <= 10) { s.velocity = at.x - 7; Save(s); }
    else if (at.x == 11 && s.octave > -kOctaveLimit) { --s.octave; Save(s); }
    else if (at.x == 12 && s.octave < kOctaveLimit) { ++s.octave; Save(s); }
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
    for (int p = 0; p < clair::kSoundCount; ++p) set(1 + p, 0, p == s.patch ? 15 : 4);
    for (int v = 0; v < 4; ++v) set(7 + v, 0, v == s.velocity ? 12 : 3);
    set(11, 0, s.octave > -kOctaveLimit ? 5 : 1);
    set(12, 0, s.octave < kOctaveLimit ? 5 : 1);
    set(0, 0, 3);  // esc
    set(0, 1, s.sustain ? 15 : 3);  // tab
    Keyboard::setLEDFrame(leds);
}

// ---- The screen -------------------------------------------------------------------------------------------------

constexpr uint16_t Rgb(int r, int g, int b) { return static_cast<uint16_t>(((r & 0xF8) << 8) | ((g & 0xFC) << 3) | (b >> 3)); }

constexpr uint16_t kBackground = Rgb(12, 16, 26);
constexpr uint16_t kInk = Rgb(232, 236, 240);
constexpr uint16_t kDim = Rgb(110, 122, 140);
constexpr uint16_t kFaint = Rgb(40, 48, 64);
constexpr uint16_t kAccent = Rgb(120, 214, 232);   // clear water
constexpr uint16_t kWarm = Rgb(255, 196, 92);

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

/** Text at a whole-pixel scale; returns its width. */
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

const char* NoteName(int note)
{
    static const char* const names[12] = {"C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"};
    return names[((note % 12) + 12) % 12];
}

void Draw(const State& s, bool usb)
{
    Fill(0, 0, Display::WIDTH, Display::HEIGHT, kBackground);

    // The title line: the name, the patch's number, USB MIDI.
    Text(6, 5, "CLAIR", kAccent);
    char buffer[48];
    const int shown = g_patch.load(std::memory_order_relaxed);
    std::snprintf(buffer, sizeof(buffer), "%d/6", shown + 1);
    Text(42, 5, buffer, kDim);
    Text(Display::WIDTH - 6 - TextWidth("USB MIDI"), 5, "USB MIDI", usb ? kAccent : kFaint);

    // The patch, large.
    Text(6, 18, clair::soundName(shown), kInk, 2);

    // The six patches as a strip.
    for (int p = 0; p < clair::kSoundCount; ++p)
    {
        const int x = 6 + p * 16, y = 38;
        if (p == shown) Fill(x, y, 13, 11, kAccent);
        else Outline(x, y, 13, 11, kFaint);
        std::snprintf(buffer, sizeof(buffer), "%d", p + 1);
        Text(x + 4, y + 2, buffer, p == shown ? kBackground : kDim);
    }

    // Octave, velocity, voices, DSP.
    std::snprintf(buffer, sizeof(buffer), "Oct %+d", s.octave);
    Text(108, 40, buffer, kInk);
    std::snprintf(buffer, sizeof(buffer), "Vel %d", kVelocities[s.velocity]);
    Text(162, 40, buffer, kInk);
    const int load = g_loadPermille.load(std::memory_order_relaxed);
    std::snprintf(buffer, sizeof(buffer), "Voices %d/%d", g_voices.load(std::memory_order_relaxed), kPolyphony);
    Text(6, 55, buffer, kDim);
    std::snprintf(buffer, sizeof(buffer), "DSP %d%%", (load + 5) / 10);
    Text(108, 55, buffer, load > 850 ? kWarm : kDim);
    if (s.sustain) Text(Display::WIDTH - 6 - TextWidth("SUSTAIN"), 55, "SUSTAIN", kWarm);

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
    // USB: MIDI (and the system channel) and audio (firmware/shared/UsbAudio.hpp); no keyboard classes.
    USB::Config usb;
    usb.product = "Clair";
    usb.audio = true;           // the computer records the Cardenza, and can play through its speaker
    usb.keyboard = false;
    usb.consumer = false;
    if (!USB::Init(usb)) ESP_LOGW(kTag, "USB not started (no USB MIDI or audio)");

    const esp_app_desc_t* app = esp_app_get_description();

    State state;
    Load(state);

    g_events = xQueueCreate(64, sizeof(Event));
    static clair::Synth synth;
    g_synth = &synth;
    g_synth->setSampleRate(kRate, kPolyphony);
    g_synth->setPatch(clair::bank(state.patch));
    g_patch.store(state.patch);

    bool audio = report.audio;
    if (audio) audio = i2s_channel_enable(Audio::GetTxChannel()) == ESP_OK;
    if (audio)
    {
        // The worker first: the audio task hands it a block as soon as it starts.
        xTaskCreatePinnedToCore(VoiceTask, "clair-voices", 4096, nullptr, 10, &g_voiceTask, 0);
        xTaskCreatePinnedToCore(AudioTask, "clair-audio", 6144, nullptr, 10, &g_audioTask, 1);
    }
    else ESP_LOGE(kTag, "no audio output: the keys and the screen go on without sound");

    ESP_LOGI(kTag, "%s %s ready: %s, %d voices", app->project_name, app->version, clair::soundName(state.patch), kPolyphony);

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

        if (report.display && pacer.DrawTick())
        {
            Draw(state, USB::Mounted());
            Display::PresentChanged(g_frame);
        }
        // Once a minute: what the synth costs (for 203cli log).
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
