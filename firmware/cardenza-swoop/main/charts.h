// SPDX-License-Identifier: CC0-1.0
// Made by tools/make-charts.mjs from packages/swoop (the suite's chord dictionary). Do not edit by hand.
#pragma once
#include <cstdint>
namespace swoopcharts {
constexpr int kMaxPads = 8, kMaxTargets = 13, kRows = 5;
enum Row { kGuides = 0, kChord = 1, kPenta = 2, kTensions = 3, kNext = 4 };
struct Ribbon { uint16_t mask; uint8_t count; uint8_t notes[kMaxTargets]; const char* names[kMaxTargets]; const char* degrees[kMaxTargets]; };
struct Pad { const char* symbol; uint8_t root, bass; Ribbon rows[kRows]; uint8_t padNotes[8]; uint8_t padCount; };
struct Chart { const char* name; uint8_t count; Pad pads[kMaxPads]; };
constexpr int kChartCount = 6;
extern const Chart kCharts[kChartCount];   // charts.cpp: in flash
}  // namespace swoopcharts
