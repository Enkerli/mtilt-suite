// SPDX-License-Identifier: CC0-1.0
/*
 * A take's files read in C++, as the Take Player's pages read them (LIBRARY_SPEC §8), for players that have no
 * page: the Cardenza firmware (firmware/cardenza-takeplayer), and anything else.
 *
 *   parseMidi       a Standard MIDI File (format 0 or 1, PPQ), as docs/excerpts/player.js's parseMIDI reads it:
 *                   the same notes (pairing, parts, ends), breath and expression, markers, tempo map, metre and
 *                   length, to the last bit (tests/takefile_check.mjs compares them). Beside that, every channel
 *                   message in playing order, timed in seconds, for a player to send.
 *   readTake        a take folder: its manifest (an mtilt-take or a vane-take), which MIDI file and which sounds
 *                   it holds (the take's own, then the add-ons other pieces wrote in lanes/), as take-library.mjs's
 *                   takeFiles and addonSounds choose them; the add-ons' own MIDI (a group take's members); its
 *                   curation.json (rating, tags, a title given later).
 *   curationText    the curation.json to write, as take-library.mjs's curationText (a later title kept, §8.2).
 *   readWavHeader   where a WAV's samples are and what they are (PCM 8/16/24/32, float 32/64, extensible).
 *
 * Header-only C++17 on enkerli::Json (consort-dpf/core/Json.hpp); no file system: readTake is handed the
 * folder's file names and a way to read one. Not for an audio thread: it allocates.
 */
#ifndef TAKEPLAYER_TAKE_FILE_HPP_INCLUDED
#define TAKEPLAYER_TAKE_FILE_HPP_INCLUDED

#include "../../consort-dpf/core/Json.hpp"

#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstring>
#include <functional>
#include <map>
#include <string>
#include <utility>
#include <vector>

namespace takefile {

using enkerli::Json;

// ---- MIDI --------------------------------------------------------------------------------------------------------

struct Note
{
    double t = 0, end = 0;   // seconds
    int n = 0, vel = 0, ch = 0;
    int part = 0;            // 0 when the file has one part; else the index of its track among the tracks with notes
};

struct Control
{
    double t = 0;
    int v = 0;
    int part = 0;            // -1: on a track without notes, so every part's
};

struct Marker
{
    double t = 0;
    std::string text;
};

struct TempoPoint
{
    double sec = 0, beat = 0, bpm = 0;
};

/** A channel message to send, in playing order. */
struct Event
{
    double t = 0;
    uint8_t bytes[3] = {};
    uint8_t size = 0;
    int track = 0;
};

struct Midi
{
    int format = 0, ppq = 0;
    std::vector<Note> notes;               // by start
    std::vector<Control> breath, expr;     // CC2, CC11
    std::vector<Marker> markers;           // meta 0x06: chord names, Vane's "Vane take: ..."
    std::vector<std::string> parts;        // the parts' names (none for a file of one part)
    std::vector<std::string> trackNames;   // every track's first name (meta 0x03), "" when none
    std::vector<TempoPoint> tempoMap;
    std::vector<Event> events;             // every channel message, program changes too
    double duration = 0, last = 0, bpm = 120;
    int meterNumerator = 4, meterDenominator = 4;
};

namespace detail {

inline bool isJsSpace(unsigned char c) { return c == ' ' || c == '\t' || c == '\n' || c == '\r' || c == '\f' || c == '\v'; }

inline std::string trimmed(const uint8_t* p, size_t n)
{
    size_t a = 0, b = n;
    while (a < b && isJsSpace(p[a])) ++a;
    while (b > a && isJsSpace(p[b - 1])) --b;
    // a no-break space (U+00A0, C2 A0) and the BOM (EF BB BF) are trimmed by JavaScript too
    for (bool again = true; again && a < b;)
    {
        again = false;
        if (b - a >= 2 && p[a] == 0xC2 && p[a + 1] == 0xA0) { a += 2; again = true; }
        else if (b - a >= 3 && p[a] == 0xEF && p[a + 1] == 0xBB && p[a + 2] == 0xBF) { a += 3; again = true; }
        else if (isJsSpace(p[a])) { ++a; again = true; }
    }
    for (bool again = true; again && b > a;)
    {
        again = false;
        if (b - a >= 2 && p[b - 2] == 0xC2 && p[b - 1] == 0xA0) { b -= 2; again = true; }
        else if (isJsSpace(p[b - 1])) { --b; again = true; }
    }
    return std::string(reinterpret_cast<const char*>(p + a), b - a);
}

struct Reader
{
    const uint8_t* d;
    size_t size, i = 0;
    std::string* error;
    bool failed = false;

    bool fail(const char* why)
    {
        if (!failed && error) *error = why;
        failed = true;
        return false;
    }
    bool need(size_t n) { return i + n <= size ? true : fail("Truncated MIDI file"); }
    bool byte(uint8_t& v)
    {
        if (i >= size) return fail("Truncated MIDI file");
        v = d[i++];
        return true;
    }
    bool u16(uint32_t& v)
    {
        if (!need(2)) return false;
        v = (uint32_t(d[i]) << 8) | d[i + 1];
        i += 2;
        return true;
    }
    bool u32(uint32_t& v)
    {
        if (!need(4)) return false;
        v = (uint32_t(d[i]) << 24) | (uint32_t(d[i + 1]) << 16) | (uint32_t(d[i + 2]) << 8) | d[i + 3];
        i += 4;
        return true;
    }
    bool tag(const char* want, const char* why)
    {
        if (!need(4)) return false;
        const bool same = std::memcmp(d + i, want, 4) == 0;
        i += 4;
        return same ? true : fail(why);
    }
    bool vlq(size_t end, uint32_t& v)
    {
        v = 0;
        int n = 0;
        uint8_t b = 0;
        do
        {
            if (i >= end || ++n > 4) return fail("Bad MIDI length");
            b = d[i++];
            v = (v << 7) | (b & 127);
        } while (b & 128);
        return true;
    }
};

struct RawEvent
{
    uint32_t tick;
    int type, ch, a, b, tr;
    size_t order;
};

}  // namespace detail

/** player.js's parseMIDI: false (and `error` its message) where it throws. */
inline bool parseMidi(const uint8_t* data, size_t size, Midi& out, std::string* error = nullptr)
{
    out = Midi();
    detail::Reader r{data, size, 0, error};
    if (!r.tag("MThd", "Not a Standard MIDI File")) return false;
    uint32_t hlen = 0, format = 0, tracks = 0, ppq = 0;
    if (!r.u32(hlen) || !r.u16(format) || !r.u16(tracks) || !r.u16(ppq)) return false;
    r.i = 8 + size_t(hlen);
    if (format > 1) return r.fail("Only MIDI format 0 and 1 are supported");
    if ((ppq & 0x8000) || !ppq) return r.fail("SMPTE MIDI timing is not supported");
    out.format = int(format);
    out.ppq = int(ppq);

    struct Tempo { uint32_t tick; uint32_t tempo; double sec; };
    std::vector<Tempo> tempos{{0, 500000, 0}};
    struct MarkerTick { uint32_t tick; std::string text; };
    std::vector<MarkerTick> markerTicks;
    std::vector<detail::RawEvent> events;
    struct Play { uint32_t tick; size_t order; uint8_t b[3]; uint8_t n; int tr; };
    std::vector<Play> plays;
    uint32_t maxTick = 0;
    bool meterSet = false;
    for (uint32_t tr = 0; tr < tracks && r.i < size; ++tr)
    {
        if (!r.tag("MTrk", "Expected MTrk")) return false;
        uint32_t len = 0;
        if (!r.u32(len)) return false;
        const size_t end = std::min(size, r.i + size_t(len));
        std::string name;
        uint32_t tick = 0;
        uint8_t running = 0;
        while (r.i < end)
        {
            uint32_t delta = 0;
            if (!r.vlq(end, delta)) return false;
            tick += delta;
            uint8_t st = 0;
            if (!r.need(1)) return false;
            st = data[r.i];
            if (st < 128)
            {
                if (!running) return r.fail("Bad running status");
                st = running;
            }
            else
            {
                r.i++;
                running = st < 0xf0 ? st : 0;
            }
            if (st == 0xff)
            {
                uint8_t typ = 0;
                if (!r.byte(typ)) return false;
                uint32_t l = 0;
                if (!r.vlq(end, l) || !r.need(l)) return false;
                const uint8_t* bytes = data + r.i;
                if (typ == 0x51 && l == 3) tempos.push_back({tick, (uint32_t(bytes[0]) << 16) | (uint32_t(bytes[1]) << 8) | bytes[2], 0});
                else if (typ == 0x03 && name.empty()) name = detail::trimmed(bytes, l);
                else if (typ == 0x58 && l >= 2 && !meterSet)
                {
                    meterSet = true;
                    out.meterNumerator = bytes[0];
                    out.meterDenominator = 1 << std::min<int>(bytes[1], 30);
                }
                else if (typ == 0x06) markerTicks.push_back({tick, detail::trimmed(bytes, l)});
                r.i += l;
                if (typ == 0x2f) { r.i = end; break; }
            }
            else if (st == 0xf0 || st == 0xf7)
            {
                uint32_t l = 0;
                if (!r.vlq(end, l)) return false;
                r.i += l;
            }
            else
            {
                const int type = st >> 4, ch = st & 15;
                uint8_t a = 0, b = 0;
                if (!r.byte(a)) return false;
                const bool two = type == 0xc || type == 0xd;
                if (!two && !r.byte(b)) return false;
                plays.push_back({tick, plays.size(), {st, uint8_t(a & 0x7F), uint8_t(b & 0x7F)}, uint8_t(two ? 2 : 3), int(tr)});
                if (type != 0xc) events.push_back({tick, type, ch, a, b, int(tr), events.size()});
            }
        }
        maxTick = std::max(maxTick, tick);
        out.trackNames.push_back(name);
        r.i = end;
    }

    std::stable_sort(tempos.begin(), tempos.end(), [](const Tempo& x, const Tempo& y) { return x.tick < y.tick; });
    std::vector<Tempo> map;
    for (const Tempo& t : tempos)
    {
        if (!map.empty() && map.back().tick == t.tick) map.back() = t;
        else map.push_back(t);
    }
    double sec = 0;
    for (size_t i = 0; i < map.size(); ++i)
    {
        if (i) sec += double(map[i].tick - map[i - 1].tick) * double(map[i - 1].tempo) / 1e6 / double(ppq);
        map[i].sec = sec;
    }
    auto toSec = [&](uint32_t tick) {
        size_t k = map.size() - 1;
        while (k > 0 && map[k].tick > tick) k--;
        return map[k].sec + double(int64_t(tick) - int64_t(map[k].tick)) * double(map[k].tempo) / 1e6 / double(ppq);
    };
    std::stable_sort(events.begin(), events.end(), [](const detail::RawEvent& x, const detail::RawEvent& y) {
        return x.tick != y.tick ? x.tick < y.tick : x.order < y.order;
    });

    // Parts: in a type-1 file with notes on more than one track, each such track is a part.
    std::vector<int> noteTracks;
    for (const auto& e : events)
        if (e.type == 9 && e.b > 0 && std::find(noteTracks.begin(), noteTracks.end(), e.tr) == noteTracks.end()) noteTracks.push_back(e.tr);
    std::sort(noteTracks.begin(), noteTracks.end());
    const bool several = noteTracks.size() > 1;
    if (several)
        for (size_t i = 0; i < noteTracks.size(); ++i)
        {
            const std::string& n = out.trackNames[size_t(noteTracks[i])];
            out.parts.push_back(n.empty() ? "Part " + std::to_string(i + 1) : n);
        }
    auto partOf = [&](int tr) {
        if (!several) return 0;
        for (size_t i = 0; i < noteTracks.size(); ++i)
            if (noteTracks[i] == tr) return int(i);
        return -1;
    };

    struct Open { double t; int n, vel, ch, part; };
    std::vector<std::pair<std::string, std::vector<Open>>> active;   // a Map: keys in the order first set
    auto queue = [&](const std::string& key, bool make) -> std::vector<Open>* {
        for (auto& kv : active)
            if (kv.first == key) return &kv.second;
        if (!make) return nullptr;
        active.push_back({key, {}});
        return &active.back().second;
    };
    for (const auto& e : events)
    {
        const double t = toSec(e.tick);
        const int part = partOf(e.tr);
        if (e.type == 11)
        {
            if (e.a == 2) out.breath.push_back({t, e.b, part});
            else if (e.a == 11) out.expr.push_back({t, e.b, part});
            continue;
        }
        if (e.type == 14 || e.type == 13 || e.type == 10) continue;
        const std::string key = (several ? std::to_string(part) + "/" : std::string()) + std::to_string(e.ch) + ":" + std::to_string(e.a);
        if (e.type == 9 && e.b > 0)
        {
            queue(key, true)->push_back({t, e.a, e.b, e.ch, std::max(0, part)});
            continue;
        }
        std::vector<Open>* q = queue(key, false);
        if (q && !q->empty())
        {
            const Open n = q->front();
            q->erase(q->begin());
            out.notes.push_back({n.t, std::max(t, n.t + 0.005), n.n, n.vel, n.ch, n.part});
        }
    }
    out.duration = toSec(maxTick);
    for (const auto& kv : active)
        for (const Open& n : kv.second) out.notes.push_back({n.t, std::max(out.duration, n.t + 0.005), n.n, n.vel, n.ch, n.part});
    std::stable_sort(out.notes.begin(), out.notes.end(), [](const Note& a, const Note& b) { return a.t < b.t; });
    for (const Note& n : out.notes) out.last = std::max(out.last, n.end);
    for (const auto& m : markerTicks) out.markers.push_back({toSec(m.tick), m.text});
    std::stable_sort(out.markers.begin(), out.markers.end(), [](const Marker& a, const Marker& b) { return a.t < b.t; });
    out.bpm = 60e6 / double(map[0].tempo);
    for (const Tempo& t : map) out.tempoMap.push_back({t.sec, double(t.tick) / double(ppq), 60e6 / double(t.tempo)});

    std::stable_sort(plays.begin(), plays.end(), [](const Play& x, const Play& y) { return x.tick != y.tick ? x.tick < y.tick : x.order < y.order; });
    out.events.reserve(plays.size());
    for (const Play& p : plays)
    {
        Event e;
        e.t = toSec(p.tick);
        std::memcpy(e.bytes, p.b, 3);
        e.size = p.n;
        e.track = p.tr;
        out.events.push_back(e);
    }
    return true;
}

// ---- The take folder ---------------------------------------------------------------------------------------------

/** A sound of the take: its own (main, stems, input) or one another piece added (LIBRARY_SPEC §8.1). */
struct Sound
{
    std::string name, file, role, piece;
    double start = 0;   // where it begins in the take, in seconds
};

/** A MIDI file a group member added (its lanes/<piece>.json `files.midi`), played as more parts. */
struct ExtraMidi
{
    std::string name, file;
};

struct Curation
{
    int rating = 0;                  // 0: none, else 1 to 5
    std::vector<std::string> tags;
    std::string title, updatedAt;
    bool found = false;
};

struct Take
{
    std::string folder;              // the folder's name
    std::string kind;                // "mtilt-take", "vane-take", or "" (a folder with a MIDI file and no manifest)
    std::string title, piece, when;  // title: the curation's, else the manifest's, else the folder's name
    double seconds = 0;
    std::string midi;                // the MIDI file's name, "" when none
    std::vector<Sound> sounds;       // the take's main sound first
    std::vector<ExtraMidi> extraMidi;
    Curation curation;
    bool isPrivate = false;          // localOnly in the manifest
};

/** A take folder's own file: "<folder><ext>" since 2026-12-20, else the older name (take.json, take.mid). */
inline std::string takeFileName(const std::string& folder, const std::vector<std::string>& names, const std::string& ext, const std::string& older)
{
    const std::string own = folder + ext;
    auto has = [&](const std::string& n) { return std::find(names.begin(), names.end(), n) != names.end(); };
    if (!folder.empty() && has(own)) return own;
    if (has(older)) return older;
    return std::string();
}

/** A folder holds a take: a manifest or a MIDI file, by either name. */
inline bool isTakeFolder(const std::string& folder, const std::vector<std::string>& names)
{
    return !takeFileName(folder, names, ".json", "take.json").empty() || !takeFileName(folder, names, ".mid", "take.mid").empty();
}

inline std::string pieceName(const std::string& id)
{
    static const char* const kPieces[][2] = {{"twirl", "Twirl"}, {"drawnqurve", "DrawnQurve"}, {"rnd-companion", "RND Companion"},
                                             {"vane", "Vane"}, {"gloriarp", "GloriArp"}, {"consort", "Consort"}, {"cushion", "Cushion"},
                                             {"imported", "Imported"}, {"serpe", "Serpe"}, {"proggenie", "ProgGenie"},
                                             {"midicurator", "MIDIcurator"}, {"pitchfold", "PitchFold"}};
    for (const auto& p : kPieces)
        if (id == p[0]) return p[1];
    return id;
}

namespace detail {

inline bool plainName(const std::string& f)
{
    return !f.empty() && f != "." && f != ".." && f.find('/') == std::string::npos && f.find('\\') == std::string::npos;
}

inline int curationRating(const Json& v)
{
    if (!v.isNumber() || !std::isfinite(v.asNumber())) return 0;
    const double r = std::floor(v.asNumber() + 0.5);   // Math.round
    return r >= 1 && r <= 5 ? int(r) : 0;
}

}  // namespace detail

/** take-library.mjs's readCuration: false when the text isn't an mtilt-take-curation. Tags are kept as written. */
inline bool readCuration(const std::string& text, Curation& out)
{
    bool ok = false;
    const Json o = Json::parse(text, &ok);
    out = Curation();
    if (!ok || !o.isObject() || o.text("format") != "mtilt-take-curation") return false;
    out.found = true;
    out.rating = detail::curationRating(o.get("rating"));
    for (const Json& t : o.get("tags").items())
        if (t.isString() && !t.asString().empty()) out.tags.push_back(t.asString());
    out.title = o.text("title");
    out.updatedAt = o.text("updatedAt");
    return true;
}

/** The curation.json to write: take-library.mjs's curationText, with a later title kept when there is one (§8.2). */
inline std::string curationText(const Curation& c)
{
    // JSON.stringify(…, null, 2) + "\n"
    auto quoted = [](const std::string& s) { Json j = Json::string(s); return j.dump(); };
    std::string out = "{\n  \"format\": \"mtilt-take-curation\",\n  \"formatVersion\": 1,\n  \"rating\": ";
    out += std::to_string(c.rating >= 1 && c.rating <= 5 ? c.rating : 0);
    out += ",\n  \"tags\": ";
    if (c.tags.empty()) out += "[]";
    else
    {
        out += "[\n";
        for (size_t i = 0; i < c.tags.size(); ++i) out += "    " + quoted(c.tags[i]) + (i + 1 < c.tags.size() ? ",\n" : "\n");
        out += "  ]";
    }
    if (!c.title.empty()) out += ",\n  \"title\": " + quoted(c.title);
    out += ",\n  \"updatedAt\": " + quoted(c.updatedAt) + "\n}\n";
    return out;
}

/**
 * A take folder, read: `folder` is its name, `names` its files (those of lanes/ and state/ as "lanes/<name>"),
 * `read` reads one by name into its argument (false when it can't). False when the folder holds no take.
 */
inline bool readTake(const std::string& folder, const std::vector<std::string>& names,
                     const std::function<bool(const std::string&, std::string&)>& read, Take& out)
{
    out = Take();
    out.folder = folder;
    if (!isTakeFolder(folder, names)) return false;
    auto has = [&](const std::string& n) { return !n.empty() && std::find(names.begin(), names.end(), n) != names.end(); };
    const std::string manifest = takeFileName(folder, names, ".json", "take.json");
    Json m;
    std::string text;
    if (!manifest.empty() && read(manifest, text))
    {
        bool ok = false;
        m = Json::parse(text, &ok);
        if (!ok || !m.isObject()) m = Json();
    }
    out.kind = m.text("format");
    if (out.kind != "mtilt-take" && out.kind != "vane-take") out.kind.clear();
    out.piece = m.text("piece");
    out.when = m.text("when");
    out.seconds = m.number("seconds", 0);
    out.isPrivate = m.flag("localOnly", false);
    std::string title = m.text("title");

    if (out.kind == "mtilt-take")
    {
        // takeFiles: the main sound is the lane with role main, else the first that isn't the input
        std::vector<const Json*> audio;
        for (const Json& l : m.get("lanes").items())
            if (l.isObject() && l.text("kind") == "audio" && has(l.text("file"))) audio.push_back(&l);
        const Json* main = nullptr;
        for (const Json* l : audio)
            if (l->text("role") == "main") { main = l; break; }
        if (!main)
            for (const Json* l : audio)
                if (l->text("role") != "input") { main = l; break; }
        auto sound = [&](const Json& l) {
            Sound s;
            s.file = l.text("file");
            s.role = l.text("role");
            s.piece = out.piece;
            s.name = l.text("name");
            if (s.name.empty()) s.name = s.role.empty() ? std::string("Sound") : s.role;
            s.start = std::max<double>(0, l.number("start", 0));
            return s;
        };
        if (main) out.sounds.push_back(sound(*main));
        for (const Json* l : audio)
            if (l != main) out.sounds.push_back(sound(*l));
        const std::string listed = m.get("files").text("midi");
        out.midi = has(listed) ? listed : takeFileName(folder, names, ".mid", "take.mid");
        // [pieceName(piece), title || the day].filter(Boolean).join(", "), as takeEntry names it
        if (title.empty()) title = out.when.substr(0, std::min<size_t>(10, out.when.size()));
        const std::string who = pieceName(out.piece);
        title = who.empty() ? title : title.empty() ? who : who + ", " + title;
    }
    else if (out.kind == "vane-take")
    {
        std::string midi, wav;
        for (const Json& f : m.get("files").items())
        {
            const std::string& n = f.asString();
            if (!has(n)) continue;
            const std::string low = [&] { std::string s = n; for (char& c : s) c = char(std::tolower((unsigned char) c)); return s; }();
            auto ends = [&](const char* e) { const size_t k = std::strlen(e); return low.size() >= k && low.compare(low.size() - k, k, e) == 0; };
            if (midi.empty() && (ends(".mid") || ends(".midi"))) midi = n;
            if (wav.empty() && ends(".wav")) wav = n;
        }
        out.midi = !midi.empty() ? midi : takeFileName(folder, names, ".mid", "take.mid");
        if (wav.empty()) wav = takeFileName(folder, names, ".wav", "take.wav");
        if (!wav.empty()) out.sounds.push_back({m.text("product", "Vane") + " (sound)", wav, "main", "vane", 0});
        if (out.piece.empty()) out.piece = "vane";
        if (title.empty())
        {
            const std::string sound = m.text("sound"), day = out.when.substr(0, std::min<size_t>(10, out.when.size()));
            title = sound.empty() ? day : day.empty() ? sound : sound + ", " + day;
        }
    }
    else
    {
        out.midi = takeFileName(folder, names, ".mid", "take.mid");
        const std::string wav = takeFileName(folder, names, ".wav", "take.wav");
        if (!wav.empty()) out.sounds.push_back({"Sound", wav, "main", "", 0});
    }

    // Add-ons (§8.1): every lanes/*.json, in name order; wet sounds first, the input last (addonSounds).
    std::vector<std::string> addons;
    for (const auto& n : names)
        if (n.size() > 11 && n.compare(0, 6, "lanes/") == 0 && n.find('/', 6) == std::string::npos && n.compare(n.size() - 5, 5, ".json") == 0)
            addons.push_back(n);
    std::sort(addons.begin(), addons.end());
    for (const auto& a : addons)
    {
        std::string t;
        if (!read(a, t)) continue;
        bool ok = false;
        const Json o = Json::parse(t, &ok);
        if (!ok || !o.isObject() || o.text("format") != "mtilt-take-lanes") continue;
        const std::string piece = o.text("piece");
        std::vector<Sound> found;
        for (const Json& l : o.get("lanes").items())
        {
            if (!l.isObject() || l.text("kind") != "audio") continue;
            const std::string f = l.text("file");
            if (!detail::plainName(f) || !has(f)) continue;
            Sound s;
            s.file = f;
            s.role = l.text("role");
            s.piece = piece;
            s.name = l.text("name");
            if (s.name.empty()) s.name = (pieceName(piece).empty() ? std::string("Another piece") : pieceName(piece)) + " (" + (s.role.empty() ? std::string("sound") : s.role) + ")";
            s.start = std::max<double>(0, l.number("start", 0));
            found.push_back(s);
        }
        auto rank = [](const std::string& r) { return r == "wet" ? 0 : r == "input" ? 2 : 1; };
        std::stable_sort(found.begin(), found.end(), [&](const Sound& x, const Sound& y) { return rank(x.role) < rank(y.role); });
        out.sounds.insert(out.sounds.end(), found.begin(), found.end());
        const std::string midi = o.get("files").text("midi");
        if (detail::plainName(midi) && has(midi))
        {
            std::string label = o.get("member").text("label");
            if (label.empty()) label = pieceName(piece);
            out.extraMidi.push_back({label, midi});
        }
    }

    std::string c;
    if (has("curation.json") && read("curation.json", c)) readCuration(c, out.curation);
    out.title = !out.curation.title.empty() ? out.curation.title : !title.empty() ? title : folder;
    return true;
}

// ---- WAV ---------------------------------------------------------------------------------------------------------

struct WavInfo
{
    int channels = 0, rate = 0, bits = 0;
    bool isFloat = false;
    uint64_t dataOffset = 0, dataBytes = 0;   // the samples, interleaved
    uint64_t frames() const { return channels && bits ? dataBytes / (uint64_t(channels) * (bits / 8)) : 0; }
    double seconds() const { return rate ? double(frames()) / rate : 0; }
};

/** Reads a WAV's header from its first bytes (a few KB is plenty): false when it isn't a WAV this reads. */
inline bool readWavHeader(const uint8_t* p, size_t n, uint64_t fileSize, WavInfo& out)
{
    out = WavInfo();
    auto u16 = [&](size_t i) { return uint32_t(p[i]) | (uint32_t(p[i + 1]) << 8); };
    auto u32 = [&](size_t i) { return u16(i) | (u16(i + 2) << 16); };
    if (n < 12 || std::memcmp(p, "RIFF", 4) != 0 || std::memcmp(p + 8, "WAVE", 4) != 0) return false;
    size_t i = 12;
    bool fmt = false;
    int format = 0;
    while (i + 8 <= n)
    {
        const uint32_t size = u32(i + 4);
        if (std::memcmp(p + i, "fmt ", 4) == 0 && i + 8 + 16 <= n)
        {
            format = int(u16(i + 8));
            out.channels = int(u16(i + 10));
            out.rate = int(u32(i + 12));
            out.bits = int(u16(i + 22));
            if (format == 0xFFFE && size >= 40 && i + 8 + 26 <= n) format = int(u16(i + 8 + 24));   // extensible: its subformat
            fmt = true;
        }
        else if (std::memcmp(p + i, "data", 4) == 0)
        {
            out.dataOffset = i + 8;
            const uint64_t left = fileSize > out.dataOffset ? fileSize - out.dataOffset : 0;
            out.dataBytes = size == 0xFFFFFFFFu || size == 0 ? left : std::min<uint64_t>(size, left);
            break;
        }
        i += 8 + size + (size & 1);
    }
    if (!fmt || !out.dataOffset || out.channels < 1 || out.rate < 1000) return false;
    out.isFloat = format == 3;
    if (format == 1) return out.bits == 8 || out.bits == 16 || out.bits == 24 || out.bits == 32;
    if (format == 3) return out.bits == 32 || out.bits == 64;
    return false;
}

/** A sample of a WAV's data as -1..1. */
inline float wavSample(const uint8_t* s, const WavInfo& w)
{
    switch (w.bits)
    {
    case 8: return (int(s[0]) - 128) / 128.0f;
    case 16: return float(int16_t(uint16_t(s[0]) | (uint16_t(s[1]) << 8))) / 32768.0f;
    case 24: return float(int32_t((uint32_t(s[0]) << 8) | (uint32_t(s[1]) << 16) | (uint32_t(s[2]) << 24)) >> 8) / 8388608.0f;
    case 32:
        if (w.isFloat) { float f; std::memcpy(&f, s, 4); return f; }
        return float(int32_t(uint32_t(s[0]) | (uint32_t(s[1]) << 8) | (uint32_t(s[2]) << 16) | (uint32_t(s[3]) << 24))) / 2147483648.0f;
    case 64: { double d; std::memcpy(&d, s, 8); return float(d); }
    default: return 0;
    }
}

}  // namespace takefile

#endif  // TAKEPLAYER_TAKE_FILE_HPP_INCLUDED
