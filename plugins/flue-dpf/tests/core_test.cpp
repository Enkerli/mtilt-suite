// Checks for core/FlueCore.hpp, the plugin without DPF: the page's config read as the JUCE build read it, the state
// the host keeps (the JUCE build's format), the page's messages and the tick, and the audio thread running while the
// page talks (run under TSan by `make -C tests core-tsan`).
//
// Built and run by `make -C tests` (plain, ASan/UBSan, TSan).
#include "../core/FlueCore.hpp"

#include <cstdio>
#include <string>
#include <thread>
#include <vector>

static int gFailures = 0, gChecks = 0;
#define CHECK(cond, ...) do { ++gChecks; if (!(cond)) { ++gFailures; std::printf("  FAIL %s:%d: ", __FILE__, __LINE__); std::printf(__VA_ARGS__); std::printf("\n"); } } while (0)

using flueplug::FlueCore;
using enkerli::Json;

struct TestShell : flueplug::Shell
{
    std::vector<std::pair<std::string, std::string>> sent;
    std::vector<std::pair<std::string, std::vector<uint8_t>>> saved;
    void emit(const char* id, const std::string& payload) override { sent.emplace_back(id, payload); }
    void saveFile(const std::string& name, const std::vector<uint8_t>& bytes) override { saved.emplace_back(name, bytes); }
    const std::string* last(const char* id) const
    {
        for (auto it = sent.rbegin(); it != sent.rend(); ++it)
            if (it->first == id) return &it->second;
        return nullptr;
    }
};

// A DPF MidiEvent's shape, as the plugin hands it over.
struct Ev { uint32_t frame; uint32_t size; uint8_t data[4]; const uint8_t* dataExt; };

struct Collect : flueplug::MidiOut
{
    std::vector<std::vector<uint8_t>> msgs;
    std::vector<uint32_t> frames;
    void midi(uint32_t frame, const uint8_t* d, uint32_t size) override { msgs.emplace_back(d, d + size); frames.push_back(frame); }
};

static Json parse(const std::string& s) { bool ok = false; Json j = Json::parse(s, &ok); CHECK(ok, "valid JSON: %.80s", s.c_str()); return j; }

static void wire(FlueCore& core, TestShell& shell, const std::string& id, const std::string& payload)
{
    const std::string msg = "enkerli {\"id\":\"" + id + "\",\"payload\":" + payload + "}";
    CHECK(core.handleWire(msg.data(), msg.size(), shell), "%s handled", id.c_str());
}

static void config()
{
    std::puts("the page's config, read as the JUCE build read it");
    wind_cfg dio;
    wind_default(&dio);
    wind_preset_diosynth(&dio);
    const wind_cfg none = flueplug::toWind(Json());
    CHECK(none.source_channel == 5 && none.n_drop == 1 && none.drop_cc[0] == 11, "no config: the Diosynth");

    const wind_cfg c = flueplug::toWind(parse(R"({"sourceChannel":1,"source":"pressure","source14":true,"gateCc":1,
        "dropCcs":[1,11,7,8,9,10,12,13,14,15],"dequantize":false,"dropoutMs":12,"curve":1.5,"frameMs":100,
        "smoothOrder":2,"destinations":[{"kind":"cc7","channel":3,"cc":11,"min":0.1,"max":0.9},
        {"kind":"cc14","channel":20,"cc":40},{"kind":"pressure","channel":2},{"kind":"cc14"},{"kind":"cc7"}],
        "passThrough":false,"keyDelayMs":-5,"bendOn":true,"bendUpSemis":12,"flubMs":30})"));
    CHECK(c.source_channel == 1 && c.source == WIND_SRC_PRESSURE && c.source14 == 1, "source");
    CHECK(c.gate_cc == 1, "gate");
    CHECK(c.n_drop == WIND_MAX_DROP, "dropped CCs kept to the core's %u, got %u", WIND_MAX_DROP, (unsigned) c.n_drop);
    CHECK(c.dequantize == 0 && c.dropout_ms == 12.0f && c.curve == 1.5f && c.smooth_order == 2, "shape");
    CHECK(c.frame_ms == 50.0f, "frame kept to 50 ms at most");
    CHECK(c.n_dest == WIND_MAX_DEST, "destinations kept to %u", WIND_MAX_DEST);
    CHECK(c.dest[0].kind == WIND_CC7 && c.dest[0].channel == 3 && c.dest[0].cc == 11 && c.dest[0].min > 0.09f && c.dest[0].max < 0.91f, "a 7-bit destination");
    CHECK(c.dest[1].kind == WIND_CC14 && c.dest[1].channel == 16 && c.dest[1].cc == 31, "a 14-bit one, its channel and CC kept in range");
    CHECK(c.dest[2].kind == WIND_PRESSURE && c.dest[2].channel == 2, "channel pressure");
    CHECK(c.dest[3].kind == WIND_CC14 && c.dest[3].channel == 1 && c.dest[3].cc == 2, "a destination's defaults");
    CHECK(c.pass_through == 0 && c.key_delay_ms == 0.0f && c.bend_on == 1 && c.bend_up_semis == 12.0f, "the rest");

    const wind_cfg g = flueplug::toWind(parse(R"({"gateCc":null,"source":64,"sourceChannel":40})"));
    CHECK(g.gate_cc == WIND_NO_GATE && g.source == 64 && g.source_channel == 16, "no gate; a CC source; channel kept in range");
}

static void state()
{
    std::puts("the state the host keeps: the JUCE build's {\"flue\":1,\"config\":…}");
    FlueCore core;
    CHECK(core.state() == "{\"flue\":1,\"config\":null}", "nothing yet: config null, got %s", core.state().c_str());
    core.restore("{\"flue\":1,\"config\":{\"sourceChannel\":1,\"label\":\"x\",\"destinations\":[{\"kind\":\"cc7\",\"channel\":2,\"cc\":7}]}}");
    const Json s = parse(core.state());
    CHECK(s.number("flue", 0) == 1 && s.get("config").text("label") == "x", "restored, then saved as it was");
    core.restore("{\"flue\":1,\"config\":null}");
    core.restore("not json");
    core.restore("");
    CHECK(parse(core.state()).get("config").text("label") == "x", "a state without a config changes nothing");

    // The restored config reaches the engine at the next block.
    Collect out;
    core.process<Ev>(256, nullptr, 0, out);
    CHECK(core.engine().config().source_channel == 1 && core.engine().config().dest[0].cc == 7, "and the engine has it");
}

static void page()
{
    std::puts("the page: uiReady, setConfig, reset, panic, a capture saved, the tick");
    FlueCore core;
    TestShell shell;
    CHECK(! core.listening(), "not listening before the page is up");
    wire(core, shell, "uiReady", "{}");
    CHECK(core.listening() && shell.last("config") && *shell.last("config") == "null", "the page gets the config (none yet)");

    wire(core, shell, "setConfig", R"({"sourceChannel":5,"source":2,"dropCcs":[11],"destinations":[{"kind":"cc14","channel":1,"cc":2}],"keyDelayMs":20})");
    CHECK(parse(core.state()).get("config").number("keyDelayMs", 0) == 20, "setConfig is the saved state");

    // A block with a note and breath on channel 5: the page sees what came in and every frame.
    std::vector<Ev> in;
    in.push_back({ 10, 3, { 0x94, 60, 100, 0 }, nullptr });
    in.push_back({ 20, 3, { 0xB4, 2, 90, 0 }, nullptr });
    in.push_back({ 30, 3, { 0xB4, 11, 90, 0 }, nullptr });
    Collect out;
    core.process(4800, in.data(), (uint32_t) in.size(), out);
    core.tick(shell, 0.0);
    const std::string* t = shell.last("tick");
    CHECK(t != nullptr, "a tick");
    if (t)
    {
        const Json j = parse(*t);
        CHECK(j.get("ev").items().size() == 3, "what came in: 3 messages, got %zu", j.get("ev").items().size());
        CHECK(j.get("ev")[0][1].asNumber() == 0x94 && j.get("ev")[0][2].asNumber() == 60, "the note first");
        CHECK(j.get("fr").items().size() > 20, "every frame (3 ms over 100 ms), got %zu", j.get("fr").items().size());
        CHECK(j.get("s").get("value").isNumber() && j.get("s").get("gateOpen").isBool(), "the router's state");
        CHECK(j.get("now").asNumber() > 99.0, "the plugin's clock, got %g", j.get("now").asNumber());
    }
    bool cc11 = false, note = false;
    for (const auto& m : out.msgs) { if ((m[0] & 0xF0) == 0xB0 && m[1] == 11) cc11 = true; if (m[0] == 0x94) note = true; }
    CHECK(note && ! cc11, "the note passes, CC11 is dropped");
    for (size_t i = 1; i < out.frames.size(); ++i)
        CHECK(out.frames[i] >= out.frames[i - 1], "output in sample order");

    // Panic: every channel's notes and sound off, bend centred, at the next block's start.
    wire(core, shell, "panic", "{}");
    Collect p;
    core.process<Ev>(256, nullptr, 0, p);
    int offs = 0;
    for (const auto& m : p.msgs) if ((m[0] & 0xF0) == 0xB0 && m[1] == 123) ++offs;
    CHECK(offs == 16, "panic: all notes off on 16 channels, got %d", offs);
    wire(core, shell, "reset", "{}");
    wire(core, shell, "resetFlubs", "{}");
    core.process<Ev>(256, nullptr, 0, p);

    // A capture through the save dialog, its name made safe.
    wire(core, shell, "enkerliSaveFile", R"({"name":"a/b:c.csv","b64":"aGVsbG8="})");
    CHECK(shell.saved.size() == 1 && shell.saved[0].first == "a-b-c.csv" && std::string(shell.saved[0].second.begin(), shell.saved[0].second.end()) == "hello", "a capture saved");
    wire(core, shell, "log", R"({"level":"error","msg":"x"})");
    const std::string bad = "enkerli {\"id\":\"nothing\"}";
    CHECK(! core.handleWire(bad.data(), bad.size(), shell), "an unknown message is not handled");

    // The host restores a project while the page is open: the page gets the new config with the next tick.
    core.restore("{\"flue\":1,\"config\":{\"label\":\"restored\"}}");
    shell.sent.clear();
    core.tick(shell, 100.0);
    CHECK(shell.last("config") && shell.last("config")->find("restored") != std::string::npos, "a restored state reaches the open page");

    core.pageClosed();
    CHECK(! core.listening(), "page closed: no more readouts");
    shell.sent.clear();
    core.idle(shell);
    CHECK(shell.sent.empty(), "and no ticks");
}

static void threads()
{
    std::puts("the audio thread runs while the page sends configs and reads ticks");
    FlueCore core;
    TestShell shell;
    wire(core, shell, "uiReady", "{}");
    std::atomic<bool> stop { false };
    std::thread audio([&] {
        std::vector<Ev> in;
        for (uint32_t i = 0; i < 16; ++i) in.push_back({ i * 30, 3, { 0xB4, 2, (uint8_t) (i * 7), 0 }, nullptr });
        Collect out;
        for (int b = 0; b < 4000 && ! stop.load(); ++b) { out.msgs.clear(); out.frames.clear(); core.process(512, in.data(), (uint32_t) in.size(), out); }
    });
    for (int i = 0; i < 400; ++i)
    {
        wire(core, shell, "setConfig", "{\"sourceChannel\":5,\"curve\":" + std::to_string(1.0 + (i % 10) / 10.0) + "}");
        if (i % 50 == 0) wire(core, shell, "reset", "{}");
        core.tick(shell, i * 40.0);
        if (i % 100 == 0) { core.restore(core.state().c_str()); shell.sent.clear(); }
    }
    stop.store(true);
    audio.join();
    CHECK(parse(core.state()).get("config").isObject(), "the state is whole");
}

int main()
{
    config();
    state();
    page();
    threads();
    std::printf("%d checks, %d failures\n", gChecks, gFailures);
    return gFailures ? 1 : 0;
}
