// SPDX-License-Identifier: CC0-1.0
/*
 * Swoop's part in a group take (LIBRARY_SPEC §8.5; docs/handoff/GROUP_TAKES.md): a memory of what Swoop played, and
 * its answer when another piece of its group keeps a take.
 *
 * When Cushion, Vane or Frankensax keeps a take in a group (its Group setting), it leaves a keep call in the suite
 * library folder inviting the group's members. Swoop, with the same Group, answers with the same stretch of time out
 * of its memory, beside the take's own files (../../consort-dpf/core/KeepAnswer.hpp has the shared parts):
 *
 *   <take folder> swoop.mid        type 1: track 0 the tempo (the caller's host tempo, when it gave one) and a marker,
 *                                  track 1 Swoop's MPE as it went out: the zone and bend range first, each note with
 *                                  its own bend (the ribbons' glides and sideways bends), brightness (CC74) and
 *                                  pressure; notes already sounding when the take starts begin at its start, notes
 *                                  still sounding at its end stop there
 *   <take folder> swoop.wav        Swoop's own sound (mono), when it made any (Swoop MIDI has none)
 *   state/swoop/session.json       the page's session as it stood: the chart, its sets, the ribbons' stability and
 *                                  layout, the sound
 *   lanes/swoop.json               the add-on: member (label, group), files.midi, lanes (notes; pressure and slide
 *                                  when there were any; the sound as a stem), state
 *
 * The memory is what went out on the plugin's MIDI output (the ribbons, and the pads when "Send the pads too, and keep
 * them in takes" is on) and Swoop's own sound: the last two minutes, kept on the audio thread without locks. The
 * answer runs on a thread of its own in the plugin (not the page's), so Swoop answers whether its window is open or
 * not, as long as the plugin runs. A second Swoop answers as swoop-2, and so on.
 *
 * Who answers, as Vane's TakeKeeper::answer: a call inviting members (invite "members"), from a group whose id matches
 * Swoop's Group, with no Group no group's call (so a session's other instruments never join by accident); before the
 * call's answerBy; when the memory reaches the stretch; when Swoop played a note or made a sound in it. Once per call.
 */
#ifndef SWOOP_TAKES_HPP_INCLUDED
#define SWOOP_TAKES_HPP_INCLUDED

#include "../../consort-dpf/core/KeepAnswer.hpp"

#include <array>
#include <atomic>
#include <cmath>
#include <cstdint>
#include <memory>
#include <mutex>
#include <string>
#include <vector>

namespace swoopplug {

namespace takes = enkerli::takes;
using enkerli::Json;

class SwoopTakes
{
public:
    static constexpr double kSeconds = 120.0;        // the memory: two minutes, as Vane's and Cushion's
    static constexpr uint32_t kMidi = 1u << 16;      // MIDI messages kept (MPE at a few hundred a second: minutes)
    static constexpr size_t kSetup = 96;             // the zone and bend-range messages kept for the file's start

    SwoopTakes(double sampleRate, bool sound) : fSound(sound) { prepare(sampleRate); }

    /** Not while the audio thread runs (DPF changes the sample rate only while the plugin is off). */
    void prepare(double sampleRate)
    {
        const std::lock_guard<std::mutex> lock(fMemory);
        fRate = sampleRate > 0 ? sampleRate : 48000.0;
        fReach = (int64_t) (kSeconds * fRate);
        fCap = fSound ? (size_t) fReach : 0;
        fAudio.reset(fCap ? new std::atomic<int16_t>[fCap] : nullptr);
        for (size_t i = 0; i < fCap; ++i) fAudio[i].store(0, std::memory_order_relaxed);
        fClock.reset(fRate);
        fTotal.store(0, std::memory_order_release);
        fMidiCount.store(0, std::memory_order_release);
        fAt = 0;
    }

    // ── The audio thread, once per block, in this order ─────────────────────────────────────────────────────

    /** The block starts now (`ns` on the shared clock). */
    void begin(int64_t ns) { fClock.mark(fAt, ns); }
    /** A message went out on the plugin's MIDI output in this block. */
    void played(const uint8_t* d, uint8_t n)
    {
        if (n == 0 || n > 3 || d[0] < 0x80 || d[0] >= 0xf0) return;
        const uint64_t i = fMidiCount.load(std::memory_order_relaxed);
        auto& e = fMidi[(size_t) (i % kMidi)];
        uint32_t packed = uint32_t(n) << 24;
        for (uint8_t k = 0; k < n; ++k) packed |= uint32_t(d[k]) << (16 - 8 * k);
        e.pos.store(fAt, std::memory_order_relaxed);
        e.bytes.store(packed, std::memory_order_relaxed);
        fMidiCount.store(i + 1, std::memory_order_release);
    }
    /** The block's sound (mono; null when there is none) and its length: the block is over. */
    void end(const float* L, uint32_t frames)
    {
        if (fCap && L)
            for (uint32_t i = 0; i < frames; ++i)
            {
                const float v = std::max(-1.0f, std::min(1.0f, L[i]));
                fAudio[(size_t) ((fAt + i) % (int64_t) fCap)].store(int16_t(std::lround(v * 32767.0f)), std::memory_order_relaxed);
            }
        fAt += frames;
        fTotal.store(fAt, std::memory_order_release);
    }

    // ── The page's thread ─────────────────────────────────────────────────────────────────────────────────────

    /** A message the page sends out: the zone and bend-range ones (RPNs) are kept, for the file's start. */
    void sent(const uint8_t* d, uint8_t n)
    {
        if (n != 3 || (d[0] & 0xf0) != 0xb0) return;
        const uint8_t cc = d[1];
        if (cc != 101 && cc != 100 && cc != 6 && cc != 38) return;
        const std::lock_guard<std::mutex> lock(fSetupMutex);
        if (fSetup.size() >= kSetup) fSetup.erase(fSetup.begin(), fSetup.begin() + (long) (kSetup / 2));
        takes::TimedMidi m; m.n = 3; m.d[0] = d[0]; m.d[1] = d[1]; m.d[2] = d[2];
        fSetup.push_back(m);
    }

    // ── The answering thread ─────────────────────────────────────────────────────────────────────────────────

    /** Who this Swoop is when it answers. */
    struct Me
    {
        std::string group;      // its Group setting (empty: none)
        std::string name;       // "Swoop", "Swoop MIDI": the label is this, numbered by the add-on's stem
        std::string label;      // the host's track name, when known (it wins)
        std::string instance;   // this plugin's id, so it never answers its own call
        std::string session;    // the page's session as it stands (JSON)
    };

    /** Why Swoop doesn't answer this call at all (before looking at its memory); empty when it is invited. */
    static std::string passedOver(const takes::Call& c, const Me& me)
    {
        if (c.from == me.instance) return "its own call";
        if (! takes::invites(c, false)) return "the call invites effects only, not members";
        if (c.groupId.empty()) return "the call names no group";
        if (takes::groupSlug(me.group).empty()) return "Swoop has no Group";
        if (! takes::groupsMatch(me.group, c.groupId)) return "another group (the call's " + c.groupId + ", Swoop's " + takes::groupSlug(me.group) + ")";
        const int64_t now = takes::steadyNanos();
        if (c.answerBy > 0 && now > c.answerBy)
        {
            char b[64];
            std::snprintf(b, sizeof b, "closed %.1f s before Swoop read it", double(now - c.answerBy) / 1e9);
            return b;
        }
        return std::string();
    }
    static bool invited(const takes::Call& c, const Me& me) { return passedOver(c, me).empty(); }

    /**
     * Answers a call: {"passed": why} when it isn't Swoop's to answer (another group, not invited, closed, before the
     * memory reaches it); {"skipped": why} when Swoop played nothing then; {"error": why}; else the add-on it wrote.
     */
    Json answer(const takes::Call& c, const Me& me)
    {
        const std::string why = passedOver(c, me);
        if (! why.empty()) return reason("passed", why);
        Cut cut;
        std::string short_;
        if (! collect(c, cut, short_)) return reason("passed", short_);
        if (! cut.notes && ! cut.sound)
        {
            char b[200];
            std::snprintf(b, sizeof b, "nothing played then (%.1f s; %d MIDI messages out in it, %llu since Swoop started; sound peak %d of 32767)",
                          double(cut.end - cut.start) / fRate, cut.inWindow, (unsigned long long) fMidiCount.load(), cut.peak);
            return reason("skipped", b);
        }
        return write(c, me, cut);
    }

    double rate() const { return fRate; }
    int64_t total() const { return fTotal.load(std::memory_order_acquire); }
    const takes::ClockMarks& clock() const { return fClock; }

private:
    struct Event { std::atomic<int64_t> pos { 0 }; std::atomic<uint32_t> bytes { 0 }; };

    const bool fSound;
    double fRate = 48000.0;
    int64_t fReach = 0;
    size_t fCap = 0;
    std::unique_ptr<std::atomic<int16_t>[]> fAudio;
    std::array<Event, kMidi> fMidi;
    std::atomic<uint64_t> fMidiCount { 0 };
    std::atomic<int64_t> fTotal { 0 };
    int64_t fAt = 0;                         // the audio thread's own count
    takes::ClockMarks fClock;
    std::mutex fMemory;                      // prepare() against the answering thread
    std::mutex fSetupMutex;
    std::vector<takes::TimedMidi> fSetup;

    /** The stretch, cut out of the memory. */
    struct Cut
    {
        int64_t start = 0, end = 0, wanted = 0;
        std::vector<int16_t> audio;
        std::vector<takes::TimedMidi> setup, midi;
        bool notes = false, sound = false, pressure = false, slide = false;
        int noteCount = 0, inWindow = 0, peak = 0;
    };

    static Json reason(const char* key, const std::string& why) { Json o = Json::object(); o.set(key, Json::string(why)); return o; }

    static takes::TimedMidi unpack(int64_t pos, uint32_t packed)
    {
        takes::TimedMidi m;
        m.pos = pos;
        m.n = uint8_t(packed >> 24);
        for (uint8_t k = 0; k < m.n && k < 3; ++k) m.d[k] = uint8_t((packed >> (16 - 8 * k)) & 0xff);
        return m;
    }

    bool collect(const takes::Call& c, Cut& cut, std::string& why)
    {
        const std::lock_guard<std::mutex> lock(fMemory);
        int64_t end = 0, start = 0;
        if (! fClock.position(c.end, end))   // over before the memory reaches
        {
            why = fTotal.load() == 0 ? "Swoop hasn't run yet (the host hasn't played it since it opened)" : "over before Swoop's memory begins";
            return false;
        }
        const int64_t wanted = fClock.position(c.start, start) ? start : end - (int64_t) ((double) (c.end - c.start) * fRate / 1.0e9);
        const int64_t now = fTotal.load(std::memory_order_acquire);
        const int64_t oldest = std::max<int64_t>(0, now - fReach + (int64_t) fRate);   // a second of margin: the audio thread writes on
        end = std::min(end, now);
        start = std::max(wanted, oldest);
        if (end - start < (int64_t) (0.1 * fRate)) { why = "Swoop's memory holds less than 0.1 s of it"; return false; }
        cut.start = start; cut.end = end; cut.wanted = wanted;

        // Swoop's sound
        if (fCap)
        {
            cut.audio.resize((size_t) (end - start));
            for (int64_t f = start; f < end; ++f)
            {
                const int16_t v = fAudio[(size_t) (f % (int64_t) fCap)].load(std::memory_order_relaxed);
                cut.audio[(size_t) (f - start)] = v;
                cut.peak = std::max(cut.peak, std::abs((int) v));
                if (! cut.sound && std::abs((int) v) > 3) cut.sound = true;   // (-80 dB)
            }
        }

        // the MIDI: what sounds as the stretch starts, then what went out in it, then the notes still sounding stopped
        const uint64_t mc = fMidiCount.load(std::memory_order_acquire);
        const uint64_t first = mc > kMidi - 64 ? mc - (kMidi - 64) : 0;   // (the oldest few may be being overwritten)
        struct Chan { std::array<uint8_t, 128> on {}; int bend = -1; int slide = -1; int press = -1; };
        std::array<Chan, 16> before {};
        for (uint64_t i = first; i < mc; ++i)
        {
            const auto& e = fMidi[(size_t) (i % kMidi)];
            const takes::TimedMidi m = unpack(e.pos.load(std::memory_order_relaxed), e.bytes.load(std::memory_order_relaxed));
            if (m.n == 0 || m.pos >= end) continue;
            if (m.pos < start) { track(before[m.d[0] & 15], m); continue; }
            cut.midi.push_back(m);
            ++cut.inWindow;
        }
        std::vector<takes::TimedMidi> lead;
        for (int ch = 0; ch < 16; ++ch)
        {
            const Chan& k = before[(size_t) ch];
            bool any = false;
            for (int n = 0; n < 128; ++n) any = any || k.on[(size_t) n];
            if (! any) continue;
            auto add = [&](uint8_t a, uint8_t b, uint8_t d, uint8_t n) { takes::TimedMidi m; m.pos = start; m.d[0] = a; m.d[1] = b; m.d[2] = d; m.n = n; lead.push_back(m); };
            if (k.bend >= 0) add(uint8_t(0xe0 | ch), uint8_t(k.bend & 127), uint8_t(k.bend >> 7), 3);
            if (k.slide >= 0) add(uint8_t(0xb0 | ch), 74, uint8_t(k.slide), 3);
            if (k.press >= 0) add(uint8_t(0xd0 | ch), uint8_t(k.press), 0, 2);
            for (int n = 0; n < 128; ++n) if (k.on[(size_t) n]) add(uint8_t(0x90 | ch), uint8_t(n), k.on[(size_t) n], 3);
        }
        cut.midi.insert(cut.midi.begin(), lead.begin(), lead.end());
        std::array<Chan, 16> after {};
        for (const auto& m : cut.midi)
        {
            track(after[m.d[0] & 15], m);
            const int kind = m.d[0] & 0xf0;
            if (kind == 0x90 && m.n == 3 && m.d[2] > 0) { cut.notes = true; ++cut.noteCount; }
            else if (kind == 0xd0 || kind == 0xa0) cut.pressure = true;
            else if (kind == 0xb0 && m.n == 3 && m.d[1] == 74) cut.slide = true;
        }
        for (int ch = 0; ch < 16; ++ch)
            for (int n = 0; n < 128; ++n)
                if (after[(size_t) ch].on[(size_t) n])
                {
                    takes::TimedMidi off; off.pos = end; off.n = 3; off.d[0] = uint8_t(0x80 | ch); off.d[1] = uint8_t(n); off.d[2] = 0;
                    cut.midi.push_back(off);
                }
        {
            const std::lock_guard<std::mutex> s(fSetupMutex);
            cut.setup = fSetup;
        }
        return true;
    }

    template <typename Chan>
    static void track(Chan& k, const takes::TimedMidi& m)
    {
        const int kind = m.d[0] & 0xf0;
        if (kind == 0x90 && m.n == 3) k.on[m.d[1] & 127] = m.d[2];   // velocity 0: off
        else if (kind == 0x80 && m.n >= 2) k.on[m.d[1] & 127] = 0;
        else if (kind == 0xe0 && m.n == 3) k.bend = m.d[1] | (m.d[2] << 7);
        else if (kind == 0xd0 && m.n >= 2) k.press = m.d[1];
        else if (kind == 0xb0 && m.n == 3 && m.d[1] == 74) k.slide = m.d[2];
        else if (kind == 0xb0 && m.n == 3 && (m.d[1] == 123 || m.d[1] == 120)) k.on.fill(0);
    }

    static std::string soundName(const Json& session)
    {
        const std::string id = session.text("sound");   // "builtin:subtractive/Hollow lead"
        const auto slash = id.rfind('/');
        return slash == std::string::npos ? id : id.substr(slash + 1);
    }

    Json write(const takes::Call& c, const Me& me, const Cut& cut)
    {
        std::string why;
        const takes::fs::path addOn = takes::reserveAddOn(c.take, "swoop", why);
        if (addOn.empty()) return reason("error", why);
        const std::string stem = addOn.stem().string();                       // "swoop", "swoop-2"…
        const std::string files = c.take.filename().string() + " " + stem;     // each file says which take it is
        const std::string label = ! me.label.empty() ? me.label : takes::numberedLabel(me.name.empty() ? "Swoop" : me.name, stem);
        const double seconds = double(cut.end - cut.start) / fRate;
        const double late = std::max(0.0, double(cut.start - cut.wanted) / fRate);
        bool ok = false;
        const Json session = me.session.empty() ? Json() : Json::parse(me.session, &ok);
        const std::string sound = fSound ? soundName(session) : std::string();

        int num = 0, den = 0;
        if (std::sscanf(c.hostMeter.c_str(), "%d/%d", &num, &den) != 2) num = den = 0;
        const std::string midName = files + ".mid", wavName = files + ".wav";
        if (! takes::writeMidi1(c.take / midName, cut.setup, cut.midi, cut.start, fRate, c.hostBpm, num, den,
                                label + (sound.empty() ? std::string() : ": " + sound)))
            return reason("error", "could not write " + midName);
        if (cut.sound && ! takes::writeWav16(c.take / wavName, cut.audio.data(), cut.audio.size(), 1, fRate))
            return reason("error", "could not write " + wavName);
        const std::string stateRel = "state/" + stem + "/session.json";
        bool stateKept = false;
        if (session.isObject())
        {
            std::error_code ec;
            takes::fs::create_directories(c.take / "state" / stem, ec);
            stateKept = takes::writeText(c.take / stateRel, session.dump());
        }

        auto round3 = [](double x) { return std::round(x * 1000.0) / 1000.0; };
        Json lanes = Json::array();
        auto lane = [&](const std::string& id, const char* kind, const std::string& name, int cc) {
            Json l = Json::object();
            l.set("id", Json::string(stem + "-" + id));
            l.set("kind", Json::string(kind));
            l.set("name", Json::string(name));
            l.set("track", Json::number(1));
            if (cc >= 0) l.set("cc", Json::number(cc));
            lanes.push(l);
        };
        if (cut.notes) lane("notes", "notes", label, -1);
        if (cut.pressure) lane("pressure", "pressure", label + " pressure", -1);
        if (cut.slide) lane("slide", "slide", label + " brightness", 74);
        if (cut.sound)
        {
            Json l = Json::object();
            l.set("id", Json::string(stem + "-out"));
            l.set("kind", Json::string("audio"));
            l.set("role", Json::string("stem"));
            l.set("name", Json::string(label + " (sound)"));
            l.set("file", Json::string(wavName));
            l.set("start", Json::number(round3(late)));
            l.set("seconds", Json::number(round3(seconds)));
            lanes.push(l);
        }

        Json o = Json::object();
        o.set("format", Json::string("mtilt-take-lanes"));
        o.set("formatVersion", Json::number(1));
        o.set("piece", Json::string("swoop"));
        o.set("call", Json::string(c.id));
        o.set("when", Json::string(takes::isoNow()));
        o.set("member", takes::member(label, me.group));
        Json f = Json::object();
        f.set("midi", Json::string(midName));
        o.set("files", f);
        o.set("lanes", lanes);
        Json state = Json::object();
        if (! sound.empty()) state.set("preset", Json::string(sound));
        state.set("edited", Json::boolean(false));
        if (stateKept) state.set("file", Json::string(stateRel));
        o.set("state", state);
        Json align = Json::object();
        align.set("clock", Json::string("steady"));
        o.set("align", align);
        if (late > 0) o.set("lateSeconds", Json::number(round3(late)));
        o.set("notes", Json::number(cut.noteCount));
        if (! takes::writeText(addOn, o.dump())) return reason("error", "could not write " + addOn.string());
        return o;
    }
};

} // namespace swoopplug

#endif
