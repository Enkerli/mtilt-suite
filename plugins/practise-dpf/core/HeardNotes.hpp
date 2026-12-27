/*
 * The notes coming in, and breath (CC2), for Practise's page (docs/excerpts/practice-panel.mjs). It came from the
 * Take Player, where Practise began (2026-12-21), when Practise became a piece of its own (2026-12-24).
 *
 * MIDI that comes in still passes through untouched (PractisePlugin::run). Beside that, each note on, note
 * off and breath controller (CC2, kept with a practice take as Motifs Exchange keeps it) is copied here, stamped with the wall clock in milliseconds (the time of its block plus its frame),
 * so the page can place it on its own clock: performance.timeOrigin + performance.now() is the same clock.
 *
 * One writer (the audio thread) and one reader (the page's thread), no locks: a ring of a fixed size. When the
 * page is closed nobody reads, the ring fills and new notes are dropped, and the page ignores anything older
 * than a moment when it opens. Nothing is allocated on the audio thread.
 *
 * The page hears them as "practiseHeard": [[ms, status, data1, data2], ...].
 */

#ifndef PRACTISE_HEARD_NOTES_HPP_INCLUDED
#define PRACTISE_HEARD_NOTES_HPP_INCLUDED

#include <atomic>
#include <chrono>
#include <cstdint>
#include <cstdio>
#include <string>

namespace practise {

class HeardNotes
{
public:
    static constexpr uint32_t kSize = 1024;   // a power of two

    struct Event { double ms; uint8_t status, d1, d2; };

    /** The wall clock now, in milliseconds since 1970 (as the page's performance.timeOrigin + now()). */
    static double nowMs()
    {
        using namespace std::chrono;
        return (double) duration_cast<microseconds>(system_clock::now().time_since_epoch()).count() / 1000.0;
    }

    /** The audio thread: a MIDI message, if it is a note on, a note off or breath (CC2). Returns whether it was kept. */
    bool push(const double ms, const uint8_t* const data, const uint32_t size)
    {
        if (size < 3) return false;
        const uint8_t kind = data[0] & 0xF0;
        if (kind != 0x80 && kind != 0x90 && ! (kind == 0xB0 && data[1] == 2)) return false;
        const uint32_t w = fWrite.load(std::memory_order_relaxed), r = fRead.load(std::memory_order_acquire);
        if (w - r >= kSize) { fDropped.fetch_add(1, std::memory_order_relaxed); return false; }
        fRing[w & (kSize - 1)] = { ms, data[0], (uint8_t) (data[1] & 0x7F), (uint8_t) (data[2] & 0x7F) };
        fWrite.store(w + 1, std::memory_order_release);
        return true;
    }

    /** The page's thread: everything heard since the last call, as JSON ("" when nothing came). */
    std::string drainJson()
    {
        const uint32_t w = fWrite.load(std::memory_order_acquire);
        uint32_t r = fRead.load(std::memory_order_relaxed);
        if (r == w) return std::string();
        std::string out = "[";
        char buf[64];
        for (bool first = true; r != w; ++r, first = false)
        {
            const Event& e = fRing[r & (kSize - 1)];
            std::snprintf(buf, sizeof buf, "%s[%.3f,%u,%u,%u]", first ? "" : ",", e.ms, (unsigned) e.status, (unsigned) e.d1, (unsigned) e.d2);
            out += buf;
        }
        fRead.store(r, std::memory_order_release);
        out += "]";
        return out;
    }

    uint32_t dropped() const { return fDropped.load(std::memory_order_relaxed); }

private:
    Event fRing[kSize] {};
    std::atomic<uint32_t> fWrite { 0 }, fRead { 0 }, fDropped { 0 };
};

} // namespace practise

#endif
