/*
 * Consort's Keep: a take of what Consort just played (docs/KEEP.md; LIBRARY_SPEC §8), from its memory of what it
 * sent out (PlayedMemory.hpp), as the other pieces' Keep keeps their playing.
 *
 *   consortKeep { seconds?: 0 (the last phrase) or how far back, title?, parts?: [{ channel: 1-16, name }] }
 *     → consortKept { ok, path?, item?, seconds?, notes?, error? }
 *
 * The take goes into the suite's takes folder as Takes/Consort/<yyyy-mm-dd hh-mm-ss> <title>/, each file named
 * after the folder (as Vane's are since 2026-12-20):
 *   <folder>.mid    type 1: track 0 the tempo and a marker, then a track per MIDI channel Consort played, named
 *                   after its part when the page says (notes, and the expression on that channel)
 *   <folder>.json   the mtilt-take manifest: a notes lane per track
 * and its item into the library (TakeMessages.hpp importTake: never over a folder or an item).
 * Not for the audio thread.
 */

#ifndef CONSORT_KEEP_HPP_INCLUDED
#define CONSORT_KEEP_HPP_INCLUDED

#include "Json.hpp"
#include "PlayedMemory.hpp"
#include "TakeMessages.hpp"

#include <cmath>
#include <ctime>
#include <map>
#include <random>
#include <string>
#include <vector>

namespace consort {

struct KeepPart { int channel = 1; std::string name; };   // channel 1-16, the page's convention

namespace keepdetail {

inline void vlq(std::vector<uint8_t>& out, uint32_t v)
{
    uint8_t buf[5];
    int n = 0;
    buf[n++] = (uint8_t) (v & 0x7F);
    while ((v >>= 7) != 0)
        buf[n++] = (uint8_t) ((v & 0x7F) | 0x80);
    while (n > 0)
        out.push_back(buf[--n]);
}

inline void meta(std::vector<uint8_t>& t, uint32_t delta, uint8_t type, const std::string& text)
{
    vlq(t, delta);
    t.push_back(0xFF); t.push_back(type);
    vlq(t, (uint32_t) text.size());
    t.insert(t.end(), text.begin(), text.end());
}

inline void chunk(std::vector<uint8_t>& file, const std::vector<uint8_t>& track)
{
    const char head[] = { 'M', 'T', 'r', 'k' };
    file.insert(file.end(), head, head + 4);
    const uint32_t n = (uint32_t) track.size();
    file.push_back((uint8_t) (n >> 24)); file.push_back((uint8_t) (n >> 16)); file.push_back((uint8_t) (n >> 8)); file.push_back((uint8_t) n);
    file.insert(file.end(), track.begin(), track.end());
}

inline std::string stamp(const std::tm& t, const char* fmt)
{
    char buf[64];
    return std::strftime(buf, sizeof buf, fmt, &t) ? std::string(buf) : std::string();
}

inline std::string randomId()
{
    std::random_device rd;
    std::mt19937_64 g(((uint64_t) rd() << 32) ^ rd());
    const char* hex = "0123456789abcdef";
    std::string s;
    for (int i = 0; i < 32; ++i)
    {
        if (i == 8 || i == 12 || i == 16 || i == 20) s += '-';
        s += hex[g() & 15];
    }
    return s;
}

/** A name a folder can have on every system, at most 80 characters. */
inline std::string plain(const std::string& given)
{
    std::string out;
    for (unsigned char c : given)
    {
        const bool bad = c < 0x20 || c == '/' || c == '\\' || c == ':' || c == '*' || c == '?' || c == '"' || c == '<' || c == '>' || c == '|';
        if (bad) { if (! out.empty() && out.back() != ' ') out += ' '; }
        else if (! (c == ' ' && (out.empty() || out.back() == ' '))) out += (char) c;
    }
    while (! out.empty() && (out.back() == ' ' || out.back() == '.')) out.pop_back();
    while (! out.empty() && (out[0] == '.' || out[0] == ' ')) out.erase(0, 1);
    if (out.size() > 80) out.resize(80);
    while (! out.empty() && out.back() == ' ') out.pop_back();
    return out;
}

} // namespace keepdetail

/** The take's MIDI file: type 1, 960 ticks a quarter at the stretch's tempo; `channels` gets the tracks' channels (0-15), in order. */
inline std::vector<uint8_t> playedMidi(const PlayedMemory::Stretch& s, const std::vector<KeepPart>& parts, const std::string& title,
                                       std::vector<int>& channels)
{
    using namespace keepdetail;
    const double bpm = s.bpm >= 20.0 && s.bpm <= 999.0 ? s.bpm : 120.0;
    const uint32_t usPerQuarter = (uint32_t) std::lround(60.0e6 / bpm);
    const double ticksPerFrame = 960.0 * 1.0e6 / usPerQuarter / s.rate;
    const uint32_t endTick = (uint32_t) std::lround(s.seconds * s.rate * ticksPerFrame);

    std::map<int, std::vector<const PlayedMemory::Event*>> byChannel;
    for (const auto& e : s.events)
        byChannel[e.data[0] & 0x0F].push_back(&e);
    channels.clear();
    for (const auto& [ch, list] : byChannel)
    {
        bool notes = false;
        for (const auto* e : list) notes |= (e->data[0] & 0xF0) == 0x90 && e->size >= 3 && e->data[2] > 0;
        if (notes) channels.push_back(ch);
    }

    std::vector<uint8_t> file = { 'M', 'T', 'h', 'd', 0, 0, 0, 6, 0, 1 };
    const uint16_t ntracks = (uint16_t) (1 + channels.size());
    file.push_back((uint8_t) (ntracks >> 8)); file.push_back((uint8_t) ntracks);
    file.push_back(960 >> 8); file.push_back(960 & 0xFF);

    std::vector<uint8_t> t0;
    vlq(t0, 0); t0.push_back(0xFF); t0.push_back(0x51); t0.push_back(3);
    t0.push_back((uint8_t) (usPerQuarter >> 16)); t0.push_back((uint8_t) (usPerQuarter >> 8)); t0.push_back((uint8_t) usPerQuarter);
    meta(t0, 0, 0x03, title);
    meta(t0, 0, 0x06, "Consort: " + title);
    vlq(t0, endTick); t0.push_back(0xFF); t0.push_back(0x2F); t0.push_back(0);
    chunk(file, t0);

    for (int ch : channels)
    {
        std::string name = "Channel " + std::to_string(ch + 1);
        for (const auto& p : parts)
            if (p.channel == ch + 1 && ! p.name.empty()) name = p.name;
        std::vector<uint8_t> t;
        meta(t, 0, 0x03, name);
        uint32_t last = 0;
        bool sounding[128] = {};
        for (const auto* e : byChannel[ch])
        {
            const uint32_t tick = std::min(endTick, (uint32_t) std::lround((double) e->frame * ticksPerFrame));
            const int kind = e->data[0] & 0xF0;
            if (kind == 0x80 || (kind == 0x90 && e->data[2] == 0))
            {
                if (! sounding[e->data[1] & 0x7F]) continue;   // the end of a note that began before the take
                sounding[e->data[1] & 0x7F] = false;
            }
            else if (kind == 0x90)
                sounding[e->data[1] & 0x7F] = true;
            vlq(t, tick - last); last = tick;
            for (int i = 0; i < e->size && i < 3; ++i) t.push_back(e->data[i]);
        }
        for (int n = 0; n < 128; ++n)   // a note still sounding at the end ends there
            if (sounding[n]) { vlq(t, endTick - last); last = endTick; t.push_back((uint8_t) (0x80 | ch)); t.push_back((uint8_t) n); t.push_back(0); }
        vlq(t, endTick > last ? endTick - last : 0); t.push_back(0xFF); t.push_back(0x2F); t.push_back(0);
        chunk(file, t);
    }
    return file;
}

/** Keep: the take of what Consort just played, written into the takes folder and the library. The answer's JSON. */
inline std::string keepPlayed(const PlayedMemory& memory, const enkerli::Json& p, bool followedHost)
{
    using enkerli::Json;
    using namespace keepdetail;
    Json answer = Json::object();
    PlayedMemory::Stretch s;
    const char* why = "";
    if (! memory.collect(std::max(0.0, p.number("seconds", 0.0)), s, why))
    {
        answer.set("ok", Json::boolean(false));
        answer.set("error", Json::string(why));
        return answer.dump();
    }
    std::vector<KeepPart> parts;
    for (const Json& x : p.get("parts").items())
        parts.push_back({ (int) x.number("channel", 0), x.text("name") });
    std::string title = plain(p.text("title"));
    if (title.empty()) title = "What Consort played";

    const std::time_t now = std::time(nullptr);
    std::tm local {}, utc {};
#if defined(_WIN32)
    localtime_s(&local, &now); gmtime_s(&utc, &now);
#else
    localtime_r(&now, &local); gmtime_r(&now, &utc);
#endif
    const std::string folder = stamp(local, "%Y-%m-%d %H-%M-%S") + " " + title;
    std::vector<int> channels;
    const std::vector<uint8_t> midi = playedMidi(s, parts, title, channels);
    int notes = 0;
    for (const auto& e : s.events) notes += (e.data[0] & 0xF0) == 0x90 && e.size >= 3 && e.data[2] > 0;

    const double bpm = std::round((s.bpm >= 20.0 && s.bpm <= 999.0 ? s.bpm : 120.0) * 100.0) / 100.0;
    const double seconds = std::round(s.seconds * 100.0) / 100.0;
    Json lanes = Json::array();
    for (size_t i = 0; i < channels.size(); ++i)
    {
        std::string name = "Channel " + std::to_string(channels[i] + 1);
        for (const auto& q : parts) if (q.channel == channels[i] + 1 && ! q.name.empty()) name = q.name;
        Json l = Json::object();
        l.set("id", Json::string("part-" + std::to_string(i + 1)));
        l.set("kind", Json::string("notes"));
        l.set("name", Json::string(name));
        l.set("track", Json::number((double) (i + 1)));
        lanes.push(std::move(l));
    }
    Json clock = Json::object();
    clock.set("bpm", Json::number(bpm));
    clock.set("followed", Json::boolean(followedHost));
    Json keep = Json::object();
    keep.set("reach", Json::string(p.number("seconds", 0.0) > 0.0 ? "everything" : "since-change"));
    Json files = Json::object();
    files.set("midi", Json::string(folder + ".mid"));
    Json take = Json::object();
    take.set("format", Json::string("mtilt-take"));
    take.set("formatVersion", Json::number(1));
    take.set("piece", Json::string("consort"));
    take.set("title", Json::string(title));
    take.set("when", Json::string(stamp(utc, "%Y-%m-%dT%H:%M:%SZ")));
    take.set("seconds", Json::number(seconds));
    take.set("clock", std::move(clock));
    take.set("keep", std::move(keep));
    take.set("files", std::move(files));
    take.set("lanes", std::move(lanes));

    Json facets = Json::object();
    facets.set("piece", Json::string("consort"));
    facets.set("seconds", Json::number(seconds));
    facets.set("bpm", Json::number(bpm));
    facets.set("notes", Json::number(notes));
    facets.set("lanes", Json::string("notes"));
    facets.set("tracks", Json::number((double) channels.size()));
    facets.set("localOnly", Json::boolean(true));   // your own playing: kept here, never published by the library
    Json generator = Json::object();
    generator.set("app", Json::string("consort"));
    Json provenance = Json::object();
    provenance.set("license", Json::string("NOASSERTION"));
    provenance.set("generator", std::move(generator));
    Json tags = Json::array();
    tags.push(Json::string("take"));
    tags.push(Json::string("consort"));
    Json payload = Json::object();
    payload.set("folder", Json::string("Takes/Consort/" + folder));   // (importTake makes it the folder's own)
    payload.set("take", take);
    Json item = Json::object();
    item.set("envelope", Json::string("enkerli-library-item"));
    item.set("envelopeVersion", Json::number(1));
    item.set("id", Json::string(randomId()));
    item.set("kind", Json::string("clip"));
    item.set("format", Json::string("mtilt-take"));
    item.set("formatVersion", Json::number(1));
    item.set("title", Json::string("Consort: " + title + ", " + stamp(local, "%Y-%m-%d %H:%M")));
    item.set("creator", Json::string("user"));
    item.set("app", Json::string("consort"));
    item.set("savedAt", Json::string(stamp(utc, "%Y-%m-%dT%H:%M:%SZ")));
    item.set("provenance", std::move(provenance));
    item.set("facets", std::move(facets));
    item.set("tags", std::move(tags));
    item.set("payload", std::move(payload));

    const std::string manifest = take.dump();
    std::vector<enkerli::takes::ImportFile> out;
    out.push_back({ folder + ".mid", midi });
    out.push_back({ folder + ".json", std::vector<uint8_t>(manifest.begin(), manifest.end()) });
    std::string itemFile, error;
    const auto dir = enkerli::takes::importTake("Consort", folder, out, item.dump(), itemFile, error, "consort-take-");
    answer.set("ok", Json::boolean(! dir.empty()));
    if (! dir.empty()) answer.set("path", Json::string(dir.string()));
    if (! itemFile.empty()) answer.set("item", Json::string(itemFile));
    answer.set("seconds", Json::number(seconds));
    answer.set("notes", Json::number(notes));
    if (! error.empty()) answer.set("error", Json::string(error));
    return answer.dump();
}

} // namespace consort

#endif // CONSORT_KEEP_HPP_INCLUDED
