// SPDX-License-Identifier: CC0-1.0
// GloriArp for the Cardenza: play a part over a progression and it learns how you play it, then plays it back over
// any chords, in your feel and never the same twice. The suite's groove learner (packages/learner/cpp/Learner.hpp,
// note for note the plugin's), Clair's electric piano (packages/clair/cpp) and USB MIDI.
//
// Three parts, taught one at a time and played back together: comping, bass and melody. LISTEN: the clock runs
// the progression (with a soft backing to play against) and every bar you play is learned over its chords. PLAY:
// each part you taught takes its turn as a take, `rounds` times round the progression, drifting every round.
//
// The keys (keyboard/legends.h; HOME stays the system menu's):
//   space         run, stop the clock          ok     LISTEN <-> PLAY          esc   stop, all notes off
//   1 2 3         teach comping, bass, melody  4      a new take               del   twice: forget the part
//   5 6           variation, wander (shift: down)    7   rounds (1 2 4 8)       8     backing: off, pads, beats
//   9 0           tempo down, up (shift: by 1)       - = octave                tab   type the progression
//   fn + 1..6     Clair's six sounds
//   a row         the chord's scale, from its root (its 9, 11 and 13 as the learner hears them)
//   q row         the same an octave up
//   z row         the chord: voicings rising (comping), its tones (bass, melody)
//   shift         every note a semitone up (approach notes)     opt  soft     alt  accent
// USB MIDI in sounds and is learned like the keys; what GloriArp plays goes out on channels 1-3 (comping, bass,
// melody).
//
// Three tasks: this one (keys, lights, screen, learning and takes, at 100 Hz, core 0) and audio.cpp's two (the
// synth on both cores, and the clock on core 1, which plays the loop and hears the bars).

#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstring>
#include <string>
#include <vector>

#include <esp_app_desc.h>
#include <esp_heap_caps.h>
#include <esp_log.h>
#include <esp_timer.h>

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
#include "Learner.hpp"
#include "audio.h"
#include "font5x7.h"
#include "CardTask.hpp"

namespace {

namespace Display = CardenzaHAL::Display;
namespace Keyboard = CardenzaHAL::Keyboard;
namespace Storage = CardenzaHAL::Storage;
namespace USB = CardenzaHAL::USB;
namespace audio = gloriarp::audio;
using learner::Chord;

constexpr char kTag[] = "gloriarp";
constexpr char kDefaultProgression[] = "Dm7 | G7 | Cmaj7 | A7";
constexpr int kMaxBars = 16;
constexpr int kTempoMin = 40, kTempoMax = 220;
constexpr int kRounds[4] = {1, 2, 4, 8};
constexpr int kOctaveLimit = 2;
constexpr int kSoft = 50, kNormal = 92, kAccent = 120;

uint32_t NowMs() { return static_cast<uint32_t>(esp_timer_get_time() / 1000); }

// ---- The parts ---------------------------------------------------------------------------------------------------

constexpr int kParts = 3;
constexpr learner::Mode kPartMode[kParts] = {learner::Mode::Comping, learner::Mode::Bass, learner::Mode::Melody};
constexpr const char* kPartName[kParts] = {"COMP", "BASS", "MELODY"};
constexpr int kPartBase[kParts] = {60, 40, 67};   // where each part's keys sit: the chord's root nearest this
constexpr const char* kBackingName[3] = {"OFF", "PADS", "BEATS"};

struct State
{
    learner::LiveSession session;
    std::string progression = kDefaultProgression;
    std::vector<std::vector<Chord>> sheet;   // the progression's bars, realized
    std::vector<learner::ChordSpan> frames;  // the same, in the learner's ticks
    int part = 0;
    bool play = false;                       // false: LISTEN
    bool running = false;
    int bpm = 96;
    int octave = 0;
    int variation = 30, wander = 30;         // percent
    int rounds = 1;                          // index into kRounds
    int backing = 2;
    uint32_t seed = 1;
    // the keys
    bool shift = false, fn = false, opt = false, alt = false;
    bool held[Keyboard::KEY_COUNT + 1] = {};
    uint8_t sent[Keyboard::KEY_COUNT + 1][5] = {};
    uint8_t sentCount[Keyboard::KEY_COUNT + 1] = {};
    // typing the progression
    bool editing = false;
    std::string draft;
    // what the screen shows
    std::vector<audio::LoopNote> shown;      // the parts of the loop playing (no backing)
    float shownLength = 16;
    std::vector<audio::HeardNote> heard[kMaxBars];
    uint32_t forgetUntil = 0;
    char toast[48] = {};
    uint32_t toastUntil = 0;
    bool rebuild = true;
};

void Say(State& s, const char* text, uint32_t ms = 2500)
{
    std::snprintf(s.toast, sizeof s.toast, "%s", text);
    s.toastUntil = NowMs() + ms;
}

int Bars(const State& s) { return static_cast<int>(s.sheet.size()); }

/** The progression's bar and chord under the clock (bar 1's first chord while stopped). */
int BarAt(const State& s, double q) { return q < 0 ? 0 : static_cast<int>(std::floor(q / 4)) % std::max(1, Bars(s)); }

const Chord& ChordAt(const State& s, double q)
{
    const auto& bar = s.sheet[BarAt(s, q)];
    if (q < 0) return bar.front();
    const double inBar = std::fmod(q, 4.0);
    const int i = std::min(static_cast<int>(bar.size()) - 1, static_cast<int>(inBar * bar.size() / 4));
    return bar[i];
}

bool SetProgression(State& s, const std::string& text)
{
    auto sheet = learner::parseLeadsheet(text);
    if (sheet.empty() || static_cast<int>(sheet.size()) > kMaxBars) return false;
    for (const auto& bar : sheet)
        if (bar.empty()) return false;   // a repeat before any chord
    s.progression = text;
    s.sheet = std::move(sheet);
    s.frames = learner::framesFromLeadsheet(text);
    for (auto& h : s.heard) h.clear();
    s.rebuild = true;
    return true;
}

// ---- Settings ----------------------------------------------------------------------------------------------------

void Save(const State& s)
{
    if (!Storage::IsMounted()) return;
    Storage::SettingsFile& f = Storage::AppSettings();
    f.SetString("progression", s.progression);
    f.SetInt("bpm", s.bpm);
    f.SetInt("part", s.part);
    f.SetInt("variation", s.variation);
    f.SetInt("wander", s.wander);
    f.SetInt("rounds", s.rounds);
    f.SetInt("backing", s.backing);
    f.SetInt("octave", s.octave);
    f.SetInt("seed", static_cast<int>(s.seed));
    f.SetInt("patch", audio::Patch());
}

int LoadPatch()
{
    if (!Storage::IsMounted()) return clair::kClearwater;
    return Storage::AppSettings().GetInt("patch", clair::kClearwater, 0, clair::kSoundCount - 1);
}

void Load(State& s)
{
    if (Storage::IsMounted())
    {
        const Storage::SettingsFile& f = Storage::AppSettings();
        s.progression = f.GetString("progression", kDefaultProgression);
        s.bpm = f.GetInt("bpm", 96, kTempoMin, kTempoMax);
        s.part = f.GetInt("part", 0, 0, kParts - 1);
        s.variation = f.GetInt("variation", 30, 0, 100);
        s.wander = f.GetInt("wander", 30, 0, 100);
        s.rounds = f.GetInt("rounds", 1, 0, 3);
        s.backing = f.GetInt("backing", 2, 0, 2);
        s.octave = f.GetInt("octave", 0, -kOctaveLimit, kOctaveLimit);
        s.seed = static_cast<uint32_t>(f.GetInt("seed", 1, 1, 999999));
    }
    if (!SetProgression(s, s.progression)) SetProgression(s, kDefaultProgression);
}

// ---- Chords on the keys ------------------------------------------------------------------------------------------

/** The chord's first four tones, as intervals above its root, low to high. */
std::vector<int> TonesOf(const Chord& c)
{
    std::vector<int> t;
    for (int pc : c.pcs)
    {
        const int i = learner::mod12(pc - c.rootPc);
        if (std::find(t.begin(), t.end(), i) == t.end() && t.size() < 4) t.push_back(i);
    }
    std::sort(t.begin(), t.end());
    return t;
}

/** The chord's scale as the learner hears a line over it: 1 9 3 11 5 13 7, each as this chord gives it. */
std::vector<int> ScaleOf(const Chord& c)
{
    std::vector<int> t;
    for (int fn : {1, 9, 3, 11, 5, 13, 7}) t.push_back(learner::intervalFor(fn, 0, c, true));
    std::sort(t.begin(), t.end());
    t.erase(std::unique(t.begin(), t.end()), t.end());
    return t;
}

int RootNear(const Chord& c, int base)
{
    int d = learner::mod12(c.rootPc - base);
    if (d > 5) d -= 12;
    return base + d;
}

int Walk(int root, const std::vector<int>& steps, int i)
{
    const int n = static_cast<int>(steps.size());
    return root + steps[i % n] + 12 * (i / n);
}

/** The notes a playing key sounds now (none for a key that is not one); `degree` gets its step for the lights. */
int KeyNotes(const State& s, int x, int y, uint8_t* out, int* degree = nullptr)
{
    const Chord& chord = ChordAt(s, audio::Position());
    const int root = RootNear(chord, kPartBase[s.part]) + 12 * s.octave;
    const int up = s.shift ? 1 : 0;
    int count = 0;
    auto add = [&](int note) {
        note += up;
        if (note >= 0 && note < 128 && count < 5) out[count++] = static_cast<uint8_t>(note);
    };
    if ((y == 2 && x >= 2 && x <= 12) || (y == 1 && x >= 1 && x <= 13))
    {
        const auto scale = ScaleOf(chord);
        const int i = y == 2 ? x - 2 : x - 1;
        add(Walk(root + (y == 1 ? 12 : 0), scale, i));
        if (degree) *degree = i % static_cast<int>(scale.size());
    }
    else if (y == 3 && x >= 3 && x <= 12)
    {
        const auto tones = TonesOf(chord);
        const int n = static_cast<int>(tones.size()), i = x - 3;
        if (degree) *degree = i % n;
        if (s.part == 0)
        {
            const int k = i + std::max(0, n - 2);   // the first key two inversions below root position
            for (int j = 0; j < n; ++j) add(Walk(root - 12, tones, k + j));
        }
        else add(Walk(root, tones, i));
    }
    return count;
}

// ---- The loop ----------------------------------------------------------------------------------------------------

bool HasModel(const State& s, int part) { return s.session.bars(kPartMode[part]) > 0; }

/** What the clock plays: the backing alone while listening; the taught parts' takes (and the backing when no part
 *  comps) when playing. */
void BuildLoop(State& s)
{
    s.rebuild = false;
    const int64_t t0 = esp_timer_get_time();
    const int bars = Bars(s);
    const int loopBars = s.play ? bars * kRounds[s.rounds] : bars;
    std::vector<audio::LoopNote> notes;
    int made = 0;
    if (s.play)
    {
        const learner::Mode keep = s.session.mode;
        for (int p = 0; p < kParts; ++p)
        {
            if (!HasModel(s, p)) continue;
            learner::TakeOptions o;
            o.frames = s.frames;
            o.seed = s.seed;
            o.variation = s.variation / 100.0;
            o.wander = s.wander / 100.0;
            o.rounds = kRounds[s.rounds];
            o.channel = p + 1;
            learner::LoopClip loop;
            s.session.mode = kPartMode[p];
            if (!s.session.take(o, loop)) continue;
            for (const auto& n : loop.notes)
                notes.push_back({static_cast<float>(n.start), static_cast<float>(n.len), static_cast<uint8_t>(n.pitch),
                                 static_cast<uint8_t>(n.vel), static_cast<uint8_t>(n.ch)});
            ++made;
        }
        s.session.mode = keep;
    }
    s.shown = notes;
    s.shownLength = loopBars * 4.0f;
    if (s.backing > 0 && !(s.play && HasModel(s, 0)))
    {
        for (int b = 0; b < loopBars; ++b)
        {
            const auto& bar = s.sheet[b % bars];
            const float span = 4.0f / bar.size();
            for (size_t i = 0; i < bar.size(); ++i)
            {
                const int root = RootNear(bar[i], 52);
                const auto tones = TonesOf(bar[i]);
                const float start = b * 4.0f + i * span;
                for (float t = start; t < start + span - 1e-3f; t += (s.backing == 2 ? 1.0f : span))
                    for (int tone : tones)
                        notes.push_back({t, s.backing == 2 ? 0.8f : span * 0.97f, static_cast<uint8_t>(root + tone),
                                         static_cast<uint8_t>(s.backing == 2 ? 46 : 40), audio::kBackingChannel});
            }
        }
    }
    std::stable_sort(notes.begin(), notes.end(), [](const audio::LoopNote& a, const audio::LoopNote& b) { return a.start < b.start; });
    if (static_cast<int>(notes.size()) > audio::kLoopMax)
        ESP_LOGW(kTag, "loop of %d notes cut to %d", static_cast<int>(notes.size()), audio::kLoopMax);
    audio::Loop& loop = audio::Draft();
    loop.count = std::min(static_cast<int>(notes.size()), audio::kLoopMax);
    std::copy(notes.begin(), notes.begin() + loop.count, loop.notes);
    loop.lengthQ = loopBars * 4.0f;
    audio::Publish();
    ESP_LOGI(kTag, "%s loop: %d bars, %d parts, %d notes in %u ms", s.play ? "play" : "listen", loopBars, made, loop.count,
             static_cast<unsigned>((esp_timer_get_time() - t0) / 1000));
}

std::string Ascii(const std::string& s);

/** A bar the clock heard, learned into the part being taught over the chords it was played against. */
void Learn(State& s, const audio::HeardBar& h)
{
    if (s.play) return;
    learner::CapturedBar bar;
    bar.index = h.index;
    for (int i = 0; i < h.count; ++i)
        bar.notes.push_back({h.notes[i].start, h.notes[i].len, h.notes[i].pitch, h.notes[i].vel, h.notes[i].ch});
    const int slot = h.index % Bars(s);
    s.heard[slot].assign(h.notes, h.notes + h.count);
    const int64_t t0 = esp_timer_get_time();
    s.session.mode = kPartMode[s.part];
    const bool ok = s.session.learnBar(bar, {s.sheet[slot]});
    const int bars = s.session.bars();
    ESP_LOGI(kTag, "bar %d (%d notes over %s): %s %s, %d bars in %u ms", h.index + 1, h.count, Ascii(s.sheet[slot].front().symbol).c_str(),
             kPartName[s.part], ok ? "learned" : "refused", bars, static_cast<unsigned>((esp_timer_get_time() - t0) / 1000));
    char text[48];
    std::snprintf(text, sizeof text, "%s: %d BAR%s LEARNED", kPartName[s.part], bars, bars == 1 ? "" : "S");
    Say(s, text, 1500);
}

// ---- The keys ----------------------------------------------------------------------------------------------------

void ReleaseKey(State& s, int number)
{
    for (int i = 0; i < s.sentCount[number]; ++i) audio::Play(0x80, s.sent[number][i], 0);
    s.sentCount[number] = 0;
}

void ReleaseAllKeys(State& s)
{
    for (int n = 1; n <= static_cast<int>(Keyboard::KEY_COUNT); ++n) ReleaseKey(s, n);
}

void Stop(State& s)
{
    s.running = false;
    audio::Run(false);
}

void Toggle(State& s)
{
    if (!s.play)
    {
        bool any = false;
        for (int p = 0; p < kParts; ++p) any |= HasModel(s, p);
        if (!any) { Say(s, "TEACH A PART FIRST: SPACE, THEN PLAY"); return; }
    }
    s.play = !s.play;
    audio::SetListening(!s.play);
    s.rebuild = true;
    Say(s, s.play ? "PLAY: THE PARTS YOU TAUGHT" : "LISTEN: PLAY ALONG TO TEACH", 1800);
}

void Typing(State& s, int number)
{
    if (number == Keyboard::kKeyEsc) { s.editing = false; Say(s, "KEPT THE PROGRESSION"); return; }
    if (number == Keyboard::kKeyShift) { s.shift = true; return; }
    if (number == Keyboard::kKeyDel) { if (!s.draft.empty()) s.draft.pop_back(); return; }
    if (number == Keyboard::kKeyOk || number == Keyboard::kKeyTab)
    {
        if (!SetProgression(s, s.draft)) { Say(s, "NO CHORDS IN THAT (16 BARS AT MOST)"); return; }
        s.editing = false;
        Save(s);
        char text[48];
        std::snprintf(text, sizeof text, "%d BARS", Bars(s));
        Say(s, text);
        return;
    }
    const char c = Keyboard::Typed(number, s.shift);
    if (c != 0 && s.draft.size() < 120) s.draft += c;
}

template <class T>
void Nudge(T& value, int by, int lo, int hi) { value = static_cast<T>(std::max(lo, std::min(hi, static_cast<int>(value) + by))); }

void KeyDown(State& s, int number)
{
    if (s.editing) { Typing(s, number); return; }
    const auto at = Keyboard::KeyPosition(number);
    switch (number)
    {
    case Keyboard::kKeyShift: s.shift = true; return;
    case Keyboard::kKeyFn: s.fn = true; return;
    case Keyboard::kKeyOpt: s.opt = true; return;
    case Keyboard::kKeyAlt: s.alt = true; return;
    case Keyboard::kKeyCtrl: return;
    case Keyboard::kKeySpace:
        s.running = !s.running;
        audio::SetListening(!s.play);
        audio::Run(s.running);
        return;
    case Keyboard::kKeyOk: Toggle(s); return;
    case Keyboard::kKeyEsc: Stop(s); ReleaseAllKeys(s); audio::Panic(); return;
    case Keyboard::kKeyTab:
        ReleaseAllKeys(s);
        s.editing = true;
        s.draft = s.progression;
        return;
    case Keyboard::kKeyDel:
        if (static_cast<int32_t>(NowMs() - s.forgetUntil) < 0)
        {
            s.session.forget(kPartMode[s.part]);
            s.forgetUntil = 0;
            if (s.play)
            {
                bool any = false;
                for (int p = 0; p < kParts; ++p) any |= HasModel(s, p);
                if (!any) { s.play = false; audio::SetListening(true); }
            }
            s.rebuild = true;
            char text[48];
            std::snprintf(text, sizeof text, "%s FORGOTTEN", kPartName[s.part]);
            Say(s, text);
        }
        else if (HasModel(s, s.part))
        {
            s.forgetUntil = NowMs() + 2000;
            char text[48];
            std::snprintf(text, sizeof text, "DEL AGAIN TO FORGET %s", kPartName[s.part]);
            Say(s, text, 2000);
        }
        return;
    default: break;
    }

    if (at.y == 0)
    {
        char text[48] = {};
        const int by = s.shift ? -1 : 1;
        if (s.fn && at.x >= 1 && at.x <= clair::kSoundCount)
        {
            audio::SetPatch(at.x - 1);
            std::snprintf(text, sizeof text, "SOUND: %s", clair::soundName(at.x - 1));
            Say(s, text);
            Save(s);   // the audio task takes the patch first; saved again on the next change anyway
            return;
        }
        switch (at.x)
        {
        case 1: case 2: case 3:
            s.part = at.x - 1;
            std::snprintf(text, sizeof text, "TEACHING %s (%d BARS SO FAR)", kPartName[s.part], s.session.bars(kPartMode[s.part]));
            break;
        case 4:
            s.seed = s.seed >= 999999 ? 1 : s.seed + 1;
            s.rebuild |= s.play;
            std::snprintf(text, sizeof text, "TAKE %u", static_cast<unsigned>(s.seed));
            break;
        case 5: Nudge(s.variation, 10 * by, 0, 100); s.rebuild |= s.play; std::snprintf(text, sizeof text, "VARIATION %d%%", s.variation); break;
        case 6: Nudge(s.wander, 10 * by, 0, 100); s.rebuild |= s.play; std::snprintf(text, sizeof text, "WANDER %d%%", s.wander); break;
        case 7:
            s.rounds = (s.rounds + 4 + by) % 4;
            s.rebuild |= s.play;
            std::snprintf(text, sizeof text, "%d ROUND%s PER LOOP", kRounds[s.rounds], s.rounds ? "S" : "");
            break;
        case 8: s.backing = (s.backing + 3 + by) % 3; s.rebuild = true; std::snprintf(text, sizeof text, "BACKING: %s", kBackingName[s.backing]); break;
        case 9: case 10:
            Nudge(s.bpm, (at.x == 9 ? -1 : 1) * (s.shift ? 1 : 5), kTempoMin, kTempoMax);
            audio::SetTempo(s.bpm);
            std::snprintf(text, sizeof text, "%d BPM", s.bpm);
            break;
        case 11: case 12:
            Nudge(s.octave, at.x == 11 ? -1 : 1, -kOctaveLimit, kOctaveLimit);
            std::snprintf(text, sizeof text, "OCTAVE %+d", s.octave);
            break;
        default: return;
        }
        Say(s, text);
        Save(s);
        return;
    }

    uint8_t notes[5];
    const int count = KeyNotes(s, at.x, at.y, notes);
    if (count == 0) return;
    ReleaseKey(s, number);
    const uint8_t vel = static_cast<uint8_t>(s.alt ? kAccent : s.opt ? kSoft : kNormal);
    for (int i = 0; i < count; ++i)
    {
        audio::Play(0x90, notes[i], vel);
        s.sent[number][s.sentCount[number]++] = notes[i];
    }
}

void KeyUp(State& s, int number)
{
    ReleaseKey(s, number);
    if (number == Keyboard::kKeyShift) s.shift = false;
    else if (number == Keyboard::kKeyFn) s.fn = false;
    else if (number == Keyboard::kKeyOpt) s.opt = false;
    else if (number == Keyboard::kKeyAlt) s.alt = false;
}

void Lights(const State& s)
{
    Keyboard::LedFrame leds{};
    auto set = [&](int x, int y, int perceived) { leds[y * Keyboard::LED_COLUMNS + x] = Keyboard::Light::PerceivedToLevel(perceived); };
    auto lit = [&](int x, int y) { return s.held[y * Keyboard::LED_COLUMNS + x + 1]; };   // key number y * 14 + x + 1
    if (s.editing)
    {
        for (int y = 0; y < 4; ++y)
            for (int x = 0; x < 14; ++x) set(x, y, lit(x, y) ? 15 : 3);
        set(13, 2, 12);  // ok
        set(0, 0, 8);    // esc
        Keyboard::setLEDFrame(leds);
        return;
    }
    set(0, 0, 4);
    for (int p = 0; p < kParts; ++p) set(1 + p, 0, p == s.part ? 15 : HasModel(s, p) ? 7 : 2);
    set(4, 0, s.play ? 10 : 3);
    for (int x = 5; x <= 8; ++x) set(x, 0, 4);
    set(9, 0, 5); set(10, 0, 5);
    set(11, 0, s.octave > -kOctaveLimit ? 5 : 1);
    set(12, 0, s.octave < kOctaveLimit ? 5 : 1);
    set(13, 0, static_cast<int32_t>(NowMs() - s.forgetUntil) < 0 ? 15 : 3);
    set(0, 1, 6);    // tab
    set(0, 2, s.fn ? 15 : 3);
    set(1, 2, s.shift ? 15 : 3);
    set(13, 2, s.play ? 15 : 6);
    set(0, 3, 1);
    set(1, 3, s.opt ? 15 : 4);
    set(2, 3, s.alt ? 15 : 4);
    set(13, 3, s.running ? 15 : 5);
    for (int y = 1; y <= 3; ++y)
        for (int x = 1; x <= 13; ++x)
        {
            uint8_t notes[5];
            int degree = -1;
            if (KeyNotes(s, x, y, notes, &degree) == 0) continue;
            set(x, y, lit(x, y) ? 15 : degree == 0 ? 9 : 3);
        }
    Keyboard::setLEDFrame(leds);
}

// ---- The screen --------------------------------------------------------------------------------------------------

constexpr uint16_t Rgb(int r, int g, int b) { return static_cast<uint16_t>(((r & 0xF8) << 8) | ((g & 0xFC) << 3) | (b >> 3)); }

constexpr uint16_t kBackground = Rgb(16, 12, 24);
constexpr uint16_t kInk = Rgb(236, 232, 240);
constexpr uint16_t kDim = Rgb(124, 116, 140);
constexpr uint16_t kFaint = Rgb(48, 42, 64);
constexpr uint16_t kGold = Rgb(255, 200, 90);       // GloriArp's own
constexpr uint16_t kPartInk[kParts] = {Rgb(255, 200, 90), Rgb(240, 120, 150), Rgb(120, 214, 232)};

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

/** A chord symbol in the font's ASCII: ♭ b, ♯ #, 𝄪 x, 𝄫 bb, ∆ ^, ° o, ø h. */
std::string Ascii(const std::string& s)
{
    std::string o;
    for (size_t i = 0; i < s.size();)
    {
        const unsigned char c = static_cast<unsigned char>(s[i]);
        if (c < 0x80) { o += static_cast<char>(c); ++i; continue; }
        auto is = [&](const char* u) { return s.compare(i, std::strlen(u), u) == 0; };
        if (is("\xE2\x99\xAD")) { o += 'b'; i += 3; }
        else if (is("\xE2\x99\xAF")) { o += '#'; i += 3; }
        else if (is("\xF0\x9D\x84\xAA")) { o += 'x'; i += 4; }
        else if (is("\xF0\x9D\x84\xAB")) { o += "bb"; i += 4; }
        else if (is("\xE2\x88\x86") || is("\xCE\x94")) { o += '^'; i += is("\xCE\x94") ? 2 : 3; }
        else if (is("\xC2\xB0")) { o += 'o'; i += 2; }
        else if (is("\xC3\xB8")) { o += 'h'; i += 2; }
        else { o += '?'; ++i; while (i < s.size() && (static_cast<unsigned char>(s[i]) & 0xC0) == 0x80) ++i; }
    }
    return o;
}

void Clip(char* s, int maxChars)
{
    if (static_cast<int>(std::strlen(s)) > maxChars && maxChars >= 0) s[maxChars] = 0;
}

void DrawBars(const State& s, double pos)
{
    const int bars = Bars(s), cur = BarAt(s, pos);
    const int page = bars > 8 ? cur / 8 : 0, shown = std::min(8, bars - page * 8);
    const int w = 228 / std::max(1, std::min(8, bars)), y = 17, h = 19;
    char buffer[64];
    for (int i = 0; i < shown; ++i)
    {
        const int b = page * 8 + i, x = 6 + i * w;
        const bool on = pos >= 0 && b == cur;
        if (on) Fill(x, y, w - 2, h, kFaint);
        Outline(x, y, w - 2, h, on ? kGold : kFaint);
        std::string names;
        for (const Chord& c : s.sheet[b]) names += (names.empty() ? "" : " ") + Ascii(c.symbol);
        std::snprintf(buffer, sizeof buffer, "%s", names.c_str());
        Clip(buffer, (w - 6) / font5x7::kAdvance);
        Text(x + 3, y + 6, buffer, on ? kInk : kDim);
        if (on) Fill(x + 1, y + h - 3, static_cast<int>((w - 4) * std::fmod(pos, 4.0) / 4), 2, kGold);
    }
    if (bars > 8)
    {
        std::snprintf(buffer, sizeof buffer, "%d/%d", page + 1, (bars + 7) / 8);
        Text(Display::WIDTH - 6 - TextWidth(buffer), 5, buffer, kDim);
    }
}

void DrawRoll(const State& s, double pos, int x, int y, int w, int h)
{
    Outline(x, y, w, h, kFaint);
    const int bars = Bars(s);
    const float span = bars * 4.0f;
    struct Dot { float start, len; int pitch; uint16_t ink; };
    std::vector<Dot> dots;
    float base = 0;
    if (s.play)
    {
        const float loopPos = pos >= 0 ? std::fmod(static_cast<float>(pos), s.shownLength) : 0;
        base = std::floor(loopPos / span) * span;
        for (const auto& n : s.shown)
            if (n.start >= base && n.start < base + span) dots.push_back({n.start - base, n.len, n.pitch, kPartInk[(n.ch - 1) % kParts]});
    }
    else
    {
        for (int b = 0; b < bars; ++b)
            for (const auto& n : s.heard[b]) dots.push_back({b * 4 + n.start, n.len, n.pitch, kPartInk[s.part]});
    }
    for (int b = 1; b < bars; ++b) Fill(x + b * w / bars, y + 1, 1, h - 2, kFaint);
    if (dots.empty())
    {
        const char* hint = s.play ? "NOTHING TO PLAY" : s.running ? "PLAY ALONG: EVERY BAR IS LEARNED" : "SPACE TO RUN, THEN PLAY ALONG";
        Text(x + (w - TextWidth(hint)) / 2, y + h / 2 - 3, hint, kDim);
    }
    else
    {
        int lo = 127, hi = 0;
        for (const Dot& d : dots) { lo = std::min(lo, d.pitch); hi = std::max(hi, d.pitch); }
        if (hi - lo < 24) { const int mid = (lo + hi) / 2; lo = mid - 12; hi = mid + 12; }
        for (const Dot& d : dots)
        {
            const int px = x + 1 + static_cast<int>(d.start / span * (w - 2));
            const int pw = std::max(2, static_cast<int>(d.len / span * (w - 2)));
            const int py = y + h - 3 - (d.pitch - lo) * (h - 6) / std::max(1, hi - lo);
            Fill(px, py, std::min(pw, x + w - 1 - px), 2, d.ink);
        }
    }
    if (pos >= 0) Fill(x + 1 + static_cast<int>(std::fmod(static_cast<float>(pos), span) / span * (w - 2)), y + 1, 1, h - 2, kInk);
}

void Draw(const State& s, bool usb)
{
    Fill(0, 0, Display::WIDTH, Display::HEIGHT, kBackground);
    const double pos = audio::Position();
    char buffer[64];

    Text(6, 5, "GLORIARP", kGold);
    const char* mode = s.play ? "PLAY" : "LISTEN";
    Fill(60, 3, TextWidth(mode) + 6, 11, s.play ? kGold : kFaint);
    Text(63, 5, mode, s.play ? kBackground : kInk);
    std::snprintf(buffer, sizeof buffer, "%d BPM", s.bpm);
    Text(108, 5, buffer, s.running ? kInk : kDim);
    if (Bars(s) <= 8) Text(Display::WIDTH - 6 - TextWidth("USB"), 5, "USB", usb ? kGold : kFaint);

    if (s.editing)
    {
        Text(6, 20, "TYPE THE CHORDS:  |  BETWEEN BARS", kDim);
        Outline(4, 31, Display::WIDTH - 8, 15, kGold);
        std::string shownText = s.draft + "_";
        const int room = (Display::WIDTH - 14) / font5x7::kAdvance;
        if (static_cast<int>(shownText.size()) > room) shownText = shownText.substr(shownText.size() - room);
        Text(8, 35, shownText.c_str(), kInk);
        Text(6, 52, "e.g. Dm7 G7 | Cmaj7 | Bb7#11 | %", kDim);
        Text(6, 64, "% REPEATS A BAR. 16 BARS AT MOST.", kDim);
        Text(6, 76, "ok KEEPS IT, esc KEEPS THE OLD ONE", kDim);
        return;
    }

    DrawBars(s, pos);

    // The parts: which is taught, how much each has learned.
    for (int p = 0; p < kParts; ++p)
    {
        const int x = 6 + p * 76, y = 40;
        const int bars = s.session.bars(kPartMode[p]);
        if (p == s.part) Fill(x, y, 74, 13, kPartInk[p]);
        else Outline(x, y, 74, 13, bars ? kPartInk[p] : kFaint);
        if (bars) std::snprintf(buffer, sizeof buffer, "%d %s %d", p + 1, kPartName[p], bars);
        else std::snprintf(buffer, sizeof buffer, "%d %s -", p + 1, kPartName[p]);
        Text(x + 4, y + 3, buffer, p == s.part ? kBackground : bars ? kInk : kDim);
    }

    std::snprintf(buffer, sizeof buffer, "VAR %d%% WANDER %d%% X%d TAKE %u", s.variation, s.wander, kRounds[s.rounds],
                  static_cast<unsigned>(s.seed));
    Text(6, 58, buffer, kDim);

    DrawRoll(s, pos, 4, 70, Display::WIDTH - 8, 46);

    if (static_cast<int32_t>(NowMs() - s.toastUntil) < 0) Text(6, 122, s.toast, kInk);
    else
    {
        const int load = audio::LoadPermille();
        std::snprintf(buffer, sizeof buffer, "%s  OCT %+d  BACK %s  DSP %d%%", clair::soundName(audio::Patch()), s.octave,
                      kBackingName[s.backing], (load + 5) / 10);
        Clip(buffer, 38);
        Text(6, 122, buffer, kDim);
    }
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
    usb.product = "GloriArp";
    usb.audio = true;           // the computer records the Cardenza, and can play through its speaker
    usb.keyboard = false;
    usb.consumer = false;
    if (!USB::Init(usb)) ESP_LOGW(kTag, "USB not started (no USB MIDI or audio)");

    const esp_app_desc_t* app = esp_app_get_description();

    static State state;
    Load(state);
    audio::SetTempo(state.bpm);
    audio::SetListening(true);
    const bool sound = report.audio && audio::Start(LoadPatch());
    if (!sound) ESP_LOGE(kTag, "no audio output: the keys and the screen go on without sound");

    ESP_LOGI(kTag, "%s %s ready: %d bars (%s), %d BPM", app->project_name, app->version, Bars(state), state.progression.c_str(),
             state.bpm);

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

        audio::HeardBar heard;
        while (audio::NextHeard(heard)) Learn(state, heard);
        if (state.rebuild && sound) BuildLoop(state);

        if (report.display && pacer.DrawTick())
        {
            Draw(state, USB::Mounted());
            Display::PresentChanged(g_frame);
        }
        if (pacer.Tick() % 6000 == 5999)
        {
            const int peak = audio::TakePeakPermille();
            ESP_LOGI(kTag, "dsp %d.%d%% (worst block %d.%d%%), voices %d; free %u KB internal, %u KB PSRAM", audio::LoadPermille() / 10,
                     audio::LoadPermille() % 10, peak / 10, peak % 10, audio::Voices(),
                     static_cast<unsigned>(heap_caps_get_free_size(MALLOC_CAP_INTERNAL) / 1024),
                     static_cast<unsigned>(heap_caps_get_free_size(MALLOC_CAP_SPIRAM) / 1024));
        }
        cardenza::KeepCardTaskAwake();   // around CardenzaHAL's card task freeze (firmware/shared/CardTask.hpp)
        pacer.Wait();
    }
}
