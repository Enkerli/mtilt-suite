/*
 * Progression Studio's native side, without DPF (so tests/core_test.cpp can drive the same code a host does).
 * A port of the JUCE build's ProgressionStudioProcessor and ProgressionStudioEditor
 * (Enkerli/progression-studio-plugin, Source/), message for message, on Consort's DPF parts:
 *
 *   - plays the progression the page voiced as a host-synced looping clip (ClipScheduler, Consort's): the host's
 *     play button is the play button, tempo changes followed; the clip is saved with the session, so a project
 *     plays with the window closed;
 *   - passes the host's MIDI through and hands the page the notes played in (chord input), as "midiNotes";
 *   - keeps the page's state (key, engine, seed, curation profile) in the session, in the JUCE build's format:
 *       { "sessionFormat": 2, "ui": <the page's state>, "clip": <the clip it last scheduled> }
 *     and reads the older format too (the page's JSON alone, no clip);
 *   - saves and opens files through native dialogs, and saves its progressions in the suite library (its own items
 *     only, as the JUCE build).
 *
 *   page → shell   uiReady, enkerliSetClip { notes, lengthBeats, loop }, enkerliClearClip, enkerliState <state>,
 *                  enkerliSaveFile { name, b64 }, enkerliOpenFile { patterns }, enkerliLibrarySave { file, text }
 *   shell → page   state <state> (on uiReady, when there is one), runtime, transport { bpm, playing, beat } (10 a
 *                  second), midiNotes { notes: [{ note, velocity, on }] }, fileOpened { name, b64 },
 *                  enkerliLibrarySaved { file, ok, error? }
 *
 * Threads: the page's messages, the session and the idle come from non-real-time threads (one lock between them);
 * process() is the audio thread's and never locks, allocates or frees.
 */
#ifndef PROGGENIE_CORE_HPP_INCLUDED
#define PROGGENIE_CORE_HPP_INCLUDED

#include "../../consort-dpf/core/ClipScheduler.hpp"
#include "../../consort-dpf/core/SuiteCues.hpp"
#include "../../consort-dpf/core/ChordShare.hpp"
#include "../../consort-dpf/core/Json.hpp"
#include "../../consort-dpf/core/LibraryMessages.hpp"

#include <array>
#include <atomic>
#include <cstring>
#include <mutex>
#include <string>
#include <vector>

namespace proggenie {

using enkerli::Json;

/** What the core asks of the shell it runs in. Called on the thread that delivered the message. */
class Shell
{
public:
    virtual ~Shell() {}
    virtual void emit(const char* id, const std::string& payloadJson) = 0;
    virtual void saveFile(const std::string& name, const std::vector<uint8_t>& bytes) = 0;
    virtual void openFile(const std::string& patterns) = 0;
    /** The runtime facts for the page's "runtime" message (wrapper, memory…), as a JSON object. */
    virtual Json runtime() = 0;
};

/** A MIDI message coming in, as the shell got it from the host. */
struct InEvent
{
    uint32_t frame;
    uint8_t data[3];
    uint8_t size;
};

class ProgGenieCore
{
public:
    struct NoteIn { int note; int velocity; bool on; };

    // ── The page's messages (non-real-time) ────────────────────────────────

    bool handle(const std::string& id, const Json& p, Shell& shell)
    {
        if (id == "uiReady")
        {
            fPageReady = true;
            const std::string s = uiStateJson();
            if (s != "null")
                shell.emit("state", s);
            shell.emit("runtime", shell.runtime().dump());
            return true;
        }
        if (id == "enkerliSetClip") { setClip(p); return true; }
        if (id == "enkerliClearClip") { clearClip(); return true; }
        if (id == "enkerliState") { storeUiState(p); return true; }
        if (id == "enkerliSaveFile")
        {
            std::string name = p.text("name", "export.bin");
            for (char& c : name)
                if (c == '/' || c == '\\' || c == ':')
                    c = '-';
            std::vector<uint8_t> bytes;
            if (enkerli::base64Decode(p.text("b64"), bytes))
                shell.saveFile(name, bytes);
            return true;
        }
        if (id == "enkerliOpenFile") { shell.openFile(p.text("patterns", "*")); return true; }
        if (id == "enkerliLibrarySave") { shell.emit("enkerliLibrarySaved", librarySave(p)); return true; }
        if (id == "log") return true;
        return false;
    }

    /** "enkerli {"id":…, "payload":…}", as the page's DPF backend posts it (juceBridge.js). */
    bool handleWire(const char* msg, size_t length, Shell& shell)
    {
        static const char prefix[] = "enkerli ";
        const size_t n = sizeof prefix - 1;
        if (length < n || std::memcmp(msg, prefix, n) != 0)
            return false;
        bool ok = false;
        const Json m = Json::parse(msg + n, length - n, &ok);
        if (! ok || ! m.get("id").isString())
            return false;
        return handle(m.get("id").asString(), m.get("payload"), shell);
    }

    /** enkerliLibrarySaved { file, ok, error? }: one new item in the suite library, and only Progression Studio's
        own (an item envelope that says app "proggenie"), as the JUCE build's save(v, "proggenie"). The page asks for
        nothing else of the library, and the JUCE build answered nothing else. */
    static std::string librarySave(const Json& p)
    {
        const std::string file = p.text("file"), text = p.text("text");
        const auto fail = [&](const std::string& why)
        {
            Json o = Json::object();
            o.set("file", Json::string(file));
            o.set("ok", Json::boolean(false));
            o.set("error", Json::string(why));
            return o.dump();
        };
        if (! enkerli::suitelib::safeFileName(file))
            return fail("not a library file name");
        bool ok = false;
        const Json item = Json::parse(text, &ok);
        if (! ok || item.text("envelope") != "enkerli-library-item")
            return fail("not a library item");
        if (item.text("app") != kLibraryApp)
            return fail(std::string("not a library item from ") + kLibraryApp);
        return enkerli::suitelib::saveJson(file, text);
    }

    static constexpr const char* kLibraryApp = "proggenie";

    static std::string fileOpenedPayload(const std::string& name, const std::vector<uint8_t>& bytes)
    {
        Json o = Json::object();
        o.set("name", Json::string(name));
        o.set("b64", Json::string(enkerli::base64Encode(bytes.data(), bytes.size())));
        return o.dump();
    }

    void pageClosed() { fPageReady = false; }

    /** About 10 times a second while the page is up: transport, the notes played in, and runtime every ~2 s. */
    void idle(Shell& shell)
    {
        reclaim();
        if (! fPageReady)
        {
            drainNotes(nullptr);              // nobody to hand them to: don't let them pile up
            return;
        }
        shell.emit("transport", transportJson());
        if (++fRuntimeTick % 20 == 0)
            shell.emit("runtime", shell.runtime().dump());
        std::string notes;
        if (drainNotes(&notes))
            shell.emit("midiNotes", notes);
    }

    // ── The session ────────────────────────────────────────────────────────

    std::string sessionState() const
    {
        const std::lock_guard<std::mutex> lock(fMutex);
        std::string s = "{\"sessionFormat\":2,\"ui\":";
        s += fUiState.dump();
        s += ",\"clip\":";
        s += fClip.dump();
        s += "}";
        return s;
    }

    /** A session from the host: this build's (and the JUCE build's), or the older page JSON alone. */
    void restoreSession(const std::string& text)
    {
        if (text.find_first_not_of(" \t\r\n") == std::string::npos)
            return;                           // nothing to restore: keep what's here
        bool ok = false;
        const Json s = Json::parse(text, &ok);
        const std::lock_guard<std::mutex> lock(fMutex);
        if (ok && s.isObject() && s.has("sessionFormat"))
        {
            const Json& ui = s.get("ui");
            fUiState = ui.isObject() || ui.isArray() ? ui : Json();
            fClip = s.get("clip").isObject() ? s.get("clip") : Json();
        }
        else
        {
            // Before the clip was kept: the page's state alone (as text the page parses), no clip.
            fUiState = ok ? s : Json();
            fClip = Json();
        }
        if (fClip.isObject())
            playClip(fClip);
        else
            fScheduler.clear();
    }

    std::string uiStateJson() const
    {
        const std::lock_guard<std::mutex> lock(fMutex);
        return fUiState.dump();
    }

    bool hasClip() const
    {
        const std::lock_guard<std::mutex> lock(fMutex);
        return fClip.isObject();
    }

    void setClip(const Json& clip)
    {
        const std::lock_guard<std::mutex> lock(fMutex);
        fClip = clip.isObject() ? clip : Json();
        if (fClip.isObject())
            playClip(fClip);
        else
        {
            fScheduler.clear();
            fCues.set(Json());
        }
    }

    void clearClip()
    {
        const std::lock_guard<std::mutex> lock(fMutex);
        fClip = Json();
        fScheduler.clear();
        fCues.set(Json());
    }

    void storeUiState(const Json& state)
    {
        const std::lock_guard<std::mutex> lock(fMutex);
        fUiState = state;
    }

    std::string transportJson() const
    {
        Json t = Json::object();
        t.set("bpm", Json::number(fBpm.load(std::memory_order_relaxed)));
        t.set("playing", Json::boolean(fHostPlaying.load(std::memory_order_relaxed)));
        t.set("beat", Json::number(fScheduler.clipBeat()));
        return t.dump();
    }

    /** Pending notes played in, as a midiNotes payload ({ notes: [...] }); false when there are none. */
    bool drainNotes(std::string* payload)
    {
        int r = fReadPos.load(std::memory_order_relaxed);
        const int w = fWritePos.load(std::memory_order_acquire);
        if (r == w)
            return false;
        Json notes = Json::array();
        while (r != w)
        {
            const NoteIn& n = fRing[(size_t) r];
            if (payload != nullptr)
            {
                Json e = Json::object();
                e.set("note", Json::number(n.note));
                e.set("velocity", Json::number(n.velocity));
                e.set("on", Json::boolean(n.on));
                notes.push(std::move(e));
            }
            r = (r + 1) % kCapacity;
        }
        fReadPos.store(r, std::memory_order_release);
        if (payload == nullptr)
            return false;
        Json o = Json::object();
        o.set("notes", std::move(notes));
        *payload = o.dump();
        return true;
    }

    void reclaim()
    {
        const std::lock_guard<std::mutex> lock(fMutex);
        fScheduler.reclaim();
        fCues.reclaim();
    }

    // ── The audio thread ───────────────────────────────────────────────────

    /** One block: `out` gets the clip's notes, sorted by frame (the host's MIDI is the shell's to pass through).
        Notes played in are collected for the page. */
    void process(const enkerli::Transport& t, double sampleRate, uint32_t frames,
                 const InEvent* in, uint32_t inCount, enkerli::EventBlock& out) noexcept
    {
        fHostPlaying.store(t.valid && t.playing, std::memory_order_relaxed);
        if (t.valid && t.bpm > 0.0)
            fBpm.store(t.bpm, std::memory_order_relaxed);
        for (uint32_t i = 0; i < inCount; ++i)
        {
            const InEvent& e = in[i];
            if (e.size < 3)
                continue;
            const int kind = e.data[0] & 0xF0;
            if (kind == 0x90 && e.data[2] > 0)
                push({ e.data[1], e.data[2], true });
            else if (kind == 0x80 || kind == 0x90)
                push({ e.data[1], 0, false });
        }
        fScheduler.process(t, sampleRate, frames, out);
        out.sort();
        fSysexCount = fCues.process(fScheduler.lastWindow(), fSysex, kMaxSysex);
    }

    /** The suite's SysEx for this block (the progression's chords, SuiteCues.hpp): the shell writes them at the
        block's first frame, ahead of its notes. Valid until the next process(). Audio thread. */
    static constexpr uint32_t kMaxSysex = 32;   // frames, and the chord's held notes with chordNotes
    uint32_t sysexCount() const noexcept { return fSysexCount; }
    const enkerli::SuiteSysex& sysex(uint32_t i) const noexcept { return fSysex[i]; }

    /** All the clip's sounding notes off (the plugin deactivates). Audio thread. */
    void panic(enkerli::EventBlock& out) noexcept { fScheduler.panic(out); }

    double clipBeat() const noexcept { return fScheduler.clipBeat(); }

private:
    // Under fMutex.
    void playClip(const Json& v)
    {
        enkerli::Clip clip;
        clip.lengthBeats = v.number("lengthBeats", 0.0);
        clip.loop = v.flag("loop", true);
        for (const Json& n : v.get("notes").items())
            clip.notes.push_back(enkerli::ClipNote::fromPage(n.number("startBeat", 0.0), n.number("lengthBeats", 1.0),
                                                             (int) n.number("pitch", 60), (int) n.number("velocity", 96),
                                                             (int) n.number("channel", 1)));
        fScheduler.setClip(std::move(clip));
        fCues.set(v.get("cues").isArray() ? v : Json());   // { cues, once } ride with the clip (page: suite-cues.js)
        if (v.get("chordNotes").isBool()) fCues.setHeldNotes(v.flag("chordNotes", false));   // held on channel 16 too
    }

    void push(const NoteIn& n) noexcept
    {
        const int w = fWritePos.load(std::memory_order_relaxed);
        const int next = (w + 1) % kCapacity;
        if (next == fReadPos.load(std::memory_order_acquire))
            return;                           // full: drop the newest (the page's held-note tracker copes)
        fRing[(size_t) w] = n;
        fWritePos.store(next, std::memory_order_release);
    }

    enkerli::ClipScheduler fScheduler;
    enkerli::SuiteCues fCues;
    enkerli::SuiteSysex fSysex[kMaxSysex];   // audio thread
public:
    /** The chord now, in the suite library folder for Cushion and Swoop (ChordShare.hpp), on a thread of its own: this
        plug-in has no worker, and its page's idle stops when the page closes. */
    void startSharingChords() { fChordShare.start(fCues); }
private:
    enkerli::ChordShare fChordShare { "proggenie" };   // after fCues: it reads them, and stops before they go
    uint32_t fSysexCount = 0;

    mutable std::mutex fMutex;
    Json fUiState, fClip;
    std::atomic<bool> fPageReady { false };   // the page's thread and the idle (one thread in DPF; an atomic all the same)
    int fRuntimeTick = 0;

    static constexpr int kCapacity = 1024;
    std::array<NoteIn, (size_t) kCapacity> fRing {};
    std::atomic<int> fWritePos { 0 }, fReadPos { 0 };
    std::atomic<bool> fHostPlaying { false };
    std::atomic<double> fBpm { 120.0 };
};

} // namespace proggenie

#endif // PROGGENIE_CORE_HPP_INCLUDED
