// SPDX-License-Identifier: GPL-3.0-only
// Serpe's lanes on the Cardenza, apart from the hardware (the host test builds it as it is): four lanes, each a
// rhythm written in UPI (Serpe's notation, components/mvane-upi), each on a drum of the suite's kit, clocked as
// Serpe clocks them:
//   cycle lock (Serpe's default, POLYRHYTHM): every lane spans the same cycle, a lane's step is the cycle over its own
//     steps, so 3 against 16 is a true cross-rhythm;
//   step lock (POLYMETER): every step is the same length, lanes of different lengths drift and realign.
// A lane's text may be progressive (E(1,8)>8, tresillo%1): it changes each time it comes round. The panel's
// transforms (onsets toward a number by Barlow's indispensability, rotation) apply after that.

#pragma once

#include <cstdint>
#include <cstring>

extern "C" {
#include "upi.h"
}

namespace serpe {

constexpr int kLanes = 4;
constexpr int kTextMax = 40;        // a lane's text, its terminator included
constexpr int kStepsPerBeat = 4;    // step lock: sixteenths

enum Lock : uint8_t { kCycleLock, kStepLock };

/** A lane as the player sets it: what the text says, and what is done to it. */
struct LaneSpec
{
    upi_pattern base{};     // trigger 1's pattern, as written
    upi_prog prog{};        // its progressive tail (kind 0: none)
    uint8_t onsets = 0;     // toward this many onsets (0: as written)
    uint8_t rotate = 0;     // steps to the right
    int8_t sound = 0;       // drumsynth::Sound
    bool muted = false;
};

/** Parses a lane's text; false (spec unchanged) if UPI does not understand it. */
inline bool Parse(const char* text, LaneSpec& spec)
{
    upi_pattern p{};
    upi_prog g{};
    if (upi_parse_prog(text, &p, &g) != 0 || p.n == 0) return false;
    spec.base = p;
    spec.prog = g;
    return true;
}

/** The pattern heard: the progression's current one, then the transforms. */
inline upi_pattern Heard(const upi_pattern& current, const LaneSpec& spec)
{
    upi_pattern p = current;
    upi_transform(&p, spec.onsets, spec.rotate);
    return p;
}

/** Patterns to try, one a letter key (rows q, a, z): Serpe's names, the classics, and its notation's ideas. */
struct Preset
{
    char key;
    const char* text;
};
inline constexpr Preset kPresets[] = {
    {'q', "tresillo"}, {'w', "cinquillo"}, {'e', "E(5,8)"}, {'r', "E(7,12)"}, {'t', "E(5,16)"},
    {'y', "E(9,16)"}, {'u', "B(5,16)"}, {'i', "W(5,16)"}, {'o', "P(3,0)"}, {'p', "D(5,8)"},
    {'a', "E(4,16)"}, {'s', "0000100000001000"}, {'d', "{10}E(8,16)"}, {'f', "{1000}E(16,16)"}, {'g', "E(3,8)+E(2,8,4)"},
    {'h', "A(3,3,2)"}, {'j', "[0,3,6,10,12]:16"}, {'k', "0x94"}, {'l', "M:sos"},
    {'z', "E(1,8)>8"}, {'x', "E(3,8)%1"}, {'c', "B(1,16)>16"}, {'v', "tri+pent"}, {'b', "E(5,12)"},
    {'n', "E(7,16,14)"}, {'m', "hex"},
};
inline const char* PresetFor(char key)
{
    for (const Preset& p : kPresets)
        if (p.key == key) return p.text;
    return nullptr;
}

/** The lanes' clock and their hits, on the audio side: advance() a block at a time. */
class Sequencer
{
public:
    void SetRate(double sampleRate) { rate_ = sampleRate; Retime(); }
    void SetTempo(double bpm) { bpm_ = bpm; Retime(); }
    void SetCycleBeats(int beats) { cycleBeats_ = beats; Retime(); }
    void SetLock(Lock lock) { lock_ = lock; Retime(); }

    /** A lane's new spec. With new_pattern, its progression starts again from the text; its place in the cycle stays
     *  (the same fraction of it in cycle lock, the same step in step lock). */
    void SetLane(int i, const LaneSpec& spec, bool newPattern)
    {
        Lane& l = lanes_[i];
        const double fraction = l.n ? l.pos / l.n : 0;
        l.spec = spec;
        if (newPattern || !l.ready)
        {
            l.current = spec.base;
            l.trigger = 1;
        }
        l.ready = true;
        l.heard = Heard(l.current, l.spec);
        const int oldN = l.n;
        l.n = l.heard.n;
        if (lock_ == kCycleLock && oldN) l.pos = fraction * l.n;
        else
            while (l.pos >= l.n) l.pos -= l.n;
        l.next = static_cast<int>(l.pos);
        if (l.next < l.pos) ++l.next;
        Retime();
    }

    void Start()
    {
        for (Lane& l : lanes_)
        {
            l.pos = 0;
            l.next = 0;
            l.onsets = 0;
            l.cycles = 0;
            if (l.ready)
            {
                l.current = l.spec.base;
                l.trigger = 1;
                l.heard = Heard(l.current, l.spec);
                l.n = l.heard.n;
            }
        }
        playing_ = true;
        Retime();
    }
    void Stop() { playing_ = false; }
    bool Playing() const { return playing_; }

    /** frames of time: each onset reached calls hit(lane, sound, velocity 0..1, frame offset in the block). */
    template <class Hit>
    void Advance(int frames, Hit&& hit)
    {
        if (!playing_) return;
        for (int i = 0; i < kLanes; ++i)
        {
            Lane& l = lanes_[i];
            if (!l.ready || l.n == 0 || l.perFrame <= 0) continue;
            double at = 0;
            for (int guard = 0; guard < 256; ++guard)
            {
                const double toNext = (l.next - l.pos) / l.perFrame;
                if (at + toNext >= frames)
                {
                    l.pos += l.perFrame * (frames - at);
                    break;
                }
                at += toNext;
                l.pos = l.next;
                if (l.next >= l.n)   // the cycle comes round: the progression moves on
                {
                    Wrap(l);
                    continue;
                }
                const int step = l.next++;
                if (upi_onset(&l.heard, static_cast<uint32_t>(step)))
                {
                    const bool accent = upi_accent(&l.heard, l.onsets++) != 0;
                    if (!l.spec.muted)
                    {
                        const int frame = static_cast<int>(at + 0.5);   // the nearest frame (a hit due at the block's end: its last)
                        hit(i, l.spec.sound, accent ? 1.0 : 0.68, frame < frames ? frame : frames - 1);
                    }
                }
                l.lastStep = step;
            }
        }
    }

    // What the screen shows (read from another task: a frame's tearing at worst).
    int Steps(int i) const { return lanes_[i].n; }
    int LastStep(int i) const { return playing_ ? lanes_[i].lastStep : -1; }
    uint32_t Cycles(int i) const { return lanes_[i].cycles; }
    uint32_t Trigger(int i) const { return lanes_[i].trigger; }
    const upi_pattern& Pattern(int i) const { return lanes_[i].heard; }

private:
    struct Lane
    {
        LaneSpec spec{};
        upi_pattern current{}, heard{};
        double pos = 0, perFrame = 0;
        int n = 0, next = 0, lastStep = -1;
        uint32_t onsets = 0, cycles = 0, trigger = 1;
        bool ready = false;
    };

    void Wrap(Lane& l)
    {
        ++l.cycles;
        if (l.spec.prog.kind != 0)
        {
            upi_prog_next(&l.spec.prog, &l.spec.base, &l.current, l.trigger);
            ++l.trigger;
        }
        l.heard = Heard(l.current, l.spec);
        l.n = l.heard.n ? l.heard.n : 1;
        l.pos = 0;
        l.next = 0;
        RetimeLane(l);
    }

    void RetimeLane(Lane& l)
    {
        const double samplesPerBeat = rate_ * 60.0 / (bpm_ > 1 ? bpm_ : 1);
        l.perFrame = lock_ == kCycleLock ? l.n / (cycleBeats_ * samplesPerBeat) : kStepsPerBeat / samplesPerBeat;
    }

    void Retime()
    {
        for (Lane& l : lanes_) RetimeLane(l);
    }

    Lane lanes_[kLanes];
    double rate_ = 44100, bpm_ = 120;
    int cycleBeats_ = 4;
    Lock lock_ = kCycleLock;
    bool playing_ = false;
};

}  // namespace serpe
