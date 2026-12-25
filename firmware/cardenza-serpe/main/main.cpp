// SPDX-License-Identifier: GPL-3.0-only
// Serpe for the Cardenza: four lanes of rhythm, each written in UPI (Serpe's notation: E(3,8), tresillo, B(5,16),
// 0x94, M:sos, E(1,8)>8 ...) on the Cardenza's own keyboard, each played by a drum of the suite's synthesised kit,
// clocked as Serpe clocks them (one shared cycle: true cross-rhythms; or one shared step: polymeter).
//
// The keys (keyboard/legends.h; HOME stays the system menu's):
//   1 2 3 4              the lane to work on;  5 6 7 8  mute or unmute lanes 1-4
//   ok                   write the lane's pattern: the keys type (shift: ( ) , { } > % : + and capitals), del
//                        erases, ok plays it, esc leaves it as it was
//   q..p a..l z..m       a pattern to try on the lane (Serpe's names, classics, cross-rhythms, progressions)
//   space                play, stop;  9 0  tempo down, up;  tab  tap the tempo
//   - =                  the cycle shorter, longer (1 to 8 beats);  ctrl  cycle lock or step lock
//   ; .  (up, down)      more, fewer onsets (by Barlow's indispensability);  , /  rotate left, right
//   opt alt              the lane's drum: next, previous;  del  the lane silent;  esc  stop
// USB MIDI: every hit goes out on channel 10 (GM drum notes); notes in play the kit.
//
// Two tasks: this one (keys, lights, screen, at 100 Hz) and the audio task (core 1), which owns the sequencer and
// the kit; what the keys change reaches it through a queue.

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

#include "DrumSynth.hpp"
#include "Serpe.hpp"
#include "font5x7.h"
#include "UsbAudio.hpp"
#include "CardTask.hpp"

namespace {

namespace Audio = CardenzaHAL::Audio;
namespace Display = CardenzaHAL::Display;
namespace Keyboard = CardenzaHAL::Keyboard;
namespace Storage = CardenzaHAL::Storage;
namespace USB = CardenzaHAL::USB;

constexpr char kTag[] = "serpe";
constexpr double kRate = 44100;
constexpr int kBlock = 128;   // 2.9 ms

uint32_t NowMs() { return static_cast<uint32_t>(esp_timer_get_time() / 1000); }

// ---- The audio side --------------------------------------------------------------------------------------------

struct Command
{
    enum Kind : uint8_t { kLane, kTempo, kCycle, kLock, kPlay, kStop } kind;
    uint8_t lane;
    bool newPattern;
    serpe::LaneSpec spec;
    float value;
};

QueueHandle_t g_commands = nullptr;
serpe::Sequencer* g_seq = nullptr;          // the audio task's; the screen reads it (a frame's tearing at worst)
drumsynth::Kit<14>* g_kit = nullptr;
std::atomic<uint32_t> g_hitAt[serpe::kLanes];   // when each lane last struck (ms), for the lights
std::atomic<int> g_loadPermille{0};
std::atomic<int> g_peakLoadPermille{0};
std::atomic<int> g_voices{0};
std::atomic<uint32_t> g_hits{0};

void Post(const Command& c)
{
    if (g_commands != nullptr) xQueueSend(g_commands, &c, 0);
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

/** A soft knee: unity near zero, at most +-1. */
inline float Clip(float x)
{
    if (x > 3) x = 3;
    if (x < -3) x = -3;
    return x * (27 + x * x) / (27 + 9 * x * x);
}

void AudioTask(void*)
{
    i2s_chan_handle_t tx = Audio::GetTxChannel();
    static float mono[kBlock];
    static int16_t pcm[kBlock * 2];
    struct Hit { int at, sound; float velocity; };
    static Hit hits[48];
    uint8_t offs[16];
    int nOffs = 0;
    uint32_t seed = 1;
    const int64_t blockUs = static_cast<int64_t>(kBlock * 1e6 / kRate);
    float load = 0;
    for (;;)
    {
        Command c;
        while (xQueueReceive(g_commands, &c, 0) == pdTRUE)
        {
            switch (c.kind)
            {
            case Command::kLane: g_seq->SetLane(c.lane, c.spec, c.newPattern); break;
            case Command::kTempo: g_seq->SetTempo(c.value); break;
            case Command::kCycle: g_seq->SetCycleBeats(static_cast<int>(c.value)); break;
            case Command::kLock: g_seq->SetLock(static_cast<serpe::Lock>(static_cast<int>(c.value))); break;
            case Command::kPlay: g_seq->Start(); break;
            case Command::kStop: g_seq->Stop(); g_kit->panic(); break;
            }
        }
        // The last block's notes let go (drum notes are moments: off a block after on).
        for (int i = 0; i < nOffs; ++i)
        {
            const uint8_t off[4] = {0x08, 0x89, offs[i], 0};
            USB::MidiWrite(off);
        }
        nOffs = 0;
        int nHits = 0;
        uint8_t packet[4];
        for (int i = 0; i < 32 && USB::MidiRead(packet); ++i)
        {
            if (BytesOfUsbMidi(packet[0]) == 3 && (packet[1] & 0xF0) == 0x90 && packet[3] > 0 && nHits < 48)
            {
                const int sound = drumsynth::soundOfNote(packet[2]);
                if (sound >= 0) hits[nHits++] = {0, sound, packet[3] / 127.0f};
            }
        }

        const int64_t start = esp_timer_get_time();
        g_seq->Advance(kBlock, [&](int lane, int sound, double velocity, int at) {
            if (nHits < 48) hits[nHits++] = {at, sound, static_cast<float>(velocity)};
            g_hitAt[lane].store(NowMs() | 1u, std::memory_order_relaxed);
            g_hits.fetch_add(1, std::memory_order_relaxed);
            const uint8_t note = static_cast<uint8_t>(drumsynth::gmNote(sound));
            const uint8_t on[4] = {0x09, 0x99, note, static_cast<uint8_t>(std::clamp(static_cast<int>(velocity * 127 + 0.5), 1, 127))};
            USB::MidiWrite(on);
            if (nOffs < 16) offs[nOffs++] = note;
        });
        std::sort(hits, hits + nHits, [](const Hit& a, const Hit& b) { return a.at < b.at; });
        std::fill(std::begin(mono), std::end(mono), 0.0f);
        int done = 0;
        for (int h = 0; h <= nHits; ++h)
        {
            const int until = h < nHits ? hits[h].at : kBlock;
            if (until > done)
            {
                g_kit->render(mono + done, until - done);
                done = until;
            }
            if (h < nHits)
            {
                seed += 2654435761u;   // as the suite's renderHits: each hit its own noise
                g_kit->trigger(hits[h].sound, hits[h].velocity, seed);
            }
        }
        for (int i = 0; i < kBlock; ++i)
        {
            const int16_t s = static_cast<int16_t>(std::lrintf(Clip(mono[i] * 0.62f) * 32767.0f));
            pcm[2 * i] = pcm[2 * i + 1] = s;
        }
        const int permille = static_cast<int>((esp_timer_get_time() - start) * 1000 / blockUs);
        load += (permille - load) * 0.02f;
        g_loadPermille.store(static_cast<int>(load), std::memory_order_relaxed);
        if (permille > g_peakLoadPermille.load(std::memory_order_relaxed)) g_peakLoadPermille.store(permille, std::memory_order_relaxed);
        g_voices.store(g_kit->liveCount(), std::memory_order_relaxed);

        cardenza::UsbAudioExchange(pcm, sizeof(pcm) / (2 * sizeof(int16_t)));   // the computer records it, and plays along
        std::size_t written = 0;
        i2s_channel_write(tx, pcm, sizeof(pcm), &written, portMAX_DELAY);
    }
}

// ---- The lanes as the player sets them --------------------------------------------------------------------------

constexpr int kTempoMin = 40, kTempoMax = 240, kCycleMax = 8;

struct Lane
{
    char text[serpe::kTextMax];
    serpe::LaneSpec spec;
};

struct State
{
    Lane lanes[serpe::kLanes];
    int selected = 0;
    int bpm = 110;
    int cycleBeats = 4;
    serpe::Lock lock = serpe::kCycleLock;
    bool playing = false;
    bool editing = false;
    char draft[serpe::kTextMax] = {};
    bool shift = false;
    bool held[Keyboard::KEY_COUNT + 1] = {};
    uint32_t lastTap = 0;
    char toast[40] = {};
    uint32_t toastUntil = 0;
};

void Say(State& s, const char* text, uint32_t ms = 2500)
{
    std::snprintf(s.toast, sizeof s.toast, "%s", text);
    s.toastUntil = NowMs() + ms;
}

void Save(const State& s)
{
    if (!Storage::IsMounted()) return;
    Storage::SettingsFile& settings = Storage::AppSettings();
    settings.SetInt("bpm", s.bpm);
    settings.SetInt("cycle", s.cycleBeats);
    settings.SetInt("lock", s.lock);
    char key[12];
    for (int i = 0; i < serpe::kLanes; ++i)
    {
        const Lane& l = s.lanes[i];
        std::snprintf(key, sizeof key, "lane%d", i + 1);
        settings.SetString(key, l.text);
        std::snprintf(key, sizeof key, "drum%d", i + 1);
        settings.SetInt(key, l.spec.sound);
        std::snprintf(key, sizeof key, "mute%d", i + 1);
        settings.SetInt(key, l.spec.muted ? 1 : 0);
        std::snprintf(key, sizeof key, "onsets%d", i + 1);
        settings.SetInt(key, l.spec.onsets);
        std::snprintf(key, sizeof key, "rotate%d", i + 1);
        settings.SetInt(key, l.spec.rotate);
    }
}

void Defaults(State& s)
{
    static const char* const texts[serpe::kLanes] = {"E(4,16)", "0000100000001000", "{10}E(8,16)", "E(5,12)"};
    static const int sounds[serpe::kLanes] = {drumsynth::kKick, drumsynth::kSnare, drumsynth::kClosedHat, drumsynth::kRide};
    for (int i = 0; i < serpe::kLanes; ++i)
    {
        std::snprintf(s.lanes[i].text, serpe::kTextMax, "%s", texts[i]);
        serpe::Parse(texts[i], s.lanes[i].spec);
        s.lanes[i].spec.sound = static_cast<int8_t>(sounds[i]);
    }
    s.lanes[3].spec.muted = true;   // the cross-rhythm: a key away (8)
}

void Load(State& s)
{
    Defaults(s);
    if (!Storage::IsMounted()) return;
    const Storage::SettingsFile& settings = Storage::AppSettings();
    s.bpm = settings.GetInt("bpm", s.bpm, kTempoMin, kTempoMax);
    s.cycleBeats = settings.GetInt("cycle", s.cycleBeats, 1, kCycleMax);
    s.lock = static_cast<serpe::Lock>(settings.GetInt("lock", 0, 0, 1));
    char key[12];
    for (int i = 0; i < serpe::kLanes; ++i)
    {
        Lane& l = s.lanes[i];
        std::snprintf(key, sizeof key, "lane%d", i + 1);
        const std::string text = settings.GetString(key, l.text);
        serpe::LaneSpec spec = l.spec;
        if (text.size() < serpe::kTextMax && serpe::Parse(text.c_str(), spec))
        {
            std::snprintf(l.text, serpe::kTextMax, "%s", text.c_str());
            l.spec = spec;
        }
        std::snprintf(key, sizeof key, "drum%d", i + 1);
        l.spec.sound = static_cast<int8_t>(settings.GetInt(key, l.spec.sound, 0, drumsynth::kSoundCount - 1));
        std::snprintf(key, sizeof key, "mute%d", i + 1);
        l.spec.muted = settings.GetInt(key, l.spec.muted ? 1 : 0, 0, 1) == 1;
        std::snprintf(key, sizeof key, "onsets%d", i + 1);
        l.spec.onsets = static_cast<uint8_t>(settings.GetInt(key, 0, 0, UPI_MAX));
        std::snprintf(key, sizeof key, "rotate%d", i + 1);
        l.spec.rotate = static_cast<uint8_t>(settings.GetInt(key, 0, 0, UPI_MAX - 1));
    }
}

void SendLane(const State& s, int i, bool newPattern)
{
    Command c{};
    c.kind = Command::kLane;
    c.lane = static_cast<uint8_t>(i);
    c.newPattern = newPattern;
    c.spec = s.lanes[i].spec;
    Post(c);
}

void SendClock(const State& s)
{
    Command c{};
    c.kind = Command::kTempo;
    c.value = static_cast<float>(s.bpm);
    Post(c);
    c.kind = Command::kCycle;
    c.value = static_cast<float>(s.cycleBeats);
    Post(c);
    c.kind = Command::kLock;
    c.value = static_cast<float>(s.lock);
    Post(c);
}

/** A new text for the selected lane: false if UPI does not understand it. */
bool SetText(State& s, const char* text)
{
    Lane& l = s.lanes[s.selected];
    serpe::LaneSpec spec = l.spec;
    if (!serpe::Parse(text, spec)) return false;
    spec.onsets = 0;
    spec.rotate = 0;
    l.spec = spec;
    std::snprintf(l.text, serpe::kTextMax, "%s", text);
    SendLane(s, s.selected, true);
    Save(s);
    return true;
}

// ---- The keys ----------------------------------------------------------------------------------------------------

void EditKey(State& s, int number)
{
    if (number == Keyboard::kKeyEsc)
    {
        s.editing = false;
        Say(s, "LEFT AS IT WAS");
        return;
    }
    if (number == Keyboard::kKeyOk)
    {
        if (SetText(s, s.draft)) s.editing = false;
        else Say(s, "NOT UNDERSTOOD: FIX OR ESC");
        return;
    }
    const size_t n = std::strlen(s.draft);
    if (number == Keyboard::kKeyDel)
    {
        if (n > 0) s.draft[n - 1] = 0;
        return;
    }
    const char ch = Keyboard::Typed(number, s.shift);
    if (ch != 0 && n + 1 < sizeof s.draft)
    {
        s.draft[n] = ch;
        s.draft[n + 1] = 0;
    }
}

void KeyDown(State& s, int number)
{
    if (number == Keyboard::kKeyShift) { s.shift = true; return; }
    if (s.editing) { EditKey(s, number); return; }
    Lane& lane = s.lanes[s.selected];
    const auto at = Keyboard::KeyPosition(number);
    const char typed = Keyboard::Typed(number, false);
    if (typed >= 'a' && typed <= 'z')
    {
        const char* preset = serpe::PresetFor(typed);
        if (preset != nullptr && SetText(s, preset))
        {
            char text[40];
            std::snprintf(text, sizeof text, "LANE %d: %s", s.selected + 1, preset);
            Say(s, text);
        }
        return;
    }
    switch (number)
    {
    case Keyboard::kKeyEsc:
        s.playing = false;
        Post(Command{Command::kStop, 0, false, {}, 0});
        return;
    case Keyboard::kKeySpace:
        s.playing = !s.playing;
        Post(Command{s.playing ? Command::kPlay : Command::kStop, 0, false, {}, 0});
        return;
    case Keyboard::kKeyOk:
        s.editing = true;
        std::snprintf(s.draft, sizeof s.draft, "%s", lane.text);
        return;
    case Keyboard::kKeyDel:
        SetText(s, "E(0,16)");
        Say(s, "LANE SILENT: E(0,16)");
        return;
    case Keyboard::kKeyTab:
    {
        const uint32_t now = NowMs(), gap = now - s.lastTap;
        s.lastTap = now;
        if (gap >= 250 && gap <= 1500)
        {
            s.bpm = std::clamp(static_cast<int>((60000 + gap / 2) / gap), kTempoMin, kTempoMax);
            SendClock(s);
            Save(s);
        }
        return;
    }
    case Keyboard::kKeyCtrl:
        s.lock = s.lock == serpe::kCycleLock ? serpe::kStepLock : serpe::kCycleLock;
        SendClock(s);
        Say(s, s.lock == serpe::kCycleLock ? "CYCLE LOCK: POLYRHYTHM" : "STEP LOCK: POLYMETER");
        Save(s);
        return;
    case Keyboard::kKeyOpt:
    case Keyboard::kKeyAlt:
        lane.spec.sound = static_cast<int8_t>((lane.spec.sound + (number == Keyboard::kKeyOpt ? 1 : drumsynth::kSoundCount - 1)) % drumsynth::kSoundCount);
        SendLane(s, s.selected, false);
        Save(s);
        return;
    case Keyboard::kKeyUp:
    case Keyboard::kKeyDown:
    {
        const int n = upi_onsets(&g_seq->Pattern(s.selected));
        const int now = lane.spec.onsets ? lane.spec.onsets : n;
        lane.spec.onsets = static_cast<uint8_t>(std::clamp(now + (number == Keyboard::kKeyUp ? 1 : -1), 1, std::max(1, g_seq->Steps(s.selected))));
        SendLane(s, s.selected, false);
        Save(s);
        return;
    }
    case Keyboard::kKeyLeft:
    case Keyboard::kKeyRight:
    {
        const int n = std::max(1, static_cast<int>(lane.spec.base.n));
        lane.spec.rotate = static_cast<uint8_t>((lane.spec.rotate + (number == Keyboard::kKeyRight ? 1 : n - 1)) % n);
        SendLane(s, s.selected, false);
        Save(s);
        return;
    }
    default: break;
    }
    if (at.y != 0) return;
    if (at.x >= 1 && at.x <= 4) s.selected = at.x - 1;
    else if (at.x >= 5 && at.x <= 8)
    {
        Lane& l = s.lanes[at.x - 5];
        l.spec.muted = !l.spec.muted;
        SendLane(s, at.x - 5, false);
        Save(s);
    }
    else if (at.x == 9 || at.x == 10)
    {
        s.bpm = std::clamp(s.bpm + (at.x == 9 ? -2 : 2), kTempoMin, kTempoMax);
        SendClock(s);
        Save(s);
    }
    else if (at.x == 11 || at.x == 12)
    {
        s.cycleBeats = std::clamp(s.cycleBeats + (at.x == 11 ? -1 : 1), 1, kCycleMax);
        SendClock(s);
        Save(s);
    }
}

void KeyUp(State& s, int number)
{
    if (number == Keyboard::kKeyShift) s.shift = false;
}

void Lights(const State& s, uint32_t now)
{
    Keyboard::LedFrame leds{};
    auto set = [&](int number, int perceived) {
        const auto at = Keyboard::KeyPosition(number);
        leds[at.y * Keyboard::LED_COLUMNS + at.x] = Keyboard::Light::PerceivedToLevel(perceived);
    };
    if (s.editing)
    {
        for (int n = 1; n <= Keyboard::KEY_COUNT; ++n) set(n, Keyboard::Typed(n, false) ? 3 : 1);
        set(Keyboard::kKeyOk, 15);
        set(Keyboard::kKeyEsc, 8);
        set(Keyboard::kKeyDel, 8);
        set(Keyboard::kKeyShift, s.shift ? 15 : 6);
        Keyboard::setLEDFrame(leds);
        return;
    }
    for (const serpe::Preset& p : serpe::kPresets)
        for (int n = 1; n <= Keyboard::KEY_COUNT; ++n)
            if (Keyboard::Typed(n, false) == p.key) set(n, std::strcmp(p.text, s.lanes[s.selected].text) == 0 ? 12 : 3);
    for (int i = 0; i < serpe::kLanes; ++i)
    {
        const uint32_t hit = g_hitAt[i].load(std::memory_order_relaxed);
        const bool flash = s.playing && hit != 0 && now - hit < 70;
        set(2 + i, flash ? 15 : i == s.selected ? 8 : 3);                   // 1-4
        set(6 + i, s.lanes[i].spec.muted ? 1 : flash ? 15 : 6);            // 5-8
    }
    for (int x = 9; x <= 12; ++x) set(x + 1, 4);
    set(Keyboard::kKeyEsc, 3);
    set(Keyboard::kKeyOk, 9);
    set(Keyboard::kKeyDel, 3);
    set(Keyboard::kKeyTab, now % (60000u / s.bpm) < 70 ? 12 : 3);
    set(Keyboard::kKeySpace, s.playing ? 15 : 6);
    set(Keyboard::kKeyCtrl, s.lock == serpe::kCycleLock ? 9 : 4);
    set(Keyboard::kKeyOpt, 5);
    set(Keyboard::kKeyAlt, 5);
    set(Keyboard::kKeyUp, 5);
    set(Keyboard::kKeyDown, 5);
    set(Keyboard::kKeyLeft, 5);
    set(Keyboard::kKeyRight, 5);
    Keyboard::setLEDFrame(leds);
}

// ---- The screen --------------------------------------------------------------------------------------------------

constexpr uint16_t Rgb(int r, int g, int b) { return static_cast<uint16_t>(((r & 0xF8) << 8) | ((g & 0xFC) << 3) | (b >> 3)); }

constexpr uint16_t kBackground = Rgb(10, 18, 16);
constexpr uint16_t kInk = Rgb(232, 240, 234);
constexpr uint16_t kDim = Rgb(118, 140, 130);
constexpr uint16_t kFaint = Rgb(36, 56, 50);
constexpr uint16_t kAccent = Rgb(120, 232, 168);   // serpentine green
constexpr uint16_t kWarn = Rgb(255, 120, 110);
constexpr uint16_t kLaneInk[serpe::kLanes] = {Rgb(255, 178, 84), Rgb(120, 214, 232), Rgb(120, 232, 168), Rgb(214, 150, 255)};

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

int TextWidth(const char* s, int scale = 1) { return static_cast<int>(std::strlen(s)) * font5x7::kAdvance * scale; }

void Upper(char* s)
{
    for (; *s; ++s) *s = static_cast<char>(*s >= 'a' && *s <= 'z' ? *s - 'a' + 'A' : *s);
}

/** A lane's steps: onsets filled (accented ones taller), the step just struck outlined. */
void DrawSteps(int x, int y, int w, int h, const upi_pattern& p, int last, uint16_t ink, bool muted)
{
    if (p.n == 0) return;
    const int n = p.n;
    for (int i = 0; i < n; ++i)
    {
        const int x0 = x + i * w / n, x1 = x + (i + 1) * w / n, cw = std::max(1, x1 - x0 - (n <= 32 ? 1 : 0));
        if (upi_onset(&p, static_cast<uint32_t>(i)))
        {
            int k = 0;
            for (int j = 0; j < i; ++j) k += upi_onset(&p, static_cast<uint32_t>(j));
            const bool accent = upi_accent(&p, static_cast<uint32_t>(k)) != 0;
            const int top = accent ? 0 : 2;
            Fill(x0, y + top, cw, h - top, muted ? kFaint : ink);
        }
        else Fill(x0, y + h - 2, cw, 2, kFaint);
        if (i == last) Outline(x0 - 1, y - 2, cw + 2, h + 4, kInk);
    }
}

void Draw(const State& s, bool usb, uint32_t now)
{
    Fill(0, 0, Display::WIDTH, Display::HEIGHT, kBackground);
    char buffer[64];
    Text(4, 3, "SERPE", kAccent);
    std::snprintf(buffer, sizeof buffer, "%d BPM", s.bpm);
    Text(42, 3, buffer, kInk);
    if (s.lock == serpe::kCycleLock) std::snprintf(buffer, sizeof buffer, "CYCLE %d BEAT%s", s.cycleBeats, s.cycleBeats > 1 ? "S" : "");
    else std::snprintf(buffer, sizeof buffer, "STEP 1/16");
    Text(92, 3, buffer, kDim);
    Text(Display::WIDTH - 4 - TextWidth("USB"), 3, "USB", usb ? kAccent : kFaint);
    Text(178, 3, s.playing ? "PLAY" : "STOP", s.playing ? kAccent : kDim);

    for (int i = 0; i < serpe::kLanes; ++i)
    {
        const Lane& l = s.lanes[i];
        const int y = 14 + i * 24;
        const bool sel = i == s.selected, muted = l.spec.muted;
        if (sel) Fill(0, y - 1, 2, 22, kLaneInk[i]);
        std::snprintf(buffer, sizeof buffer, "%d %s", i + 1, drumsynth::soundName(l.spec.sound));
        Upper(buffer);
        Text(5, y, buffer, muted ? kDim : sel ? kInk : kDim);
        const bool editing = s.editing && sel;
        const char* text = editing ? s.draft : l.text;
        const int maxChars = 22;
        const int len = static_cast<int>(std::strlen(text));
        const char* shown = len > maxChars ? text + len - maxChars : text;
        const int tx = 84;
        if (editing)
        {
            Fill(tx - 2, y - 2, Display::WIDTH - tx, 11, kFaint);
            const int w = Text(tx, y, shown, kInk);
            if ((now / 400) % 2 == 0) Fill(tx + w, y + 7, 5, 1, kAccent);
        }
        else Text(tx, y, shown, muted ? kDim : kLaneInk[i]);

        upi_pattern p;
        int last = -1;
        if (editing)
        {
            serpe::LaneSpec preview;
            if (!serpe::Parse(s.draft, preview))
            {
                Text(5, y + 11, "?", kWarn);
                continue;
            }
            p = preview.base;
        }
        else
        {
            p = g_seq->Pattern(i);
            last = s.playing ? g_seq->LastStep(i) : -1;
            if (p.n == 0) p = serpe::Heard(l.spec.base, l.spec);
        }
        DrawSteps(5, y + 11, Display::WIDTH - 10, 7, p, last, kLaneInk[i], muted && !editing);
    }

    // The lane being worked on, or what just happened, or what the keys do.
    const Lane& l = s.lanes[s.selected];
    if (static_cast<int32_t>(s.toastUntil - now) > 0) Text(4, 113, s.toast, kAccent);
    else if (s.editing) Text(4, 113, "OK PLAY IT  ESC LEAVE  DEL ERASE", kDim);
    else
    {
        const upi_pattern& p = g_seq->Pattern(s.selected);
        int pen = 4;
        std::snprintf(buffer, sizeof buffer, "%u/%u ONSETS", static_cast<unsigned>(upi_onsets(&p)), static_cast<unsigned>(p.n));
        pen += Text(pen, 113, buffer, kInk);
        if (l.spec.onsets) pen += Text(pen, 113, " BARLOW", kDim);
        if (l.spec.rotate)
        {
            std::snprintf(buffer, sizeof buffer, "  ROT %d", l.spec.rotate);
            pen += Text(pen, 113, buffer, kDim);
        }
        if (l.spec.prog.kind && s.playing)
        {
            std::snprintf(buffer, sizeof buffer, "  TRIGGER %u", static_cast<unsigned>(g_seq->Trigger(s.selected)));
            Text(pen, 113, buffer, kDim);
        }
    }
    Text(4, 124, s.editing ? "SHIFT: ( ) { } > % : + AND CAPITALS" : "OK WRITE  Q-M TRY  ; . ONSETS  , / ROT", kFaint);
}

}  // namespace

extern "C" void app_main()
{
    CardenzaHAL::Init();
    const auto& report = CardenzaHAL::LastInitReport();
    if (!report.overall)
        ESP_LOGE(kTag, "HAL init incomplete: system=%d keyboard=%d audio=%d display=%d", report.system, report.keyboard,
                 report.audio, report.display);
    if (!report.system) return;
    USB::Config usb;
    usb.product = "Serpe";
    usb.audio = true;           // the computer records the Cardenza, and can play through its speaker
    usb.keyboard = false;
    usb.consumer = false;
    if (!USB::Init(usb)) ESP_LOGW(kTag, "USB not started (no USB MIDI or audio)");

    const esp_app_desc_t* app = esp_app_get_description();

    static State state;
    Load(state);

    // Made here, not as globals: their setup computes in floating point, which a global's constructor would do
    // before the FPU is ready.
    static serpe::Sequencer sequencer;
    static drumsynth::Kit<14> kit;
    g_seq = &sequencer;
    g_kit = &kit;
    kit.setSampleRate(kRate);
    sequencer.SetRate(kRate);
    sequencer.SetTempo(state.bpm);
    sequencer.SetCycleBeats(state.cycleBeats);
    sequencer.SetLock(state.lock);
    for (int i = 0; i < serpe::kLanes; ++i) sequencer.SetLane(i, state.lanes[i].spec, true);

    g_commands = xQueueCreate(32, sizeof(Command));
    bool audio = report.audio;
    if (audio) audio = i2s_channel_enable(Audio::GetTxChannel()) == ESP_OK;
    if (audio) xTaskCreatePinnedToCore(AudioTask, "serpe-audio", 6144, nullptr, 10, nullptr, 1);
    else ESP_LOGE(kTag, "no audio output: the keys and the screen go on without sound");

    ESP_LOGI(kTag, "%s %s ready: %d BPM, %s, lanes %s | %s | %s | %s", app->project_name, app->version, state.bpm,
             state.lock == serpe::kCycleLock ? "cycle lock" : "step lock", state.lanes[0].text, state.lanes[1].text,
             state.lanes[2].text, state.lanes[3].text);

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
            Lights(state, now);
        }
        if (report.display && pacer.DrawTick())
        {
            Draw(state, USB::Mounted(), now);
            Display::PresentChanged(g_frame);
        }
        if (pacer.Tick() % 6000 == 5999)
        {
            ESP_LOGI(kTag, "dsp %d.%d%% (worst block %d.%d%%), voices %d, hits %u", g_loadPermille.load() / 10, g_loadPermille.load() % 10,
                     g_peakLoadPermille.load() / 10, g_peakLoadPermille.load() % 10, g_voices.load(),
                     static_cast<unsigned>(g_hits.load()));
            g_peakLoadPermille.store(0);
        }
        cardenza::KeepCardTaskAwake();   // around CardenzaHAL's card task freeze (firmware/shared/CardTask.hpp)
        pacer.Wait();
    }
}
