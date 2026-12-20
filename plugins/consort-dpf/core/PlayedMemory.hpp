/*
 * PlayedMemory: what Consort sent out in the last two minutes, so its Keep keeps what it just played
 * (docs/KEEP.md, Alex 2026-12-20: "What it played"), as every other piece's Keep does.
 *
 * The audio thread adds each block's outgoing events (after they are sorted) with their place in a running
 * count of frames; Keep, on another thread, copies the stretch it wants. "The last phrase" is as Vane's: from a
 * note that starts after at least two seconds without notes, to the last note's end plus a short tail, at most
 * the memory. A clip that loops without a gap is one phrase since it started playing.
 *
 * Threads: add() on the audio thread (no locks, no allocation: the buffer is made once, in the constructor);
 * collect() on one other thread. Like Vane's take keeper, the reader copies what it needs while the audio
 * thread writes ahead of it, with a second of margin at the oldest end. Plain C++, no DPF.
 */

#ifndef CONSORT_PLAYED_MEMORY_HPP_INCLUDED
#define CONSORT_PLAYED_MEMORY_HPP_INCLUDED

#include "ClipScheduler.hpp"

#include <algorithm>
#include <atomic>
#include <cstdint>
#include <memory>
#include <vector>

namespace consort {

class PlayedMemory
{
public:
    static constexpr double kSeconds = 120.0;
    static constexpr int kEvents = 1 << 16;   // about 550 events a second for two minutes

    struct Event { int64_t frame = 0; uint8_t data[3] = {0, 0, 0}; uint8_t size = 0; };

    PlayedMemory() : fRing(new Event[kEvents]) {}

    /** Audio thread: one block's outgoing events, sorted, and what the block was played at. */
    void add(const enkerli::EventBlock& out, uint32_t frames, double sampleRate, double bpm) noexcept
    {
        if (sampleRate <= 0.0)
            return;
        if (sampleRate != fRate.load(std::memory_order_relaxed))
        {
            // a new rate: start over (frames at another rate don't line up)
            fRate.store(sampleRate, std::memory_order_relaxed);
            fCount.store(0, std::memory_order_relaxed);
            fTotal.store(0, std::memory_order_relaxed);
            fHeld = 0;
            fLastActive.store(-(int64_t) (10 * sampleRate), std::memory_order_relaxed);
            fPhraseStart.store(0, std::memory_order_relaxed);
        }
        const int64_t base = fTotal.load(std::memory_order_relaxed);
        for (uint32_t i = 0; i < out.size(); ++i)
        {
            const enkerli::MidiEvent& e = out[i];
            const int64_t at = base + e.frame;
            const int kind = e.data[0] & 0xF0;
            if (kind == 0x90 && e.size >= 3 && e.data[2] > 0)
            {
                if (fHeld == 0 && at - fLastActive.load(std::memory_order_relaxed) > (int64_t) (2.0 * sampleRate))
                    fPhraseStart.store(at, std::memory_order_relaxed);
                ++fHeld;
                fLastActive.store(at, std::memory_order_relaxed);
            }
            else if (kind == 0x80 || kind == 0x90)
            {
                fHeld = std::max(0, fHeld - 1);
                fLastActive.store(at, std::memory_order_relaxed);
            }
            else if (kind == 0xB0 && e.size >= 3 && (e.data[1] == 120 || e.data[1] == 123))
                fHeld = 0;
            const int64_t n = fCount.load(std::memory_order_relaxed);
            Event& slot = fRing[(size_t) (n % kEvents)];
            slot.frame = at; slot.size = e.size;
            slot.data[0] = e.data[0]; slot.data[1] = e.data[1]; slot.data[2] = e.data[2];
            fCount.store(n + 1, std::memory_order_release);
        }
        if (fHeld > 0)
            fLastActive.store(base + frames, std::memory_order_relaxed);
        if (bpm > 0.0)
            fBpm.store(bpm, std::memory_order_relaxed);
        fTotal.store(base + frames, std::memory_order_release);
    }

    struct Stretch
    {
        double rate = 48000.0, bpm = 120.0, seconds = 0.0;
        std::vector<Event> events;   // frames from the stretch's start
    };

    /** Another thread: the last `seconds` (0: the last phrase). False with `why` when there is nothing to keep. */
    bool collect(double seconds, Stretch& s, const char*& why) const
    {
        const double rate = fRate.load(std::memory_order_relaxed);
        const int64_t now = fTotal.load(std::memory_order_acquire);
        if (rate <= 0.0 || now <= 0) { why = "Consort hasn't played yet"; return false; }
        const int64_t cap = (int64_t) (kSeconds * rate);
        const int64_t oldest = std::max<int64_t>(0, now - cap + (int64_t) rate);
        int64_t start, end = now;
        if (seconds > 0.0)
            start = now - (int64_t) (seconds * rate);
        else
        {
            start = fPhraseStart.load(std::memory_order_relaxed) - (int64_t) (0.3 * rate);
            end = std::min(now, fLastActive.load(std::memory_order_relaxed) + (int64_t) (1.5 * rate));
            if (end <= start) { why = "Consort hasn't played a phrase yet"; return false; }
        }
        start = std::max(start, oldest);
        if (end - start < (int64_t) (0.1 * rate)) { why = "Consort hasn't played yet"; return false; }

        s.rate = rate;
        s.bpm = fBpm.load(std::memory_order_relaxed);
        s.seconds = (double) (end - start) / rate;
        s.events.clear();
        const int64_t n = fCount.load(std::memory_order_acquire);
        for (int64_t i = std::max<int64_t>(0, n - kEvents + 64); i < n; ++i)   // (the oldest few may be being overwritten)
        {
            Event e = fRing[(size_t) (i % kEvents)];
            if (e.frame < start || e.frame >= end)
                continue;
            e.frame -= start;
            s.events.push_back(e);
        }
        bool notes = false;
        for (const Event& e : s.events)
            notes |= (e.data[0] & 0xF0) == 0x90 && e.size >= 3 && e.data[2] > 0;
        if (! notes) { why = "Consort played no notes then"; return false; }
        return true;
    }

private:
    std::unique_ptr<Event[]> fRing;
    std::atomic<int64_t> fCount { 0 }, fTotal { 0 }, fLastActive { 0 }, fPhraseStart { 0 };
    std::atomic<double> fRate { 0.0 }, fBpm { 120.0 };
    int fHeld = 0;   // audio thread only
};

} // namespace consort

#endif // CONSORT_PLAYED_MEMORY_HPP_INCLUDED
