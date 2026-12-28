// Menagerie's core (core/MenagerieCore.hpp) without DPF: presets in, notes from the "host" and the "page", sound
// out; settings without a new engine, a morph across engines, drift and its report, the session, and, under TSan,
// the page's thread and the audio thread at once.
// Build and run: make -C tests core core-asan core-tsan
#include "../core/MenagerieCore.hpp"

#include <array>
#include <cmath>
#include <cstdio>
#include <fstream>
#include <memory>
#include <sstream>
#include <thread>

static int gFailures = 0, gChecks = 0;
#define CHECK(cond, ...) do { ++gChecks; if (!(cond)) { ++gFailures; std::printf("  FAIL %s:%d: ", __FILE__, __LINE__); std::printf(__VA_ARGS__); std::printf("\n"); } } while (0)

using Core = menagerieplug::MenagerieCore;
using enkerli::Json;

struct TestShell : menagerieplug::Shell {
    std::vector<std::pair<std::string, std::string>> sent;
    void emit(const char* id, const std::string& json) override { sent.push_back({ id, json }); }
    void saveFile(const std::string&, const std::vector<uint8_t>&) override {}
    void openFile(const std::string&) override {}
    std::string last(const char* id) const { for (auto i = sent.rbegin(); i != sent.rend(); ++i) if (i->first == id) return i->second; return {}; }
};

static std::string readFile(const char* path) { std::ifstream f(path); std::stringstream s; s << f.rdbuf(); return s.str(); }

static float peakOf(Core& core, int blocks, const std::vector<std::array<uint8_t, 3>>& atStart = {}, uint32_t frames = 256) {
    std::vector<float> L(frames), R(frames);
    float peak = 0;
    std::vector<menagerieplug::HostMidi> in;
    for (const auto& m : atStart) in.push_back({ 0, m.data(), 3 });
    for (int b = 0; b < blocks; ++b) {
        core.render(L.data(), R.data(), frames, b == 0 ? in.data() : nullptr, b == 0 ? uint32_t(in.size()) : 0);
        for (uint32_t i = 0; i < frames; ++i) {
            if (! std::isfinite(L[i])) { ++gFailures; std::printf("  FAIL: not a number\n"); return 0; }
            peak = std::max(peak, std::fabs(L[i]));
            if (L[i] != R[i]) { ++gFailures; std::printf("  FAIL: L and R differ\n"); return 0; }
        }
    }
    return peak;
}

static bool send(Core& core, TestShell& shell, const std::string& id, const std::string& payload) {
    const std::string wire = "enkerli {\"id\":\"" + id + "\",\"payload\":" + payload + "}";
    return core.handleWire(wire.data(), wire.size(), shell);
}

static const char* firstPreset(const char* engine) {
    const auto& info = menagerie::kEngines[menagerie::engineIndex(engine)];
    return info.presetCount ? info.presets[0].name : "";
}

/** A preset of one of the engine's own, as the page sends it. */
static std::string presetOf(const char* engine, const char* name = nullptr, double level = 0) {
    if (! name) name = firstPreset(engine);
    const auto& info = menagerie::kEngines[menagerie::engineIndex(engine)];
    Json params = Json::object();
    for (int k = 0; k < info.presetCount; ++k)
        if (std::strcmp(info.presets[k].name, name) == 0)
            for (int i = 0; i < info.paramCount; ++i) params.set(info.params[i].id, Json::number(info.presets[k].values[i]));
    Json p = Json::object();
    p.set("format", Json::string("menagerie-preset"));
    p.set("name", Json::string(std::string(info.name) + ": " + name));
    p.set("engine", Json::string(engine));
    p.set("params", params);
    p.set("level", Json::number(level));
    return p.dump();
}

int main(int argc, char** argv) {
    const std::string study = readFile(argc > 1 ? argv[1] : "../../../packages/fieldwork/examples/clair-air-choir.study.json");
    CHECK(! study.empty(), "the sample study is readable");

    std::puts("before the page says anything: a first sound");
    {
        auto core = std::make_unique<Core>(48000);
        const float p = peakOf(*core, 40, { { 0x90, 60, 100 } });
        CHECK(p > 0.01f && p < 1.f, "FM's Bell sounds (peak %g)", p);
        CHECK(core->presetText().empty(), "and isn't kept as the session's");
    }

    std::puts("every engine, from the page");
    for (int e = 0; e < menagerie::kEngineCount; ++e) {
        const auto& info = menagerie::kEngines[e];
        auto core = std::make_unique<Core>(44100);
        TestShell shell;
        std::string preset = presetOf(info.id);
        if (info.needsStudy) {   // a study comes in beside the preset
            bool ok = false; Json p = Json::parse(preset, &ok);
            Json assets = Json::object();
            assets.set("study", Json::parse(study, &ok));
            p.set("assets", assets);
            preset = p.dump();
        }
        CHECK(send(*core, shell, "menageriePreset", "{\"preset\":" + preset + ",\"drift\":null}"), "%s: handled", info.id);
        CHECK(shell.last("menagerieLoaded").find("\"ok\":true") != std::string::npos, "%s loads: %s", info.id, shell.last("menagerieLoaded").c_str());
        const float p = peakOf(*core, 60, { { 0x90, 60, 100 } });
        CHECK(p > 0.003f && p < 1.f, "%s sounds (peak %g)", info.id, p);
    }

    std::puts("recordings for PCM, as the page sends them");
    {
        auto core = std::make_unique<Core>(48000);
        TestShell shell;
        std::vector<float> sine(22050);
        for (size_t i = 0; i < sine.size(); ++i) sine[i] = float(0.5 * std::sin(2 * M_PI * 261.63 * double(i) / 22050));
        std::vector<uint8_t> bytes(sine.size() * 4);
        std::memcpy(bytes.data(), sine.data(), bytes.size());   // little-endian here, as in every browser
        bool ok = false;
        Json p = Json::parse(presetOf("pcm"), &ok);
        Json zone = Json::object();
        zone.set("b64", Json::string(enkerli::base64Encode(bytes.data(), bytes.size())));
        zone.set("sampleRate", Json::number(22050)); zone.set("root", Json::number(60));
        Json samples = Json::array(); samples.push(zone);
        Json assets = Json::object(); assets.set("samples", samples);
        p.set("assets", assets);
        send(*core, shell, "menageriePreset", "{\"preset\":" + p.dump() + "}");
        CHECK(peakOf(*core, 40, { { 0x90, 60, 100 } }) > 0.01f, "the recording plays");
        CHECK(core->presetText().find("\"b64\"") != std::string::npos, "and is kept with the session");
    }

    std::puts("new settings on the same engine don't cut a held note");
    {
        auto core = std::make_unique<Core>(48000);
        TestShell shell;
        send(*core, shell, "menageriePreset", "{\"preset\":" + presetOf("subtractive") + "}");
        peakOf(*core, 4, { { 0x90, 60, 100 } });
        send(*core, shell, "menagerieParams", "{\"params\":{\"cutoff\":300}}");
        CHECK(peakOf(*core, 10) > 0.01f, "the note goes on");
        CHECK(core->presetText().find("\"cutoff\":300") != std::string::npos, "and the session keeps the setting");
        send(*core, shell, "menageriePreset", "{\"preset\":" + presetOf("fm", "Bell") + "}");
        peakOf(*core, 1);
        CHECK(peakOf(*core, 4) < 0.01f, "a new engine starts silent (the old note let go)");
    }

    std::puts("the page's notes, now and scheduled");
    {
        auto core = std::make_unique<Core>(48000);
        TestShell shell;
        send(*core, shell, "menageriePreset", "{\"preset\":" + presetOf("fm", "Bell") + "}");
        send(*core, shell, "menagerieSchedule", "{\"events\":[{\"t\":0.1,\"bytes\":[144,62,90]},{\"t\":0.3,\"bytes\":[128,62,0]}]}");
        CHECK(peakOf(*core, 15) == 0.f, "nothing before 0.1 s");
        CHECK(peakOf(*core, 20) > 0.01f, "the scheduled note sounds after 0.1 s");
        send(*core, shell, "menagerieStop", "null");
        peakOf(*core, 800);
        CHECK(peakOf(*core, 4) < 1e-3f, "stop lets it go");
        send(*core, shell, "menagerieMidi", "{\"bytes\":[144,64,100]}");
        CHECK(peakOf(*core, 20) > 0.01f, "a note from the page's keys sounds");
        CHECK(peakOf(*core, 4, {}, 6000) > 0.001f, "and a long host block plays it too");
    }

    std::puts("a morph across engines, moved by the page, the mod wheel and the host");
    {
        auto core = std::make_unique<Core>(48000);
        TestShell shell;
        const std::string a = presetOf("fm", "Bell"), b = presetOf("subtractive");
        const std::string plan = "{\"kind\":\"bridge\",\"a\":" + a + ",\"bridge\":" + b + ",\"b\":" + b + "}";   // a stand-in bridge
        send(*core, shell, "menagerieMorph", "{\"plan\":" + plan + ",\"t\":0}");
        CHECK(shell.last("menagerieLoaded").find("\"ok\":true") != std::string::npos, "the morph loads: %s", shell.last("menagerieLoaded").c_str());
        CHECK(peakOf(*core, 20, { { 0x90, 60, 100 } }) > 0.01f, "at A it sounds");
        send(*core, shell, "menagerieT", "{\"t\":1}");
        CHECK(peakOf(*core, 20) > 0.001f, "at B it still sounds");
        const uint8_t wheel[3] = { 0xb0, 1, 64 };
        const menagerieplug::HostMidi m { 0, wheel, 3 };
        float L[64], R[64];
        core->render(L, R, 64, &m, 1);
        core->idle(shell);
        CHECK(shell.last("menagerieT").find("\"t\":0.50") != std::string::npos, "the mod wheel moves it, and the page hears: %s", shell.last("menagerieT").c_str());
        core->setMorphFromHost(0);   // the host's first word
        CHECK(std::fabs(core->morphPlace() - 64 / 127.0) < 1e-9, "the host's first word doesn't move it");
        core->setMorphFromHost(0.9);
        CHECK(std::fabs(core->morphPlace() - 0.9) < 1e-9, "the host's parameter moves it");
        CHECK(core->sessionText().find("\"plan\"") != std::string::npos, "the session keeps the plan");
        send(*core, shell, "menagerieMorph", "{\"plan\":{\"kind\":\"glide\",\"a\":" + a + ",\"b\":" + b + "}}");
        CHECK(shell.last("menagerieLoaded").find("\"ok\":false") != std::string::npos, "a glide across engines is refused");
    }

    std::puts("drift wanders, and says where it went");
    {
        auto core = std::make_unique<Core>(48000);
        TestShell shell;
        send(*core, shell, "menageriePreset", "{\"preset\":" + presetOf("fm", "Bell") + ",\"drift\":{\"width\":0.3,\"rate\":2}}");
        peakOf(*core, 200, { { 0x90, 60, 100 } });
        send(*core, shell, "menagerieReport", "null");
        peakOf(*core, 1);
        core->idle(shell);
        const std::string w = shell.last("menagerieWandered");
        CHECK(w.find("\"engine\":\"fm\"") != std::string::npos, "the report names the engine: %s", w.c_str());
        bool ok = false;
        const Json wj = Json::parse(w, &ok), home = Json::parse(presetOf("fm", "Bell"), &ok);
        int moved = 0;
        for (const auto& kv : home.get("params").members()) if (std::fabs(wj.get("params").number(kv.first.c_str(), 0) - kv.second.asNumber()) > 1e-9) ++moved;
        CHECK(moved > 3, "and its settings have wandered (%d moved)", moved);
        const Json session = Json::parse(core->sessionText(), &ok);
        CHECK(std::fabs(session.get("drift").number("width", 0) - 0.3) < 1e-9, "the session keeps the drift: %s", core->sessionText().c_str());
    }

    std::puts("the host's parameters: Morph, Macro 1-4, Drift, Level, in that order");
    {
        using namespace menagerieplug;
        CHECK(kParamMorph == 0 && kParamMacro1 == 1 && kParamMacro4 == 4 && kParamDrift == 5 && kParamLevel == 6 && kParamCount == 7,
              "the order never changes");
        auto core = std::make_unique<Core>(48000);
        TestShell shell;
        send(*core, shell, "menageriePreset", "{\"preset\":" + presetOf("subtractive") + "}");
        const int cutoff = macroParam(menagerie::engineIndex("subtractive"), 0);
        CHECK(cutoff >= 0 && ! std::strcmp(menagerie::kEngines[menagerie::engineIndex("subtractive")].params[cutoff].id, "cutoff"), "Macro 1 is Subtractive's cutoff");
        CHECK(macroParam(menagerie::engineIndex("clair"), 3) >= 0 && macroParam(menagerie::engineIndex("study"), 0) >= 0, "Clair and studies have macros too");
        for (int e = 0; e < menagerie::kEngineCount; ++e) CHECK(macroParam(e, 0) >= 0, "%s: Macro 1 moves something", menagerie::kEngines[e].id);
        const double before = core->hostValue(kParamMacro1);
        CHECK(before > 0 && before < 1, "the host reads where Macro 1 stands on the sound (%g)", before);
        peakOf(*core, 2, { { 0x90, 60, 100 } });
        core->setMacroFromHost(0, 0.5);   // the host's first word
        CHECK(std::fabs(core->hostValue(kParamMacro1) - before) < 1e-9, "the host's first word doesn't move it");
        core->setMacroFromHost(0, 0.1);
        CHECK(std::fabs(core->hostValue(kParamMacro1) - 0.1) < 1e-9, "a move does");
        CHECK(peakOf(*core, 8) > 0.001f, "the note goes on");
        core->idle(shell);
        CHECK(shell.last("menagerieMacroMoved").find("\"index\":0") != std::string::npos, "the page hears it: %s", shell.last("menagerieMacroMoved").c_str());
        {
            bool ok = false;
            const Json kept = Json::parse(core->presetText(), &ok);
            const auto& q = menagerie::kEngines[menagerie::engineIndex("subtractive")].params[cutoff];
            CHECK(std::fabs(kept.get("params").number("cutoff", -1) - menagerie::fromUnit(q, 0.1)) < 1e-6, "and the session keeps it: %s", core->presetText().c_str());
        }
        send(*core, shell, "menagerieParams", "{\"params\":{\"cutoff\":20000}}");
        CHECK(core->hostValue(kParamMacro1) > 0.9, "the page's knob moves what the host reads (%g)", core->hostValue(kParamMacro1));

        CHECK(core->hostValue(kParamDrift) == 0, "still at first");
        core->setDriftFromHost(0);   // the default, first
        core->setDriftFromHost(0.5);
        peakOf(*core, 4, { { 0x90, 64, 100 } });
        core->idle(shell);
        {
            bool ok = false;
            const Json moved = Json::parse(shell.last("menagerieDriftMoved"), &ok), session = Json::parse(core->sessionText(), &ok);
            CHECK(std::fabs(moved.get("drift").number("width", 0) - 0.15) < 1e-9, "Drift sets how far it wanders: %s", shell.last("menagerieDriftMoved").c_str());
            CHECK(std::fabs(session.get("drift").number("width", 0) - 0.15) < 1e-9, "the session keeps it: %s", core->sessionText().c_str());
        }
        send(*core, shell, "menagerieDrift", "{\"drift\":null}");
        CHECK(core->hostValue(kParamDrift) == 0, "the page stopping it is what the host reads");

        const float loud = peakOf(*core, 20, { { 0x90, 60, 100 } });
        core->setLevelFromHost(0);   // the default, first
        core->setLevelFromHost(-60);
        CHECK(peakOf(*core, 20, { { 0x90, 62, 100 } }) == 0.f && loud > 0.01f, "Level at -60 dB is silence");
        core->idle(shell);
        CHECK(shell.last("menagerieLevelMoved").find("-60") != std::string::npos, "the page hears the level");
        send(*core, shell, "menagerieLevel", "{\"db\":-6}");
        CHECK(std::fabs(core->hostValue(kParamLevel) + 6) < 1e-9 && core->sessionText().find("\"level\":-6") != std::string::npos, "the page's level is the host's and the session's");
        auto again = std::make_unique<Core>(48000);
        again->restoreSession(core->sessionText());
        CHECK(std::fabs(again->level() + 6) < 1e-9, "and comes back with it");
    }

    std::puts("the session comes back");
    {
        auto core = std::make_unique<Core>(44100);
        TestShell shell;
        send(*core, shell, "menageriePreset", "{\"preset\":" + presetOf("karplus") + ",\"drift\":{\"width\":0.1,\"rate\":0.5}}");
        auto again = std::make_unique<Core>(44100);
        CHECK(again->loadPreset(core->presetText()).find("\"ok\":true") != std::string::npos, "the preset loads again");
        again->restoreSession(core->sessionText());
        CHECK(again->presetText() == core->presetText(), "the preset comes back");
        CHECK(again->sessionText() == core->sessionText(), "the session comes back: %s", again->sessionText().c_str());
        TestShell shell2;
        send(*again, shell2, "menagerieHello", "null");
        CHECK(shell2.last("menagerieSession").find("karplus") != std::string::npos, "the page is told the preset");
        again->setSampleRate(96000);
        CHECK(peakOf(*again, 40, { { 0x90, 60, 100 } }) > 0.01f, "after a change of rate it still plays");
        CHECK(again->loadPreset("{\"engine\":\"nope\"}").find("\"ok\":false") != std::string::npos, "an unknown engine is refused");
    }

    std::puts("each preset comes with how it plays, and the page can change it");
    {
        auto core = std::make_unique<Core>(48000);
        TestShell shell;
        send(*core, shell, "menageriePreset", "{\"preset\":" + presetOf("waveguide", "Clarinet") + "}");
        const std::string loaded = shell.last("menagerieLoaded");
        CHECK(loaded.find("\"mode\":\"legato\"") != std::string::npos && loaded.find("\"breathLevel\":1") != std::string::npos, "the clarinet plays legato, on breath: %s", loaded.c_str());
        send(*core, shell, "menageriePlay", "{\"play\":{\"mode\":\"poly\",\"voices\":3,\"glide\":0.1}}");
        CHECK(core->sessionText().find("\"voices\":3") != std::string::npos, "the session keeps the page's play settings: %s", core->sessionText().c_str());
        send(*core, shell, "menageriePreset", "{\"preset\":" + presetOf("fm", "Bell") + "}");
        CHECK(shell.last("menagerieLoaded").find("\"voices\":16") != std::string::npos, "a bell comes with sixteen voices");
    }

    std::puts("MPE notes on their own channels, breath and the pedal");
    {
        auto core = std::make_unique<Core>(48000);
        TestShell shell;
        send(*core, shell, "menageriePreset", "{\"preset\":" + presetOf("subtractive", "Soft brass") + "}");
        CHECK(peakOf(*core, 30, { { 0x91, 60, 100 }, { 0x92, 64, 100 }, { 0xe1, 0, 0x50 }, { 0xd2, 90, 0 } }) > 0.01f, "two notes on member channels sound");
        peakOf(*core, 10, { { 0xb0, 2, 0 } });
        CHECK(peakOf(*core, 20) < 1e-3f, "breath at nothing takes this breath-led patch down");
        CHECK(peakOf(*core, 20, { { 0xb0, 2, 120 } }) > 0.01f, "and blowing brings it back");
        peakOf(*core, 4, { { 0xb0, 64, 127 }, { 0x81, 60, 0 }, { 0x82, 64, 0 } });
        CHECK(peakOf(*core, 20) > 0.01f, "the pedal holds them");
        peakOf(*core, 400, { { 0xb0, 64, 0 } });
        CHECK(peakOf(*core, 4) < 1e-3f, "and lets them go");
        send(*core, shell, "menagerieRig", "{\"rig\":{\"mpe\":false,\"bend\":12,\"breath\":\"off\"}}");
        CHECK(core->sessionText().find("\"breath\":\"off\"") != std::string::npos, "the session keeps the controller's settings");
    }

    std::puts("a tuning from the page, kept with the session");
    {
        auto core = std::make_unique<Core>(48000);
        TestShell shell;
        send(*core, shell, "menageriePreset", "{\"preset\":" + presetOf("subtractive") + "}");
        std::string pitches = "[";
        for (int k = 0; k < 128; ++k) pitches += (k ? "," : "") + (k == 61 ? std::string("null") : std::to_string(k + 0.5));
        pitches += "]";
        send(*core, shell, "menagerieTuning", "{\"name\":\"Quarter up\",\"pitches\":" + pitches + "}");
        CHECK(shell.last("menagerieTuningState").find("Quarter up") != std::string::npos, "the page hears which tuning plays: %s", shell.last("menagerieTuningState").c_str());
        CHECK(peakOf(*core, 20, { { 0x90, 61, 100 } }) < 1e-4f, "a key the tuning leaves out stays silent");
        CHECK(peakOf(*core, 20, { { 0x90, 60, 100 } }) > 0.01f, "the others play");
        auto again = std::make_unique<Core>(48000);
        again->restoreSession(core->sessionText());
        CHECK(again->sessionText() == core->sessionText(), "the tuning comes back with the session");
        const uint8_t sysex[8] = { 0xf0, 0x7e, 0x7f, 0x08, 0x02, 0x00, 0x00, 0xf7 };
        const menagerieplug::HostMidi m { 0, sysex, 8 };
        float L[64], R[64];
        core->render(L, R, 64, &m, 1);
        CHECK(std::isfinite(L[0]), "a tuning message from the host is taken without harm");
    }

    std::puts("the page's thread and the audio thread at once");
    {
        auto core = std::make_unique<Core>(48000);
        TestShell shell;
        const std::string presets[3] = { presetOf("fm", "Bell"), presetOf("modal"), presetOf("clair") };
        std::thread page([&] {
            for (int i = 0; i < 300; ++i) {
                send(*core, shell, "menagerieMidi", i % 2 ? "{\"bytes\":[128,60,0]}" : "{\"bytes\":[144,60,100]}");
                send(*core, shell, "menagerieParams", "{\"params\":{\"r2\":3}}");
                if (i % 40 == 0) send(*core, shell, "menageriePreset", "{\"preset\":" + presets[(i / 40) % 3] + ",\"drift\":{\"width\":0.1,\"rate\":1}}");
                if (i % 7 == 0) send(*core, shell, "menagerieReport", "null");
                core->idle(shell);
            }
        });
        peakOf(*core, 600);
        page.join();
        CHECK(true, "no crash");
    }

    std::printf("%d checks, %d failures\n", gChecks, gFailures);
    return gFailures ? 1 : 0;
}
