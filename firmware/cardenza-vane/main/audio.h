// SPDX-License-Identifier: Unlicense
// Vane's sound on the Cardenza: WindCore on core 1 (in IRAM, its engine in internal RAM), Vane's room on core 0
// (its lines in PSRAM), one block behind. Everything for the sound reaches it as an event; what the screen shows
// comes back in atomics.
#pragma once

#include <atomic>
#include <cstdint>

#include "Vane.hpp"

namespace sound {

enum Kind : uint8_t
{
    kNoteOn,      // index: the note
    kNoteOff,
    kAllOff,
    kPreset,      // index: the preset (its settings replace the edits)
    kSet,         // index: the control, value: its position (0..1)
    kLevel,       // index: 0..3, the keys' breath level
    kSwell,       // index: 1 while tab is held
};

/** Takes the engine's internal RAM: first thing in app_main, before the HAL. */
void Reserve();

/** Starts the sound with these settings (positions: kControls of them, or nullptr for the preset's). */
bool Start(int preset, const float* positions, int level, char* report, int size);   // report: how it went
void Post(Kind kind, int index = 0, float value = 0);

// What the screen shows.
extern std::atomic<int> g_preset;
extern std::atomic<float> g_positions[vane::kControls];
extern std::atomic<uint32_t> g_changes;        // counts every change of the positions (presets, edits, MIDI)
extern std::atomic<int> g_sounding;            // the note sounding (-1: none)
extern std::atomic<int> g_breathPermille;
extern std::atomic<bool> g_fromController;     // a breath controller has the breath
extern std::atomic<int> g_loadPermille;        // WindCore's share of a block on core 1
extern std::atomic<int> g_peakLoadPermille;
extern std::atomic<int> g_roomPermille;        // the room's share of a block on core 0
extern std::atomic<int> g_peakPermille;        // the output's peak (1000: full scale)
extern std::atomic<int> g_overruns;            // blocks over their 2.9 ms on core 1, everything counted
extern std::atomic<int> g_worstBusyPermille;   // the longest such block

}  // namespace sound
