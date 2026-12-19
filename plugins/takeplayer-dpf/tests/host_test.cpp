// core/HostPlayback.hpp on its own: a take played into a pretend host, block by
// block. What is checked is what a musicker would notice in a DAW: the sound
// starts where the take says, the notes land on the right frame, the host's
// transport wins over the plugin's own clock, and no note is left hanging
// after a stop, a jump, a loop or a new take.
#include "../core/HostPlayback.hpp"

#include <cmath>
#include <cstdio>
#include <cstring>
#include <string>
#include <vector>

using enkerli::Json;
using takeplayer::HostClock;
using takeplayer::HostPlayback;

static int gChecks = 0, gFailures = 0;
#define CHECK(cond, ...) do { ++gChecks; if (! (cond)) { ++gFailures; std::printf("FAIL %s:%d: ", __FILE__, __LINE__); std::printf(__VA_ARGS__); std::printf("\n"); } } while (0)

struct Sent { uint32_t frame; uint8_t b0, b1, b2; uint32_t block; };

// A WAV of 16-bit mono, at `rate`: a ramp, so a sample's value says where it came from.
static std::vector<uint8_t> wav16(uint32_t rate, uint32_t frames, uint16_t channels = 1)
{
    std::vector<uint8_t> w;
    auto u32 = [&](uint32_t v) { for (int i = 0; i < 4; ++i) w.push_back((uint8_t) (v >> (8 * i))); };
    auto u16 = [&](uint16_t v) { w.push_back((uint8_t) v); w.push_back((uint8_t) (v >> 8)); };
    const uint32_t data = frames * 2 * channels;
    w.insert(w.end(), { 'R', 'I', 'F', 'F' }); u32(36 + data); w.insert(w.end(), { 'W', 'A', 'V', 'E' });
    w.insert(w.end(), { 'L', 'I', 'S', 'T' }); u32(3); w.insert(w.end(), { 'x', 'y', 'z' }); w.push_back(0);   // an odd chunk first, padded
    w.insert(w.end(), { 'f', 'm', 't', ' ' }); u32(16); u16(1); u16(channels); u32(rate); u32(rate * 2 * channels); u16(2 * channels); u16(16);
    w.insert(w.end(), { 'd', 'a', 't', 'a' }); u32(data);
    for (uint32_t f = 0; f < frames; ++f)
        for (uint16_t c = 0; c < channels; ++c)
            u16((uint16_t) (int16_t) (c ? -1000 : (int) (f % 30000)));
    return w;
}

// A WAV of 32-bit float mono, at `rate`, from samples.
static std::vector<uint8_t> wavF32(uint32_t rate, const std::vector<float>& x)
{
    std::vector<uint8_t> w;
    auto u32 = [&](uint32_t v) { for (int i = 0; i < 4; ++i) w.push_back((uint8_t) (v >> (8 * i))); };
    auto u16 = [&](uint16_t v) { w.push_back((uint8_t) v); w.push_back((uint8_t) (v >> 8)); };
    const uint32_t data = (uint32_t) x.size() * 4;
    w.insert(w.end(), { 'R', 'I', 'F', 'F' }); u32(36 + data); w.insert(w.end(), { 'W', 'A', 'V', 'E' });
    w.insert(w.end(), { 'f', 'm', 't', ' ' }); u32(16); u16(3); u16(1); u32(rate); u32(rate * 4); u16(4); u16(32);
    w.insert(w.end(), { 'd', 'a', 't', 'a' }); u32(data);
    for (float f : x) { uint32_t v; std::memcpy(&v, &f, 4); u32(v); }
    return w;
}

static std::string b64(const std::vector<uint8_t>& w) { return enkerli::base64Encode(w.data(), w.size()); }

// The host at `beats` (quarter notes) and `bpm`, playing.
static HostClock beatsAt(double beats, double bpm)
{
    HostClock h; h.valid = true; h.playing = true; h.hasBeats = true; h.beats = beats; h.bpm = bpm; h.seconds = beats * 60.0 / bpm;
    return h;
}

struct Rig
{
    HostPlayback p;
    std::vector<Sent> midi;
    std::vector<float> l, r;
    uint32_t blocks = 0;
    void block(uint32_t frames, double sr, HostClock h = {})
    {
        l.assign(frames, 9.0f); r.assign(frames, 9.0f);
        p.render(l.data(), r.data(), frames, sr, h, [&](uint32_t at, const uint8_t* b, uint8_t n) {
            midi.push_back({ at, b[0], (uint8_t) (n > 1 ? b[1] : 0), (uint8_t) (n > 2 ? b[2] : 0), blocks });
        });
        ++blocks;
    }
    // Notes on minus notes off, per note: what would be left sounding in a synth.
    int hanging() const
    {
        int on[16][128] = {};
        for (const Sent& s : midi)
        {
            const int type = s.b0 & 0xF0, ch = s.b0 & 15;
            if (type == 0x90 && s.b2 > 0) on[ch][s.b1]++;
            else if (type == 0x80 || type == 0x90) on[ch][s.b1] = 0;
        }
        int n = 0;
        for (auto& c : on) for (int v : c) n += v > 0;
        return n;
    }
};

static std::string loadJson(const std::vector<uint8_t>& wav, double soundStart, const std::string& events, double length = 0)
{
    return "{\"wav\":\"" + (wav.empty() ? std::string() : enkerli::base64Encode(wav.data(), wav.size())) + "\",\"soundStart\":" + std::to_string(soundStart)
        + ",\"length\":" + std::to_string(length) + ",\"events\":" + events + "}";
}

static Json load(HostPlayback& p, const std::string& json)
{
    Json reply;
    p.handle("takePlayerHostLoad", Json::parse(json), [&](const char*, const std::string& j) { reply = Json::parse(j); });
    return reply;
}

int main()
{
    const double SR = 48000.0;

    // 1. Reading WAVs.
    {
        takeplayer::Pcm pcm; std::string err;
        const auto w = wav16(24000, 100);
        CHECK(takeplayer::readWav(w.data(), w.size(), pcm, err) && pcm.frames() == 100 && pcm.rate == 24000, "a mono 16-bit WAV read (%s)", err.c_str());
        CHECK(std::fabs(pcm.left[5] - 5 / 32768.0f) < 1e-7 && pcm.right[5] == pcm.left[5], "mono copied to both sides");
        const auto s = wav16(48000, 10, 2);
        CHECK(takeplayer::readWav(s.data(), s.size(), pcm, err) && std::fabs(pcm.right[3] + 1000 / 32768.0f) < 1e-7, "stereo keeps its right side");
        const uint8_t junk[] = "RIFF\0\0\0\0WAVEjunk";
        CHECK(! takeplayer::readWav(junk, sizeof junk, pcm, err), "a WAV with no sound refused");
        CHECK(! takeplayer::readWav((const uint8_t*) "OggS", 4, pcm, err) && err == "not a WAV file", "not a WAV: said so");
    }

    // 2. Loading a take: what comes back, and what's refused.
    {
        HostPlayback p;
        Json r = load(p, loadJson(wav16(48000, 48000), 0.5, "[[0.25,144,60,100],[1.0,128,60,0],[0.5,176,2,64],[0.1,240,1,2],[\"x\"]]"));
        CHECK(r.get("ok").asBool() && std::fabs(r.number("seconds", 0) - 1.5) < 1e-9, "a second of sound from 0.5 s: the take is 1.5 s (%s)", r.dump().c_str());
        r = load(p, "{\"wav\":\"\",\"events\":[]}");
        CHECK(! r.get("ok").asBool() && r.text("error") == "an empty take", "an empty take refused");
        r = load(p, "{\"wav\":\"T2dnUw==\",\"events\":[[0,144,60,1]]}");
        CHECK(! r.get("ok").asBool() && r.text("error") == "not a WAV file", "a sound it can't read: said so");
        r = load(p, loadJson({}, 0, "[[0,144,60,100],[2,128,60,0]]"));
        CHECK(r.get("ok").asBool() && r.number("seconds", 0) == 2.0, "MIDI alone is a take");
    }

    // 3. Its own clock: Play, the sound where the take says, the notes on their frames.
    {
        Rig g;
        load(g.p, loadJson(wav16(48000, 48000), 0.5, "[[0.25,144,60,100],[0.75,128,60,0],[0.75,145,64,90]]", 0));
        g.block(512, SR);
        CHECK(g.midi.empty() && g.l[0] == 0.0f && ! g.p.playing(), "stopped: silence, nothing sent, and every sample written");
        g.p.play(0.0);
        for (int i = 0; i < 30; ++i) g.block(1000, SR);   // 0 .. 0.625 s
        CHECK(g.midi.size() == 1 && g.midi[0].b0 == 0x90 && g.midi[0].block == 13 && g.midi[0].frame == 0,
              "the note at 0.25 s: the 13th block played, frame 0 (got block %u frame %u)", g.midi.empty() ? 0 : g.midi[0].block, g.midi.empty() ? 0 : g.midi[0].frame);
        // Block 24 covers 0.5 .. 0.5208 s: the sound begins at its first frame.
        g.p.seek(0.5); g.block(1000, SR);
        CHECK(g.l[0] == 0.0f && std::fabs(g.l[7] - 7 / 32768.0f) < 1e-6, "the sound begins at 0.5 s (l[7] = %g)", g.l[7]);
        CHECK(g.hanging() == 0, "a seek ended the note that was sounding");
        CHECK(std::fabs(g.p.at() - (0.5 + 1000 / SR)) < 1e-9, "where it is, for the page");
        g.p.stop(); g.block(256, SR);
        CHECK(! g.p.playing() && g.hanging() == 0 && g.l[0] == 0.0f, "Stop: silent, nothing hanging");
    }

    // 4. A sound at another rate is played at the host's.
    {
        Rig g;
        load(g.p, loadJson(wav16(24000, 24000), 0.0, "[]"));
        g.p.play(0.0); g.block(64, SR);
        CHECK(std::fabs(g.l[10] - 5 / 32768.0f) < 1e-6 && std::fabs(g.l[11] - 5.5f / 32768.0f) < 1e-6, "24 kHz at 48: every other sample in between (%g, %g)", g.l[10] * 32768, g.l[11] * 32768);
    }

    // 5. The host's transport wins, and a host jump or stop ends what sounds.
    {
        Rig g;
        load(g.p, loadJson({}, 0, "[[0.0,144,60,100],[1.5,128,60,0],[0.01,144,62,100],[0.02,128,62,0]]"));
        g.p.play(0.9);
        HostClock h; h.valid = true; h.playing = true; h.seconds = 0.0;
        g.block(960, SR, h);
        CHECK(g.p.following() && g.midi.size() == 2 && g.midi[0].frame == 0 && g.midi[1].frame == 480,
              "following the host from its 0: notes at frames 0 and 480 (%zu sent)", g.midi.size());
        h.seconds = 960 / SR; g.block(960, SR, h);
        CHECK(g.midi.size() == 3 && g.midi[2].frame == 0 && (g.midi[2].b0 & 0xF0) == 0x80, "and the note off at 0.02 s");
        h.seconds = 1.0; g.block(960, SR, h);
        CHECK(g.hanging() == 0, "the host jumped: the long note ended");
        h.seconds = 0.0; g.block(960, SR, h); h.playing = false; h.seconds = 960 / SR; g.block(960, SR, h);
        CHECK(g.hanging() == 0 && ! g.p.playing(), "the host stopped: nothing hanging, and its own clock didn't start by itself");
        g.p.setFollow(false); h.playing = true; g.block(960, SR, h);
        CHECK(! g.p.following() && ! g.p.playing(), "not following: the host playing doesn't start it");
    }

    // 6. A loop wraps inside a block, ends its notes, and starts them again.
    {
        Rig g;
        load(g.p, loadJson({}, 0, "[[0.0,144,60,100]]", 0.01));   // a note that never ends, in a 10 ms take
        g.p.setLoop(true); g.p.play(0.0);
        g.block(1000, SR);   // 480 frames a pass: wraps twice
        int ons = 0, offs = 0;
        for (const Sent& s : g.midi) ((s.b0 & 0xF0) == 0x90 ? ons : offs)++;
        CHECK(ons == 3 && offs == 2 && g.midi[1].frame == 480 && g.midi[2].frame == 480, "three passes, a note off then on at each wrap (%d on, %d off)", ons, offs);
        g.p.setLoop(false); g.block(1000, SR);
        CHECK(g.hanging() == 0 && ! g.p.playing(), "without the loop it ends, and so does the note");
    }

    // 7. A new take while one plays ends the old one's notes.
    {
        Rig g;
        load(g.p, loadJson({}, 0, "[[0.0,144,60,100]]", 5));
        g.p.play(0.0); g.block(256, SR);
        load(g.p, loadJson({}, 0, "[[3.0,144,61,100]]", 5));
        g.block(256, SR);
        CHECK(g.hanging() == 0, "a new take: the old note ended");
    }

    // 8. The page's messages.
    {
        HostPlayback p;
        auto none = [](const char*, const std::string&) {};
        CHECK(p.handle("takePlayerHostLoop", Json::parse("{\"on\":true}"), none) && p.handle("takePlayerHostFollow", Json::parse("{\"on\":false}"), none), "loop and follow taken");
        CHECK(! p.handle("takePlayerHello", Json::parse("{}"), none), "anything else isn't playback's");
        const Json st = Json::parse(p.stateJson());
        CHECK(st.get("playing").isBool() && st.get("at").isNumber() && st.get("following").isBool(), "the state for the page: %s", p.stateJson().c_str());
    }

    // 9. Every sound that's on is heard, added together; an update keeps the sounds and changes what's on.
    {
        Rig g;
        const std::string a = b64(wavF32(48000, std::vector<float>(4800, 0.25f))), b = b64(wavF32(48000, std::vector<float>(4800, 0.5f)));
        Json r = load(g.p, "{\"sounds\":[{\"wav\":\"" + a + "\",\"start\":0,\"on\":true},{\"wav\":\"" + b + "\",\"start\":0.05,\"on\":true},{\"wav\":\"" + a + "\",\"start\":0,\"on\":false}],\"events\":[]}");
        CHECK(r.get("ok").asBool() && std::fabs(r.number("seconds", 0) - 0.15) < 1e-9, "three sounds; the second ends at 0.15 s (%s)", r.dump().c_str());
        g.p.play(0.0); g.block(4800, SR);
        CHECK(std::fabs(g.l[100] - 0.25f) < 1e-6 && std::fabs(g.l[2500] - 0.75f) < 1e-6 && std::fabs(g.r[2500] - 0.75f) < 1e-6,
              "the first alone, then both from 0.05 s; the one marked off unheard (%g, %g)", g.l[100], g.l[2500]);
        Json u;
        g.p.handle("takePlayerHostUpdate", Json::parse("{\"sounds\":[{\"start\":0,\"on\":false},{\"start\":0,\"on\":true},{\"start\":0,\"on\":true}],\"events\":[[0.01,144,60,90],[0.02,128,60,0]]}"),
                   [&](const char*, const std::string& j) { u = Json::parse(j); });
        CHECK(u.get("ok").asBool(), "an update taken (%s)", u.dump().c_str());
        g.p.seek(0.0); g.block(480, SR);
        CHECK(std::fabs(g.l[100] - 0.75f) < 1e-6, "after the update: the first off, the second moved to 0, the third on (%g)", g.l[100]);
        g.p.handle("takePlayerHostUpdate", Json::parse("{\"sounds\":[{\"start\":0}],\"events\":[]}"), [&](const char*, const std::string& j) { u = Json::parse(j); });
        CHECK(! u.get("ok").asBool() && u.get("again").asBool(), "an update whose sounds don't match asks for a full load (%s)", u.dump().c_str());
    }

    // 10. Bends and pressure go out, and are put back to rest by a stop; the bend range goes first, again after a jump.
    {
        Rig g;
        load(g.p, "{\"sounds\":[],\"length\":2,\"setup\":[[177,101,0],[177,100,0],[177,6,48]],"
                  "\"events\":[[0.0,177,74,64],[0.0,145,60,100],[0.1,225,0,96],[0.1,209,80],[0.2,161,60,70],[1.5,129,60,0]]}");
        g.p.play(0.0); g.block(48000 / 2, SR);   // 0 .. 0.5 s
        CHECK(g.midi.size() >= 8 && g.midi[0].b0 == 177 && g.midi[0].b1 == 101 && g.midi[2].b2 == 48, "the bend range first (%zu sent)", g.midi.size());
        bool bend = false, press = false, poly = false;
        for (const Sent& s : g.midi) { bend |= s.b0 == 225 && s.b2 == 96; press |= s.b0 == 209 && s.b1 == 80; poly |= s.b0 == 161 && s.b2 == 70; }
        CHECK(bend && press && poly, "bend, channel pressure and key pressure sent");
        const size_t before = g.midi.size();
        g.p.stop(); g.block(256, SR);
        bool centred = false, released = false;
        for (size_t i = before; i < g.midi.size(); ++i) { centred |= g.midi[i].b0 == 225 && g.midi[i].b1 == 0 && g.midi[i].b2 == 64; released |= g.midi[i].b0 == 209 && g.midi[i].b1 == 0; }
        CHECK(g.hanging() == 0 && centred && released, "Stop: the note ended, the bend centred, the pressure at 0");
        const size_t again = g.midi.size();
        g.p.play(0.6); g.block(256, SR);
        CHECK(g.midi.size() > again && g.midi[again].b0 == 177 && g.midi[again].b1 == 101, "playing from 0.6 s: the bend range sent again first");
    }

    // 11. Following the host's tempo: at the take's own tempo the sound comes back sample for sample;
    //     at twice the tempo the notes come twice as soon.
    {
        std::vector<float> x(48000);
        for (size_t i = 0; i < x.size(); ++i) x[i] = (float) (0.3 * std::sin(2 * M_PI * 220.0 * i / 48000.0) + 0.2 * std::sin(2 * M_PI * 1234.5 * i / 48000.0));
        const std::string snd = "{\"sounds\":[{\"wav\":\"" + b64(wavF32(48000, x)) + "\",\"start\":0}],\"length\":3,\"tempo\":[[0,0,120]],\"events\":[[0.5,144,60,100],[0.75,128,60,0]]}";
        Rig same, plain;
        load(same.p, snd); load(plain.p, snd);
        plain.p.setFollowTempo(false);
        double worst = 0.0, beats = 0.0;
        for (int i = 0; i < 60; ++i)
        {
            same.block(512, SR, beatsAt(beats, 120.0));
            HostClock h; h.valid = true; h.playing = true; h.seconds = beats * 0.5;
            plain.block(512, SR, h);
            for (int k = 0; k < 512; ++k) worst = std::max(worst, (double) std::fabs(same.l[k] - plain.l[k]));
            beats += 512 / SR * 2.0;
        }
        CHECK(same.p.followingTempo() && std::fabs(same.p.rate() - 1.0) < 1e-9 && worst < 1e-5, "at the take's tempo: the stretch gives the sound back (worst %g)", worst);
        CHECK(same.midi.size() == plain.midi.size() && same.midi.size() == 1 && same.midi[0].block == 46 && same.midi[0].block == plain.midi[0].block && same.midi[0].frame == plain.midi[0].frame,
              "and the notes on the same frames");

        Rig fast;
        load(fast.p, snd);
        beats = 0.0;
        for (int i = 0; i < 30; ++i) { fast.block(1000, SR, beatsAt(beats, 240.0)); beats += 1000 / SR * 4.0; }   // 0 .. 0.625 s of host time
        CHECK(fast.midi.size() == 2 && fast.midi[0].block == 12 && fast.midi[0].frame == 0 && fast.midi[1].block == 18 && fast.midi[1].frame == 0,
              "at 240 BPM the note at take 0.5 s (beat 1) is at host 0.25 s, its end at 0.375 s (blocks %u, %u)",
              fast.midi.empty() ? 0 : fast.midi[0].block, fast.midi.size() < 2 ? 0 : fast.midi[1].block);
        CHECK(std::fabs(fast.p.rate() - 2.0) < 1e-9 && std::fabs(fast.p.at() - 1.25) < 1e-6, "twice as fast through the take (rate %g, at %g)", fast.p.rate(), fast.p.at());
    }

    // 12. Half the tempo keeps the pitch: a 1 kHz tone is still 1 kHz, and the take goes at half speed.
    {
        std::vector<float> x(96000);
        for (size_t i = 0; i < x.size(); ++i) x[i] = (float) (0.5 * std::sin(2 * M_PI * 1000.0 * i / 48000.0));
        Rig g;
        load(g.p, "{\"sounds\":[{\"wav\":\"" + b64(wavF32(48000, x)) + "\",\"start\":0}],\"tempo\":[[0,0,120]],\"events\":[]}");
        double beats = 0.0;
        std::vector<float> out;
        for (int i = 0; i < 100; ++i) { g.block(480, SR, beatsAt(beats, 60.0)); out.insert(out.end(), g.l.begin(), g.l.end()); beats += 480 / SR; }
        int ups = 0;
        double peak = 0.0;
        for (size_t i = 4800; i < out.size(); ++i) { if (out[i - 1] < 0.0f && out[i] >= 0.0f) ++ups; peak = std::max(peak, (double) std::fabs(out[i])); }
        const double hz = ups / ((out.size() - 4800) / SR);
        CHECK(std::fabs(hz - 1000.0) < 20.0 && peak > 0.4 && peak < 0.6, "1 kHz at half the tempo is %g Hz, peak %g", hz, peak);
        // The grains joined in phase: no beating, the level steady from one 10 ms window to the next.
        double lo = 1e9, hi = 0.0;
        for (size_t w = 4800; w + 480 <= out.size(); w += 480)
        {
            double e = 0.0;
            for (size_t i = w; i < w + 480; ++i) e += out[i] * out[i];
            e = std::sqrt(e / 480);
            lo = std::min(lo, e); hi = std::max(hi, e);
        }
        CHECK(lo > 0.33 && hi < 0.38, "the level steady through the joins: RMS %g to %g (a steady 0.354)", lo, hi);
        CHECK(std::fabs(g.p.at() - 0.5) < 0.01 && std::fabs(g.p.rate() - 0.5) < 1e-9, "a second of the host is half a second of the take (%g)", g.p.at());
    }

    // 13. Where the host is: from its beats when it gives them (DPF's CLAP frame is a count since the start, not a place).
    {
        HostClock c = takeplayer::hostClockFrom(true, 123456789, 48000.0, true, 3, 2, 960.0, 1920.0, 4.0, 120.0);
        CHECK(c.hasBeats && std::fabs(c.beats - 9.5) < 1e-12 && std::fabs(c.seconds - 4.75) < 1e-12, "bar 3, beat 2 and a half, at 120: 9.5 beats, 4.75 s (%g, %g)", c.beats, c.seconds);
        c = takeplayer::hostClockFrom(true, 96000, 48000.0, false, 1, 1, 0.0, 1920.0, 4.0, 120.0);
        CHECK(! c.hasBeats && c.seconds == 2.0, "no beats: the frame count");
    }

    std::printf("%d checks, %d failures\n", gChecks, gFailures);
    return gFailures ? 1 : 0;
}
