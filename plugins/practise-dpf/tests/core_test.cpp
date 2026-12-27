#include <unistd.h>
// Practise's native side on its own (core/PractiseCore.hpp, and the suite's
// consort-dpf/core/TakeMessages.hpp through it): the session the host keeps
// (the page's settings, its feel, its vocabulary), the dialogs, and the takes
// folders Practise reads a take to start from and keeps a practice in, with
// every way a page could try to reach further. The takes part is the Take
// Player's test (where Practise began). Runs on a copy of
// docs/excerpts/samples/Takes in a temporary folder.
#include "../core/PractiseCore.hpp"

#include <cstdio>
#include <cstdlib>
#include <filesystem>
#include <fstream>
#include <iterator>
#include <string>
#include <vector>

namespace fs = std::filesystem;
using enkerli::Json;

static int gChecks = 0, gFailures = 0;
#define CHECK(cond, ...) do { ++gChecks; if (! (cond)) { ++gFailures; std::printf("FAIL %s:%d: ", __FILE__, __LINE__); std::printf(__VA_ARGS__); std::printf("\n"); } } while (0)

struct Recorder : practise::Shell
{
    std::vector<std::pair<std::string, std::string>> sent;
    std::vector<std::pair<std::string, size_t>> saved;
    std::string opened;
    void emit(const char* id, const std::string& json) override { sent.push_back({ id, json }); }
    void saveFile(const std::string& name, const std::vector<uint8_t>& bytes) override { saved.push_back({ name, bytes.size() }); }
    void openFile(const std::string& patterns) override { opened = patterns; }
    Json last(const char* id) const
    {
        for (auto it = sent.rbegin(); it != sent.rend(); ++it)
            if (it->first == id) return Json::parse(it->second);
        return Json();
    }
};

static void send(practise::PractiseCore& core, Recorder& r, const std::string& id, const std::string& payload)
{
    const std::string wire = "enkerli {\"id\":\"" + id + "\",\"payload\":" + payload + "}";
    core.handleWire(wire.c_str(), wire.size(), r);
}

static std::string q(const std::string& s) { std::string o; Json::writeString(o, s); return o; }

static std::string slurp(const fs::path& p) { std::ifstream f(p, std::ios::binary); return std::string(std::istreambuf_iterator<char>(f), {}); }

int main()
{
    const fs::path here = fs::path(__FILE__).parent_path();
    const fs::path samples = here / "../../../docs/excerpts/samples/Takes";
    const fs::path tmp = fs::temp_directory_path() / ("practise-test-" + std::to_string(std::rand()) + std::to_string((long) ::getpid()));
    fs::remove_all(tmp);
    const fs::path root = tmp / "MTILT" / "Takes", outside = tmp / "elsewhere";
    fs::create_directories(root);
    fs::create_directories(outside);
    fs::copy(samples, root, fs::copy_options::recursive);
    { std::ofstream(outside / "secret.txt") << "not for the page"; }
    { std::ofstream(outside / "take.json") << "{}"; }   // a take folder, but not under a root
    // Something a take folder shouldn't hand over, and things to skip.
    const fs::path twirl = fs::weakly_canonical(root / "Twirl" / "2026-12-13 18-30-00 Two rings");
    const fs::path serpe = fs::weakly_canonical(root / "Serpe" / "2026-12-13 23-00-00 Take 1");
    { std::ofstream(twirl / ".DS_Store") << "x"; }
    fs::create_directories(root / "Twirl" / "not a take");
    std::error_code ec;
    fs::create_directory_symlink(outside, twirl / "escape", ec);              // a folder link out
    fs::create_symlink(outside / "secret.txt", twirl / "secret.txt", ec);      // a file link out
    fs::create_directory_symlink(root, root / "Twirl" / "loop", ec);           // a link back up

    enkerli::takes::setTakesRoots({ fs::weakly_canonical(root) });
    practise::PractiseCore core;
    Recorder r;

    // 1. Listing: the three sample takes (Twirl's, Serpe's and the group take in Groups/), with their lanes/ and
    // state/ files, nothing hidden.
    std::puts("listing the takes folders");
    send(core, r, "enkerliTakesList", "{}");
    const Json list = r.last("enkerliTakes");
    CHECK(list.get("folders").size() == 3, "three take folders, got %zu", list.get("folders").size());
    std::string tw, sp;
    for (const Json& f : list.get("folders").items())
    {
        std::string files;
        for (const Json& n : f.get("files").items()) files += n.asString() + "|";
        if (f.text("name") == "2026-12-13 18-30-00 Two rings") tw = files;
        if (f.text("name") == "2026-12-13 23-00-00 Take 1") sp = files;
    }
    CHECK(tw.find("take.json|") != std::string::npos && tw.find("lanes/cushion.json|") != std::string::npos && tw.find("cushion-wet.wav|") != std::string::npos,
          "Twirl's files with its add-on: %s", tw.c_str());
    CHECK(tw.find(".DS_Store") == std::string::npos, "hidden files left out");
    CHECK(sp.find("state/patterns.json|") != std::string::npos, "Serpe's state: %s", sp.c_str());

    // 2. Reading: the bytes come back whole.
    std::puts("reading a take's files");
    send(core, r, "enkerliTakeRead", "{\"path\":" + q(twirl.string()) + ",\"file\":\"take.json\"}");
    Json got = r.last("enkerliTakeFile");
    std::vector<uint8_t> bytes;
    CHECK(got.get("b64").isString() && enkerli::base64Decode(got.text("b64"), bytes)
          && std::string(bytes.begin(), bytes.end()) == slurp(twirl / "take.json"), "take.json read whole");
    send(core, r, "enkerliTakeRead", "{\"path\":" + q(twirl.string()) + ",\"file\":\"lanes/cushion.json\"}");
    CHECK(r.last("enkerliTakeFile").get("b64").isString(), "lanes/cushion.json read");
    send(core, r, "enkerliTakeRead", "{\"path\":" + q(twirl.string()) + ",\"file\":\"cushion-wet.wav\"}");
    bytes.clear();
    CHECK(enkerli::base64Decode(r.last("enkerliTakeFile").text("b64"), bytes) && bytes.size() == fs::file_size(twirl / "cushion-wet.wav"), "a WAV read whole");

    // 3. Everything a page might try that must fail, each with an error and no bytes.
    std::puts("reaching out of the takes folders");
    struct Try { std::string path, file, why; };
    const std::vector<Try> tries = {
        { twirl.string(), "../../../../elsewhere/secret.txt", "dot-dot in the name" },
        { twirl.string(), "escape/secret.txt", "a folder that isn't lanes/ or state/" },
        { twirl.string(), "lanes/../take.json", "dot-dot after lanes/" },
        { twirl.string(), "secret.txt", "a link out of the take folder" },
        { twirl.string(), ".DS_Store", "a hidden file" },
        { twirl.string(), "/etc/passwd", "an absolute name" },
        { twirl.string(), "lanes\\cushion.json", "a backslash" },
        { outside.string(), "take.json", "a take folder outside the roots" },
        { (twirl / "..").string(), "take.mid", "a folder above the take" },
        { (twirl / ".." / ".." / ".." / ".." / "elsewhere").string(), "secret.txt", "dot-dot in the path" },
        { "relative/path", "take.json", "a relative path" },
        { "", "take.json", "no path" },
        { (root / "Twirl" / "not a take").string(), "x", "a folder that isn't a take" },
    };
    for (const Try& t : tries)
    {
        send(core, r, "enkerliTakeRead", "{\"path\":" + q(t.path) + ",\"file\":" + q(t.file) + "}");
        const Json a = r.last("enkerliTakeFile");
        CHECK(a.get("error").isString() && ! a.get("b64").isString(), "refused: %s", t.why.c_str());
    }

    // 4. Writing: curation.json only, a real one only, put in place whole.
    std::puts("writing a rating and tags");
    const std::string cur = "{\"format\":\"mtilt-take-curation\",\"formatVersion\":1,\"rating\":4,\"tags\":[\"warm\"],\"updatedAt\":\"2026-12-14T03:00:00Z\"}";
    send(core, r, "enkerliTakeWrite", "{\"path\":" + q(twirl.string()) + ",\"file\":\"curation.json\",\"text\":" + q(cur) + "}");
    CHECK(r.last("enkerliTakeWritten").get("ok").asBool(), "curation.json written");
    CHECK(slurp(twirl / "curation.json") == cur, "as sent");
    CHECK(! fs::exists(twirl / ".curation.json.tmp"), "no temporary file left");
    const std::string cur2 = "{\"format\":\"mtilt-take-curation\",\"formatVersion\":1,\"rating\":5,\"tags\":[],\"updatedAt\":\"2026-12-14T03:01:00Z\"}";
    send(core, r, "enkerliTakeWrite", "{\"path\":" + q(twirl.string()) + ",\"file\":\"curation.json\",\"text\":" + q(cur2) + "}");
    CHECK(r.last("enkerliTakeWritten").get("ok").asBool() && slurp(twirl / "curation.json") == cur2, "and replaced by a newer one");
    const std::string takeBefore = slurp(twirl / "take.json");
    const std::vector<Try> writes = {
        { twirl.string(), "take.json", "take.json is the piece's" },
        { twirl.string(), "lanes/cushion.json", "an add-on is the other piece's" },
        { twirl.string(), "../curation.json", "dot-dot" },
        { outside.string(), "curation.json", "outside the roots" },
    };
    for (const Try& t : writes)
    {
        send(core, r, "enkerliTakeWrite", "{\"path\":" + q(t.path) + ",\"file\":" + q(t.file) + ",\"text\":" + q(cur) + "}");
        const Json a = r.last("enkerliTakeWritten");
        CHECK(! a.get("ok").asBool() && a.get("error").isString(), "write refused: %s", t.why.c_str());
    }
    CHECK(slurp(twirl / "take.json") == takeBefore, "take.json untouched");
    CHECK(! fs::exists(outside / "curation.json"), "nothing written outside");
    send(core, r, "enkerliTakeWrite", "{\"path\":" + q(serpe.string()) + ",\"file\":\"curation.json\",\"text\":\"{\\\"format\\\":\\\"something-else\\\"}\"}");
    CHECK(! r.last("enkerliTakeWritten").get("ok").asBool() && ! fs::exists(serpe / "curation.json"), "only a take's rating and tags");
    send(core, r, "enkerliTakeWrite", "{\"path\":" + q(serpe.string()) + ",\"file\":\"curation.json\",\"text\":\"not json\"}");
    CHECK(! r.last("enkerliTakeWritten").get("ok").asBool(), "not JSON: refused");

    // 4b. Adding a sound the musicker brings (a DAW's render): a new file and a lane in lanes/musicker.json.
    std::puts("adding a render to a take");
    const std::string wav = enkerli::base64Encode((const uint8_t*) "RIFF....WAVEfmt ", 16);
    send(core, r, "enkerliTakeAddSound", "{\"path\":" + q(serpe.string()) + ",\"name\":\"/Users/x/Bounce: final.wav\",\"b64\":" + q(wav) + ",\"laneName\":\"Logic bounce\"}");
    Json added = r.last("enkerliTakeSoundAdded");
    CHECK(added.get("ok").asBool() && added.text("file") == "Bounce_ final.wav", "added under a plain name, got %s", added.text("file").c_str());
    CHECK(slurp(serpe / "Bounce_ final.wav") == "RIFF....WAVEfmt ", "the bytes as sent");
    Json lanesDoc = Json::parse(slurp(serpe / "lanes" / "musicker.json"));
    CHECK(lanesDoc.text("format") == "mtilt-take-lanes" && lanesDoc.get("lanes").size() == 1
          && lanesDoc.get("lanes")[0].text("role") == "render" && lanesDoc.get("lanes")[0].text("name") == "Logic bounce", "and a lane for it");
    send(core, r, "enkerliTakeAddSound", "{\"path\":" + q(serpe.string()) + ",\"name\":\"Bounce: final.wav\",\"b64\":" + q(wav) + "}");
    added = r.last("enkerliTakeSoundAdded");
    CHECK(added.text("file") == "Bounce_ final-2.wav" && Json::parse(slurp(serpe / "lanes" / "musicker.json")).get("lanes").size() == 2,
          "a second one beside it, never over it");
    send(core, r, "enkerliTakesList", "{}");
    CHECK(r.last("enkerliTakes").dump().find("lanes/musicker.json") != std::string::npos, "the listing shows the new lanes file");
    const std::vector<std::pair<std::string, std::string>> badAdds = {
        { "take.json", "a name that isn't a sound" },
        { "evil.sh", "a script" },
        { ".wav", "a name that is only an extension" },
    };
    for (const auto& b : badAdds)
    {
        send(core, r, "enkerliTakeAddSound", "{\"path\":" + q(serpe.string()) + ",\"name\":" + q(b.first) + ",\"b64\":" + q(wav) + "}");
        CHECK(! r.last("enkerliTakeSoundAdded").get("ok").asBool(), "refused: %s", b.second.c_str());
    }
    send(core, r, "enkerliTakeAddSound", "{\"path\":" + q(outside.string()) + ",\"name\":\"x.wav\",\"b64\":" + q(wav) + "}");
    CHECK(! r.last("enkerliTakeSoundAdded").get("ok").asBool() && ! fs::exists(outside / "x.wav"), "refused: outside the takes folders");
    send(core, r, "enkerliTakeAddSound", "{\"path\":" + q(serpe.string()) + ",\"name\":\"empty.wav\",\"b64\":\"\"}");
    CHECK(! r.last("enkerliTakeSoundAdded").get("ok").asBool() && ! fs::exists(serpe / "empty.wav"), "refused: an empty file");
    { std::ofstream(twirl / "lanes" / "musicker.json") << "{ broken"; }
    send(core, r, "enkerliTakeAddSound", "{\"path\":" + q(twirl.string()) + ",\"name\":\"r.wav\",\"b64\":" + q(wav) + "}");
    CHECK(! r.last("enkerliTakeSoundAdded").get("ok").asBool() && ! fs::exists(twirl / "r.wav"), "a broken lanes file is left alone, and no sound without its lane");
    fs::remove(twirl / "lanes" / "musicker.json");

    // 5. The session: what the page keeps (its settings, its taught feel, its vocabulary), as strings under
    // plain keys, comes back with the project; anything else, or too much, is refused, not cut.
    std::puts("the session and the dialogs");
    send(core, r, "practiseRemember", "{\"key\":\"tp-practice\",\"value\":" + q("{\"bpm\":96,\"mode\":\"exchange\"}") + "}");
    send(core, r, "practiseRemember", "{\"key\":\"tp-practice-feel\",\"value\":" + q("{\"format\":\"motifs-exchange-1\"}") + "}");
    send(core, r, "practiseRemember", "{\"key\":\"../evil\",\"value\":\"x\"}");
    send(core, r, "practiseRemember", "{\"key\":\"tp-number\",\"value\":42}");
    send(core, r, "practiseRemember", "{\"key\":\"tp-big\",\"value\":" + q(std::string(practise::PractiseCore::kMaxValue + 1, 'x')) + "}");
    practise::PractiseCore other;
    other.restoreSession(core.sessionState().c_str());
    Recorder r2;
    send(other, r2, "practiseHello", "null");
    const Json store = r2.last("practiseSession").get("store");
    CHECK(store.text("tp-practice") == "{\"bpm\":96,\"mode\":\"exchange\"}", "the settings come back with the project");
    CHECK(store.text("tp-practice-feel").find("motifs-exchange-1") != std::string::npos, "and the taught feel");
    CHECK(store.size() == 2, "nothing else: a strange key, a number and an oversized value are refused (%zu kept)", store.size());
    send(other, r2, "practiseRemember", "{\"key\":\"tp-practice-feel\",\"value\":\"\"}");
    send(other, r2, "practiseHello", "null");
    CHECK(r2.last("practiseSession").get("store").size() == 1, "an empty value forgets the key");
    for (int i = 0; i < 40; ++i)
        send(other, r2, "practiseRemember", "{\"key\":\"k" + std::to_string(i) + "\",\"value\":\"v\"}");
    send(other, r2, "practiseHello", "null");
    CHECK(r2.last("practiseSession").get("store").size() == practise::PractiseCore::kMaxKeys, "no more than %zu keys", practise::PractiseCore::kMaxKeys);
    other.restoreSession("not json");
    CHECK(other.storeJson() == "{}", "a broken session opens on nothing");
    other.restoreSession("{\"v\":1,\"store\":{\"tp-practice\":\"{}\",\"bad key\":\"x\",\"n\":3}}");
    CHECK(Json::parse(other.storeJson()).size() == 1, "a session from elsewhere keeps only what the page could have written");
    send(core, r, "enkerliSaveFile", "{\"name\":\"../../evil/My feel.json\",\"b64\":\"UEsFBgAAAAAAAAAAAAAAAAAAAAAAAA==\"}");
    CHECK(r.saved.size() == 1 && r.saved[0].first.find('/') == std::string::npos && r.saved[0].first[0] != '.' && r.saved[0].second == 22,
          "a save names a file, no folder: %s", r.saved.empty() ? "" : r.saved[0].first.c_str());
    send(core, r, "enkerliOpenFile", "{\"patterns\":\"*.mid;*.midi\"}");
    CHECK(r.opened == "*.mid;*.midi", "the open dialog asked for MIDI files");
    CHECK(! core.handleWire("hello", 5, r), "anything else is not for the core");

    // 6. The default roots: none of these folders exist in a fresh HOME, so nothing is listed.
    enkerli::takes::setTakesRoots({});
    setenv("HOME", (tmp / "home").c_str(), 1);
    unsetenv("ENKERLI_TAKES_DIR");
    CHECK(enkerli::takes::takesRoots().empty(), "no takes folders yet: none listed");
    fs::create_directories(tmp / "home" / "Music" / "MTILT" / "Takes");
    fs::create_directories(tmp / "home" / "Music" / "Vane" / "Takes");
    CHECK(enkerli::takes::takesRoots().size() == 2, "the suite's and Vane's, got %zu", enkerli::takes::takesRoots().size());
    setenv("ENKERLI_TAKES_DIR", root.c_str(), 1);
    const auto rs = enkerli::takes::takesRoots();
    CHECK(rs.size() == 2 && rs[0] == fs::weakly_canonical(root), "ENKERLI_TAKES_DIR first");
    unsetenv("ENKERLI_TAKES_DIR");

    // 7. Frankensax keeps its takes in Music/Frankensax/Takes, and a renamed Vane build somewhere of its own:
    // the first is always looked in, the second because a take item in the library points there.
    fs::create_directories(tmp / "home" / "Music" / "Frankensax" / "Takes");
    CHECK(enkerli::takes::takesRoots().size() == 3, "the suite's, Vane's and Frankensax's, got %zu", enkerli::takes::takesRoots().size());
    const fs::path nightly = tmp / "home" / "Music" / "Vane Nightly" / "Takes" / "2026-12-20 10-00-00 Flute";
    fs::create_directories(nightly);
    { std::ofstream(nightly / "take.mid") << "MThd"; }
    const fs::path libDir = tmp / "library";
    fs::create_directories(libDir / "items");
    setenv("ENKERLI_LIBRARY_DIR", libDir.c_str(), 1);
    { std::ofstream(libDir / "items" / "vane-take-2026-12-20-10-00-00-abcd1234.json")
        << R"({"envelope":"enkerli-library-item","kind":"clip","format":"vane-take","payload":{"folder":"~/Music/Vane Nightly/Takes/2026-12-20 10-00-00 Flute","take":{}}})"; }
    { std::ofstream(libDir / "items" / "elsewhere.json")   // points at a folder that isn't a take under a Takes folder
        << R"({"envelope":"enkerli-library-item","kind":"clip","format":"vane-take","payload":{"folder":")" << tmp.string() << R"("}})"; }
    const auto withItems = enkerli::takes::takesRoots();
    CHECK(withItems.size() == 4 && withItems.back() == fs::weakly_canonical(nightly.parent_path()),
          "a Takes folder a take item points at is read too, and nothing else: %zu roots", withItems.size());
    const auto found = enkerli::takes::findTakeFolders(withItems);
    CHECK(std::any_of(found.begin(), found.end(), [](const auto& f) { return f.name == "2026-12-20 10-00-00 Flute"; }), "the renamed build's take is listed");
    unsetenv("ENKERLI_LIBRARY_DIR");

    // 8. A take whose files are named after its folder (Vane since 2026-12-20): found, and its files listed.
    const fs::path named = tmp / "home" / "Music" / "Vane" / "Takes" / "2026-12-20 11-00-00 Alto";
    fs::create_directories(named);
    { std::ofstream(named / "2026-12-20 11-00-00 Alto.json") << "{}"; std::ofstream(named / "2026-12-20 11-00-00 Alto.mid") << "MThd"; }
    CHECK(enkerli::takes::isTakeFolder(named), "a folder with <its name>.json is a take folder");
    CHECK(enkerli::suitelib::takeMidi(named).filename() == "2026-12-20 11-00-00 Alto.mid", "its MIDI is <its name>.mid");
    const auto vaneFound = enkerli::takes::findTakeFolders({ tmp / "home" / "Music" / "Vane" / "Takes" });
    CHECK(std::any_of(vaneFound.begin(), vaneFound.end(), [](const auto& f) { return f.name == "2026-12-20 11-00-00 Alto" && f.files.size() == 2; }),
          "it is listed with both files");

    // 9. Bringing a take in (a zip's, a loose file's): its files into Takes/<piece>/<folder>, its item into the
    // library with the folder made the new one's; never twice, never over anything, never a strange name.
    {
        const fs::path takesHere = tmp / "import-takes", libHere = tmp / "import-library";
        setenv("ENKERLI_TAKES_DIR", takesHere.c_str(), 1);
        setenv("ENKERLI_LIBRARY_DIR", libHere.c_str(), 1);
        const std::string stem = "2026-12-20 12-00-00 Loose";
        const std::string item = R"({"envelope":"enkerli-library-item","id":"import-abc123","kind":"clip","format":"mtilt-take","payload":{"folder":"x","take":{}}})";
        std::vector<enkerli::takes::ImportFile> files { { stem + ".mid", { 'M', 'T', 'h', 'd' } }, { stem + ".json", { '{', '}' } } };
        std::string itemFile, error;
        const fs::path in = enkerli::takes::importTake("Imported", stem, files, item, itemFile, error);
        CHECK(! in.empty() && in == takesHere / "Imported" / stem, "brought in: %s", error.c_str());
        CHECK(fs::exists(in / (stem + ".mid")) && itemFile == "take-import-import-abc123.json", "its files and its item (%s)", itemFile.c_str());
        std::ifstream itemIn(libHere / "items" / itemFile);
        const std::string written((std::istreambuf_iterator<char>(itemIn)), std::istreambuf_iterator<char>());
        CHECK(written.find(stem) != std::string::npos && written.find("\"folder\":\"x\"") == std::string::npos, "the item names the new folder");
        error.clear();
        CHECK(enkerli::takes::importTake("Imported", stem, files, item, itemFile, error).empty() && error == "already in the library", "not twice: %s", error.c_str());
        error.clear();
        const std::string other = R"({"envelope":"enkerli-library-item","id":"other","kind":"clip","format":"mtilt-take"})";
        CHECK(enkerli::takes::importTake("Imported", stem, files, other, itemFile, error) == takesHere / "Imported" / (stem + " 2"), "a folder that exists gets \" 2\" (%s)", error.c_str());
        error.clear();
        std::vector<enkerli::takes::ImportFile> evil { { "../evil.mid", { 'M' } } };
        CHECK(enkerli::takes::importTake("Imported", "X", evil, other, itemFile, error).empty(), "a name out of the folder is refused");
        error.clear();
        CHECK(enkerli::takes::importTake("../up", "X", files, other, itemFile, error).empty(), "a piece that isn't a plain name is refused");
        error.clear();
        const std::string notTake = R"({"envelope":"enkerli-library-item","id":"p","kind":"pattern","format":"x"})";
        CHECK(enkerli::takes::importTake("Imported", "Y", files, notTake, itemFile, error).empty() && ! fs::exists(takesHere / "Imported" / "Y"), "only a take's item");
        unsetenv("ENKERLI_TAKES_DIR");
        unsetenv("ENKERLI_LIBRARY_DIR");
    }

    fs::remove_all(tmp);
    std::printf("%d checks, %d failures\n", gChecks, gFailures);
    return gFailures ? 1 : 0;
}
