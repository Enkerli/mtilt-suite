// SPDX-License-Identifier: Unlicense
// Vane for the Cardenza: the suite's WindCore wind model (Vane's own, components/windcore), one wind player on the
// keys' isomorphic grid or from USB MIDI with a breath controller, in Vane's room, out of the speaker.
//
// The keys (keyboard/legends.h; HOME stays the system menu's):
//   rows 2-4 from the second column     the grid: a semitone to the right, a fourth up a row; z is C3. One note at a
//     (q..\, shift a..ok, opt alt z..space)  time: press a second key to slur to it, let it go to slur back
//   1-6                                 the sounds: WindCore, Attack, Chiffy, Talking Horn, Sine to Brass, Dry
//   7 8 9 0                             breath: soft, medium, firm, full
//   - =                                 octave down, up
//   tab (held)                          swell to full breath
//   esc                                 all notes off (and out of editing)
//   ctrl                                edit WindCore's 27 controls: the grid keys pick one (the screen shows which),
//                                       - = move it (shift: in big steps), 1..9 0 set it from 0 to 1, del: the sound's
//                                       own value; ctrl again to play
// USB MIDI in: notes, CC 2 / CC 11 / pressure as breath (it takes over from the keys while it talks), pitch bend,
// program change 0-5.
//
// Three tasks: this one (keys, lights, screen, at 100 Hz), WindCore on core 1 and the room on core 0 (audio.cpp).

#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstring>

#include <esp_app_desc.h>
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
#include "storage/settings_file.h"
#include "storage/storage.h"
#include "usb/usb.h"

#include "Vane.hpp"
#include "WindCoreData.h"
#include "audio.h"
#include "font5x7.h"
#include "CardTask.hpp"

namespace {

namespace Display = CardenzaHAL::Display;
namespace Keyboard = CardenzaHAL::Keyboard;
namespace Storage = CardenzaHAL::Storage;
namespace USB = CardenzaHAL::USB;

constexpr char kTag[] = "vane";
#ifndef VANE_REPORT_TICKS
#define VANE_REPORT_TICKS 6000   // the DSP report: once a minute
#endif

uint32_t NowMs() { return static_cast<uint32_t>(esp_timer_get_time() / 1000); }

// ---- The keys ----------------------------------------------------------------------------------------------------

constexpr int kGridLeft = 1, kGridColumns = 13, kGridTop = 1, kGridRows = 3;
constexpr int kAnchorX = 3, kAnchorNote = 48;  // z (x = 3 on the bottom row: ctrl opt alt z ...) is C3
constexpr int kOctaveLimit = 2;

int GridNote(int x, int y, int octave) { return kAnchorNote + 12 * octave + (x - kAnchorX) + 5 * (kGridTop + kGridRows - 1 - y); }
bool OnGrid(int x, int y) { return x >= kGridLeft && x < kGridLeft + kGridColumns && y >= kGridTop && y < kGridTop + kGridRows; }

struct State
{
    int octave = 0;
    int level = 2;
    bool shift = false;
    bool editing = false;
    int control = 0;                        // the control being edited
    bool held[Keyboard::KEY_COUNT + 1] = {};
    int8_t sent[Keyboard::KEY_COUNT + 1];   // the note each grid key sent (-1: none), by key number
    char toast[44] = {};
    uint32_t toastUntil = 0;
    uint32_t savedChanges = 0;              // sound::g_changes when last saved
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

float Position(int control) { return sound::g_positions[control].load(std::memory_order_relaxed); }

void Save(const State& s)
{
    if (!Storage::IsMounted()) return;
    Storage::SettingsFile& f = Storage::AppSettings();
    f.SetInt("preset", sound::g_preset.load(std::memory_order_relaxed));
    f.SetInt("octave", s.octave);
    f.SetInt("level", s.level);
    char key[16];
    for (int i = 0; i < vane::kControls; ++i)
    {
        std::snprintf(key, sizeof key, "c%d", i);
        f.SetInt(key, static_cast<int>(std::lrintf(Position(i) * 1000)));
    }
}

/** The preset, and its controls as last left (nullptr: none saved). */
const float* Load(State& s, int& preset)
{
    preset = 0;
    if (!Storage::IsMounted()) return nullptr;
    const Storage::SettingsFile& f = Storage::AppSettings();
    preset = f.GetInt("preset", 0, 0, vane::kPresetCount - 1);
    s.octave = f.GetInt("octave", 0, -kOctaveLimit, kOctaveLimit);
    s.level = f.GetInt("level", 2, 0, 3);
    static float positions[vane::kControls];
    char key[16];
    for (int i = 0; i < vane::kControls; ++i)
    {
        std::snprintf(key, sizeof key, "c%d", i);
        const int v = f.GetInt(key, -1, -1, 1000);
        if (v < 0) return nullptr;
        positions[i] = v / 1000.0f;
    }
    return positions;
}

void SetControl(State& s, float value)
{
    sound::Post(sound::kSet, s.control, std::clamp(value, 0.0f, 1.0f));
}

void KeyDown(State& s, int number)
{
    const auto at = Keyboard::KeyPosition(number);
    if (OnGrid(at.x, at.y))
    {
        if (s.editing)
        {
            const int control = vane::ControlAt(at.x, at.y);
            if (control >= 0) s.control = control;
            return;
        }
        const int note = GridNote(at.x, at.y, s.octave);
        if (note < 0 || note > 127) return;
        s.sent[number] = static_cast<int8_t>(note);
        sound::Post(sound::kNoteOn, note);
        return;
    }
    switch (number)
    {
    case Keyboard::kKeyEsc: s.editing = false; sound::Post(sound::kAllOff); return;
    case Keyboard::kKeyShift: s.shift = true; return;
    case Keyboard::kKeyTab: sound::Post(sound::kSwell, 1); return;
    case Keyboard::kKeyCtrl:
        s.editing = !s.editing;
        Say(s, s.editing ? "EDITING: THE GRID PICKS A CONTROL" : "PLAYING");
        return;
    case Keyboard::kKeyDel:
        if (!s.editing) return;
        {
            float preset[vane::kControls];
            vane::PresetPositions(sound::g_preset.load(), preset);
            SetControl(s, preset[s.control]);
        }
        return;
    default: break;
    }
    if (at.y != 0) return;
    if (s.editing)
    {
        if (at.x >= 1 && at.x <= 10) SetControl(s, (at.x - 1) / 9.0f);   // 1 .. 9 0: from 0 to 1
        else if (at.x == 11 || at.x == 12)
            SetControl(s, Position(s.control) + (at.x == 11 ? -1 : 1) * (s.shift ? 0.1f : 0.02f));
        return;
    }
    if (at.x >= 1 && at.x <= vane::kPresetCount) sound::Post(sound::kPreset, at.x - 1);
    else if (at.x >= 7 && at.x <= 10)
    {
        s.level = at.x - 7;
        sound::Post(sound::kLevel, s.level);
        Save(s);
    }
    else if (at.x == 11 && s.octave > -kOctaveLimit) { --s.octave; Save(s); }
    else if (at.x == 12 && s.octave < kOctaveLimit) { ++s.octave; Save(s); }
}

void KeyUp(State& s, int number)
{
    if (s.sent[number] >= 0)
    {
        sound::Post(sound::kNoteOff, s.sent[number]);
        s.sent[number] = -1;
    }
    if (number == Keyboard::kKeyShift) s.shift = false;
    if (number == Keyboard::kKeyTab) sound::Post(sound::kSwell, 0);
}

void Lights(const State& s)
{
    Keyboard::LedFrame leds{};
    auto set = [&](int x, int y, int perceived) { leds[y * Keyboard::LED_COLUMNS + x] = Keyboard::Light::PerceivedToLevel(perceived); };
    const int sounding = sound::g_sounding.load(std::memory_order_relaxed);
    for (int y = kGridTop; y < kGridTop + kGridRows; ++y)
        for (int x = kGridLeft; x < kGridLeft + kGridColumns; ++x)
        {
            if (s.editing)
            {
                const int control = vane::ControlAt(x, y);
                set(x, y, control < 0 ? 0 : control == s.control ? 15 : 3 + static_cast<int>(Position(control) * 6));
                continue;
            }
            const int note = GridNote(x, y, s.octave);
            set(x, y, note == sounding ? 15 : note % 12 == 0 ? 7 : 2);
        }
    const int preset = sound::g_preset.load(std::memory_order_relaxed);
    if (s.editing)
    {
        const int digit = std::clamp(static_cast<int>(std::lrintf(Position(s.control) * 9)), 0, 9);
        for (int x = 1; x <= 10; ++x) set(x, 0, x - 1 == digit ? 15 : x - 1 < digit ? 6 : 2);
        set(11, 0, 6);
        set(12, 0, 6);
        set(13, 0, 4);   // del
    }
    else
    {
        for (int p = 0; p < vane::kPresetCount; ++p) set(1 + p, 0, p == preset ? 15 : 4);
        for (int v = 0; v < 4; ++v) set(7 + v, 0, v == s.level ? 12 : 3);
        set(11, 0, s.octave > -kOctaveLimit ? 5 : 1);
        set(12, 0, s.octave < kOctaveLimit ? 5 : 1);
    }
    set(0, 0, 3);                                                                              // esc
    set(0, 1, 3 + sound::g_breathPermille.load(std::memory_order_relaxed) * 12 / 1000);         // tab: the breath
    set(0, 3, s.editing ? 15 : 4);                                                             // ctrl
    Keyboard::setLEDFrame(leds);
}

// ---- The screen --------------------------------------------------------------------------------------------------

constexpr uint16_t Rgb(int r, int g, int b) { return static_cast<uint16_t>(((r & 0xF8) << 8) | ((g & 0xFC) << 3) | (b >> 3)); }

constexpr uint16_t kBackground = Rgb(16, 20, 22);
constexpr uint16_t kInk = Rgb(236, 238, 232);
constexpr uint16_t kDim = Rgb(124, 136, 132);
constexpr uint16_t kFaint = Rgb(42, 52, 52);
constexpr uint16_t kAccent = Rgb(232, 176, 92);    // brass
constexpr uint16_t kCool = Rgb(126, 210, 190);     // air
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

constexpr int kCellW = 18, kCellH = 19, kGridX = (Display::WIDTH - kGridColumns * kCellW) / 2, kGridY = 58;

void DrawNotes(const State& s, int sounding)
{
    char name[16];
    for (int y = kGridTop; y < kGridTop + kGridRows; ++y)
        for (int x = kGridLeft; x < kGridLeft + kGridColumns; ++x)
        {
            const int note = GridNote(x, y, s.octave);
            const int left = kGridX + (x - kGridLeft) * kCellW, top = kGridY + (y - kGridTop) * kCellH;
            const bool on = note == sounding;
            if (on) Fill(left + 1, top + 1, kCellW - 2, kCellH - 2, kAccent);
            else Outline(left + 1, top + 1, kCellW - 2, kCellH - 2, note % 12 == 0 ? kDim : kFaint);
            vane::NoteName(note, name, sizeof name);
            if (note % 12 != 0) name[vane::IsAccidental(note) ? 2 : 1] = '\0';   // the octave on the Cs only
            Text(left + (kCellW - TextWidth(name)) / 2, top + 6, name, on ? kBackground : note % 12 == 0 ? kInk : kDim);
        }
}

void DrawControls(const State& s)
{
    for (int i = 0; i < vane::kControls; ++i)
    {
        const vane::Cell cell = vane::CellOf(i);
        const int left = kGridX + (cell.x - kGridLeft) * kCellW, top = kGridY + (cell.y - kGridTop) * kCellH;
        const bool on = i == s.control;
        Outline(left + 1, top + 1, kCellW - 2, kCellH - 2, on ? kAccent : kFaint);
        Text(left + (kCellW - TextWidth(vane::kShort[i])) / 2, top + 3, vane::kShort[i], on ? kAccent : kDim);
        const int w = static_cast<int>(std::lrintf(Position(i) * (kCellW - 6)));
        Fill(left + 3, top + kCellH - 6, kCellW - 6, 2, kFaint);
        Fill(left + 3, top + kCellH - 6, w, 2, on ? kAccent : kCool);
    }
}

void Draw(const State& s, bool usb, uint32_t now)
{
    Fill(0, 0, Display::WIDTH, Display::HEIGHT, kBackground);
    char buffer[64];
    const int preset = sound::g_preset.load(std::memory_order_relaxed);
    const int sounding = sound::g_sounding.load(std::memory_order_relaxed);

    // The title line: the name, the sound, USB MIDI.
    Text(6, 4, "VANE", kAccent);
    std::snprintf(buffer, sizeof buffer, "%d %s", preset + 1, vane::kPresets[preset].name);
    Upper(buffer);
    Text(38, 4, buffer, kInk);
    Text(Display::WIDTH - 6 - TextWidth("USB"), 4, "USB", usb ? kAccent : kFaint);

    // The note, big, and the breath.
    vane::NoteName(sounding, buffer, sizeof buffer);
    Text(8, 20, buffer, sounding >= 0 ? kInk : kFaint, 3);
    const int breath = sound::g_breathPermille.load(std::memory_order_relaxed);
    const bool controller = sound::g_fromController.load(std::memory_order_relaxed);
    const int barX = 80, barW = Display::WIDTH - barX - 8;
    Text(barX, 18, controller ? "BREATH  MIDI" : "BREATH  KEYS", kDim);
    Outline(barX, 28, barW, 9, kFaint);
    Fill(barX + 2, 30, (barW - 4) * breath / 1000, 5, controller ? kCool : kAccent);
    if (!controller)
        for (int v = 0; v < 4; ++v)
        {
            const int x = barX + 2 + static_cast<int>((barW - 4) * vane::kLevels[v]);
            Fill(x, 26, 1, 2, v == s.level ? kInk : kDim);
        }
    std::snprintf(buffer, sizeof buffer, "OCT %+d", s.octave);
    Text(barX, 42, buffer, kDim);
    const int wind = sound::g_loadPermille.load(std::memory_order_relaxed);
    std::snprintf(buffer, sizeof buffer, "DSP %d%%", wind / 10);
    Text(Display::WIDTH - 8 - TextWidth(buffer), 42, buffer, wind > 900 ? kWarn : kDim);

    if (s.editing) DrawControls(s);
    else DrawNotes(s, sounding);

    // The bottom line: what just happened; else the control being edited; else the keys.
    const int y = Display::HEIGHT - 11;
    if (static_cast<int32_t>(s.toastUntil - now) > 0) Text(6, y, s.toast, kAccent);
    else if (s.editing)
    {
        const auto& c = windcore::data::kControls[s.control];
        std::snprintf(buffer, sizeof buffer, "%s %d", c.label, static_cast<int>(std::lrintf(Position(s.control) * 100)));
        Upper(buffer);
        Text(6, y, buffer, kInk);
        std::snprintf(buffer, sizeof buffer, "%s-%s", c.lowEnd, c.highEnd);
        Upper(buffer);
        if (TextWidth(buffer) < 110) Text(Display::WIDTH - 6 - TextWidth(buffer), y, buffer, kDim);
    }
    else Text(6, y, "1-6 SOUND  7-0 BREATH  CTRL EDIT", kDim);
}

}  // namespace

extern "C" void app_main()
{
    sound::Reserve();
    CardenzaHAL::Init();
    const auto& report = CardenzaHAL::LastInitReport();
    if (!report.overall)
        ESP_LOGE(kTag, "HAL init incomplete: system=%d keyboard=%d audio=%d display=%d", report.system, report.keyboard,
                 report.audio, report.display);
    if (!report.system) return;
    USB::Config usb;
    usb.product = "Vane";
    usb.audio = true;           // the computer records the Cardenza, and can play through its speaker
    usb.keyboard = false;
    usb.consumer = false;
    if (!USB::Init(usb)) ESP_LOGW(kTag, "USB not started (no USB MIDI or audio)");

    const esp_app_desc_t* app = esp_app_get_description();

    static State state;
    std::fill(std::begin(state.sent), std::end(state.sent), static_cast<int8_t>(-1));
    int preset = 0;
    const float* positions = Load(state, preset);

    static char started[96];
    if (!report.audio) std::snprintf(started, sizeof started, "no sound: the HAL has no audio");
    else if (!sound::Start(preset, positions, state.level, started, sizeof started)) ESP_LOGE(kTag, "%s", started);
    state.savedChanges = sound::g_changes.load();
    ESP_LOGI(kTag, "%s %s ready: %s, octave %+d, breath level %d", app->project_name, app->version, vane::kPresets[preset].name,
             state.octave, state.level + 1);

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
            Lights(state);
        }

        // Save a second after the controls stop changing (the card writes are not for every step of a key).
        const uint32_t changes = sound::g_changes.load(std::memory_order_acquire);
        if (changes != state.savedChanges)
        {
            if (state.changedAt == 0) state.changedAt = now;
            if (now - state.changedAt > 1000)
            {
                Save(state);
                state.savedChanges = changes;
                state.changedAt = 0;
            }
        }

        if (report.display && pacer.DrawTick())
        {
            Draw(state, USB::Mounted(), now);
            Display::PresentChanged(g_frame);
        }
        if (pacer.Tick() == 400) ESP_LOGI(kTag, "%s", started);   // again once USB's console listens
        if (pacer.Tick() % VANE_REPORT_TICKS == VANE_REPORT_TICKS - 1)
        {
            static uint32_t emptyBefore = CardenzaHAL::Audio::GetTxCounters().empty;
            const uint32_t empty = CardenzaHAL::Audio::GetTxCounters().empty;
            ESP_LOGI(kTag, "speaker: %u buffers ran dry", static_cast<unsigned>(empty - emptyBefore));
            emptyBefore = empty;
            ESP_LOGI(kTag, "dsp: wind %d.%d%% (worst block %d.%d%%, all counted %d.%d%%, %d over), room %d.%d%%, peak %d.%03d",
                     sound::g_loadPermille.load() / 10, sound::g_loadPermille.load() % 10, sound::g_peakLoadPermille.load() / 10,
                     sound::g_peakLoadPermille.load() % 10, sound::g_worstBusyPermille.load() / 10, sound::g_worstBusyPermille.load() % 10,
                     sound::g_overruns.load(), sound::g_roomPermille.load() / 10, sound::g_roomPermille.load() % 10,
                     sound::g_peakPermille.load() / 1000, sound::g_peakPermille.load() % 1000);
            sound::g_peakLoadPermille.store(0);
            sound::g_peakPermille.store(0);
            sound::g_worstBusyPermille.store(0);
            sound::g_overruns.store(0);
        }
        cardenza::KeepCardTaskAwake();   // around CardenzaHAL's card task freeze (firmware/shared/CardTask.hpp)
        pacer.Wait();
    }
}
