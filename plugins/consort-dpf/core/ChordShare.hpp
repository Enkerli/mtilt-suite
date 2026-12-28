// SPDX-License-Identifier: CC0-1.0
/*
 * ChordShare: leaves the chord a piece plays now (SuiteCues' now()) in the suite library folder, as
 * <library>/chords/<instance>.json (packages/library/native/SuiteChords.hpp), for the pieces that read it there:
 * Cushion keeps it in its takes, Swoop follows it. It is the way around hosts that drop SysEx between plug-ins.
 *
 * service() reads the chord now and writes the file when it changes, and every two seconds so readers know the sender
 * is still here; the file goes when the ChordShare does. Call service() often from a non-real-time thread (a worker),
 * or start() a thread of its own for it (a plug-in with no worker). Never the audio thread.
 */
#ifndef ENKERLI_CHORD_SHARE_HPP_INCLUDED
#define ENKERLI_CHORD_SHARE_HPP_INCLUDED

#include "SuiteCues.hpp"

#include <atomic>
#include <chrono>
#include <mutex>
#include <random>
#include <string>
#include <thread>

namespace enkerli {

class ChordShare
{
public:
    explicit ChordShare(std::string from) : fFrom(std::move(from)), fInstance(randomId()) {}
    ~ChordShare() { stop(); suitechords::forget(fInstance); }

    /** The group its chords are for (empty: everyone), as group takes have it. Any thread. */
    void setGroup(const std::string& g) { const std::lock_guard<std::mutex> l(fMutex); fGroup = g; }
    const std::string& instance() const { return fInstance; }

    /** Writes the chord now when it changed, and every two seconds. A non-real-time thread. */
    void service(const SuiteCues& cues)
    {
        const std::lock_guard<std::mutex> l(fMutex);
        SuiteCues::Now now;
        const bool changed = cues.now(now);
        if (changed) { fNow = now; fHave = true; }
        if (! fHave) return;
        const int64_t t = suitechords::steadyNanos();
        if (! changed && t - fWritten < 2'000'000'000) return;
        suitechords::Chord c;
        c.from = fFrom; c.instance = fInstance; c.group = fGroup;
        c.symbol = fNow.chord.symbol; c.next = fNow.chord.next;
        c.pcs = fNow.chord.pcs; c.root = fNow.chord.root;
        c.at = fNow.at; c.playing = fNow.playing;
        std::string why;
        if (suitechords::write(c, why)) fWritten = t;
        else fWritten = t;   // (no library folder: try again in two seconds, not at every call)
    }

    /** A thread of its own calling service() twenty times a second, until stop() (or the ChordShare goes). */
    void start(const SuiteCues& cues)
    {
        if (fThread.joinable()) return;
        fRun.store(true);
        fThread = std::thread([this, &cues] {
            while (fRun.load())
            {
                service(cues);
                std::this_thread::sleep_for(std::chrono::milliseconds(50));
            }
        });
    }
    void stop()
    {
        fRun.store(false);
        if (fThread.joinable()) fThread.join();
    }

private:
    static std::string randomId()
    {
        std::random_device rd;
        std::mt19937_64 g(((uint64_t) rd() << 32) ^ rd() ^ (uint64_t) suitechords::steadyNanos());
        static const char* hex = "0123456789abcdef";
        std::string s;
        for (int i = 0; i < 16; ++i) s += hex[g() & 15];
        return s;
    }

    const std::string fFrom, fInstance;
    std::mutex fMutex;
    std::string fGroup;
    SuiteCues::Now fNow;
    bool fHave = false;
    int64_t fWritten = 0;
    std::atomic<bool> fRun { false };
    std::thread fThread;
};

} // namespace enkerli

#endif
