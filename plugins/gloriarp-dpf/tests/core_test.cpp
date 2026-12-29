// GloriArpCore without a host: drive process() as DPF would, block by block,
// and check the bars the page would get, the take that loops, and the session.
// Build and run: make -C tests (plain, then with sanitizers).

#include "../core/GloriArpCore.hpp"

#include <array>
#include <cstdio>
#include <cstdlib>
#include <filesystem>
#include <fstream>
#include <iterator>
#include <thread>

using namespace gloriarp;

static int failures = 0;
#define CHECK(c) do { if (! (c)) { std::fprintf(stderr, "FAIL %s:%d: %s\n", __FILE__, __LINE__, #c); ++failures; } } while (0)
#define NEAR(a, b) CHECK(std::fabs((a) - (b)) < 1e-3)

struct NullShell : Shell
{
    std::vector<std::pair<std::string, std::string>> sent;
    void emit(const char* id, const std::string& p) override { sent.emplace_back(id, p); }
    void saveFile(const std::string&, const std::vector<uint8_t>&) override {}
    void openFile(const std::string&) override {}
};

// A host at 120 bpm, 48 kHz, 4/4, blocks of 480 frames (0.02 quarter each... 480 / 24000 = 0.02 s = 0.04 q).
struct Host
{
    static constexpr double kRate = 48000.0, kBpm = 120.0;
    static constexpr uint32_t kBlock = 480;
    double q = 0.0;
    bool playing = true;
    bool hostless = false;   // no transport at all, as in the Mac and iPad apps
    int num = 4, den = 4;
    enkerli::EventBlock out;
    std::vector<enkerli::MidiEvent> heard;   // everything the core sent out
    std::vector<std::pair<double, std::vector<uint8_t>>> sysex;   // the suite's SysEx it sent, with the block's quarter

    double qPerFrame() const { return kBpm / 60.0 / kRate; }

    /** Run until quarter `untilQ`, sending each (q, status, d1, d2) at its frame. */
    void run(GloriArpCore& core, double untilQ, std::vector<std::array<double, 4>> events = {})
    {
        std::sort(events.begin(), events.end(), [](auto& a, auto& b) { return a[0] < b[0]; });
        size_t next = 0;
        while (q < untilQ - 1e-9)
        {
            const double end = q + kBlock * qPerFrame();
            InEvent in[64];
            uint32_t n = 0;
            while (next < events.size() && events[next][0] < end - 1e-9 && n < 64)
            {
                const auto& e = events[next++];
                InEvent& m = in[n++];
                m.frame = (uint32_t) std::max(0.0, std::round((e[0] - q) / qPerFrame()));
                m.data[0] = (uint8_t) e[1]; m.data[1] = (uint8_t) e[2]; m.data[2] = (uint8_t) e[3];
                m.size = 3;
            }
            enkerli::Transport t;
            t.valid = true; t.playing = playing; t.bpm = kBpm; t.ppq = q;
            const double barLen = num * 4.0 / den;
            HostBar hb;
            hb.valid = true;
            hb.index = (int) std::floor(q / barLen + 1e-9);
            hb.startQ = hb.index * barLen;
            hb.lengthQ = barLen;
            hb.num = num; hb.den = den;
            if (hostless) { t = enkerli::Transport {}; hb = HostBar {}; }
            out.clear();
            core.process(t, hb, kRate, kBlock, in, n, out);
            for (uint32_t i = 0; i < out.size(); ++i)
                heard.push_back(out[i]);
            for (uint32_t i = 0; i < core.sysexCount(); ++i)
                sysex.push_back({ q, std::vector<uint8_t>(core.sysex(i).data, core.sysex(i).data + core.sysex(i).size) });
            q = end;
            core.service();
        }
    }
};

// Stands in for the Mac app's MIDI guard (clap-wrapper-no-feedback.cmake): the core finds it
// at run time, as it would in GloriArp.app (the tests link with -rdynamic, so it can).
static int gOwnPort = -1;
extern "C" __attribute__((visibility("default"))) void enkerli_standalone_listen_to_own_port(int on) { gOwnPort = on; }

static std::array<double, 4> on(double q, int ch, int p, int v = 100) { return { q, (double) (0x90 | (ch - 1)), (double) p, (double) v }; }
static std::array<double, 4> off(double q, int ch, int p) { return { q, (double) (0x80 | (ch - 1)), (double) p, 0 }; }

int main()
{
    // 1. Two bars of a pattern on channel 1, E♭7 held on channel 16 across both; the third bar is cut short by Stop.
    {
        GloriArpCore core;
        Host host;
        std::vector<std::array<double, 4>> ev;
        for (int b = 0; b < 3; ++b)
            for (int k = 0; k < 4; ++k)
            {
                const double s = b * 4.0 + k;
                ev.push_back(on(s, 1, 51 + k));
                ev.push_back(off(s + 0.25, 1, 51 + k));
            }
        for (int p : { 51, 55, 58, 61 })
        {
            ev.push_back(on(0.0, 16, p, 70));
            ev.push_back(off(8.0, 16, p));       // released on the downbeat of bar 3
        }
        host.run(core, 10.5, ev);
        host.playing = false;
        host.run(core, 11.0);

        const auto bars = core.pendingBars();
        CHECK(bars.size() == 2);                 // bar 3 was cut short: not learned
        if (bars.size() == 2)
        {
            CHECK(bars[0].index == 0 && bars[1].index == 1);
            CHECK(bars[0].notes.size() == 4 && bars[1].notes.size() == 4);
            NEAR(bars[0].notes[1].start, 1.0);
            NEAR(bars[0].notes[1].len, 0.25);
            CHECK(bars[0].notes[0].pitch == 51 && bars[0].notes[0].ch == 1);
            // The held chord: in bar 0 from its start, and again in bar 1 (carried over the bar line).
            CHECK(bars[0].chordNotes.size() == 4 && bars[1].chordNotes.size() == 4);
            if (bars[1].chordNotes.size() == 4)
            {
                NEAR(bars[1].chordNotes[0].start, 0.0);
                NEAR(bars[1].chordNotes[0].len, 4.0);
            }
            CHECK(bars[1].serial == bars[0].serial + 1);
        }

        // The page gets them once, then acknowledges: they're gone.
        NullShell shell;
        core.handle("uiReady", Json(), shell);
        CHECK(shell.sent.size() == 1 && shell.sent[0].first == "gloriarpSession");
        CHECK(shell.sent[0].second.find("\"pending\":[{") != std::string::npos);
        core.idle(shell);
        bool resent = false;
        for (auto& s : shell.sent) resent |= s.first == "gloriarpBars";
        CHECK(! resent);
        Json ack = Json::object(); ack.set("upTo", Json::number((double) bars.back().serial));
        core.handle("gloriarpLearned", ack, shell);
        CHECK(core.pendingCount() == 0);
    }

    // 2. Not listening, or the host stopped: nothing captured. A pattern channel filters the rest.
    {
        GloriArpCore core;
        core.setListening(false);
        Host host;
        host.run(core, 8.5, { on(0.0, 1, 60), off(1.0, 1, 60), on(4.0, 1, 62), off(5.0, 1, 62) });
        CHECK(core.pendingCount() == 0);

        GloriArpCore filtered;
        filtered.setPatternChannel(2);
        Host h2;
        h2.run(filtered, 8.5, { on(0.0, 1, 60), off(1.0, 1, 60), on(4.0, 2, 62), off(5.0, 2, 62) });
        const auto bars = filtered.pendingBars();
        CHECK(bars.size() == 1 && bars[0].index == 1 && bars[0].notes.size() == 1 && bars[0].notes[0].pitch == 62);
    }

    // 3. A jump (the host loops back to bar 0): the unfinished bar is dropped, not glued to bar 0.
    {
        GloriArpCore core;
        Host host;
        host.run(core, 6.0, { on(0.5, 1, 60), off(1.0, 1, 60), on(4.5, 1, 62), off(5.0, 1, 62) });
        host.q = 0.0;
        host.run(core, 4.5, { on(0.5, 1, 64), off(1.0, 1, 64) });
        const auto bars = core.pendingBars();
        CHECK(bars.size() == 2);   // the first bar 0, then the second bar 0; never the half bar 1
        if (bars.size() == 2)
        {
            CHECK(bars[0].notes[0].pitch == 60);
            CHECK(bars[1].notes.size() == 1 && bars[1].notes[0].pitch == 64);
        }
    }

    // 4b. Slides: a note with a glide sends portamento (CC65, CC5) just before it; one without sends none.
    {
        GloriArpCore core;
        NullShell shell;
        bool ok = false;
        const Json clip = Json::parse(R"({"lengthQ":4,"notes":[{"start":0,"len":1,"pitch":60,"vel":90,"ch":2,"glide":0},{"start":1,"len":1,"pitch":62,"vel":90,"ch":2,"glide":120},{"start":2,"len":1,"pitch":64,"vel":90,"ch":2}]})", &ok);
        CHECK(ok);
        core.handle("gloriarpSetClip", clip, shell);
        Json s = Json::object(); s.set("playing", Json::boolean(true));
        core.handle("gloriarpSettings", s, shell);
        Host host;
        host.run(core, 3.9);                   // one time round, short of the loop's next first note
        std::vector<std::array<int, 3>> seq; // status, data1, data2 of controllers and ons, in order
        for (auto& e : host.heard)
            if ((e.data[0] & 0xF0) == 0xB0 || ((e.data[0] & 0xF0) == 0x90 && e.data[2] > 0))
                seq.push_back({ e.data[0], e.data[1], e.data[2] });
        const std::vector<std::array<int, 3>> want = {
            { 0xB1, 65, 0 }, { 0x91, 60, 90 },                       // no slide: portamento off
            { 0xB1, 65, 127 }, { 0xB1, 5, 8 }, { 0x91, 62, 90 },     // slides in, 120 ms
            { 0x91, 64, 90 },                                         // no glide given: nothing sent
        };
        CHECK(seq == want);
    }

    // 4c. Chords out: the take's cues go out as the suite's SysEx when the loop passes them; its "once" frames when
    //     playback starts; malformed frames never.
    {
        GloriArpCore core;
        NullShell shell;
        bool ok = false;
        // frames as packages/protocol writes them: F0 7D 45 4B 01, id, index, total, payload, F7 (payload bytes here stand in)
        const Json clip = Json::parse(R"({"lengthQ":8,"notes":[{"start":0,"len":1,"pitch":60,"vel":90,"ch":2}],
            "cues":{"cues":[{"q":4,"bytes":[240,125,69,75,1,0,2,0,0,0,1,0,66,247]},{"q":0,"bytes":[240,125,69,75,1,0,1,0,0,0,1,0,65,247]},
                            {"q":2,"bytes":[240,1,2,3,247]},{"q":3,"bytes":[240,125,69,75,1,0,3,0,0,0,1,0,200,247]}],
                    "once":[[240,125,69,75,1,0,9,0,0,0,1,0,80,247]]}})", &ok);
        CHECK(ok);
        core.handle("gloriarpSetClip", clip, shell);
        Json s = Json::object(); s.set("playing", Json::boolean(true));
        core.handle("gloriarpSettings", s, shell);
        Host host;
        host.run(core, 12.0);                  // once round and half again
        // (the quarter, to the nearest, of the block it went out in; the frame's stand-in payload byte): the
        // progression, then each cue as the loop reaches it (8 quarters round), the malformed two never
        std::vector<std::pair<int, int>> got;
        for (auto& x : host.sysex) got.push_back({ (int) std::lround(x.first), x.second[x.second.size() - 2] });
        const std::vector<std::pair<int, int>> want = { { 0, 80 }, { 0, 65 }, { 4, 66 }, { 8, 65 } };
        CHECK(got == want);
        if (got != want) for (auto& g : got) std::printf("    got q %d byte %d\n", g.first, g.second);
        // Play off and on again: the progression ("once") goes out again with the loop's start
        Json off = Json::object(); off.set("playing", Json::boolean(false));
        core.handle("gloriarpSettings", off, shell);
        host.run(core, 13.0);
        core.handle("gloriarpSettings", s, shell);
        host.sysex.clear();
        host.run(core, 14.0);
        CHECK(! host.sysex.empty() && host.sysex[0].second[host.sysex[0].second.size() - 2] == 80);
    }

    // 4d. Around hosts that drop SysEx (Bitwig): each chord cue publishes the chord now, which the worker leaves in
    //     the suite library folder (<library>/chords/<instance>.json); with "chordNotes" on, the chord is also held
    //     as notes on channel 16, until the next chord or Stop.
    {
        const std::filesystem::path lib = std::filesystem::temp_directory_path() / "gloriarp-chords-test";
        std::filesystem::remove_all(lib);
        enkerli::suitelib::setLibraryDir(lib);
        GloriArpCore core;
        NullShell shell;
        // a chord message as packages/protocol frames it: F0 7D 45 4B 01, id, index 0, total 1, pack7(JSON), F7
        const auto frame = [](int id, const std::string& json) {
            std::vector<uint8_t> f { 240, 125, 69, 75, 1, (uint8_t) (id >> 7), (uint8_t) (id & 127), 0, 0, 0, 1 };
            for (size_t g = 0; g < json.size(); g += 7)
            {
                uint8_t msb = 0;
                const size_t n = std::min<size_t>(7, json.size() - g);
                for (size_t i = 0; i < n; ++i) if ((uint8_t) json[g + i] & 0x80) msb |= (uint8_t) (1 << i);
                f.push_back(msb);
                for (size_t i = 0; i < n; ++i) f.push_back((uint8_t) json[g + i] & 0x7f);
            }
            f.push_back(247);
            std::string bytes;
            for (size_t i = 0; i < f.size(); ++i) bytes += (i ? "," : "") + std::to_string(f[i]);
            return "[" + bytes + "]";
        };
        const std::string dm7 = frame(1, R"({"v":1,"type":"chord","from":"gloriarp","body":{"symbol":"Dm7","next":"G7"}})");
        const std::string g7 = frame(2, R"({"v":1,"type":"chord","from":"gloriarp","body":{"symbol":"G7","next":"Dm7"}})");
        bool ok = false;
        const Json clip = Json::parse(R"({"lengthQ":8,"notes":[{"start":0,"len":1,"pitch":60,"vel":90,"ch":2}],"cues":{"cues":[{"q":0,"bytes":)"
                                      + dm7 + R"(},{"q":4,"bytes":)" + g7 + "}]}}", &ok);
        CHECK(ok);
        core.handle("gloriarpSetClip", clip, shell);
        Json s = Json::object(); s.set("playing", Json::boolean(true)); s.set("chordNotes", Json::boolean(true));
        core.handle("gloriarpSettings", s, shell);
        Host host;
        host.run(core, 2.0);
        // the chord now, in the folder
        int files = 0; std::string text;
        if (std::filesystem::exists(lib / "chords"))
            for (auto& e : std::filesystem::directory_iterator(lib / "chords"))
                if (e.path().extension() == ".json") { ++files; std::ifstream in(e.path()); text.assign(std::istreambuf_iterator<char>(in), {}); }
        CHECK(files == 1);
        const Json now = Json::parse(text, &ok);
        CHECK(ok && now.text("symbol") == "Dm7" && now.text("next") == "G7" && now.text("from") == "gloriarp");
        CHECK(now.flag("playing", false));
        // Dm7 held on channel 16: D F A C from the C3 octave, as note-ons after the frame
        std::vector<int> ons, offs;
        const auto notesOn16 = [&]() {
            ons.clear(); offs.clear();
            for (auto& x : host.sysex)
                if (x.second.size() == 3 && (x.second[0] & 0x0f) == 15)
                    ((x.second[0] & 0xf0) == 0x90 ? ons : offs).push_back(x.second[1]);
        };
        notesOn16();
        CHECK((ons == std::vector<int> { 50, 53, 57, 60 }) && offs.empty());
        // G7 at quarter 4: Dm7's notes off, G7's on
        host.sysex.clear();
        host.run(core, 6.0);
        notesOn16();
        CHECK(offs.size() == 4 && (ons == std::vector<int> { 55, 59, 62, 65 }));
        for (int i = 0; i < 4; ++i) core.service();
        { std::ifstream in(lib / "chords" / std::filesystem::directory_iterator(lib / "chords")->path().filename()); text.assign(std::istreambuf_iterator<char>(in), {}); }
        CHECK(Json::parse(text, &ok).text("symbol") == "G7");
        // Stop: G7 let go, and the chord now no longer playing
        host.sysex.clear();
        host.playing = false;
        host.run(core, 7.0);
        notesOn16();
        CHECK(offs.size() == 4 && ons.empty());
        core.service();
        for (auto& e : std::filesystem::directory_iterator(lib / "chords")) { std::ifstream in(e.path()); text.assign(std::istreambuf_iterator<char>(in), {}); }
        CHECK(! Json::parse(text, &ok).flag("playing", true));
        // chordNotes off: frames only
        Json noNotes = Json::object(); noNotes.set("chordNotes", Json::boolean(false));
        core.handle("gloriarpSettings", noNotes, shell);
        host.playing = true; host.sysex.clear();
        host.run(core, 10.0);
        notesOn16();
        CHECK(ons.empty() && offs.empty() && ! host.sysex.empty());
    }
    // the instance's file goes with it
    CHECK(! std::filesystem::exists(std::filesystem::temp_directory_path() / "gloriarp-chords-test" / "chords")
          || std::filesystem::is_empty(std::filesystem::temp_directory_path() / "gloriarp-chords-test" / "chords"));
    enkerli::suitelib::setLibraryDir({});

    // 4. Play: the page's take loops with the host on its channel; Play off ends its notes.
    {
        GloriArpCore core;
        NullShell shell;
        bool ok = false;
        const Json clip = Json::parse(R"({"lengthQ":4,"notes":[{"start":0,"len":0.5,"pitch":60,"vel":90,"ch":3},{"start":2,"len":0.5,"pitch":67,"vel":80,"ch":3}]})", &ok);
        CHECK(ok);
        core.handle("gloriarpSetClip", clip, shell);
        Host host;
        host.run(core, 4.0);
        CHECK(host.heard.empty());             // Play is off by default

        Json s = Json::object(); s.set("playing", Json::boolean(true));
        core.handle("gloriarpSettings", s, shell);
        host.q = 4.0;                          // exactly (the blocks' sum drifts by an ulp)
        host.run(core, 12.0);
        int ons = 0;
        for (auto& e : host.heard)
            if ((e.data[0] & 0xF0) == 0x90 && e.data[2] > 0) { ++ons; CHECK((e.data[0] & 0x0F) == 2); }
        CHECK(ons == 4);                       // two loops of two notes (quarters 4..12)

        // The session keeps it: a new instance plays it at once.
        const std::string state = core.sessionState();
        GloriArpCore again;
        again.restoreSession(state);
        CHECK(again.playing());
        Host h2;
        h2.run(again, 1.0);
        bool heard60 = false;
        for (auto& e : h2.heard) heard60 |= (e.data[0] & 0xF0) == 0x90 && e.data[1] == 60;
        CHECK(heard60);

        s.set("playing", Json::boolean(false));
        core.handle("gloriarpSettings", s, shell);
        host.heard.clear();
        host.run(core, 16.0);
        for (auto& e : host.heard) CHECK((e.data[0] & 0xF0) != 0x90 || e.data[2] == 0);
    }

    // 5. The chord channel never passes through; the rest does unless thru is off.
    {
        GloriArpCore core;
        const uint8_t chord[3] = { 0x9F, 60, 90 }, pattern[3] = { 0x90, 60, 90 };
        CHECK(! core.passes(chord, 3));
        CHECK(core.passes(pattern, 3));
        core.setThru(false);
        CHECK(! core.passes(pattern, 3));
    }

    // 6. Bars survive a save while still pending (heard with the window closed).
    {
        GloriArpCore core;
        Host host;
        host.run(core, 4.5, { on(0.0, 1, 60), off(1.0, 1, 60) });
        CHECK(core.pendingCount() == 1);
        GloriArpCore again;
        again.restoreSession(core.sessionState());
        CHECK(again.pendingCount() == 1);
        // New bars continue the count, so an old acknowledgement can't drop them.
        Host h2;
        h2.run(again, 4.5, { on(0.0, 1, 62), off(1.0, 1, 62) });
        const auto bars = again.pendingBars();
        CHECK(bars.size() == 2 && bars[1].serial > bars[0].serial);
    }

    // The suite library folder: list, save (never over an existing file), load.
    {
        namespace fs = std::filesystem;
        const fs::path dir = fs::temp_directory_path() / ("gloriarp-lib-test-" + std::to_string((long) std::rand()));
        fs::remove_all(dir);
        setenv("ENKERLI_LIBRARY_DIR", dir.string().c_str(), 1);
        GloriArpCore core;
        NullShell shell;
        CHECK(core.handle("gloriarpLibraryList", Json::object(), shell));
        CHECK(shell.sent.size() == 1 && shell.sent[0].first == "gloriarpLibrary");
        CHECK(shell.sent[0].second.find("\"items\":[]") != std::string::npos);   // no folder yet: an empty list

        const std::string item = R"({"envelope":"enkerli-library-item","envelopeVersion":1,"id":"abc12345-x","kind":"style-model",)"
                                 R"("format":"enkerli.learner","formatVersion":1,"title":"Comping 2026-12-12 08:54","app":"learner",)"
                                 R"("savedAt":"2026-12-12T13:54:00Z","provenance":{"license":"NOASSERTION"},"facets":{"mode":"comping"},"payload":{"kind":"enkerli.learner"}})";
        Json save = Json::object();
        save.set("file", Json::string("comping-2026-12-12-08-54-abc12345.json"));
        save.set("text", Json::string(item));
        shell.sent.clear();
        core.handle("gloriarpLibrarySave", save, shell);
        CHECK(shell.sent.size() == 2 && shell.sent[0].first == "gloriarpLibrarySaved" && shell.sent[1].first == "gloriarpLibrary");
        CHECK(shell.sent[0].second.find("\"ok\":true") != std::string::npos);
        CHECK(shell.sent[1].second.find("\"title\":\"Comping 2026-12-12 08:54\"") != std::string::npos);
        CHECK(shell.sent[1].second.find("\"payload\"") == std::string::npos);    // the listing leaves the model out
        CHECK(fs::exists(dir / "items" / "comping-2026-12-12-08-54-abc12345.json"));

        // The same file again is refused, and the first one is untouched.
        shell.sent.clear();
        save.set("text", Json::string("{}"));
        core.handle("gloriarpLibrarySave", save, shell);
        CHECK(shell.sent[0].second.find("\"ok\":false") != std::string::npos);
        // A path out of the folder is refused too.
        shell.sent.clear();
        save.set("file", Json::string("../escape.json"));
        core.handle("gloriarpLibrarySave", save, shell);
        CHECK(shell.sent[0].second.find("\"ok\":false") != std::string::npos);
        CHECK(! fs::exists(dir / "escape.json"));

        // Other apps' items in the folder aren't listed; GloriArp's takes and GloriArp styles are.
        { std::FILE* f = std::fopen((dir / "items" / "a-clip.json").string().c_str(), "wb");
          std::fputs(R"({"envelope":"enkerli-library-item","kind":"clip","format":"midicurator-clip","title":"x","savedAt":"2027-01-01T00:00:00Z"})", f);
          std::fclose(f); }
        { std::FILE* f = std::fopen((dir / "items" / "a-take.json").string().c_str(), "wb");
          std::fputs(R"({"envelope":"enkerli-library-item","kind":"clip","format":"learner-take","title":"Comping take 1","savedAt":"2027-01-01T00:00:00Z"})", f);
          std::fclose(f); }
        { std::FILE* f = std::fopen((dir / "items" / "a-style.json").string().c_str(), "wb");
          std::fputs(R"({"envelope":"enkerli-library-item","kind":"style-model","format":"gloriarp-style-model","title":"Comping","savedAt":"2027-01-02T00:00:00Z"})", f);
          std::fclose(f); }

        shell.sent.clear();
        Json load = Json::object();
        load.set("file", Json::string("comping-2026-12-12-08-54-abc12345.json"));
        core.handle("gloriarpLibraryLoad", load, shell);
        CHECK(shell.sent.size() == 1 && shell.sent[0].first == "gloriarpLibraryItem");
        bool ok = false;
        const Json got = Json::parse(shell.sent[0].second.data(), shell.sent[0].second.size(), &ok);
        CHECK(ok && got.text("text") == item);

        shell.sent.clear();
        core.handle("gloriarpLibraryList", Json::object(), shell);
        CHECK(shell.sent[0].second.find("a-clip") == std::string::npos);
        CHECK(shell.sent[0].second.find("abc12345") != std::string::npos);
        CHECK(shell.sent[0].second.find("\"file\":\"a-take.json\",\"id\":\"\",\"kind\":\"clip\",\"format\":\"learner-take\"") != std::string::npos);
        CHECK(shell.sent[0].second.find("\"file\":\"a-style.json\"") < shell.sent[0].second.find("a-take.json"));   // newest first

        // The suite's own names (LibraryMessages.hpp, as Consort answers them): every item, other apps' too.
        shell.sent.clear();
        CHECK(core.handle("enkerliLibraryList", Json::object(), shell));
        CHECK(shell.sent.size() == 1 && shell.sent[0].first == "enkerliLibrary");
        CHECK(shell.sent[0].second.find("a-clip") != std::string::npos && shell.sent[0].second.find("abc12345") != std::string::npos);
        shell.sent.clear();
        CHECK(core.handle("enkerliLibraryLoad", load, shell));
        CHECK(shell.sent.size() == 1 && shell.sent[0].first == "enkerliLibraryItem" && Json::parse(shell.sent[0].second).text("text") == item);
        shell.sent.clear();
        Json fresh = Json::object();
        fresh.set("file", Json::string("new-style-ffff0000.json"));
        fresh.set("text", Json::string("{}"));
        CHECK(core.handle("enkerliLibrarySave", fresh, shell));
        CHECK(shell.sent.size() == 1 && shell.sent[0].first == "enkerliLibrarySaved" && Json::parse(shell.sent[0].second).flag("ok", false));
        fs::remove_all(dir);
        unsetenv("ENKERLI_LIBRARY_DIR");
    }

    // 7. Tap to play: notes on the tap channel choose a memorized chord at once, a rest
    //    silences, taps are never learned or passed through, and the page gets each tap.
    {
        GloriArpCore core;
        NullShell shell;
        core.handle("uiReady", Json(), shell);
        bool ok = false;
        // Two groups on one rhythm: group 0 is C (60), group 1 is D (62), each held 3.5 quarters from 0.
        const Json clip = Json::parse(R"({"lengthQ":4,"grouped":true,"notes":[{"start":0,"len":3.5,"pitch":60,"vel":90,"ch":1,"group":0},{"start":0,"len":3.5,"pitch":62,"vel":90,"ch":1,"group":1}]})", &ok);
        CHECK(ok);
        core.handle("gloriarpSetClip", clip, shell);
        Json s = Json::object();
        s.set("playing", Json::boolean(true));
        s.set("tapping", Json::boolean(true));
        core.handle("gloriarpSettings", s, shell);
        CHECK(core.tapping() && core.tapChannel() == 15 && core.tapBase() == 36);
        CHECK(core.slot() == GloriArpCore::kRestSlot);   // nothing until the first tap

        const uint8_t tapNote[3] = { 0x9E, 36, 100 };
        CHECK(! core.passes(tapNote, 3));

        Host host;
        host.run(core, 1.0);
        int before = 0;
        for (auto& e : host.heard) before += (e.data[0] & 0xF0) == 0x90 && e.data[2] > 0;
        CHECK(before == 0);
        CHECK(core.gated());

        // A take that isn't grouped by chord (the beats, or no chords to tap) plays whole,
        // Tap to play or not: nothing to choose between, so no rests.
        {
            GloriArpCore whole;
            Json st = Json::object(); st.set("playing", Json::boolean(true)); st.set("tapping", Json::boolean(true));
            whole.handle("gloriarpSettings", st, shell);
            bool ok2 = false;
            whole.handle("gloriarpSetClip", Json::parse(R"({"lengthQ":4,"notes":[{"start":0,"len":0.5,"pitch":36,"vel":90,"ch":10}]})", &ok2), shell);
            CHECK(ok2 && whole.tapping() && ! whole.gated());
            Host h2;
            h2.run(whole, 1.0);
            int ons = 0;
            for (auto& e : h2.heard) ons += (e.data[0] & 0xF0) == 0x90 && e.data[2] > 0;
            CHECK(ons == 1);
            CHECK(whole.outLine().find("every note plays") != std::string::npos);
        }

        // Tap pad 2 (note 37) at quarter 1: D sounds within the block, mid-note.
        host.heard.clear();
        host.run(core, 2.0, { on(1.0, 15, 37), off(1.1, 15, 37) });
        bool d = false, c = false;
        for (auto& e : host.heard) { const bool isOn = (e.data[0] & 0xF0) == 0x90 && e.data[2] > 0; d |= isOn && e.data[1] == 62; c |= isOn && e.data[1] == 60; }
        CHECK(d && ! c);
        CHECK(core.slot() == 1);

        // Pad 1 at quarter 2: D ends, C starts.
        host.heard.clear();
        host.run(core, 3.0, { on(2.0, 15, 36) });
        bool dOff = false; c = false;
        for (auto& e : host.heard) { dOff |= (e.data[0] & 0xF0) == 0x80 && e.data[1] == 62; c |= (e.data[0] & 0xF0) == 0x90 && e.data[1] == 60 && e.data[2] > 0; }
        CHECK(dOff && c);

        // The rest note (36 + 8): silence, even at the loop's next hit.
        host.heard.clear();
        host.run(core, 9.0, { on(3.0, 15, 44) });
        int later = 0;
        for (auto& e : host.heard) later += (e.data[0] & 0xF0) == 0x90 && e.data[2] > 0;
        CHECK(later == 0);

        // A tap from the page.
        core.handle("gloriarpTap", [] { Json j = Json::object(); j.set("slot", Json::number(1)); return j; }(), shell);
        CHECK(core.slot() == 1);

        // Every tap is kept for the page, in order, and none was learned as a bar note.
        const auto taps = core.taps();
        CHECK(taps.size() == 4);
        CHECK(taps.size() == 4 && taps[0].slot == 1 && taps[1].slot == 0 && taps[2].slot == GloriArpCore::kRestSlot && taps[3].slot == 1);
        NEAR(taps[0].q, 1.0);
        NEAR(taps[1].q, 2.0);
        for (const Bar& b : core.pendingBars()) CHECK(b.notes.empty());
        shell.sent.clear();
        core.idle(shell);
        bool sentTaps = false;
        for (auto& m : shell.sent) sentTaps |= m.first == std::string("gloriarpTaps") && m.second.find("\"slot\":0") != std::string::npos;
        CHECK(sentTaps);
        // A tap after the page was sent four stays when the page says it kept four.
        core.handle("gloriarpTap", [] { Json j = Json::object(); j.set("slot", Json::number(2)); return j; }(), shell);
        core.handle("gloriarpTapsKept", [] { Json j = Json::object(); j.set("count", Json::number(4)); return j; }(), shell);
        CHECK(core.taps().size() == 1 && core.taps()[0].slot == 2);
        shell.sent.clear();
        core.idle(shell);
        bool sentLate = false;
        for (auto& m : shell.sent) sentLate |= m.first == std::string("gloriarpTaps") && m.second.find("\"slot\":2") != std::string::npos;
        CHECK(sentLate);
        core.handle("gloriarpTapsKept", Json::object(), shell);
        CHECK(core.taps().empty());

        // Tap to play off: every note plays again, and the tap channel is ordinary input.
        s.set("tapping", Json::boolean(false));
        core.handle("gloriarpSettings", s, shell);
        CHECK(core.passes(tapNote, 3));
        host.heard.clear();
        host.q = 12.0;
        host.run(core, 13.0);
        c = d = false;
        for (auto& e : host.heard) { const bool isOn = (e.data[0] & 0xF0) == 0x90 && e.data[2] > 0; d |= isOn && e.data[1] == 62; c |= isOn && e.data[1] == 60; }
        CHECK(c && d);
        // The settings travel in the session.
        CHECK(core.sessionState().find("\"tapChannel\":15") != std::string::npos);
    }

    // 8. Follow at once: a chord on the chord channel chooses the memorized chord with the
    //    same pitch classes, at once; one the map lacks goes to the page, and the core
    //    switches to it when the page's map brings it.
    {
        GloriArpCore core;
        NullShell shell;
        core.handle("uiReady", Json(), shell);
        bool ok = false;
        // Group 0 plays C (60), group 1 D (62), group 2 E (64), each held 3.5 quarters from 0.
        const Json clip = Json::parse(R"({"lengthQ":4,"grouped":true,"notes":[{"start":0,"len":3.5,"pitch":60,"vel":90,"ch":1,"group":0},{"start":0,"len":3.5,"pitch":62,"vel":90,"ch":1,"group":1},{"start":0,"len":3.5,"pitch":64,"vel":90,"ch":1,"group":2}]})", &ok);
        CHECK(ok);
        core.handle("gloriarpSetClip", clip, shell);
        Json s = Json::object();
        s.set("playing", Json::boolean(true));
        s.set("tapping", Json::boolean(true));
        s.set("steer", Json::boolean(true));
        core.handle("gloriarpSettings", s, shell);
        CHECK(core.steering());
        // Slot 0 is Cmaj7 (C E G B), slot 1 is Dm7 (D F A C) and, as an alias, D F A C E (a D-9 voicing).
        const int cmaj7 = (1 << 0) | (1 << 4) | (1 << 7) | (1 << 11);
        const int dm7 = (1 << 2) | (1 << 5) | (1 << 9) | (1 << 0);
        const int dm9 = dm7 | (1 << 4);
        const int g7 = (1 << 7) | (1 << 11) | (1 << 2) | (1 << 5);
        auto map = [](std::vector<std::pair<int, int>> entries) {
            Json a = Json::array();
            for (auto [m, sl] : entries) { Json e = Json::object(); e.set("mask", Json::number(m)); e.set("slot", Json::number(sl)); a.push(std::move(e)); }
            Json o = Json::object(); o.set("entries", std::move(a)); return o;
        };
        core.handle("gloriarpChordMap", map({ { cmaj7, 0 }, { dm7, 1 }, { dm9, 1 } }), shell);
        CHECK(core.slotForChord((uint16_t) dm9) == 1 && core.slotForChord((uint16_t) g7) == -1);

        Host host;
        host.run(core, 1.0);
        // Dm7 struck on channel 16 at quarter 1.5, mid-bar: D sounds within the block, without waiting for the bar.
        host.heard.clear();
        host.run(core, 2.0, { on(1.5, 16, 38), on(1.5, 16, 53), on(1.5, 16, 57), on(1.5, 16, 60) });
        bool d = false, c = false;
        for (auto& e : host.heard) { const bool isOn = (e.data[0] & 0xF0) == 0x90 && e.data[2] > 0; d |= isOn && e.data[1] == 62; c |= isOn && e.data[1] == 60 && e.data[0] == 0x90; }
        CHECK(core.slot() == 1);
        CHECK(d);
        CHECK(core.heldChord() == dm7);

        // Letting go keeps the groove on Dm7.
        host.run(core, 2.5, { off(2.0, 16, 38), off(2.0, 16, 53), off(2.0, 16, 57), off(2.0, 16, 60) });
        CHECK(core.slot() == 1 && core.heldChord() == 0);

        // G7 isn't memorized: nothing changes yet, and the page hears of it, with its bass.
        shell.sent.clear();
        host.run(core, 3.0, { on(2.6, 16, 43), on(2.6, 16, 53), on(2.6, 16, 59), on(2.6, 16, 62) });
        CHECK(core.slot() == 1);
        core.service();
        core.idle(shell);
        bool told = false;
        for (auto& m : shell.sent) told |= m.first == std::string("gloriarpChordHeard") && m.second.find("\"mask\":" + std::to_string(g7)) != std::string::npos && m.second.find("\"bass\":43") != std::string::npos;
        CHECK(told);
        shell.sent.clear();
        core.idle(shell);
        bool again = false;
        for (auto& m : shell.sent) again |= m.first == std::string("gloriarpChordHeard");
        CHECK(! again);   // told once

        // The page memorizes G7 in slot 2 and sends the map: the held G7 sounds at once.
        core.handle("gloriarpChordMap", map({ { cmaj7, 0 }, { dm7, 1 }, { dm9, 1 }, { g7, 2 } }), shell);
        CHECK(core.slot() == 2);
        host.heard.clear();
        host.run(core, 3.5);
        bool e64 = false;
        for (auto& e : host.heard) e64 |= (e.data[0] & 0xF0) == 0x90 && e.data[2] > 0 && e.data[1] == 64;
        CHECK(e64);

        // With Follow at once off, the chord channel steers nothing.
        host.run(core, 3.7, { off(3.6, 16, 43), off(3.6, 16, 53), off(3.6, 16, 59), off(3.6, 16, 62) });
        s.set("steer", Json::boolean(false));
        core.handle("gloriarpSettings", s, shell);
        host.run(core, 4.5, { on(4.0, 16, 36), on(4.0, 16, 52), on(4.0, 16, 55), on(4.0, 16, 59) });
        CHECK(core.slot() == 2);

        // The setting and the map travel in the session.
        const std::string saved = core.sessionState();
        CHECK(saved.find("\"steer\":false") != std::string::npos);
        GloriArpCore restored;
        restored.restoreSession(saved);
        CHECK(restored.slotForChord((uint16_t) g7) == 2 && restored.slotForChord((uint16_t) dm9) == 1);
        (void) c;
    }

    // 8b. The chord another piece plays now, from the suite library folder (ProgGenie's, around hosts that drop SysEx
    //     and on another track): it counts as held on the chord channel, so Follow at once steers by it, and the
    //     chord channel's bars capture it. GloriArp's own chords, and other GloriArps', are left out.
    {
        const std::filesystem::path lib = std::filesystem::temp_directory_path() / "gloriarp-follow-test";
        std::filesystem::remove_all(lib);
        enkerli::suitelib::setLibraryDir(lib);
        namespace sc = enkerli::suitechords;
        const auto leave = [](const std::string& from, const std::string& instance, const std::string& symbol, bool playing) {
            sc::Chord c;
            c.from = from; c.instance = instance; c.symbol = symbol; c.playing = playing;
            c.pcs = sc::pcsOf(symbol, c.root);
            c.at = sc::steadyNanos();
            std::string why;
            CHECK(sc::write(c, why));
        };
        const auto look = [](GloriArpCore& core) {   // past the worker's ten looks a second
            std::this_thread::sleep_for(std::chrono::milliseconds(120));
            core.service();
        };
        GloriArpCore core;
        NullShell shell;
        core.handle("uiReady", Json(), shell);
        bool ok = false;
        const Json clip = Json::parse(R"({"lengthQ":4,"grouped":true,"notes":[{"start":0,"len":3.5,"pitch":60,"vel":90,"ch":1,"group":0},{"start":0,"len":3.5,"pitch":62,"vel":90,"ch":1,"group":1},{"start":0,"len":3.5,"pitch":64,"vel":90,"ch":1,"group":2}]})", &ok);
        CHECK(ok);
        core.handle("gloriarpSetClip", clip, shell);
        Json s = Json::object();
        s.set("playing", Json::boolean(true));
        s.set("tapping", Json::boolean(true));
        s.set("steer", Json::boolean(true));
        core.handle("gloriarpSettings", s, shell);
        const int cmaj7 = (1 << 0) | (1 << 4) | (1 << 7) | (1 << 11);
        const int dm7 = (1 << 2) | (1 << 5) | (1 << 9) | (1 << 0);
        const int g7 = (1 << 7) | (1 << 11) | (1 << 2) | (1 << 5);
        Json entries = Json::array();
        for (auto [m, sl] : std::vector<std::pair<int, int>> { { cmaj7, 0 }, { dm7, 1 }, { g7, 2 } })
        { Json e = Json::object(); e.set("mask", Json::number(m)); e.set("slot", Json::number(sl)); entries.push(std::move(e)); }
        Json map = Json::object(); map.set("entries", std::move(entries));
        core.handle("gloriarpChordMap", map, shell);
        Host host;
        host.run(core, 0.5);
        CHECK(core.slot() == GloriArpCore::kRestSlot);   // nothing in the folder yet

        // ProgGenie plays Dm7: GloriArp switches to it, and holds it on the chord channel.
        leave("proggenie", "pg1", "Dm7", true);
        look(core);
        host.run(core, 1.0);
        CHECK(core.slot() == 1);
        CHECK(core.heldChord() == dm7);

        // Then G7.
        leave("proggenie", "pg1", "G7", true);
        look(core);
        host.run(core, 1.5);
        CHECK(core.slot() == 2 && core.heldChord() == g7);

        // A GloriArp's chord (another one's, newer) is left out: still G7.
        leave("gloriarp", "ga2", "Cmaj7", true);
        look(core);
        host.run(core, 2.0);
        CHECK(core.slot() == 2 && core.heldChord() == g7);

        // ProgGenie stops: the chord is let go, and the groove stays on G7.
        leave("proggenie", "pg1", "G7", false);
        look(core);
        host.run(core, 2.5);
        CHECK(core.heldChord() == 0 && core.slot() == 2);
        CHECK(core.sharedChordNotes() == 0);

        // The chord channel off: the folder steers nothing.
        Json noChannel = Json::object(); noChannel.set("chordChannel", Json::number(0));
        core.handle("gloriarpSettings", noChannel, shell);
        leave("proggenie", "pg1", "Dm7", true);
        look(core);
        host.run(core, 3.0);
        CHECK(core.slot() == 2 && core.sharedChordNotes() == 0);

        // Follow the chord channel instead: listening, the shared chord lands in the bar's chord notes.
        std::filesystem::remove_all(lib / "chords");
        GloriArpCore listener;
        Json ls = Json::object(); ls.set("listening", Json::boolean(true));
        listener.handle("gloriarpSettings", ls, shell);
        leave("proggenie", "pg9", "Dm7", true);
        look(listener);
        Host h2;
        h2.run(listener, 4.5, { on(0.0, 1, 60), off(1.0, 1, 60), on(2.0, 1, 64), off(3.0, 1, 64) });
        listener.service();
        const auto bars = listener.pendingBars();
        CHECK(! bars.empty() && bars[0].chordNotes.size() == 4);
        if (! bars.empty())
        {
            int mask = 0;
            for (const auto& n : bars[0].chordNotes) mask |= 1 << (n.pitch % 12);
            CHECK(mask == dm7);
        }
        std::filesystem::remove_all(lib);
    }

    // 9. No host transport (the apps): nothing is learned or played until its own clock runs;
    //     then bars are learned in 4/4 from bar 1 and the take plays; a stop ends its notes.
    {
        GloriArpCore core;
        NullShell shell;
        Host host;
        host.hostless = true;
        bool ok = false;
        const Json clip = Json::parse(R"({"lengthQ":4,"notes":[{"start":0,"len":0.5,"pitch":60,"vel":90,"ch":3}]})", &ok);
        CHECK(ok);
        core.handle("gloriarpSetClip", clip, shell);
        Json s = Json::object(); s.set("playing", Json::boolean(true));
        core.handle("gloriarpSettings", s, shell);
        std::vector<std::array<double, 4>> ev;
        for (int k = 0; k < 4; ++k) { ev.push_back(on(k, 1, 60 + k)); ev.push_back(off(k + 0.25, 1, 60 + k)); }
        host.run(core, 4.0, ev);
        CHECK(core.pendingBars().empty());
        CHECK(host.heard.empty());

        // Its own clock at 120 bpm, the test host's pace, so the events land where they would under a host.
        s = Json::object();
        s.set("clock", Json::boolean(true));
        s.set("clockBpm", Json::number(120));
        core.handle("gloriarpSettings", s, shell);
        CHECK(core.clockOn() && core.clockBpm() == 120.0);
        host.q = 0.0;
        host.run(core, 10.0, [] {
            std::vector<std::array<double, 4>> e;
            for (int b = 0; b < 2; ++b)
                for (int k = 0; k < 4; ++k) { e.push_back(on(b * 4.0 + k, 1, 60 + k)); e.push_back(off(b * 4.0 + k + 0.25, 1, 60 + k)); }
            return e;
        }());
        const auto bars = core.pendingBars();
        CHECK(bars.size() == 2);
        if (bars.size() == 2)
            CHECK(bars[0].index == 0 && bars[1].index == 1 && bars[0].notes.size() == 4 && bars[0].num == 4 && bars[0].den == 4);
        int ons = 0;
        for (auto& e : host.heard) ons += (e.data[0] & 0xF0) == 0x90 && e.data[2] > 0 && e.data[1] == 60 && (e.data[0] & 0x0F) == 2;
        CHECK(ons == 3);                       // the take's note at quarters 0, 4 and 8

        // What goes out is counted, and the app's log line says so when it changes, then stays quiet.
        CHECK(core.sentCount() == 3 && core.clipNotes() == 1 && core.refusedCount() == 0 && core.hostless());
        const std::string said = core.outLine();
        CHECK(said.find("clock on, running, Play on, take of 1 notes, every note plays; 3 note-ons made, 0 refused") != std::string::npos);
        CHECK(core.outLine().find("(none going out now)") != std::string::npos);   // the notes stopped
        CHECK(core.outLine().empty());
        core.refused(2);
        CHECK(core.refusedCount() == 2);

        // The setting travels in the session; a stop ends the notes.
        CHECK(core.sessionState().find("\"clock\":true") != std::string::npos);
        s.set("clock", Json::boolean(false));
        core.handle("gloriarpSettings", s, shell);
        host.heard.clear();
        host.run(core, 14.0);
        for (auto& e : host.heard) CHECK((e.data[0] & 0xF0) != 0x90 || e.data[2] == 0);

        // A pause holds its place: started again, it goes on from quarter 10, so the
        // notes four quarters in (its quarters 12 to 15) are learned as bar 4, not bar 1.
        const auto learnedBefore = core.pendingBars().size();
        s.set("clock", Json::boolean(true));
        core.handle("gloriarpSettings", s, shell);
        host.q = 0.0;
        host.run(core, 7.0, [] {
            std::vector<std::array<double, 4>> e;
            for (int k = 0; k < 4; ++k) { e.push_back(on(2.0 + k, 1, 64 + k)); e.push_back(off(2.0 + k + 0.25, 1, 64 + k)); }
            return e;
        }());
        auto after = core.pendingBars();
        CHECK(after.size() == learnedBefore + 1);
        if (after.size() == learnedBefore + 1) CHECK(after.back().index == 3);

        // Restart goes back to bar 1.
        core.handle("gloriarpRestartClock", Json::object(), shell);
        host.q = 0.0;
        host.run(core, 5.0, [] {
            std::vector<std::array<double, 4>> e;
            for (int k = 0; k < 4; ++k) { e.push_back(on(k, 1, 67 + k)); e.push_back(off(k + 0.25, 1, 67 + k)); }
            return e;
        }());
        after = core.pendingBars();
        CHECK(after.size() == learnedBefore + 2);
        if (after.size() == learnedBefore + 2) CHECK(after.back().index == 0);
    }

    // 10. Direction on its own clock: reverse plays the take back to front, the setting travels
    //      in the session and the page's transport, and a restart begins reverse at the end.
    {
        GloriArpCore core;
        NullShell shell;
        Host host;
        host.hostless = true;
        bool ok = false;
        const Json clip = Json::parse(R"({"lengthQ":4,"notes":[{"start":0,"len":0.5,"pitch":60,"vel":90,"ch":3},)"
                                      R"({"start":1,"len":0.5,"pitch":64,"vel":90,"ch":3},)"
                                      R"({"start":2,"len":0.5,"pitch":67,"vel":90,"ch":3}]})", &ok);
        CHECK(ok);
        core.handle("gloriarpSetClip", clip, shell);
        Json s = Json::object();
        s.set("playing", Json::boolean(true));
        s.set("direction", Json::string("reverse"));
        s.set("clock", Json::boolean(true));
        s.set("clockBpm", Json::number(120));
        core.handle("gloriarpSettings", s, shell);
        CHECK(core.direction() == "reverse");
        CHECK(core.sessionState().find("\"direction\":\"reverse\"") != std::string::npos);
        host.run(core, 4.0);
        std::vector<int> order;
        for (auto& e : host.heard)
            if ((e.data[0] & 0xF0) == 0x90 && e.data[2] > 0) order.push_back(e.data[1]);
        CHECK((order == std::vector<int> { 67, 64, 60 }));

        // The page hears where it is going: travel runs on, the place in the clip runs back.
        core.handle("uiReady", Json::object(), shell);
        shell.sent.clear();
        core.handle("gloriarpRestartClock", Json::object(), shell);
        host.q = 0.0;
        host.run(core, 0.5);
        core.idle(shell);
        std::string transport;
        for (auto& m : shell.sent) if (m.first == "transport") transport = m.second;
        Json tj = Json::parse(transport, &ok);
        CHECK(ok && tj.get("direction").isString() && tj.get("direction").asString() == "reverse");
        CHECK(ok && std::fabs(tj.number("travel", -1) - 0.5) < 0.1);
        CHECK(ok && std::fabs(tj.number("beat", -1) - 3.5) < 0.1);

        // A restored session keeps the direction.
        GloriArpCore restored;
        restored.restoreSession(core.sessionState());
        CHECK(restored.direction() == "reverse");
    }

    // 11. Listen anyway: the setting reaches the app's guard, is kept in the session, and the
    //      page hears that the guard is there (so it shows the switch).
    {
        GloriArpCore core;
        NullShell shell;
        CHECK(! core.listenToOwnPort());
        CHECK(core.sessionState().find("\"listenToOwnPort\":false") != std::string::npos);
        Json s = Json::object();
        s.set("listenToOwnPort", Json::boolean(true));
        core.handle("gloriarpSettings", s, shell);
        CHECK(core.listenToOwnPort());
        CHECK(gOwnPort == 1);
        gOwnPort = -1;
        GloriArpCore restored;
        restored.restoreSession(core.sessionState());
        CHECK(restored.listenToOwnPort() && gOwnPort == 1);
        s.set("listenToOwnPort", Json::boolean(false));
        restored.handle("gloriarpSettings", s, shell);
        CHECK(gOwnPort == 0);

        restored.handle("uiReady", Json::object(), shell);
        shell.sent.clear();
        restored.idle(shell);
        bool ok = false;
        std::string transport;
        for (auto& m : shell.sent) if (m.first == "transport") transport = m.second;
        const Json tj = Json::parse(transport, &ok);
        CHECK(ok && tj.flag("guard", false));
    }

    // Its own sound (GloriArpSound.hpp, Clair). This test process has the Mac app's MIDI guard (above), so "auto"
    // means Clair's Clearwater here; in a host it means none.
    {
        NullShell shell;
        GloriArpCore core;
        CHECK(core.sound().name() == "auto");
        CHECK(core.soundHeard() == clair::kClearwater);
        CHECK(core.sound().heard(false) == Sound::kOff);
        Json s = Json::object();
        s.set("sound", Json::string("Air Choir"));
        core.handle("gloriarpSettings", s, shell);
        CHECK(core.soundHeard() == clair::kAirChoir && core.sound().heard(false) == clair::kAirChoir);
        GloriArpCore restored;
        restored.restoreSession(core.sessionState());
        CHECK(restored.sound().name() == "Air Choir");
        s.set("sound", Json::string("off"));
        restored.handle("gloriarpSettings", s, shell);
        CHECK(restored.soundHeard() == Sound::kOff);
        s.set("sound", Json::string("a sound that went"));
        restored.handle("gloriarpSettings", s, shell);
        CHECK(restored.sound().name() == "auto");
        restored.handle("uiReady", Json::object(), shell);
        shell.sent.clear();
        restored.idle(shell);
        std::string transport;
        for (auto& m : shell.sent) if (m.first == "transport") transport = m.second;
        bool ok = false;
        CHECK(Json::parse(transport, &ok).text("sound") == "Clearwater" && ok);

        // What goes out is heard; drums aren't; off is silence.
        Sound snd;
        snd.prepare(48000.0);
        std::vector<float> L(4800), R(4800);
        const std::array<InEvent, 2> notes { { { 10, { 0x90, 60, 100 }, 3 }, { 2400, { 0x80, 60, 64 }, 3 } } };
        const auto rms = [&](size_t a, size_t b) { double e = 0; for (size_t i = a; i < b; ++i) e += L[i] * L[i] + R[i] * R[i]; return std::sqrt(e / double(b - a)); };
        snd.render(clair::kClearwater, L.data(), R.data(), 4800, notes.data(), (uint32_t) notes.size());
        CHECK(rms(0, 10) == 0.0 && rms(100, 2400) > 0.01);
        snd.panic();
        const std::array<InEvent, 1> drum { { { 0, { 0x99, 36, 120 }, 3 } } };
        snd.render(clair::kClearwater, L.data(), R.data(), 4800, drum.data(), 1);
        CHECK(rms(0, 4800) == 0.0);
        snd.render(clair::kClearwater, L.data(), R.data(), 480, notes.data(), 1);
        snd.render(Sound::kOff, L.data(), R.data(), 4800, notes.data(), 0);
        CHECK(rms(0, 4800) == 0.0 && ! snd.synth().anyLive());
    }

    if (failures == 0)
        std::printf("gloriarp core: all checks passed\n");
    return failures == 0 ? 0 : 1;
}
