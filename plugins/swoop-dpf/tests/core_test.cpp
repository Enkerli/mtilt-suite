// SPDX-License-Identifier: CC0-1.0
// Swoop's core on its own (core/SwoopCore.hpp): the page's MPE plays in its one sound (the ribbons and the pads on
// channels of their own) and goes out in order; the host's held notes are heard as a chord once they settle, neither
// played nor passed on; the level and the session are kept; as Swoop MIDI it has no sound; the page's thread and the
// audio thread run at once without a lock (TSan, in `make core-tsan`).
//
// Build and run: make -C tests   (plain, ASan/UBSan, TSan)
#include "../core/SwoopCore.hpp"

#include <chrono>
#include <filesystem>
#include <fstream>
#include <iterator>
#include <cmath>
#include <cstdio>
#include <string>
#include <thread>
#include <vector>

static int gFailures = 0, gChecks = 0;
#define CHECK(cond, ...) do { ++gChecks; if (!(cond)) { ++gFailures; std::printf("  FAIL %s:%d: ", __FILE__, __LINE__); std::printf(__VA_ARGS__); std::printf("\n"); } } while (0)

struct TestShell : menagerieplug::Shell
{
    std::vector<std::pair<std::string, std::string>> emitted;
    void emit(const char* id, const std::string& payload) override { emitted.emplace_back(id, payload); }
    void saveFile(const std::string&, const std::vector<uint8_t>&) override {}
    void openFile(const std::string&) override {}
    int count(const std::string& id) const { int n = 0; for (auto& e : emitted) if (e.first == id) ++n; return n; }
    std::string last(const std::string& id) const { for (auto it = emitted.rbegin(); it != emitted.rend(); ++it) if (it->first == id) return it->second; return ""; }
};

static bool send(swoopplug::SwoopCore& c, TestShell& sh, const std::string& json)
{
    const std::string wire = "enkerli " + json;
    return c.handleWire(wire.c_str(), wire.size(), sh);
}
static std::string bytes(std::initializer_list<int> b)
{
    std::string s = "[";
    for (int x : b) { if (s.size() > 1) s += ","; s += std::to_string(x); }
    return s + "]";
}

struct Block
{
    std::vector<float> L, R;
    std::vector<std::vector<uint8_t>> out;
    float peak = 0;
};
static Block render(swoopplug::SwoopCore& c, uint32_t frames, const std::vector<menagerieplug::HostMidi>& in = {}, int room = 1 << 20)
{
    Block b; b.L.assign(frames, 9.f); b.R.assign(frames, 9.f);
    c.render(b.L.data(), b.R.data(), frames, in.data(), uint32_t(in.size()), [&](uint32_t, const uint8_t* d, uint8_t n) {
        if (room-- <= 0) return false;
        b.out.emplace_back(d, d + n); return true;
    });
    for (uint32_t i = 0; i < frames; ++i) b.peak = std::max(b.peak, std::max(std::fabs(b.L[i]), std::fabs(b.R[i])));
    return b;
}


// ── Group takes (core/SwoopTakes.hpp) ───────────────────────────────────────────────────────────────────────────

namespace fs = std::filesystem;

static std::string readFile(const fs::path& f)
{
    std::ifstream in(f, std::ios::binary);
    return std::string(std::istreambuf_iterator<char>(in), std::istreambuf_iterator<char>());
}
static void writeFile(const fs::path& f, const std::string& text) { std::ofstream(f, std::ios::binary) << text; }

/** A group take folder, as Cushion or Frankensax writes one: its manifest named after the folder. */
static fs::path groupTake(const fs::path& root, const std::string& name)
{
    const fs::path dir = root / name;
    fs::create_directories(dir);
    writeFile(dir / (name + ".json"), "{\"format\":\"mtilt-take\",\"formatVersion\":1,\"piece\":\"cushion\",\"lanes\":[]}");
    return dir;
}
/** A keep call, as KeepCall.h writes it. */
static void keepCall(const fs::path& lib, const std::string& id, const fs::path& take, int64_t start, int64_t end,
                     const std::string& group, const std::string& invite = "members", int64_t answerBy = -1)
{
    fs::create_directories(lib / "calls");
    std::string j = "{\"format\":\"mtilt-keep-call\",\"formatVersion\":1,\"id\":\"" + id + "\",\"piece\":\"cushion\","
                    "\"when\":\"2026-12-28T15:00:00Z\",\"take\":\"" + take.string() + "\",\"clock\":\"steady\","
                    "\"start\":" + std::to_string(start) + ",\"end\":" + std::to_string(end);
    if (! group.empty()) j += ",\"group\":{\"id\":\"" + enkerli::takes::groupSlug(group) + "\",\"name\":\"" + group + "\"}";
    if (! invite.empty()) j += ",\"invite\":\"" + invite + "\"";
    j += ",\"answerBy\":" + std::to_string(answerBy >= 0 ? answerBy : end + 20'000'000'000LL) + ",\"from\":\"cushion-1\"}";
    writeFile(lib / "calls" / ("keep-2026-12-28-15-00-00-" + id + ".json"), j);
}
/** Real time, so the clock marks and the samples agree, as in a host: each block is due 10 ms after the last, not 10 ms
    after the last one finished. GitHub's Macs can take 30 ms or more over a 10 ms sleep, and then the blocks behind catch up. */
static void play(swoopplug::SwoopCore& c, int blocks, float* peak = nullptr)
{
    std::vector<float> L(480), R(480);
    auto due = std::chrono::steady_clock::now();
    for (int i = 0; i < blocks; ++i)
    {
        c.render(L.data(), R.data(), 480, nullptr, 0, [](uint32_t, const uint8_t*, uint8_t) { return true; });
        if (peak) for (float v : L) *peak = std::max(*peak, std::fabs(v));
        due += std::chrono::milliseconds(10);
        std::this_thread::sleep_until(due);
    }
}
static void out(swoopplug::SwoopCore& c, TestShell& sh, std::initializer_list<int> b) { send(c, sh, "{\"id\":\"swoopOut\",\"payload\":{\"bytes\":" + bytes(b) + "}}"); }

/** A type-1 MIDI file's track 1 as (tick, bytes) events; empty when it isn't one. */
static std::vector<std::pair<uint64_t, std::vector<uint8_t>>> track1(const std::string& f)
{
    std::vector<std::pair<uint64_t, std::vector<uint8_t>>> ev;
    if (f.size() < 14 || f.compare(0, 4, "MThd") != 0) return ev;
    size_t i = 14;
    for (int t = 0; t < 2 && i + 8 <= f.size(); ++t)
    {
        const size_t len = (uint8_t(f[i + 4]) << 24) | (uint8_t(f[i + 5]) << 16) | (uint8_t(f[i + 6]) << 8) | uint8_t(f[i + 7]);
        const size_t from = i + 8, to = from + len;
        if (t == 1)
        {
            uint64_t tick = 0;
            for (size_t k = from; k < to;)
            {
                uint32_t d = 0; uint8_t b;
                do { b = uint8_t(f[k++]); d = (d << 7) | (b & 127); } while (b & 128);
                tick += d;
                const uint8_t st = uint8_t(f[k]);
                if (st == 0xff) { const uint8_t n = uint8_t(f[k + 2]); k += 3 + n; continue; }
                const int n = ((st & 0xf0) == 0xc0 || (st & 0xf0) == 0xd0) ? 2 : 3;
                ev.push_back({ tick, std::vector<uint8_t>(f.begin() + long(k), f.begin() + long(k + n)) });
                k += size_t(n);
            }
        }
        i = to;
    }
    return ev;
}

/** Which sample was heard when, on a made-up clock, so it doesn't depend on how busy this machine is. */
static void clockMarks()
{
    std::puts("clock marks: a time finds its sample while the audio keeps up, late or early by a little, and across a stop");
    constexpr int64_t ms = 1'000'000, block = 480;   // 10 ms at 48 kHz
    const int64_t from = 5'000 * ms;
    enkerli::takes::ClockMarks k;
    k.reset(48000);
    int64_t pos = 0, ns = from, got = -1;
    CHECK(! k.position(from, got), "nothing before the first block");
    auto run = [&](int blocks, bool uneven) { for (int i = 0; i < blocks; ++i) { k.mark(pos, ns + (uneven ? (i % 3) * 4 * ms : 0)); pos += block; ns += 10 * ms; } };
    run(100, true);          // a second, its blocks up to 8 ms late
    ns += 700 * ms;          // the host stops running it
    const int64_t back = ns;
    run(100, false);         // and another second
    auto near = [&](int64_t at, int64_t want, const char* what) {
        const bool ok = k.position(at, got);
        CHECK(ok && std::llabs(got - want) <= block, "%s: sample %lld, not %lld", what, (long long) got, (long long) want);
    };
    CHECK(! k.position(from - ms, got), "a time before the first block has no sample");
    near(from + 500 * ms, 24000, "half a second in");
    near(from + 990 * ms, 47520, "just before the stop");
    near(back - 300 * ms, 48000, "in the stop, the first sample after it");
    near(back + 500 * ms, 72000, "half a second after the stop");
    int64_t a = 0, b = 0;
    CHECK(k.position(from + 500 * ms, a) && k.position(back + 500 * ms, b) && std::llabs((b - a) - 48000) <= block,
          "a stretch over the stop holds the second of sound made in it, not the 1.7 s that passed (%lld samples)", (long long) (b - a));
}

static void groupTakes(const fs::path& lib, const std::string& lead)
{
    const fs::path groups = lib.parent_path() / "swoop-core-test-takes";
    fs::remove_all(groups);
    fs::remove_all(lib / "calls");
    fs::remove_all(lib / "logs");

    std::puts("group takes: Swoop answers its group's Keep with its MPE, its sound and its session, window or not");
    TestShell sh;
    swoopplug::SwoopCore c(48000);
    enkerli::takes::CallWatcher watcher;   // the plugin's thread starts with one; calls left before it aren't for it
    send(c, sh, "{\"id\":\"swoopKeep\",\"payload\":{\"session\":{\"group\":\" horns\",\"sound\":\"builtin:subtractive/Hollow lead\",\"chart\":\"Dm7 | G7\"}}}");
    CHECK(c.groupName() == " horns", "the Group comes from the session (%s)", c.groupName().c_str());
    send(c, sh, "{\"id\":\"swoopSound\",\"payload\":{\"id\":\"menageriePreset\",\"payload\":{\"preset\":" + lead + "}}}");
    // the zone and bend range, as the page sends them before any note
    out(c, sh, {0xb0, 101, 0}); out(c, sh, {0xb0, 100, 6}); out(c, sh, {0xb0, 6, 15});
    out(c, sh, {0xb1, 101, 0}); out(c, sh, {0xb1, 100, 0}); out(c, sh, {0xb1, 6, 48});
    play(c, 10);
    out(c, sh, {0x92, 60, 90});              // a note that starts before the take and lasts into it
    out(c, sh, {0xe2, 0, 70});
    play(c, 10);
    const int64_t t0 = enkerli::takes::steadyNanos();
    const int64_t s0 = c.takes().total();
    play(c, 5);   // (a block or so either side of a moment is as close as the clock marks place it, as in a host)
    out(c, sh, {0xe2, 0, 80});
    out(c, sh, {0x93, 64, 100}); out(c, sh, {0xb3, 74, 90}); out(c, sh, {0xd3, 70});
    send(c, sh, "{\"id\":\"swoopSound\",\"payload\":{\"id\":\"menagerieMidi\",\"payload\":{\"bytes\":" + bytes({0x93, 64, 100}) + "}}}");
    float peak = 0;
    play(c, 30, &peak);
    out(c, sh, {0x83, 64, 0});
    send(c, sh, "{\"id\":\"swoopSound\",\"payload\":{\"id\":\"menagerieMidi\",\"payload\":{\"bytes\":" + bytes({0x83, 64, 0}) + "}}}");
    play(c, 10);
    const int64_t t1 = enkerli::takes::steadyNanos();
    const int64_t s1 = c.takes().total();
    CHECK(peak > 0.001f, "Swoop's sound played (peak %g)", peak);

    const fs::path take = groupTake(groups, "2026-12-28 10-00-00 Horns");
    keepCall(lib, "call-horns", take, t0, t1, "Horns");
    CHECK(c.answerCalls(watcher, "Swoop", "swoop-a") == 1, "answered its group's call");
    CHECK(c.answerCalls(watcher, "Swoop", "swoop-a") == 0, "once");

    const std::string addOnText = readFile(take / "lanes" / "swoop.json");
    bool ok = false;
    const enkerli::Json a = enkerli::Json::parse(addOnText, &ok);
    CHECK(ok && a.text("format") == "mtilt-take-lanes" && a.number("formatVersion", 0) == 1, "an add-on: %s", addOnText.c_str());
    CHECK(a.text("piece") == "swoop" && a.text("call") == "call-horns", "Swoop's, for that call");
    CHECK(a.get("member").text("label") == "Swoop" && a.get("member").text("group") == "horns", "its member block: %s", a.get("member").dump().c_str());
    std::string kinds;
    for (const auto& l : a.get("lanes").items()) kinds += l.text("kind") + (l.text("role").empty() ? "" : ":" + l.text("role")) + ",";
    CHECK(kinds == "notes,pressure,slide,audio:stem,", "its lanes: %s", kinds.c_str());
    const std::string mid = a.get("files").text("midi");
    CHECK(mid == "2026-12-28 10-00-00 Horns swoop.mid", "its MIDI file named after the take (%s)", mid.c_str());
    CHECK(fs::exists(take / "2026-12-28 10-00-00 Horns swoop.wav"), "its sound");
    CHECK(a.get("state").text("preset") == "Hollow lead" && a.get("state").text("file") == "state/swoop/session.json", "its state: %s", a.get("state").dump().c_str());
    CHECK(readFile(take / "state/swoop/session.json").find("\"chart\":\"Dm7 | G7\"") != std::string::npos, "the session as it stood");
    CHECK(a.number("notes", 0) == 2, "two notes (%g)", a.number("notes", 0));
    for (const auto& l : a.get("lanes").items())
        if (l.text("kind") == "audio")
        {
            // all the sound made between the two moments. Not the time between them: a machine that stops running the
            // audio for a while makes less sound than time passes, and a take can only hold what was made (clockMarks
            // checks how times and samples match, on a clock of its own).
            const double secs = l.number("seconds", 0), want = double(s1 - s0) / 48000.0;
            CHECK(std::fabs(secs - want) < 0.05, "the stretch: %.3f s of the %.3f made", secs, want);
        }

    const auto ev = track1(readFile(take / mid));
    if (std::getenv("SWOOP_TEST_VERBOSE")) for (const auto& e : ev) { std::printf("    %llu:", (unsigned long long) e.first); for (auto b : e.second) std::printf(" %02x", b); std::puts(""); }
    CHECK(ev.size() >= 6 && ev[0].second == std::vector<uint8_t>({0xb0, 101, 0}), "the zone and bend range first (%zu events)", ev.size());
    auto find = [&](std::vector<uint8_t> b) { for (size_t i = 0; i < ev.size(); ++i) if (ev[i].second == b) return long(i); return -1L; };
    const long held = find({0x92, 60, 90}), bend = find({0xe2, 0, 70}), second = find({0x93, 64, 100}), off = find({0x82, 60, 0});
    CHECK(held >= 0 && ev[size_t(held)].first == 0, "the note already sounding begins at the take's start");
    CHECK(bend >= 0 && bend < held && ev[size_t(bend)].first == 0, "with its bend as it stood");
    CHECK(second > held && ev[size_t(second)].first > 0, "then what was played in the take");
    CHECK(off == long(ev.size()) - 1, "the note still sounding stops at the end");
    CHECK(find({0xe2, 0, 80}) > held, "the glide in the take");

    std::puts("group takes: another group, no invitation, the take closed, no Group, nothing played: no answer");
    out(c, sh, {0x82, 60, 0});   // the held note lets go
    play(c, 3);
    {
        const fs::path other = groupTake(groups, "2026-12-28 10-01-00 Strings");
        keepCall(lib, "call-strings", other, t0, t1, "Strings");
        const fs::path fx = groupTake(groups, "2026-12-28 10-02-00 Horns effects");
        keepCall(lib, "call-effects", fx, t0, t1, "Horns", "effects");
        const fs::path late = groupTake(groups, "2026-12-28 10-03-00 Horns late");
        keepCall(lib, "call-late", late, t0, t1, "Horns", "members", enkerli::takes::steadyNanos() - 1);
        const fs::path none = groupTake(groups, "2026-12-28 10-04-00 No group");
        keepCall(lib, "call-none", none, t0, t1, "");
        CHECK(c.answerCalls(watcher, "Swoop", "swoop-a") == 0, "none of them");
        const std::string logText = readFile(lib / "logs" / "swoop.log");
        CHECK(logText.find("call call-str from cushion (group Strings") != std::string::npos
              && logText.find("another group (the call's strings, Swoop's horns)") != std::string::npos, "the log says why: %s", logText.c_str());
        CHECK(logText.find("invites effects only") != std::string::npos && logText.find("closed ") != std::string::npos
              && logText.find("names no group") != std::string::npos, "for each of them");
        c.idle(sh);
        CHECK(sh.last("swoopTakeNote").find("Swoop passed it over") != std::string::npos, "and the page hears it: %s", sh.last("swoopTakeNote").c_str());
        CHECK(! fs::exists(other / "lanes") && ! fs::exists(fx / "lanes") && ! fs::exists(late / "lanes") && ! fs::exists(none / "lanes"), "nothing written");

        send(c, sh, "{\"id\":\"swoopLevel\",\"payload\":{\"level\":0}}");   // (Hollow lead's tail rings on a while)
        play(c, 3);
        const int64_t q0 = enkerli::takes::steadyNanos();
        play(c, 20);
        const fs::path quiet = groupTake(groups, "2026-12-28 10-05-00 Horns quiet");
        keepCall(lib, "call-quiet", quiet, q0, enkerli::takes::steadyNanos(), "Horns");
        CHECK(c.answerCalls(watcher, "Swoop", "swoop-a") == 0 && ! fs::exists(quiet / "lanes"), "nothing played then: nothing added");
        CHECK(readFile(lib / "logs" / "swoop.log").find("added nothing: nothing played then") != std::string::npos, "logged, with what the memory held");

        const fs::path before = groupTake(groups, "2026-12-28 10-06-00 Horns before");
        keepCall(lib, "call-before", before, t0 - 60'000'000'000LL, t0 - 50'000'000'000LL, "Horns");
        CHECK(c.answerCalls(watcher, "Swoop", "swoop-a") == 0 && ! fs::exists(before / "lanes"), "before its memory: nothing added");

        TestShell s2;
        swoopplug::SwoopCore loner(48000);
        enkerli::takes::CallWatcher w2;
        send(loner, s2, "{\"id\":\"swoopKeep\",\"payload\":{\"session\":{\"group\":\"\"}}}");
        out(loner, s2, {0x92, 60, 90}); play(loner, 15);
        const fs::path t = groupTake(groups, "2026-12-28 10-07-00 Horns loner");
        keepCall(lib, "call-loner", t, enkerli::takes::steadyNanos() - 100'000'000, enkerli::takes::steadyNanos(), "Horns");
        CHECK(loner.answerCalls(w2, "Swoop", "swoop-b") == 0 && ! fs::exists(t / "lanes"), "a Swoop with no Group joins no group's take");
        CHECK(readFile(lib / "logs" / "swoop.log").find("swoop-b call call-lon") != std::string::npos
              && readFile(lib / "logs" / "swoop.log").find("Swoop has no Group") != std::string::npos, "and says so in the log");
        CHECK(c.answerCalls(watcher, "Swoop", "swoop-a") == 0, "(and the first Swoop, silent then, adds nothing to it)");
        send(c, sh, "{\"id\":\"swoopLevel\",\"payload\":{\"level\":0.7}}");    }

    std::puts("group takes: a second Swoop answers as swoop-2; Swoop MIDI adds MIDI and no sound; idle tells the page");
    {
        TestShell s2;
        swoopplug::SwoopCore m(48000, true);
        enkerli::takes::CallWatcher w2;
        send(m, s2, "{\"id\":\"swoopKeep\",\"payload\":{\"session\":{\"group\":\"Horns\"}}}");
        const int64_t u0 = enkerli::takes::steadyNanos();
        out(m, s2, {0x94, 67, 80}); play(m, 15); out(m, s2, {0x84, 67, 0}); play(m, 3);
        // the first Swoop plays in the same take (a host runs both at once; here, one after the other)
        out(c, sh, {0x95, 72, 80}); play(c, 15); out(c, sh, {0x85, 72, 0}); play(c, 3);
        const int64_t u1 = enkerli::takes::steadyNanos();
        const fs::path t = groupTake(groups, "2026-12-28 10-08-00 Horns both");
        keepCall(lib, "call-both", t, u0, u1, "Horns");
        CHECK(c.answerCalls(watcher, "Swoop", "swoop-a") == 1, "the first answers");
        CHECK(m.answerCalls(w2, "Swoop MIDI", "swoop-m") == 1, "Swoop MIDI answers");
        const enkerli::Json b = enkerli::Json::parse(readFile(t / "lanes" / "swoop-2.json"));
        CHECK(b.get("member").text("label") == "Swoop MIDI 2", "numbered (%s)", b.get("member").text("label").c_str());
        bool audio = false;
        for (const auto& l : b.get("lanes").items()) audio = audio || l.text("kind") == "audio";
        CHECK(! audio && ! fs::exists(t / "2026-12-28 10-08-00 Horns both swoop-2.wav") && b.get("state").text("preset").empty(), "no sound of its own");
        CHECK(fs::exists(t / "2026-12-28 10-08-00 Horns both swoop-2.mid"), "its MIDI");
        c.idle(sh);
        CHECK(sh.last("swoopTakeAnswered").find("\"group\":\"Horns\"") != std::string::npos, "the page hears of it: %s", sh.last("swoopTakeAnswered").c_str());
    }

    std::puts("group takes: answering while the audio thread plays");
    {
        TestShell s3;
        swoopplug::SwoopCore c3(48000);
        enkerli::takes::CallWatcher w3;
        send(c3, s3, "{\"id\":\"swoopKeep\",\"payload\":{\"session\":{\"group\":\"Horns\"}}}");
        std::atomic<bool> stop { false };
        std::thread audio([&] {
            std::vector<float> L(480), R(480);
            while (! stop.load())
            {
                c3.render(L.data(), R.data(), 480, nullptr, 0, [](uint32_t, const uint8_t*, uint8_t) { return true; });
                std::this_thread::sleep_for(std::chrono::milliseconds(2));
            }
        });
        const int64_t v0 = enkerli::takes::steadyNanos();
        for (int i = 0; i < 200; ++i) { out(c3, s3, {0x91, 60 + (i % 12), 80}); out(c3, s3, {0xe1, i & 127, 64}); std::this_thread::sleep_for(std::chrono::milliseconds(1)); }
        const fs::path t = groupTake(groups, "2026-12-28 10-09-00 Horns busy");
        keepCall(lib, "call-busy", t, v0, enkerli::takes::steadyNanos(), "Horns");
        int n = 0;
        for (int i = 0; i < 5 && n == 0; ++i) { n = c3.answerCalls(w3, "Swoop", "swoop-c"); std::this_thread::sleep_for(std::chrono::milliseconds(20)); }
        stop.store(true);
        audio.join();
        CHECK(n == 1 && fs::exists(t / "lanes" / "swoop.json"), "answered, no race");
    }
    if (std::getenv("SWOOP_KEEP_TAKES")) { std::printf("    kept in %s\n", groups.string().c_str()); return; }
    fs::remove_all(groups);
    fs::remove_all(lib / "calls");
}

int main()
{
    // the suite library folder these tests read (the chords other pieces leave there): an empty one of their own
    const std::filesystem::path lib = std::filesystem::temp_directory_path() / "swoop-core-test-library";
    std::filesystem::remove_all(lib);
    enkerli::suitelib::setLibraryDir(lib);

    TestShell sh;
    swoopplug::SwoopCore c(48000);
    const std::string lead = "{\"engine\":\"subtractive\",\"name\":\"Subtractive: Hollow lead\",\"params\":{},\"level\":0}";

    std::puts("silence before anything plays, every sample written");
    Block b = render(c, 512);
    CHECK(b.peak == 0.f, "silent (peak %g)", b.peak);

    std::puts("the sound loads, the page's MPE plays in it: the ribbons and the pads");
    CHECK(send(c, sh, "{\"id\":\"swoopSound\",\"payload\":{\"id\":\"menageriePreset\",\"payload\":{\"preset\":" + lead + "}}}"), "the lead's preset");
    CHECK(sh.count("menagerieLoaded") == 1, "loaded (%d)", sh.count("menagerieLoaded"));
    render(c, 256);   // the new sounds are taken up
    CHECK(send(c, sh, "{\"id\":\"swoopSound\",\"payload\":{\"part\":\"lead\",\"id\":\"menagerieMidi\",\"payload\":{\"bytes\":" + bytes({0x91, 65, 92}) + "}}}"), "a ribbon note");
    float lp = 0; for (int i = 0; i < 20; ++i) lp = std::max(lp, render(c, 512).peak);
    CHECK(lp > 0.005f && lp < 1.5f, "the ribbon sounds (peak %g)", lp);
    // a bend of +1 semitone on the member channel (±48): it keeps sounding
    CHECK(send(c, sh, "{\"id\":\"swoopSound\",\"payload\":{\"part\":\"lead\",\"id\":\"menagerieMidi\",\"payload\":{\"bytes\":" + bytes({0xe1, 0x2b, 0x45}) + "}}}"), "a bend");
    lp = 0; for (int i = 0; i < 6; ++i) lp = std::max(lp, render(c, 512).peak);
    CHECK(lp > 0.005f, "and bends (peak %g)", lp);
    // an older page's part "pad" reaches the same sound
    CHECK(send(c, sh, "{\"id\":\"swoopSound\",\"payload\":{\"part\":\"pad\",\"id\":\"menagerieMidi\",\"payload\":{\"bytes\":" + bytes({0x92, 48, 65}) + "}}}"), "a pad note");
    float pp = 0; for (int i = 0; i < 10; ++i) pp = std::max(pp, render(c, 512).peak);
    CHECK(pp > 0.005f, "the pad sounds in the same sound (peak %g)", pp);

    std::puts("the level: silent at 0");
    CHECK(send(c, sh, "{\"id\":\"swoopLevel\",\"payload\":{\"level\":0}}"), "level");
    render(c, 512);
    b = render(c, 512);
    CHECK(b.peak < 1e-6f, "silent at level 0 (peak %g)", b.peak);
    send(c, sh, "{\"id\":\"swoopLevel\",\"payload\":{\"level\":0.7}}");
    send(c, sh, "{\"id\":\"swoopSound\",\"payload\":{\"part\":\"lead\",\"id\":\"menagerieStop\",\"payload\":null}}");

    std::puts("MPE out: in order, channel messages only, waiting when the host takes no more");
    for (int i = 0; i < 40; ++i) send(c, sh, "{\"id\":\"swoopOut\",\"payload\":{\"bytes\":" + bytes({0xe1, i, 64}) + "}}");
    send(c, sh, "{\"id\":\"swoopOut\",\"payload\":{\"bytes\":" + bytes({0xf0, 1, 2}) + "}}");   // not the page's to send
    b = render(c, 256, {}, 25);
    CHECK(b.out.size() == 25, "the host took 25 this block (%zu)", b.out.size());
    Block b2 = render(c, 256);
    CHECK(b2.out.size() == 15, "and the rest next block (%zu)", b2.out.size());
    bool ordered = true; int k = 0;
    for (auto& m : b.out) ordered = ordered && m[1] == k++;
    for (auto& m : b2.out) ordered = ordered && m[1] == k++;
    CHECK(ordered && k == 40, "in order, nothing else (%d)", k);

    std::puts("the host's chord: heard once it settles, not played");
    const uint8_t g[3] = { 0x90, 43, 90 }, b3[3] = { 0x90, 59, 90 }, d[3] = { 0x90, 62, 90 }, f[3] = { 0x90, 65, 90 };
    swoopplug::SwoopCore c4(48000);
    send(c4, sh, "{\"id\":\"swoopSound\",\"payload\":{\"part\":\"lead\",\"id\":\"menageriePreset\",\"payload\":{\"preset\":" + lead + "}}}");
    render(c4, 256);
    sh.emitted.clear();
    b = render(c4, 256, { { 0, g, 3 }, { 1, b3, 3 }, { 2, d, 3 }, { 3, f, 3 } });
    c4.idle(sh); c4.idle(sh); c4.idle(sh);
    CHECK(sh.count("swoopHeard") == 1, "heard once (%d)", sh.count("swoopHeard"));
    const int want = (1 << 7) | (1 << 11) | (1 << 2) | (1 << 5);
    CHECK(sh.last("swoopHeard").find("\"mask\":" + std::to_string(want)) != std::string::npos, "G7's set: %s", sh.last("swoopHeard").c_str());
    CHECK(sh.last("swoopHeard").find("\"bass\":7") != std::string::npos, "G in the bass");
    CHECK(b.peak < 1e-6f, "and not played (peak %g)", b.peak);
    const uint8_t allOff[3] = { 0xb0, 123, 0 };
    render(c4, 64, { { 0, allOff, 3 } });
    c4.idle(sh); c4.idle(sh); c4.idle(sh);
    CHECK(c4.heldMask() == 0 && sh.count("swoopHeard") == 1, "letting go keeps the chord shown");

    std::puts("the suite's SysEx frames on the input go to the page whole; other SysEx doesn't");
    {
        swoopplug::SwoopCore c5(48000);
        const uint8_t suite[] = { 0xf0, 0x7d, 0x45, 0x4b, 0x01, 0, 5, 0, 0, 0, 1, 0x00, 0x7b, 0x7d, 0xf7 };   // a one-frame message
        const uint8_t other[] = { 0xf0, 0x43, 0x10, 0x4c, 0x00, 0x00, 0x7e, 0x00, 0xf7 };                       // someone else's
        const uint8_t broken[] = { 0xf0, 0x7d, 0x45, 0x4b, 0x01, 0, 5 };                                         // cut short
        sh.emitted.clear();
        render(c5, 64, { { 0, suite, uint32_t(sizeof suite) }, { 1, other, uint32_t(sizeof other) }, { 2, broken, uint32_t(sizeof broken) } });
        c5.idle(sh);
        CHECK(sh.count("swoopSuite") == 1, "one frame for the page (%d)", sh.count("swoopSuite"));
        CHECK(sh.last("swoopSuite").find("[240,125,69,75,1,0,5,0,0,0,1,0,123,125,247]") != std::string::npos, "byte for byte: %s", sh.last("swoopSuite").c_str());
        std::vector<menagerieplug::HostMidi> many;
        for (int i = 0; i < 12; ++i) many.push_back({ uint32_t(i), suite, uint32_t(sizeof suite) });
        render(c5, 64, many);
        c5.idle(sh);
        CHECK(sh.count("swoopSuite") == 1 + 8, "eight wait at most, the rest dropped (%d)", sh.count("swoopSuite") - 1);
    }

    std::puts("chords held on channel 16 are the chord when there are any; a pattern on other channels doesn't blur it");
    {
        swoopplug::SwoopCore c6(48000);
        sh.emitted.clear();
        const uint8_t p1[3] = { 0x90, 64, 90 }, p2[3] = { 0x90, 71, 90 };                                   // pattern, channel 1
        const uint8_t d1[3] = { 0x9f, 50, 64 }, d2[3] = { 0x9f, 53, 64 }, d3[3] = { 0x9f, 57, 64 }, d4[3] = { 0x9f, 60, 64 };   // Dm7 on 16
        render(c6, 64, { { 0, p1, 3 }, { 1, p2, 3 }, { 2, d1, 3 }, { 3, d2, 3 }, { 4, d3, 3 }, { 5, d4, 3 } });
        const int dm7 = (1 << 2) | (1 << 5) | (1 << 9) | (1 << 0);
        CHECK(c6.heldMask() == dm7, "Dm7 from channel 16 alone (%d)", c6.heldMask());
        const uint8_t o1[3] = { 0x8f, 50, 0 }, o2[3] = { 0x8f, 53, 0 }, o3[3] = { 0x8f, 57, 0 }, o4[3] = { 0x8f, 60, 0 };
        render(c6, 64, { { 0, o1, 3 }, { 1, o2, 3 }, { 2, o3, 3 }, { 3, o4, 3 } });
        CHECK(c6.heldMask() == ((1 << 4) | (1 << 11)), "with 16 let go, the notes held elsewhere again (%d)", c6.heldMask());
    }

    std::puts("a chord left in the suite library folder (a host that drops SysEx) reaches the page as a chord message");
    {
        swoopplug::SwoopCore c7(48000);
        enkerli::suitechords::Chord ch;
        ch.from = "gloriarp"; ch.instance = "test-sender"; ch.symbol = "G7"; ch.next = "Cmaj7";
        ch.pcs = (1 << 7) | (1 << 11) | (1 << 2) | (1 << 5); ch.root = 7;
        ch.at = enkerli::suitechords::steadyNanos(); ch.playing = true;
        std::string why;
        CHECK(enkerli::suitechords::write(ch, why), "written (%s)", why.c_str());
        sh.emitted.clear();
        c7.idle(sh);
        CHECK(sh.count("swoopSuite") == 1, "one frame for the page (%d)", sh.count("swoopSuite"));
        // put the frame back together, as the page does, and read the message
        bool ok = false;
        const enkerli::Json o = enkerli::Json::parse(sh.last("swoopSuite"), &ok);
        std::vector<uint8_t> f;
        for (const enkerli::Json& b : o.get("bytes").items()) f.push_back(uint8_t(b.asNumber(0)));
        std::string text;
        for (size_t i = 11; i + 1 < f.size();)
        {
            const uint8_t msb = f[i++];
            for (int k = 0; k < 7 && i + 1 < f.size(); ++k, ++i) text += char(f[i] | (((msb >> k) & 1) ? 0x80 : 0));
        }
        const enkerli::Json m = enkerli::Json::parse(text, &ok);
        CHECK(ok && m.text("protocol") == "enkerli-suite" && m.text("type") == "chord" && m.text("from") == "gloriarp"
              && m.text("to") == "*" && m.text("id").size() >= 8 && m.text("sentAt").size() == 20,
              "a whole suite message: %s", text.c_str());
        CHECK(m.get("body").text("symbol") == "G7" && m.get("body").text("next") == "Cmaj7" && m.get("body").number("pcs", 0) == ch.pcs,
              "G7, Cmaj7 next");
        // the same chord again: nothing new; a tenth of a second later, still nothing; a new change, a new message
        std::this_thread::sleep_for(std::chrono::milliseconds(120));
        sh.emitted.clear();
        c7.idle(sh);
        CHECK(sh.count("swoopSuite") == 0, "the same change once only (%d)", sh.count("swoopSuite"));
        ch.symbol = "Cmaj7"; ch.next = "G7"; ch.pcs = 2193; ch.root = 0; ch.at = enkerli::suitechords::steadyNanos();
        enkerli::suitechords::write(ch, why);
        std::this_thread::sleep_for(std::chrono::milliseconds(120));
        c7.idle(sh);
        CHECK(sh.count("swoopSuite") == 1 && sh.last("swoopSuite").size() > 40, "the next change (%d)", sh.count("swoopSuite"));
        enkerli::suitechords::forget("test-sender");
    }

    std::puts("the session: kept, given back, the level restored");
    CHECK(send(c, sh, "{\"id\":\"swoopKeep\",\"payload\":{\"session\":{\"chart\":\"Dm7 | G7\",\"level\":0.3,\"layout\":{\"order\":[2,0,1,3],\"hidden\":[3]}}}}"), "keep");
    CHECK(c.sessionText().find("Dm7 | G7") != std::string::npos, "kept");
    send(c, sh, "{\"id\":\"swoopHello\",\"payload\":null}");
    CHECK(sh.last("swoopSession").find("Dm7 | G7") != std::string::npos, "given back on hello: %s", sh.last("swoopSession").c_str());
    CHECK(sh.last("swoopSession").find("\"layout\":{\"order\":[2,0,1,3]") != std::string::npos, "with its layout");
    CHECK(sh.last("swoopSession").find("\"midiOnly\":false") != std::string::npos, "an instrument");
    swoopplug::SwoopCore c2(44100);
    c2.restoreSession(c.sessionText());
    CHECK(c2.sessionText() == c.sessionText(), "restored as saved");
    c2.restoreSession("not json");
    CHECK(c2.sessionText() == c.sessionText(), "a broken session changes nothing");

    std::puts("Swoop MIDI: no sound, the page's MPE out, the host's chord heard and not passed on");
    {
        swoopplug::SwoopCore m(48000, true);
        TestShell s5;
        CHECK(m.midiOnly(), "built as the MIDI effect");
        send(m, s5, "{\"id\":\"swoopSound\",\"payload\":{\"id\":\"menageriePreset\",\"payload\":{\"preset\":" + lead + "}}}");
        send(m, s5, "{\"id\":\"swoopSound\",\"payload\":{\"id\":\"menagerieMidi\",\"payload\":{\"bytes\":" + bytes({0x91, 65, 92}) + "}}}");
        CHECK(s5.count("menagerieLoaded") == 0, "no sound loaded");
        send(m, s5, "{\"id\":\"swoopOut\",\"payload\":{\"bytes\":" + bytes({0x91, 65, 92}) + "}}");
        Block mb = render(m, 512, { { 0, g, 3 }, { 1, b3, 3 }, { 2, d, 3 } });
        CHECK(mb.peak == 0.f, "silence, every sample written (peak %g)", mb.peak);
        CHECK(mb.out.size() == 1 && mb.out[0][0] == 0x91 && mb.out[0][1] == 65, "only the page's note out (%zu)", mb.out.size());
        uint32_t written = 0;
        m.render(nullptr, nullptr, 256, nullptr, 0, [&](uint32_t, const uint8_t*, uint8_t) { ++written; return true; });
        CHECK(written == 0, "and no outputs at all is fine");
        send(m, s5, "{\"id\":\"swoopHello\",\"payload\":null}");
        CHECK(s5.last("swoopSession").find("\"midiOnly\":true") != std::string::npos, "it tells the page: %s", s5.last("swoopSession").c_str());
    }

    std::puts("the page's thread and the audio thread at once");
    {
        swoopplug::SwoopCore c3(48000);
        TestShell s3;
        send(c3, s3, "{\"id\":\"swoopSound\",\"payload\":{\"part\":\"lead\",\"id\":\"menageriePreset\",\"payload\":{\"preset\":" + lead + "}}}");
        std::atomic<bool> stop { false };
        std::thread audio([&] {
            std::vector<float> L(256), R(256);
            const uint8_t on[3] = { 0x90, 60, 80 };
            menagerieplug::HostMidi m { 0, on, 3 };
            while (! stop.load()) c3.render(L.data(), R.data(), 256, &m, 1, [](uint32_t, const uint8_t*, uint8_t) { return true; });
        });
        for (int i = 0; i < 2000; ++i)
        {
            send(c3, s3, "{\"id\":\"swoopSound\",\"payload\":{\"part\":\"lead\",\"id\":\"menagerieMidi\",\"payload\":{\"bytes\":" + bytes({0xe1, i & 127, 64}) + "}}}");
            send(c3, s3, "{\"id\":\"swoopOut\",\"payload\":{\"bytes\":" + bytes({0xe1, i & 127, 64}) + "}}");
            if (i % 50 == 0) { send(c3, s3, "{\"id\":\"swoopKeep\",\"payload\":{\"session\":{\"i\":" + std::to_string(i) + "}}}"); c3.idle(s3); }
        }
        stop.store(true);
        audio.join();
        CHECK(true, "no race");
    }

    clockMarks();
    groupTakes(lib, lead);

    std::printf("%d checks, %d failures\n", gChecks, gFailures);
    return gFailures ? 1 : 0;
}
