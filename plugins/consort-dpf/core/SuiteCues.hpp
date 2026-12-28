/*
 * SuiteCues: the suite's messages (packages/protocol: a SuiteMessage as SysEx frames, F0 7D 'E' 'K' … F7) sent on a
 * plug-in's MIDI output in time with a looping clip, so the pieces after it know what it plays: GloriArp's chords
 * (a `chord` message with the next chord at each change, a band's `bar-plan` at each bar) and its progression,
 * which Swoop follows (docs/SWOOP.md). The page encodes the frames; this sends them.
 *
 * What the page gives (with its clip): { "cues": [ { "q": beat in the clip, "bytes": [F0 … F7] } … ],
 *                                        "once": [ [F0 … F7] … ] }
 *   cues   sent each time the clip passes their beat, going forward (a clip played in reverse or ping-pong sends
 *          none: its chords would come backwards)
 *   once   sent when playback starts and when the cues change (a shared progression)
 *
 * A cue goes out at the first frame of the block its beat falls in, a few milliseconds early at most: SysEx can't
 * be placed among the block's notes without sorting them all again, and a few milliseconds early is on time for
 * a part that leans into the next chord.
 *
 * Threads, as ClipScheduler: set()/reclaim() on one non-real-time thread; process() on the audio thread, which
 * never allocates or frees (a replaced set goes back to the other side to delete).
 *
 * Around hosts that drop SysEx between plug-ins (Bitwig, 2026-12-28), two more ways out for the chords
 * (packages/library/native/SuiteChords.hpp):
 *   - the chord now: at each chord cue, process() publishes the chord (its symbol, pitch classes, root, the next one)
 *     for now() to read on another thread, which leaves it in the suite library folder for Cushion and Swoop;
 *   - held notes on the chord channel (16), when setHeldNotes(true): the chord's notes, held until the next chord or
 *     the transport stops. Off by default: Vane and Frankensax play channel 16 as one of their MPE channels.
 */

#ifndef ENKERLI_SUITE_CUES_HPP_INCLUDED
#define ENKERLI_SUITE_CUES_HPP_INCLUDED

#include "ClipScheduler.hpp"
#include "Json.hpp"
#include "../../../packages/library/native/SuiteChords.hpp"

#include <algorithm>
#include <atomic>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <string>
#include <vector>

namespace enkerli {

/** One SysEx message for the output: the bytes stay valid until the next block. */
struct SuiteSysex { const uint8_t* data = nullptr; uint32_t size = 0; };

class SuiteCues
{
public:
    static constexpr uint32_t kMaxFrame = 1024;   // packages/protocol keeps frames under 1 KB (834 bytes)

    /** A chord a cue names: what the chord-now file and the held notes need, in fixed storage (the audio thread copies it). */
    struct ChordAt
    {
        char symbol[40] = {}, next[40] = {};
        int pcs = -1, root = -1;
        uint8_t notes[6] = {}; uint8_t count = 0;
    };

    struct Set
    {
        struct Cue { double q; std::vector<uint8_t> bytes; int chord = -1; };
        std::vector<Cue> cues;
        std::vector<std::vector<uint8_t>> once;
        std::vector<ChordAt> chords;
    };

    /** The chord playing now, as process() last published it. */
    struct Now { ChordAt chord; int64_t at = 0; bool playing = false; };

    ~SuiteCues()
    {
        delete fPending.exchange(nullptr);
        delete fCurrent;
        reclaim();
    }

    /** A frame the suite's receivers would take: F0 7D 45 4B … F7, data bytes 7-bit, at most kMaxFrame. */
    static bool suiteFrame(const std::vector<uint8_t>& b)
    {
        if (b.size() < 12 || b.size() > kMaxFrame || b.front() != 0xf0 || b.back() != 0xf7) return false;
        if (b[1] != 0x7d || b[2] != 0x45 || b[3] != 0x4b) return false;
        for (size_t i = 1; i + 1 < b.size(); ++i) if (b[i] & 0x80) return false;
        return true;
    }

    /** The page's cues (null or anything else: none). Non-real-time thread. */
    void set(const Json& j)
    {
        reclaim();
        Set* s = new Set();
        auto bytesOf = [](const Json& a) {
            std::vector<uint8_t> b;
            for (const Json& x : a.items()) b.push_back((uint8_t) std::lround(x.asNumber()));
            return b;
        };
        if (j.isObject())
        {
            for (const Json& c : j.get("cues").items())
            {
                std::vector<uint8_t> b = bytesOf(c.get("bytes"));
                const double q = c.number("q", -1.0);
                if (q >= 0.0 && suiteFrame(b))
                {
                    const int chord = chordIn(b, *s);
                    s->cues.push_back({ q, std::move(b), chord });
                }
            }
            for (const Json& o : j.get("once").items())
            {
                std::vector<uint8_t> b = bytesOf(o);
                if (suiteFrame(b)) s->once.push_back(std::move(b));
            }
        }
        std::stable_sort(s->cues.begin(), s->cues.end(), [](const Set::Cue& a, const Set::Cue& b) { return a.q < b.q; });
        if (Set* old = fPending.exchange(s)) delete old;   // never taken by the audio thread: still ours
    }

    /** Delete sets the audio thread has finished with. Non-real-time thread, as often as convenient. */
    void reclaim()
    {
        uint32_t r = fRetireRead.load(std::memory_order_relaxed);
        const uint32_t w = fRetireWrite.load(std::memory_order_acquire);
        while (r != w) { delete fRetired[r % kRetire]; fRetired[r % kRetire] = nullptr; ++r; }
        fRetireRead.store(r, std::memory_order_release);
    }

    /**
     * After the clip's block (ClipScheduler::lastWindow()): what to send now, into `out` (up to `room`), all at the
     * block's first frame. Returns how many. Audio thread.
     */
    uint32_t process(const ClipScheduler::Window& w, SuiteSysex* out, uint32_t room) noexcept
    {
        if (Set* s = fPending.exchange(nullptr))
        {
            if (fCurrent) retire(fCurrent);
            fCurrent = s;
            fArmed = true;   // new cues: their once again
        }
        uint32_t n = 0;
        fShortCount = 0;
        if (! w.ok || fCurrent == nullptr)
        {
            // stopped: send once when it starts again; let go of a held chord; the chord now is no longer playing
            fArmed = true;
            n = releaseHeld(out, room, n);
            if (fWasPlaying) { fWasPlaying = false; publishPlaying(false); }
            return n;
        }
        fWasPlaying = true;
        if (fArmed)
        {
            fArmed = false;
            for (const auto& o : fCurrent->once) if (n < room) out[n++] = { o.data(), (uint32_t) o.size() };
        }
        if (! w.forward || ! (w.length > 0.0) || ! (w.end > w.start)) return n;
        for (const auto& c : fCurrent->cues)
        {
            // the first time round the loop the cue's beat comes at or after the block's start
            const double at = c.q + std::ceil((w.start - c.q) / w.length) * w.length;
            if (at < w.end && n < room)
            {
                out[n++] = { c.bytes.data(), (uint32_t) c.bytes.size() };
                if (c.chord >= 0 && c.chord < (int) fCurrent->chords.size()) n = chordNow(fCurrent->chords[(size_t) c.chord], out, room, n);
            }
        }
        return n;
    }

    /** Hold each chord as notes on the chord channel (16) too. Any thread. */
    void setHeldNotes(bool on) noexcept { fHeldOn.store(on, std::memory_order_relaxed); }
    bool heldNotes() const noexcept { return fHeldOn.load(std::memory_order_relaxed); }

    /** The chord now, when it changed since the last call. One reader thread, never the audio thread. */
    bool now(Now& out) const noexcept
    {
        if ((fNowMiddle.load(std::memory_order_relaxed) & kFresh) == 0) return false;
        const int got = fNowMiddle.exchange(fNowFront, std::memory_order_acq_rel);
        fNowFront = got & 3;
        out = fNowSlots[fNowFront];
        return true;
    }

private:
    /** The chord a cue's frame names (a one-frame `chord` message), added to the set's chords; -1 when none. */
    static int chordIn(const std::vector<uint8_t>& f, Set& s)
    {
        // F0 7D 45 4B ver id id idx idx tot tot <packed> F7: one frame of one
        if (f.size() < 13 || f[4] != 1 || f[9] != 0 || f[10] != 1) return -1;
        std::string json;
        for (size_t i = 11; i + 1 < f.size();)
        {
            const uint8_t msb = f[i++];
            for (int j = 0; j < 7 && i + 1 < f.size(); ++j, ++i) json += (char) (f[i] | (((msb >> j) & 1) ? 0x80 : 0));
        }
        bool ok = false;
        const Json m = Json::parse(json, &ok);
        if (! ok || m.text("type") != "chord") return -1;
        const Json& body = m.get("body");
        ChordAt c;
        const std::string symbol = body.text("symbol"), next = body.text("next");
        std::snprintf(c.symbol, sizeof c.symbol, "%s", symbol.c_str());
        std::snprintf(c.next, sizeof c.next, "%s", next.c_str());
        c.pcs = (int) body.number("pcs", -1);
        c.root = (int) body.number("root", -1);
        if (c.pcs <= 0) { int r = -1; c.pcs = suitechords::pcsOf(symbol, r); if (c.root < 0) c.root = r; }
        for (int note : suitechords::voicing(c.pcs, c.root)) if (c.count < 6) c.notes[c.count++] = (uint8_t) note;
        s.chords.push_back(c);
        return (int) s.chords.size() - 1;
    }

    // a chord cue went out: publish it, and hold its notes on the chord channel when asked
    uint32_t chordNow(const ChordAt& c, SuiteSysex* out, uint32_t room, uint32_t n) noexcept
    {
        fNowLast.chord = c; fNowLast.at = suitechords::steadyNanos(); fNowLast.playing = true;
        publish();
        if (! fHeldOn.load(std::memory_order_relaxed)) return releaseHeld(out, room, n);
        n = releaseHeld(out, room, n);
        for (uint8_t i = 0; i < c.count && n < room && fShortCount < kShorts; ++i)
        {
            uint8_t* m = fShort[fShortCount++];
            m[0] = 0x90 | kChordChannel; m[1] = c.notes[i]; m[2] = 64;
            out[n++] = { m, 3 };
            fHeld[fHeldCount++] = c.notes[i];
        }
        return n;
    }
    uint32_t releaseHeld(SuiteSysex* out, uint32_t room, uint32_t n) noexcept
    {
        while (fHeldCount > 0 && n < room && fShortCount < kShorts)
        {
            uint8_t* m = fShort[fShortCount++];
            m[0] = 0x80 | kChordChannel; m[1] = fHeld[--fHeldCount]; m[2] = 0;
            out[n++] = { m, 3 };
        }
        return n;
    }
    void publishPlaying(bool playing) noexcept { fNowLast.playing = playing; publish(); }
    // triple buffer: the audio thread fills its back slot and swaps it into the middle, marked fresh
    void publish() noexcept
    {
        fNowSlots[fNowBack] = fNowLast;
        fNowBack = fNowMiddle.exchange(fNowBack | kFresh, std::memory_order_acq_rel) & 3;
    }

    static constexpr uint8_t kChordChannel = 15;   // channel 16, the suite's chord channel (SUITE_MAP §4)
    static constexpr uint32_t kShorts = 32;
    uint8_t fShort[kShorts][3] = {};                // this block's note messages (valid until the next block)
    uint32_t fShortCount = 0;
    uint8_t fHeld[6] = {}; uint8_t fHeldCount = 0;  // the chord held on the chord channel (audio thread)
    std::atomic<bool> fHeldOn { false };
    bool fWasPlaying = false;                       // audio thread
    static constexpr int kFresh = 4;
    Now fNowLast;                                   // audio thread
    mutable Now fNowSlots[3];                       // back (audio thread), middle (exchanged), front (reader)
    int fNowBack = 0;                               // audio thread
    mutable int fNowFront = 2;                      // reader
    mutable std::atomic<int> fNowMiddle { 1 };

    static constexpr uint32_t kRetire = 16;
    void retire(Set* s) noexcept
    {
        const uint32_t w = fRetireWrite.load(std::memory_order_relaxed);
        if (w - fRetireRead.load(std::memory_order_acquire) >= kRetire) return;   // full: leak rather than free here
        fRetired[w % kRetire] = s;
        fRetireWrite.store(w + 1, std::memory_order_release);
    }

    std::atomic<Set*> fPending { nullptr };
    Set* fCurrent = nullptr;     // audio thread
    bool fArmed = true;          // audio thread
    Set* fRetired[kRetire] = {};
    std::atomic<uint32_t> fRetireWrite { 0 }, fRetireRead { 0 };
};

} // namespace enkerli

#endif // ENKERLI_SUITE_CUES_HPP_INCLUDED
