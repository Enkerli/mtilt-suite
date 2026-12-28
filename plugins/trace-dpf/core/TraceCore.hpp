/*
 * Trace's native side, without DPF (so tests/core_test.cpp can run it on its own).
 *
 * The page traces (packages/trace, in the page's own JavaScript). This side passes the host's audio through
 * untouched, records it when the page asks (so a track can be traced where it sits in the host), keeps the
 * last traced curve with the host's project, and does what a page can't do for itself:
 *
 *   the session             traceHello                         → traceSession { curve, takeSeconds }
 *   keeping the curve       traceRemember { state }            (the page's JSON: name, preset, hear, curve)
 *   listening to the track  traceListen { on: true }           starts recording what reaches the plug-in
 *                           traceListen { on: false }          stops, then → traceTake (as below)
 *                           traceSendTake                      the last recording again → traceTake
 *                           traceTake { sampleRate, frames, index, count, b64 }   the recording, mono,
 *                                                              32-bit float, in pieces of 10 seconds
 *   the input level         traceLevel { peak, rms }           (from idle(), at most 20 times a second, and
 *                                                              only when it moves): what reaches the plug-in,
 *                                                              in dBFS (-100 for silence), peak and RMS since
 *                                                              the last report, for the status row's meter
 *   files                   enkerliSaveFile { name, b64 }      a save dialog (CSV, JSON, MIDI, SVG)
 *                           enkerliOpenFile { patterns }       → fileOpened { name, b64 } (a recording)
 *   the suite library       enkerliLibraryList / Load / Save   (LibraryMessages.hpp, as every DPF shell)
 *   the takes               enkerliTakeImport and the others   (TakeMessages.hpp): "Keep as a take" writes
 *                                                              the line (MPE MIDI, recording, curve) where
 *                                                              the Take Player finds it
 *
 * Messages arrive on the page's thread; render() runs on the audio thread and never allocates, locks or
 * waits: the recording buffer is made on the page's thread before recording starts, and the audio thread
 * only writes into it while a flag says so. The input level is two lock-free atomics the audio thread raises
 * (peak) or adds to (squares, frames) and the page's thread takes in idle().
 */
#ifndef TRACE_CORE_HPP_INCLUDED
#define TRACE_CORE_HPP_INCLUDED

#include "../../consort-dpf/core/Json.hpp"
#include "../../consort-dpf/core/LibraryMessages.hpp"
#include "../../consort-dpf/core/TakeMessages.hpp"

#include <algorithm>
#include <atomic>
#include <chrono>
#include <cmath>
#include <cstring>
#include <mutex>
#include <string>
#include <thread>
#include <vector>

namespace traceplug {

using enkerli::Json;

/** What the core asks of its shell (the DPF plugin, or a test). */
struct Shell
{
    virtual ~Shell() {}
    virtual void emit(const char* id, const std::string& payloadJson) = 0;
    virtual void saveFile(const std::string& name, const std::vector<uint8_t>& bytes) = 0;
    virtual void openFile(const std::string& patterns) = 0;
};

class TraceCore
{
public:
    /** The longest recording kept: five minutes. */
    static constexpr double kMaxSeconds = 300.0;
    /** Seconds of audio per traceTake message. */
    static constexpr double kPieceSeconds = 10.0;
    /** The quietest level reported, in dBFS: anything below reads as silence. */
    static constexpr double kFloorDb = -100.0;
    /** The shortest time between two traceLevel messages. */
    static constexpr std::chrono::milliseconds kLevelEvery { 50 };

    explicit TraceCore(double sampleRate = 48000) : fRate(sampleRate) {}

    /** Not while render() may run (DPF calls it with the plugin deactivated). */
    void setSampleRate(double sr) { fRate = sr; }
    double sampleRate() const { return fRate; }

    // ── The session the host keeps ──────────────────────────────────────────

    std::string curveState() const { const std::lock_guard<std::mutex> lock(fMutex); return fCurve; }
    void restoreCurve(const std::string& text) { const std::lock_guard<std::mutex> lock(fMutex); fCurve = text; }

    bool listening() const { return fArmed.load(); }
    double takeSeconds() const { const std::lock_guard<std::mutex> lock(fMutex); return fTakeRate > 0 ? double(fTake.size()) / fTakeRate : 0; }

    // ── The page's messages (the page's thread) ──────────────────────────────

    bool handle(const std::string& id, const Json& p, Shell& shell)
    {
        if (id == "traceHello")
        {
            Json o = Json::object();
            const std::string c = curveState();
            o.set("curve", c.empty() ? Json() : Json::string(c));
            o.set("takeSeconds", Json::number(std::round(takeSeconds() * 1000) / 1000));
            o.set("listening", Json::boolean(listening()));
            o.set("sampleRate", Json::number(fRate));
            shell.emit("traceSession", o.dump());
            // a page that has just opened: forget what came while none was open, and send it the next level
            double peak, rms; takeLevel(peak, rms);
            fSentPeak = fSentRms = 1;
            return true;
        }
        if (id == "traceRemember") { restoreCurve(p.text("state")); return true; }
        if (id == "traceListen")
        {
            if (p.flag("on", false)) startListening();
            else { stopListening(); sendTake(shell); }
            return true;
        }
        if (id == "traceSendTake") { sendTake(shell); return true; }
        if (id == "enkerliSaveFile")
        {
            std::vector<uint8_t> bytes;
            if (enkerli::base64Decode(p.text("b64"), bytes)) shell.saveFile(plainName(p.text("name", "trace")), bytes);
            return true;
        }
        if (id == "enkerliOpenFile") { shell.openFile(p.text("patterns", "*")); return true; }
        if (enkerli::suitelib::handleLibraryMessage(id, p, shell)) return true;
        if (enkerli::takes::handleTakeMessage(id, p, shell)) return true;
        return false;
    }

    /** "enkerli {"id":…, "payload":…}", as the page posts it. */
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

    /** Make the buffer (here, on the page's thread), then let the audio thread write into it. */
    void startListening()
    {
        stopListening();
        const size_t cap = size_t(kMaxSeconds * fRate);
        fBuffer.assign(cap, 0.f);
        fWritten.store(0);
        fBufferRate = fRate;
        fArmed.store(true);
    }

    /** Stop writing, wait for a block in flight to finish, and keep what was recorded as the take. */
    void stopListening()
    {
        if (! fArmed.exchange(false)) return;
        while (fWriting.load()) std::this_thread::sleep_for(std::chrono::microseconds(200));
        const size_t n = std::min(fWritten.load(), fBuffer.size());
        std::vector<float> take(fBuffer.begin(), fBuffer.begin() + long(n));
        std::vector<float>().swap(fBuffer);
        const std::lock_guard<std::mutex> lock(fMutex);
        fTake.swap(take);
        fTakeRate = fBufferRate;
    }

    /** The last take, in pieces: { sampleRate, frames, index, count, b64 } each. An empty take sends one empty piece. */
    void sendTake(Shell& shell)
    {
        std::vector<float> take;
        double rate;
        {
            const std::lock_guard<std::mutex> lock(fMutex);
            take = fTake; rate = fTakeRate > 0 ? fTakeRate : fRate;
        }
        const size_t piece = std::max<size_t>(1, size_t(kPieceSeconds * rate));
        const size_t count = take.empty() ? 1 : (take.size() + piece - 1) / piece;
        for (size_t i = 0; i < count; ++i)
        {
            const size_t a = i * piece, b = std::min(take.size(), a + piece);
            std::vector<uint8_t> bytes((b > a ? b - a : 0) * 4);
            for (size_t k = a; k < b; ++k)
            {
                uint32_t u; std::memcpy(&u, &take[k], 4);
                const size_t at = (k - a) * 4;
                bytes[at] = uint8_t(u); bytes[at + 1] = uint8_t(u >> 8); bytes[at + 2] = uint8_t(u >> 16); bytes[at + 3] = uint8_t(u >> 24);
            }
            Json o = Json::object();
            o.set("sampleRate", Json::number(rate));
            o.set("frames", Json::number(double(take.size())));
            o.set("index", Json::number(double(i)));
            o.set("count", Json::number(double(count)));
            o.set("b64", Json::string(enkerli::base64Encode(bytes.data(), bytes.size())));
            shell.emit("traceTake", o.dump());
        }
    }

    // ── The input level (the page's thread) ──────────────────────────────────

    /** Linear amplitude to dBFS, floored at kFloorDb. */
    static double toDb(double a) { return a > 0 ? std::max(kFloorDb, 20.0 * std::log10(a)) : kFloorDb; }

    /** What reached the plug-in since the last call, in dBFS: { peak, rms }; resets the measure. */
    void takeLevel(double& peakDb, double& rmsDb)
    {
        const float peak = fPeak.exchange(0.f);
        const double squares = fSquares.exchange(0.0);
        const uint32_t frames = fFrames.exchange(0);
        double rms = frames > 0 ? std::sqrt(std::max(0.0, squares) / double(frames)) : 0.0;
        if (rms > double(peak)) rms = double(peak); // the two are taken one after the other: keep them in order
        peakDb = std::round(toDb(peak) * 10) / 10;
        rmsDb = std::round(toDb(rms) * 10) / 10;
    }

    /** Send traceLevel if the level moved by half a decibel or more since the last one (silence: once). */
    void sendLevel(Shell& shell)
    {
        double peak, rms;
        takeLevel(peak, rms);
        if (std::fabs(peak - fSentPeak) < 0.5 && std::fabs(rms - fSentRms) < 0.5) return;
        fSentPeak = peak; fSentRms = rms;
        Json o = Json::object();
        o.set("peak", Json::number(peak));
        o.set("rms", Json::number(rms));
        shell.emit("traceLevel", o.dump());
    }

    /** The page's thread, every few milliseconds while the page is open: the level, at most every kLevelEvery. */
    void idle(Shell& shell)
    {
        const auto now = std::chrono::steady_clock::now();
        if (now - fLevelAt < kLevelEvery) return;
        fLevelAt = now;
        sendLevel(shell);
    }

    static std::string plainName(std::string name)
    {
        for (char& c : name) if (c == '/' || c == '\\' || c == ':' || c == '\0') c = '-';
        while (! name.empty() && name[0] == '.') name.erase(0, 1);
        return name.empty() ? std::string("trace") : name.substr(0, 160);
    }

    static std::string fileOpenedPayload(const std::string& name, const std::vector<uint8_t>& bytes)
    {
        Json o = Json::object();
        o.set("name", Json::string(name));
        o.set("b64", Json::string(enkerli::base64Encode(bytes.data(), bytes.size())));
        return o.dump();
    }

    // ── The audio thread ─────────────────────────────────────────────────────

    /** Pass the block through (inL/inR may equal outL/outR), measure its level and, while listening, record its mono mix. */
    void render(const float* inL, const float* inR, float* outL, float* outR, uint32_t frames)
    {
        measure(inL, inR, frames);
        // fWriting and fArmed are sequentially consistent (the default): the page's thread stores fArmed then
        // reads fWriting, this thread stores fWriting then reads fArmed, so one of them always sees the other.
        if (fArmed.load())
        {
            fWriting.store(true);
            if (fArmed.load())
            {
                size_t w = fWritten.load(std::memory_order_relaxed);
                const size_t cap = fBuffer.size();
                for (uint32_t i = 0; i < frames && w < cap; ++i, ++w)
                {
                    const float l = inL ? inL[i] : 0.f, r = inR ? inR[i] : l;
                    fBuffer[w] = 0.5f * (l + r);
                }
                fWritten.store(w, std::memory_order_release);
            }
            fWriting.store(false);
        }
        if (outL && outL != inL) { if (inL) std::memcpy(outL, inL, frames * sizeof(float)); else std::memset(outL, 0, frames * sizeof(float)); }
        if (outR && outR != inR) { if (inR) std::memcpy(outR, inR, frames * sizeof(float)); else if (inL) std::memcpy(outR, inL, frames * sizeof(float)); else std::memset(outR, 0, frames * sizeof(float)); }
    }

private:
    /** The audio thread: raise the peak, add the block's squares (the mean of both channels) and frames. */
    void measure(const float* inL, const float* inR, uint32_t frames)
    {
        if (inL == nullptr || frames == 0) return;
        float peak = 0.f;
        double squares = 0.0;
        for (uint32_t i = 0; i < frames; ++i)
        {
            const float l = inL[i], r = inR ? inR[i] : l;
            peak = std::max(peak, std::max(std::fabs(l), std::fabs(r)));
            squares += 0.5 * (double(l) * l + double(r) * r);
        }
        if (! std::isfinite(peak) || ! std::isfinite(squares)) return; // a broken block says nothing about the level
        float was = fPeak.load(std::memory_order_relaxed);
        while (peak > was && ! fPeak.compare_exchange_weak(was, peak, std::memory_order_relaxed)) {}
        double sum = fSquares.load(std::memory_order_relaxed);
        while (! fSquares.compare_exchange_weak(sum, sum + squares, std::memory_order_relaxed)) {}
        fFrames.fetch_add(frames, std::memory_order_relaxed);
    }

    double fRate = 48000, fBufferRate = 48000;
    std::vector<float> fBuffer;                 // written by the audio thread only while fArmed
    std::atomic<size_t> fWritten { 0 };
    std::atomic<bool> fArmed { false }, fWriting { false };
    mutable std::mutex fMutex;                  // the take and the curve (page's thread, state calls)
    std::vector<float> fTake;
    double fTakeRate = 0;
    std::string fCurve;

    std::atomic<float> fPeak { 0.f };           // raised by the audio thread, taken by takeLevel()
    std::atomic<double> fSquares { 0.0 };
    std::atomic<uint32_t> fFrames { 0 };
    static_assert(std::atomic<float>::is_always_lock_free && std::atomic<double>::is_always_lock_free,
                  "the level's atomics must be lock-free on the audio thread");
    double fSentPeak = 1, fSentRms = 1;         // the last traceLevel sent (1: none yet, so the first is sent)
    std::chrono::steady_clock::time_point fLevelAt {};
};

} // namespace traceplug

#endif
