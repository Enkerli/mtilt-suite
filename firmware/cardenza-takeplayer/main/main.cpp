// SPDX-License-Identifier: CC0-1.0
// The Take Player for the Cardenza: every take the suite's pieces kept, played on the device. Takes come from the
// SD card (MTILT/Takes, copied from a computer's ~/Music/MTILT/Takes, or Takes) and from the firmware itself (the
// suite's sample takes, so it plays with no card). A take plays with its notes on the screen, its MIDI out over USB
// (and through Clair), and its recordings (the piece's own sound, Cushion's wet and dry, a group's stems) streamed
// from the card. Rate it and the rating is written into the take's curation.json, as the Take Player on a computer
// writes it; lend the card to the computer over the same cable to copy takes on and off.
//
// The take format is LIBRARY_SPEC §8, read by plugins/takeplayer-dpf/core/TakeFile.hpp (checked against the Take
// Player's own pages).
//
// The keys (keyboard/legends.h; HOME stays the system menu's):
//   the list    ; . (up, down) a take        ok  play it          r  look again        d  lend the card to the computer
//   the player  space  play, pause           , /  back, on 5 s (shift: 1 s)            ; .  the take before, after
//               h      hear: each recording, then Clair          l  loop               1-5  rate, 0 no rating
//               esc    back to the list      fn + 1..6 Clair's six sounds
// USB MIDI in plays Clair, to play along.

#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstring>
#include <ctime>
#include <string>
#include <vector>

#include <esp_app_desc.h>
#include <esp_heap_caps.h>
#include <esp_log.h>
#include <esp_timer.h>
#include <unistd.h>

#include "cardenzaHAL.h"
#include "display/display.h"
#include "display/presenter.h"
#include "keyboard/keyboard.h"
#include "keyboard/led_light.h"
#include "keyboard/legends.h"
#include "storage/files.h"
#include "storage/settings_file.h"
#include "storage/storage.h"
#include "usb/drive.h"
#include "usb/usb.h"

#include "Clair.hpp"
#include "TakeFile.hpp"
#include "audio.h"
#include "font5x7.h"
#include "CardTask.hpp"

extern const uint8_t kBuiltinStart[] asm("_binary_builtin_takes_bin_start");
extern const uint8_t kBuiltinEnd[] asm("_binary_builtin_takes_bin_end");

namespace {

namespace Display = CardenzaHAL::Display;
namespace Keyboard = CardenzaHAL::Keyboard;
namespace Storage = CardenzaHAL::Storage;
namespace Files = CardenzaHAL::Storage::Files;
namespace USB = CardenzaHAL::USB;
namespace audio = takeplayer::audio;
namespace tf = takefile;

constexpr char kTag[] = "takeplayer";
constexpr const char* kRoots[] = {"/sdcard/MTILT/Takes", "/sdcard/Takes"};
constexpr int kMaxTakes = 300;
constexpr size_t kMaxFileBytes = 8u << 20;   // a manifest or a MIDI file read whole

uint32_t NowMs() { return static_cast<uint32_t>(esp_timer_get_time() / 1000); }

// ---- The takes built in ------------------------------------------------------------------------------------------

struct Packed
{
    std::string path;   // under Takes: "<piece>/<folder>/<file>"
    const uint8_t* data;
    size_t size;
};

std::vector<Packed> g_packed;

void Unpack()
{
    const uint8_t* p = kBuiltinStart;
    const uint8_t* end = kBuiltinEnd;
    if (end - p < 7 || std::memcmp(p, "TAKES1\n", 7) != 0) return;
    p += 7;
    while (p < end)
    {
        const uint8_t* z = static_cast<const uint8_t*>(std::memchr(p, 0, end - p));
        if (!z || end - z < 5) break;
        Packed f;
        f.path.assign(reinterpret_cast<const char*>(p), z - p);
        const uint32_t size = uint32_t(z[1]) | (uint32_t(z[2]) << 8) | (uint32_t(z[3]) << 16) | (uint32_t(z[4]) << 24);
        f.data = z + 5;
        f.size = size;
        if (f.data + size > end) break;
        g_packed.push_back(f);
        p = f.data + size;
    }
}

const Packed* FindPacked(const std::string& path)
{
    for (const Packed& f : g_packed)
        if (f.path == path) return &f;
    return nullptr;
}

// ---- The library ------------------------------------------------------------------------------------------------

struct Entry
{
    bool builtin = false;
    std::string dir;                  // the folder's full path on the card, or its path in the built-in takes
    std::vector<std::string> names;   // its files (lanes/x, state/x)
    tf::Take take;
    std::string sortKey;
};

bool ReadFile(const Entry& e, const std::string& name, std::string& out)
{
    if (e.builtin)
    {
        const Packed* f = FindPacked(e.dir + "/" + name);
        if (!f) return false;
        out.assign(reinterpret_cast<const char*>(f->data), f->size);
        return true;
    }
    return Files::ReadAtomic(e.dir + "/" + name, out, kMaxFileBytes) == Storage::Error::None;
}

struct State
{
    std::vector<Entry> takes;
    int selected = 0, top = 0;
    bool playing = false;               // the player screen (else the list)
    int open = -1;                      // the take loaded
    tf::Midi midi;                      // its notes, all parts
    std::vector<std::string> parts;
    audio::Program program;
    std::vector<audio::Sound> sounds;   // its recordings that open
    std::vector<std::string> soundNames;
    int hear = 0;                       // index into sounds; sounds.size(): Clair
    bool loop = false;
    double length = 0;
    bool shift = false, fn = false;
    bool held[Keyboard::KEY_COUNT + 1] = {};
    bool lent = false;
    int fromCard = 0;
    char toast[56] = {};
    uint32_t toastUntil = 0;
};

void Say(State& s, const char* text, uint32_t ms = 2500)
{
    std::snprintf(s.toast, sizeof s.toast, "%s", text);
    s.toastUntil = NowMs() + ms;
}

void AddTake(State& s, Entry&& e)
{
    const size_t slash = e.dir.find_last_of('/');
    const std::string folder = slash == std::string::npos ? e.dir : e.dir.substr(slash + 1);
    if (!tf::readTake(folder, e.names, [&](const std::string& n, std::string& out) { return ReadFile(e, n, out); }, e.take)) return;
    e.sortKey = e.take.when.empty() ? folder : e.take.when;
    s.takes.push_back(std::move(e));
}

void ScanCard(State& s, const std::string& dir, int depth)
{
    if (static_cast<int>(s.takes.size()) >= kMaxTakes) return;
    std::vector<Files::Entry> entries;
    if (Files::List(dir, entries) != Storage::Error::None) return;
    std::vector<std::string> names, folders;
    for (const auto& en : entries)
    {
        if (en.unreadableName) continue;
        (en.folder ? folders : names).push_back(en.name);
    }
    const size_t slash = dir.find_last_of('/');
    const std::string folder = dir.substr(slash + 1);
    if (depth > 0 && tf::isTakeFolder(folder, names))
    {
        for (const char* sub : {"lanes", "state"})
            if (std::find(folders.begin(), folders.end(), sub) != folders.end())
            {
                std::vector<Files::Entry> more;
                if (Files::List(dir + "/" + sub, more) == Storage::Error::None)
                    for (const auto& m : more)
                        if (!m.folder && !m.unreadableName) names.push_back(std::string(sub) + "/" + m.name);
            }
        Entry e;
        e.dir = dir;
        e.names = std::move(names);
        AddTake(s, std::move(e));
        return;
    }
    if (depth >= 3) return;
    for (const auto& f : folders) ScanCard(s, dir + "/" + f, depth + 1);
}

void Scan(State& s)
{
    const int64_t t0 = esp_timer_get_time();
    s.takes.clear();
    if (Storage::IsMounted())
        for (const char* root : kRoots) ScanCard(s, root, 0);
    s.fromCard = static_cast<int>(s.takes.size());
    // the built-in takes: their folders are the first two parts of each path
    std::vector<std::string> dirs;
    for (const Packed& f : g_packed)
    {
        const size_t a = f.path.find('/'), b = a == std::string::npos ? a : f.path.find('/', a + 1);
        if (b == std::string::npos) continue;
        const std::string dir = f.path.substr(0, b);
        if (std::find(dirs.begin(), dirs.end(), dir) == dirs.end()) dirs.push_back(dir);
    }
    for (const auto& dir : dirs)
    {
        Entry e;
        e.builtin = true;
        e.dir = dir;
        for (const Packed& f : g_packed)
            if (f.path.compare(0, dir.size() + 1, dir + "/") == 0) e.names.push_back(f.path.substr(dir.size() + 1));
        AddTake(s, std::move(e));
    }
    std::stable_sort(s.takes.begin(), s.takes.begin() + s.fromCard, [](const Entry& a, const Entry& b) { return a.sortKey > b.sortKey; });
    s.selected = std::min(s.selected, std::max(0, static_cast<int>(s.takes.size()) - 1));
    ESP_LOGI(kTag, "%d takes on the card, %d built in, found in %u ms", s.fromCard, static_cast<int>(s.takes.size()) - s.fromCard,
             static_cast<unsigned>((esp_timer_get_time() - t0) / 1000));
}

// ---- Opening a take ----------------------------------------------------------------------------------------------

bool OpenSound(const Entry& e, const tf::Sound& snd, audio::Sound& out)
{
    out = audio::Sound();
    out.start = snd.start;
    if (e.builtin)
    {
        const Packed* f = FindPacked(e.dir + "/" + snd.file);
        if (!f || !tf::readWavHeader(f->data, std::min<size_t>(f->size, 8192), f->size, out.wav)) return false;
        out.memory = f->data;
        return true;
    }
    const std::string path = e.dir + "/" + snd.file;
    if (path.size() >= sizeof out.path) return false;
    uint64_t size = 0;
    if (Files::Stat(path, &size) != Files::Kind::File) return false;
    const int fd = Files::OpenForReading(path);
    if (fd < 0) return false;
    static uint8_t head[8192];
    const ssize_t n = read(fd, head, sizeof head);
    close(fd);
    if (n <= 0 || !tf::readWavHeader(head, size_t(n), size, out.wav)) return false;
    std::snprintf(out.path, sizeof out.path, "%s", path.c_str());
    return true;
}

void Hear(State& s)
{
    const bool clair = s.hear >= static_cast<int>(s.sounds.size());
    audio::Hear(clair ? audio::Sound() : s.sounds[s.hear], clair);
}

void Open(State& s, int index)
{
    const int64_t t0 = esp_timer_get_time();
    audio::Load(nullptr);   // the audio task lets go of the last take before it is replaced
    s.open = index;
    const Entry& e = s.takes[index];
    const tf::Take& t = e.take;
    s.midi = tf::Midi();
    s.parts.clear();
    s.program.events.clear();
    std::string bytes, error;
    if (!t.midi.empty() && ReadFile(e, t.midi, bytes))
    {
        if (!tf::parseMidi(reinterpret_cast<const uint8_t*>(bytes.data()), bytes.size(), s.midi, &error))
            ESP_LOGW(kTag, "%s: %s", t.midi.c_str(), error.c_str());
        s.parts = s.midi.parts;
        if (s.parts.empty()) s.parts.push_back(t.piece.empty() ? std::string("Notes") : tf::pieceName(t.piece));
    }
    // a group's members: their MIDI as more parts
    for (const auto& x : t.extraMidi)
    {
        tf::Midi m;
        if (!ReadFile(e, x.file, bytes) || !tf::parseMidi(reinterpret_cast<const uint8_t*>(bytes.data()), bytes.size(), m)) continue;
        const int base = static_cast<int>(s.parts.size());
        if (m.parts.empty()) s.parts.push_back(x.name);
        else for (const auto& p : m.parts) s.parts.push_back(x.name + " " + p);
        for (auto n : m.notes) { n.part += base; s.midi.notes.push_back(n); }
        for (auto c : m.breath) { c.part = c.part < 0 ? -1 : c.part + base; s.midi.breath.push_back(c); }
        s.midi.events.insert(s.midi.events.end(), m.events.begin(), m.events.end());
        s.midi.duration = std::max(s.midi.duration, m.duration);
        s.midi.last = std::max(s.midi.last, m.last);
    }
    std::stable_sort(s.midi.notes.begin(), s.midi.notes.end(), [](const tf::Note& a, const tf::Note& b) { return a.t < b.t; });
    std::stable_sort(s.midi.events.begin(), s.midi.events.end(), [](const tf::Event& a, const tf::Event& b) { return a.t < b.t; });
    for (const auto& ev : s.midi.events) s.program.events.push_back({ev.t, {ev.bytes[0], ev.bytes[1], ev.bytes[2]}, ev.size});

    s.sounds.clear();
    s.soundNames.clear();
    double length = std::max({t.seconds, s.midi.duration, s.midi.last});
    for (const auto& snd : t.sounds)
    {
        audio::Sound a;
        if (!OpenSound(e, snd, a)) { ESP_LOGW(kTag, "%s: not a WAV this plays", snd.file.c_str()); continue; }
        s.sounds.push_back(a);
        s.soundNames.push_back(snd.name);
        length = std::max(length, snd.start + a.wav.seconds());
    }
    s.length = length;
    s.program.length = length;
    s.hear = 0;   // the take's main sound, else Clair
    audio::Load(&s.program);
    Hear(s);
    ESP_LOGI(kTag, "opened %s: %d notes, %d parts, %d recordings, %.1f s, in %u ms", e.dir.c_str(), static_cast<int>(s.midi.notes.size()),
             static_cast<int>(s.parts.size()), static_cast<int>(s.sounds.size()), length, static_cast<unsigned>((esp_timer_get_time() - t0) / 1000));
}

// ---- Rating ------------------------------------------------------------------------------------------------------

void Rate(State& s, int rating)
{
    if (s.open < 0) return;
    Entry& e = s.takes[s.open];
    if (e.builtin) { Say(s, "A BUILT-IN TAKE: NOTHING TO WRITE TO"); return; }
    tf::Curation c = e.take.curation;
    c.rating = rating;
    const std::time_t now = std::time(nullptr);
    char when[32] = {};
    if (now > 1767225600)   // 2026-01-01: the clock was set (by the community's presence service)
    {
        std::tm utc;
        gmtime_r(&now, &utc);
        std::strftime(when, sizeof when, "%Y-%m-%dT%H:%M:%SZ", &utc);
    }
    c.updatedAt = when;
    const Storage::Error error = Files::WriteAtomic(e.dir + "/curation.json", tf::curationText(c));
    if (error != Storage::Error::None) { Say(s, Storage::Describe(error)); return; }
    c.found = true;
    e.take.curation = c;
    if (std::find(e.names.begin(), e.names.end(), "curation.json") == e.names.end()) e.names.push_back("curation.json");
    char text[48];
    if (rating) std::snprintf(text, sizeof text, "RATED %d: WRITTEN TO THE TAKE", rating);
    else std::snprintf(text, sizeof text, "NO RATING");
    Say(s, text);
}

// ---- Lending the card --------------------------------------------------------------------------------------------

void Lend(State& s)
{
    if (!Storage::IsMounted()) { Say(s, "NO SD CARD"); return; }
    audio::Play(false);
    audio::Load(nullptr);
    s.open = -1;
    s.playing = false;
    audio::CloseFiles(true);
    if (USB::Drive::Share(3000)) { s.lent = true; Say(s, "THE CARD IS THE COMPUTER'S: EJECT IT THERE", 4000); }
    else
    {
        audio::CloseFiles(false);
        const auto st = USB::Drive::GetStatus();
        char text[56];
        std::snprintf(text, sizeof text, "NOT LENT: %s", USB::Drive::ReasonName(st.reason));
        Say(s, text, 4000);
    }
}

void CheckLent(State& s)
{
    if (!s.lent || Storage::LentToComputer()) return;
    if (USB::Drive::GetStatus().state == USB::Drive::State::Off || USB::Drive::GetStatus().state == USB::Drive::State::Failed)
    {
        s.lent = false;
        audio::CloseFiles(false);
        Scan(s);
        char text[48];
        std::snprintf(text, sizeof text, "THE CARD IS BACK: %d TAKES", s.fromCard);
        Say(s, text);
    }
}

// ---- The keys ----------------------------------------------------------------------------------------------------

void Settings(const State& s)
{
    if (!Storage::IsMounted()) return;
    Storage::SettingsFile& f = Storage::AppSettings();
    f.SetInt("patch", audio::Patch());
    f.SetInt("loop", s.loop ? 1 : 0);
}

void Select(State& s, int to)
{
    const int n = static_cast<int>(s.takes.size());
    if (n == 0) return;
    s.selected = (to % n + n) % n;
}

void KeyDown(State& s, int number)
{
    const auto at = Keyboard::KeyPosition(number);
    switch (number)
    {
    case Keyboard::kKeyShift: s.shift = true; return;
    case Keyboard::kKeyFn: s.fn = true; return;
    default: break;
    }
    if (s.fn && at.y == 0 && at.x >= 1 && at.x <= clair::kSoundCount)
    {
        audio::SetPatch(at.x - 1);
        char text[48];
        std::snprintf(text, sizeof text, "CLAIR: %s", clair::soundName(at.x - 1));
        Say(s, text);
        return;
    }
    if (s.lent)
    {
        if (number == Keyboard::kKeyEsc || number == Keyboard::kKeyOk) { USB::Drive::Stop(3000); CheckLent(s); }
        return;
    }
    const char c = Keyboard::Typed(number, false);
    if (!s.playing)
    {
        if (number == Keyboard::kKeyUp) Select(s, s.selected - 1);
        else if (number == Keyboard::kKeyDown) Select(s, s.selected + 1);
        else if (number == Keyboard::kKeyOk || number == Keyboard::kKeySpace)
        {
            if (s.takes.empty()) return;
            Open(s, s.selected);
            s.playing = true;
            audio::SetLoop(s.loop);
            audio::Play(true);
        }
        else if (c == 'r') { Scan(s); Say(s, "LOOKED AGAIN"); }
        else if (c == 'd') Lend(s);
        return;
    }
    const double pos = audio::Position();
    const double step = s.shift ? 1 : 5;
    if (number == Keyboard::kKeyEsc) { audio::Play(false); s.playing = false; }
    else if (number == Keyboard::kKeySpace) audio::Play(!audio::Playing());
    else if (number == Keyboard::kKeyLeft) audio::Seek(pos - step);
    else if (number == Keyboard::kKeyRight) audio::Seek(pos + step);
    else if (number == Keyboard::kKeyUp || number == Keyboard::kKeyDown)
    {
        Select(s, s.selected + (number == Keyboard::kKeyUp ? -1 : 1));
        Open(s, s.selected);
        audio::SetLoop(s.loop);
        audio::Play(true);
    }
    else if (c == 'h')
    {
        s.hear = (s.hear + 1) % (static_cast<int>(s.sounds.size()) + 1);
        Hear(s);
        char text[56];
        std::snprintf(text, sizeof text, "HEAR: %s", s.hear < static_cast<int>(s.sounds.size()) ? s.soundNames[s.hear].c_str() : "CLAIR PLAYS THE MIDI");
        Say(s, text);
    }
    else if (c == 'l')
    {
        s.loop = !s.loop;
        audio::SetLoop(s.loop);
        Say(s, s.loop ? "LOOP ON" : "LOOP OFF");
        Settings(s);
    }
    else if (c >= '0' && c <= '5') Rate(s, c - '0');
}

void KeyUp(State& s, int number)
{
    if (number == Keyboard::kKeyShift) s.shift = false;
    else if (number == Keyboard::kKeyFn) { s.fn = false; Settings(s); }
}

void Lights(const State& s)
{
    Keyboard::LedFrame leds{};
    auto set = [&](int x, int y, int perceived) { leds[y * Keyboard::LED_COLUMNS + x] = Keyboard::Light::PerceivedToLevel(perceived); };
    const int arrows[4][2] = {{11, 2}, {11, 3}, {10, 3}, {12, 3}};   // ; . , /
    for (const auto& a : arrows) set(a[0], a[1], 6);
    set(13, 2, 8);   // ok
    set(0, 0, 4);    // esc
    set(13, 3, s.playing && audio::Playing() ? 15 : 5);   // space
    if (s.playing)
    {
        const int rating = s.open >= 0 ? s.takes[s.open].take.curation.rating : 0;
        for (int x = 1; x <= 5; ++x) set(x, 0, x <= rating ? 12 : 2);
        set(10, 0, 2);   // 0
        set(6, 2, 6);    // h
        set(9, 2, s.loop ? 12 : 3);   // l
    }
    else
    {
        set(4, 1, 6);   // r
        set(4, 2, 6);   // d
    }
    Keyboard::setLEDFrame(leds);
}

// ---- The screen --------------------------------------------------------------------------------------------------

constexpr uint16_t Rgb(int r, int g, int b) { return static_cast<uint16_t>(((r & 0xF8) << 8) | ((g & 0xFC) << 3) | (b >> 3)); }

constexpr uint16_t kBackground = Rgb(18, 14, 20);
constexpr uint16_t kInk = Rgb(238, 232, 236);
constexpr uint16_t kDim = Rgb(128, 116, 128);
constexpr uint16_t kFaint = Rgb(50, 42, 52);
constexpr uint16_t kEmptyStar = Rgb(76, 66, 80);   // still seen on a kFaint row
constexpr uint16_t kAccent = Rgb(255, 150, 110);   // the Take Player's own
constexpr uint16_t kStar = Rgb(255, 205, 90);
constexpr uint16_t kPartInk[6] = {Rgb(255, 150, 110), Rgb(120, 200, 255), Rgb(150, 225, 130), Rgb(220, 150, 255),
                                  Rgb(255, 210, 100), Rgb(120, 230, 210)};

alignas(4) uint16_t g_frame[Display::WIDTH * Display::HEIGHT];

void Fill(int x, int y, int w, int h, uint16_t c)
{
    const int x0 = std::max(0, x), y0 = std::max(0, y);
    const int x1 = std::min(Display::WIDTH, x + w), y1 = std::min(Display::HEIGHT, y + h);
    for (int row = y0; row < y1; ++row)
        for (int col = x0; col < x1; ++col) g_frame[row * Display::WIDTH + col] = c;
}

/** Text in the 5x7 font; anything it cannot show (accents, other scripts) as '?', one per character. */
int Text(int x, int y, const char* s, uint16_t c, int scale = 1, int maxChars = 1000)
{
    int pen = x, count = 0;
    for (; *s && count < maxChars; ++s)
    {
        const unsigned char u = static_cast<unsigned char>(*s);
        if ((u & 0xC0) == 0x80) continue;   // the rest of a UTF-8 character
        const font5x7::Glyph& g = font5x7::Find(u < 0x80 ? *s : '?');
        for (int row = 0; row < font5x7::kHeight; ++row)
            for (int col = 0; col < font5x7::kWidth; ++col)
                if (g.rows[row][col] == '#') Fill(pen + col * scale, y + row * scale, scale, scale, c);
        pen += font5x7::kAdvance * scale;
        ++count;
    }
    return pen - x;
}

/** A five-pointed star, 7 pixels. */
void Star(int x, int y, bool on)
{
    static const char* const kRows[7] = {"...#...", "...#...", "#######", ".#####.", "..###..", ".##.##.", "##...##"};
    for (int r = 0; r < 7; ++r)
        for (int c = 0; c < 7; ++c)
            if (kRows[r][c] == '#') Fill(x + c, y + r, 1, 1, on ? kStar : kEmptyStar);
}

void Stars(int x, int y, int rating)
{
    for (int i = 0; i < 5; ++i) Star(x + i * 8, y, i < rating);
}

// piece ids come lowercase from folders ("frankensax"): show them capitalized
std::string Cap(std::string t)
{
    if (!t.empty() && t[0] >= 'a' && t[0] <= 'z') t[0] = static_cast<char>(t[0] - 32);
    return t;
}

std::string Clock(double s)
{
    char b[16];
    const int t = static_cast<int>(s);
    std::snprintf(b, sizeof b, "%d:%02d", t / 60, t % 60);
    return b;
}

void DrawList(const State& s)
{
    char buffer[64];
    Text(6, 4, "TAKE PLAYER", kAccent);
    std::snprintf(buffer, sizeof buffer, "CARD %d  BUILT IN %d", s.fromCard, static_cast<int>(s.takes.size()) - s.fromCard);
    Text(Display::WIDTH - 6 - static_cast<int>(std::strlen(buffer)) * font5x7::kAdvance, 4, Storage::IsMounted() ? buffer : "NO CARD", kDim);
    if (s.takes.empty()) { Text(6, 40, "NO TAKES", kDim); return; }
    constexpr int kRows = 9, kRowH = 11, kY = 16;
    const int top = std::max(0, std::min(s.selected - kRows / 2, static_cast<int>(s.takes.size()) - kRows));
    for (int i = 0; i < kRows && top + i < static_cast<int>(s.takes.size()); ++i)
    {
        const int k = top + i, y = kY + i * kRowH;
        const Entry& e = s.takes[k];
        const bool on = k == s.selected;
        if (on) Fill(2, y - 2, Display::WIDTH - 4, kRowH, kFaint);
        Stars(6, y, e.take.curation.rating);
        Text(50, y, Cap(e.take.title).c_str(), on ? kInk : e.builtin ? kDim : Rgb(200, 192, 200), 1, 24);
        if (e.take.seconds > 0) Text(Display::WIDTH - 6 - 5 * font5x7::kAdvance, y, Clock(e.take.seconds).c_str(), kDim);
        else if (e.builtin) Text(Display::WIDTH - 6 - 2 * font5x7::kAdvance, y, "IN", kFaint);
    }
}

void DrawPlayer(const State& s)
{
    char buffer[64];
    const Entry& e = s.takes[s.open];
    const double pos = audio::Position();
    Text(6, 4, Cap(e.take.title).c_str(), kInk, 1, 28);
    Stars(Display::WIDTH - 46, 4, e.take.curation.rating);

    // the roll: the whole take when short, else 20 s around the cursor
    const int x0 = 4, y0 = 22, w = Display::WIDTH - 8, h = 74;
    Fill(x0, y0, w, h, Rgb(24, 20, 28));
    const double window = s.length <= 30 ? std::max(1.0, s.length) : 20;
    const double from = s.length <= 30 ? 0 : std::max(0.0, std::min(pos - window / 3, s.length - window));
    int lo = 127, hi = 0;
    for (const auto& n : s.midi.notes) { lo = std::min(lo, n.n); hi = std::max(hi, n.n); }
    if (hi - lo < 24) { const int mid = (lo + hi) / 2; lo = mid - 12; hi = mid + 12; }
    auto X = [&](double t) { return x0 + static_cast<int>((t - from) / window * w); };
    for (const auto& n : s.midi.notes)
    {
        if (n.end < from || n.t > from + window) continue;
        const int px = std::max(x0, X(n.t)), pw = std::max(2, std::min(x0 + w, X(n.end)) - px);
        const int py = y0 + h - 4 - (n.n - lo) * (h - 8) / std::max(1, hi - lo);
        const bool now = pos >= n.t && pos < n.end && audio::Playing();
        Fill(px, py, pw, 2, now ? kInk : kPartInk[n.part % 6]);
    }
    for (const auto& b : s.midi.breath)   // breath along the bottom
        if (b.t >= from && b.t <= from + window) Fill(X(b.t), y0 + h - 1 - b.v * 10 / 127, 1, 1, kDim);
    for (const auto& m : s.midi.markers)
        if (m.t >= from && m.t <= from + window)
        {
            Fill(X(m.t), y0, 1, 4, kDim);
            Text(X(m.t) + 3, y0 + 1, m.text.c_str(), kDim, 1, 8);
        }
    if (pos >= from && pos <= from + window) Fill(X(pos), y0, 1, h, kAccent);

    // the parts
    int px = 6;
    for (size_t i = 0; i < s.parts.size() && px < Display::WIDTH - 30; ++i)
    {
        Fill(px, 101, 5, 5, kPartInk[i % 6]);
        px += 8 + Text(px + 8, 100, Cap(s.parts[i]).c_str(), kDim, 1, 12) + 6;
    }

    // where, and what is heard
    Fill(6, 110, Display::WIDTH - 12, 2, kFaint);
    if (s.length > 0) Fill(6, 110, static_cast<int>((Display::WIDTH - 12) * std::min(1.0, pos / s.length)), 2, kAccent);
    std::snprintf(buffer, sizeof buffer, "%s / %s", Clock(pos).c_str(), Clock(s.length).c_str());
    Text(6, 115, buffer, audio::Playing() ? kInk : kDim);
    const std::string hear = s.hear < static_cast<int>(s.sounds.size()) ? s.soundNames[s.hear] : "CLAIR";
    std::snprintf(buffer, sizeof buffer, "%s%s", audio::Waiting() ? "..." : "", hear.c_str());
    Text(78, 115, buffer, kAccent, 1, 22);
    if (s.loop) Text(Display::WIDTH - 6 - 4 * font5x7::kAdvance, 115, "LOOP", kInk);
}

void Draw(const State& s, bool usb)
{
    Fill(0, 0, Display::WIDTH, Display::HEIGHT, kBackground);
    if (s.lent)
    {
        Text(6, 4, "TAKE PLAYER", kAccent);
        Text(6, 30, "THE CARD IS THE COMPUTER'S", kInk);
        Text(6, 44, "COPY TAKES INTO MTILT/TAKES,", kDim);
        Text(6, 54, "THEN EJECT IT ON THE COMPUTER", kDim);
        Text(6, 64, "(OR PRESS ok HERE).", kDim);
        const auto st = USB::Drive::GetStatus();
        char buffer[64];
        std::snprintf(buffer, sizeof buffer, "%s  READ %u KB  WRITTEN %u KB", USB::Drive::StateName(st.state),
                      static_cast<unsigned>(st.bytesRead / 1024), static_cast<unsigned>(st.bytesWritten / 1024));
        Text(6, 90, buffer, kDim);
        return;
    }
    if (s.playing && s.open >= 0) DrawPlayer(s);
    else DrawList(s);
    if (static_cast<int32_t>(NowMs() - s.toastUntil) < 0) Text(6, 125, s.toast, kInk, 1, 38);
    else
    {
        const char* help = s.playing ? "space PLAY  , / SEEK  h HEAR  1-5 RATE" : "ok PLAY  r LOOK AGAIN  d LEND THE CARD";
        Text(6, 125, help, usb ? kDim : kFaint);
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
    usb.product = "Take Player";
    usb.audio = true;           // the computer records the Cardenza, and can play through its speaker
    usb.keyboard = false;
    usb.consumer = false;
    if (!USB::Init(usb)) ESP_LOGW(kTag, "USB not started (no USB MIDI or audio)");

    const esp_app_desc_t* app = esp_app_get_description();
    static State state;
    Unpack();
    int patch = clair::kClearwater;
    if (Storage::IsMounted())
    {
        patch = Storage::AppSettings().GetInt("patch", clair::kClearwater, 0, clair::kSoundCount - 1);
        state.loop = Storage::AppSettings().GetInt("loop", 0, 0, 1) != 0;
    }
    const bool sound = report.audio && audio::Start(patch);
    if (!sound) ESP_LOGE(kTag, "no audio output: the keys and the screen go on without sound");
    Scan(state);
    ESP_LOGI(kTag, "%s %s ready: %d built-in files", app->project_name, app->version, static_cast<int>(g_packed.size()));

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
        CheckLent(state);
        if (report.display && pacer.DrawTick())
        {
            Draw(state, USB::Mounted());
            Display::PresentChanged(g_frame);
        }
        if (pacer.Tick() % 6000 == 5999)
        {
            const int peak = audio::TakePeakPermille();
            ESP_LOGI(kTag, "dsp %d.%d%% (worst block %d.%d%%), %d late blocks; free %u KB internal, %u KB PSRAM", audio::LoadPermille() / 10,
                     audio::LoadPermille() % 10, peak / 10, peak % 10, audio::Underruns(),
                     static_cast<unsigned>(heap_caps_get_free_size(MALLOC_CAP_INTERNAL) / 1024),
                     static_cast<unsigned>(heap_caps_get_free_size(MALLOC_CAP_SPIRAM) / 1024));
        }
        cardenza::KeepCardTaskAwake();   // around CardenzaHAL's card task freeze (firmware/shared/CardTask.hpp)
        pacer.Wait();
    }
}
