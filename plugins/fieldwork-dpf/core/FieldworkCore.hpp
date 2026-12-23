/*
 * Fieldwork's native side, without DPF (so tests/core_test.cpp can run it on its own).
 *
 * The page listens and learns (packages/fieldwork, in the page's own JavaScript); this side plays what it
 * learned, on the audio thread, through packages/fieldwork/cpp/FieldworkVoice.hpp, and answers what a page
 * can't do for itself:
 *
 *   a study                 fieldworkStudy { text }               → fieldworkLoaded { ok, name?, why? }
 *   the session             fieldworkHello                        → fieldworkSession { study, settings }
 *   playing                 fieldworkMidi { bytes }               notes and controllers from the page's keys
 *                           fieldworkSchedule { events: [{ t, bytes }] }   the articulation demo, on the audio clock
 *                           fieldworkStop
 *   settings                fieldworkControl { name, value }      brightness, breath, attack, release, vibrato, stretch
 *                           fieldworkLegato { on } / fieldworkUseShape { on }
 *   files                   enkerliSaveFile { name, b64 }         a save dialog (a study, catalogue entries, a probe)
 *                           enkerliOpenFile { patterns }          → fileOpened { name, b64 } (a sound to learn from)
 *   the suite library       enkerliLibraryList / Load / Save      (LibraryMessages.hpp, as every DPF shell)
 *
 * Messages arrive on the page's thread; render() runs on the audio thread and never allocates, locks or waits:
 * the page's notes reach it through a single-producer ring, settings through atomics, a study through
 * Synth::offer().
 */
#ifndef FIELDWORK_CORE_HPP_INCLUDED
#define FIELDWORK_CORE_HPP_INCLUDED

#include "../../consort-dpf/core/Json.hpp"
#include "../../consort-dpf/core/LibraryMessages.hpp"
#include "../../../packages/fieldwork/cpp/FieldworkStudyJson.hpp"

#include <atomic>
#include <cmath>
#include <cstring>
#include <memory>
#include <mutex>
#include <string>
#include <vector>

namespace fieldworkplug {

using enkerli::Json;

/** What the core asks of its shell (the DPF plugin, or a test). */
struct Shell
{
    virtual ~Shell() {}
    virtual void emit(const char* id, const std::string& payloadJson) = 0;
    virtual void saveFile(const std::string& name, const std::vector<uint8_t>& bytes) = 0;
    virtual void openFile(const std::string& patterns) = 0;
};

/** One MIDI message in a host block. */
struct HostMidi { uint32_t frame; const uint8_t* data; uint32_t size; };

static const char* const kControlNames[6] = { "brightness", "breath", "attack", "release", "vibrato", "stretch" };

class FieldworkCore
{
public:
    explicit FieldworkCore(double sampleRate = 48000) { setSampleRate(sampleRate); }

    /** Not while render() may run (DPF calls it with the plugin deactivated). */
    void setSampleRate(double sr)
    {
        if (fSynth && sr == fRate) return;
        fRate = sr;
        fSynth.reset(new fieldwork::Synth(sr));
        fNow = 0; fScheduled = 0; fSettingsSeen = 0;
        const std::string text = studyText();
        if (! text.empty()) if (auto s = fieldwork::studyFromJson(text)) fSynth->offer(s.release());
    }

    // ── The session the host keeps ──────────────────────────────────────────

    std::string studyText() const { const std::lock_guard<std::mutex> lock(fMutex); return fStudyText; }

    /** Load a study: { ok, name } or { ok: false, why }. Off the audio thread. */
    std::string loadStudy(const std::string& text)
    {
        std::string why;
        auto s = fieldwork::studyFromJson(text, &why);
        Json o = Json::object();
        if (! s) { o.set("ok", Json::boolean(false)); o.set("why", Json::string(why)); return o.dump(); }
        o.set("ok", Json::boolean(true));
        o.set("name", Json::string(s->name));
        o.set("shape", Json::boolean(s->shape.present()));
        fSynth->offer(s.release());
        const std::lock_guard<std::mutex> lock(fMutex);
        fStudyText = text;
        return o.dump();
    }

    std::string settingsState() const
    {
        Json o = Json::object();
        for (int i = 0; i < 6; ++i) o.set(kControlNames[i], Json::number(std::round(fControl[i].load() * 1000) / 1000));
        o.set("legato", Json::boolean(fLegato.load()));
        o.set("useShape", Json::boolean(fUseShape.load()));
        return o.dump();
    }

    void restoreSettings(const std::string& text)
    {
        bool ok = false;
        const Json o = Json::parse(text, &ok);
        if (! ok || ! o.isObject()) return;
        for (int i = 0; i < 6; ++i) fControl[i].store(float(std::max(-1.0, std::min(1.0, o.number(kControlNames[i], 0)))));
        fLegato.store(o.flag("legato", false));
        fUseShape.store(o.flag("useShape", true));
        fSettingsGen.fetch_add(1);
    }

    // ── The page's messages (the page's thread) ──────────────────────────────

    bool handle(const std::string& id, const Json& p, Shell& shell)
    {
        if (id == "fieldworkHello")
        {
            Json o = Json::object();
            const std::string t = studyText();
            o.set("study", t.empty() ? Json() : Json::string(t));
            bool ok = false;
            const Json s = Json::parse(settingsState(), &ok);
            o.set("settings", s);
            shell.emit("fieldworkSession", o.dump());
            return true;
        }
        if (id == "fieldworkStudy") { shell.emit("fieldworkLoaded", loadStudy(p.text("text"))); return true; }
        if (id == "fieldworkMidi")
        {
            const auto& b = p.get("bytes").items();
            push(0, b);
            return true;
        }
        if (id == "fieldworkSchedule")
        {
            for (const auto& e : p.get("events").items())
                push(std::max(0.0, e.number("t", 0)), e.get("bytes").items());
            return true;
        }
        if (id == "fieldworkStop") { Ev e {}; e.stop = true; fRing.push(e); return true; }
        if (id == "fieldworkControl")
        {
            const std::string name = p.text("name");
            for (int i = 0; i < 6; ++i)
                if (name == kControlNames[i]) fControl[i].store(float(std::max(-1.0, std::min(1.0, p.number("value", 0)))));
            fSettingsGen.fetch_add(1);
            return true;
        }
        if (id == "fieldworkLegato") { fLegato.store(p.flag("on", false)); fSettingsGen.fetch_add(1); return true; }
        if (id == "fieldworkUseShape") { fUseShape.store(p.flag("on", true)); fSettingsGen.fetch_add(1); return true; }
        if (id == "enkerliSaveFile")
        {
            std::vector<uint8_t> bytes;
            if (enkerli::base64Decode(p.text("b64"), bytes)) shell.saveFile(plainName(p.text("name", "fieldwork")), bytes);
            return true;
        }
        if (id == "enkerliOpenFile") { shell.openFile(p.text("patterns", "*")); return true; }
        if (enkerli::suitelib::handleLibraryMessage(id, p, shell)) return true;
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

    static std::string plainName(std::string name)
    {
        for (char& c : name) if (c == '/' || c == '\\' || c == ':' || c == '\0') c = '-';
        while (! name.empty() && name[0] == '.') name.erase(0, 1);
        return name.empty() ? std::string("fieldwork") : name.substr(0, 160);
    }

    static std::string fileOpenedPayload(const std::string& name, const std::vector<uint8_t>& bytes)
    {
        Json o = Json::object();
        o.set("name", Json::string(name));
        o.set("b64", Json::string(enkerli::base64Encode(bytes.data(), bytes.size())));
        return o.dump();
    }

    // ── The audio thread ─────────────────────────────────────────────────────

    /** Play a block: the host's MIDI at its frames, the page's notes as they fall due; mono into L, copied to R. */
    void render(float* L, float* R, uint32_t frames, const HostMidi* in, uint32_t inCount)
    {
        fieldwork::Synth& s = *fSynth;
        const uint32_t gen = fSettingsGen.load();
        if (gen != fSettingsSeen)
        {
            fSettingsSeen = gen;
            s.controls.brightness = fControl[0].load(); s.controls.breath = fControl[1].load();
            s.controls.attack = fControl[2].load(); s.controls.release = fControl[3].load();
            s.controls.vibrato = fControl[4].load(); s.controls.stretch = fControl[5].load();
            s.legato = fLegato.load(); s.useShape = fUseShape.load();
        }
        // what the page sent since the last block, on this block's clock
        Ev e;
        while (fRing.pop(e))
        {
            if (e.stop) { fScheduled = 0; s.allOff(true); continue; }
            if (fScheduled < kMaxScheduled)
            {
                e.at = fNow + uint64_t(std::llround(e.delay * fRate));
                uint32_t i = fScheduled++;
                while (i > 0 && fSched[i - 1].at > e.at) { fSched[i] = fSched[i - 1]; --i; }
                fSched[i] = e;
            }
        }
        for (uint32_t i = 0; i < frames; ++i) L[i] = 0.f;
        uint32_t pos = 0, k = 0, done = 0;
        while (pos < frames)
        {
            // the next thing that happens in this block: a host message or a page note, whichever comes first
            uint32_t next = frames;
            if (k < inCount) next = std::min(next, std::min(in[k].frame, frames));
            if (done < fScheduled && fSched[done].at < fNow + frames) next = std::min(next, uint32_t(fSched[done].at > fNow + pos ? fSched[done].at - fNow : pos));
            if (next > pos) { s.render(L, int(pos), int(next)); pos = next; }
            bool any = false;
            while (k < inCount && in[k].frame <= pos) { s.midi(in[k].data, int(in[k].size)); ++k; any = true; }
            while (done < fScheduled && fSched[done].at <= fNow + pos) { s.midi(fSched[done].d, fSched[done].n); ++done; any = true; }
            if (! any && next == frames) break;
        }
        if (done)
        {
            for (uint32_t i = done; i < fScheduled; ++i) fSched[i - done] = fSched[i];
            fScheduled -= done;
        }
        fNow += frames;
        if (R != nullptr && R != L) std::memcpy(R, L, frames * sizeof(float));
    }

    double sampleRate() const { return fRate; }

private:
    struct Ev { double delay = 0; uint64_t at = 0; uint8_t d[3] {}; int n = 0; bool stop = false; };

    /** One writer (the page's thread), one reader (the audio thread). */
    struct Ring {
        static constexpr uint32_t kSize = 4096;
        Ev buf[kSize];
        std::atomic<uint32_t> head { 0 }, tail { 0 };
        bool push(const Ev& e) {
            const uint32_t h = head.load(std::memory_order_relaxed), nh = (h + 1) % kSize;
            if (nh == tail.load(std::memory_order_acquire)) return false;
            buf[h] = e; head.store(nh, std::memory_order_release); return true;
        }
        bool pop(Ev& e) {
            const uint32_t t = tail.load(std::memory_order_relaxed);
            if (t == head.load(std::memory_order_acquire)) return false;
            e = buf[t]; tail.store((t + 1) % kSize, std::memory_order_release); return true;
        }
    };

    void push(double delay, const std::vector<Json>& bytes)
    {
        if (bytes.empty() || bytes.size() > 3) return;
        Ev e {};
        e.delay = delay;
        e.n = int(bytes.size());
        for (size_t i = 0; i < bytes.size(); ++i) e.d[i] = uint8_t(int(bytes[i].asNumber()) & 0xff);
        fRing.push(e);
    }

    static constexpr uint32_t kMaxScheduled = 2048;
    double fRate = 48000;
    std::unique_ptr<fieldwork::Synth> fSynth;
    Ring fRing;
    Ev fSched[kMaxScheduled];
    uint32_t fScheduled = 0;
    uint64_t fNow = 0;
    std::atomic<float> fControl[6] {};
    std::atomic<bool> fLegato { false }, fUseShape { true };
    std::atomic<uint32_t> fSettingsGen { 1 };
    uint32_t fSettingsSeen = 0;
    mutable std::mutex fMutex;
    std::string fStudyText;
};

} // namespace fieldworkplug

#endif
