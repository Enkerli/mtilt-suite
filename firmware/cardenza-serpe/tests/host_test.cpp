// SPDX-License-Identifier: GPL-3.0-only
// Serpe's lanes on a desktop: every preset parses, and the clock puts the hits where Serpe puts them.
// cc -std=c99 -c ../components/mvane-upi/upi.c && c++ -std=c++17 -I ../main -I ../components/mvane-upi host_test.cpp upi.o
#include <cmath>
#include <cstdio>
#include <vector>
#include "Serpe.hpp"

namespace {
int g_fail = 0;
void Check(bool ok, const char* what) { std::printf("%s %s\n", ok ? "ok  " : "FAIL", what); g_fail += !ok; }
struct Hit { int lane, sound; double vel; long frame; };

std::vector<Hit> Run(serpe::Sequencer& s, long frames)
{
    std::vector<Hit> hits;
    long t = 0;
    while (t < frames)
    {
        const int block = 128;
        s.Advance(block, [&](int lane, int sound, double vel, int at) { if (t + at < frames) hits.push_back({lane, sound, vel, t + at}); });
        t += block;
    }
    return hits;
}
}

int main()
{
    using namespace serpe;
    for (const Preset& p : kPresets)
    {
        LaneSpec spec;
        const bool ok = Parse(p.text, spec);
        char what[64];
        std::snprintf(what, sizeof what, "%c %-18s %2u steps, %2u onsets%s", p.key, p.text, spec.base.n, upi_onsets(&spec.base),
                      spec.prog.kind ? ", progressive" : "");
        Check(ok, what);
    }
    LaneSpec bad;
    Check(!Parse("E(3,", bad), "a half-written pattern is not understood");

    // Cycle lock at 120 BPM, 4 beats: a cycle is 2 s = 88200 frames. E(3,8) against E(4,16).
    Sequencer s;
    s.SetRate(44100);
    s.SetTempo(120);
    s.SetCycleBeats(4);
    LaneSpec a, b;
    Parse("E(3,8)", a);
    a.sound = 0;
    Parse("E(4,16)", b);
    b.sound = 2;
    s.SetLane(0, a, true);
    s.SetLane(1, b, true);
    s.Start();
    auto hits = Run(s, 88200 * 2);
    std::vector<long> lane0, lane1;
    for (const Hit& h : hits) (h.lane == 0 ? lane0 : lane1).push_back(h.frame);
    std::printf("     E(3,8): ");
    for (long f : lane0) std::printf("%ld ", f);
    std::printf("\n");
    // E(3,8) = 10010010: steps 0 3 6 of 8, each 11025 frames
    const long want0[6] = {0, 33075, 66150, 88200, 121275, 154350};
    bool ok0 = lane0.size() == 6;
    for (int i = 0; ok0 && i < 6; ++i) ok0 = std::labs(lane0[i] - want0[i]) <= 1;
    Check(ok0, "cycle lock: E(3,8) on steps 0 3 6 of an 8-step cycle, twice");
    Check(lane1.size() == 8 && std::labs(lane1[1] - 22050) <= 1, "E(4,16): a beat apart, in the same cycle");

    // Step lock: sixteenths (5512.5 frames); E(3,8) is half the cycle's length and comes round twice as often.
    s.SetLock(kStepLock);
    s.Start();
    hits = Run(s, 88200);
    int n0 = 0, n1 = 0;
    for (const Hit& h : hits) (h.lane == 0 ? n0 : n1)++;
    Check(n0 == 6 && n1 == 4, "step lock: 8 steps twice in 16 sixteenths");

    // Progressive: E(1,8)>8 gains an onset each cycle (Euclid), back to the base after 8.
    s.SetLock(kCycleLock);
    LaneSpec p;
    Parse("E(1,8)>8", p);
    s.SetLane(0, p, true);
    b.muted = true;
    s.SetLane(1, b, false);
    s.Start();
    hits = Run(s, 88200 * 4);
    int perCycle[4] = {};
    for (const Hit& h : hits) if (h.lane == 0 && h.frame < 88200 * 4) perCycle[h.frame / 88200]++;
    std::printf("     E(1,8)>8 onsets a cycle: %d %d %d %d\n", perCycle[0], perCycle[1], perCycle[2], perCycle[3]);
    Check(perCycle[0] == 1 && perCycle[1] == 2 && perCycle[2] == 3 && perCycle[3] == 4, "progressive: one more onset each time round");
    Check(std::count_if(hits.begin(), hits.end(), [](const Hit& h) { return h.lane == 1; }) == 0, "a muted lane is silent");

    // Accents: E(4,4){10} alternates loud and soft, across cycles.
    LaneSpec acc;
    Parse("{10}E(4,4)", acc);
    s.SetLane(0, acc, true);
    s.Start();
    hits = Run(s, 88200 * 2);
    bool alt = hits.size() == 8;
    for (size_t i = 0; alt && i < hits.size(); ++i) alt = (hits[i].vel > 0.9) == (i % 2 == 0);
    Check(alt, "accents alternate, onset by onset");

    // Transforms: E(3,8) toward 5 onsets, turned 2 steps.
    LaneSpec t;
    Parse("E(3,8)", t);
    t.onsets = 5;
    t.rotate = 2;
    const upi_pattern h = Heard(t.base, t);
    Check(upi_onsets(&h) == 5 && upi_onset(&h, 2), "transforms: five onsets by Barlow, rotated");

    // A new pattern while playing keeps the place in the cycle.
    s.SetLane(0, a, true);
    s.Start();
    Run(s, 44100);   // half a cycle
    LaneSpec e5;
    Parse("E(5,16)", e5);
    s.SetLane(0, e5, true);
    hits = Run(s, 44100);
    Check(!hits.empty() && hits[0].frame >= 0 && hits[0].frame < 44100, "a pattern changed mid-cycle carries on from there");
    std::printf(g_fail ? "%d FAILED\n" : "all passed\n", g_fail);
    return g_fail ? 1 : 0;
}
