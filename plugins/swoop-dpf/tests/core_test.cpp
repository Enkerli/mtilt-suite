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

    std::printf("%d checks, %d failures\n", gChecks, gFailures);
    return gFailures ? 1 : 0;
}
