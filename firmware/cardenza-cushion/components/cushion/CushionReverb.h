#pragma once
// Cushion: a reverb for wind and voice sections, after a small woody rehearsal room with carpet and fabric
// panels. Not dry, not metallic: the sound lingers, its highs die sooner than its mids, its lows don't boom,
// and no single resonance rings out. See docs/LITERATURE.md (what the research says about why reverbs sound
// metallic, and what "warm" might mean) and docs/DESIGN.md (how each finding became a choice here, and the
// measurements that chose between the candidates).
//
// The signal path, for each stereo sample:
//
//   in -> pre-delay -+-> EARLY: a random pattern of reflections on each side (random times, denser as time
//                    |          goes on, random signs, falling level), in three groups, each later group
//                    |          darker (more bounces on fabric) and smeared by a short allpass (DIFFUSION).
//                    |          To the output only.
//                    |
//                    +-> LATE: a 64-line feedback delay network, fed by the input itself (not by the early
//                               reflections: their pattern is a comb, and the tail would carry its colour for
//                               as long as it lasts). Each line loses, per pass, what its length should lose
//                               for four decay times (lows, mids, highs, air), through three first-order
//                               shelves. The lines are mixed through a Hadamard matrix after slow Givens
//                               rotations (MOTION), so the network's modes move without any delay length
//                               changing: no pitch wobble on a tuned chord.
//
//   out = dry and wet, equal power (MIX); WIDTH and TONE on the wet only; then OUTPUT, the whole output's level.
//
// No JUCE dependency; allocation only in prepare(); process() is real-time safe.
//
// THE CARDENZA'S COPY (firmware/cardenza-cushion): Vane's Cushion/Source/CushionReverb.h made to run on an ESP32-S3
// (240 MHz, two cores, a single-precision float unit that takes ~5 cycles to hand a result on, PSRAM behind a 32 KB
// cache). The sound's design is Vane's; what changed is how it is computed, and the network's size, which the
// firmware sets (Design::lines: 16 there, 64 in the plugin). SOURCE.md names Vane's commit; tests/cushion_vs_vane.cpp
// measures this copy against Vane's, sample by sample (within 1e-4 of the peak; the changes reorder sums).
//   - A network's lines are one buffer (Lines), each as long as it needs, not a power of two, all written at one
//     index: their read and write points fall on different cache sets (power-of-two lines written in step all fall
//     on one set, and evict each other). Only the lines in use are allocated.
//   - The tail runs in runs of up to 16 samples that end on the control step (lateBlock, lateRun): every line is
//     read and filtered for the whole run first, two lines side by side with their filters' state in registers
//     (readPairs), then mixed and written back sample by sample. A line is longer than a run, so nothing read was
//     written in it. The Hadamard transform is unrolled in registers (hadamardN), its scale folded into MOTION's
//     rotations (rcS, rsS), the denormal guard added once, to the transform's first input, which puts it on every
//     output. The output sums run in two halves.
//   - MOTION's angles use a short series for sin and cos (fastSin: off by under 4e-7 in -pi..pi), not the library's.
//   - The early reflections are read grouped by output side, group and source side (Early::off, gn, runs), and
//     summed a block at a time (tapSums): a tap moves one sample a sample, so its share of the whole block is one
//     run of plain reads along the pre-delay, added in Vane's order (left source's taps, then the right's). The
//     groups' filters then run sample by sample, as before. The pre-delay is exactly the size it needs (Ring: a
//     power of two would double it, too big for the internal RAM where the reflections' many reads are quick).
//   - The losses (coefs) take their exponentials from a short series (fastExp: within 1e-6), a shelf's square root
//     from half its decibels, and one reciprocal a shelf: the same filters, a third of the cost.
//   - Per sample, what only changes now and then is computed when it changes: the tail's level (an exp and a square
//     root, now in the 16-sample control step, where its decay time moves), the input's share in a network (a
//     cosine, only while a ROOM change hands it over), MIX's two square roots (only while MIX glides; the glide
//     lands within 1e-6).
//   - A block can be computed in four parts (begin, lateBlock, earlyBlock, end), so that two cores share it: the
//     tail is fed by the pre-delayed input, not by the reflections (Design::erToLate is 0 in Vane's voicing too), so
//     the tail and the reflections are independent. process() runs the four in turn. erToLate is not supported.
//   - Design::quickRoom: a ROOM change in one network. Vane runs the new room beside the old while the old rings out
//     (up to 1.5 s of two networks' work, more than a core has); here the old room fades out in 30 ms, its lines are
//     cleared a few a block, and the new room starts in them. The old tail is cut short instead of ringing out.
//   - processWet() is gone (the plugin's IR mode uses it; this copy has none).
//   - kLines and kTaps, the most a design may ask for, are 32 and 64 (Vane: 64 and 128): the state stays small.
//   - Design::coarseRamp: the losses recomputed every 32 samples while DECAY or SIZE move, each run at its ramp's mean.
//   - CUSHION_PROF_AT and CUSHION_PROF_ADD, empty unless defined before this header: hooks for a cycle-counting bench.
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <vector>

namespace cushion
{

// What the panel sets. Every change is gentle: a knob can move while the sound plays and add nothing of its
// own (no click, no zipper). How each one moves is in Reverb::setParams.
struct Params
{
    float mix = 0.3f;         // wet share, 0..1 (equal power: 0.5 is -3 dB each)
    float size = 0.5f;        // 0..1: a booth to a large rehearsal room (the delays' scale, 0.6x .. 1.5x)
    float decay = 1.1f;       // seconds: the decay time (T60) in the mids, 500 Hz to 1 kHz; 0.2 .. 4
    float low = 0.9f;         // the lows' decay (below ~180 Hz) as a share of DECAY, 0.5 .. 1.5 (wood
                              // panels take some bass: under 1 keeps a small room from booming)
    float warmth = 0.6f;      // 0..1: how much sooner the highs and the air die than the mids (carpet, fabric)
    float air = 1.0f;         // the air's decay (~10 kHz) against what WARMTH gives it, 0.5 .. 1.5
    float early = 0.7f;       // 0..1: the early reflections' level
    float diffusion = 0.6f;   // 0..1: the reflections smeared (0: distinct taps; 1: soft bursts)
    float predelay = 6.0f;    // ms, 0..60
    float motion = 0.35f;     // 0..1: how much the late mixing turns (0: a fixed network)
    float width = 0.8f;       // 0..2: the wet's stereo width (0 mono, 1 as the room made it; over 1 its side is
                              // raised, mid/side: the mono sum of left and right doesn't change)
    float tone = 0.5f;        // 0..1: the wet's tilt, darker to brighter (0.5 flat)
    uint32_t seed = 1;        // another room of the same kind: other reflection times, delays, signs
    float output = 1.5f;      // dB, -12 .. +12: the whole output's level, after MIX. At equal power the dry loses
                              // 1.5 dB at MIX 30% and the wet is quieter than the dry it replaces (~4-5 dB, LUFS),
                              // so the default makes up for it: the default room is no quieter than the dry sound
                              // (docs/DESIGN.md, "Loudness")
};

// The four decay times (s) the knobs ask for: lows, mids, highs (~3 kHz), air (~10 kHz); and back, from the
// times to the knobs (the panel's decay display sets them by dragging its points)
struct DecayTimes { float low, mid, high, air; };

inline DecayTimes decayTimesOf (const Params& p)
{
    DecayTimes t;
    t.mid = p.decay;
    t.low = p.decay * p.low;
    t.high = std::max (0.08f, p.decay * (1.0f - 0.65f * p.warmth));
    t.air = std::max (0.06f, t.high * (1.0f - 0.6f * p.warmth) * p.air);
    return t;
}
// DECAY from the mids; LOW from the lows; WARMTH from the highs (the air follows it, as WARMTH moves both);
// AIR from the air. Each clamped to its knob's range.
inline void setMidsDecay (Params& p, float seconds) { p.decay = std::clamp (seconds, 0.2f, 4.0f); }
inline void setLowsDecay (Params& p, float seconds) { p.low = std::clamp (seconds / p.decay, 0.5f, 1.5f); }
inline void setHighsDecay (Params& p, float seconds)
{
    p.warmth = std::clamp ((1.0f - seconds / p.decay) / 0.65f, 0.0f, 1.0f);
}
inline void setAirDecay (Params& p, float seconds)
{
    const float high = std::max (0.08f, p.decay * (1.0f - 0.65f * p.warmth));
    p.air = std::clamp (seconds / std::max (1e-3f, high * (1.0f - 0.6f * p.warmth)), 0.5f, 1.5f);
}

// The voicing: the network's shape, not on the panel. The defaults are what cushion-measure's sweeps chose
// (docs/DESIGN.md has the tables). Set before prepare().
struct Design
{
    int lines = 64;                                 // the network's size: 16, 32 or 64 lines (Cardenza: 32 at most)
    float lineMinMs = 20.0f, lineMaxMs = 65.0f;     // their lengths at SIZE 0.5 (x 0.6 .. 1.5 over SIZE)
    int erTaps = 96;                                // the early reflections on each side (8 .. 128; Cardenza: 64 at most)
    float erEndMs = 90.0f;                          // the last of them at SIZE 1 (25 + (end - 25) x scale)
    float erToLate = 0.0f, directToLate = 1.0f;     // what feeds the tail: the early reflections, the input
    float lateLevel = 3.2f, earlyLevel = 0.5f;      // the tail's and the reflections' levels at their knobs' full
    float motionMinHz = 0.06f, motionMaxHz = 0.35f; // MOTION's rotations: their rates
    float motionDepth = 0.9f;                       // and their angle at MOTION 1 (radians)
    // (Cardenza) a ROOM change in one network, not two: the old room fades out over quickRoomMs, its lines are
    // cleared (clearLines a block), then the new room starts in them. Half the memory, and never two networks'
    // work at once; the old room's tail is cut short instead of ringing out
    bool quickRoom = false;
    float quickRoomMs = 30.0f;
    int clearLines = 4;
    // (Cardenza) while DECAY's times or SIZE's lengths move, the losses are recomputed every 32 samples (Vane: 16)
    // and reached over 32; in each 16-sample run the filters hold the ramp's mean, then land on its end. Half the
    // recomputing, and no coefficient written back every sample: a moving knob costs a core about a third more,
    // not twice as much. Off: Vane's per-sample ramps (tests/cushion_vs_vane.cpp compares both)
    bool coarseRamp = false;
};

namespace detail
{
// a small, fast generator (xorshift32), seeded through splitmix32 so nearby seeds give unrelated rooms
struct Rng
{
    explicit Rng (uint32_t s)
    {
        uint32_t z = s + 0x9E3779B9u;
        z = (z ^ (z >> 16)) * 0x85EBCA6Bu;
        z = (z ^ (z >> 13)) * 0xC2B2AE35u;
        x = (z ^ (z >> 16)) | 1u;
    }
    uint32_t next() { x ^= x << 13; x ^= x >> 17; x ^= x << 5; return x; }
    float uni() { return (float) (next() >> 8) * (1.0f / 16777216.0f); }       // [0, 1)
    float sign() { return (next() & 0x80000000u) ? -1.0f : 1.0f; }
    uint32_t x;
};

inline bool isPrime (int n)
{
    if (n < 2) return false;
    for (int d = 2; d * d <= n; ++d)
        if (n % d == 0) return false;
    return true;
}
inline int nextPrime (int n) { while (! isPrime (n)) ++n; return n; }

// y = (b0 + b1 z^-1) / (1 + a1 z^-1), transposed direct form II
struct FirstOrder
{
    float b0 = 1, b1 = 0, a1 = 0, z = 0;
    float process (float x) { const float y = b0 * x + z; z = b1 * x - a1 * y; return y; }
    void clear() { z = 0; }
    float magnitude (float hz, float fs) const   // |H| at a frequency
    {
        const float w = 6.2831853f * hz / fs;
        return magnitudeAt (std::cos (w), std::sin (w));
    }
    float magnitudeAt (float c, float s) const   // |H| at the frequency whose cos and sin (of w) are given
    {
        const float nr = b0 + b1 * c, ni = -b1 * s, dr = 1 + a1 * c, di = -a1 * s;
        return std::sqrt ((nr * nr + ni * ni) / (dr * dr + di * di));
    }
    // shelves by the bilinear transform (prewarped at fc): gain g (linear) below fc (low) or above (high),
    // 1 on the other side, the transition at fc on a log scale (the geometric mean of the two corners)
    void lowShelf (float g, float fc, float fs) { lowShelfK (g, prewarp (fc, fs)); }
    void highShelf (float g, float fc, float fs) { highShelfK (g, prewarp (fc, fs)); }
    static float prewarp (float fc, float fs) { return std::tan (3.14159265f * std::min (fc, 0.45f * fs) / fs); }
    void lowShelfK (float g, float K)
    {
        const float a = std::sqrt (g), b = 1.0f / a, d0 = 1 + b * K;
        b0 = (1 + a * K) / d0; b1 = (a * K - 1) / d0; a1 = (b * K - 1) / d0;
    }
    void highShelfK (float g, float K)
    {
        const float a = std::sqrt (g), b = 1.0f / a, d0 = b + K;
        b0 = (a + K) / d0; b1 = (K - a) / d0; a1 = (K - b) / d0;
    }
};

// a delay line, a power of two long, read anywhere (linear interpolation between samples)
struct Delay
{
    std::vector<float> buf;
    int mask = 0, w = 0;
    void allocate (int maxSamples)
    {
        int n = 1;
        while (n < maxSamples + 2) n <<= 1;
        buf.assign ((size_t) n, 0.0f);
        mask = n - 1; w = 0;
    }
    void clear() { std::fill (buf.begin(), buf.end(), 0.0f); w = 0; }
    void push (float x) { buf[(size_t) w] = x; w = (w + 1) & mask; }
    float at (int d) const { return buf[(size_t) ((w - 1 - d) & mask)]; }            // d samples ago (0: newest)
    float atFrac (float d) const
    {
        const int i = (int) d;
        const float f = d - (float) i;
        return at (i) + f * (at (i + 1) - at (i));
    }
};

// (Cardenza) a delay of exactly the size asked (Delay rounds up to a power of two): the pre-delays, half the
// memory, small enough for the ESP32-S3's internal RAM, where the reflections' many reads are quick
struct Ring
{
    std::vector<float> buf;
    int size = 1, w = 0;
    void allocate (int maxSamples) { size = maxSamples + 2; buf.assign ((size_t) size, 0.0f); w = 0; }
    void clear() { std::fill (buf.begin(), buf.end(), 0.0f); w = 0; }
    void push (float x) { buf[(size_t) w] = x; if (++w == size) w = 0; }
    int wrap (int i) const { return i + ((i >> 31) & size); }                          // (from -size up)
    float at (int d) const { return buf[(size_t) wrap (w - 1 - d)]; }                  // d samples ago (0: newest)
};

// (Cardenza) a network's lines in one buffer, each `size` samples (not a power of two), all written at one index w
// (every line takes one sample a step), each read back from its own base. Lines of one length, side by side, put
// their hot points on different cache sets; power-of-two buffers written in step put them all on one.
#ifndef CUSHION_PROF_AT
#define CUSHION_PROF_AT(v)
#define CUSHION_PROF_ADD(i, x)
#endif
struct Lines
{
    std::vector<float> buf;
    int size = 0, count = 0, w = 0;
    void allocate (int lines, int samples)
    {
        count = lines; size = samples; w = 0;
        buf.assign ((size_t) lines * (size_t) samples, 0.0f);
    }
    void clear (int k) { std::fill (buf.begin() + (long) k * size, buf.begin() + (long) (k + 1) * size, 0.0f); }
    void clearAll() { std::fill (buf.begin(), buf.end(), 0.0f); w = 0; }
};

// Schroeder allpass: w = x + g w[n-M], y = -g w + w[n-M]
struct Allpass
{
    Delay d; int len = 1; float g = 0;
    float process (float x)
    {
        const float wm = d.at (len - 1);
        const float wn = x + g * wm;
        d.push (wn);
        return wm - g * wn;
    }
};

// the fast Walsh-Hadamard transform (n a power of two), scaled by 1/sqrt(n) to stay orthogonal (lossless)
inline void hadamard (float* v, int n, float scale)
{
    for (int h = 1; h < n; h <<= 1)
        for (int i = 0; i < n; i += h << 1)
            for (int j = i; j < i + h; ++j)
            {
                const float a = v[j], b = v[j + h];
                v[j] = a + b; v[j + h] = a - b;
            }
    for (int i = 0; i < n; ++i) v[i] *= scale;
}

// (Cardenza) the same for 16 or 32, unscaled (the caller scales its input), in registers: the first three stages eight values at a time, the rest four
// at a time, each stage's sums side by side (the ESP32-S3's float unit is slow to hand a result on, and GCC does
// not reorder for it). The same butterflies as hadamard(), so the same numbers.
template <int N>
inline void hadamardN (float* v)
{
    static_assert (N == 16 || N == 32, "16 or 32");
    for (int g = 0; g < N; g += 8)
    {
        float* x = v + g;
        const float a0 = x[0] + x[1], a1 = x[0] - x[1], a2 = x[2] + x[3], a3 = x[2] - x[3];
        const float a4 = x[4] + x[5], a5 = x[4] - x[5], a6 = x[6] + x[7], a7 = x[6] - x[7];
        const float b0 = a0 + a2, b2 = a0 - a2, b1 = a1 + a3, b3 = a1 - a3;
        const float b4 = a4 + a6, b6 = a4 - a6, b5 = a5 + a7, b7 = a5 - a7;
        x[0] = b0 + b4; x[4] = b0 - b4; x[1] = b1 + b5; x[5] = b1 - b5;
        x[2] = b2 + b6; x[6] = b2 - b6; x[3] = b3 + b7; x[7] = b3 - b7;
    }
    if constexpr (N == 16)
        for (int j = 0; j < 8; j += 2)
        {
            const float p0 = v[j], q0 = v[j + 8], p1 = v[j + 1], q1 = v[j + 9];
            const float s0 = p0 + q0, d0 = p0 - q0, s1 = p1 + q1, d1 = p1 - q1;
            v[j] = s0; v[j + 8] = d0; v[j + 1] = s1; v[j + 9] = d1;
        }
    else
        for (int j = 0; j < 8; ++j)
        {
            const float x0 = v[j], x1 = v[j + 8], x2 = v[j + 16], x3 = v[j + 24];
            const float a0 = x0 + x1, a1 = x0 - x1, a2 = x2 + x3, a3 = x2 - x3;
            const float b0 = a0 + a2, b2 = a0 - a2, b1 = a1 + a3, b3 = a1 - a3;
            v[j] = b0; v[j + 8] = b1; v[j + 16] = b2; v[j + 24] = b3;
        }
}

// (Cardenza) sin for MOTION's angles, without the library's careful reduction: x folded into -pi/2..pi/2, then
// the series to x^11 (off by under 4e-7). The library's sinf took ~200 cycles on the ESP32-S3; this, ~50
inline float fastSin (float x)
{
    constexpr float pi = 3.14159265f, twoPi = 6.28318531f;
    x -= twoPi * (float) (int) (x * (1.0f / twoPi));
    if (x > pi) x -= twoPi; else if (x < -pi) x += twoPi;
    if (x > 0.5f * pi) x = pi - x; else if (x < -0.5f * pi) x = -pi - x;
    const float x2 = x * x;
    return x * (1.0f + x2 * (-1.6666667e-1f + x2 * (8.3333333e-3f + x2 * (-1.9841270e-4f + x2 * (2.7557319e-6f + x2 * -2.5052108e-8f)))));
}
inline float fastCos (float x) { return fastSin (x + 1.57079633f); }

// (Cardenza) e^x for the losses' recomputation (coefs): 2^n x 2^f, n the nearest whole number, f in -1/2..1/2 by
// its series to f^7 (off by under 1e-6, relative: t rounds). The library's expf: ~150 cycles on the ESP32-S3; this: ~40
inline float fastExp (float x)
{
    const float t = std::clamp (x, -80.0f, 80.0f) * 1.44269504f;                    // log2(e)
    const int n = (int) (t + (t >= 0 ? 0.5f : -0.5f));
    const float f = (t - (float) n) * 0.693147181f;                                   // ln 2
    const float p = 1.0f + f * (1.0f + f * (0.5f + f * (1.66666667e-1f + f * (4.16666667e-2f + f * (8.33333333e-3f
                    + f * (1.38888889e-3f + f * 1.98412698e-4f))))));
    union { uint32_t u; float v; } scale { (uint32_t) (n + 127) << 23 };
    return p * scale.v;
}

// a one-pole glide's coefficient: a time constant in seconds, for a step taken every `every` samples
inline float glide (float seconds, float fs, int every = 1)
{
    return 1.0f - std::exp (-(float) every / std::max (1.0f, seconds * fs));
}
// a raised cosine from 0 to 1 over x in 0..1: the crossfades' shape (equal gain: the two sides are the same
// sound, a few milliseconds apart, so their sum keeps its level)
inline float rise (float x) { return 0.5f - 0.5f * std::cos (3.14159265f * std::clamp (x, 0.0f, 1.0f)); }
} // namespace detail

// WIDTH and TONE on a wet signal, each smoothed (no step when a knob moves). WIDTH scales the side (L - R) and
// leaves the mid (L + R) alone: 0 mono, 1 untouched, 2 the side doubled; the mono sum is the same at every WIDTH. TONE is a tilt: the signal plus a
// share of its lows (below 250 Hz, a one-pole lowpass) and of its highs (above 2.5 kHz, what a one-pole lowpass
// leaves): fixed filters, moving gains, so a sweep never changes a filter's coefficients. The live reverb's wet
// goes through one; so does the impulse responses' (the plugin's IR mode), so the knobs act the same on both.
class Colour
{
public:
    void prepare (float sampleRate)
    {
        fs = sampleRate;
        lpA = 1.0f - std::exp (-6.2831853f * 250.0f / fs);
        hpA = 1.0f - std::exp (-6.2831853f * 2500.0f / fs);
        k = detail::glide (0.015f, fs);
        clear(); snap();
    }
    void set (float width, float tone)
    {
        widthT = std::clamp (width, 0.0f, 2.0f);
        const float t = (std::clamp (tone, 0.0f, 1.0f) - 0.5f) * 2.0f;             // -1 .. 1: up to 6 dB of tilt
        lowT = std::pow (10.0f, -3.0f * t / 20.0f) - 1.0f;                           // 3 dB at 250 Hz, the other way
        highT = std::pow (10.0f, 6.0f * t / 20.0f) - 1.0f;                           // 6 dB at 2.5 kHz
    }
    void snap() { widthNow = widthT; lowNow = lowT; highNow = highT; }
    void clear() { for (auto* z : { lp, hp }) z[0] = z[1] = 0; }
    void process (float& L, float& R)
    {
        widthNow += k * (widthT - widthNow);
        lowNow += k * (lowT - lowNow);
        highNow += k * (highT - highNow);
        const float mid = 0.5f * (L + R), side = 0.5f * (L - R) * widthNow;
        float x[2] = { mid + side, mid - side };
        for (int c = 0; c < 2; ++c)
        {
            lp[c] += lpA * (x[c] - lp[c]);
            hp[c] += hpA * (x[c] - hp[c]);
            x[c] += lowNow * lp[c] + highNow * (x[c] - hp[c]);
        }
        L = x[0]; R = x[1];
    }
private:
    float fs = 48000, lpA = 0, hpA = 0, k = 0.01f;
    float widthT = 0.8f, widthNow = 0.8f, lowT = 0, lowNow = 0, highT = 0, highNow = 0;
    float lp[2] {}, hp[2] {};
};

// A pre-delay that never jumps: a new time is reached by a short crossfade from the old read point to the new
// one (no pitch glide, no click). While a crossfade runs, a further change waits for it, then goes straight to
// the latest time. Mono (the plugin's IR mode feeds its convolution the sum of the two sides).
class PreDelay
{
public:
    void prepare (float sampleRate, float maxMs)
    {
        fs = sampleRate;
        buf.allocate ((int) std::ceil (maxMs * 0.001f * fs) + 2);
        step = 1.0f / std::max (1.0f, kFadeMs * 0.001f * fs);
        clear();
    }
    void set (float ms) { want = std::clamp ((int) std::lround (ms * 0.001f * fs), 0, buf.mask - 1); }
    void snap() { now = next = want; x = 1; }
    void clear() { buf.clear(); snap(); }
    float process (float in)
    {
        buf.push (in);
        if (x >= 1.0f)
        {
            if (want == now) return buf.at (now);
            next = want; x = 0;
        }
        x += step;
        const float g = detail::rise (x), y = (1 - g) * buf.at (now) + g * buf.at (next);
        if (x >= 1.0f) now = next;
        return y;
    }
private:
    static constexpr float kFadeMs = 30.0f;
    float fs = 48000, step = 0.001f, x = 1;
    detail::Delay buf;
    int now = 0, next = 0, want = 0;
};

// How each knob moves (what Alex's first tests asked for: no knob makes a noise of its own):
//   MIX, WIDTH, TONE, EARLY, DIFFUSION, and WARMTH on the reflections: their gains glide (15 ms).
//   DECAY, LOW DECAY, WARMTH and AIR on the tail: the four decay times glide (60 ms, on a log scale), and every
//     line's filters are recomputed from them every 16 samples while they move, a tiny step each time.
//   MOTION: its depth glides (100 ms); the rotations keep turning from where they were.
//   SIZE: the lines' lengths glide (as a tape's speed would: the tail bends in pitch while it moves, a little),
//     their losses following their lengths; the reflections, whose pattern SIZE scales, crossfade (40 ms) from
//     the old pattern to the new.
//   PRE-DELAY: the reflections and the tail's input crossfade (40 ms) from the old time to the new.
//   ROOM: another room is another network. The new one is built beside the old, empty, and takes the input over
//     (20 ms); the old one rings out, faded over half the decay time (0.3 .. 1.5 s), and is cleared afterwards,
//     a few lines a block. The reflections crossfade to the new room's.
// A change that arrives while its crossfade runs waits for it, then goes straight to the latest value.
class Reverb
{
public:
    static constexpr int kLines = 32, kTaps = 64, kGroups = 3;    // (the most; the design says how many run. Cardenza: 32
                                                                   // and 64, not 64 and 128: its state stays in internal RAM)

    void setDesign (const Design& d) { design = d; }
    const Design& getDesign() const { return design; }
    // (Cardenza) where the buffers landed (the firmware reports whether they are in internal RAM or PSRAM)
    const void* preBuffer (int side) const { return pre[side].buf.data(); }
    const void* linesBuffer() const { return net[0].lines.buf.data(); }
    // (Cardenza) the last lateBlock's tail, side 0 or 1 (to keep a copy: see end)
    const float* tail (int side) const { return side == 0 ? tailL : tailR; }

    void prepare (double sampleRate)
    {
        fs = (float) sampleRate;
        nLines = std::clamp (design.lines, 2, kLines);
        while (nLines & (nLines - 1)) --nLines;                                  // (a power of two)
        lineScale = 1.0f / std::sqrt ((float) nLines);
        nTaps = std::clamp (design.erTaps, 8, kTaps);
        const float longest = 1.5f * 1.05f * 0.001f * design.lineMaxMs * 1.2f;   // (x size, jitter)
        for (auto& n : net) n.lines.allocate (0, 0);
        for (int i = 0; i < (design.quickRoom ? 1 : 2); ++i)                     // (Cardenza: the lines in use)
            net[i].lines.allocate (nLines, (int) std::ceil (longest * fs) + 8);
        cur = 0;
        const float erEnd = 0.001f * (25.0f + (design.erEndMs - 25.0f) * 1.5f);
        for (auto& b : pre) b.allocate ((int) std::ceil ((0.061f + erEnd + 0.002f) * fs)); // pre-delay + reflections
        for (auto& e : es)
            for (int c = 0; c < 2; ++c)
                for (int g = 0; g < kGroups; ++g)
                    e.ap[c][g].d.allocate ((int) std::ceil (0.006f * fs));
        colour.prepare (fs);
        kLowK = detail::FirstOrder::prewarp (kLowHz, fs);
        kHighK = detail::FirstOrder::prewarp (kHighHz, fs);
        kAirK = detail::FirstOrder::prewarp (kAirHz, fs);
        const float wm = 6.2831853f * kMidHz / fs;
        midC = std::cos (wm); midS = std::sin (wm);
        kGain = detail::glide (0.015f, fs);
        kDecay = detail::glide (0.06f, fs, 16);
        kMotion = detail::glide (0.1f, fs, 16);
        kLate = detail::glide (0.005f, fs);
        kGlide = detail::glide (0.1f, fs);
        inStep = 1.0f / (0.02f * fs);
        earlyStep = 1.0f / (0.04f * fs);
        prepared = true;
        setParams (p);
        reset();
    }

    // silence, and every knob where it is set (no glide)
    void reset()
    {
        if (! prepared) return;
        for (auto& n : net) { n.lines.clearAll(); n.cleared = kLines; }
        for (auto& b : pre) b.clear();
        for (auto& e : es) clearEarly (e);
        colour.clear();
        tick = 0;
        settle();
    }

    // every knob where it is set at once, without touching what plays (the displays' copy, tools, tests)
    void settle()
    {
        if (! prepared) return;
        makePlan (p.seed, p.size);
        Net& n = net[cur];
        planToNet (n, p.seed, true);
        n.on = true; n.in = 1; n.inTarget = 1; n.fadeLeft = 0;
        net[1 - cur].on = false;
        planToEarly (es[ec]);
        fading = false;
        std::copy (tTarget, tTarget + 4, tNow);
        decayMoving = false;
        coefs (n, false);
        lateNow = lateTarget();
        erGain = erGainT; apG = apGT;
        for (int g = 0; g < kGroups; ++g) lpA[g] = lpAT[g];
        colour.snap();
        mixNow = mixTarget;
        mixDry = std::sqrt (1.0f - mixNow); mixWet = std::sqrt (mixNow);
        lateTOf = tNow[1]; lateTNow = lateTarget();
        outNow = outTarget;
        motionNow = motionT;
        turn (n, false);
        sizeDirty = false;
    }

    void setParams (const Params& np)
    {
        Params q = np;
        q.mix = std::clamp (q.mix, 0.0f, 1.0f);
        q.size = std::clamp (q.size, 0.0f, 1.0f);
        q.decay = std::clamp (q.decay, 0.2f, 4.0f);
        q.low = std::clamp (q.low, 0.5f, 1.5f);
        q.warmth = std::clamp (q.warmth, 0.0f, 1.0f);
        q.air = std::clamp (q.air, 0.5f, 1.5f);
        q.early = std::clamp (q.early, 0.0f, 1.0f);
        q.diffusion = std::clamp (q.diffusion, 0.0f, 1.0f);
        q.predelay = std::clamp (q.predelay, 0.0f, 60.0f);
        q.motion = std::clamp (q.motion, 0.0f, 1.0f);
        q.width = std::clamp (q.width, 0.0f, 2.0f);
        q.output = std::clamp (q.output, -12.0f, 12.0f);
        q.tone = std::clamp (q.tone, 0.0f, 1.0f);
        if (differs (q.size, p.size)) sizeDirty = true;
        p = q;
        mixTarget = q.mix;
        outTarget = std::fabs (q.output) < 0.005f ? 1.0f : std::pow (10.0f, q.output / 20.0f);   // (0 dB: exactly 1)

        // the tail's four decay times (log seconds: a glide in proportion)
        const auto t = decayTimesOf (q);
        const float logs[4] = { std::log (t.low), std::log (t.mid), std::log (t.high), std::log (t.air) };
        for (int i = 0; i < 4; ++i)
            if (differs (logs[i], tTarget[i])) { tTarget[i] = logs[i]; decayMoving = true; }

        // the reflections' colour and level, MOTION, WIDTH and TONE
        const float w = q.warmth;
        const float hz[kGroups] = { 12000.0f * (1 - 0.5f * w), 6500.0f * (1 - 0.5f * w), 3500.0f * (1 - 0.5f * w) };
        for (int g = 0; g < kGroups; ++g)
            lpAT[g] = 1.0f - std::exp (-6.2831853f * std::min (hz[g], 0.45f * fs) / fs);
        apGT = 0.7f * q.diffusion;
        erGainT = design.earlyLevel * q.early;
        motionT = q.motion;
        colour.set (q.width, q.tone);
    }

    const Params& params() const { return p; }

    // OUTPUT's gain, a step toward its target (a one-pole glide in floats stalls a few 1e-5 short: within 1e-4, a
    // thousandth of a dB, it lands, so 0 dB is exactly 1 again)
    void glideOut()
    {
        outNow += kGain * (outTarget - outNow);
        if (std::fabs (outTarget - outNow) < 1e-4f) outNow = outTarget;
    }

    // exactly different (a knob that moved at all), said without == on floats
    static bool differs (float a, float b) { return a < b || a > b; }
    static bool differs (const Params& a, const Params& b)
    {
        return differs (a.mix, b.mix) || differs (a.size, b.size) || differs (a.decay, b.decay) || differs (a.low, b.low)
            || differs (a.warmth, b.warmth) || differs (a.air, b.air) || differs (a.early, b.early)
            || differs (a.diffusion, b.diffusion) || differs (a.predelay, b.predelay) || differs (a.motion, b.motion)
            || differs (a.width, b.width) || differs (a.tone, b.tone) || a.seed != b.seed
            || differs (a.output, b.output);
    }
    bool active() const { return mixTarget > 0.0005f || mixNow > 0.0005f; }

    // the four decay times the network aims at (s): lows, mids, highs (~3 kHz), air (~10 kHz)
    void decayTimes (float& tLow, float& tMid, float& tHigh, float& tAir) const
    {
        const auto t = decayTimesOf (p);
        tLow = t.low; tMid = t.mid; tHigh = t.high; tAir = t.air;
    }

    /** In place or not; inR/outR may be null (mono). Mix 0 computes no reverb: the input passes at OUTPUT's level
        (untouched at 0 dB). */
    void process (const float* inL, const float* inR, float* outL, float* outR, int n)
    {
        if (! active())
        {
            const bool unity = ! differs (outTarget, 1.0f) && ! differs (outNow, 1.0f);
            for (int i = 0; i < n; ++i)
            {
                const float xL = inL[i], xR = inR ? inR[i] : inL[i];
                if (unity) { outL[i] = xL; if (outR) outR[i] = xR; continue; }
                glideOut();
                outL[i] = outNow * xL;
                if (outR) outR[i] = outNow * xR;
            }
            return;
        }
        for (int at = 0; at < n; at += kMaxBlock)
        {
            const int m = std::min (kMaxBlock, n - at);
            const float* r = inR ? inR + at : nullptr;
            begin (inL + at, r, m);
            lateBlock (m);
            earlyBlock (m);
            end (inL + at, r, outL + at, outR ? outR + at : nullptr, m);
        }
    }

    // (Cardenza) a block in four parts, at most kMaxBlock samples. begin first; then lateBlock and earlyBlock, in
    // either order or at the same time on two cores (they share nothing that either writes); then end. setParams
    // only between blocks.
    static constexpr int kMaxBlock = 128;

    // the knobs' changes (update), the input into the pre-delay, what feeds the tail, and which reflections play
    void begin (const float* inL, const float* inR, int n)
    {
        update();
        for (int i = 0; i < n; ++i)
        {
            const float xL = inL[i], xR = inR ? inR[i] : inL[i];
            pre[0].push (xL); pre[1].push (xR);
            bw[i] = pre[0].w;
            float d[2];
            bSet[i] = (uint8_t) ec;
            if (! fading)
            {
                bFade[i] = 0; bOld[i] = 1.0f; bNew[i] = 0.0f;
                d[0] = pre[0].at (es[ec].pre); d[1] = pre[1].at (es[ec].pre);
            }
            else
            {
                earlyX += earlyStep;
                const float gNew = detail::rise (earlyX), gOld = 1.0f - gNew;
                const Early& o = es[ec];
                const Early& nw = es[1 - ec];
                bFade[i] = 1; bOld[i] = gOld; bNew[i] = gNew;
                for (int c = 0; c < 2; ++c) d[c] = gOld * pre[c].at (o.pre) + gNew * pre[c].at (nw.pre);
                if (earlyX >= 1.0f) { ec = 1 - ec; fading = false; }
            }
            uL[i] = design.directToLate * d[0];
            uR[i] = design.directToLate * d[1];
        }
    }

    // the tail: the 16-sample control step, then each network running (two while a ROOM change hands over)
    void lateBlock (int n)
    {
        // (Cardenza) a network that has rung out is cleared again, a few lines a block: here, on the tail's core,
        // which has nothing else to do for it (Vane clears them in update(), on the block's)
        for (auto& nt : net)
            if (! nt.on && nt.cleared < nLines)
                for (int i = 0; i < design.clearLines && nt.cleared < nLines; ++i) nt.lines.clear (nt.cleared++);
        // (Cardenza) in runs of up to 16 samples that end on a control step: control() acts only on one, so within
        // a run every line can be read and filtered on its own (its filters in registers), then mixed sample by
        // sample. The same arithmetic in the same order as Vane's sample-by-sample loop.
        for (int i = 0; i < n;)
        {
            const int len = std::min (16 - (int) (tick & 15), n - i);
            CUSHION_PROF_AT (c0);
            control();
            tick += (uint32_t) (len - 1);
            CUSHION_PROF_AT (c1);
            float l[16] {}, r[16] {};
            for (auto& nt : net)
                if (nt.on) lateRun (nt, uL + i, uR + i, l, r, len);
            for (int j = 0; j < len; ++j)
            {
                lateNow += kLate * (lateTNow - lateNow);
                tailL[i + j] = lateNow * l[j];
                tailR[i + j] = lateNow * r[j];
            }
            if (len & 1) kDenormal = -kDenormal;
            CUSHION_PROF_AT (c2);
            CUSHION_PROF_ADD (0, c1 - c0); CUSHION_PROF_ADD (1, c2 - c1);
            i += len;
        }
    }

    // the reflections, as begin chose them, sample by sample
    void earlyBlock (int n)
    {
        // (Cardenza) the taps' sums for the whole block first, a tap at a time along the pre-delay (every tap moves
        // one sample a sample: a run of plain reads, no index to work out), for each set the block uses; then the
        // groups' filters sample by sample, as before
        bool used[2] = { false, false };
        for (int i = 0; i < n; ++i) { used[bSet[i]] = true; if (bFade[i]) used[1 - bSet[i]] = true; }
        CUSHION_PROF_AT (et);
        for (int k = 0; k < 2; ++k)
            if (used[k]) tapSums (es[k], gs[k], n);
        CUSHION_PROF_AT (eg);
        CUSHION_PROF_ADD (3, eg - et);
        for (int i = 0; i < n; ++i)
        {
            erGain += kGain * (erGainT - erGain);
            apG += kGain * (apGT - apG);
            for (int g = 0; g < kGroups; ++g) lpA[g] += kGain * (lpAT[g] - lpA[g]);
            float er[2] = { 0, 0 };
            early (es[bSet[i]], bOld[i], er, gs[bSet[i]], i);
            if (bFade[i]) early (es[1 - bSet[i]], bNew[i], er, gs[1 - bSet[i]], i);
            reflL[i] = erGain * er[0];
            reflR[i] = erGain * er[1];
        }
    }

    // the wet (WIDTH and TONE), then MIX and OUTPUT
    // (Cardenza) tL, tR: the tail from elsewhere (a copy, while lateBlock already runs the next block's), else its own
    void end (const float* inL, const float* inR, float* outL, float* outR, int n, const float* tL = nullptr, const float* tR = nullptr)
    {
        if (tL == nullptr) { tL = tailL; tR = tailR; }
        for (int i = 0; i < n; ++i)
        {
            const float xL = inL[i], xR = inR ? inR[i] : inL[i];
            float wL = reflL[i] + tL[i], wR = reflR[i] + tR[i];
            colour.process (wL, wR);
            if (mixNow != mixTarget)
            {
                mixNow += 0.0015f * (mixTarget - mixNow);
                if (std::fabs (mixTarget - mixNow) < 1e-6f) mixNow = mixTarget;
                mixDry = std::sqrt (1.0f - mixNow); mixWet = std::sqrt (mixNow);
            }
            glideOut();
            const float dry = outNow * mixDry, wt = outNow * mixWet;
            outL[i] = dry * xL + wt * wL;
            if (outR) outR[i] = dry * xR + wt * wR;
        }
    }

    // (tests, tools) the network's size and its delay lengths, in samples
    int lineCount() const { return nLines; }
    int lineLength (int k) const { return (int) net[cur].lenTarget[k]; }

    // (displays, tools; not real-time) what the room is, read back from what was built:
    // the decay time (T60, s) at a frequency, from each line's actual loss per pass, averaged over the lines
    float decayAt (float hz) const
    {
        const Net& n = net[cur];
        double sum = 0;
        for (int k = 0; k < nLines; ++k)
        {
            float g = n.gMid[k];
            for (const auto& s : n.att[k]) g *= s.magnitude (hz, fs);
            const float db = 20.0f * std::log10 (std::max (g, 1e-9f));
            sum += db < 0 ? -60.0 * (double) n.lenNow[k] / (double) fs / (double) db : 100.0;
        }
        return (float) (sum / std::max (1, nLines));
    }
    // the early reflections: how many a side, and each one's time (ms, after the input), gain and group (0..2)
    int earlyCount() const { return nTaps; }
    void earlyTap (int side, int t, float& ms, float& gain, int& group) const
    {
        const Early& e = es[ec];
        const Tap& tp = e.taps[side & 1][std::clamp (t, 0, nTaps - 1)];
        ms = 1000.0f * (float) (e.pre + tp.delay) / fs; gain = tp.gain; group = tp.group;
    }
    // when the tail's first echoes arrive (ms, after the input): the shortest line, after the pre-delay
    float tailStartMs() const
    {
        float shortest = 1e9f;
        for (int k = 0; k < nLines; ++k) shortest = std::min (shortest, net[cur].lenTarget[k]);
        return 1000.0f * ((float) es[ec].pre + shortest) / fs;
    }
    // (tests) whether a ROOM change or a crossfade is still under way
    bool changing() const { return net[1 - cur].on || fading || decayMoving || net[cur].gliding; }

private:
    struct Tap { int delay = 0; float gain = 0; uint8_t side = 0, group = 0; };

    // one late network: its lines, their lengths and losses, its signs and rotations
    struct Net
    {
        detail::Lines lines;                 // (Cardenza: one buffer, see Lines)
        float lenTarget[kLines] {}, lenNow[kLines] {}, gMid[kLines] {};
        detail::FirstOrder att[kLines][3];
        float bL[kLines] {}, bR[kLines] {}, cL[kLines] {}, cR[kLines] {};
        float rate[kLines / 2] {}, phase[kLines / 2] {}, rc[kLines / 2] {}, rs[kLines / 2] {};
        float rcS[kLines / 2] {}, rsS[kLines / 2] {};   // (Cardenza) rc and rs x the Hadamard's scale
        uint32_t seed = 0;
        bool on = false, gliding = false;
        float in = 1, inTarget = 1;          // its input's share, 0..1 (a ROOM change hands the input over)
        float step[kLines][10] {};           // the filters' and gains' increments a sample, toward the new losses
        int rampLeft = 0;
        int fadeLeft = 0, fadeLen = 1;       // ringing out: its output fading
        int cleared = kLines;                // after it stops: how many lines are cleared again
        bool coefsDue = false;               // (Cardenza) the losses wait for their step (Design::coarseRamp)
    };
    // one set of early reflections and the pre-delay with them
    struct Early
    {
        Tap taps[2][kTaps];
        int off[2][kTaps] {};                // (Cardenza) the taps again, by group then source side: pre + delay,
        float gn[2][kTaps] {};               // gain, and where each group's taps from each side begin and end
        int runs[2][kGroups][2][2] {};
        detail::Allpass ap[2][kGroups];
        float lp[2][kGroups] {};
        int pre = 0;
        uint32_t seed = 0;
        float size = -1, predelay = -1;
    };
    // what a seed and a size make (computed in place: nothing allocated)
    struct Plan
    {
        float len[kLines], bL[kLines], bR[kLines], cL[kLines], cR[kLines], rate[kLines / 2], phase[kLines / 2];
        Tap taps[2][kTaps];
        int apLen[2][kGroups];
    };

    // The room a seed and a size make: the random draws in the order 0.3.0 made them, so each ROOM is the room it was.
    void makePlan (uint32_t seed, float size)
    {
        detail::Rng rng (seed);
        Plan& pl = plan;
        const float scale = 0.6f + 0.9f * size;

        // the late network: the lengths spread on a log scale over the design's range (x scale), each
        // jittered within its step, then the next prime number of samples, all different (no common factors:
        // no shared modes)
        const float lo = std::log (0.001f * design.lineMinMs * scale * fs), hi = std::log (0.001f * design.lineMaxMs * scale * fs);
        int prev = 0;
        for (int k = 0; k < nLines; ++k)
        {
            const float x = lo + (hi - lo) * ((float) k + 0.5f + 0.8f * (rng.uni() - 0.5f)) / (float) nLines;
            const int n = detail::nextPrime (std::max ((int) std::exp (x), prev + 1));
            pl.len[k] = (float) n;
            prev = n;
        }
        // the lines' order shuffled, so neighbours in the matrix are not neighbours in length
        for (int k = nLines - 1; k > 0; --k)
        {
            const int j = (int) (rng.next() % (uint32_t) (k + 1));
            std::swap (pl.len[k], pl.len[j]);
        }

        // in and out: random signs. R reads half the lines with their sign flipped, so the two outputs are
        // orthogonal. Which half matters: a long line loses more each pass than a short one, so it reaches the
        // output weaker, and if the flipped half were mostly long (or mostly short) lines, L and R would share
        // what the other half brings: correlated. (A fixed pattern, such as a Walsh function, is worse: it
        // lines up with the Hadamard matrix's own rows.) So the lines go in pairs of neighbouring lengths, and
        // in each pair one is flipped, at random which: the two halves balance.
        int byLength[kLines] {};
        for (int k = 0; k < nLines; ++k) byLength[k] = k;
        std::sort (byLength, byLength + nLines, [&pl] (int a, int b) { return pl.len[a] < pl.len[b]; });
        float flip[kLines] {};
        for (int k = 0; k + 1 < nLines; k += 2)
        {
            const float f = rng.sign();
            flip[byLength[k]] = f; flip[byLength[k + 1]] = -f;
        }
        for (int k = 0; k < nLines; ++k)
        {
            pl.bL[k] = rng.sign() * lineScale;
            pl.bR[k] = rng.sign() * lineScale;
            const float s = rng.sign();
            pl.cL[k] = s * lineScale;
            pl.cR[k] = s * lineScale * flip[k];
        }

        // early reflections: times drawn with a density growing as t^2 (as a room's image sources do), from
        // the first wall bounce t0 to t1; amplitude falls as 1/t with a random spread; random signs (velvet).
        // Their times count from the pre-delay.
        const float t0 = (2.5f + 3.0f * scale) * 0.001f, t1 = (25.0f + (design.erEndMs - 25.0f) * scale) * 0.001f;
        for (int c = 0; c < 2; ++c)
        {
            float tt[kTaps] {};
            for (int t = 0; t < nTaps; ++t)
            {
                const float u = rng.uni();
                tt[t] = std::cbrt (t0 * t0 * t0 + u * (t1 * t1 * t1 - t0 * t0 * t0));
            }
            std::sort (tt, tt + nTaps);
            float e = 0;
            for (int t = 0; t < nTaps; ++t)
            {
                Tap& tp = pl.taps[c][t];
                tp.delay = std::max (1, (int) std::lround (tt[t] * fs));
                tp.gain = rng.sign() * std::pow (t0 / tt[t], 0.9f) * (0.6f + 0.4f * rng.uni());
                tp.side = (uint8_t) (rng.uni() < 0.7f ? c : 1 - c);
                tp.group = (uint8_t) (4 * t < nTaps ? 0 : 8 * t < 5 * nTaps ? 1 : 2);   // (a quarter, 3/8, 3/8)
                e += tp.gain * tp.gain;
            }
            const float norm = 1.0f / std::sqrt (std::max (e, 1e-9f));
            for (int t = 0; t < nTaps; ++t) pl.taps[c][t].gain *= norm;
        }
        // the rotations' rates and starting phases
        for (int q = 0; q < nLines / 2; ++q)
        {
            pl.rate[q] = design.motionMinHz + (design.motionMaxHz - design.motionMinHz) * rng.uni();
            pl.phase[q] = 6.2831853f * rng.uni();
        }
        static constexpr float kApMs[2][kGroups] = { { 1.1f, 2.3f, 3.7f }, { 1.3f, 2.7f, 4.1f } };
        for (int c = 0; c < 2; ++c)
            for (int g = 0; g < kGroups; ++g)
                pl.apLen[c][g] = std::max (1, (int) std::lround (kApMs[c][g] * 0.001f * fs * (0.7f + 0.3f * scale)));
    }

    // a network from the plan: all of it (a new room), or only the lengths it should glide to (a new SIZE)
    void planToNet (Net& n, uint32_t seed, bool whole)
    {
        for (int k = 0; k < nLines; ++k) n.lenTarget[k] = plan.len[k];
        if (! whole) { n.gliding = true; return; }
        n.seed = seed;
        for (int k = 0; k < nLines; ++k)
        {
            n.lenNow[k] = plan.len[k];
            n.bL[k] = plan.bL[k]; n.bR[k] = plan.bR[k]; n.cL[k] = plan.cL[k]; n.cR[k] = plan.cR[k];
            for (auto& s : n.att[k]) s.clear();
        }
        for (int q = 0; q < nLines / 2; ++q) { n.rate[q] = plan.rate[q]; n.phase[q] = plan.phase[q]; }
        n.gliding = false;
    }

    void planToEarly (Early& e)
    {
        for (int c = 0; c < 2; ++c)
        {
            for (int t = 0; t < nTaps; ++t) e.taps[c][t] = plan.taps[c][t];
            for (int g = 0; g < kGroups; ++g) e.ap[c][g].len = plan.apLen[c][g];
        }
        e.pre = (int) std::lround (p.predelay * 0.001f * fs);
        e.seed = p.seed; e.size = p.size; e.predelay = p.predelay;
        for (int c = 0; c < 2; ++c)                                                // (Cardenza) grouped for early()
        {
            int at = 0;
            for (int g = 0; g < kGroups; ++g)
                for (int sd = 0; sd < 2; ++sd)
                {
                    e.runs[c][g][sd][0] = at;
                    for (int t = 0; t < nTaps; ++t)
                    {
                        const Tap& tp = e.taps[c][t];
                        if (tp.group != g || tp.side != sd) continue;
                        e.off[c][at] = e.pre + tp.delay;
                        e.gn[c][at] = tp.gain;
                        ++at;
                    }
                    e.runs[c][g][sd][1] = at;
                }
        }
    }

    static void clearEarly (Early& e)
    {
        for (int c = 0; c < 2; ++c)
            for (int g = 0; g < kGroups; ++g) { e.ap[c][g].d.clear(); e.lp[c][g] = 0; }
    }

    // once a block, before the samples: start what the knobs asked for and could not do in setParams
    // (setParams touches no buffer: a host may call it before prepare)
    void update()
    {
        // (a network that has rung out is cleared again in lateBlock: Cardenza, on the tail's core)

        // (Cardenza) ROOM in one network: fade the old room out, clear it, start the new one in its place
        if (design.quickRoom && p.seed != net[cur].seed)
        {
            Net& n = net[cur];
            if (n.on && n.fadeLeft == 0)
            {
                n.inTarget = 0;
                n.fadeLen = n.fadeLeft = std::max (1, (int) (0.001f * design.quickRoomMs * fs));
            }
            else if (! n.on && n.cleared >= nLines)
            {
                makePlan (p.seed, p.size);
                planToNet (n, p.seed, true);
                coefs (n, false);
                turn (n, false);
                n.on = true; n.in = 0; n.inTarget = 1; n.fadeLeft = 0;
                sizeDirty = false;
            }
        }
        // ROOM: a new network beside the old (one at a time: the next waits until the old has rung out)
        else if (! design.quickRoom && p.seed != net[cur].seed && ! net[1 - cur].on)
        {
            Net& o = net[cur];
            Net& n = net[1 - cur];
            while (n.cleared < nLines) n.lines.clear (n.cleared++);
            makePlan (p.seed, p.size);
            planToNet (n, p.seed, true);
            coefs (n, false);
            turn (n, false);
            n.on = true; n.in = 0; n.inTarget = 1; n.fadeLeft = 0;
            o.inTarget = 0;
            o.fadeLen = o.fadeLeft = std::max (1, (int) (std::clamp (0.5f * p.decay, 0.3f, 1.5f) * fs));
            cur = 1 - cur;
            sizeDirty = false;      // (the new room has the latest size; the old one is on its way out)
        }
        // SIZE: the lines glide to their new lengths
        if (sizeDirty)
        {
            makePlan (net[cur].seed, p.size);
            planToNet (net[cur], net[cur].seed, false);
            sizeDirty = false;
        }
        // SIZE, PRE-DELAY, ROOM: the reflections crossfade to the new pattern
        Early& e = es[ec];
        if (! fading && (e.seed != p.seed || differs (e.size, p.size) || differs (e.predelay, p.predelay)))
        {
            Early& f = es[1 - ec];
            makePlan (p.seed, p.size);
            planToEarly (f);
            clearEarly (f);
            fading = true; earlyX = -kWarm;      // (the new set runs unheard first, its allpasses filling)
        }
    }

    float lateTarget() const { return design.lateLevel / std::sqrt (std::max (0.2f, std::exp (tTarget[1]))); }

    // (Cardenza) the per-sample control of the tail: every 16 samples MOTION's angles, and the losses while the decay
    // times or the lengths move; the tail's level where its decay time stands (Vane: an exp and a square root a sample)
    void control()
    {
        if ((tick & 15) == 0)
        {
            motionNow += kMotion * (motionT - motionNow);
            if (decayMoving)
            {
                bool still = true;
                for (int i = 0; i < 4; ++i)
                {
                    tNow[i] += kDecay * (tTarget[i] - tNow[i]);
                    if (std::fabs (tTarget[i] - tNow[i]) < 1e-4f) tNow[i] = tTarget[i];
                    else still = false;
                }
                if (still) decayMoving = false;
            }
            for (auto& n : net)
            {
                if (! n.on) continue;
                bool wasGliding = n.gliding;
                if (n.gliding)
                {
                    float far = 0;
                    for (int k = 0; k < nLines; ++k) far = std::max (far, std::fabs (n.lenTarget[k] - n.lenNow[k]));
                    if (far < 0.01f) { for (int k = 0; k < nLines; ++k) n.lenNow[k] = n.lenTarget[k]; n.gliding = false; }
                }
                if (decayMoving || wasGliding || tNowChanged) n.coefsDue = true;
                if (n.coefsDue && (! design.coarseRamp || (tick & 31) == 0)) { coefs (n, true); n.coefsDue = false; }
                turn (n, true);
            }
            if (tNow[1] != lateTOf) { lateTOf = tNow[1]; lateTNow = design.lateLevel / std::sqrt (std::max (0.2f, std::exp (tNow[1]))); }
            tNowChanged = decayMoving;
        }
        ++tick;
    }

    // (Cardenza) each group's sum of taps, for n samples from the block's first (bw[0]: the pre-delay's write
    // index after it went in), into out[c][g]: in Vane's order (a group's taps from the left source, then the right)
    void tapSums (const Early& e, float (*out)[kGroups][kMaxBlock], int n)
    {
        const int size = pre[0].size, top = bw[0] - 1;
        const float* src[2] = { pre[0].buf.data(), pre[1].buf.data() };
        for (int c = 0; c < 2; ++c)
            for (int g = 0; g < kGroups; ++g)
            {
                float* acc = out[c][g];
                std::fill (acc, acc + n, 0.0f);
                for (int sd = 0; sd < 2; ++sd)
                {
                    const float* b = src[sd];
                    for (int t = e.runs[c][g][sd][0], stop = e.runs[c][g][sd][1]; t < stop; ++t)
                    {
                        const float gain = e.gn[c][t];
                        int p = top - e.off[c][t];
                        p += (p >> 31) & size;
                        for (int i = 0; i < n;)
                        {
                            const int run = std::min (n - i, size - p);
                            const float* x = b + p;
                            float* a = acc + i;
                            for (int k = 0; k < run; ++k) a[k] += gain * x[k];
                            i += run;
                            p = 0;
                        }
                    }
                }
            }
    }

    // one sample of a set's reflections, from its groups' sums (tapSums)
    void early (Early& e, float weight, float* er, float (*sums)[kGroups][kMaxBlock], int i)
    {
        for (int c = 0; c < 2; ++c)
            for (int g = 0; g < kGroups; ++g)
            {
                e.lp[c][g] += lpA[g] * (sums[c][g][i] - e.lp[c][g]);
                e.ap[c][g].g = apG;
                er[c] += weight * e.ap[c][g].process (e.lp[c][g]);
            }
    }

    // (Cardenza) read every line, take what one pass loses, turn and mix, feed back with the input: len samples
    // (at most 16, all within one control step), each line read and filtered for the whole run first (a line is
    // longer than a run, so nothing read was written in it), then mixed and written back sample by sample
    void lateRun (Net& n, const float* uLr, const float* uRr, float* outL, float* outR, int len)
    {
        const int m = n.fadeLeft > 0 ? std::min (len, n.fadeLeft) : len;   // (it stops when it has rung out)
        const int size = n.lines.size, w0 = n.lines.w;
        float* base = n.lines.buf.data();
        const bool glides = n.gliding;
        const int ramp = std::min (n.rampLeft, m);
        if (ramp > 0 && design.coarseRamp)
        {
            // (Cardenza) the run at the ramp's mean over it, then the ramp's end (Design::coarseRamp)
            float mean = 0;
            for (int j = 0; j < m; ++j) mean += (float) std::min (j + 1, ramp);
            mean /= (float) m;
            moveLosses (n, mean);
            if (glides) readPairs<true, false> (n, m, 0); else readPairs<false, false> (n, m, 0);
            moveLosses (n, (float) ramp - mean);
        }
        else if (glides) { if (ramp > 0) readPairs<true, true> (n, m, ramp); else readPairs<true, false> (n, m, 0); }
        else        { if (ramp > 0) readPairs<false, true> (n, m, ramp); else readPairs<false, false> (n, m, 0); }
        n.rampLeft -= ramp;

        int w = w0;
        const int h = nLines / 2;
        float den = kDenormal;
        for (int j = 0; j < m; ++j)
        {
            // MOTION's Givens rotations, from the run's reads, with the Hadamard's scale in them; the denormal guard
            // into the transform's first input, which puts it on every output
            float v[kLines];
            const float* oj = runO + j;
            for (int q = 0; q < h; q += 2)
            {
                const float a0 = oj[q * 16], b0 = oj[(q + h) * 16], a1 = oj[q * 16 + 16], b1 = oj[(q + h) * 16 + 16];
                const float c0 = n.rcS[q], s0 = n.rsS[q], c1 = n.rcS[q + 1], s1 = n.rsS[q + 1];
                const float p0 = c0 * a0, p1 = s0 * a0, p2 = c1 * a1, p3 = s1 * a1;
                v[q] = p0 - s0 * b0; v[q + h] = p1 + c0 * b0;
                v[q + 1] = p2 - s1 * b1; v[q + 1 + h] = p3 + c1 * b1;
            }
            v[0] += den;
            CUSHION_PROF_AT (h0);
            if (nLines == 32) detail::hadamardN<32> (v);
            else if (nLines == 16) detail::hadamardN<16> (v);
            else detail::hadamard (v, nLines, 1.0f);
            CUSHION_PROF_AT (h1);
            CUSHION_PROF_ADD (4, h1 - h0);
            if (n.in < n.inTarget) n.in = std::min (n.inTarget, n.in + inStep);
            else if (n.in > n.inTarget) n.in = std::max (n.inTarget, n.in - inStep);
            const float share = n.in >= 1.0f ? 1.0f : n.in <= 0.0f ? 0.0f : detail::rise (n.in);
            const float iL = share * uLr[j], iR = share * uRr[j];
            float sL = 0, sR = 0, tL = 0, tR = 0;                                // (Cardenza: two halves, side by side)
            float* at = base + w;
            for (int k = 0; k < nLines; k += 2)
            {
                const float o0 = runO[k * 16 + j], o1 = runO[k * 16 + 16 + j];
                sL += n.cL[k] * o0; sR += n.cR[k] * o0; tL += n.cL[k + 1] * o1; tR += n.cR[k + 1] * o1;
                at[k * size] = v[k] + n.bL[k] * iL + n.bR[k] * iR;
                at[(k + 1) * size] = v[k + 1] + n.bL[k + 1] * iL + n.bR[k + 1] * iR;
            }
            sL += tL; sR += tR;
            if (++w == size) w = 0;
            den = -den;
            float g = 1.0f;
            if (n.fadeLeft > 0)                                                  // ringing out
            {
                g = 1.0f - detail::rise (1.0f - (float) n.fadeLeft / (float) n.fadeLen);
                if (--n.fadeLeft == 0) { n.on = false; n.cleared = 0; }
            }
            outL[j] += g * sL; outR[j] += g * sR;
        }
        n.lines.w = w;
    }

    // (Cardenza) a run's reads and filters while no length glides and no loss ramps (nearly always): each line's
    // read point fixed, and four lines side by side, so one line's filters work while another's wait
    // (Cardenza) the losses moved by `steps` of their ramp at once
    void moveLosses (Net& n, float steps)
    {
        for (int k = 0; k < nLines; ++k)
        {
            const float* st = n.step[k];
            for (int i = 0; i < 3; ++i)
            {
                n.att[k][i].b0 += steps * st[3 * i];
                n.att[k][i].b1 += steps * st[3 * i + 1];
                n.att[k][i].a1 += steps * st[3 * i + 2];
            }
            n.gMid[k] += steps * st[9];
        }
    }

    template <bool Glide, bool Ramp>
    void readPairs (Net& n, int m, int ramp)
    {
        const int size = n.lines.size, w0 = n.lines.w;
        const float* base = n.lines.buf.data();
        for (int k = 0; k < nLines; k += 2)
        {
            const float* l0 = base + k * size;
            const float* l1 = l0 + size;
            float len0 = n.lenNow[k], len1 = n.lenNow[k + 1];
            const float t0 = n.lenTarget[k], t1 = n.lenTarget[k + 1];
            float d0 = len0 - 1.0f, d1 = len1 - 1.0f;
            int i0 = (int) d0, i1 = (int) d1;
            float f0 = d0 - (float) i0, f1 = d1 - (float) i1;
            int w = w0;
            detail::FirstOrder* A = n.att[k];
            detail::FirstOrder* B = n.att[k + 1];
            const float* sa = n.step[k];
            const float* sb = n.step[k + 1];
            float ga = n.gMid[k], gb = n.gMid[k + 1];
            float za0 = A[0].z, za1 = A[1].z, za2 = A[2].z, zb0 = B[0].z, zb1 = B[1].z, zb2 = B[2].z;
            float* o0 = runO + k * 16;
            float* o1 = o0 + 16;
            int a0 = w - 1 - i0; if (a0 < 0) a0 += size;
            int a1 = w - 1 - i1; if (a1 < 0) a1 += size;
            for (int j = 0; j < m; ++j)
            {
                if constexpr (Glide)
                {
                    len0 += kGlide * (t0 - len0); len1 += kGlide * (t1 - len1);
                    d0 = len0 - 1.0f; d1 = len1 - 1.0f;
                    i0 = (int) d0; i1 = (int) d1;
                    f0 = d0 - (float) i0; f1 = d1 - (float) i1;
                    a0 = w - 1 - i0; if (a0 < 0) a0 += size;
                    a1 = w - 1 - i1; if (a1 < 0) a1 += size;
                    if (++w == size) w = 0;
                }
                if constexpr (Ramp)
                    if (j < ramp)
                    {
                        for (int i = 0; i < 3; ++i)
                        {
                            A[i].b0 += sa[3 * i]; A[i].b1 += sa[3 * i + 1]; A[i].a1 += sa[3 * i + 2];
                            B[i].b0 += sb[3 * i]; B[i].b1 += sb[3 * i + 1]; B[i].a1 += sb[3 * i + 2];
                        }
                        ga += sa[9]; gb += sb[9];
                    }
                const int b0 = a0 == 0 ? size - 1 : a0 - 1, b1 = a1 == 0 ? size - 1 : a1 - 1;
                const float p0 = l0[a0], q0 = l0[b0], p1 = l1[a1], q1 = l1[b1];
                if constexpr (! Glide)
                {
                    if (++a0 == size) a0 = 0;
                    if (++a1 == size) a1 = 0;
                }
                const float x0 = p0 + f0 * (q0 - p0), x1 = p1 + f1 * (q1 - p1);
                const float y0 = A[0].b0 * x0 + za0, y1 = B[0].b0 * x1 + zb0;
                za0 = A[0].b1 * x0 - A[0].a1 * y0; zb0 = B[0].b1 * x1 - B[0].a1 * y1;
                const float u0 = A[1].b0 * y0 + za1, u1 = B[1].b0 * y1 + zb1;
                za1 = A[1].b1 * y0 - A[1].a1 * u0; zb1 = B[1].b1 * y1 - B[1].a1 * u1;
                const float v0 = A[2].b0 * u0 + za2, v1 = B[2].b0 * u1 + zb2;
                za2 = A[2].b1 * u0 - A[2].a1 * v0; zb2 = B[2].b1 * u1 - B[2].a1 * v1;
                o0[j] = v0 * ga; o1[j] = v1 * gb;
            }
            if constexpr (Glide) { n.lenNow[k] = len0; n.lenNow[k + 1] = len1; }
            n.gMid[k] = ga; n.gMid[k + 1] = gb;
            A[0].z = za0; A[1].z = za1; A[2].z = za2;
            B[0].z = zb0; B[1].z = zb1; B[2].z = zb2;
        }
    }

    // Jot and Chaigne's rule: each line's loss in proportion to its length, so every mode decays at the rate
    // its frequency should, whichever lines it lives in (no mode outlasting the rest: no ringing). From the
    // decay times as they now stand (gliding) and the lengths as they now stand (gliding).
    // ramp: reach them over the next 16 samples, a little each sample (the next 16-sample step takes over then)
    int rampLength() const { return design.coarseRamp ? 32 : 16; }

    void coefs (Net& n, bool ramp)
    {
        // (Cardenza) the same shelves and gains as Vane's, computed with fewer exps, square roots and divisions:
        // a shelf's sqrt(g) is the exp of half its dB, the three magnitudes at the mids share one square root, each
        // shelf divides once, the decay times' reciprocals are taken once a call; and fastExp
        CUSHION_PROF_ADD (2, 1);
        constexpr float kDbToLn = 0.1151292546f;                                 // ln(10) / 20
        const float perSample = -60.0f / fs;                                     // a pass's dB: length x this / T60
        const float cLow = perSample / std::exp (tNow[0]), cMid = perSample / std::exp (tNow[1]);
        const float cHigh = perSample / std::exp (tNow[2]), cAir = perSample / std::exp (tNow[3]);
        const float c = midC, s = midS;
        const float perStep = 1.0f / (float) rampLength();
        for (int k = 0; k < nLines; ++k)
        {
            const float len = n.lenNow[k];                                       // samples a pass
            const float dbLow = len * cLow, dbMid = len * cMid, dbHigh = len * cHigh, dbAir = len * cAir;
            float b0[3], b1[3], a1[3];
            {   // low shelf, gain exp((dbLow - dbMid) k): a = its square root
                const float a = detail::fastExp (0.5f * (dbLow - dbMid) * kDbToLn), b = 1.0f / a, K = kLowK;
                const float inv = 1.0f / (1 + b * K);
                b0[0] = (1 + a * K) * inv; b1[0] = (a * K - 1) * inv; a1[0] = (b * K - 1) * inv;
            }
            {   // high shelf
                const float a = detail::fastExp (0.5f * (dbHigh - dbMid) * kDbToLn), b = 1.0f / a, K = kHighK;
                const float inv = 1.0f / (b + K);
                b0[1] = (a + K) * inv; b1[1] = (K - a) * inv; a1[1] = (K - b) * inv;
            }
            {   // air shelf
                const float a = detail::fastExp (0.5f * (dbAir - dbHigh) * kDbToLn), b = 1.0f / a, K = kAirK;
                const float inv = 1.0f / (b + K);
                b0[2] = (a + K) * inv; b1[2] = (K - a) * inv; a1[2] = (K - b) * inv;
            }
            // first-order shelves are gentle: the 2 kHz one still takes a little at 707 Hz (the mids' centre),
            // and DECAY came out ~8% short. The mid gain makes up for what the shelves take there, exactly
            float num = 1, den = 1;
            for (int i = 0; i < 3; ++i)
            {
                const float nr = b0[i] + b1[i] * c, ni = -b1[i] * s, dr = 1 + a1[i] * c, di = -a1[i] * s;
                num *= nr * nr + ni * ni;
                den *= dr * dr + di * di;
            }
            const float atMid = std::sqrt (num / den);
            const float g = std::min (0.9999f, detail::fastExp (dbMid * kDbToLn) / atMid);
            auto& at = n.att[k];
            if (! ramp)
            {
                for (int i = 0; i < 3; ++i) { at[i].b0 = b0[i]; at[i].b1 = b1[i]; at[i].a1 = a1[i]; }
                n.gMid[k] = g;
                continue;
            }
            float* st = n.step[k];
            for (int i = 0; i < 3; ++i)
            {
                st[3 * i] = (b0[i] - at[i].b0) * perStep;
                st[3 * i + 1] = (b1[i] - at[i].b1) * perStep;
                st[3 * i + 2] = (a1[i] - at[i].a1) * perStep;
            }
            st[9] = (g - n.gMid[k]) * perStep;
        }
        n.rampLeft = ramp ? rampLength() : 0;
    }

    // MOTION: the angles (each a rotation: the mixing stays lossless); advance: every 16 samples
    void turn (Net& n, bool advance)
    {
        const float dt = 16.0f / fs, amount = design.motionDepth * motionNow;
        for (int q = 0; q < nLines / 2; ++q)
        {
            if (advance)
            {
                n.phase[q] += 6.2831853f * n.rate[q] * dt;
                if (n.phase[q] > 6.2831853f) n.phase[q] -= 6.2831853f;
            }
            const float a = amount * detail::fastSin (n.phase[q]);            // (Cardenza: fastSin)
            n.rc[q] = detail::fastCos (a); n.rs[q] = detail::fastSin (a);
            n.rcS[q] = lineScale * n.rc[q]; n.rsS[q] = lineScale * n.rs[q];   // (the Hadamard's scale, in advance)
        }
    }

    static constexpr float kLowHz = 180.0f, kHighHz = 3000.0f, kAirHz = 7000.0f, kMidHz = 707.0f;

    float fs = 48000;
    Design design;
    Params p;
    bool prepared = false, sizeDirty = false;
    int nLines = 64, nTaps = 96;
    float lineScale = 0.125f;
    Net net[2];
    int cur = 0;
    detail::Ring pre[2];                    // (Cardenza: exact size)
    Early es[2];
    int ec = 0;
    bool fading = false;
    static constexpr float kWarm = 0.2f;   // (of the 40 ms crossfade: 8 ms, longer than the longest allpass)
    float earlyX = 0, earlyStep = 0.001f;
    Plan plan;
    Colour colour;
    float kLowK = 0, kHighK = 0, kAirK = 0, midC = 1, midS = 0;
    float kGain = 0.001f, kDecay = 0.01f, kMotion = 0.01f, kLate = 0.01f, kGlide = 0.0002f, inStep = 0.001f;
    float tTarget[4] {}, tNow[4] {};
    bool decayMoving = false, tNowChanged = false;
    float lpA[kGroups] {}, lpAT[kGroups] {}, apG = 0, apGT = 0, erGain = 0.35f, erGainT = 0.35f;
    float motionNow = 0, motionT = 0, lateNow = 3.0f;
    float mixNow = 0, mixTarget = 0.3f, kDenormal = 1e-20f;
    float mixDry = 1, mixWet = 0, lateTNow = 3.0f, lateTOf = -100.0f;     // (Cardenza: computed when they move)
    // (Cardenza) a block between its parts: what feeds the tail, the tail, the reflections, and per sample the
    // pre-delay's write index and which reflections play (begin's choice) at what weight
    float runO[kLines * 16] {};             // (Cardenza) a run's lines, read and filtered
    float gs[2][2][kGroups][kMaxBlock] {};  // (Cardenza) each set's groups' sums of taps, a block of them (tapSums)
    float uL[kMaxBlock] {}, uR[kMaxBlock] {}, tailL[kMaxBlock] {}, tailR[kMaxBlock] {}, reflL[kMaxBlock] {}, reflR[kMaxBlock] {};
    float bOld[kMaxBlock] {}, bNew[kMaxBlock] {};
    int bw[kMaxBlock] {};
    uint8_t bSet[kMaxBlock] {}, bFade[kMaxBlock] {};
    float outNow = 1, outTarget = 1;
    uint32_t tick = 0;
};

} // namespace cushion
