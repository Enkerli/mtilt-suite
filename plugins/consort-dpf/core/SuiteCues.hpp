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
 */

#ifndef ENKERLI_SUITE_CUES_HPP_INCLUDED
#define ENKERLI_SUITE_CUES_HPP_INCLUDED

#include "ClipScheduler.hpp"
#include "Json.hpp"

#include <algorithm>
#include <atomic>
#include <cmath>
#include <cstdint>
#include <vector>

namespace enkerli {

/** One SysEx message for the output: the bytes stay valid until the next block. */
struct SuiteSysex { const uint8_t* data = nullptr; uint32_t size = 0; };

class SuiteCues
{
public:
    static constexpr uint32_t kMaxFrame = 1024;   // packages/protocol keeps frames under 1 KB (834 bytes)

    struct Set
    {
        struct Cue { double q; std::vector<uint8_t> bytes; };
        std::vector<Cue> cues;
        std::vector<std::vector<uint8_t>> once;
    };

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
                if (q >= 0.0 && suiteFrame(b)) s->cues.push_back({ q, std::move(b) });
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
        if (! w.ok || fCurrent == nullptr) { fArmed = true; return 0; }   // stopped: send once when it starts again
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
            if (at < w.end && n < room) out[n++] = { c.bytes.data(), (uint32_t) c.bytes.size() };
        }
        return n;
    }

private:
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
