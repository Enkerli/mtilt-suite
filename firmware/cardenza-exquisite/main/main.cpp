// SPDX-License-Identifier: CC0-1.0
// Exquisite Fingerings for the Cardenza: a chord on the Exquis' hex grid, and a way to finger it. Type a chord (or
// play one: the chord you hold can become the one shown); the screen draws the Exquis' 61 pads in intervals mode
// with the chord's pads lit and the app's suggested fingering numbered on them, best first. The keys play the same
// layout, three rows of it: along a row a semitone up, up and to the right a major third, up and to the left a minor
// third, as on the Exquis. Clair (packages/clair/cpp) sounds them; USB MIDI in sounds and lights the grid too.
//
// The suggestions are apps/exquisite-fingerings/cpp/Fingerings.hpp, the app's own with no handprints, checked against
// it. Chords are read by the suite's chord reader (packages/learner/cpp/Learner.hpp).
//
// The keys (keyboard/legends.h; HOME stays the system menu's):
//   1 2       previous, next fingering           3     hand: right, left        4    follow what you play: on, off
//   5         pad labels: fingers, notes, degrees            6 7   the grid's lowest note down, up (shift: octave)
//   - =       the keys' octave down, up          space sound the fingering      tab  type a chord     esc  all off
//   fn + 1..6 Clair's six sounds
//   q row, a row, z row   the Exquis layout (z row from the octave's C)          opt  soft     alt  accent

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
#include "Fingerings.hpp"
#include "Learner.hpp"
#include "audio.h"
#include "font5x7.h"
#include "CardTask.hpp"

namespace {

namespace Display = CardenzaHAL::Display;
namespace Keyboard = CardenzaHAL::Keyboard;
namespace Storage = CardenzaHAL::Storage;
namespace USB = CardenzaHAL::USB;
namespace audio = exquisite::audio;
namespace fg = fingerings;
using learner::Chord;

constexpr char kTag[] = "exquisite";
constexpr char kDefaultChord[] = "Cmaj7";
constexpr int kSuggestions = 10;          // as many as the app asks for
constexpr int kBaseMin = 24, kBaseMax = 72;
constexpr int kOctaveLimit = 2;
constexpr int kSoft = 50, kNormal = 92, kAccent = 120;
constexpr const char* kLabelName[3] = {"FINGERS", "NOTES", "DEGREES"};

uint32_t NowMs() { return static_cast<uint32_t>(esp_timer_get_time() / 1000); }

struct State
{
    std::string chordText = kDefaultChord;
    Chord chord;
    std::vector<fg::Fingering> list;
    int pick = 0;
    fg::Hand hand = fg::Hand::Right;
    bool follow = true;
    int labels = 0;
    int base = 48;                           // the Exquis' lowest pad
    int octave = 0;                          // the keys'
    // the keys
    bool shift = false, fn = false, opt = false, alt = false;
    bool held[Keyboard::KEY_COUNT + 1] = {};
    uint8_t sent[Keyboard::KEY_COUNT + 1] = {};   // the note each playing key sent (0: none)
    std::vector<uint8_t> sounded;            // the fingering, while space holds it
    // what is played
    std::string playing;                     // the chord held now, named
    uint32_t heldSince = 0;
    std::string heldName;
    // typing a chord
    bool editing = false;
    std::string draft;
    char toast[48] = {};
    uint32_t toastUntil = 0;
};

void Say(State& s, const char* text, uint32_t ms = 2500)
{
    std::snprintf(s.toast, sizeof s.toast, "%s", text);
    s.toastUntil = NowMs() + ms;
}

std::string Ascii(const std::string& s);

/** The chord's pitch classes, root first, without repeats (a slash chord's bass is one of them). */
std::vector<int> PcsOf(const Chord& c)
{
    std::vector<int> pcs;
    for (int pc : c.pcs)
        if (std::find(pcs.begin(), pcs.end(), learner::mod12(pc)) == pcs.end()) pcs.push_back(learner::mod12(pc));
    return pcs;
}

void Suggest(State& s)
{
    const int64_t t0 = esp_timer_get_time();
    s.list = fg::suggest(PcsOf(s.chord), s.base, s.hand, kSuggestions);
    s.pick = 0;
    ESP_LOGI(kTag, "%s on base %d, %s hand: %d fingerings in %u us, best %.1f", Ascii(s.chord.symbol).c_str(), s.base,
             s.hand == fg::Hand::Right ? "right" : "left", static_cast<int>(s.list.size()),
             static_cast<unsigned>(esp_timer_get_time() - t0), s.list.empty() ? 0.0 : s.list[0].score);
}

bool SetChord(State& s, const std::string& text)
{
    Chord c;
    if (!learner::parseChordToken(learner::text::trim(text), c) || c.pcs.empty()) return false;
    s.chordText = learner::text::trim(text);
    s.chord = c;
    Suggest(s);
    return true;
}

// ---- Settings ----------------------------------------------------------------------------------------------------

void Save(const State& s)
{
    if (!Storage::IsMounted()) return;
    Storage::SettingsFile& f = Storage::AppSettings();
    f.SetString("chord", s.chordText);
    f.SetInt("hand", s.hand == fg::Hand::Right ? 1 : 0);
    f.SetInt("follow", s.follow ? 1 : 0);
    f.SetInt("labels", s.labels);
    f.SetInt("base", s.base);
    f.SetInt("octave", s.octave);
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
        s.chordText = f.GetString("chord", kDefaultChord);
        s.hand = f.GetInt("hand", 1, 0, 1) ? fg::Hand::Right : fg::Hand::Left;
        s.follow = f.GetInt("follow", 1, 0, 1) != 0;
        s.labels = f.GetInt("labels", 0, 0, 2);
        s.base = f.GetInt("base", 48, kBaseMin, kBaseMax);
        s.octave = f.GetInt("octave", 0, -kOctaveLimit, kOctaveLimit);
    }
    if (!SetChord(s, s.chordText)) SetChord(s, kDefaultChord);
}

// ---- Names -------------------------------------------------------------------------------------------------------

constexpr const char* kPcName[12] = {"C", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"};
constexpr const char* kDegree[12] = {"1", "b2", "2", "b3", "3", "4", "b5", "5", "#5", "6", "b7", "7"};

/** A quality's key as a chord symbol shows it. */
std::string Suffix(const char* key)
{
    static const char* const kShown[][2] = {{"maj", ""}, {"min", "m"}, {"min7", "m7"}, {"minMaj7", "mMaj7"}, {"min9", "m9"},
                                             {"min11", "m11"}, {"min13", "m13"}, {"dim7", "o7"}, {"dim", "o"}, {"aug", "+"}};
    for (const auto& k : kShown)
        if (std::strcmp(key, k[0]) == 0) return k[1];
    return key;
}

/** The chord the notes held make, named from the lowest when it can be ("C6", not "Am7/C"), the common qualities
 *  first; an empty name for fewer than two pitch classes or none that fits. */
struct Held
{
    std::string name;
    Chord chord;    // the same, as the chord reader would give it: root first
    int classes = 0;
};

Held NameHeld(const std::vector<int>& notes)
{
    Held h;
    if (notes.empty()) return h;
    int mask = 0, bass = 127;
    for (int n : notes) { mask |= 1 << (n % 12); bass = std::min(bass, n); }
    h.classes = __builtin_popcount(mask);
    if (h.classes < 2) return h;
    std::vector<int> roots = {bass % 12};
    for (int i = 1; i < 12; ++i)
        if (mask & (1 << ((bass + i) % 12))) roots.push_back((bass + i) % 12);
    static const char* const kCommon[] = {"maj", "min", "7", "maj7", "min7", "6", "m6", "dim", "aug", "dim7", "m7b5", "sus4",
                                          "sus2", "7sus4", "9", "maj9", "min9", "minMaj7", "aug7", "5"};
    auto fits = [&](const learner::tables::Quality& q, int root) {
        int m = 0;
        for (int i = 0; i < q.count; ++i) m |= 1 << learner::mod12(root + q.pcs[i]);
        return m == mask;
    };
    auto name = [&](const learner::tables::Quality& q, int root) {
        h.name = std::string(kPcName[root]) + Suffix(q.key);
        if (root != bass % 12) h.name += std::string("/") + kPcName[bass % 12];
        h.chord.symbol = h.name;
        h.chord.rootPc = root;
        for (int i = 0; i < q.count; ++i) h.chord.pcs.push_back(learner::mod12(root + q.pcs[i]));
        return h;
    };
    for (int root : roots)
        for (const char* key : kCommon)
            for (const auto& q : learner::tables::kQualities)
                if (std::strcmp(q.key, key) == 0 && fits(q, root)) return name(q, root);
    for (int root : roots)
        for (const auto& q : learner::tables::kQualities)
            if (fits(q, root)) return name(q, root);
    return h;
}

// ---- The keys ----------------------------------------------------------------------------------------------------

/** The note a playing key sounds, or -1: the Exquis layout on the q, a and z rows, the z row's z on the octave's C. */
int KeyNote(const State& s, int x, int y)
{
    const bool playing = (y == 1 && x >= 1 && x <= 13) || (y == 2 && x >= 2 && x <= 12) || (y == 3 && x >= 3 && x <= 12);
    if (!playing) return -1;
    const int note = 48 + 12 * s.octave + (x - 3) + 4 * (3 - y) + (s.shift ? 1 : 0);
    return note >= 0 && note < 128 ? note : -1;
}

void ReleaseKey(State& s, int number)
{
    if (s.sent[number]) audio::Play(0x80, s.sent[number], 0);
    s.sent[number] = 0;
}

void ReleaseAllKeys(State& s)
{
    for (int n = 1; n <= static_cast<int>(Keyboard::KEY_COUNT); ++n) ReleaseKey(s, n);
}

void SoundFingering(State& s, bool on)
{
    for (uint8_t n : s.sounded) audio::Play(0x80, n, 0);
    s.sounded.clear();
    if (!on || s.list.empty()) return;
    for (const auto& p : s.list[s.pick].positions)
        if (p.midiNote >= 0 && p.midiNote < 128)
        {
            audio::Play(0x90, static_cast<uint8_t>(p.midiNote), kNormal);
            s.sounded.push_back(static_cast<uint8_t>(p.midiNote));
        }
}

void Typing(State& s, int number)
{
    if (number == Keyboard::kKeyEsc) { s.editing = false; Say(s, "KEPT THE CHORD"); return; }
    if (number == Keyboard::kKeyShift) { s.shift = true; return; }
    if (number == Keyboard::kKeyDel) { if (!s.draft.empty()) s.draft.pop_back(); return; }
    if (number == Keyboard::kKeyOk || number == Keyboard::kKeyTab)
    {
        if (!SetChord(s, s.draft)) { Say(s, "NOT A CHORD I KNOW"); return; }
        s.editing = false;
        Save(s);
        return;
    }
    const char c = Keyboard::Typed(number, s.shift);
    if (c != 0 && s.draft.size() < 24) s.draft += c;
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
    case Keyboard::kKeyCtrl: case Keyboard::kKeyOk: return;
    case Keyboard::kKeySpace: SoundFingering(s, true); return;
    case Keyboard::kKeyEsc: ReleaseAllKeys(s); s.sounded.clear(); audio::Panic(); return;
    case Keyboard::kKeyTab:
        ReleaseAllKeys(s);
        s.editing = true;
        s.draft = s.chordText;
        return;
    case Keyboard::kKeyDel: return;
    default: break;
    }

    if (at.y == 0)
    {
        char text[48] = {};
        if (s.fn && at.x >= 1 && at.x <= clair::kSoundCount)
        {
            audio::SetPatch(at.x - 1);
            std::snprintf(text, sizeof text, "SOUND: %s", clair::soundName(at.x - 1));
            Say(s, text);
            Save(s);
            return;
        }
        const int n = static_cast<int>(s.list.size());
        switch (at.x)
        {
        case 1: case 2:
            if (n == 0) return;
            s.pick = (s.pick + (at.x == 1 ? n - 1 : 1)) % n;
            std::snprintf(text, sizeof text, "FINGERING %d OF %d", s.pick + 1, n);
            break;
        case 3:
            s.hand = s.hand == fg::Hand::Right ? fg::Hand::Left : fg::Hand::Right;
            Suggest(s);
            std::snprintf(text, sizeof text, "%s HAND", s.hand == fg::Hand::Right ? "RIGHT" : "LEFT");
            break;
        case 4:
            s.follow = !s.follow;
            std::snprintf(text, sizeof text, "FOLLOW WHAT YOU PLAY: %s", s.follow ? "ON" : "OFF");
            break;
        case 5:
            s.labels = (s.labels + 1) % 3;
            std::snprintf(text, sizeof text, "LABELS: %s", kLabelName[s.labels]);
            break;
        case 6: case 7:
            Nudge(s.base, (at.x == 6 ? -1 : 1) * (s.shift ? 12 : 1), kBaseMin, kBaseMax);
            Suggest(s);
            std::snprintf(text, sizeof text, "LOWEST PAD %s%d", kPcName[s.base % 12], s.base / 12 - 1);
            break;
        case 11: case 12:
            Nudge(s.octave, at.x == 11 ? -1 : 1, -kOctaveLimit, kOctaveLimit);
            std::snprintf(text, sizeof text, "KEYS: OCTAVE %+d", s.octave);
            break;
        default: return;
        }
        Say(s, text);
        Save(s);
        return;
    }

    const int note = KeyNote(s, at.x, at.y);
    if (note < 0) return;
    ReleaseKey(s, number);
    audio::Play(0x90, static_cast<uint8_t>(note), static_cast<uint8_t>(s.alt ? kAccent : s.opt ? kSoft : kNormal));
    s.sent[number] = static_cast<uint8_t>(note);
}

void KeyUp(State& s, int number)
{
    ReleaseKey(s, number);
    if (number == Keyboard::kKeyShift) s.shift = false;
    else if (number == Keyboard::kKeyFn) s.fn = false;
    else if (number == Keyboard::kKeyOpt) s.opt = false;
    else if (number == Keyboard::kKeyAlt) s.alt = false;
    else if (number == Keyboard::kKeySpace) SoundFingering(s, false);
}

/** What is held now (keys and USB MIDI, not the fingering space sounds), named; with follow on, a chord held still
 *  for a fifth of a second becomes the one shown. */
void Hear(State& s)
{
    std::vector<int> notes;
    for (int n = 0; n < 128; ++n)
        if (audio::Sounding(n) && std::find(s.sounded.begin(), s.sounded.end(), n) == s.sounded.end()) notes.push_back(n);
    const Held held = NameHeld(notes);
    if (held.name != s.heldName) { s.heldName = held.name; s.heldSince = NowMs(); }
    if (!held.name.empty()) s.playing = held.name;
    else if (notes.empty()) s.playing.clear();
    if (s.follow && !held.name.empty() && held.classes >= 3 && NowMs() - s.heldSince > 200 && held.name != s.chordText)
    {
        s.chordText = held.name;
        s.chord = held.chord;
        Suggest(s);
        ESP_LOGI(kTag, "following: %s", held.name.c_str());
        Save(s);
    }
}

bool InChord(const State& s, int pc)
{
    for (int c : PcsOf(s.chord))
        if (c == pc) return true;
    return false;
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
        set(13, 2, 12);
        set(0, 0, 8);
        Keyboard::setLEDFrame(leds);
        return;
    }
    set(0, 0, 4);
    set(1, 0, 6); set(2, 0, 6);
    set(3, 0, s.hand == fg::Hand::Right ? 10 : 6);
    set(4, 0, s.follow ? 12 : 3);
    set(5, 0, 5);
    set(6, 0, s.base > kBaseMin ? 5 : 1);
    set(7, 0, s.base < kBaseMax ? 5 : 1);
    set(11, 0, s.octave > -kOctaveLimit ? 5 : 1);
    set(12, 0, s.octave < kOctaveLimit ? 5 : 1);
    set(0, 1, 6);
    set(0, 2, s.fn ? 15 : 3);
    set(1, 2, s.shift ? 15 : 3);
    set(1, 3, s.opt ? 15 : 4);
    set(2, 3, s.alt ? 15 : 4);
    set(13, 3, s.sounded.empty() ? 6 : 15);
    for (int y = 1; y <= 3; ++y)
        for (int x = 1; x <= 13; ++x)
        {
            const int note = KeyNote(s, x, y);
            if (note < 0) continue;
            const int pc = note % 12;
            set(x, y, lit(x, y) ? 15 : pc == s.chord.rootPc ? 10 : InChord(s, pc) ? 6 : 1);
        }
    Keyboard::setLEDFrame(leds);
}

// ---- The screen --------------------------------------------------------------------------------------------------

constexpr uint16_t Rgb(int r, int g, int b) { return static_cast<uint16_t>(((r & 0xF8) << 8) | ((g & 0xFC) << 3) | (b >> 3)); }

constexpr uint16_t kBackground = Rgb(14, 16, 22);
constexpr uint16_t kInk = Rgb(236, 236, 240);
constexpr uint16_t kDim = Rgb(120, 126, 140);
constexpr uint16_t kFaint = Rgb(40, 44, 56);
constexpr uint16_t kPad = Rgb(30, 34, 44);
constexpr uint16_t kAccentInk = Rgb(120, 200, 255);   // Exquisite's own
constexpr uint16_t kChordPad = Rgb(52, 70, 96);
constexpr uint16_t kRootPad = Rgb(72, 98, 136);
constexpr uint16_t kFinger[5] = {Rgb(255, 120, 110), Rgb(255, 190, 90), Rgb(130, 220, 120), Rgb(110, 190, 255), Rgb(200, 140, 255)};

alignas(4) uint16_t g_frame[Display::WIDTH * Display::HEIGHT];

void Fill(int x, int y, int w, int h, uint16_t c)
{
    const int x0 = std::max(0, x), y0 = std::max(0, y);
    const int x1 = std::min(Display::WIDTH, x + w), y1 = std::min(Display::HEIGHT, y + h);
    for (int row = y0; row < y1; ++row)
        for (int col = x0; col < x1; ++col) g_frame[row * Display::WIDTH + col] = c;
}

/** A pointy-sided hexagon (the Exquis turned on its side: flat top and bottom), `r` from centre to corner. */
void Hex(int cx, int cy, int r, uint16_t c)
{
    const int h = (r * 866 + 500) / 1000;   // half its height
    for (int dy = -h; dy <= h; ++dy)
    {
        const int half = r - (std::abs(dy) * r) / (2 * std::max(1, h));
        Fill(cx - half, cy + dy, 2 * half + 1, 1, c);
    }
}

void HexRing(int cx, int cy, int r, uint16_t c)
{
    const int h = (r * 866 + 500) / 1000;
    for (int dy = -h; dy <= h; ++dy)
    {
        const int half = r - (std::abs(dy) * r) / (2 * std::max(1, h));
        if (std::abs(dy) >= h - 1) Fill(cx - half, cy + dy, 2 * half + 1, 1, c);
        else { Fill(cx - half, cy + dy, 2, 1, c); Fill(cx + half - 1, cy + dy, 2, 1, c); }
    }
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

// The grid, turned a quarter to the right: the Exquis' rows run left to right (row 0, its lowest, at the left), its
// pads top to bottom, odd rows half a pad lower.
constexpr int kGridX = 12, kGridY = 20, kPitchY = 16, kPitchX = 14, kHexR = 8;

void PadCentre(int row, int col, int& x, int& y)
{
    x = kGridX + row * kPitchX;
    y = kGridY + col * kPitchY + (row % 2 ? kPitchY / 2 : 0);
}

void DrawGrid(const State& s)
{
    const fg::Fingering* f = s.list.empty() ? nullptr : &s.list[s.pick];
    for (int row = 0; row < fg::kRows; ++row)
        for (int col = 0; col < fg::rowLength(row); ++col)
        {
            int x, y;
            PadCentre(row, col, x, y);
            const int note = fg::midiNote(row, col, s.base), pc = note % 12;
            int finger = 0;
            if (f)
                for (const auto& p : f->positions)
                    if (p.row == row && p.col == col) finger = p.finger;
            const uint16_t fill = finger ? kFinger[finger - 1] : pc == s.chord.rootPc ? kRootPad : InChord(s, pc) ? kChordPad : kPad;
            Hex(x, y, kHexR - 1, fill);
            if (audio::Sounding(note)) HexRing(x, y, kHexR, kInk);
            char label[4] = {};
            if (s.labels == 0 && finger) std::snprintf(label, sizeof label, "%d", finger);
            else if (s.labels == 1) std::snprintf(label, sizeof label, "%s", kPcName[pc]);
            else if (s.labels == 2 && InChord(s, pc)) std::snprintf(label, sizeof label, "%s", kDegree[learner::mod12(pc - s.chord.rootPc)]);
            if (label[0])
            {
                const int w = TextWidth(label) - 1;
                Text(x - w / 2, y - 3, label, finger ? kBackground : InChord(s, pc) ? kInk : kDim);
            }
        }
}

void Draw(const State& s, bool usb)
{
    Fill(0, 0, Display::WIDTH, Display::HEIGHT, kBackground);
    char buffer[64];
    Text(6, 4, "EXQUISITE FINGERINGS", kAccentInk);
    Text(Display::WIDTH - 6 - TextWidth("USB"), 4, "USB", usb ? kAccentInk : kFaint);

    if (s.editing)
    {
        Text(6, 22, "TYPE A CHORD:", kDim);
        Fill(4, 33, Display::WIDTH - 8, 1, kAccentInk);
        std::string shown = s.draft + "_";
        Text(8, 40, shown.c_str(), kInk, 2);
        Fill(4, 58, Display::WIDTH - 8, 1, kAccentInk);
        Text(6, 66, "e.g. C  Am7  F#m7b5  Bbmaj9  G7/B", kDim);
        Text(6, 78, "ok KEEPS IT, esc KEEPS THE OLD ONE", kDim);
        return;
    }

    DrawGrid(s);

    // The panel at the right.
    const int px = 170;
    const std::string name = Ascii(s.chord.symbol);
    Text(px, 18, name.c_str(), kInk, name.size() <= 5 ? 2 : 1);
    std::string tones;
    for (int pc : PcsOf(s.chord)) tones += std::string(tones.empty() ? "" : " ") + kPcName[pc];
    Text(px, 36, tones.c_str(), kDim);
    if (s.list.empty()) Text(px, 50, "NO FINGERING", kDim);
    else
    {
        const auto& f = s.list[s.pick];
        std::snprintf(buffer, sizeof buffer, "%s %d/%d", s.hand == fg::Hand::Right ? "RIGHT" : "LEFT", s.pick + 1,
                      static_cast<int>(s.list.size()));
        Text(px, 50, buffer, kAccentInk);
        std::snprintf(buffer, sizeof buffer, "SCORE %d", static_cast<int>(std::lround(f.score)));
        Text(px, 61, buffer, kInk);
        std::snprintf(buffer, sizeof buffer, "SPAN %.1f", fg::span(f.positions));
        Text(px, 72, buffer, kDim);
        int x = px;
        for (const auto& p : f.positions)
        {
            std::snprintf(buffer, sizeof buffer, "%d", p.finger);
            Fill(x, 84, 9, 10, kFinger[p.finger - 1]);
            Text(x + 2, 85, buffer, kBackground);
            x += 11;
        }
    }
    Text(px, 100, s.follow ? "FOLLOWING" : "PLAYING", s.follow ? kAccentInk : kDim);
    Text(px, 111, s.playing.empty() ? "-" : s.playing.c_str(), s.playing.empty() ? kFaint : kInk);

    if (static_cast<int32_t>(NowMs() - s.toastUntil) < 0) Text(6, 124, s.toast, kInk);
    else
    {
        std::snprintf(buffer, sizeof buffer, "%s  LOW %s%d  KEYS %+d  %s", clair::soundName(audio::Patch()), kPcName[s.base % 12],
                      s.base / 12 - 1, s.octave, kLabelName[s.labels]);
        buffer[38] = 0;
        Text(6, 124, buffer, kDim);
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
    usb.product = "Exquisite Fingerings";
    usb.audio = true;           // the computer records the Cardenza, and can play through its speaker
    usb.keyboard = false;
    usb.consumer = false;
    if (!USB::Init(usb)) ESP_LOGW(kTag, "USB not started (no USB MIDI or audio)");

    const esp_app_desc_t* app = esp_app_get_description();

    static State state;
    Load(state);
    const bool sound = report.audio && audio::Start(LoadPatch());
    if (!sound) ESP_LOGE(kTag, "no audio output: the keys and the screen go on without sound");

    ESP_LOGI(kTag, "%s %s ready: %s", app->project_name, app->version, Ascii(state.chord.symbol).c_str());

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
        if (!state.editing) Hear(state);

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
