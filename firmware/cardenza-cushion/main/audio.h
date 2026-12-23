// SPDX-License-Identifier: Unlicense
// Cushion's sound on the Cardenza. A block of 128 frames (2.9 ms) at a time: what the computer plays over USB audio,
// with the audition sounds, goes into the room; the room comes back to the computer over USB audio and out of the
// speaker, one block (2.9 ms) later. Core 0 runs the block (the input, the pre-delay, the early reflections, the mix,
// the output); core 1 runs the tail at the same time (its 16 lines in PSRAM). Everything for the sound reaches it as
// an event; what the screen shows comes back in atomics.
#pragma once

#include <atomic>
#include <cstdint>

#include "Cushion.hpp"

namespace sound {

enum Kind : uint8_t
{
    kPreset,    // index: the preset (its knobs replace the edits)
    kSet,       // index: the knob, value: its value (in its own units)
    kStep,      // index: the knob, value: -1 or +1 (x10: a big step)
    kPluck,     // index: the note
    kBurst,
    kClick,
    kBypass,    // index: 1 on, 0 off
    kSilence,   // the audition stops and the room empties
};

/** The room, its lines and its pre-delays: first thing in app_main, before the HAL takes the internal RAM. */
void Reserve();

/** Starts the sound at a preset, its knobs as last left (nullptr: the preset's own). */
bool Start(int preset, const float* knobs, char* report, int size);   // report: how it went
void Post(Kind kind, int index = 0, float value = 0);

// What the screen shows.
extern std::atomic<int> g_preset;
extern std::atomic<float> g_knobs[cushion::cardenza::kKnobCount];
extern std::atomic<uint32_t> g_changes;        // counts every change of the knobs (presets, edits, MIDI)
extern std::atomic<bool> g_bypass;
extern std::atomic<bool> g_hostPlaying;        // the computer is playing into the Cardenza
extern std::atomic<bool> g_hostRecording;      // the computer is recording from it
extern std::atomic<int> g_inPermille;          // the input's peak, falling (1000: full scale)
extern std::atomic<int> g_outPermille;         // the output's
extern std::atomic<int> g_limitPermille;       // the limiter's deepest gain lately (1000: none)
extern std::atomic<int> g_blockPermille;       // core 0's share of a block (everything on it), smoothed
extern std::atomic<int> g_tailPermille;        // core 1's (the tail)
extern std::atomic<int> g_worstPermille;       // the longest block on either core since the last report
extern std::atomic<int> g_overruns;            // blocks over their 2.9 ms on core 0 since the last report
extern std::atomic<int> g_tailOverruns;        // tails over 2.9 ms on core 1
extern std::atomic<int> g_worstBeginUs;        // the longest begin (the knobs' changes, the room's plans) since then
extern std::atomic<uint32_t> g_auditionNotes;  // bit i: audition note i rings

}  // namespace sound
