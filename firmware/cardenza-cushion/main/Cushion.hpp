// SPDX-License-Identifier: Unlicense
// Cushion on the Cardenza, apart from the hardware: its fourteen knobs (what each means, its range, its steps, how
// the screen writes it), the sounds that audition a room without a computer (plucked notes, a burst, a click), and
// the limiter before the speaker. Pure C++: tests/host_test.cpp runs it on a computer.
#pragma once

#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstring>

#include "CushionReverb.h"
#include "Presets.h"

namespace cushion::cardenza {

// ---- The knobs ---------------------------------------------------------------------------------------------------

enum Unit : uint8_t { kPercent, kSeconds, kTimes, kMs, kWhole, kDb, kTilt };

struct Knob
{
    const char* name;   // the screen's, in capitals
    const char* tag;    // two letters, for the cells
    float lo, hi;
    float step, big;    // - and = move it by step; with shift, by big
    Unit unit;
    const char* what;   // one line for the bottom of the screen
};

// The plugin's knobs, in its panel's order, with its ranges (CushionReverb.h, Params).
inline constexpr Knob kKnobs[] = {
    {"MIX", "MX", 0.0f, 1.0f, 0.01f, 0.1f, kPercent, "DRY TO WET"},
    {"SIZE", "SZ", 0.0f, 1.0f, 0.02f, 0.1f, kPercent, "A BOOTH TO A BIG ROOM"},
    {"DECAY", "DC", 0.2f, 4.0f, 0.05f, 0.5f, kSeconds, "THE MIDS' DECAY TIME"},
    {"LOW DECAY", "LO", 0.5f, 1.5f, 0.05f, 0.25f, kTimes, "THE LOWS' DECAY, X DECAY"},
    {"WARMTH", "WM", 0.0f, 1.0f, 0.02f, 0.1f, kPercent, "HIGHS DIE SOONER"},
    {"AIR DECAY", "AI", 0.5f, 1.5f, 0.05f, 0.25f, kTimes, "THE AIR'S DECAY, X WARMTH"},
    {"EARLY", "ER", 0.0f, 1.0f, 0.02f, 0.1f, kPercent, "THE NEAR WALLS' LEVEL"},
    {"DIFFUSION", "DF", 0.0f, 1.0f, 0.02f, 0.1f, kPercent, "DISTINCT TAPS TO SOFT"},
    {"PRE-DELAY", "PD", 0.0f, 60.0f, 1.0f, 10.0f, kMs, "BEFORE THE ROOM ANSWERS"},
    {"MOTION", "MO", 0.0f, 1.0f, 0.02f, 0.1f, kPercent, "THE TAIL TURNING"},
    {"WIDTH", "WD", 0.0f, 2.0f, 0.05f, 0.25f, kPercent, "MONO TO EXTRA WIDE"},
    {"TONE", "TN", 0.0f, 1.0f, 0.02f, 0.1f, kTilt, "DARKER TO BRIGHTER"},
    {"ROOM", "RM", 1.0f, 99.0f, 1.0f, 10.0f, kWhole, "ANOTHER ROOM, SAME KIND"},
    {"OUTPUT", "OU", -12.0f, 12.0f, 0.5f, 3.0f, kDb, "THE WHOLE OUTPUT'S LEVEL"},
};
inline constexpr int kKnobCount = static_cast<int>(sizeof kKnobs / sizeof kKnobs[0]);   // 14

inline float Get(const Params& p, int knob)
{
    switch (knob)
    {
    case 0: return p.mix;
    case 1: return p.size;
    case 2: return p.decay;
    case 3: return p.low;
    case 4: return p.warmth;
    case 5: return p.air;
    case 6: return p.early;
    case 7: return p.diffusion;
    case 8: return p.predelay;
    case 9: return p.motion;
    case 10: return p.width;
    case 11: return p.tone;
    case 12: return static_cast<float>(p.seed);
    case 13: return p.output;
    default: return 0;
    }
}

/** Sets a knob, held in its range (ROOM: a whole number). */
inline void Set(Params& p, int knob, float value)
{
    if (knob < 0 || knob >= kKnobCount) return;
    const Knob& k = kKnobs[knob];
    float v = std::clamp(value, k.lo, k.hi);
    if (k.unit == kWhole) v = std::round(v);
    switch (knob)
    {
    case 0: p.mix = v; break;
    case 1: p.size = v; break;
    case 2: p.decay = v; break;
    case 3: p.low = v; break;
    case 4: p.warmth = v; break;
    case 5: p.air = v; break;
    case 6: p.early = v; break;
    case 7: p.diffusion = v; break;
    case 8: p.predelay = v; break;
    case 9: p.motion = v; break;
    case 10: p.width = v; break;
    case 11: p.tone = v; break;
    case 12: p.seed = static_cast<uint32_t>(v); break;
    case 13: p.output = v; break;
    default: break;
    }
}

/** 0..1 across the knob's range (the cells' bars, the lights, MIDI). */
inline float Position(const Params& p, int knob)
{
    const Knob& k = kKnobs[knob];
    return (Get(p, knob) - k.lo) / (k.hi - k.lo);
}
inline void SetPosition(Params& p, int knob, float position)
{
    const Knob& k = kKnobs[knob];
    Set(p, knob, k.lo + std::clamp(position, 0.0f, 1.0f) * (k.hi - k.lo));
}

/** A step of - or = (big: with shift), landing on the step's grid so repeated steps read cleanly. */
inline void Step(Params& p, int knob, int direction, bool big)
{
    const Knob& k = kKnobs[knob];
    const float step = big ? k.big : k.step;
    const float now = Get(p, knob);
    // the next grid point past the value (a value between two goes to the nearer one that way, never past it)
    const float at = now / step;
    const float next = (direction > 0 ? std::floor(at + 1e-3f) + 1 : std::ceil(at - 1e-3f) - 1) * step;
    Set(p, knob, next);
}

/** The value as the screen writes it: "30%", "1.10 S", "X0.90", "6 MS", "7", "+1.5 DB", "+20". */
inline const char* Format(const Params& p, int knob, char* out, int size)
{
    const float v = Get(p, knob);
    switch (kKnobs[knob].unit)
    {
    case kPercent: std::snprintf(out, size, "%d%%", static_cast<int>(std::lround(v * 100))); break;
    case kSeconds: std::snprintf(out, size, "%.2f S", v); break;
    case kTimes: std::snprintf(out, size, "X%.2f", v); break;
    case kMs: std::snprintf(out, size, "%d MS", static_cast<int>(std::lround(v))); break;
    case kWhole: std::snprintf(out, size, "%d", static_cast<int>(std::lround(v))); break;
    case kDb: std::snprintf(out, size, "%+.1f DB", v); break;
    case kTilt:
    {
        const int t = static_cast<int>(std::lround((v - 0.5f) * 200));   // -100 dark .. +100 bright
        if (t == 0) std::snprintf(out, size, "FLAT");
        else std::snprintf(out, size, "%+d", t);
        break;
    }
    }
    return out;
}

/** Where each knob sits on the keys: the top letter row (q ..) for the room's size and decay, the next (a ..) for
 *  its texture and the output. Columns of the HAL's grid (x, y). */
struct Cell { int8_t x, y; };
inline Cell CellOf(int knob)
{
    if (knob < 7) return {static_cast<int8_t>(1 + knob), 1};      // q w e r t y u
    return {static_cast<int8_t>(2 + knob - 7), 2};                 // a s d f g h j (shift is x = 1)
}
inline int KnobAt(int x, int y)
{
    for (int i = 0; i < kKnobCount; ++i)
        if (CellOf(i).x == x && CellOf(i).y == y) return i;
    return -1;
}

inline int PresetCount() { return presets::kCount; }   // 10: keys 1 .. 0
inline const Params& PresetParams(int preset) { return presets::kAll[std::clamp(preset, 0, presets::kCount - 1)].p; }
inline const char* PresetName(int preset) { return presets::kAll[std::clamp(preset, 0, presets::kCount - 1)].name; }

// ---- Audition: sounds to hear a room by ------------------------------------------------------------------------

/**
 * Plucked notes (Karplus-Strong: a burst of noise round a short loop that loses its highs each pass), a noise burst
 * (a snare's crack, without the drum) and a click (one sample: the room's own answer, nothing else). Mono, about
 * half of full scale, mixed into what the computer plays.
 */
class Audition
{
public:
    static constexpr int kVoices = 6;
    static constexpr int kLoop = 512;          // the longest loop: below C2 at 44.1 kHz

    void Prepare(float rate)
    {
        rate_ = rate;
        burstDecay_ = std::exp(-1.0f / (0.045f * rate));
        for (auto& v : voices_) v = Voice{};
    }

    /** A note (MIDI number), at a velocity 0..1. The quietest voice gives way. */
    void Pluck(int note, float velocity = 0.8f)
    {
        const float hz = 440.0f * std::pow(2.0f, (note - 69) / 12.0f);
        const int length = std::clamp(static_cast<int>(std::lround(rate_ / hz - 0.5f)), 2, kLoop);
        Voice* v = &voices_[0];
        for (auto& c : voices_)
            if (c.level < v->level) v = &c;
        v->length = length;
        v->at = 0;
        v->level = velocity;
        v->note = note;
        // the pluck: noise, a little darkened so the start is not a hiss
        float last = 0;
        for (int i = 0; i < length; ++i)
        {
            const float n = Noise();
            last += 0.6f * (n - last);
            v->loop[i] = velocity * last;
        }
    }

    void Burst(float velocity = 0.8f) { burst_ = velocity; }
    void Click() { click_ = true; }
    void Silence()
    {
        for (auto& v : voices_) v.level = 0, std::fill(std::begin(v.loop), std::end(v.loop), 0.0f);
        burst_ = 0;
        click_ = false;
    }

    /** Adds n samples to out. */
    void Process(float* out, int n)
    {
        for (auto& v : voices_)
        {
            if (v.level < 1e-4f) continue;
            float peak = 0;
            for (int i = 0; i < n; ++i)
            {
                const int next = v.at + 1 == v.length ? 0 : v.at + 1;
                const float y = v.loop[v.at];
                v.loop[v.at] = kLoss * 0.5f * (y + v.loop[next]);
                v.at = next;
                out[i] += kLevel * y;
                peak = std::max(peak, std::fabs(y));
            }
            v.level = peak;
        }
        if (click_)
        {
            out[0] += kLevel * 1.4f;   // a click is short: louder, for the room's answer to be heard
            click_ = false;
        }
        if (burst_ > 1e-4f)
        {
            for (int i = 0; i < n; ++i)
            {
                const float x = Noise();
                lp_ += 0.35f * (x - lp_);
                out[i] += kLevel * burst_ * (x - 0.6f * lp_);   // a little of the lows taken out: a crack
                burst_ *= burstDecay_;
            }
        }
    }

    bool Sounding() const
    {
        for (const auto& v : voices_)
            if (v.level > 1e-3f) return true;
        return burst_ > 1e-3f;
    }
    /** The note a voice is ringing, louder than `level` (the lights). */
    bool Ringing(int note, float level = 0.02f) const
    {
        for (const auto& v : voices_)
            if (v.note == note && v.level > level) return true;
        return false;
    }

private:
    static constexpr float kLevel = 0.5f;
    static constexpr float kLoss = 0.996f;   // what a pass keeps besides the averaging: a ~2 s ring at C3

    struct Voice
    {
        float loop[kLoop] = {};
        int length = 2, at = 0, note = -1;
        float level = 0;
    };

    float Noise()
    {
        seed_ = seed_ * 1664525u + 1013904223u;
        return static_cast<int32_t>(seed_) * (1.0f / 2147483648.0f);
    }

    float rate_ = 44100;
    Voice voices_[kVoices];
    float burst_ = 0, burstDecay_ = 0.9995f, lp_ = 0;
    bool click_ = false;
    uint32_t seed_ = 22222;
};

/** The bottom letter row plays the audition notes: z .. / a pentatonic scale from C3, space the burst. */
inline constexpr int kAuditionNotes[10] = {48, 50, 52, 55, 57, 60, 62, 64, 67, 69};
inline int AuditionNoteAt(int x, int y) { return y == 3 && x >= 3 && x <= 12 ? kAuditionNotes[x - 3] : -1; }

// ---- The output --------------------------------------------------------------------------------------------------

/**
 * The last thing before the speaker and the computer: a peak limiter (instant attack, a 150 ms release) that holds
 * the output under full scale. OUTPUT goes to +12 dB, and a loud input with it would clip.
 */
class Limiter
{
public:
    static constexpr float kCeiling = 0.95f;

    void Prepare(float rate) { release_ = std::exp(-1.0f / (0.15f * rate)); }

    /** Both channels by the same gain; returns the deepest gain (1: none). */
    float Process(float* left, float* right, int n)
    {
        float deepest = 1;
        for (int i = 0; i < n; ++i)
        {
            const float level = std::max(std::fabs(left[i]), std::fabs(right[i]));
            envelope_ = level > envelope_ ? level : envelope_ * release_ + level * (1 - release_);
            const float gain = envelope_ > kCeiling ? kCeiling / envelope_ : 1.0f;
            left[i] *= gain;
            right[i] *= gain;
            deepest = std::min(deepest, gain);
        }
        return deepest;
    }

private:
    float release_ = 0.9998f;
    float envelope_ = 0;
};

/** The host's volume (1/256 dB, 0: full) as a gain. */
inline float HostGain(bool muted, int16_t volume)
{
    if (muted) return 0.0f;
    return std::pow(10.0f, static_cast<float>(volume) / 256.0f / 20.0f);
}

}  // namespace cushion::cardenza
