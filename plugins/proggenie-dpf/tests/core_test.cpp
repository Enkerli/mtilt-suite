// Progression Studio's core (core/ProgGenieCore.hpp), checked against what the JUCE build did
// (Enkerli/progression-studio-plugin, Source/PluginProcessor.h and PluginEditor.h): the session in its two
// formats, the clip on the host's transport, the notes played in, the page's messages, the suite library,
// and the threads.
// Build: make -C tests core   (also with sanitizers: core-asan, core-tsan)

#include "../core/ProgGenieCore.hpp"
#include "../../consort-dpf/core/JuceSession.hpp"

#include <atomic>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <filesystem>
#include <fstream>
#include <iterator>
#include <new>
#include <set>
#include <string>
#include <thread>
#include <utility>
#include <vector>

// ---- allocation counting: process() must not allocate --------------------
static thread_local bool gCounting = false;
static std::atomic<long> gAllocs { 0 };
void* operator new(std::size_t n)
{
    if (gCounting) gAllocs.fetch_add(1);
    if (void* p = std::malloc(n ? n : 1)) return p;
    throw std::bad_alloc();
}
void operator delete(void* p) noexcept { if (gCounting) gAllocs.fetch_add(1); std::free(p); }
void operator delete(void* p, std::size_t) noexcept { operator delete(p); }
void* operator new(std::size_t n, const std::nothrow_t&) noexcept
{
    if (gCounting) gAllocs.fetch_add(1);
    return std::malloc(n ? n : 1);
}
void operator delete(void* p, const std::nothrow_t&) noexcept { operator delete(p); }
void* operator new[](std::size_t n) { return operator new(n); }
void* operator new[](std::size_t n, const std::nothrow_t&) noexcept { return operator new(n, std::nothrow); }
void operator delete[](void* p) noexcept { operator delete(p); }
void operator delete[](void* p, std::size_t) noexcept { operator delete(p); }

static int gFailures = 0, gChecks = 0;
#define CHECK(cond, ...) do { ++gChecks; if (!(cond)) { ++gFailures; std::printf("  FAIL %s:%d: ", __FILE__, __LINE__); std::printf(__VA_ARGS__); std::printf("\n"); } } while (0)

using proggenie::ProgGenieCore;
using enkerli::Json;
namespace fs = std::filesystem;

struct Msg { long at; uint8_t d[3]; uint8_t size; };

struct FakeShell : proggenie::Shell
{
    std::vector<std::pair<std::string, std::string>> sent;
    std::string savedName;
    std::vector<uint8_t> savedBytes;
    std::string openPatterns;
    void emit(const char* id, const std::string& payload) override { sent.emplace_back(id, payload); }
    void saveFile(const std::string& name, const std::vector<uint8_t>& bytes) override { savedName = name; savedBytes = bytes; }
    void openFile(const std::string& patterns) override { openPatterns = patterns; }
    Json runtime() override { Json o = Json::object(); o.set("wrapper", Json::string("CLAP")); return o; }
    const std::string* last(const char* id) const
    {
        for (auto it = sent.rbegin(); it != sent.rend(); ++it) if (it->first == id) return &it->second;
        return nullptr;
    }
    int count(const char* id) const
    {
        int n = 0;
        for (const auto& s : sent) if (s.first == id) ++n;
        return n;
    }
};

/** A host: a transport and blocks of a size. */
struct Host
{
    bool playing = false;
    bool valid = true;
    double bpm = 120.0, ppq = 0.0, sr = 48000.0;
    enkerli::EventBlock* block = new enkerli::EventBlock();
    ~Host() { delete block; }

    std::vector<Msg> run(ProgGenieCore& c, int blocks, uint32_t size = 512, std::vector<proggenie::InEvent> in = {})
    {
        std::vector<Msg> out;
        out.reserve(4096);
        for (int b = 0; b < blocks; ++b)
        {
            enkerli::Transport t; t.valid = valid; t.playing = playing; t.ppq = ppq; t.bpm = bpm;
            block->clear();
            gCounting = true;
            c.process(t, sr, size, b == 0 ? in.data() : nullptr, b == 0 ? (uint32_t) in.size() : 0, *block);
            gCounting = false;
            for (uint32_t i = 0; i < block->size(); ++i)
            {
                const auto& e = (*block)[i];
                out.push_back({ (long) b * size + e.frame, { e.data[0], e.data[1], e.data[2] }, e.size });
            }
            if (playing) ppq += size * bpm / 60.0 / sr;
        }
        return out;
    }

    std::set<int> ons(ProgGenieCore& c, int blocks)
    {
        std::set<int> s;
        for (const Msg& m : run(c, blocks))
            if ((m.d[0] & 0xF0) == 0x90 && m.d[2] > 0) s.insert(m.d[1]);
        return s;
    }

    /** Host beats of each note-on of `pitch`. */
    std::vector<double> onsetsAt(ProgGenieCore& c, int blocks, int pitch, uint32_t size = 512)
    {
        std::vector<double> at;
        const double startPpq = ppq;
        const double perFrame = bpm / 60.0 / sr;
        for (const Msg& m : run(c, blocks, size))
            if ((m.d[0] & 0xF0) == 0x90 && m.d[2] > 0 && m.d[1] == pitch)
                at.push_back(startPpq + m.at * perFrame);
        return at;
    }
};

static std::string note(double start, double length, int pitch, int channel = 1)
{
    char buf[160];
    std::snprintf(buf, sizeof buf, "{\"startBeat\":%g,\"lengthBeats\":%g,\"pitch\":%d,\"velocity\":90,\"channel\":%d}", start, length, pitch, channel);
    return buf;
}

/** The page's enkerliSetClip payload (voicingsToClip: notes, lengthBeats, loop). */
static Json clip(std::initializer_list<std::string> notes, double length)
{
    std::string s = "{\"notes\":[";
    bool first = true;
    for (const auto& n : notes) { if (! first) s += ","; s += n; first = false; }
    char tail[64];
    std::snprintf(tail, sizeof tail, "],\"lengthBeats\":%g,\"loop\":true}", length);
    s += tail;
    bool ok = false;
    Json j = Json::parse(s, &ok);
    if (! ok) { std::printf("bad test clip %s\n", s.c_str()); std::exit(2); }
    return j;
}

/** Dm7 | G7 | Cmaj7 | Cmaj7, one bar each, roots and thirds. */
static Json twoFiveOne()
{
    return clip({ note(0, 4, 50), note(0, 4, 53), note(4, 4, 43), note(4, 4, 59), note(8, 8, 48), note(8, 8, 52) }, 16);
}

static Json pageState()
{
    return Json::parse(R"({"key":"C","engine":"corpus","seed":1234,"profile":{"liked":["ii-V-I"],"name":"caf\u00e9 \u2028 \"q\""}})");
}

/** The DPF stream's "session" value, as DPF's CLAP would read it. */
static std::string streamValue(const std::string& stream, const char* key)
{
    std::vector<std::string> parts;
    std::string::size_type at = 0;
    while (at < stream.size())
    {
        const auto end = stream.find('\0', at);
        if (end == std::string::npos) break;
        parts.push_back(stream.substr(at, end - at));
        at = end + 1;
    }
    for (size_t i = 0; i + 1 < parts.size(); ++i)
        if (parts[i] == key) return parts[i + 1];
    return {};
}

static void testSession()
{
    std::puts("the session");
    ProgGenieCore p;
    Host stopped;
    p.storeUiState(pageState());
    p.setClip(twoFiveOne());
    CHECK(stopped.ons(p, 20).empty(), "silent while the host is stopped (the host's play button is the play button)");

    const std::string session = p.sessionState();
    const Json s = Json::parse(session);
    CHECK(s.number("sessionFormat", 0) == 2, "the session says format 2, as the JUCE build's");
    CHECK(s.get("ui").text("key") == "C" && s.get("ui").number("seed", 0) == 1234, "  ...holds the page's state as \"ui\"");
    CHECK(s.get("clip").get("notes").size() == 6 && s.get("clip").number("lengthBeats", 0) == 16, "  ...and the clip as \"clip\"");

    // A new instance: a project reopening. It plays with the host, window closed.
    ProgGenieCore q;
    q.restoreSession(session);
    const Json ui = Json::parse(q.uiStateJson());
    CHECK(ui.get("profile").text("name") == "caf\xc3\xa9 \xe2\x80\xa8 \"q\"", "the page's state comes back, unicode and quotes intact");
    CHECK(q.hasClip(), "  ...and the clip");
    Host host; host.playing = true;
    const auto ons = host.ons(q, 40);
    CHECK(ons.count(50) && ons.count(53), "a reopened project plays with the host, no window");

    // Nothing kept yet: the JUCE build saved null for both.
    ProgGenieCore blank;
    CHECK(blank.sessionState() == "{\"sessionFormat\":2,\"ui\":null,\"clip\":null}", "a blank session: {sessionFormat 2, ui null, clip null}");
    blank.restoreSession(blank.sessionState());
    CHECK(blank.uiStateJson() == "null" && ! blank.hasClip(), "  ...and reads back blank");

    // Before format 2: the page's state alone. It loads; there is no clip, so it's silent until the page sends one.
    ProgGenieCore old;
    old.restoreSession(R"({"key":"Bb","engine":"markov","seed":7})");
    CHECK(Json::parse(old.uiStateJson()).text("key") == "Bb", "an older session (the page's state alone) loads");
    CHECK(! old.hasClip(), "  ...with no clip");
    Host h2; h2.playing = true;
    CHECK(h2.ons(old, 20).empty(), "  ...and stays silent until the page sends one");

    // A session saved as the JUCE build saved it (pretty-printed, as juce::JSON::toString(v, true)).
    ProgGenieCore pretty;
    pretty.restoreSession("{\n  \"sessionFormat\": 2,\n  \"ui\": {\n    \"key\": \"F\"\n  },\n  \"clip\": "
                          + clip({ note(0, 2, 65) }, 4).dump() + "\n}");
    Host h3; h3.playing = true;
    CHECK(Json::parse(pretty.uiStateJson()).text("key") == "F" && h3.ons(pretty, 20).count(65), "a JUCE build's pretty-printed session reads the same");

    // ...through the stream DPF's CLAP reads (JuceSession.hpp): VST3 adds JUCE's private data, AU and AUv3 don't.
    const std::string juce = "{\"sessionFormat\":2,\"ui\":{\"key\":\"G\"},\"clip\":" + clip({ note(0, 1, 67) }, 4).dump() + "}";
    std::string vst3 = juce;
    vst3.append(8, '\0');
    vst3 += std::string("\x01\x02tree", 6);
    vst3.append("\x06\0\0\0\0\0\0\0", 8);
    vst3 += "JUCEPrivateData";
    int read = 0;
    for (const std::string& saved : { juce, vst3, std::string(R"({"key":"A"})") })
    {
        std::string stream;
        if (! consort::sessionFromJuce(saved, stream)) continue;
        ProgGenieCore r;
        r.restoreSession(streamValue(stream, "session"));
        const std::string key = Json::parse(r.uiStateJson()).text("key");
        if (key == "G" || key == "A") ++read;
    }
    CHECK(read == 3, "the JUCE state, AU's and VST3's, and the older page-only one, all reach the core (%d of 3)", read);
    std::string notJuce;
    CHECK(! consort::sessionFromJuce(std::string("__dpf_state_begin__\0", 20), notJuce), "  ...DPF's own stream is left alone");

    // An empty restore keeps what's there (DPF can hand over "" for a key never set).
    q.restoreSession("");
    CHECK(q.hasClip() && Json::parse(q.uiStateJson()).text("key") == "C", "an empty restore keeps the session");
    // A session with no clip clears the one playing.
    q.restoreSession(R"({"sessionFormat":2,"ui":{"key":"D"},"clip":null})");
    Host h4; h4.playing = true;
    CHECK(! q.hasClip() && h4.ons(q, 20).empty(), "a session without a clip clears the one playing");
    // Garbage: no state, no clip, no crash.
    q.restoreSession("{not json");
    CHECK(q.uiStateJson() == "null" && ! q.hasClip(), "a broken session restores to blank");
}

static void testTransport()
{
    std::puts("the host's transport");
    ProgGenieCore p;
    p.setClip(twoFiveOne());

    Host h; h.playing = true; h.bpm = 120.0;
    auto at = h.onsetsAt(p, 400, 50);   // 400 * 512 / 48000 s at 120 bpm ≈ 8.5 beats... and further
    CHECK(! at.empty() && std::fabs(at[0]) < 1e-6, "the first chord lands on beat 0");
    Host h16; h16.playing = true;
    at = h16.onsetsAt(p, 1600, 50);      // ~34 beats: three loops
    CHECK(at.size() >= 2 && std::fabs(at[1] - 16.0) < 0.05, "the 16-beat clip loops on beat 16 (%g)", at.size() > 1 ? at[1] : -1.0);

    // Tempo: the same beats at 90 bpm.
    ProgGenieCore q;
    q.setClip(twoFiveOne());
    Host slow; slow.playing = true; slow.bpm = 90.0;
    at = slow.onsetsAt(q, 1200, 43);
    CHECK(! at.empty() && std::fabs(at[0] - 4.0) < 0.05, "the second chord on beat 4 at 90 bpm too (%g)", at.empty() ? -1.0 : at[0]);

    // The transport message the page shows (bpm, playing, beat), 10 times a second.
    const Json t = Json::parse(q.transportJson());
    CHECK(t.number("bpm", 0) == 90.0 && t.flag("playing", false), "transport says bpm and playing");
    CHECK(t.number("beat", -1) >= 0 && t.number("beat", -1) < 16, "  ...and the clip's beat, for chord-follow (%g)", t.number("beat", -1));
    slow.playing = false;
    slow.run(q, 1);
    CHECK(! Json::parse(q.transportJson()).flag("playing", true), "  ...stopped once the host stops");
    Host none; none.valid = false; none.playing = false;
    CHECK(none.ons(q, 20).empty(), "no host transport at all (the iPad app): silent, the page plays itself");

    // Stopping the host ends what sounds.
    ProgGenieCore r;
    r.setClip(clip({ note(0, 8, 60) }, 8));
    Host play; play.playing = true;
    play.run(r, 4);
    play.playing = false;
    bool off = false;
    for (const Msg& m : play.run(r, 2))
        if (m.d[1] == 60 && ((m.d[0] & 0xF0) == 0x80 || ((m.d[0] & 0xF0) == 0x90 && m.d[2] == 0))) off = true;
    CHECK(off, "the host stops: the held note ends");

    // panic (the plugin deactivates) ends it too.
    ProgGenieCore s;
    s.setClip(clip({ note(0, 8, 62) }, 8));
    Host p2; p2.playing = true;
    p2.run(s, 4);
    enkerli::EventBlock* out = new enkerli::EventBlock();
    s.panic(*out);
    bool ended = false;
    for (uint32_t i = 0; i < out->size(); ++i)
        if ((*out)[i].data[1] == 62) ended = true;
    CHECK(ended, "panic ends the clip's sounding notes");
    delete out;

    // Clearing the clip: silence.
    p.clearClip();
    Host h5; h5.playing = true;
    CHECK(h5.ons(p, 40).empty() && ! p.hasClip(), "clear: silent, nothing kept");
}

static void testNotesIn()
{
    std::puts("notes played in (chord input)");
    ProgGenieCore p;
    FakeShell shell;
    p.handle("uiReady", Json(), shell);
    Host h;
    std::vector<proggenie::InEvent> in = {
        { 0, { 0x90, 60, 100 }, 3 },
        { 10, { 0x91, 64, 90 }, 3 },      // any channel
        { 20, { 0x90, 67, 0 }, 3 },       // note-on at 0: an off
        { 30, { 0x80, 60, 40 }, 3 },
        { 40, { 0xB0, 1, 64 }, 3 },       // a CC: not a note
        { 50, { 0xD0, 30, 0 }, 2 },       // short: skipped
    };
    gAllocs = 0;
    h.run(p, 1, 512, in);
    CHECK(gAllocs == 0, "collecting notes doesn't allocate (%ld)", gAllocs.load());
    shell.sent.clear();
    p.idle(shell);
    const std::string* notes = shell.last("midiNotes");
    CHECK(notes != nullptr, "the idle hands them to the page as midiNotes");
    if (notes)
    {
        const Json n = Json::parse(*notes).get("notes");
        CHECK(n.size() == 4, "  ...four notes, the CC and the short one left out (%zu)", n.size());
        CHECK(n[0].number("note", 0) == 60 && n[0].number("velocity", 0) == 100 && n[0].flag("on", false), "  ...60 on at 100");
        CHECK(n[1].number("note", 0) == 64 && n[1].flag("on", false), "  ...64 on");
        CHECK(n[2].number("note", 0) == 67 && ! n[2].flag("on", true) && n[2].number("velocity", -1) == 0, "  ...67 off (a note-on at 0)");
        CHECK(n[3].number("note", 0) == 60 && ! n[3].flag("on", true), "  ...60 off");
    }
    shell.sent.clear();
    p.idle(shell);
    CHECK(shell.count("midiNotes") == 0, "nothing new: no midiNotes");

    // Page closed: the notes don't pile up for later.
    p.pageClosed();
    h.run(p, 1, 512, { { 0, { 0x90, 72, 80 }, 3 } });
    shell.sent.clear();
    p.idle(shell);
    CHECK(shell.sent.empty(), "page closed: the idle sends nothing");
    p.handle("uiReady", Json(), shell);
    shell.sent.clear();
    p.idle(shell);
    CHECK(shell.count("midiNotes") == 0, "  ...and the notes played while it was closed were let go");

    // More than the ring holds: the newest are dropped, nothing breaks.
    std::vector<proggenie::InEvent> flood;
    for (int i = 0; i < 1500; ++i) flood.push_back({ 0, { 0x90, (uint8_t) (i % 128), 100 }, 3 });
    gAllocs = 0;
    h.run(p, 1, 512, flood);
    CHECK(gAllocs == 0, "a flood of notes doesn't allocate either");
    shell.sent.clear();
    p.idle(shell);
    const Json n = Json::parse(*shell.last("midiNotes")).get("notes");
    CHECK(n.size() == 1023 && n[0].number("note", -1) == 0, "  ...the ring keeps the first 1023 (%zu)", n.size());
}

static void testMessages()
{
    std::puts("the page's messages");
    ProgGenieCore p;
    FakeShell shell;

    // uiReady with nothing saved: runtime only.
    CHECK(p.handle("uiReady", Json(), shell), "uiReady is handled");
    CHECK(shell.count("state") == 0 && shell.count("runtime") == 1, "  ...nothing saved: no state, the runtime");
    CHECK(Json::parse(*shell.last("runtime")).text("wrapper") == "CLAP", "  ...the shell's runtime facts");

    // enkerliState, then a window opening again: the page gets its state back.
    CHECK(p.handle("enkerliState", pageState(), shell), "enkerliState is handled");
    shell.sent.clear();
    p.pageClosed();
    p.handle("uiReady", Json(), shell);
    CHECK(shell.last("state") && Json::parse(*shell.last("state")).text("engine") == "corpus", "a window opening: the page gets its state back");

    // The clip messages.
    CHECK(p.handle("enkerliSetClip", twoFiveOne(), shell) && p.hasClip(), "enkerliSetClip keeps the clip");
    CHECK(p.handle("enkerliClearClip", Json(), shell) && ! p.hasClip(), "enkerliClearClip drops it");
    p.handle("enkerliSetClip", Json::string("nonsense"), shell);
    CHECK(! p.hasClip(), "a clip that isn't an object: none");

    // Files: the page can't download in a webview, so the shell saves.
    Json save = Json::object();
    save.set("name", Json::string("ii-V-I: C/major.mid"));
    save.set("b64", Json::string("TVRoZA=="));   // "MThd"
    CHECK(p.handle("enkerliSaveFile", save, shell), "enkerliSaveFile is handled");
    CHECK(shell.savedName == "ii-V-I- C-major.mid", "  ...the name loses / \\ and : (%s)", shell.savedName.c_str());
    CHECK(std::string(shell.savedBytes.begin(), shell.savedBytes.end()) == "MThd", "  ...the bytes decoded");
    shell.savedName.clear();
    Json bad = Json::object();
    bad.set("b64", Json::string("***"));
    p.handle("enkerliSaveFile", bad, shell);
    CHECK(shell.savedName.empty(), "  ...bytes that aren't base64: nothing saved");
    Json noname = Json::object();
    noname.set("b64", Json::string("TVRoZA=="));
    p.handle("enkerliSaveFile", noname, shell);
    CHECK(shell.savedName == "export.bin", "  ...no name: export.bin, as the JUCE build");

    Json open = Json::object();
    open.set("patterns", Json::string("*.json;*.mid"));
    CHECK(p.handle("enkerliOpenFile", open, shell) && shell.openPatterns == "*.json;*.mid", "enkerliOpenFile asks for those files");
    p.handle("enkerliOpenFile", Json::object(), shell);
    CHECK(shell.openPatterns == "*", "  ...no patterns: any file");
    const Json opened = Json::parse(ProgGenieCore::fileOpenedPayload("a.mid", { 'M', 'T', 'h', 'd' }));
    CHECK(opened.text("name") == "a.mid" && opened.text("b64") == "TVRoZA==", "fileOpened carries the name and the bytes");

    CHECK(p.handle("log", Json::string("hello"), shell), "log is taken");
    CHECK(! p.handle("somethingElse", Json(), shell), "an unknown message isn't");

    // The wire, as the page's DPF backend posts it.
    const std::string wire = "enkerli {\"id\":\"enkerliState\",\"payload\":{\"key\":\"E\"}}";
    CHECK(p.handleWire(wire.data(), wire.size(), shell) && Json::parse(p.uiStateJson()).text("key") == "E", "the wire: enkerli {id, payload}");
    const std::string notOurs = "{\"id\":\"enkerliState\"}";
    CHECK(! p.handleWire(notOurs.data(), notOurs.size(), shell), "  ...without the prefix: not ours");
    const std::string broken = "enkerli {\"id\":";
    CHECK(! p.handleWire(broken.data(), broken.size(), shell), "  ...broken JSON: refused");

    // The idle: transport every time, runtime every 20th.
    ProgGenieCore q;
    FakeShell s2;
    q.idle(s2);
    CHECK(s2.sent.empty(), "the idle sends nothing before the page is ready");
    q.handle("uiReady", Json(), s2);
    s2.sent.clear();
    for (int i = 0; i < 40; ++i) q.idle(s2);
    CHECK(s2.count("transport") == 40 && s2.count("runtime") == 2, "the idle: transport each time, runtime every 20th (%d, %d)",
          s2.count("transport"), s2.count("runtime"));
}

static void testLibrary()
{
    std::puts("the suite library");
    const fs::path dir = fs::temp_directory_path() / ("proggenie-lib-" + std::to_string((long) std::rand()));
    fs::remove_all(dir);
    fs::create_directories(dir);
    setenv("ENKERLI_LIBRARY_DIR", dir.string().c_str(), 1);

    ProgGenieCore p;
    FakeShell shell;
    const auto ask = [&](const std::string& file, const std::string& text)
    {
        Json m = Json::object();
        m.set("file", Json::string(file));
        m.set("text", Json::string(text));
        const bool handled = p.handle("enkerliLibrarySave", m, shell);
        return handled ? Json::parse(*shell.last("enkerliLibrarySaved")) : Json();
    };
    const std::string mine = R"({"envelope":"enkerli-library-item","envelopeVersion":1,"id":"5eed0001","kind":"progression",)"
                             R"("format":"proggenie-progression","title":"ii-V-I in C","app":"proggenie","savedAt":"2026-12-24T12:00:00Z",)"
                             R"("payload":{"chords":["Dm7","G7","Cmaj7"]}})";
    Json r = ask("2026-12-24-ii-V-I.json", mine);
    CHECK(r.flag("ok", false) && r.text("file") == "2026-12-24-ii-V-I.json", "a progression goes into the suite library");
    bool found = false;
    for (const auto& e : fs::recursive_directory_iterator(dir))
        if (e.path().filename() == "2026-12-24-ii-V-I.json")
        {
            std::ifstream f(e.path());
            found = std::string(std::istreambuf_iterator<char>(f), {}) == mine;
        }
    CHECK(found, "  ...written as the page sent it");
    r = ask("2026-12-24-ii-V-I.json", mine);
    CHECK(! r.flag("ok", true), "  ...the same name again is refused (a save never replaces a file)");
    r = ask("../escape.json", mine);
    CHECK(! r.flag("ok", true) && r.text("error") == "not a library file name" && ! fs::exists(dir / "escape.json"),
          "  ...a name that leaves the folder is refused");
    std::string theirs = mine;
    theirs.replace(theirs.find("\"proggenie\""), 11, "\"consort\"");
    r = ask("theirs.json", theirs);
    CHECK(! r.flag("ok", true) && r.text("error") == "not a library item from proggenie", "  ...another piece's item is refused, as the JUCE build");
    r = ask("plain.json", R"({"chords":["C"]})");
    CHECK(! r.flag("ok", true) && r.text("error") == "not a library item", "  ...a file that isn't a library item is refused");

    // The JUCE build answered only the save: the rest of the library isn't Progression Studio's to touch.
    for (const char* id : { "enkerliLibraryList", "enkerliLibraryLoad", "enkerliLibraryChange", "enkerliLibraryEmptyTrash" })
        CHECK(! p.handle(id, Json::object(), shell), "%s isn't answered", id);

    fs::remove_all(dir);
    unsetenv("ENKERLI_LIBRARY_DIR");
}

/** The suite's chords with the clip (page: suite-cues.js): the progression once, each chord at its beat. */
static void testSuiteCues()
{
    std::puts("the chords as the suite's SysEx");
    auto frame = [](int tag) {
        char b[96];
        std::snprintf(b, sizeof b, "[240,125,69,75,1,0,%d,0,0,0,1,0,1,2,247]", tag);
        return std::string(b);
    };
    std::string s = "{\"notes\":[" + note(0, 4, 50) + "," + note(4, 4, 43) + "," + note(8, 8, 48) + "],\"lengthBeats\":16,\"loop\":true,";
    s += "\"cues\":[{\"q\":0,\"bytes\":" + frame(1) + "},{\"q\":4,\"bytes\":" + frame(2) + "},{\"q\":8,\"bytes\":" + frame(3)
       + "},{\"q\":9,\"bytes\":[1,2,3]}],\"once\":[" + frame(9) + "]}";
    bool ok = false;
    const Json c = Json::parse(s, &ok);
    CHECK(ok, "the test clip parses");

    ProgGenieCore p;
    p.setClip(c);
    auto listen = [&](ProgGenieCore& core, Host& h, int blocks) {
        std::vector<std::pair<int, int>> got;   // (block, tag)
        for (int b = 0; b < blocks; ++b)
        {
            enkerli::Transport t; t.valid = true; t.playing = h.playing; t.ppq = h.ppq; t.bpm = h.bpm;
            h.block->clear();
            gCounting = true;
            core.process(t, h.sr, 512, nullptr, 0, *h.block);
            gCounting = false;
            for (uint32_t k = 0; k < core.sysexCount(); ++k)
            {
                const enkerli::SuiteSysex& x = core.sysex(k);
                if (x.size == 15 && x.data[0] == 0xf0 && x.data[14] == 0xf7) got.push_back({ b, x.data[6] });
                else got.push_back({ b, -1 });
            }
            if (h.playing) h.ppq += 512 * h.bpm / 60.0 / h.sr;
        }
        return got;
    };
    Host h; h.playing = true;
    gAllocs = 0;
    const auto got = listen(p, h, 760);   // a little past 16 beats: the loop comes round
    CHECK(gAllocs == 0, "sending them never allocates (%ld)", gAllocs.load());
    const double perBlock = 512 * 120.0 / 60.0 / 48000.0;
    auto blockOf = [&](double q) { return (int) std::floor(q / perBlock); };
    const std::vector<std::pair<int, int>> want = { { 0, 9 }, { 0, 1 }, { blockOf(4), 2 }, { blockOf(8), 3 }, { blockOf(16), 1 } };
    bool same = got.size() == want.size();
    for (size_t i = 0; same && i < got.size(); ++i)   // a block either side: the host's beat is summed in floating point
        same = got[i].second == want[i].second && std::abs(got[i].first - want[i].first) <= 1;
    if (! same) for (auto& g : got) std::printf("    got (%d,%d)\n", g.first, g.second);
    CHECK(same, "the progression once, then each chord at its beat, the first again as the loop comes round (%zu)", got.size());

    {
        // Around hosts that drop SysEx: the chord now goes to <library>/chords/ (its own thread), and with
        // "chordNotes" on the clip, the chord is held on channel 16 too, never allocating.
        const std::filesystem::path lib = std::filesystem::temp_directory_path() / "proggenie-chords-test";
        std::filesystem::remove_all(lib);
        enkerli::suitelib::setLibraryDir(lib);
        {
            // {"v":1,"type":"chord","body":{"symbol":"Cmaj7","next":"F"}} packed in sevens (ASCII: every msb 0)
            const std::string json = R"({"v":1,"type":"chord","body":{"symbol":"Cmaj7","next":"F"}})";
            std::string bytes = "[240,125,69,75,1,0,5,0,0,0,1";
            for (size_t g = 0; g < json.size(); g += 7)
            {
                bytes += ",0";
                for (size_t i = g; i < std::min(json.size(), g + 7); ++i) bytes += "," + std::to_string((int) json[i]);
            }
            bytes += ",247]";
            bool ok2 = false;
            const Json cc = Json::parse("{\"notes\":[" + note(0, 4, 48) + "],\"lengthBeats\":8,\"loop\":true,\"chordNotes\":true,"
                                        "\"cues\":[{\"q\":0,\"bytes\":" + bytes + "}]}", &ok2);
            CHECK(ok2, "the chord clip parses");
            ProgGenieCore r;
            r.startSharingChords();
            r.setClip(cc);
            Host hr; hr.playing = true;
            std::vector<int> held;
            gAllocs = 0;
            for (int b = 0; b < 4; ++b)
            {
                enkerli::Transport t; t.valid = true; t.playing = true; t.ppq = hr.ppq; t.bpm = hr.bpm;
                hr.block->clear();
                gCounting = true;
                r.process(t, hr.sr, 512, nullptr, 0, *hr.block);
                gCounting = false;
                for (uint32_t k = 0; k < r.sysexCount(); ++k)
                    if (r.sysex(k).size == 3 && r.sysex(k).data[0] == 0x9f) held.push_back(r.sysex(k).data[1]);
                hr.ppq += 512 * hr.bpm / 60.0 / hr.sr;
            }
            CHECK(gAllocs == 0, "holding the chord never allocates (%ld)", gAllocs.load());
            CHECK((held == std::vector<int> { 48, 52, 55, 59 }), "Cmaj7 held on channel 16 (%zu notes)", held.size());
            std::string text;
            for (int tries = 0; tries < 40 && text.empty(); ++tries)
            {
                std::this_thread::sleep_for(std::chrono::milliseconds(25));
                if (std::filesystem::exists(lib / "chords"))
                    for (auto& e : std::filesystem::directory_iterator(lib / "chords"))
                    { std::ifstream in(e.path()); text.assign(std::istreambuf_iterator<char>(in), {}); }
            }
            bool ok3 = false;
            const Json now = Json::parse(text, &ok3);
            CHECK(ok3 && now.text("symbol") == "Cmaj7" && now.text("from") == "proggenie" && now.number("pcs", 0) == 2193,
                  "the chord now is in the library folder (%s)", text.c_str());
        }
        CHECK(std::filesystem::is_empty(lib / "chords"), "and goes when the plug-in does");
        enkerli::suitelib::setLibraryDir({});
    }

    // Stopped, nothing; playing again, the progression goes out once more.
    h.playing = false;
    CHECK(listen(p, h, 50).empty(), "nothing while the host is stopped");
    h.playing = true; h.ppq = 0.0;
    const auto again = listen(p, h, 2);
    CHECK(! again.empty() && again.front().second == 9, "playing again sends the progression again");

    // The session keeps them; a clip without them, or cleared, sends none.
    ProgGenieCore q;
    q.restoreSession(p.sessionState());
    Host h2; h2.playing = true;
    const auto restored = listen(q, h2, 2);
    CHECK(restored.size() == 2 && restored[1].second == 1, "a recalled session sends them too");
    q.setClip(clip({ note(0, 4, 60) }, 4));
    h2.ppq = 0.0;
    CHECK(listen(q, h2, 400).empty(), "a clip without chords sends nothing");
    p.clearClip();
    h.ppq = 0.0;
    CHECK(listen(p, h, 400).empty(), "a cleared clip sends nothing");
    p.reclaim(); q.reclaim();
}

static void testNoAllocation()
{
    std::puts("the audio thread");
    ProgGenieCore p;
    p.setClip(twoFiveOne());
    Host h; h.playing = true;
    gAllocs = 0;
    const auto out = h.run(p, 2000);   // ~42 beats: loops, notes on and off
    CHECK(gAllocs == 0, "process() never allocates (%ld)", gAllocs.load());
    bool sorted = true;
    for (size_t i = 1; i < out.size(); ++i) if (out[i].at < out[i - 1].at) sorted = false;
    CHECK(sorted && out.size() > 20, "its notes come out in order (%zu)", out.size());
    // A new clip while playing, then reclaim (off the audio thread) frees the old one.
    p.setClip(clip({ note(0, 1, 70) }, 4));
    gAllocs = 0;
    const auto ons = h.ons(p, 200);
    CHECK(gAllocs == 0 && ons.count(70), "a new clip mid-play: plays, still no allocation");
    p.reclaim();
}

static void testThreads()
{
    std::puts("threads (run under TSan: make core-tsan)");
    ProgGenieCore p;
    std::atomic<bool> stop { false };
    std::thread audio([&]
    {
        Host h; h.playing = true;
        std::vector<proggenie::InEvent> in = { { 0, { 0x90, 60, 100 }, 3 }, { 5, { 0x80, 60, 0 }, 3 } };
        while (! stop.load()) h.run(p, 1, 128, in);
    });
    std::thread page([&]
    {
        FakeShell s;
        for (int i = 0; i < 400; ++i)
        {
            p.handle(i % 3 == 0 ? "enkerliClearClip" : "enkerliSetClip", clip({ note(0, 1, 60 + i % 12) }, 4), s);
            Json st = Json::object();
            st.set("seed", Json::number(i));
            p.handle("enkerliState", st, s);
            if (i % 50 == 0) p.handle("uiReady", Json(), s);
        }
    });
    std::thread host([&]
    {
        for (int i = 0; i < 200; ++i)
        {
            const std::string saved = p.sessionState();
            if (i % 40 == 0) p.restoreSession(saved);
        }
    });
    std::thread idle([&]
    {
        FakeShell s;
        for (int i = 0; i < 400; ++i) p.idle(s);
    });
    page.join(); host.join(); idle.join();
    stop = true;
    audio.join();
    const Json s = Json::parse(p.sessionState());
    CHECK(s.number("sessionFormat", 0) == 2 && s.get("ui").number("seed", -1) >= 0, "the session is whole after it all");
}

int main()
{
    std::srand((unsigned) std::time(nullptr));
    testSession();
    testTransport();
    testNotesIn();
    testMessages();
    testLibrary();
    testSuiteCues();
    testNoAllocation();
    testThreads();
    std::printf("%d checks, %d failures\n", gChecks, gFailures);
    return gFailures == 0 ? 0 : 1;
}
