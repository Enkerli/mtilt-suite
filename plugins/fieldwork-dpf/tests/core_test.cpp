// Fieldwork's core (core/FieldworkCore.hpp) without DPF: a study in, notes from the "host" and the "page",
// sound out; the settings and the session; and, under TSan, the page's thread and the audio thread at once.
// Build and run: make -C tests core core-asan core-tsan
#include "../core/FieldworkCore.hpp"

#include <cmath>
#include <cstdio>
#include <fstream>
#include <sstream>
#include <thread>

static int gFailures = 0, gChecks = 0;
#define CHECK(cond, ...) do { ++gChecks; if (!(cond)) { ++gFailures; std::printf("  FAIL %s:%d: ", __FILE__, __LINE__); std::printf(__VA_ARGS__); std::printf("\n"); } } while (0)

struct TestShell : fieldworkplug::Shell {
    std::vector<std::pair<std::string, std::string>> sent;
    void emit(const char* id, const std::string& json) override { sent.push_back({ id, json }); }
    void saveFile(const std::string&, const std::vector<uint8_t>&) override {}
    void openFile(const std::string&) override {}
    std::string last(const char* id) const { for (auto i = sent.rbegin(); i != sent.rend(); ++i) if (i->first == id) return i->second; return {}; }
};

static std::string readFile(const char* path) { std::ifstream f(path); std::stringstream s; s << f.rdbuf(); return s.str(); }

static float peakOf(fieldworkplug::FieldworkCore& core, int blocks, const std::vector<std::array<uint8_t, 3>>& atStart = {}) {
    float L[256], R[256], peak = 0;
    std::vector<fieldworkplug::HostMidi> in;
    for (const auto& m : atStart) in.push_back({ 0, m.data(), 3 });
    for (int b = 0; b < blocks; ++b) {
        core.render(L, R, 256, b == 0 ? in.data() : nullptr, b == 0 ? uint32_t(in.size()) : 0);
        for (int i = 0; i < 256; ++i) { peak = std::max(peak, std::fabs(L[i])); if (L[i] != R[i]) { ++gFailures; std::printf("  FAIL: L and R differ\n"); return 0; } }
    }
    return peak;
}

static bool send(fieldworkplug::FieldworkCore& core, TestShell& shell, const std::string& id, const std::string& payload) {
    const std::string wire = "enkerli {\"id\":\"" + id + "\",\"payload\":" + payload + "}";
    return core.handleWire(wire.data(), wire.size(), shell);
}

static std::string quoted(const std::string& s) { std::string o; enkerli::Json::writeString(o, s.c_str()); return o; }

int main(int argc, char** argv) {
    const std::string study = readFile(argc > 1 ? argv[1] : "../../../packages/fieldwork/examples/clair-air-choir.study.json");
    CHECK(! study.empty(), "the sample study is readable");

    std::puts("with no study: silence, and nothing goes wrong");
    {
        fieldworkplug::FieldworkCore core(48000);
        CHECK(peakOf(core, 20, { { 0x90, 60, 100 } }) == 0.f, "no study, no sound");
    }

    std::puts("a study from the page, played by the host's MIDI");
    {
        fieldworkplug::FieldworkCore core(48000);
        TestShell shell;
        CHECK(send(core, shell, "fieldworkStudy", "{\"text\":" + quoted(study) + "}"), "fieldworkStudy is handled");
        CHECK(shell.last("fieldworkLoaded").find("\"ok\":true") != std::string::npos, "it loads: %s", shell.last("fieldworkLoaded").c_str());
        CHECK(shell.last("fieldworkLoaded").find("\"shape\":true") != std::string::npos, "with its shape model");
        const float p = peakOf(core, 40, { { 0x90, 60, 100 } });
        CHECK(p > 0.01f && p < 2.f, "a note sounds (peak %g)", p);
        CHECK(send(core, shell, "fieldworkStudy", "{\"text\":\"{}\"}"), "a bad study is answered");
        CHECK(shell.last("fieldworkLoaded").find("\"ok\":false") != std::string::npos, "and refused");
    }

    std::puts("the page's notes, now and scheduled");
    {
        fieldworkplug::FieldworkCore core(48000);
        TestShell shell;
        core.loadStudy(study);
        send(core, shell, "fieldworkSchedule", "{\"events\":[{\"t\":0.1,\"bytes\":[144,62,90]},{\"t\":0.3,\"bytes\":[128,62,0]}]}");
        CHECK(peakOf(core, 15) == 0.f, "nothing before 0.1 s (15 blocks of 256 at 48 kHz is 0.08 s)");
        CHECK(peakOf(core, 20) > 0.01f, "the scheduled note sounds after 0.1 s");
        send(core, shell, "fieldworkStop", "null");
        peakOf(core, 1);
        CHECK(peakOf(core, 4) == 0.f, "stop silences it");
        send(core, shell, "fieldworkMidi", "{\"bytes\":[144,64,100]}");
        CHECK(peakOf(core, 20) > 0.01f, "a note from the page's keys sounds");
    }

    std::puts("settings and the session");
    {
        fieldworkplug::FieldworkCore core(44100);
        TestShell shell;
        core.loadStudy(study);
        send(core, shell, "fieldworkControl", "{\"name\":\"breath\",\"value\":0.5}");
        send(core, shell, "fieldworkControl", "{\"name\":\"brightness\",\"value\":9}");
        send(core, shell, "fieldworkLegato", "{\"on\":true}");
        const std::string s = core.settingsState();
        CHECK(s.find("\"breath\":0.5") != std::string::npos, "breath kept: %s", s.c_str());
        CHECK(s.find("\"brightness\":1") != std::string::npos, "brightness clamped to 1");
        CHECK(s.find("\"legato\":true") != std::string::npos, "legato kept");
        fieldworkplug::FieldworkCore again(44100);
        again.restoreSettings(s);
        again.loadStudy(core.studyText());
        CHECK(again.settingsState() == s, "settings come back");
        CHECK(again.studyText() == study, "the study comes back");
        TestShell shell2;
        send(again, shell2, "fieldworkHello", "null");
        CHECK(shell2.last("fieldworkSession").find("\"study\":\"{") != std::string::npos, "the page is told the study");
        again.setSampleRate(96000);
        CHECK(peakOf(again, 40, { { 0x90, 60, 100 } }) > 0.01f, "after a change of rate it still plays");
    }

    std::puts("the page's thread and the audio thread at once");
    {
        fieldworkplug::FieldworkCore core(48000);
        TestShell shell;
        core.loadStudy(study);
        std::thread page([&] {
            for (int i = 0; i < 300; ++i) {
                send(core, shell, "fieldworkMidi", i % 2 ? "{\"bytes\":[128,60,0]}" : "{\"bytes\":[144,60,100]}");
                send(core, shell, "fieldworkControl", "{\"name\":\"vibrato\",\"value\":0.3}");
                if (i % 50 == 0) send(core, shell, "fieldworkStudy", "{\"text\":" + quoted(study) + "}");
            }
        });
        peakOf(core, 600);
        page.join();
        CHECK(true, "no crash");
    }

    std::printf("%d checks, %d failures\n", gChecks, gFailures);
    return gFailures ? 1 : 0;
}
