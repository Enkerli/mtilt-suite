// Trace's core (core/TraceCore.hpp) without DPF: the track passes through, a recording is made when the page
// asks and comes back to it in pieces, the curve is kept, the input level is measured, and, under TSan, the
// page's thread and the audio thread at once. Build and run: make -C tests core core-asan core-tsan
#include "../core/TraceCore.hpp"

#include <atomic>
#include <cmath>
#include <cstdio>
#include <thread>
#include <filesystem>
#include <unistd.h>

static int gFailures = 0, gChecks = 0;
#define CHECK(cond, ...) do { ++gChecks; if (!(cond)) { ++gFailures; std::printf("  FAIL %s:%d: ", __FILE__, __LINE__); std::printf(__VA_ARGS__); std::printf("\n"); } } while (0)

struct TestShell : traceplug::Shell {
    std::vector<std::pair<std::string, std::string>> sent;
    std::vector<std::string> saved;
    void emit(const char* id, const std::string& json) override { sent.push_back({ id, json }); }
    void saveFile(const std::string& name, const std::vector<uint8_t>&) override { saved.push_back(name); }
    void openFile(const std::string&) override {}
    std::string last(const char* id) const { for (auto i = sent.rbegin(); i != sent.rend(); ++i) if (i->first == id) return i->second; return {}; }
    int count(const char* id) const { int n = 0; for (auto& s : sent) if (s.first == id) ++n; return n; }
};

static bool send(traceplug::TraceCore& core, TestShell& shell, const std::string& id, const std::string& payload) {
    const std::string wire = "enkerli {\"id\":\"" + id + "\",\"payload\":" + payload + "}";
    return core.handleWire(wire.data(), wire.size(), shell);
}

/** A block of a test tone (L 220 Hz, R silent) through the core; returns the largest difference out − in. */
static float block(traceplug::TraceCore& core, long& at, uint32_t n = 256) {
    std::vector<float> L(n), R(n, 0.f), oL(n), oR(n);
    for (uint32_t i = 0; i < n; ++i) L[i] = float(0.5 * std::sin(2 * M_PI * 220.0 * double(at + long(i)) / 48000.0));
    core.render(L.data(), R.data(), oL.data(), oR.data(), n);
    at += n;
    float d = 0;
    for (uint32_t i = 0; i < n; ++i) d = std::max(d, std::max(std::fabs(oL[i] - L[i]), std::fabs(oR[i] - R[i])));
    return d;
}

int main() {
    std::puts("the track passes through, listening or not");
    {
        traceplug::TraceCore core(48000);
        long at = 0;
        CHECK(block(core, at) == 0.f, "untouched while not listening");
        core.startListening();
        CHECK(block(core, at) == 0.f, "untouched while listening");
        // in place, as some hosts do
        std::vector<float> L(64, 0.25f), R(64, -0.25f);
        core.render(L.data(), R.data(), L.data(), R.data(), 64);
        CHECK(L[10] == 0.25f && R[10] == -0.25f, "in place too");
    }

    std::puts("a recording, asked for by the page, comes back in pieces");
    {
        traceplug::TraceCore core(48000);
        TestShell shell;
        CHECK(send(core, shell, "traceHello", "null"), "traceHello is handled");
        CHECK(shell.last("traceSession").find("\"takeSeconds\":0") != std::string::npos, "no take yet: %s", shell.last("traceSession").c_str());
        CHECK(send(core, shell, "traceListen", "{\"on\":true}"), "traceListen on");
        CHECK(core.listening(), "listening");
        long at = 0;
        for (int b = 0; b < 2250; ++b) block(core, at);          // 576 000 frames: 12 seconds
        CHECK(send(core, shell, "traceListen", "{\"on\":false}"), "traceListen off");
        CHECK(! core.listening(), "not listening");
        CHECK(std::fabs(core.takeSeconds() - 12.0) < 1e-6, "12 seconds kept, got %g", core.takeSeconds());
        CHECK(shell.count("traceTake") == 2, "in two pieces of up to 10 s, got %d", shell.count("traceTake"));
        CHECK(shell.last("traceTake").find("\"index\":1") != std::string::npos && shell.last("traceTake").find("\"count\":2") != std::string::npos, "numbered");
        // the mono mix is (L + R) / 2: check one sample of the first piece
        const std::string first = shell.sent[shell.sent.size() - 2].second;
        bool ok = false;
        const enkerli::Json j = enkerli::Json::parse(first, &ok);
        std::vector<uint8_t> bytes;
        CHECK(ok && enkerli::base64Decode(j.text("b64"), bytes) && bytes.size() == 480000 * 4, "the first piece is 10 s of floats");
        if (bytes.size() >= 4 * 101) {
            float v; std::memcpy(&v, &bytes[4 * 100], 4);
            const float want = float(0.25 * std::sin(2 * M_PI * 220.0 * 100 / 48000.0));
            CHECK(std::fabs(v - want) < 1e-6, "sample 100 is the mono mix (%g, wanted %g)", v, want);
        }
        shell.sent.clear();
        CHECK(send(core, shell, "traceSendTake", "null") && shell.count("traceTake") == 2, "and again when asked");
        send(core, shell, "traceHello", "null");
        CHECK(shell.last("traceSession").find("\"takeSeconds\":12") != std::string::npos, "the session says a take is there");
    }

    std::puts("an empty recording comes back as one empty piece");
    {
        traceplug::TraceCore core(44100);
        TestShell shell;
        send(core, shell, "traceListen", "{\"on\":true}");
        send(core, shell, "traceListen", "{\"on\":false}");
        CHECK(shell.count("traceTake") == 1 && shell.last("traceTake").find("\"frames\":0") != std::string::npos, "%s", shell.last("traceTake").c_str());
    }

    std::puts("five minutes at most");
    {
        traceplug::TraceCore core(8000);
        core.startListening();
        long at = 0;
        for (int b = 0; b < 10000; ++b) block(core, at, 256);    // 320 s at 8 kHz
        core.stopListening();
        CHECK(std::fabs(core.takeSeconds() - 300.0) < 1e-6, "stops at 300 s, got %g", core.takeSeconds());
    }

    std::puts("the curve is kept, and files and the session answer");
    {
        traceplug::TraceCore core(48000);
        TestShell shell;
        CHECK(send(core, shell, "traceRemember", "{\"state\":\"{\\\"name\\\":\\\"a.wav\\\"}\"}"), "traceRemember");
        CHECK(core.curveState() == "{\"name\":\"a.wav\"}", "kept: %s", core.curveState().c_str());
        send(core, shell, "traceHello", "null");
        CHECK(shell.last("traceSession").find("a.wav") != std::string::npos, "the session carries it");
        CHECK(send(core, shell, "enkerliSaveFile", "{\"name\":\"../x.trace.csv\",\"b64\":\"dCxoego=\"}") && shell.saved.size() == 1 && shell.saved[0] == "-x.trace.csv", "a save keeps to a plain name");
        CHECK(! send(core, shell, "somethingElse", "null"), "unknown messages are left alone");
    }

    std::puts("keep as a take: the line goes into the suite's takes and library");
    {
        namespace fs = std::filesystem;
        const fs::path tmp = fs::temp_directory_path() / ("trace-core-" + std::to_string(::getpid()));
        setenv("ENKERLI_TAKES_DIR", (tmp / "Takes").c_str(), 1);
        setenv("ENKERLI_LIBRARY_DIR", (tmp / "Library").c_str(), 1);
        traceplug::TraceCore core(48000);
        TestShell shell;
        const std::string folder = "2026-12-23 20-00-00 sax";
        const std::string item = "{\"envelope\":\"enkerli-library-item\",\"id\":\"trace-1234abcd\",\"kind\":\"clip\",\"format\":\"mtilt-take\",\"payload\":{\"folder\":\"x\",\"take\":{}}}";
        // "MThd" and "{}" in base64
        const std::string payload = "{\"piece\":\"Trace\",\"folder\":\"" + folder + "\",\"files\":[{\"name\":\"" + folder + ".mid\",\"b64\":\"TVRoZA==\"},{\"name\":\"" + folder + ".json\",\"b64\":\"e30=\"}],\"item\":" + enkerli::Json::string(item).dump() + "}";
        CHECK(send(core, shell, "enkerliTakeImport", payload), "enkerliTakeImport is answered");
        const std::string got = shell.last("enkerliTakeImported");
        CHECK(got.find("\"ok\":true") != std::string::npos, "kept: %s", got.c_str());
        CHECK(fs::exists(tmp / "Takes" / "Trace" / folder / (folder + ".mid")), "in Takes/Trace/<folder>");
        send(core, shell, "enkerliTakesList", "{}");
        CHECK(shell.last("enkerliTakes").find(folder) != std::string::npos, "and listed among the takes");
        unsetenv("ENKERLI_TAKES_DIR");
        unsetenv("ENKERLI_LIBRARY_DIR");
        fs::remove_all(tmp);
    }

    std::puts("the input level: peak and RMS in dBFS, sent when it moves");
    {
        traceplug::TraceCore core(48000);
        TestShell shell;
        long at = 0;
        for (int b = 0; b < 40; ++b) block(core, at);           // L a 220 Hz sine at 0.5, R silent
        double peak, rms;
        core.takeLevel(peak, rms);
        CHECK(std::fabs(peak - 20 * std::log10(0.5)) < 0.15, "peak −6 dBFS, got %g", peak);
        CHECK(std::fabs(rms - 20 * std::log10(0.25)) < 0.15, "RMS of both channels −12 dBFS, got %g", rms); // sqrt(0.125 / 2)
        core.takeLevel(peak, rms);
        CHECK(peak == traceplug::TraceCore::kFloorDb && rms == traceplug::TraceCore::kFloorDb, "taken: silence until the next block");
        for (int b = 0; b < 4; ++b) block(core, at);
        core.sendLevel(shell);
        CHECK(shell.count("traceLevel") == 1 && shell.last("traceLevel").find("\"peak\":-6") != std::string::npos, "sent: %s", shell.last("traceLevel").c_str());
        for (int b = 0; b < 4; ++b) block(core, at);
        core.sendLevel(shell);
        CHECK(shell.count("traceLevel") == 1, "the same level is not sent again");
        core.sendLevel(shell);
        CHECK(shell.count("traceLevel") == 2 && shell.last("traceLevel").find("\"peak\":-100") != std::string::npos, "silence is sent once: %s", shell.last("traceLevel").c_str());
        core.sendLevel(shell);
        CHECK(shell.count("traceLevel") == 2, "and only once");
        send(core, shell, "traceHello", "null");
        core.sendLevel(shell);
        CHECK(shell.count("traceLevel") == 3, "a new page gets the level again");
        // in place, a quiet block: -40 dBFS on both channels
        std::vector<float> L(480, 0.01f), R(480, -0.01f);
        core.render(L.data(), R.data(), L.data(), R.data(), 480);
        core.takeLevel(peak, rms);
        CHECK(std::fabs(peak + 40) < 0.05 && std::fabs(rms + 40) < 0.05, "−40 dBFS, got %g and %g", peak, rms);
        // a broken block (NaN) says nothing, and the audio still passes through
        L.assign(64, NAN);
        core.render(L.data(), nullptr, L.data(), nullptr, 64);
        core.takeLevel(peak, rms);
        CHECK(peak == traceplug::TraceCore::kFloorDb, "NaN is not a level, got %g", peak);
        core.render(nullptr, nullptr, nullptr, nullptr, 0); // nothing in, nothing to measure
        // idle() keeps to 20 a second at most
        TestShell s2;
        for (int i = 0; i < 20; ++i) { block(core, at); core.idle(s2); std::this_thread::sleep_for(std::chrono::milliseconds(1)); }
        CHECK(s2.count("traceLevel") >= 1 && s2.count("traceLevel") <= 2, "idle sends at most every 50 ms, sent %d", s2.count("traceLevel"));
    }

    std::puts("the page's thread and the audio thread at once");
    {
        traceplug::TraceCore core(48000);
        TestShell shell;
        std::atomic<bool> stop { false };
        std::thread audio([&] { long at = 0; while (! stop.load()) block(core, at, 128); });
        for (int i = 0; i < 40; ++i) {
            send(core, shell, "traceListen", "{\"on\":true}");
            std::this_thread::sleep_for(std::chrono::microseconds(300));
            send(core, shell, "traceListen", "{\"on\":false}");
            send(core, shell, "traceHello", "null");
            core.idle(shell); // the level, taken while the audio thread raises it
        }
        stop.store(true);
        audio.join();
        CHECK(shell.count("traceTake") >= 40, "every stop answered");
    }

    std::printf("%d checks, %d failures\n", gChecks, gFailures);
    return gFailures ? 1 : 0;
}
