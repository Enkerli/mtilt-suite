// SPDX-License-Identifier: Unlicense
// The Cardenza's Cushion against Vane's, on a computer.
//   V=~/Documents/Coding/Vane/Cushion/Source
//   c++ -std=c++17 -O2 -I components/cushion -I $V -DVANE_REVERB="\"$V/CushionReverb.h\"" tests/cushion_vs_vane.cpp -o cvv && ./cvv
// 1. The same design (32 or 16 lines, 48 reflections a side) in both: the same input, the same knobs moving (a new
//    ROOM, SIZE, PRE-DELAY, MIX, DECAY, ...), sample by sample: they must agree to float rounding (the changes
//    reorder sums), within 1e-4 of the peak.
// 1c. The Cardenza's quick ROOM (one network) against Vane's two.
// 2. What the network's size does to the room, with Cushion's own measures (Analysis.h, as cushion-measure): Vane's
//    64 lines (the plugin), Vane's at 32, this copy at 32 and 16 with several reflection counts: decay, echo
//    density, ringing, L/R correlation.
#include <cmath>
#include <cstdio>
#include <vector>

#define cushion vane_cushion
#include VANE_REVERB      // Vane's own header, by its path
#undef cushion
#include "CushionReverb.h"
#include "Analysis.h"

namespace {

template <class R, class P>
std::vector<float> run(R& r, P p, int seconds, bool moves, int block = 128)
{
    const double fs = 44100;
    const size_t n = (size_t) (seconds * fs);
    std::vector<float> inL(n), inR(n), L(n), Rt(n), out;
    uint32_t rng = 7;
    for (size_t i = 0; i < n; ++i)
    {
        rng = rng * 1664525u + 1013904223u;
        const float x = (i / 4410) % 5 == 0 ? (int32_t) rng * 2.0e-10f : 0.0f;   // a 0.1 s burst every 0.5 s
        inL[i] = x; inR[i] = 0.6f * x;
    }
    r.setParams(p);
    r.reset();
    for (size_t at = 0; at < n; at += (size_t) block)
    {
        const double t = at / fs;
        if (moves)
        {
            P q = p;
            if (t > 0.7) q.seed = 3;                            // a new ROOM: two networks, then one
            if (t > 1.6) q.size = 0.8f;                         // SIZE: the lines glide, the reflections crossfade
            if (t > 2.4) q.predelay = 30.0f;                    // PRE-DELAY: a crossfade
            if (t > 3.0) q.mix = 0.6f, q.decay = 2.0f;          // MIX and DECAY glide
            if (t > 3.6) q.warmth = 0.2f, q.motion = 0.9f, q.width = 1.6f, q.tone = 0.8f;
            r.setParams(q);
        }
        const int m = (int) std::min<size_t>((size_t) block, n - at);
        r.process(inL.data() + at, inR.data() + at, L.data() + at, Rt.data() + at, m);
    }
    out = L;
    out.insert(out.end(), Rt.begin(), Rt.end());
    return out;
}

struct Sum { double t30 = 0, d7 = 0, d95 = 0, r1 = 0, r2 = 0, lr = 0; };

template <class R, class P, class D>
Sum measure(int lines, int taps)
{
    const double fs = 44100;
    Sum a;
    const int seeds = 6;
    for (int s = 1; s <= seeds; ++s)
    {
        static R r;
        r = R();
        D d; d.lines = lines; d.erTaps = taps;
        r.setDesign(d); r.prepare(fs);
        P p; p.seed = (uint32_t) s; p.mix = 1; p.output = 0;
        r.setParams(p); r.reset();
        const size_t n = (size_t) (3.0 * fs);
        std::vector<float> in(n, 0.0f), L(n), R2(n);
        in[0] = 1;
        for (size_t at = 0; at < n; at += 128) r.process(in.data() + at, in.data() + at, L.data() + at, R2.data() + at, (int) std::min<size_t>(128, n - at));
        a.t30 += cushion::analysis::decayOf(cushion::analysis::octaveBand(L, 707, fs), fs).t30 / seeds;
        size_t first = 0;
        while (first < L.size() && std::fabs(L[first]) < 1e-6f) ++first;
        const auto ned = cushion::analysis::echoDensity(std::vector<float>(L.begin() + (long) first, L.end()), fs);
        a.d7 += cushion::analysis::densityTime(ned, 0.7) / seeds;
        a.d95 += cushion::analysis::densityTime(ned, 0.95) / seeds;
        a.r1 += cushion::analysis::ringing(L, fs, 0.15, 0.65).per10k / seeds;
        a.r2 += cushion::analysis::ringing(L, fs, 0.65, 1.15).per10k / seeds;
        a.lr += cushion::analysis::correlation(L, R2, (size_t) (0.1 * fs), (size_t) (0.6 * fs)) / seeds;
    }
    return a;
}

void print(const char* name, const Sum& a)
{
    std::printf("%-28s T30 %.2f s  density .7/.95 %3.0f/%3.0f ms  ringing %4.1f %4.1f  L/R %5.2f\n", name, a.t30, a.d7, a.d95, a.r1,
                a.r2, a.lr);
}

}  // namespace

int main()
{
    int failures = 0;
    // 1. sample by sample, at the plugin's halved size (32 lines) and at the firmware's (16), in blocks of 128 and 37
    //    (runs that do not end on the 16-sample control step)
    for (int lines : {32, 16})
        for (int block : {128, 37})
        {
            static vane_cushion::Reverb v;
            static cushion::Reverb c;
            v = vane_cushion::Reverb();
            c = cushion::Reverb();
            vane_cushion::Design dv; dv.lines = lines; dv.erTaps = 48;
            cushion::Design dc; dc.lines = lines; dc.erTaps = 48;
            v.setDesign(dv); v.prepare(44100);
            c.setDesign(dc); c.prepare(44100);
            vane_cushion::Params pv; cushion::Params pc;
            const auto a = run(v, pv, 5, true, block), b = run(c, pc, 5, true, block);
            double worst = 0, peak = 0;
            for (size_t i = 0; i < a.size(); ++i) { worst = std::max(worst, (double) std::fabs(a[i] - b[i])); peak = std::max(peak, (double) std::fabs(a[i])); }
            const bool ok = worst < 1e-4 * peak && std::isfinite(worst);
            std::printf("%d lines, blocks of %3d, knobs moving, 5 s: largest difference %.2e (peak %.3f): %s\n", lines, block, worst, peak,
                        ok ? "PASS" : "FAIL");
            failures += !ok;
        }
    // 1b. the Cardenza's coarse ramps (Design::coarseRamp: the losses every 32 samples, a run at its ramp's mean)
    //     against Vane's per-sample ramps: close, not the same (within 1e-3 of the peak)
    {
        static vane_cushion::Reverb v;
        static cushion::Reverb c;
        v = vane_cushion::Reverb();
        c = cushion::Reverb();
        vane_cushion::Design dv; dv.lines = 16; dv.erTaps = 48;
        cushion::Design dc; dc.lines = 16; dc.erTaps = 48; dc.coarseRamp = true;
        v.setDesign(dv); v.prepare(44100);
        c.setDesign(dc); c.prepare(44100);
        vane_cushion::Params pv; cushion::Params pc;
        const auto a = run(v, pv, 5, true), b = run(c, pc, 5, true);
        double worst = 0, peak = 0, err = 0, sig = 0;
        for (size_t i = 0; i < a.size(); ++i)
        {
            const double d = (double) a[i] - b[i];
            worst = std::max(worst, std::fabs(d)); peak = std::max(peak, (double) std::fabs(a[i]));
            err += d * d; sig += (double) a[i] * a[i];
        }
        const bool ok = worst < 1e-3 * peak && std::isfinite(worst);
        std::printf("coarse ramps, 16 lines, knobs moving: largest difference %.2e (peak %.3f), difference %.0f dB under the sound: %s\n",
                    worst, peak, 10.0 * std::log10(sig / std::max(err, 1e-30)), ok ? "PASS" : "FAIL");
        failures += !ok;
    }
    // 1c. the Cardenza's quick ROOM (one network): as Vane's until the change at 0.7 s; the new room playing the
    //     next burst (1.0 to 1.5 s) as loud as Vane's, within 3 dB
    {
        static vane_cushion::Reverb v;
        static cushion::Reverb c;
        vane_cushion::Design dv; dv.lines = 32; dv.erTaps = 48;
        cushion::Design dc; dc.lines = 32; dc.erTaps = 48; dc.quickRoom = true; dc.clearLines = 2;
        v.setDesign(dv); v.prepare(44100);
        c.setDesign(dc); c.prepare(44100);
        vane_cushion::Params pv; cushion::Params pc;
        const auto a = run(v, pv, 2, true), b = run(c, pc, 2, true);
        const size_t half = a.size() / 2, change = (size_t) (0.7 * 44100) / 128 * 128;
        double worst = 0, peak = 0, ea = 0, eb = 0;
        bool finite = true;
        for (size_t i = 0; i < half; ++i)
        {
            for (size_t c2 : {i, half + i})
            {
                if (i < change) { worst = std::max(worst, (double) std::fabs(a[c2] - b[c2])); peak = std::max(peak, (double) std::fabs(a[c2])); }
                if (i >= 44100 && i < 66150) { ea += (double) a[c2] * a[c2]; eb += (double) b[c2] * b[c2]; }
                finite = finite && std::isfinite(b[c2]);
            }
        }
        const double db = 10.0 * std::log10(eb / ea);
        const bool ok = finite && worst < 1e-4 * peak && std::fabs(db) < 3.0;
        std::printf("quick ROOM: before the change %.2e (peak %.3f); the next burst %+.2f dB from Vane's: %s\n", worst, peak, db,
                    ok ? "PASS" : "FAIL");
        failures += !ok;
    }
    // 2. the room by the network's size
    print("Vane, 64 lines, 96 taps", measure<vane_cushion::Reverb, vane_cushion::Params, vane_cushion::Design>(64, 96));
    print("Vane, 32 lines, 48 taps", measure<vane_cushion::Reverb, vane_cushion::Params, vane_cushion::Design>(32, 48));
    print("Cardenza, 32 lines, 48 taps", measure<cushion::Reverb, cushion::Params, cushion::Design>(32, 48));
    print("Cardenza, 32 lines, 32 taps", measure<cushion::Reverb, cushion::Params, cushion::Design>(32, 32));
    print("Cardenza, 16 lines, 48 taps", measure<cushion::Reverb, cushion::Params, cushion::Design>(16, 48));
    print("Cardenza, 16 lines, 64 taps", measure<cushion::Reverb, cushion::Params, cushion::Design>(16, 64));
    return failures ? 1 : 0;
}
