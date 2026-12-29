// SPDX-License-Identifier: CC0-1.0
/*
 * KeepAnswer.hpp: how a DPF piece joins a group take, without JUCE (LIBRARY_SPEC §8.1 and §8.5).
 *
 * Vane, Frankensax and Cushion (Vane repo, Source/Takes/KeepCall.h and KeepAnswer.h) leave a keep call when they keep
 * a take, in the suite library folder:
 *
 *   <library>/calls/keep-<yyyy-mm-dd-hh-mm-ss>-<id8>.json
 *   { "format": "mtilt-keep-call", "formatVersion": 1, "id", "piece", "when", "take": "<the take folder>",
 *     "clock": "steady", "start": <ns>, "end": <ns>,
 *     "group": { "id", "name" }, "invite": "effects" | "members", "answerBy": <ns>, "title", "host", "from" }
 *
 * A member that heard or played something in that stretch answers once, before answerBy, by adding its files beside
 * the take's and listing them in lanes/<piece>[-n].json (an add-on: the manifest stays the caller's). This header has
 * the parts every DPF piece needs for that, as plain C++17 over the suite's own Json and SuiteLibrary:
 *
 *   ClockMarks      where a piece's sample count stood on the shared clock (steady_clock, the same for every process
 *                   on the computer), a copy of Vane's Source/Takes/ClockMarks.h
 *   Call, readCall  a call file read back (false when it isn't one, or its folder holds no manifest)
 *   recentCalls     the calls left in the last few minutes, oldest first; CallWatcher, the ones not yet seen
 *   reserveAddOn    lanes/<stem>.json (else <stem>-2…) taken under the lock every piece shares, JUCE's included:
 *                   JUCE's InterProcessLock("enkerli-take-lanes") is a file lock on ~/Library/Caches/com.juce.locks/
 *                   on the Mac and /var/tmp on Linux, and a named mutex on Windows; this takes the same ones
 *   writeWav16      a mono or stereo 16-bit WAV
 *   writeMidi1      a type-1 MIDI file: track 0 the tempo, time signature and a marker, track 1 the MIDI
 *   member          the add-on's member block
 *
 * Never the audio thread, except ClockMarks::mark.
 */
#ifndef ENKERLI_KEEP_ANSWER_HPP_INCLUDED
#define ENKERLI_KEEP_ANSWER_HPP_INCLUDED

#include "Json.hpp"
#include "../../../packages/library/native/SuiteChords.hpp"   // groupSlug, groupsMatch, steadyNanos; SuiteLibrary.hpp

#include <algorithm>
#include <atomic>
#include <cerrno>
#include <cstdlib>
#include <ctime>
#include <chrono>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <filesystem>
#include <fstream>
#include <mutex>
#include <set>
#include <string>
#include <system_error>
#include <vector>

#if defined(_WIN32)
 #ifndef WIN32_LEAN_AND_MEAN
  #define WIN32_LEAN_AND_MEAN
 #endif
 #include <windows.h>
#else
 #include <fcntl.h>
 #include <unistd.h>
#endif

namespace enkerli {
namespace takes {

namespace fs = std::filesystem;
using suitechords::steadyNanos;
using suitechords::groupSlug;
using suitechords::groupsMatch;

// ── The shared clock ────────────────────────────────────────────────────────────────────────────────────────────

/**
 * Clock marks (Vane's Source/Takes/ClockMarks.h): the audio thread marks each block's first sample with the shared
 * clock at the block's start; a mark is kept every quarter second, and whenever the clock and the samples part (the
 * host stopped processing, or a bounce ran faster than real time). 2048 marks cover at least eight minutes.
 */
class ClockMarks
{
public:
    static constexpr int kMarks = 2048;

    void reset(double sampleRate)
    {
        sr = sampleRate > 0 ? sampleRate : 48000.0;
        count.store(0);
        lastPos = -1; lastNs = 0; lastStored = -1;
    }

    /** Audio thread: the block starting at sample `pos` started at `ns` on the shared clock. */
    void mark(int64_t pos, int64_t ns)
    {
        bool store = lastStored < 0 || pos - lastStored >= (int64_t) (0.25 * sr);
        if (! store && lastPos >= 0)
        {
            const double expected = (double) lastNs + (double) (pos - lastPos) / sr * 1.0e9;
            if (std::abs((double) ns - expected) > 20.0e6) store = true;   // more than 20 ms off: a gap
        }
        lastPos = pos; lastNs = ns;
        if (! store) return;
        const int64_t n = count.load(std::memory_order_relaxed);
        auto& m = marks[(size_t) (n % kMarks)];
        m.pos.store(pos, std::memory_order_relaxed);
        m.ns.store(ns, std::memory_order_relaxed);
        count.store(n + 1, std::memory_order_release);
        lastStored = pos;
    }

    /** Any thread: the sample heard at `ns`. False before the first mark still kept; in a gap, the first sample after it. */
    bool position(int64_t ns, int64_t& pos) const
    {
        const int64_t n = count.load(std::memory_order_acquire);
        const int64_t lo = n > kMarks ? n - kMarks + 8 : 0;   // (the oldest few may be being overwritten)
        for (int64_t i = n - 1; i >= lo; --i)
        {
            const auto& m = marks[(size_t) (i % kMarks)];
            const int64_t mns = m.ns.load(std::memory_order_relaxed);
            if (mns > ns) continue;
            pos = m.pos.load(std::memory_order_relaxed) + (int64_t) ((double) (ns - mns) * sr / 1.0e9);
            if (i + 1 < n)
            {
                const int64_t next = marks[(size_t) ((i + 1) % kMarks)].pos.load(std::memory_order_relaxed);
                if (pos > next) pos = next;
            }
            return true;
        }
        return false;
    }

    /** Any thread: the shared clock's time at sample `pos`. False before the first mark still kept. */
    bool time(int64_t pos, int64_t& ns) const
    {
        const int64_t n = count.load(std::memory_order_acquire);
        const int64_t lo = n > kMarks ? n - kMarks + 8 : 0;
        for (int64_t i = n - 1; i >= lo; --i)
        {
            const auto& m = marks[(size_t) (i % kMarks)];
            const int64_t mpos = m.pos.load(std::memory_order_relaxed);
            if (mpos > pos) continue;
            ns = m.ns.load(std::memory_order_relaxed) + (int64_t) ((double) (pos - mpos) / sr * 1.0e9);
            return true;
        }
        return false;
    }

    double rate() const { return sr; }

private:
    struct Mark { std::atomic<int64_t> pos { 0 }, ns { 0 }; };
    Mark marks[kMarks];
    std::atomic<int64_t> count { 0 };
    double sr = 48000.0;
    int64_t lastPos = -1, lastNs = 0, lastStored = -1;   // audio thread only
};

// ── Calls ───────────────────────────────────────────────────────────────────────────────────────────────────────

struct Call
{
    std::string id, piece, from, title, invite = "effects";
    fs::path take;
    int64_t start = 0, end = 0, answerBy = 0;   // ns on the shared clock; answerBy 0: none given
    std::string groupId, groupName;              // empty: no group
    double hostBpm = 0, hostBeat = 0;            // 0: none
    std::string hostMeter;
};

inline fs::path callsDir()
{
    const fs::path lib = suitelib::libraryDir();
    return lib.empty() ? lib : lib / "calls";
}

/** A take folder's manifest: "<folder>.json" (since 2026-12-20), else take.json; empty when neither is there. */
inline fs::path manifestOf(const fs::path& take)
{
    std::error_code ec;
    const fs::path own = take / (take.filename().string() + ".json");
    if (fs::is_regular_file(own, ec)) return own;
    const fs::path older = take / "take.json";
    if (fs::is_regular_file(older, ec)) return older;
    return fs::path();
}

inline bool readText(const fs::path& f, std::string& out, size_t most = 1 << 20)
{
    std::ifstream in(f, std::ios::binary);
    if (! in) return false;
    out.assign(std::istreambuf_iterator<char>(in), std::istreambuf_iterator<char>());
    return out.size() <= most;
}

inline int64_t asNanos(const Json& v) { return v.isNumber() ? (int64_t) std::llround(v.asNumber()) : 0; }

/** A call file read back; false when it isn't one, or names no take folder with a manifest in it. */
inline bool readCall(const fs::path& f, Call& c)
{
    std::string text;
    if (! readText(f, text, 64 * 1024)) return false;
    bool ok = false;
    const Json j = Json::parse(text, &ok);
    if (! ok || ! j.isObject() || j.text("format") != "mtilt-keep-call" || j.number("formatVersion", 0) != 1) return false;
    if (j.text("clock") != "steady") return false;
    const std::string path = j.text("take");
    if (path.empty() || ! fs::path(path).is_absolute()) return false;
    c.take = fs::path(path);
    std::error_code ec;
    if (! fs::is_directory(c.take, ec) || manifestOf(c.take).empty()) return false;
    c.id = j.text("id");
    c.piece = j.text("piece");
    c.start = asNanos(j.get("start"));
    c.end = asNanos(j.get("end"));
    const Json& g = j.get("group");
    c.groupId = groupSlug(g.text("id"));
    c.groupName = g.text("name");
    if (c.groupId.empty()) c.groupId = groupSlug(c.groupName);
    c.invite = j.text("invite") == "members" ? "members" : "effects";
    c.answerBy = asNanos(j.get("answerBy"));
    c.title = j.text("title");
    const Json& h = j.get("host");
    c.hostBpm = h.number("bpm", 0.0);
    c.hostBeat = h.number("beat", 0.0);
    c.hostMeter = h.text("meter");
    c.from = j.text("from");
    return ! c.id.empty() && c.end > c.start;
}

/** The calls left in the last `minutes`, oldest first (by name, which starts with the time). */
inline std::vector<Call> recentCalls(double minutes = 5.0)
{
    std::vector<Call> out;
    const fs::path dir = callsDir();
    std::error_code ec;
    if (dir.empty() || ! fs::is_directory(dir, ec)) return out;
    const auto since = fs::file_time_type::clock::now() - std::chrono::duration_cast<fs::file_time_type::duration>(std::chrono::duration<double>(minutes * 60.0));
    std::vector<fs::path> files;
    for (fs::directory_iterator it(dir, ec), end; ! ec && it != end; it.increment(ec))
    {
        const std::string name = it->path().filename().string();
        if (name.size() < 10 || name.compare(0, 5, "keep-") != 0 || name.compare(name.size() - 5, 5, ".json") != 0) continue;
        std::error_code tec;
        if (fs::last_write_time(it->path(), tec) < since || tec) continue;
        files.push_back(it->path());
    }
    std::sort(files.begin(), files.end());
    for (const auto& f : files)
    {
        Call c;
        if (readCall(f, c)) out.push_back(c);
    }
    return out;
}

/** The calls not yet seen. Calls left before the piece started aren't for it. */
class CallWatcher
{
public:
    CallWatcher() { for (const auto& c : recentCalls()) seen.insert(c.id); }
    std::vector<Call> fresh()
    {
        std::vector<Call> out;
        for (const auto& c : recentCalls())
            if (seen.insert(c.id).second) out.push_back(c);
        return out;
    }
private:
    std::set<std::string> seen;
};

/** Whether a call invites this kind of piece: effects always; instruments only by "members". */
inline bool invites(const Call& c, bool effect) { return effect || c.invite == "members"; }

// ── The add-on ──────────────────────────────────────────────────────────────────────────────────────────────────

/**
 * The lock every piece takes to reserve an add-on's name: JUCE's InterProcessLock("enkerli-take-lanes"), which Vane
 * and Cushion use, taken the same way, so a DPF piece and a JUCE piece answering at once never share a name. Inside
 * one process, a mutex too (a file lock is the process's, not the thread's).
 */
class LanesLock
{
public:
    LanesLock() : hold(processMutex())
    {
#if defined(_WIN32)
        handle = CreateMutexW(nullptr, TRUE, L"Global\\enkerli-take-lanes");
        if (handle == nullptr) handle = CreateMutexW(nullptr, TRUE, L"Local\\enkerli-take-lanes");
        if (handle != nullptr && GetLastError() == ERROR_ALREADY_EXISTS) WaitForSingleObject(handle, 5000);
#else
        std::vector<fs::path> where;
 #if defined(__APPLE__)
        if (const char* home = std::getenv("HOME")) where.push_back(fs::path(home) / "Library/Caches/com.juce.locks");
        where.push_back("/tmp/com.juce.locks");
 #else
        std::error_code ec;
        where.push_back(fs::is_directory("/var/tmp", ec) ? fs::path("/var/tmp") : fs::path("/tmp"));
 #endif
        for (const auto& d : where)
        {
            std::error_code ec;
            fs::create_directories(d, ec);
            fd = ::open((d / "enkerli-take-lanes").string().c_str(), O_RDWR | O_CREAT, 0644);
            if (fd < 0) continue;
            struct flock fl {};
            fl.l_whence = SEEK_SET;
            fl.l_type = F_WRLCK;
            const int64_t until = steadyNanos() + 5'000'000'000LL;   // never wait forever
            for (;;)
            {
                if (fcntl(fd, F_SETLK, &fl) >= 0) return;
                if (errno == EBADF || errno == ENOTSUP) break;
                if (steadyNanos() > until) return;                     // go on unlocked rather than never answer
                usleep(10'000);
            }
            ::close(fd); fd = -1;
        }
#endif
    }
    ~LanesLock()
    {
#if defined(_WIN32)
        if (handle != nullptr) { ReleaseMutex(handle); CloseHandle(handle); }
#else
        if (fd >= 0)
        {
            struct flock fl {};
            fl.l_whence = SEEK_SET;
            fl.l_type = F_UNLCK;
            fcntl(fd, F_SETLKW, &fl);
            ::close(fd);
        }
#endif
    }
    LanesLock(const LanesLock&) = delete;
    LanesLock& operator=(const LanesLock&) = delete;

private:
    static std::mutex& processMutex() { static std::mutex m; return m; }
    std::lock_guard<std::mutex> hold;
#if defined(_WIN32)
    HANDLE handle = nullptr;
#else
    int fd = -1;
#endif
};

/** "<stem><ext>" in `dir` if free, else "<stem>-2<ext>", "<stem>-3<ext>"… (KeepCall.h's freeName). */
inline fs::path freeName(const fs::path& dir, const std::string& stem, const std::string& ext)
{
    std::error_code ec;
    fs::path f = dir / (stem + ext);
    for (int i = 2; fs::exists(f, ec) && i < 100; ++i) f = dir / (stem + "-" + std::to_string(i) + ext);
    return f;
}

inline bool writeText(const fs::path& f, const std::string& text)
{
    std::ofstream out(f, std::ios::binary | std::ios::trunc);
    if (! out) return false;
    out.write(text.data(), (std::streamsize) text.size());
    return (bool) out;
}

/** Takes lanes/<stem>.json (else <stem>-2…) in the take folder and holds it with an empty add-on; empty with
    `error` set when it can't. */
inline fs::path reserveAddOn(const fs::path& take, const std::string& stem, std::string& error)
{
    std::error_code ec;
    const fs::path lanes = take / "lanes";
    fs::create_directories(lanes, ec);
    if (! fs::is_directory(lanes, ec)) { error = "could not make " + lanes.string(); return fs::path(); }
    const LanesLock lock;
    const fs::path f = freeName(lanes, stem, ".json");
    if (! writeText(f, "{}")) { error = "could not write " + f.string(); return fs::path(); }
    return f;
}

// ── Files ───────────────────────────────────────────────────────────────────────────────────────────────────────

namespace detail {
inline void le16(std::string& s, uint32_t v) { s += char(v & 255); s += char((v >> 8) & 255); }
inline void le32(std::string& s, uint32_t v) { le16(s, v & 0xffff); le16(s, v >> 16); }
inline void be16(std::string& s, uint32_t v) { s += char((v >> 8) & 255); s += char(v & 255); }
inline void be32(std::string& s, uint32_t v) { be16(s, v >> 16); be16(s, v & 0xffff); }
inline void vlq(std::string& s, uint32_t v)
{
    char b[5]; int n = 0;
    b[n++] = char(v & 0x7f);
    while ((v >>= 7) != 0) b[n++] = char(0x80 | (v & 0x7f));
    while (n) s += b[--n];
}
} // namespace detail

/** 16-bit samples (interleaved when stereo) written as a WAV. */
inline bool writeWav16(const fs::path& f, const int16_t* samples, size_t frames, int channels, double rate)
{
    std::string s;
    const uint32_t data = uint32_t(frames * size_t(channels) * 2);
    s += "RIFF"; detail::le32(s, 36 + data); s += "WAVE";
    s += "fmt "; detail::le32(s, 16); detail::le16(s, 1); detail::le16(s, uint32_t(channels));
    detail::le32(s, uint32_t(std::lround(rate))); detail::le32(s, uint32_t(std::lround(rate)) * uint32_t(channels) * 2);
    detail::le16(s, uint32_t(channels) * 2); detail::le16(s, 16);
    s += "data"; detail::le32(s, data);
    s.reserve(s.size() + data);
    for (size_t i = 0; i < frames * size_t(channels); ++i) detail::le16(s, uint16_t(samples[i]));
    return writeText(f, s);
}

/** One MIDI message for a take's file: where it was played (a sample) and its bytes (channel messages only). */
struct TimedMidi { int64_t pos = 0; uint8_t d[3] {}; uint8_t n = 0; };

/**
 * A type-1 MIDI file at 960 ticks a quarter: track 0 the tempo (bpm, 120 when none), the time signature (when given)
 * and `marker`; track 1 `setup` at its start, then `events`, each at its time after `start` (samples at `rate`).
 */
inline bool writeMidi1(const fs::path& f, const std::vector<TimedMidi>& setup, const std::vector<TimedMidi>& events,
                       int64_t start, double rate, double bpm, int meterNum, int meterDen, const std::string& marker)
{
    const uint32_t usPerQuarter = uint32_t(std::lround(60.0e6 / (bpm >= 20.0 ? bpm : 120.0)));
    const double ticksPerSample = 960.0 * 1.0e6 / usPerQuarter / (rate > 0 ? rate : 48000.0);
    std::string t0;
    detail::vlq(t0, 0); t0 += char(0xff); t0 += char(0x51); t0 += char(3);
    t0 += char((usPerQuarter >> 16) & 255); t0 += char((usPerQuarter >> 8) & 255); t0 += char(usPerQuarter & 255);
    if (meterNum > 0 && meterDen > 0)
    {
        int pow2 = 0; for (int d = meterDen; d > 1; d >>= 1) ++pow2;
        detail::vlq(t0, 0); t0 += char(0xff); t0 += char(0x58); t0 += char(4);
        t0 += char(meterNum); t0 += char(pow2); t0 += char(24); t0 += char(8);
    }
    if (! marker.empty())
    {
        const std::string m = marker.substr(0, 200);
        detail::vlq(t0, 0); t0 += char(0xff); t0 += char(0x06); detail::vlq(t0, uint32_t(m.size())); t0 += m;
    }
    detail::vlq(t0, 0); t0 += char(0xff); t0 += char(0x2f); t0 += char(0);

    std::string t1;
    for (const auto& e : setup) { if (e.n == 0) continue; detail::vlq(t1, 0); t1.append((const char*) e.d, e.n); }
    uint64_t last = 0;
    for (const auto& e : events)
    {
        if (e.n == 0 || e.d[0] < 0x80 || e.d[0] >= 0xf0) continue;
        const uint64_t tick = uint64_t(std::max<double>(0.0, std::floor(double(e.pos - start) * ticksPerSample + 0.5)));
        const uint64_t at = std::max(tick, last);
        detail::vlq(t1, uint32_t(at - last));
        t1.append((const char*) e.d, e.n);
        last = at;
    }
    detail::vlq(t1, 0); t1 += char(0xff); t1 += char(0x2f); t1 += char(0);

    std::string s = "MThd";
    detail::be32(s, 6); detail::be16(s, 1); detail::be16(s, 2); detail::be16(s, 960);
    s += "MTrk"; detail::be32(s, uint32_t(t0.size())); s += t0;
    s += "MTrk"; detail::be32(s, uint32_t(t1.size())); s += t1;
    return writeText(f, s);
}

/** The add-on's `member` block: who answered, in which group, and (an effect) whose sound it heard. */
inline Json member(const std::string& label, const std::string& group, const std::string& follows = std::string(),
                   const std::string& trackName = std::string(), const std::string& trackColour = std::string())
{
    Json o = Json::object();
    o.set("label", Json::string(label));
    if (! trackName.empty())
    {
        Json t = Json::object();
        t.set("name", Json::string(trackName));
        if (! trackColour.empty()) t.set("color", Json::string(trackColour));
        o.set("track", t);
    }
    std::string g = group;
    g.erase(0, g.find_first_not_of(" \t\r\n"));
    g.erase(g.find_last_not_of(" \t\r\n") + 1);
    o.set("group", g.empty() ? Json() : Json::string(g));
    o.set("follows", follows.empty() ? Json() : Json::string(follows));
    return o;
}

/** "Swoop", "Swoop 2"… from an add-on's stem ("swoop", "swoop-2"). */
inline std::string numberedLabel(const std::string& name, const std::string& stem)
{
    const auto dash = stem.rfind('-');
    if (dash == std::string::npos || dash + 1 >= stem.size()) return name;
    const std::string n = stem.substr(dash + 1);
    return n.find_first_not_of("0123456789") == std::string::npos ? name + " " + n : name;
}

/** Now as ISO 8601 (UTC, seconds). */
inline std::string isoNow()
{
    const auto t = std::chrono::system_clock::to_time_t(std::chrono::system_clock::now());
    std::tm g {};
#if defined(_WIN32)
    gmtime_s(&g, &t);
#else
    gmtime_r(&t, &g);
#endif
    char b[32];
    std::strftime(b, sizeof b, "%Y-%m-%dT%H:%M:%SZ", &g);
    return b;
}

} // namespace takes
} // namespace enkerli

#endif
