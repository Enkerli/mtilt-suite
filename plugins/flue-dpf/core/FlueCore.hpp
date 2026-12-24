/*
 * Flue's native side, without DPF (so tests/core_test.cpp can run it on its own): the Breath Router's C core
 * (wind.c, through FlueEngine.hpp) on the host's MIDI, and the page's half of the conversation. It is the JUCE
 * Flue's FlueProcessor, FlueEditor and FlueConfig (Enkerli/Flue, Source/), with JUCE's queues, locks and JSON
 * replaced by plain C++ and the suite's enkerli::Json; what each does is unchanged.
 *
 * The page is the Breath Router's (examples/breath-router, its src/plugin.ts lists the messages):
 *
 *   page → plugin   uiReady, setConfig (the whole RouterConfig, also the saved state), reset, panic,
 *                   resetFlubs, enkerliSaveFile { name, b64 } (captures, through a save dialog), log
 *   plugin → page   config (the saved state, or null: none yet), tick (about 30 a second: what came in,
 *                   every frame the router made, its counters)
 *
 * Threads:
 *   audio   process(): the newest config and any reset, panic or flub reset first, then the block's MIDI through
 *           the engine, out in sample order; readouts into two rings while the page reads them. Never locks
 *           (it only tries), never allocates, never waits.
 *   page    handle(), idle(): messages in, the 30 Hz tick out.
 *   any     state() and restore(), the host's (the page's config as JSON: {"flue":1,"config":{...}}, the
 *           JUCE build's own format, so a project saved with it opens here).
 */
#ifndef FLUE_CORE_HPP_INCLUDED
#define FLUE_CORE_HPP_INCLUDED

#include "../../consort-dpf/core/Json.hpp"
#include "FlueEngine.hpp"

#include <algorithm>
#include <array>
#include <atomic>
#include <chrono>
#include <cmath>
#include <cstdio>
#include <cstring>
#include <mutex>
#include <string>
#include <vector>

namespace flueplug {

using enkerli::Json;

/** What the core asks of its shell (the DPF plugin, or a test). */
struct Shell
{
    virtual ~Shell() {}
    virtual void emit(const char* id, const std::string& payloadJson) = 0;
    virtual void saveFile(const std::string& name, const std::vector<uint8_t>& bytes) = 0;
};

/** One producer, one consumer, fixed size, no locks (the JUCE build's AbstractFifo and ring, as one thing). */
template <typename T, size_t N>
class Ring
{
public:
    /** The producer's side. Full: the newest is dropped (the page is behind). */
    bool push(const T& v) noexcept
    {
        const size_t w = fWrite.load(std::memory_order_relaxed);
        const size_t next = (w + 1) % N;
        if (next == fRead.load(std::memory_order_acquire))
            return false;
        fItems[w] = v;
        fWrite.store(next, std::memory_order_release);
        return true;
    }

    /** The consumer's side: everything waiting, oldest first. */
    template <typename F>
    void drain(F&& f)
    {
        size_t r = fRead.load(std::memory_order_relaxed);
        const size_t w = fWrite.load(std::memory_order_acquire);
        while (r != w)
        {
            f(fItems[r]);
            r = (r + 1) % N;
        }
        fRead.store(r, std::memory_order_release);
    }

private:
    std::array<T, N> fItems {};
    std::atomic<size_t> fWrite { 0 }, fRead { 0 };
};

/** The page's config (its RouterConfig, as JSON) → the core's wind_cfg. Not for the audio thread. Keys the core
 *  has no use for (flubMs: the panel's analysis) stay in the saved JSON and are ignored here. FlueConfig.h's toWind. */
inline wind_cfg toWind(const Json& v)
{
    wind_cfg c;
    wind_default(&c);
    if (! v.isObject())
    {
        wind_preset_diosynth(&c);
        return c;
    }
    // JUCE's var took numbers and booleans alike as numbers; so does this.
    auto num = [&](const char* key, float fallback) {
        const Json& x = v.get(key);
        return x.isNumber() ? (float) x.asNumber() : x.isBool() ? (x.asBool() ? 1.0f : 0.0f) : fallback;
    };
    auto flag = [&](const char* key, uint8_t fallback) {
        const Json& x = v.get(key);
        if (x.isNull()) return fallback;
        return (uint8_t) ((x.isBool() ? x.asBool() : x.asNumber() != 0.0) ? 1 : 0);
    };
    auto byte = [](double x, int lo, int hi) {
        const long r = std::lround(x);
        return (uint8_t) std::min<long>(hi, std::max<long>(lo, r));
    };
    auto numOf = [](const Json& x, double fallback) {
        return x.isNumber() ? x.asNumber() : x.isBool() ? (x.asBool() ? 1.0 : 0.0) : fallback;
    };

    c.source_channel = byte(num("sourceChannel", c.source_channel), 0, 16);
    const Json& src = v.get("source");
    if (src.isString())
        c.source = WIND_SRC_PRESSURE;            // "pressure"
    else if (! src.isNull())
        c.source = byte(numOf(src, 0), 0, 127);
    c.source14 = flag("source14", c.source14);
    const Json& gate = v.get("gateCc");
    c.gate_cc = gate.isNull() ? (uint8_t) WIND_NO_GATE : byte(numOf(gate, 0), 0, 127);
    const Json& drop = v.get("dropCcs");
    if (drop.isArray())
    {
        c.n_drop = 0;
        for (const Json& d : drop.items())
            if (c.n_drop < WIND_MAX_DROP)
                c.drop_cc[c.n_drop++] = byte(numOf(d, 0), 0, 127);
    }
    c.dequantize = flag("dequantize", c.dequantize);
    c.dropout_ms = num("dropoutMs", c.dropout_ms);
    c.dropout_from = num("dropoutFrom", c.dropout_from);
    c.deadzone = num("deadzone", c.deadzone);
    c.curve = num("curve", c.curve);
    c.ceiling = num("ceiling", c.ceiling);
    c.attack_ms = num("attackMs", c.attack_ms);
    c.release_ms = num("releaseMs", c.release_ms);
    c.smooth_order = num("smoothOrder", c.smooth_order) >= 2.0f ? 2 : 1;
    c.frame_ms = std::min(50.0f, std::max(0.5f, num("frameMs", c.frame_ms)));
    const Json& dests = v.get("destinations");
    if (dests.isArray())
    {
        c.n_dest = 0;
        for (const Json& d : dests.items())
        {
            if (c.n_dest >= WIND_MAX_DEST)
                break;
            const std::string kind = d.text("kind", "cc14");
            wind_dest w {};
            w.kind = kind == "cc7" ? (uint8_t) WIND_CC7 : kind == "pressure" ? (uint8_t) WIND_PRESSURE : (uint8_t) WIND_CC14;
            w.channel = byte(numOf(d.get("channel"), 1), 1, 16);
            w.cc = byte(numOf(d.get("cc"), 2), 0, w.kind == WIND_CC14 ? 31 : 127);
            w.min = (float) numOf(d.get("min"), 0.0);
            w.max = (float) numOf(d.get("max"), 1.0);
            c.dest[c.n_dest++] = w;
        }
    }
    c.pass_through = flag("passThrough", c.pass_through);
    c.key_delay_ms = std::max(0.0f, num("keyDelayMs", c.key_delay_ms));
    c.bend_on = flag("bendOn", c.bend_on);
    c.bend_block = flag("bendBlock", c.bend_block);
    c.bend_invert = flag("bendInvert", c.bend_invert);
    c.bend_zero = num("bendZero", c.bend_zero);
    c.bend_deadzone = num("bendDeadzone", c.bend_deadzone);
    c.bend_in_up = num("bendInUp", c.bend_in_up);
    c.bend_in_down = num("bendInDown", c.bend_in_down);
    c.bend_up_semis = num("bendUpSemis", c.bend_up_semis);
    c.bend_down_semis = num("bendDownSemis", c.bend_down_semis);
    c.bend_curve = num("bendCurve", c.bend_curve);
    c.bend_range_semis = num("bendRangeSemis", c.bend_range_semis);
    c.bend_smooth_ms = num("bendSmoothMs", c.bend_smooth_ms);
    return c;
}

/** One MIDI message out, for the shell (at most 3 bytes inline; SysEx passing through points at the input). */
struct MidiOut
{
    virtual ~MidiOut() {}
    virtual void midi(uint32_t frame, const uint8_t* data, uint32_t size) = 0;
};

class FlueCore
{
public:
    /** An incoming channel message, as the page sees it. */
    struct InEvent { double t; uint8_t b[3]; uint8_t size; };
    /** One frame the router made: its time, the breath out (0–1), the bend out in semitones. */
    struct FrameOut { double t; float breath, bendSemis; };
    static constexpr size_t kRing = 4096;

    FlueCore() = default;

    /** Not while process() may run (DPF calls it with the plugin deactivated). */
    void setSampleRate(double sr) { fEngine.setSampleRate(sr); }

    // ── The audio thread ────────────────────────────────────────────────────

    /** One block: `in` in sample order (the host's), `out` gets the router's MIDI in sample order. */
    template <typename Event>
    void process(uint32_t frames, const Event* in, uint32_t inCount, MidiOut& out)
    {
        Sink sink { *this, out };
        fEngine.beginBlock((int) frames, sink);
        applyCommands(sink);
        for (uint32_t i = 0; i < inCount; ++i)
            fEngine.input((int) in[i].frame, in[i].size > 4 ? in[i].dataExt : in[i].data, (int) in[i].size);
        fEngine.endBlock();

        const wind_state& st = fEngine.state();
        fNowMs.store(fEngine.nowMs());
        fRawIn.store(st.raw_in);
        fBreathOut.store(st.value);
        fBendIn.store(st.bend_in);
        fBendSemis.store(st.bend_semis);
        fGateOpen.store(st.gate_open != 0);
        fDropouts.store(st.dropouts_ignored);
        fSuppressed.store(st.suppressed);
        fSent.store(fEngine.sentCount());
    }

    // ── Commands (any thread but the audio thread) ──────────────────────────

    /** A new config: only the newest matters, so it never queues (FlueProcessor::push's reasoning). */
    void pushConfig(const wind_cfg& c)
    {
        const std::lock_guard<std::mutex> lock(fConfigMutex);
        fPendingConfig = c;
        fConfigReady.store(true, std::memory_order_release);
    }
    void pushReset() { fResets.fetch_add(1); }
    void pushPanic() { fPanics.fetch_add(1); }
    void pushResetFlubs() { fFlubResets.fetch_add(1); }

    // ── The state the host keeps ────────────────────────────────────────────

    /** {"flue":1,"config":<the page's RouterConfig>}, or with "config":null before the page has sent one. */
    std::string state() const
    {
        const std::string json = configJson();
        return "{\"flue\":1,\"config\":" + (json.empty() ? std::string("null") : json) + "}";
    }

    /** The host restores a project: the same JSON as state(). Anything without a config object is ignored. */
    void restore(const char* text)
    {
        if (text == nullptr || text[0] == '\0')
            return;
        bool ok = false;
        const Json s = Json::parse(text, std::strlen(text), &ok);
        if (! ok || ! s.get("config").isObject())
            return;
        setConfig(s.get("config"));
        fStateVersion.fetch_add(1);              // an open page shows it
    }

    std::string configJson() const
    {
        const std::lock_guard<std::mutex> lock(fStateMutex);
        return fConfigJson;
    }

    // ── The page (its thread) ───────────────────────────────────────────────

    bool handle(const std::string& id, const Json& p, Shell& shell)
    {
        if (id == "uiReady") { pageReady(shell); return true; }
        if (id == "setConfig") { setConfig(p); fSeenVersion = fStateVersion.load(); return true; }
        if (id == "reset") { pushReset(); return true; }
        if (id == "panic") { pushPanic(); return true; }
        if (id == "resetFlubs") { pushResetFlubs(); return true; }
        if (id == "enkerliSaveFile")
        {
            std::string name = p.text("name", "flue capture");
            for (char& ch : name)
                if (ch == '/' || ch == '\\' || ch == ':') ch = '-';
            std::vector<uint8_t> bytes;
            if (! enkerli::base64Decode(p.text("b64"), bytes))
                return true;
            shell.saveFile(name, bytes);
            return true;
        }
        if (id == "log") return true;            // the page's errors (the JUCE build printed them in debug builds)
        return false;
    }

    /** One message off the suite's wire: "enkerli {"id":…,"payload":…}". */
    bool handleWire(const char* msg, size_t length, Shell& shell)
    {
        static const char prefix[] = "enkerli ";
        const size_t n = sizeof prefix - 1;
        if (length < n || std::memcmp(msg, prefix, n) != 0) return false;
        bool ok = false;
        const Json m = Json::parse(msg + n, length - n, &ok);
        if (! ok || ! m.get("id").isString()) return false;
        return handle(m.get("id").asString(), m.get("payload"), shell);
    }

    /** Often (every 10 ms, the page's idle): a tick about 30 times a second while the page is up. */
    void idle(Shell& shell)
    {
        if (! fReady)
            return;
        const double now = msNow();
        if (now - fLastTick < 1000.0 / 30.0)
            return;
        fLastTick = now;
        tick(shell, now);
    }

    /** The page went away (its window closed): stop filling the rings. */
    void pageClosed()
    {
        fListening.store(false);
        fReady = false;
    }

    /** The tick's payload, now (tests call it to read what the page would get). */
    void tick(Shell& shell, double now)
    {
        if (const int v = fStateVersion.load(); v != fSeenVersion)
        {   // the host restored a state while the page was open
            fSeenVersion = v;
            sendConfig(shell);
        }

        std::string ev = "[", fr = "[";
        char buf[96];
        fIn.drain([&](const InEvent& e) {
            std::snprintf(buf, sizeof buf, "%s[%.3f,%d", ev.size() > 1 ? "," : "", e.t, (int) e.b[0]);
            ev += buf;
            for (int i = 1; i < e.size; i++) { std::snprintf(buf, sizeof buf, ",%d", (int) e.b[i]); ev += buf; }
            ev += "]";
        });
        fFrames.drain([&](const FrameOut& f) {
            std::snprintf(buf, sizeof buf, "%s[%.3f,%.6g,%.6g]", fr.size() > 1 ? "," : "", f.t, (double) f.breath, (double) f.bendSemis);
            fr += buf;
        });
        ev += "]";
        fr += "]";

        const uint32_t sent = fSent.load();
        if (now - fRateAt >= 1000.0)
        {
            fRate = (int) (sent - fRateFrom);
            fRateFrom = sent;
            fRateAt = now;
        }

        std::string s;
        char sb[320];
        std::snprintf(sb, sizeof sb,
                      "{\"value\":%.6g,\"rawIn\":%.6g,\"bendIn\":%.6g,\"bendSemis\":%.6g,\"gateOpen\":%s,\"dropouts\":%u,\"suppressed\":%u}",
                      (double) fBreathOut.load(), (double) fRawIn.load(), (double) fBendIn.load(), (double) fBendSemis.load(),
                      fGateOpen.load() ? "true" : "false", (unsigned) fDropouts.load(), (unsigned) fSuppressed.load());
        s = sb;
        std::snprintf(sb, sizeof sb, "{\"now\":%.3f,\"ev\":", fNowMs.load());
        std::string payload = sb;
        payload += ev;
        payload += ",\"fr\":";
        payload += fr;
        payload += ",\"s\":";
        payload += s;
        std::snprintf(sb, sizeof sb, ",\"rate\":%d}", fRate);
        payload += sb;
        shell.emit("tick", payload);
    }

    bool listening() const { return fListening.load(); }
    const flue::Engine& engine() const { return fEngine; }   // (tests)

private:
    struct Sink : flue::Sink
    {
        FlueCore& core;
        MidiOut& out;
        Sink(FlueCore& c, MidiOut& o) : core(c), out(o) {}
        void midi(int pos, const uint8_t* d, int size) override { out.midi((uint32_t) (pos < 0 ? 0 : pos), d, (uint32_t) size); }
        void frame(double t, float breath, float semis) override
        {
            if (core.fListening.load(std::memory_order_relaxed))
                core.fFrames.push(FrameOut { t, breath, semis });
        }
        void input(double t, const uint8_t* d, int size) override
        {
            if (size > 3 || d[0] >= 0xF0 || ! core.fListening.load(std::memory_order_relaxed))
                return;                          // the page wants channel messages only
            InEvent e { t, { d[0], size > 1 ? d[1] : (uint8_t) 0, size > 2 ? d[2] : (uint8_t) 0 }, (uint8_t) size };
            core.fIn.push(e);
        }
    };

    static double msNow()
    {
        using namespace std::chrono;
        return duration<double, std::milli>(steady_clock::now().time_since_epoch()).count();
    }

    /** The page's config, from the page or a restored state: kept as JSON (the saved state), and given to the
     *  audio thread. (The JUCE build also told the host the project had changed; DPF has no call for that.) */
    void setConfig(const Json& config)
    {
        const wind_cfg c = toWind(config);
        {
            const std::lock_guard<std::mutex> lock(fStateMutex);
            fConfigJson = config.isObject() ? config.dump() : std::string();
        }
        pushConfig(c);
    }

    void sendConfig(Shell& shell)
    {
        const std::string json = configJson();
        shell.emit("config", json.empty() ? std::string("null") : json);
    }

    void pageReady(Shell& shell)
    {
        // (Again on a reload.) Throw away anything queued from before, then start listening.
        fListening.store(false);
        fIn.drain([](const InEvent&) {});
        fFrames.drain([](const FrameOut&) {});
        fReady = true;
        fSeenVersion = fStateVersion.load();
        sendConfig(shell);
        fListening.store(true);
    }

    void applyCommands(flue::Sink& sink)
    {
        // The newest config first, so a reset asked for after an edit acts on the edited engine. Never wait for
        // the lock: if the page holds it, the config lands next block.
        if (fConfigReady.load(std::memory_order_acquire))
        {
            std::unique_lock<std::mutex> lock(fConfigMutex, std::try_to_lock);
            if (lock.owns_lock() && fConfigReady.load(std::memory_order_relaxed))
            {
                const wind_cfg cfg = fPendingConfig;
                fConfigReady.store(false, std::memory_order_relaxed);
                lock.unlock();
                fEngine.applyConfig(cfg);
            }
        }
        const uint32_t resets = fResets.load(), panics = fPanics.load(), flubs = fFlubResets.load();
        if (resets != fResetsDone) { fResetsDone = resets; fEngine.reset(sink); }
        if (panics != fPanicsDone) { fPanicsDone = panics; fEngine.panic(sink); }
        if (flubs != fFlubsDone) { fFlubsDone = flubs; fEngine.resetFlubs(); }
    }

    flue::Engine fEngine;

    // Commands: the newest config, and counts of the others (each acted on once, however many came meanwhile).
    std::mutex fConfigMutex;
    wind_cfg fPendingConfig {};
    std::atomic<bool> fConfigReady { false };
    std::atomic<uint32_t> fResets { 0 }, fPanics { 0 }, fFlubResets { 0 };
    uint32_t fResetsDone = 0, fPanicsDone = 0, fFlubsDone = 0;   // the audio thread's

    // Readouts.
    Ring<InEvent, kRing> fIn;
    Ring<FrameOut, kRing> fFrames;
    std::atomic<bool> fListening { false };
    std::atomic<double> fNowMs { 0.0 };
    std::atomic<float> fRawIn { 0 }, fBreathOut { 0 }, fBendIn { 0 }, fBendSemis { 0 };
    std::atomic<bool> fGateOpen { true };
    std::atomic<uint32_t> fDropouts { 0 }, fSuppressed { 0 }, fSent { 0 };

    // The page's side (its thread).
    bool fReady = false;
    int fSeenVersion = 0;
    double fLastTick = 0.0, fRateAt = 0.0;
    uint32_t fRateFrom = 0;
    int fRate = 0;

    // The state.
    mutable std::mutex fStateMutex;
    std::string fConfigJson;
    std::atomic<int> fStateVersion { 0 };
};

} // namespace flueplug

#endif // FLUE_CORE_HPP_INCLUDED
