// SPDX-License-Identifier: Unlicense
// Cushion for the Cardenza: the suite's reverb (Vane's Cushion, components/cushion) as a USB sound card. What a
// computer or an iPad plays into the Cardenza goes through the room and comes back over USB audio, and out of the
// speaker; the keys play a few sounds to hear the room by, without a computer.
//
// The keys (keyboard/legends.h; HOME stays the system menu's):
//   1 .. 0                    the ten rooms (Cushion's presets)
//   q w e r t y u             MIX, SIZE, DECAY, LOW DECAY, WARMTH, AIR DECAY, EARLY: press one to pick it
//   a s d f g h j             DIFFUSION, PRE-DELAY, MOTION, WIDTH, TONE, ROOM, OUTPUT
//   - =                       move the picked knob (shift: in big steps); hold a knob and press 1 .. 0 to set it
//                             from its least to its most
//   del                       the picked knob back to the room's own value
//   z x c v b n m , . /       audition: plucked notes (a pentatonic scale from C3)
//   space                     a burst of noise (shift: a click)
//   ok                        bypass (the dry sound only), again to come back
//   esc                       silence: the audition stops, the room empties
// USB MIDI in: CC 20 .. 33 the knobs, program change 0 .. 9 the rooms, notes the plucks.
//
// Three tasks: this one (keys, lights, screen, at 100 Hz, on core 1 beside the tail), the block on core 0 and the
// tail on core 1 (audio.cpp).

#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstring>

#include <esp_app_desc.h>
#include <esp_heap_caps.h>
#include <esp_log.h>
#include <esp_timer.h>
#include <freertos/FreeRTOS.h>
#include <freertos/task.h>

#include "audio/audio.h"
#include "cardenzaHAL.h"
#include "display/display.h"
#include "display/presenter.h"
#include "keyboard/keyboard.h"
#include "keyboard/led_light.h"
#include "keyboard/legends.h"
#include "net/presence.h"
#include "storage/settings_file.h"
#include "storage/storage.h"
#include "usb/usb.h"

#include "Cushion.hpp"
#include "audio.h"
#include "font5x7.h"
#include "CardTask.hpp"

namespace {

namespace Display = CardenzaHAL::Display;
namespace Keyboard = CardenzaHAL::Keyboard;
namespace Storage = CardenzaHAL::Storage;
namespace USB = CardenzaHAL::USB;
namespace cc = cushion::cardenza;

constexpr char kTag[] = "cushion";
#ifndef CUSHION_REPORT_TICKS
#define CUSHION_REPORT_TICKS 6000   // the DSP report: once a minute
#endif

uint32_t NowMs() { return static_cast<uint32_t>(esp_timer_get_time() / 1000); }

// ---- The keys ----------------------------------------------------------------------------------------------------

struct State
{
    bool shift = false;
    int knob = 2;                            // the picked knob (DECAY to start)
    int holding = -1;                        // a knob key held down (-1: none)
    bool usedWhileHeld = false;              // a digit set the held knob
    bool held[Keyboard::KEY_COUNT + 1] = {};
    char toast[44] = {};
    uint32_t toastUntil = 0;
    uint32_t savedChanges = 0;               // sound::g_changes when last saved
    uint32_t changedAt = 0;
};

void Say(State& s, const char* text, uint32_t ms = 2000)
{
    std::snprintf(s.toast, sizeof s.toast, "%s", text);
    s.toastUntil = NowMs() + ms;
}

void Upper(char* text)
{
    for (char* c = text; *c; ++c) *c = static_cast<char>(*c >= 'a' && *c <= 'z' ? *c - 'a' + 'A' : *c);
}

/** The knobs as the sound has them (the screen's copy). */
cushion::Params Knobs()
{
    cushion::Params p;
    for (int i = 0; i < cc::kKnobCount; ++i) cc::Set(p, i, sound::g_knobs[i].load(std::memory_order_relaxed));
    return p;
}

void Save()
{
    if (!Storage::IsMounted()) return;
    Storage::SettingsFile& f = Storage::AppSettings();
    f.SetInt("preset", sound::g_preset.load(std::memory_order_relaxed));
    char key[16];
    for (int i = 0; i < cc::kKnobCount; ++i)
    {
        std::snprintf(key, sizeof key, "k%d", i);
        f.SetInt(key, static_cast<int>(std::lrintf(sound::g_knobs[i].load(std::memory_order_relaxed) * 1000)));
    }
}

/** The preset, and its knobs as last left (nullptr: none saved). */
const float* Load(int& preset)
{
    preset = 0;
    if (!Storage::IsMounted()) return nullptr;
    const Storage::SettingsFile& f = Storage::AppSettings();
    preset = f.GetInt("preset", 0, 0, cc::PresetCount() - 1);
    static float knobs[cc::kKnobCount];
    char key[16];
    for (int i = 0; i < cc::kKnobCount; ++i)
    {
        std::snprintf(key, sizeof key, "k%d", i);
        const int v = f.GetInt(key, -999999, -999999, 999999);
        if (v == -999999) return nullptr;
        knobs[i] = v / 1000.0f;
    }
    return knobs;
}

void KeyDown(State& s, int number)
{
    const auto at = Keyboard::KeyPosition(number);
    const int knob = cc::KnobAt(at.x, at.y);
    if (knob >= 0)
    {
        s.knob = knob;
        s.holding = knob;
        s.usedWhileHeld = false;
        return;
    }
    const int note = cc::AuditionNoteAt(at.x, at.y);
    if (note >= 0) { sound::Post(sound::kPluck, note, 0.8f); return; }
    switch (number)
    {
    case Keyboard::kKeyEsc: sound::Post(sound::kSilence); Say(s, "SILENCE"); return;
    case Keyboard::kKeyShift: s.shift = true; return;
    case Keyboard::kKeySpace: sound::Post(s.shift ? sound::kClick : sound::kBurst); return;
    case Keyboard::kKeyOk:
    {
        const bool on = !sound::g_bypass.load(std::memory_order_relaxed);
        sound::Post(sound::kBypass, on ? 1 : 0);
        Say(s, on ? "BYPASS: THE DRY SOUND" : "THE ROOM IS BACK");
        return;
    }
    case Keyboard::kKeyDel:
    {
        const int preset = sound::g_preset.load(std::memory_order_relaxed);
        sound::Post(sound::kSet, s.knob, cc::Get(cc::PresetParams(preset), s.knob));
        Say(s, "THE ROOM'S OWN VALUE");
        return;
    }
    default: break;
    }
    if (at.y != 0) return;
    if (at.x >= 1 && at.x <= 10)
    {
        if (s.holding >= 0)
        {
            const cc::Knob& k = cc::kKnobs[s.holding];
            sound::Post(sound::kSet, s.holding, k.lo + (k.hi - k.lo) * (at.x - 1) / 9.0f);
            s.usedWhileHeld = true;
        }
        else sound::Post(sound::kPreset, at.x - 1);
        return;
    }
    if (at.x == 11 || at.x == 12) sound::Post(sound::kStep, s.knob, (at.x == 11 ? -1.0f : 1.0f) * (s.shift ? 10.0f : 1.0f));
}

void KeyUp(State& s, int number)
{
    const auto at = Keyboard::KeyPosition(number);
    if (cc::KnobAt(at.x, at.y) == s.holding) s.holding = -1;
    if (number == Keyboard::kKeyShift) s.shift = false;
}

void Lights(const State& s, const cushion::Params& knobs)
{
    Keyboard::LedFrame leds{};
    auto set = [&](int x, int y, int perceived) { leds[y * Keyboard::LED_COLUMNS + x] = Keyboard::Light::PerceivedToLevel(perceived); };
    const int preset = sound::g_preset.load(std::memory_order_relaxed);
    for (int p = 0; p < cc::PresetCount(); ++p) set(1 + p, 0, p == preset ? 15 : 3);
    if (s.holding >= 0)   // the digits show where the held knob stands
    {
        const int digit = std::clamp(static_cast<int>(std::lrintf(cc::Position(knobs, s.holding) * 9)), 0, 9);
        for (int x = 1; x <= 10; ++x) set(x, 0, x - 1 == digit ? 15 : x - 1 < digit ? 6 : 2);
    }
    set(11, 0, 6);
    set(12, 0, 6);
    set(13, 0, 3);                                                                           // del
    for (int i = 0; i < cc::kKnobCount; ++i)
    {
        const cc::Cell c = cc::CellOf(i);
        set(c.x, c.y, i == s.knob ? 15 : 3 + static_cast<int>(cc::Position(knobs, i) * 6));
    }
    const uint32_t notes = sound::g_auditionNotes.load(std::memory_order_relaxed);
    for (int i = 0; i < 10; ++i) set(3 + i, 3, notes & (1u << i) ? 15 : 4);
    set(13, 3, 5);                                                                           // space
    set(13, 2, sound::g_bypass.load(std::memory_order_relaxed) ? 15 : 3);                     // ok
    set(0, 0, 3);                                                                            // esc
    Keyboard::setLEDFrame(leds);
}

// ---- The screen --------------------------------------------------------------------------------------------------

constexpr uint16_t Rgb(int r, int g, int b) { return static_cast<uint16_t>(((r & 0xF8) << 8) | ((g & 0xFC) << 3) | (b >> 3)); }

constexpr uint16_t kBackground = Rgb(24, 20, 18);
constexpr uint16_t kInk = Rgb(240, 234, 224);
constexpr uint16_t kDim = Rgb(140, 128, 116);
constexpr uint16_t kFaint = Rgb(56, 48, 42);
constexpr uint16_t kAccent = Rgb(226, 160, 104);   // warm wood
constexpr uint16_t kFabric = Rgb(150, 170, 210);   // the air, the highs
constexpr uint16_t kWarn = Rgb(255, 110, 100);

uint16_t* g_frame = nullptr;   // WIDTH x HEIGHT, in PSRAM (the internal RAM is the room's)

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

int TextWidth(const char* s, int scale = 1) { return static_cast<int>(std::strlen(s)) * font5x7::kAdvance * scale - scale; }

void Line(int x0, int y0, int x1, int y1, uint16_t c)
{
    const int steps = std::max(std::abs(x1 - x0), std::abs(y1 - y0));
    for (int i = 0; i <= steps; ++i)
    {
        const float t = steps == 0 ? 0.0f : static_cast<float>(i) / steps;
        Fill(static_cast<int>(std::lround(x0 + (x1 - x0) * t)), static_cast<int>(std::lround(y0 + (y1 - y0) * t)), 1, 2, c);
    }
}

/** The four decay times the knobs ask for (lows, mids, highs, air), on a log scale of frequency: the room's shape. */
void DrawDecay(const cushion::Params& p, int x, int y, int w, int h)
{
    const cushion::DecayTimes t = cushion::decayTimesOf(p);
    const float times[4] = {t.low, t.mid, t.high, t.air};
    const char* names[4] = {"LO", "MID", "HI", "AIR"};
    const float top = std::max(2.0f, std::ceil(std::max({t.low, t.mid, t.high, t.air})));
    Outline(x, y, w, h, kFaint);
    for (float s = 1; s < top; s += 1) Fill(x + 1, y + h - 1 - static_cast<int>((h - 2) * s / top), w - 2, 1, kFaint);
    int px[4], py[4];
    for (int i = 0; i < 4; ++i)
    {
        px[i] = x + 10 + i * (w - 20) / 3;
        py[i] = y + h - 2 - static_cast<int>((h - 4) * std::clamp(times[i] / top, 0.0f, 1.0f));
    }
    for (int i = 0; i < 3; ++i) Line(px[i], py[i], px[i + 1], py[i + 1], i == 0 ? kAccent : kFabric);
    for (int i = 0; i < 4; ++i)
    {
        Fill(px[i] - 2, py[i] - 2, 5, 5, i < 2 ? kAccent : kFabric);
        Text(px[i] - TextWidth(names[i]) / 2, y + h + 3, names[i], kDim);
    }
    char buffer[16];
    std::snprintf(buffer, sizeof buffer, "%.0f S", top);
    // the top line's time, in the right-hand corner the air's point is away from
    const bool airLow = py[3] > y + h / 2;
    Text(x + w - 3 - TextWidth(buffer), airLow ? y + 3 : y + h - 10, buffer, kDim);
}

void Meter(int x, int y, int w, const char* name, int permille, bool live)
{
    Text(x, y, name, live ? kDim : kFaint);
    const int bx = x + 22, bw = w - 22;
    Outline(bx, y, bw, 7, kFaint);
    const int fill = (bw - 2) * std::clamp(permille, 0, 1000) / 1000;
    Fill(bx + 1, y + 1, fill, 5, permille >= 950 ? kWarn : kAccent);
}

constexpr int kCellW = 32, kCellH = 18, kCellsX = (Display::WIDTH - 7 * kCellW) / 2, kCellsY = 78;

void DrawKnobs(const State& s, const cushion::Params& p)
{
    for (int i = 0; i < cc::kKnobCount; ++i)
    {
        const int col = i < 7 ? i : i - 7, row = i < 7 ? 0 : 1;
        const int left = kCellsX + col * kCellW, top = kCellsY + row * kCellH;
        const bool on = i == s.knob;
        Outline(left + 1, top + 1, kCellW - 2, kCellH - 2, on ? kAccent : kFaint);
        Text(left + (kCellW - TextWidth(cc::kKnobs[i].tag)) / 2, top + 3, cc::kKnobs[i].tag, on ? kAccent : kDim);
        const int bar = kCellW - 8;
        Fill(left + 4, top + 12, bar, 2, kFaint);
        Fill(left + 4, top + 12, static_cast<int>(std::lrintf(cc::Position(p, i) * bar)), 2, on ? kAccent : kFabric);
    }
}

void Draw(const State& s, bool usb, uint32_t now)
{
    Fill(0, 0, Display::WIDTH, Display::HEIGHT, kBackground);
    char buffer[64];
    const int preset = sound::g_preset.load(std::memory_order_relaxed);
    const cushion::Params p = Knobs();
    const bool bypass = sound::g_bypass.load(std::memory_order_relaxed);

    // The title line: the name, the room, USB.
    Text(6, 4, "CUSHION", kAccent);
    std::snprintf(buffer, sizeof buffer, "%d %s", preset + 1 == 10 ? 0 : preset + 1, cc::PresetName(preset));
    Upper(buffer);
    Text(56, 4, buffer, bypass ? kDim : kInk);
    Text(Display::WIDTH - 6 - TextWidth("USB"), 4, "USB", usb ? kAccent : kFaint);

    // The picked knob, big.
    const cc::Knob& k = cc::kKnobs[s.knob];
    Text(6, 18, k.name, kDim);
    cc::Format(p, s.knob, buffer, sizeof buffer);
    Text(6, 29, buffer, kInk, 2);
    if (bypass) Text(6, 47, "BYPASS", kWarn);
    else
    {
        std::snprintf(buffer, sizeof buffer, "DECAY %.2f S", p.decay);
        Text(6, 47, s.knob == 2 ? "" : buffer, kDim);
    }

    // The meters: what comes in (the computer and the audition), what goes out.
    const bool playing = sound::g_hostPlaying.load(std::memory_order_relaxed);
    Meter(6, 58, 108, "IN", sound::g_inPermille.load(std::memory_order_relaxed), playing);
    Meter(6, 68, 108, "OUT", sound::g_outPermille.load(std::memory_order_relaxed), true);

    // The room's shape.
    DrawDecay(p, 124, 16, 110, 44);

    DrawKnobs(s, p);

    // The bottom line: what just happened; else the picked knob's meaning; else the keys.
    const int y = Display::HEIGHT - 10;
    if (static_cast<int32_t>(s.toastUntil - now) > 0) Text(6, y, s.toast, kAccent);
    else Text(6, y, k.what, kDim);
    const int dsp = std::max(sound::g_blockPermille.load(std::memory_order_relaxed), sound::g_tailPermille.load(std::memory_order_relaxed));
    std::snprintf(buffer, sizeof buffer, "%d%%", dsp / 10);
    Text(Display::WIDTH - 6 - TextWidth(buffer), y, buffer, dsp > 900 ? kWarn : kFaint);
}

struct Ui
{
    CardenzaHAL::InitReport report;
    char started[128];
};

void UiTask(void* arg)
{
    Ui& ui = *static_cast<Ui*>(arg);
    static State state;
    state.savedChanges = sound::g_changes.load();
    if (ui.report.keyboard) Keyboard::enableLED(true);
    Display::FramePacer pacer;
    for (;;)
    {
        const uint32_t now = NowMs();
        const cushion::Params knobs = Knobs();
        if (ui.report.keyboard)
        {
            Keyboard::updateKeyList();
            bool down[Keyboard::KEY_COUNT + 1] = {};
            for (const auto& key : Keyboard::keyList()) down[Keyboard::KeyNumber(key)] = true;
            for (int n = 1; n <= static_cast<int>(Keyboard::KEY_COUNT); ++n)
            {
                if (down[n] && !state.held[n]) { state.held[n] = true; KeyDown(state, n); }
                else if (!down[n] && state.held[n]) { state.held[n] = false; KeyUp(state, n); }
            }
            Lights(state, knobs);
        }

        // Save a second after the knobs stop changing (the card's writes are not for every step of a key).
        const uint32_t changes = sound::g_changes.load(std::memory_order_acquire);
        if (changes != state.savedChanges)
        {
            if (state.changedAt == 0) state.changedAt = now;
            if (now - state.changedAt > 1000)
            {
                Save();
                state.savedChanges = changes;
                state.changedAt = 0;
            }
        }

        if (ui.report.display && g_frame != nullptr && pacer.DrawTick())
        {
            Draw(state, USB::Mounted(), now);
            Display::PresentChanged(g_frame);
        }
        if (pacer.Tick() == 400) ESP_LOGI(kTag, "%s", ui.started);   // again once USB's console listens
        if (pacer.Tick() % CUSHION_REPORT_TICKS == CUSHION_REPORT_TICKS - 1)
        {
            static uint32_t emptyBefore = CardenzaHAL::Audio::GetTxCounters().empty;
            const uint32_t empty = CardenzaHAL::Audio::GetTxCounters().empty;
            const auto usbStats = USB::AudioStats();
            ESP_LOGI(kTag, "speaker: %u buffers ran dry; usb: %u packets in, %u out, %u restarts",
                     static_cast<unsigned>(empty - emptyBefore), static_cast<unsigned>(usbStats.packetsFromHost),
                     static_cast<unsigned>(usbStats.packetsToHost), static_cast<unsigned>(usbStats.playbackRestarts));
            emptyBefore = empty;
            ESP_LOGI(kTag, "dsp: block (core 0) %d.%d%%, tail (core 1) %d.%d%%, worst %d.%d%%, over: %d block, %d tail, worst begin %d us; out peak %d.%03d, limiter %d.%03d",
                     sound::g_blockPermille.load() / 10, sound::g_blockPermille.load() % 10, sound::g_tailPermille.load() / 10,
                     sound::g_tailPermille.load() % 10, sound::g_worstPermille.load() / 10, sound::g_worstPermille.load() % 10,
                     sound::g_overruns.load(), sound::g_tailOverruns.load(), sound::g_worstBeginUs.load(), sound::g_outPermille.load() / 1000, sound::g_outPermille.load() % 1000,
                     sound::g_limitPermille.load() / 1000, sound::g_limitPermille.load() % 1000);
            sound::g_worstPermille.store(0);
            sound::g_overruns.store(0);
            sound::g_tailOverruns.store(0);
            sound::g_worstBeginUs.store(0);
        }
        cardenza::KeepCardTaskAwake();   // around CardenzaHAL's card task freeze (firmware/shared/CardTask.hpp)
        pacer.Wait();
    }
}

}  // namespace

extern "C" void app_main()
{
    sound::Reserve();
    CardenzaHAL::Init();
    static Ui ui;
    ui.report = CardenzaHAL::LastInitReport();
    if (!ui.report.overall)
        ESP_LOGE(kTag, "HAL init incomplete: system=%d keyboard=%d audio=%d display=%d", ui.report.system, ui.report.keyboard,
                 ui.report.audio, ui.report.display);
    if (!ui.report.system) return;
    USB::Config usb;
    usb.product = "Cushion";
    usb.keyboard = false;
    usb.consumer = false;   // audio (both ways) and MIDI stay on, as the HAL has them
    if (!USB::Init(usb)) ESP_LOGW(kTag, "USB not started (no USB audio, no MIDI)");

    // Sound runs all the time: the community's presence keeps Wi-Fi down (its radio's calibration would take core 0
    // from the block for a while) and gives its task's stack back.
    CardenzaHAL::Presence::SetActivity(CardenzaHAL::Presence::Activity::RealTime);

    g_frame = static_cast<uint16_t*>(heap_caps_aligned_alloc(4, Display::WIDTH * Display::HEIGHT * sizeof(uint16_t),
                                                             MALLOC_CAP_SPIRAM | MALLOC_CAP_8BIT));
    const esp_app_desc_t* app = esp_app_get_description();
    int preset = 0;
    const float* knobs = Load(preset);
    if (!ui.report.audio) std::snprintf(ui.started, sizeof ui.started, "no sound: the HAL has no audio");
    else if (!sound::Start(preset, knobs, ui.started, sizeof ui.started)) ESP_LOGE(kTag, "%s", ui.started);
    ESP_LOGI(kTag, "%s %s ready: %s", app->project_name, app->version, cc::PresetName(preset));

    // The screen and the keys on core 1, beside the tail (core 0 has the block): below the tail's priority.
    xTaskCreatePinnedToCore(UiTask, "cushion-ui", 8192, &ui, 3, nullptr, 1);
}
