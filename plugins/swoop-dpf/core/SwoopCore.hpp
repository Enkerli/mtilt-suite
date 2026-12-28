// SPDX-License-Identifier: CC0-1.0
/*
 * Swoop's native side, without DPF (so tests/core_test.cpp can run it on its own).
 *
 * The page (apps/swoop) turns fingers, a pen or the keyboard into MPE; this side plays that MPE in one of the suite's
 * own voices and sends it on to the host:
 *
 *   one sound     for the ribbons and the pads alike (Alex, 2026-12-27: one sound, lighter on the CPU than the two it
 *                 had), a MenagerieCore (plugins/menagerie-dpf/core): any of Menagerie's engines, Clair's included,
 *                 played through its expressive player (MPE, bends of ±48), sample for sample what the page's worklet
 *                 plays in a browser. The page gives the ribbons and the pads channels of their own.
 *   MPE out       whatever the page sends out reaches the plugin's MIDI output, on the audio thread, in order
 *   the host's    notes held on the plugin's MIDI input are heard as a chord (a pitch-class mask and the lowest
 *   chords        note), which the page follows (it becomes the pad); they are neither played nor passed on
 *   the session   the page's own JSON (the chart, its sets, the ribbons' stability and layout, the sound and its
 *                 level), kept with the host's project
 *
 * Built with midiOnly (Swoop MIDI, the MIDI-effect version), it has no sound: it renders nothing, ignores the page's
 * sound messages, and says so to the page (swoopSession's midiOnly), which then shows no sound to choose.
 *
 * Messages, in the suite's "enkerli {id, payload}" wire:
 *
 *   swoopSound { id, payload }         a MenagerieCore message for the sound (menageriePreset, menagerieMidi,
 *                                      menagerieStop…); a `part`, from older pages, is ignored
 *   swoopOut { bytes }                 a message for the MIDI output
 *   swoopLevel { level }               the sound's level, 0–1
 *   swoopHello                         → swoopSession { session, hostChords, midiOnly }
 *   swoopKeep { session }              the page's session, to keep (its `group`, Swoop's Group for group takes, is
 *                                      read from it: SwoopTakes.hpp)
 *   and back, from idle():             swoopHeard { mask, bass } when the chord held on the input changes
 *                                      swoopSuite { bytes } for each of the suite's SysEx frames heard on the input
 *                                      (F0 7D 'E' 'K' …, packages/protocol: a shared progression, a bar plan with its
 *                                      next chord), which the page puts back together; other SysEx is ignored.
 *                                      Also each chord another piece leaves in the suite library folder
 *                                      (packages/library/native/SuiteChords.hpp: GloriArp, ProgGenie), made
 *                                      into the same chord message, for hosts that drop SysEx between plug-ins.
 *                                      swoopTakeAnswered { take, group, lanes } when Swoop added its part to a group take
 *                                      swoopTakeNote { text } when it read a keep call and added nothing, and why (each
 *                                      call is also a line in the suite library's logs/swoop.log)
 *
 * Notes held on channel 16, the suite's chord channel, are the chord when there are any (GloriArp's "Chords as notes
 * on 16", ProgGenie's chord-channel layout), so a pattern played on other channels doesn't blur it.
 *
 * Group takes: render() keeps a memory of what went out and Swoop's sound (SwoopTakes.hpp); answerCalls(), on a thread
 * of the plugin's own (not the page's, so the window needn't be open), adds Swoop's part to its group's takes.
 *
 * Messages arrive on the page's thread; render() runs on the audio thread and never allocates, locks or waits.
 */
#ifndef SWOOP_CORE_HPP_INCLUDED
#define SWOOP_CORE_HPP_INCLUDED

#include "../../menagerie-dpf/core/MenagerieCore.hpp"
#include "../../../packages/library/native/SuiteChords.hpp"
#include "SwoopTakes.hpp"

#include <array>
#include <chrono>
#include <ctime>
#include <map>
#include <vector>
#include <atomic>
#include <cstring>
#include <filesystem>
#include <fstream>
#include <memory>
#include <mutex>
#include <string>

namespace swoopplug {

using enkerli::Json;
using menagerieplug::HostMidi;
using menagerieplug::Shell;

/** One MIDI message for the output: up to three bytes. */
struct OutMidi { uint8_t d[3] {}; uint8_t n = 0; };
/** One of the suite's SysEx frames from the input (packages/protocol keeps them under 1 KB: 834 bytes at most). */
struct SuiteFrame { uint16_t n = 0; uint8_t d[1024] {}; };

/** One writer (the page's thread), one reader (the audio thread). */
template <typename T, uint32_t N>
struct Spsc
{
    T buf[N];
    std::atomic<uint32_t> head { 0 }, tail { 0 };
    bool push(const T& e)
    {
        const uint32_t h = head.load(std::memory_order_relaxed), nh = (h + 1) % N;
        if (nh == tail.load(std::memory_order_acquire)) return false;
        buf[h] = e; head.store(nh, std::memory_order_release); return true;
    }
    bool pop(T& e)
    {
        const uint32_t t = tail.load(std::memory_order_relaxed);
        if (t == head.load(std::memory_order_acquire)) return false;
        e = buf[t]; tail.store((t + 1) % N, std::memory_order_release); return true;
    }
};

class SwoopCore
{
public:
    explicit SwoopCore(double sampleRate = 48000, bool midiOnly = false)
        : fSound(new menagerieplug::MenagerieCore(sampleRate)), fMidiOnly(midiOnly),
          fTakes(new SwoopTakes(sampleRate, ! midiOnly))
    {
        fLevel.store(0.7f);
    }

    void setSampleRate(double sr) { fSound->setSampleRate(sr); fTakes->prepare(sr); }
    bool midiOnly() const { return fMidiOnly; }

    std::string sessionText() const { const std::lock_guard<std::mutex> lock(fMutex); return fSession; }
    void restoreSession(const std::string& text)
    {
        bool ok = false;
        const Json o = Json::parse(text, &ok);
        if (! ok || ! o.isObject()) return;
        { const std::lock_guard<std::mutex> lock(fMutex); fSession = text; fGroup = o.text("group"); }
        const Json lv = o.get("level");
        if (lv.isNumber()) setLevel(lv.asNumber());
        else if (lv.isObject()) setLevel(lv.number("lead", 0.7));   // a session from before the one sound
    }

    menagerieplug::MenagerieCore& sound() { return *fSound; }

    // ── The page's messages (the page's thread) ──────────────────────────────

    bool handle(const std::string& id, const Json& p, Shell& shell)
    {
        if (id == "swoopSound")
        {
            if (fMidiOnly) return true;   // no sound of its own
            return fSound->handle(p.text("id"), p.get("payload"), shell);
        }
        if (id == "swoopOut")
        {
            const auto bytes = p.get("bytes").items();
            if (bytes.empty() || bytes.size() > 3) return true;
            OutMidi m;
            m.n = uint8_t(bytes.size());
            for (size_t i = 0; i < bytes.size(); ++i) m.d[i] = uint8_t(int(bytes[i].asNumber()) & 0xff);
            if (m.d[0] < 0x80 || m.d[0] >= 0xf0) return true;   // channel messages only: nothing else is the page's to send
            fTakes->sent(m.d, m.n);
            if (! fOut.push(m)) fOutDropped.fetch_add(1);
            return true;
        }
        if (id == "swoopLevel") { setLevel(p.number("level", 0.7)); return true; }
        if (id == "swoopKeep")
        {
            const Json& session = p.get("session");
            const std::string text = session.dump();
            { const std::lock_guard<std::mutex> lock(fMutex); fSession = text; fGroup = session.text("group"); }
            return true;
        }
        if (id == "swoopHello")
        {
            Json o = Json::object();
            bool ok = false;
            const std::string s = sessionText();
            o.set("session", s.empty() ? Json() : Json::parse(s, &ok));
            o.set("hostChords", Json::boolean(true));
            o.set("midiOnly", Json::boolean(fMidiOnly));
            shell.emit("swoopSession", o.dump());
            fShownMask = -1;   // say what the input holds again, for a page that just opened
            return true;
        }
        // the library and files: as Menagerie's page asks them
        return fSound->handle(id, p, shell);
    }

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

    /** The page's thread, now and then: the chord held on the input, once it has settled, and the sounds' own news. */
    void idle(Shell& shell)
    {
        if (! fMidiOnly) fSound->idle(shell);
        // the group takes Swoop added its part to, since the last look
        {
            std::vector<std::string> said;
            { const std::lock_guard<std::mutex> lock(fMutex); said.swap(fAnswered); }
            for (const auto& a : said) shell.emit("swoopTakeAnswered", a);
            std::vector<std::string> notes;
            { const std::lock_guard<std::mutex> lock(fMutex); notes.swap(fNotes); }
            for (const auto& n : notes) shell.emit("swoopTakeNote", n);
        }
        // the suite's frames heard on the input, in order, for the page to put back together
        for (SuiteFrame* f = fFrame.get(); fFrames.pop(*f);)
        {
            Json bytes = Json::array();
            for (uint16_t i = 0; i < f->n; ++i) bytes.push(Json::number(f->d[i]));
            Json o = Json::object();
            o.set("bytes", bytes);
            shell.emit("swoopSuite", o.dump());
        }
        // the chords other pieces left in the suite library folder, ten times a second, as the same frames
        for (const auto& frame : sharedChordFrames())
        {
            Json bytes = Json::array();
            for (uint8_t b : frame) bytes.push(Json::number(b));
            Json o = Json::object();
            o.set("bytes", bytes);
            shell.emit("swoopSuite", o.dump());
        }
        const int mask = fHeldMask.load(std::memory_order_acquire), bass = fHeldBass.load(std::memory_order_acquire);
        const int key = (mask << 7) | (bass & 127);
        if (key != fSeen) { fSeen = key; fSteady = 0; return; }   // wait for a chord to settle (fingers land apart)
        if (++fSteady < 2 || key == fShownMask) return;
        fShownMask = key;
        if (mask == 0) return;   // letting go keeps the chord, as a pad does
        Json o = Json::object();
        o.set("mask", Json::number(mask));
        o.set("bass", Json::number(bass));
        shell.emit("swoopHeard", o.dump());
    }

    // ── The audio thread ─────────────────────────────────────────────────────

    /**
     * A block: the host's notes heard as a chord, the sound into L and R (mono, copied; silence when midiOnly, and
     * nothing at all when L is null, a MIDI effect with no outputs), and the page's MPE out through
     * `write(frame, data, size)` (returns false when the host takes no more this block).
     */
    template <typename Write>
    void render(float* L, float* R, uint32_t frames, const HostMidi* in, uint32_t inCount, Write&& write)
    {
        fTakes->begin(enkerli::suitechords::steadyNanos());
        for (uint32_t i = 0; i < inCount; ++i) hear(in[i].data, in[i].size);
        if (L && fMidiOnly) std::memset(L, 0, frames * sizeof(float));
        else if (L)
        {
            const float a = curve(fLevel.load(std::memory_order_relaxed));
            for (uint32_t at = 0; at < frames; at += kMaxFrames)
            {
                const uint32_t n = std::min<uint32_t>(frames - at, kMaxFrames);
                fSound->render(fA.data(), nullptr, n, nullptr, 0);
                for (uint32_t i = 0; i < n; ++i) L[at + i] = fA[i] * a;
            }
        }
        if (L && R && R != L) std::memcpy(R, L, frames * sizeof(float));
        // Whatever doesn't fit this block waits for the next, in order.
        if (fWaiting.n == 0) fOut.pop(fWaiting);
        while (fWaiting.n)
        {
            if (! write(0, fWaiting.d, fWaiting.n)) break;
            fTakes->played(fWaiting.d, fWaiting.n);
            fWaiting.n = 0;
            fOut.pop(fWaiting);
        }
        fTakes->end(L && ! fMidiOnly ? L : nullptr, frames);
    }

    // ── Group takes (a thread of the plugin's own, never the audio thread) ───────────────────────────────────

    /**
     * Answers the calls `watcher` hasn't seen yet with Swoop's part (SwoopTakes.hpp), as `name` ("Swoop", "Swoop
     * MIDI") and plugin `instance`. Returns how many it answered. Calls read with no Group set are passed over: setting
     * one later doesn't answer them.
     */
    int answerCalls(enkerli::takes::CallWatcher& watcher, const std::string& name, const std::string& instance)
    {
        const auto calls = watcher.fresh();
        SwoopTakes::Me me;
        {
            const std::lock_guard<std::mutex> lock(fMutex);
            me.group = fGroup; me.session = fSession;
        }
        me.name = name; me.instance = instance;
        int answered = 0;
        for (const auto& c : calls)
        {
            const Json a = fTakes->answer(c, me);
            // what Swoop made of each call, in the suite library's logs/swoop.log and as a word to the page
            const std::string said = a.has("passed") ? "passed it over: " + a.text("passed")
                                   : a.has("skipped") ? "added nothing: " + a.text("skipped")
                                   : a.has("error") ? "couldn't add its part: " + a.text("error")
                                   : "added its part (" + std::to_string(a.get("lanes").size()) + " lanes)";
            log(instance + " call " + c.id.substr(0, 8) + " from " + c.piece + " (group " + (c.groupName.empty() ? "none" : c.groupName)
                + ", take " + c.take.filename().string() + "): " + said);
            if (a.has("passed") || a.has("skipped") || a.has("error"))
            {
                Json n = Json::object();
                n.set("text", Json::string((c.groupName.empty() ? std::string("A take") : c.groupName + "'s take") + ": Swoop " + said));
                const std::lock_guard<std::mutex> lock(fMutex);
                if (fNotes.size() < 16) fNotes.push_back(n.dump());
            }
            if (a.has("passed") || a.has("skipped") || a.has("error")) continue;
            ++answered;
            Json o = Json::object();
            o.set("take", Json::string(c.take.filename().string()));
            o.set("group", Json::string(c.groupName.empty() ? c.groupId : c.groupName));
            Json kinds = Json::array();
            for (const auto& l : a.get("lanes").items()) kinds.push(Json::string(l.text("kind")));
            o.set("lanes", kinds);
            const std::lock_guard<std::mutex> lock(fMutex);
            if (fAnswered.size() < 16) fAnswered.push_back(o.dump());
        }
        return answered;
    }

    std::string groupName() const { const std::lock_guard<std::mutex> lock(fMutex); return fGroup; }

    /** A line in the suite library's logs/swoop.log (any thread but the audio thread), kept under 256 KB. */
    static void log(const std::string& line)
    {
        static std::mutex m;
        const std::lock_guard<std::mutex> lock(m);
        const auto lib = enkerli::suitelib::libraryDir();
        if (lib.empty()) return;
        std::error_code ec;
        const auto dir = lib / "logs";
        std::filesystem::create_directories(dir, ec);
        const auto f = dir / "swoop.log";
        if (std::filesystem::file_size(f, ec) > 256 * 1024 && ! ec) std::filesystem::rename(f, dir / "swoop.old.log", ec);
        std::ofstream out(f, std::ios::app);
        if (out) out << enkerli::takes::isoNow() << " " << line << "\n";
    }
    SwoopTakes& takes() { return *fTakes; }

    /** The chord another piece last left in the suite library folder, as the suite's frames, when it changed since the
        last look (at most ten looks a second); none otherwise. The page's thread. */
    std::vector<std::vector<uint8_t>> sharedChordFrames()
    {
        std::vector<std::vector<uint8_t>> out;
        const int64_t now = enkerli::suitechords::steadyNanos();
        if (now - fSharedLooked < 100'000'000) return out;
        fSharedLooked = now;
        for (const auto& c : enkerli::suitechords::recent(10.0))   // newest change first
        {
            if (! c.playing || c.symbol.empty()) continue;
            if (fSharedFrom == c.instance && fSharedAt == c.at) break;   // already passed on
            fSharedFrom = c.instance; fSharedAt = c.at;
            Json body = Json::object();
            body.set("symbol", Json::string(c.symbol));
            if (c.pcs > 0) body.set("pcs", Json::number(c.pcs));
            if (c.root >= 0) body.set("root", Json::number(c.root));
            if (! c.next.empty()) body.set("next", Json::string(c.next));
            Json m = Json::object();
            m.set("protocol", Json::string("enkerli-suite"));
            m.set("v", Json::number(1));
            m.set("id", Json::string("swoop-shared-chord-" + std::to_string(++fSharedCount)));
            m.set("from", Json::string(c.from.empty() ? "gloriarp" : c.from));
            m.set("to", Json::string("*"));
            m.set("sentAt", Json::string(isoNow()));
            m.set("type", Json::string("chord"));
            m.set("body", body);
            out.push_back(frameOf(m.dump(), (int) (fSharedCount & 0x3fff)));
            break;
        }
        return out;
    }

    /** One frame of the suite's SysEx (packages/protocol): F0 7D 45 4B 01, id, index 0, total 1, pack7(text), F7. */
    static std::vector<uint8_t> frameOf(const std::string& text, int id)
    {
        std::vector<uint8_t> f { 0xf0, 0x7d, 0x45, 0x4b, 1, uint8_t((id >> 7) & 127), uint8_t(id & 127), 0, 0, 0, 1 };
        for (size_t g = 0; g < text.size(); g += 7)
        {
            const size_t n = std::min<size_t>(7, text.size() - g);
            uint8_t msb = 0;
            for (size_t i = 0; i < n; ++i) if (uint8_t(text[g + i]) & 0x80) msb |= uint8_t(1 << i);
            f.push_back(msb);
            for (size_t i = 0; i < n; ++i) f.push_back(uint8_t(text[g + i]) & 0x7f);
        }
        f.push_back(0xf7);
        return f;
    }

    /** For tests and the host's display: the chord held on the input (a mask) and messages dropped (the ring full). */
    int heldMask() const { return fHeldMask.load(); }
    uint32_t outDropped() const { return fOutDropped.load(); }

    static constexpr uint32_t kMaxFrames = 4096;

private:
    std::unique_ptr<menagerieplug::MenagerieCore> fSound;
    const bool fMidiOnly;
    std::atomic<float> fLevel;
    Spsc<OutMidi, 4096> fOut;
    Spsc<SuiteFrame, 9> fFrames;                                       // eight frames waiting at most
    std::unique_ptr<SuiteFrame> fFrame { new SuiteFrame() };           // the page's thread's copy of one
    OutMidi fWaiting;
    std::atomic<uint32_t> fOutDropped { 0 };
    std::array<float, kMaxFrames> fA {};

    // the host's chord: notes held per key (and on channel 16 alone), the mask and lowest note from them
    std::array<uint8_t, 128> fHeld {}, fHeld16 {};
    // the suite library folder's chords (the page's thread)
    int64_t fSharedLooked = 0, fSharedAt = 0;
    std::string fSharedFrom;
    uint32_t fSharedCount = 0;
    static std::string isoNow()
    {
        const auto t = std::chrono::system_clock::to_time_t(std::chrono::system_clock::now());
        std::tm g {};
#if defined(_WIN32)
        gmtime_s(&g, &t);
#else
        gmtime_r(&t, &g);
#endif
        char b[32];
        std::strftime(b, sizeof b, "%Y-%m-%dT%H:%M:%SZ", &g);
        return b;
    }
    SuiteFrame fFrameIn;                                               // the audio thread's copy of one
    std::atomic<int> fHeldMask { 0 }, fHeldBass { 0 };
    int fSeen = 0, fSteady = 0, fShownMask = -1;

    std::unique_ptr<SwoopTakes> fTakes;
    mutable std::mutex fMutex;
    std::string fSession, fGroup;
    std::vector<std::string> fAnswered;   // for the page: the takes Swoop added its part to
    std::vector<std::string> fNotes;      // for the page: what Swoop made of a call it didn't answer

    void setLevel(double v) { fLevel.store(float(std::max(0.0, std::min(1.0, v)))); }
    static float curve(float v) { return v * v * 1.6f; }   // as the page's gain in a browser (apps/swoop/app.js)

    void hear(const uint8_t* d, uint32_t size)
    {
        if (size < 1) return;
        if (d[0] == 0xf0)
        {
            // the suite's frames only (manufacturer 7D, "EK"), whole and within size; a full queue drops the frame
            if (size < 6 || size > sizeof(SuiteFrame::d) || d[1] != 0x7d || d[2] != 0x45 || d[3] != 0x4b || d[size - 1] != 0xf7) return;
            fFrameIn.n = uint16_t(size);
            std::memcpy(fFrameIn.d, d, size);
            fFrames.push(fFrameIn);
            return;
        }
        const int kind = d[0] & 0xf0;
        const bool on16 = (d[0] & 0x0f) == 15;
        if (kind == 0x90 && size >= 3 && d[2] > 0)
        {
            if (fHeld[d[1] & 127] < 255) fHeld[d[1] & 127]++;
            if (on16 && fHeld16[d[1] & 127] < 255) fHeld16[d[1] & 127]++;
        }
        else if ((kind == 0x80 && size >= 2) || (kind == 0x90 && size >= 3 && d[2] == 0))
        {
            if (fHeld[d[1] & 127]) fHeld[d[1] & 127]--;
            if (on16 && fHeld16[d[1] & 127]) fHeld16[d[1] & 127]--;
        }
        else if (kind == 0xb0 && size >= 3 && (d[1] == 123 || d[1] == 120)) { fHeld.fill(0); fHeld16.fill(0); }
        else return;
        // channel 16's notes are the chord when any are held there; else every note held
        bool any16 = false;
        for (int k = 0; k < 128 && ! any16; ++k) any16 = fHeld16[k] != 0;
        const auto& from = any16 ? fHeld16 : fHeld;
        int mask = 0, bass = -1;
        for (int k = 0; k < 128; ++k) if (from[k]) { mask |= 1 << (k % 12); if (bass < 0) bass = k % 12; }
        fHeldMask.store(mask, std::memory_order_release);
        fHeldBass.store(bass < 0 ? 0 : bass, std::memory_order_release);
    }
};

} // namespace swoopplug

#endif
