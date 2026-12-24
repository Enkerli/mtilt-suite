// SPDX-License-Identifier: Unlicense
// Vane on the Cardenza, apart from the hardware: the sounds (Vane's WindCore presets), one wind player (a note stack
// for slurs and tongued starts) and where the breath comes from (the keys' level and swell, or a breath controller
// over USB MIDI). Pure C++: tests/host_test.cpp runs it on a computer.
#pragma once

#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstring>

#include "WindCharacter.h"

namespace vane {

constexpr int kControls = windcore::data::kNumControls;   // 27

/** A sound: WindCore's controls (0..1, Vane's wind* parameters), what breath moves, and the room around it. */
struct Preset
{
    const char* name;
    struct Set { const char* id; float value; };
    Set sets[28];                 // ends at {nullptr}; unset controls keep WindCore's default
    const char* breathTo;         // a control breath moves (nullptr: none)
    float breathAmount;           // how far, at full breath (added to the control, held at 0..1)
    float roomMix, roomSize, roomTone;
};

// Vane's own WindCore presets (Tools/PresetGen, "WindCore - ..."), their WindCore part: Attack's transient sample and
// the plugin's filter and envelope are Vane's other layers, not WindCore's. Rooms after docs/windcore.md (about 25%).
inline const Preset kPresets[] = {
    {"WindCore", {{nullptr, 0}}, nullptr, 0, 0.25f, 0.35f, 0.5f},
    {"Attack",
     {{"air", 0.2576f}, {"baffle", 0.2888f}, {"bell", 0.7366f}, {"bite", 0.2869f}, {"body", 0.7906f}, {"bodySize", 0.7054f},
      {"chamber", 0.4481f}, {"cone", 0.5667f}, {"drift", 0.4203f}, {"fingers", 0.8354f}, {"holes", 0.7062f}, {"mouth", 0.5748f},
      {"mouthDepth", 0.8595f}, {"reed", 0.7714f}, {"shimmer", 0.244f}, {"slur", 0.0438f}, {"tongue", 0.8436f}, {"vibRate", 0.0f},
      {"vibrato", 0.1679f}, {"wobble", 0.1103f}, {nullptr, 0}},
     nullptr, 0, 0.3f, 0.45f, 0.5f},
    {"Chiffy",
     {{"air", 0.1273f}, {"baffle", 0.2997f}, {"bell", 0.5305f}, {"bite", 0.8821f}, {"body", 0.4123f}, {"bodySize", 0.7054f},
      {"chamber", 0.1857f}, {"chiff", 0.1057f}, {"cone", 0.8524f}, {"drift", 0.1553f}, {"fingers", 0.8354f}, {"holes", 0.0904f},
      {"keyNoise", 0.2105f}, {"mouth", 0.1809f}, {"mouthDepth", 0.9629f}, {"reed", 0.39f}, {"shimmer", 0.1806f}, {"slur", 0.0438f},
      {"tongue", 0.8436f}, {"vibRate", 0.0f}, {"vibrato", 0.1285f}, {"wobble", 0.235f}, {nullptr, 0}},
     nullptr, 0, 0.3f, 0.45f, 0.5f},
    {"Talking Horn", {{"air", 0.1f}, {"mouth", 0.05f}, {"mouthDepth", 0.9f}, {nullptr, 0}}, "mouth", 0.9f, 0.25f, 0.35f, 0.5f},
    {"Sine to Brass", {{"air", 0.1f}, {"response", 1.0f}, {"bloom", 0.9f}, {nullptr, 0}}, "bell", 0.6f, 0.25f, 0.35f, 0.5f},
    {"Dry", {{nullptr, 0}}, nullptr, 0, 0.0f, 0.35f, 0.5f},
};
constexpr int kPresetCount = static_cast<int>(sizeof kPresets / sizeof kPresets[0]);

/** WindCore's defaults with a preset's settings on top. */
inline void PresetPositions(int preset, float out[kControls])
{
    for (int i = 0; i < kControls; ++i) out[i] = windcore::Character::defaultPosition(i);
    for (const Preset::Set* s = kPresets[preset].sets; s->id != nullptr; ++s)
    {
        const int i = windcore::Character::find(s->id);
        if (i >= 0) out[i] = s->value;
    }
}

/** Two letters for each control in the screen's cells (its full name is on the line below them). */
inline const char* const kShort[kControls] = {"MO", "MS", "EM", "RS", "WT", "AI", "RD", "CH", "BF", "CN", "TH", "BL", "BD", "BS",
                                              "FI", "TO", "CF", "CC", "BM", "SC", "KN", "WO", "SH", "DR", "VI", "VR", "SL"};

/**
 * Where each control sits on the keys while editing, by WindCore's groups: the player and the mouthpiece on the top
 * letter row (q ..), the horn and the hands on the middle one (shift a ..), life on the bottom one (opt alt z ..).
 * Columns 1..13 of rows 1..3, as the note grid.
 */
struct Cell { int8_t x, y; };
inline Cell CellOf(int control)
{
    if (control < 9) return {static_cast<int8_t>(1 + control), 1};
    if (control < 21) return {static_cast<int8_t>(1 + control - 9), 2};
    return {static_cast<int8_t>(1 + control - 21), 3};
}
inline int ControlAt(int x, int y)
{
    for (int i = 0; i < kControls; ++i)
        if (CellOf(i).x == x && CellOf(i).y == y) return i;
    return -1;
}

/** Breath levels for the keys (7 8 9 0): soft to full. */
constexpr float kLevels[4] = {0.3f, 0.5f, 0.7f, 0.92f};

/**
 * One wind player over an engine with WindCore's interface (setPitch, setGate, setBreath, setBend). Keys and MIDI
 * notes share one stack: a note pressed while another sounds is slurred to; let go, and the note still held under it
 * sounds again (slurred); the last one let go stops the reed. A note after silence is tongued.
 */
template <class Engine>
class Player
{
public:
    static constexpr int kStack = 16;

    explicit Player(Engine& e) : engine_(e) {}

    void Press(int note)
    {
        Remove(note);
        if (count_ == kStack) Drop(0);
        stack_[count_++] = static_cast<int8_t>(note);
        engine_.setPitch(static_cast<float>(note), bend_);
        if (count_ == 1) engine_.setGate(true);
    }

    void Release(int note)
    {
        const bool top = count_ > 0 && stack_[count_ - 1] == note;
        Remove(note);
        if (count_ == 0) engine_.setGate(false);
        else if (top) engine_.setPitch(static_cast<float>(stack_[count_ - 1]), bend_);
    }

    void AllOff()
    {
        count_ = 0;
        engine_.setGate(false);
    }

    void Bend(float semitones)
    {
        bend_ = semitones;
        engine_.setBend(semitones);
    }

    int Sounding() const { return count_ ? stack_[count_ - 1] : -1; }
    int Held() const { return count_; }

private:
    void Remove(int note)
    {
        for (int i = 0; i < count_; ++i)
            if (stack_[i] == note) { Drop(i); return; }
    }
    void Drop(int i)
    {
        for (int k = i; k + 1 < count_; ++k) stack_[k] = stack_[k + 1];
        --count_;
    }

    Engine& engine_;
    int8_t stack_[kStack] = {};
    int count_ = 0;
    float bend_ = 0;
};

/**
 * Where the breath comes from. The keys give a level (7 8 9 0) and a swell (tab held: up to full, slowly; let go:
 * back). A breath controller (CC 2, CC 11, channel or poly pressure) takes over from its first message and keeps it
 * while it keeps talking: two seconds after its last message the keys have it again.
 */
class Breath
{
public:
    static constexpr uint32_t kControllerHoldMs = 2000;
    static constexpr float kSwellPerSecond = 1.6f;   // from a level to full in about a third of a second

    void SetLevel(int index) { level_ = kLevels[std::clamp(index, 0, 3)]; levelIndex_ = std::clamp(index, 0, 3); }
    int LevelIndex() const { return levelIndex_; }
    void Swell(bool on) { swelling_ = on; }

    void Controller(float value, uint32_t nowMs)
    {
        controller_ = std::clamp(value, 0.0f, 1.0f);
        lastControllerMs_ = nowMs;
        heard_ = true;
    }

    bool FromController(uint32_t nowMs) const { return heard_ && nowMs - lastControllerMs_ < kControllerHoldMs; }

    /** The breath now; `dt` seconds since the last call. */
    float Tick(uint32_t nowMs, float dt)
    {
        const float target = swelling_ ? 1.0f : 0.0f;
        swell_ += std::clamp(target - swell_, -kSwellPerSecond * dt, kSwellPerSecond * dt);
        if (FromController(nowMs)) return controller_;
        return level_ + (1.0f - level_) * swell_;
    }

private:
    float level_ = kLevels[2];
    int levelIndex_ = 2;
    bool swelling_ = false;
    float swell_ = 0;
    float controller_ = 0;
    uint32_t lastControllerMs_ = 0;
    bool heard_ = false;
};

inline bool IsAccidental(int note) { const int pc = ((note % 12) + 12) % 12; return pc == 1 || pc == 3 || pc == 6 || pc == 8 || pc == 10; }

/**
 * The last thing before the speaker: a peak limiter (instant attack, a 150 ms release) that holds the output under
 * full scale. Full breath on the high notes goes past it in every sound (Talking Horn's mouth by half again).
 */
class Limiter
{
public:
    static constexpr float kCeiling = 0.92f;

    void Prepare(float rate) { release_ = std::exp(-1.0f / (0.15f * rate)); }

    /** Both channels by the same gain; returns the gain reduction's deepest point (1: none). */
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

/** Note names for the screen: "C4", "F#3". */
inline const char* NoteName(int note, char* out, int size)
{
    static const char* const names[12] = {"C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"};
    if (note < 0) { std::snprintf(out, size, "-"); return out; }
    std::snprintf(out, size, "%s%d", names[note % 12], note / 12 - 1);
    return out;
}

}  // namespace vane
