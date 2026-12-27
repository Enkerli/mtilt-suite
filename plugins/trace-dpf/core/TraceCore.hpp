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
 *   files                   enkerliSaveFile { name, b64 }      a save dialog (CSV, JSON, MIDI, SVG)
 *                           enkerliOpenFile { patterns }       → fileOpened { name, b64 } (a recording)
 *   the suite library       enkerliLibraryList / Load / Save   (LibraryMessages.hpp, as every DPF shell)
 *   the takes               enkerliTakeImport and the others   (TakeMessages.hpp): "Keep as a take" writes
 *                                                              the line (MPE MIDI, recording, curve) where
 *                                                              the Take Player finds it
 *
 * Messages arrive on the page's thread; render() runs on the audio thread and never allocates, locks or
 * waits: the recording buffer is made on the page's thread before recording starts, and the audio thread
 * only writes into it while a flag says so.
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

    /** Pass the block through (inL/inR may equal outL/outR) and, while listening, record its mono mix. */
    void render(const float* inL, const float* inR, float* outL, float* outR, uint32_t frames)
    {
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
    double fRate = 48000, fBufferRate = 48000;
    std::vector<float> fBuffer;                 // written by the audio thread only while fArmed
    std::atomic<size_t> fWritten { 0 };
    std::atomic<bool> fArmed { false }, fWriting { false };
    mutable std::mutex fMutex;                  // the take and the curve (page's thread, state calls)
    std::vector<float> fTake;
    double fTakeRate = 0;
    std::string fCurve;
};

} // namespace traceplug

#endif
