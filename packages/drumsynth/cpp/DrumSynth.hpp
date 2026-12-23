// SPDX-License-Identifier: CC0-1.0
// The suite's drum synth (packages/drumsynth, src/voices.js and src/kit.js) in C++: ten x0x-style voices, synthesis
// only, no samples. The same arithmetic as the JS, voice by voice, but streaming: a voice is started, then asked for
// one sample at a time, so a hit can start anywhere in a block. tests/reference.mjs checks it against the JS.
//
//   drumsynth::Kit kit;
//   kit.setSampleRate(44100);
//   kit.trigger(drumsynth::kSnare, 0.8, seed);
//   kit.render(out, frames);           // adds, mono
//
// DRUMSYNTH_REAL: the arithmetic's type (default double, the JS's; float on a single-precision FPU).
// DRUMSYNTH_TABLE_SINE: the kick's, toms' and snare body's sines from a 4096-point table, linearly interpolated
// (made by setSampleRate, never before main), instead of std::sin.

#pragma once

#include <cmath>
#include <cstdint>

#ifndef DRUMSYNTH_REAL
#define DRUMSYNTH_REAL double
#endif

namespace drumsynth {

using real = DRUMSYNTH_REAL;

/** The kit, in kit.js's order: each sound its GM note, each note its own pitch class. */
enum Sound : int { kKick, kCrash, kSnare, kClap, kLowTom, kClosedHat, kPedalHat, kMidTom, kOpenHat, kRide, kSoundCount };

inline int gmNote(const int s) noexcept
{
    static const int notes[kSoundCount] = {36, 49, 38, 39, 41, 42, 44, 45, 46, 59};
    return s >= 0 && s < kSoundCount ? notes[s] : 36;
}

inline const char* soundName(const int s) noexcept
{
    static const char* const names[kSoundCount] = {"Kick", "Crash", "Snare", "Clap", "Low tom", "Closed hat", "Pedal hat", "Mid tom", "Open hat", "Ride"};
    return s >= 0 && s < kSoundCount ? names[s] : "";
}

/** A GM note to a sound (kit.js's resolveDrum: the kit's notes, the extended table, then the pitch class); -1. */
inline int soundOfNote(const int note) noexcept
{
    for (int s = 0; s < kSoundCount; ++s)
        if (gmNote(s) == note) return s;
    switch (note)
    {
    case 21: case 44: return kPedalHat;
    case 35: return kKick;
    case 37: case 40: return kSnare;
    case 43: return kLowTom;
    case 47: case 48: case 50: return kMidTom;
    case 51: case 53: return kRide;
    case 52: case 55: case 57: return kCrash;
    default: break;
    }
    static const int byPc[12] = {kKick, kCrash, kSnare, kClap, -1, kLowTom, kClosedHat, -1, kPedalHat, kMidTom, kOpenHat, kRide};
    return byPc[((note % 12) + 12) % 12];
}

namespace detail {

constexpr double kTau = 6.283185307179586;

/** Exponential decay to -60 dB over ms (voices.js decayRate). */
inline real decayRate(const double ms, const double sr) noexcept
{
    const double samples = ms / 1000 * sr;
    return static_cast<real>(std::exp(-6.9078 / (samples > 1 ? samples : 1)));
}

#ifdef DRUMSYNTH_TABLE_SINE
inline float gSine[4097];
inline bool gSineMade = false;
inline void makeSine() noexcept
{
    if (gSineMade) return;
    for (int i = 0; i <= 4096; ++i) gSine[i] = static_cast<float>(std::sin(kTau * i / 4096));
    gSineMade = true;
}
/** sin(2 pi x) for x in [0, 1) */
inline real sine(const real x) noexcept
{
    const real at = x * 4096;
    const int i = static_cast<int>(at);
    const real f = at - i;
    return gSine[i] + (gSine[i + 1] - gSine[i]) * f;
}
#else
inline void makeSine() noexcept {}
inline real sine(const real x) noexcept { return static_cast<real>(std::sin(kTau * static_cast<double>(x))); }
#endif

/** Deterministic white noise (voices.js makeNoise: xorshift32). */
struct Noise
{
    uint32_t s = 1;
    void seed(const uint32_t v) noexcept { s = v ? v : 1; }
    real next() noexcept
    {
        s ^= s << 13;
        s ^= s >> 17;
        s ^= s << 5;
        return static_cast<real>(static_cast<int32_t>(s) / 2147483648.0);
    }
};

/** voices.js makeBandpass */
struct Bandpass
{
    real f = 0, damp = 1, low = 0, band = 0;
    void set(const double freq, const double q, const double sr) noexcept
    {
        f = static_cast<real>(2 * std::sin(3.141592653589793 * (freq < sr * 0.45 ? freq : sr * 0.45) / sr));
        const double d = 1 / (q > 0.5 ? q : 0.5);
        damp = static_cast<real>(d < 1 ? d : 1);
        low = band = 0;
    }
    real operator()(const real x) noexcept
    {
        low += f * band;
        const real high = x - low - damp * band;
        band += f * high;
        return band;
    }
};

/** voices.js makeHighpass */
struct Highpass
{
    real a = 0, prevIn = 0, prevOut = 0;
    void set(const double freq, const double sr) noexcept
    {
        const double rc = 1 / (kTau * freq);
        a = static_cast<real>(rc / (rc + 1 / sr));
        prevIn = prevOut = 0;
    }
    real operator()(const real x) noexcept
    {
        const real y = a * (prevOut + x - prevIn);
        prevIn = x;
        prevOut = y;
        return y;
    }
};

enum Kind : uint8_t { kBoom, kSnap, kHiss, kClapKind };

}  // namespace detail

/** One hit, sample by sample. */
class Voice
{
public:
    bool active() const noexcept { return fLeft > 0; }
    int sound() const noexcept { return fSound; }
    uint32_t age() const noexcept { return fI; }

    void start(const int sound, const double velocity, const uint32_t seed, const double sr) noexcept
    {
        using namespace detail;
        makeSine();   // (once: a flag after that)
        fSound = sound;
        fI = 0;
        fChoke = 1;
        fChoking = false;
        const double v = velocity < 0 ? 0 : velocity > 1 ? 1 : velocity;
        fNoise.seed(seed);
        switch (sound)
        {
        case kKick: boom(v, sr, 120, 45, 45, 260, 0.35, 1); break;
        case kLowTom: boom(v, sr, 190, 105, 90, 380, 0.08, 1); break;
        case kMidTom: boom(v, sr, 280, 160, 90, 380, 0.08, 1); break;
        case kSnare:
        {
            const double bodyMs = 110, noiseMs = 190, mix = 0.7, gain = 1, bodyHz = 185;
            fKind = kSnap;
            fLeft = static_cast<uint32_t>(std::ceil((bodyMs > noiseMs ? bodyMs : noiseMs) / 1000 * sr));
            fR1 = decayRate(bodyMs, sr);
            fR2 = decayRate(noiseMs, sr);
            fAmp = static_cast<real>(v * gain * (1 - mix));
            fAmp2 = static_cast<real>(v * gain * mix);
            fPhase = fPhase2 = 0;
            fStep = static_cast<real>(bodyHz / sr);
            fStep2 = static_cast<real>(bodyHz * 1.48 / sr);
            fHp.set(1200, sr);
            break;
        }
        case kClosedHat: hiss(v, sr, 55, 8200, 1.4, 0.7); break;
        case kPedalHat: hiss(v, sr, 38, 6200, 1.1, 0.5); break;
        case kOpenHat: hiss(v, sr, 420, 8200, 1.4, 0.7); break;
        case kCrash: hiss(v, sr, 1400, 5200, 0.7, 0.55); break;
        case kRide: hiss(v, sr, 320, 7000, 2.2, 0.5); break;
        case kClap:
        {
            const double burstMs = 9, burstGapMs = 11, tailMs = 210, gain = 0.9;
            fKind = kClapKind;
            fBp.set(1400, 1.1, sr);
            fGap = static_cast<uint32_t>(std::floor(burstGapMs / 1000 * sr + 0.5));
            fLeft = static_cast<uint32_t>(std::ceil(tailMs / 1000 * sr)) + fGap * kBursts;
            fR1 = decayRate(burstMs, sr);
            fR2 = decayRate(tailMs, sr);
            fGain = static_cast<real>(v * gain);
            for (real& a : fBurst) a = 0;
            fAmp2 = 0;
            break;
        }
        default: fLeft = 0; break;
        }
    }

    /** Let it go within a few ms (a closed hat chokes an open one). */
    void choke() noexcept { fChoking = true; }

    real next() noexcept
    {
        using namespace detail;
        if (fLeft == 0) return 0;
        real out = 0;
        switch (fKind)
        {
        case kBoom:
        {
            const real hz = fEnd + (fStart - fEnd) * fEnv;
            fPhase += hz * fPerSample;
            fPhase -= static_cast<real>(static_cast<int>(fPhase));
            const real c = fI < 3 ? fClick * (1 - static_cast<real>(fI) / 3) : 0;
            out = sine(fPhase) * fAmp + c;
            fAmp *= fR1;
            fEnv *= fR2;
            break;
        }
        case kSnap:
        {
            fPhase += fStep;
            fPhase -= static_cast<real>(static_cast<int>(fPhase));
            fPhase2 += fStep2;
            fPhase2 -= static_cast<real>(static_cast<int>(fPhase2));
            const real body = (sine(fPhase) + sine(fPhase2) * static_cast<real>(0.6)) * fAmp;
            out = body + fHp(fNoise.next()) * fAmp2;
            fAmp *= fR1;
            fAmp2 *= fR2;
            break;
        }
        case kHiss:
            out = fHp(fBp(fNoise.next())) * fAmp;
            fAmp *= fR1;
            break;
        case kClapKind:
        {
            real v = 0;
            for (uint32_t b = 0; b < kBursts; ++b)
            {
                if (fI == b * fGap) fBurst[b] = fGain;
                v += fBurst[b];
                fBurst[b] *= fR1;
            }
            if (fI == fGap * (kBursts - 1)) fAmp2 = fGain * static_cast<real>(0.55);
            const real tail = fAmp2;
            fAmp2 *= fR2;
            out = fBp(fNoise.next()) * (v * static_cast<real>(0.5) + tail);
            break;
        }
        }
        ++fI;
        --fLeft;
        if (fChoking)
        {
            out *= fChoke;
            fChoke *= static_cast<real>(0.993);
            if (fChoke < static_cast<real>(0.001)) fLeft = 0;
        }
        return out;
    }

private:
    static constexpr uint32_t kBursts = 3;

    void boom(const double v, const double sr, const double startHz, const double endHz, const double pitchMs,
              const double decayMs, const double click, const double gain) noexcept
    {
        using namespace detail;
        fKind = kBoom;
        fLeft = static_cast<uint32_t>(std::ceil(decayMs / 1000 * sr));
        fR1 = decayRate(decayMs, sr);
        fR2 = decayRate(pitchMs, sr);
        fAmp = static_cast<real>(v * gain);
        fEnv = 1;
        fPhase = 0;
        fStart = static_cast<real>(startHz);
        fEnd = static_cast<real>(endHz);
        fPerSample = static_cast<real>(1 / sr);
        fClick = static_cast<real>(click * v);
    }

    void hiss(const double v, const double sr, const double decayMs, const double toneHz, const double q, const double gain) noexcept
    {
        using namespace detail;
        fKind = kHiss;
        fLeft = static_cast<uint32_t>(std::ceil(decayMs / 1000 * sr));
        fR1 = decayRate(decayMs, sr);
        fAmp = static_cast<real>(v * gain);
        fBp.set(toneHz, q, sr);
        fHp.set(6000, sr);
    }

    detail::Noise fNoise;
    detail::Bandpass fBp;
    detail::Highpass fHp;
    real fAmp = 0, fAmp2 = 0, fR1 = 1, fR2 = 1, fEnv = 1, fPhase = 0, fPhase2 = 0, fStep = 0, fStep2 = 0;
    real fStart = 0, fEnd = 0, fPerSample = 0, fClick = 0, fGain = 0, fChoke = 1;
    real fBurst[kBursts] = {};
    uint32_t fI = 0, fLeft = 0, fGap = 0;
    int fSound = 0;
    uint8_t fKind = detail::kBoom;
    bool fChoking = false;
};

/** The kit: voices to play hits on, each hit to a free one (else the oldest); a closed or pedal hat chokes an open
 *  one. Mono, added into the caller's buffer. */
template <int Voices = 12>
class Kit
{
public:
    void setSampleRate(const double sr) noexcept
    {
        detail::makeSine();
        fRate = sr;
    }

    void trigger(const int sound, const double velocity, const uint32_t seed) noexcept
    {
        if (sound < 0 || sound >= kSoundCount || velocity <= 0) return;
        if (sound == kClosedHat || sound == kPedalHat)
            for (Voice& v : fVoices)
                if (v.active() && v.sound() == kOpenHat) v.choke();
        Voice* slot = nullptr;
        for (Voice& v : fVoices)
        {
            if (!v.active()) { slot = &v; break; }
            if (slot == nullptr || v.age() > slot->age()) slot = &v;
        }
        slot->start(sound, velocity, seed, fRate);
    }

    void render(real* out, const int frames) noexcept
    {
        for (Voice& v : fVoices)
        {
            if (!v.active()) continue;
            for (int i = 0; i < frames && v.active(); ++i) out[i] += v.next();
        }
    }

    int liveCount() const noexcept
    {
        int n = 0;
        for (const Voice& v : fVoices) n += v.active();
        return n;
    }

    void panic() noexcept
    {
        for (Voice& v : fVoices) v.choke();
    }

private:
    Voice fVoices[Voices];
    double fRate = 44100;
};

}  // namespace drumsynth
