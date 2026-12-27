// SPDX-License-Identifier: CC0-1.0
// Swoop's core on its own (core/SwoopCore.hpp): the page's MPE plays in both of the suite's voices and goes out in
// order; the host's held notes are heard as a chord once they settle; levels and the session are kept; the page's
// thread and the audio thread run at once without a lock (TSan, in `make core-tsan`).
//
// Build and run: make -C tests   (plain, ASan/UBSan, TSan)
#include "../core/SwoopCore.hpp"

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

int main()
{
    TestShell sh;
    swoopplug::SwoopCore c(48000);
    const std::string lead = "{\"engine\":\"vector\",\"name\":\"Vector: Breathing reed\",\"params\":{},\"level\":0}";
    const std::string pad = "{\"engine\":\"clair\",\"name\":\"Clair: Air Choir\",\"params\":{},\"level\":0}";

    std::puts("silence before anything plays, every sample written");
    Block b = render(c, 512);
    CHECK(b.peak == 0.f, "silent (peak %g)", b.peak);

    std::puts("both sounds load, the page's MPE plays in each");
    CHECK(send(c, sh, "{\"id\":\"swoopSound\",\"payload\":{\"part\":\"lead\",\"id\":\"menageriePreset\",\"payload\":{\"preset\":" + lead + "}}}"), "lead preset");
    CHECK(send(c, sh, "{\"id\":\"swoopSound\",\"payload\":{\"part\":\"pad\",\"id\":\"menageriePreset\",\"payload\":{\"preset\":" + pad + "}}}"), "pad preset");
    CHECK(sh.count("menagerieLoaded") == 2, "both loaded (%d)", sh.count("menagerieLoaded"));
    render(c, 256);   // the new sounds are taken up
    CHECK(send(c, sh, "{\"id\":\"swoopSound\",\"payload\":{\"part\":\"lead\",\"id\":\"menagerieMidi\",\"payload\":{\"bytes\":" + bytes({0x91, 65, 92}) + "}}}"), "a ribbon note");
    float lp = 0; for (int i = 0; i < 20; ++i) lp = std::max(lp, render(c, 512).peak);
    CHECK(lp > 0.005f && lp < 1.5f, "the ribbon sounds (peak %g)", lp);
    // a bend of +1 semitone on the member channel (±48): it keeps sounding
    CHECK(send(c, sh, "{\"id\":\"swoopSound\",\"payload\":{\"part\":\"lead\",\"id\":\"menagerieMidi\",\"payload\":{\"bytes\":" + bytes({0xe1, 0x2b, 0x45}) + "}}}"), "a bend");
    lp = 0; for (int i = 0; i < 6; ++i) lp = std::max(lp, render(c, 512).peak);
    CHECK(lp > 0.005f, "and bends (peak %g)", lp);
    CHECK(send(c, sh, "{\"id\":\"swoopSound\",\"payload\":{\"part\":\"pad\",\"id\":\"menagerieMidi\",\"payload\":{\"bytes\":" + bytes({0x92, 48, 65}) + "}}}"), "a pad note");
    float pp = 0; for (int i = 0; i < 10; ++i) pp = std::max(pp, render(c, 512).peak);
    CHECK(pp > 0.005f, "the pad sounds too (peak %g)", pp);

    std::puts("levels: the ribbons silent at 0");
    send(c, sh, "{\"id\":\"swoopSound\",\"payload\":{\"part\":\"pad\",\"id\":\"menagerieStop\",\"payload\":null}}");
    CHECK(send(c, sh, "{\"id\":\"swoopLevel\",\"payload\":{\"part\":\"lead\",\"level\":0}}"), "level");
    send(c, sh, "{\"id\":\"swoopLevel\",\"payload\":{\"part\":\"pad\",\"level\":0}}");
    render(c, 512);
    b = render(c, 512);
    CHECK(b.peak < 1e-6f, "silent at level 0, the pad's tail too (peak %g)", b.peak);
    send(c, sh, "{\"id\":\"swoopLevel\",\"payload\":{\"part\":\"pad\",\"level\":0.45}}");
    send(c, sh, "{\"id\":\"swoopLevel\",\"payload\":{\"part\":\"lead\",\"level\":0.7}}");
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

    std::puts("the session: kept, given back, levels restored");
    CHECK(send(c, sh, "{\"id\":\"swoopKeep\",\"payload\":{\"session\":{\"chart\":\"Dm7 | G7\",\"level\":{\"lead\":0.3,\"pad\":0.1}}}}"), "keep");
    CHECK(c.sessionText().find("Dm7 | G7") != std::string::npos, "kept");
    send(c, sh, "{\"id\":\"swoopHello\",\"payload\":null}");
    CHECK(sh.last("swoopSession").find("Dm7 | G7") != std::string::npos, "given back on hello: %s", sh.last("swoopSession").c_str());
    swoopplug::SwoopCore c2(44100);
    c2.restoreSession(c.sessionText());
    CHECK(c2.sessionText() == c.sessionText(), "restored as saved");
    c2.restoreSession("not json");
    CHECK(c2.sessionText() == c.sessionText(), "a broken session changes nothing");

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

    std::printf("%d checks, %d failures\n", gChecks, gFailures);
    return gFailures ? 1 : 0;
}
