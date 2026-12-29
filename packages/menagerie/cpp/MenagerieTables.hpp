// SPDX-License-Identifier: CC0-1.0
// Written by build-tables.mjs from packages/menagerie/src/engines; do not edit by hand.
// Every engine's settings (in the page's order), their ranges, curves, words and presets.
#pragma once

namespace menagerie {

enum class Curve { Lin, Exp, Int };
struct ParamInfo { const char* id; const char* label; double min, max, def; Curve curve; const char* group; const char* lo; const char* hi; bool glides; /** For whole-step settings with names: the names joined by |. */ const char* choices; };
/** How a preset plays (play.js: its engine's defaults and its own). mode: 0 poly, 1 mono, 2 legato. */
struct PlayInfo { int voices; int mode; double glide; bool glideAlways; double pressTone, timbreTone, modWheel, breathLevel, breathTone; };
struct PresetInfo { const char* name; const double* values; /** The loudness trim, dB (preset.js levelFor: middle C at -20 dB RMS; 0 for a study, which needs its study). */ double level; PlayInfo play; };
struct EngineInfo { const char* id; const char* name; const char* family; const char* summary; const char* lesson; const ParamInfo* params; int paramCount; const PresetInfo* presets; int presetCount; bool needsSamples; bool needsStudy; /** How its own sounds play when a preset says nothing (play.js PLAY_BY_ENGINE). */ PlayInfo play; };

namespace subtractive {
enum P { shape, width, detune, osc2, sub, noise, cutoff, resonance, envAmount, fdecay, keytrack, drive, attack, decay, sustain, release, velocity, kCount };
inline constexpr ParamInfo kParams[] = {
    { "shape", "Wave", 0.0, 1.0, 0.2, Curve::Lin, "sound", "saw", "pulse", true, nullptr },
    { "width", "Pulse width", 0.05, 0.5, 0.5, Curve::Lin, "sound", "thin", "square", true, nullptr },
    { "detune", "Second oscillator", -24.0, 24.0, 0.1, Curve::Lin, "colour", "below", "above", true, nullptr },
    { "osc2", "Second level", 0.0, 1.0, 0.4, Curve::Lin, "sound", "off", "equal", true, nullptr },
    { "sub", "Sub octave", 0.0, 1.0, 0.2, Curve::Lin, "sound", "off", "heavy", true, nullptr },
    { "noise", "Noise", 0.0, 1.0, 0.02, Curve::Lin, "sound", "clean", "breathy", true, nullptr },
    { "cutoff", "Cutoff", 40.0, 16000.0, 1800.0, Curve::Exp, "filter", "dark", "open", true, nullptr },
    { "resonance", "Resonance", 0.0, 0.95, 0.25, Curve::Lin, "filter", "smooth", "ringing", true, nullptr },
    { "envAmount", "Filter sweep", -4.0, 6.0, 2.0, Curve::Lin, "filter", "closes", "opens", true, nullptr },
    { "fdecay", "Sweep time", 0.01, 4.0, 0.35, Curve::Exp, "filter", "snap", "slow", true, nullptr },
    { "keytrack", "Key follow", 0.0, 1.0, 0.5, Curve::Lin, "filter", "fixed", "follows", true, nullptr },
    { "drive", "Drive", 0.0, 1.0, 0.1, Curve::Lin, "sound", "clean", "saturated", true, nullptr },
    { "attack", "Attack", 0.001, 2.0, 0.005, Curve::Exp, "shape", "sudden", "slow", true, nullptr },
    { "decay", "Decay", 0.02, 8.0, 0.6, Curve::Exp, "shape", "short", "long", true, nullptr },
    { "sustain", "Sustain", 0.0, 1.0, 0.7, Curve::Lin, "shape", "fades away", "holds", true, nullptr },
    { "release", "Release", 0.01, 4.0, 0.25, Curve::Exp, "shape", "stops", "lingers", true, nullptr },
    { "velocity", "Velocity", 0.0, 1.0, 0.6, Curve::Lin, "shape", "even", "touchy", true, nullptr },
};
inline constexpr double kPreset0[] = { 0.0, 0.5, -12.0, 0.5, 0.6, 0.02, 260.0, 0.3, 2.5, 0.18, 0.5, 0.1, 0.002, 0.4, 0.6, 0.08, 0.6 };
inline constexpr double kPreset1[] = { 0.0, 0.5, 0.08, 0.7, 0.2, 0.02, 500.0, 0.1, 2.2, 0.5, 0.5, 0.1, 0.06, 0.6, 0.85, 0.25, 0.6 };
inline constexpr double kPreset2[] = { 1.0, 0.32, 12.0, 0.25, 0.2, 0.02, 2400.0, 0.45, 0.8, 0.3, 0.5, 0.1, 0.01, 0.6, 0.9, 0.2, 0.6 };
inline constexpr PresetInfo kPresets[] = {
    { "Round bass", kPreset0, -4.51, { 12, 2, 0.04, false, 1.0, 1.0, 1.0, 0.6, 0.7 } },
    { "Soft brass", kPreset1, -6.81, { 12, 0, 0.0, false, 1.0, 1.0, 1.0, 1.0, 0.9 } },
    { "Hollow lead", kPreset2, -13.34, { 12, 2, 0.08, false, 1.0, 1.0, 1.0, 1.0, 0.9 } },
};
} // namespace subtractive

namespace fm {
enum P { algorithm, r1, r2, r3, r4, l2, l3, l4, d2, d3, d4, modSustain, feedback, velIndex, attack, decay, sustain, release, velocity, kCount };
inline constexpr ParamInfo kParams[] = {
    { "algorithm", "Algorithm", 0.0, 7.0, 0.0, Curve::Int, "sound", nullptr, nullptr, false, "stack|two into one|branch|three into one|two pairs|one into three|pair and two|organ" },
    { "r1", "Op 1 ratio", 0.5, 4.0, 1.0, Curve::Exp, "ratios", nullptr, nullptr, true, nullptr },
    { "r2", "Op 2 ratio", 0.5, 16.0, 1.0, Curve::Exp, "ratios", nullptr, nullptr, true, nullptr },
    { "r3", "Op 3 ratio", 0.5, 16.0, 2.0, Curve::Exp, "ratios", nullptr, nullptr, true, nullptr },
    { "r4", "Op 4 ratio", 0.5, 16.0, 3.0, Curve::Exp, "ratios", nullptr, nullptr, true, nullptr },
    { "l2", "Op 2 depth", 0.0, 1.0, 0.45, Curve::Lin, "depths", "pure", "biting", true, nullptr },
    { "l3", "Op 3 depth", 0.0, 1.0, 0.2, Curve::Lin, "depths", nullptr, nullptr, true, nullptr },
    { "l4", "Op 4 depth", 0.0, 1.0, 0.1, Curve::Lin, "depths", nullptr, nullptr, true, nullptr },
    { "d2", "Op 2 fall", 0.02, 8.0, 1.0, Curve::Exp, "falls", "quick", "lasting", true, nullptr },
    { "d3", "Op 3 fall", 0.02, 8.0, 0.5, Curve::Exp, "falls", nullptr, nullptr, true, nullptr },
    { "d4", "Op 4 fall", 0.02, 8.0, 0.3, Curve::Exp, "falls", nullptr, nullptr, true, nullptr },
    { "modSustain", "Brightness that stays", 0.0, 1.0, 0.3, Curve::Lin, "falls", "settles", "stays bright", true, nullptr },
    { "feedback", "Op 4 feedback", 0.0, 1.0, 0.0, Curve::Lin, "sound", "sine", "saw-like", true, nullptr },
    { "velIndex", "Velocity to brightness", 0.0, 1.0, 0.6, Curve::Lin, "sound", "even", "harder is brighter", true, nullptr },
    { "attack", "Attack", 0.001, 2.0, 0.005, Curve::Exp, "shape", "sudden", "slow", true, nullptr },
    { "decay", "Decay", 0.02, 8.0, 0.6, Curve::Exp, "shape", "short", "long", true, nullptr },
    { "sustain", "Sustain", 0.0, 1.0, 0.7, Curve::Lin, "shape", "fades away", "holds", true, nullptr },
    { "release", "Release", 0.01, 4.0, 0.25, Curve::Exp, "shape", "stops", "lingers", true, nullptr },
    { "velocity", "Velocity", 0.0, 1.0, 0.6, Curve::Lin, "shape", "even", "touchy", true, nullptr },
};
inline constexpr double kPreset0[] = { 4.0, 1.0, 1.0, 7.0, 14.0, 0.35, 0.2, 0.3, 1.5, 0.5, 0.25, 0.05, 0.0, 0.6, 0.001, 3.0, 0.0, 0.3, 0.6 };
inline constexpr double kPreset1[] = { 0.0, 1.0, 3.5, 1.41, 1.0, 0.55, 0.3, 0.0, 4.0, 2.0, 0.3, 0.0, 0.0, 0.6, 0.001, 6.0, 0.0, 1.5, 0.6 };
inline constexpr double kPreset2[] = { 0.0, 0.5, 1.0, 1.0, 3.0, 0.5, 0.25, 0.1, 0.25, 0.15, 0.3, 0.2, 0.3, 0.6, 0.001, 0.6, 0.5, 0.08, 0.6 };
inline constexpr double kPreset3[] = { 2.0, 1.0, 2.0, 1.0, 3.0, 0.3, 0.25, 0.2, 2.0, 3.0, 2.0, 0.7, 0.0, 0.6, 0.3, 1.0, 0.9, 0.8, 0.6 };
inline constexpr PresetInfo kPresets[] = {
    { "Struck tine", kPreset0, -1.97, { 16, 0, 0.0, false, 1.0, 1.0, 1.0, 0.2, 0.7 } },
    { "Bell", kPreset1, -9.37, { 16, 0, 0.0, false, 1.0, 1.0, 1.0, 0.2, 0.7 } },
    { "FM bass", kPreset2, -6.25, { 12, 2, 0.03, false, 1.0, 1.0, 1.0, 0.6, 0.7 } },
    { "Reedy pad", kPreset3, -9.94, { 12, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
};
} // namespace fm

namespace additive {
enum P { tilt, oddEven, formant, formantGain, formantWidth, stretch, upperFade, partials, shimmer, attack, decay, sustain, release, velocity, kCount };
inline constexpr ParamInfo kParams[] = {
    { "tilt", "Slope", -18.0, 0.0, -6.0, Curve::Lin, "sound", "dark", "bright", true, nullptr },
    { "oddEven", "Odd against even", -1.0, 1.0, 0.0, Curve::Lin, "sound", "even only", "odd only", true, nullptr },
    { "formant", "Resonance at", 150.0, 6000.0, 1200.0, Curve::Exp, "colour", "low", "high", true, nullptr },
    { "formantGain", "Resonance", 0.0, 30.0, 6.0, Curve::Lin, "colour", "none", "strong", true, nullptr },
    { "formantWidth", "Resonance width", 0.15, 3.0, 0.8, Curve::Exp, "colour", "narrow", "wide", true, nullptr },
    { "stretch", "Stretch", 0.0, 1.0, 0.0, Curve::Lin, "colour", "harmonic", "stretched like a piano", true, nullptr },
    { "upperFade", "Upper partials fade", 0.0, 1.0, 0.2, Curve::Lin, "shape", "together", "upper first", true, nullptr },
    { "partials", "Partials", 1.0, 48.0, 32.0, Curve::Lin, "sound", "few", "many", true, nullptr },
    { "shimmer", "Shimmer", 0.0, 1.0, 0.05, Curve::Lin, "sound", "still", "alive", true, nullptr },
    { "attack", "Attack", 0.001, 2.0, 0.005, Curve::Exp, "shape", "sudden", "slow", true, nullptr },
    { "decay", "Decay", 0.02, 8.0, 0.6, Curve::Exp, "shape", "short", "long", true, nullptr },
    { "sustain", "Sustain", 0.0, 1.0, 0.7, Curve::Lin, "shape", "fades away", "holds", true, nullptr },
    { "release", "Release", 0.01, 4.0, 0.25, Curve::Exp, "shape", "stops", "lingers", true, nullptr },
    { "velocity", "Velocity", 0.0, 1.0, 0.6, Curve::Lin, "shape", "even", "touchy", true, nullptr },
};
inline constexpr double kPreset0[] = { -9.0, 0.85, 900.0, 4.0, 0.8, 0.0, 0.4, 32.0, 0.05, 0.02, 1.5, 0.8, 0.25, 0.6 };
inline constexpr double kPreset1[] = { -4.0, 0.0, 1200.0, 6.0, 0.8, 0.8, 0.6, 12.0, 0.05, 0.003, 5.0, 0.0, 1.5, 0.6 };
inline constexpr double kPreset2[] = { -10.0, 0.0, 750.0, 18.0, 0.5, 0.0, 0.2, 32.0, 0.5, 0.25, 0.6, 0.9, 0.6, 0.6 };
inline constexpr PresetInfo kPresets[] = {
    { "Hollow wood", kPreset0, -7.92, { 6, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
    { "Glass bowl", kPreset1, -3.06, { 6, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
    { "Choir ah", kPreset2, -2.45, { 6, 0, 0.0, false, 1.0, 1.0, 1.0, 1.0, 0.7 } },
};
} // namespace additive

namespace wavetable {
enum P { position, sweep, sweepTime, velPos, lfoRate, lfoDepth, unison, cutoff, resonance, attack, decay, sustain, release, velocity, kCount };
inline constexpr ParamInfo kParams[] = {
    { "position", "Wave", 0.0, 15.0, 4.0, Curve::Lin, "sound", "sine", "buzz", true, nullptr },
    { "sweep", "Wave sweep", -15.0, 15.0, 3.0, Curve::Lin, "motion", "sweeps down", "sweeps up", true, nullptr },
    { "sweepTime", "Sweep time", 0.02, 6.0, 0.6, Curve::Exp, "motion", "quick", "slow", true, nullptr },
    { "velPos", "Velocity to wave", -6.0, 6.0, 1.5, Curve::Lin, "motion", nullptr, nullptr, true, nullptr },
    { "lfoRate", "Wobble rate", 0.05, 12.0, 0.8, Curve::Exp, "motion", nullptr, nullptr, true, nullptr },
    { "lfoDepth", "Wobble depth", 0.0, 4.0, 0.0, Curve::Lin, "motion", "still", "wide", true, nullptr },
    { "unison", "Second voice detune", 0.0, 40.0, 6.0, Curve::Lin, "sound", "one voice", "wide chorus", true, nullptr },
    { "cutoff", "Cutoff", 80.0, 18000.0, 9000.0, Curve::Exp, "filter", "dark", "open", true, nullptr },
    { "resonance", "Resonance", 0.0, 0.9, 0.1, Curve::Lin, "filter", nullptr, nullptr, true, nullptr },
    { "attack", "Attack", 0.001, 2.0, 0.005, Curve::Exp, "shape", "sudden", "slow", true, nullptr },
    { "decay", "Decay", 0.02, 8.0, 0.6, Curve::Exp, "shape", "short", "long", true, nullptr },
    { "sustain", "Sustain", 0.0, 1.0, 0.7, Curve::Lin, "shape", "fades away", "holds", true, nullptr },
    { "release", "Release", 0.01, 4.0, 0.25, Curve::Exp, "shape", "stops", "lingers", true, nullptr },
    { "velocity", "Velocity", 0.0, 1.0, 0.6, Curve::Lin, "shape", "even", "touchy", true, nullptr },
};
inline constexpr double kPreset0[] = { 6.0, 2.0, 0.8, 1.0, 0.8, 0.0, 6.0, 9000.0, 0.1, 0.02, 0.6, 0.8, 0.25, 0.6 };
inline constexpr double kPreset1[] = { 10.0, 4.0, 2.5, 1.5, 0.3, 0.4, 9.0, 9000.0, 0.1, 0.15, 0.6, 0.9, 1.2, 0.6 };
inline constexpr PresetInfo kPresets[] = {
    { "Opening vowel", kPreset0, 2.37, { 10, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
    { "Glass sweep", kPreset1, -3.03, { 10, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
};
} // namespace wavetable

namespace wavesequence {
enum P { start, stride, steps, rate, glide, loop, velRate, cutoff, resonance, attack, decay, sustain, release, velocity, kCount };
inline constexpr ParamInfo kParams[] = {
    { "start", "First wave", 0.0, 15.0, 9.0, Curve::Int, "sound", nullptr, nullptr, false, "sine|soft|triangle|flute|organ|hollow|clarinet|vowel ah|vowel ee|saw|square|pulse 25|nasal|reed|glass|buzz" },
    { "stride", "Step between waves", -7.0, 7.0, 3.0, Curve::Int, "sound", nullptr, nullptr, false, nullptr },
    { "steps", "Steps", 2.0, 8.0, 4.0, Curve::Int, "sound", nullptr, nullptr, false, nullptr },
    { "rate", "Steps a second", 0.3, 40.0, 4.0, Curve::Exp, "motion", "slow", "a buzz", true, nullptr },
    { "glide", "Glide between steps", 0.0, 1.0, 0.5, Curve::Lin, "motion", "hard cuts", "smooth", true, nullptr },
    { "loop", "Loop", 0.0, 2.0, 1.0, Curve::Int, "motion", nullptr, nullptr, false, "once|around|back and forth" },
    { "velRate", "Velocity to rate", 0.0, 1.0, 0.3, Curve::Lin, "motion", nullptr, nullptr, true, nullptr },
    { "cutoff", "Cutoff", 80.0, 18000.0, 7000.0, Curve::Exp, "filter", nullptr, nullptr, true, nullptr },
    { "resonance", "Resonance", 0.0, 0.9, 0.15, Curve::Lin, "filter", nullptr, nullptr, true, nullptr },
    { "attack", "Attack", 0.001, 2.0, 0.005, Curve::Exp, "shape", "sudden", "slow", true, nullptr },
    { "decay", "Decay", 0.02, 8.0, 0.6, Curve::Exp, "shape", "short", "long", true, nullptr },
    { "sustain", "Sustain", 0.0, 1.0, 0.7, Curve::Lin, "shape", "fades away", "holds", true, nullptr },
    { "release", "Release", 0.01, 4.0, 0.25, Curve::Exp, "shape", "stops", "lingers", true, nullptr },
    { "velocity", "Velocity", 0.0, 1.0, 0.6, Curve::Lin, "shape", "even", "touchy", true, nullptr },
};
inline constexpr double kPreset0[] = { 4.0, 1.0, 4.0, 0.8, 0.9, 1.0, 0.3, 7000.0, 0.15, 0.05, 0.6, 0.9, 0.5, 0.6 };
inline constexpr double kPreset1[] = { 14.0, -5.0, 6.0, 8.0, 0.1, 1.0, 0.3, 7000.0, 0.15, 0.002, 1.5, 0.4, 0.25, 0.6 };
inline constexpr PresetInfo kPresets[] = {
    { "Shifting organ", kPreset0, -6.19, { 8, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
    { "Glass rhythm", kPreset1, -3.64, { 8, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
};
} // namespace wavesequence

namespace vector {
enum P { a, b, c, d, x, y, pathX, pathY, pathTime, orbitRate, orbit, cutoff, resonance, attack, decay, sustain, release, velocity, kCount };
inline constexpr ParamInfo kParams[] = {
    { "a", "Corner A", 0.0, 15.0, 0.0, Curve::Int, "corners", nullptr, nullptr, false, "sine|soft|triangle|flute|organ|hollow|clarinet|vowel ah|vowel ee|saw|square|pulse 25|nasal|reed|glass|buzz" },
    { "b", "Corner B", 0.0, 15.0, 9.0, Curve::Int, "corners", nullptr, nullptr, false, "sine|soft|triangle|flute|organ|hollow|clarinet|vowel ah|vowel ee|saw|square|pulse 25|nasal|reed|glass|buzz" },
    { "c", "Corner C", 0.0, 15.0, 7.0, Curve::Int, "corners", nullptr, nullptr, false, "sine|soft|triangle|flute|organ|hollow|clarinet|vowel ah|vowel ee|saw|square|pulse 25|nasal|reed|glass|buzz" },
    { "d", "Corner D", 0.0, 15.0, 14.0, Curve::Int, "corners", nullptr, nullptr, false, "sine|soft|triangle|flute|organ|hollow|clarinet|vowel ah|vowel ee|saw|square|pulse 25|nasal|reed|glass|buzz" },
    { "x", "Left to right", 0.0, 1.0, 0.3, Curve::Lin, "place", "A and C", "B and D", true, nullptr },
    { "y", "Top to bottom", 0.0, 1.0, 0.3, Curve::Lin, "place", "A and B", "C and D", true, nullptr },
    { "pathX", "Path across", -1.0, 1.0, 0.4, Curve::Lin, "motion", nullptr, nullptr, true, nullptr },
    { "pathY", "Path down", -1.0, 1.0, 0.2, Curve::Lin, "motion", nullptr, nullptr, true, nullptr },
    { "pathTime", "Path time", 0.05, 8.0, 1.2, Curve::Exp, "motion", nullptr, nullptr, true, nullptr },
    { "orbitRate", "Orbit rate", 0.03, 6.0, 0.3, Curve::Exp, "motion", nullptr, nullptr, true, nullptr },
    { "orbit", "Orbit size", 0.0, 0.5, 0.05, Curve::Lin, "motion", nullptr, nullptr, true, nullptr },
    { "cutoff", "Cutoff", 80.0, 18000.0, 8000.0, Curve::Exp, "filter", nullptr, nullptr, true, nullptr },
    { "resonance", "Resonance", 0.0, 0.9, 0.1, Curve::Lin, "filter", nullptr, nullptr, true, nullptr },
    { "attack", "Attack", 0.001, 2.0, 0.005, Curve::Exp, "shape", "sudden", "slow", true, nullptr },
    { "decay", "Decay", 0.02, 8.0, 0.6, Curve::Exp, "shape", "short", "long", true, nullptr },
    { "sustain", "Sustain", 0.0, 1.0, 0.7, Curve::Lin, "shape", "fades away", "holds", true, nullptr },
    { "release", "Release", 0.01, 4.0, 0.25, Curve::Exp, "shape", "stops", "lingers", true, nullptr },
    { "velocity", "Velocity", 0.0, 1.0, 0.6, Curve::Lin, "shape", "even", "touchy", true, nullptr },
};
inline constexpr double kPreset0[] = { 3.0, 7.0, 12.0, 14.0, 0.1, 0.1, 0.7, 0.6, 3.0, 0.3, 0.1, 8000.0, 0.1, 0.4, 0.6, 0.9, 1.5, 0.6 };
inline constexpr double kPreset1[] = { 6.0, 13.0, 3.0, 15.0, 0.2, 0.5, 0.3, -0.3, 0.4, 5.0, 0.03, 8000.0, 0.1, 0.05, 0.6, 0.85, 0.25, 0.6 };
inline constexpr PresetInfo kPresets[] = {
    { "Journey pad", kPreset0, 1.65, { 8, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
    { "Breathing reed", kPreset1, -1.18, { 8, 2, 0.03, false, 1.0, 1.0, 1.0, 1.0, 0.9 } },
};
} // namespace vector

namespace phasedist {
enum P { wave, dcw, dcwEnv, dcwTime, line2, detune, line2Wave, attack, decay, sustain, release, velocity, kCount };
inline constexpr ParamInfo kParams[] = {
    { "wave", "Wave", 0.0, 4.0, 0.0, Curve::Int, "sound", nullptr, nullptr, false, "saw|square|pulse|resonant saw|resonant triangle" },
    { "dcw", "Bend", 0.0, 1.0, 0.4, Curve::Lin, "sound", "cosine", "fully bent", true, nullptr },
    { "dcwEnv", "Bend on strike", 0.0, 1.0, 0.5, Curve::Lin, "motion", nullptr, nullptr, true, nullptr },
    { "dcwTime", "Bend settle", 0.01, 6.0, 0.5, Curve::Exp, "motion", nullptr, nullptr, true, nullptr },
    { "line2", "Second line", 0.0, 1.0, 0.0, Curve::Lin, "sound", "off", "equal", true, nullptr },
    { "detune", "Second line detune", 0.0, 30.0, 8.0, Curve::Lin, "sound", "unison", "wide", true, nullptr },
    { "line2Wave", "Second line wave", 0.0, 4.0, 1.0, Curve::Int, "sound", nullptr, nullptr, false, "saw|square|pulse|resonant saw|resonant triangle" },
    { "attack", "Attack", 0.001, 2.0, 0.005, Curve::Exp, "shape", "sudden", "slow", true, nullptr },
    { "decay", "Decay", 0.02, 8.0, 0.6, Curve::Exp, "shape", "short", "long", true, nullptr },
    { "sustain", "Sustain", 0.0, 1.0, 0.7, Curve::Lin, "shape", "fades away", "holds", true, nullptr },
    { "release", "Release", 0.01, 4.0, 0.25, Curve::Exp, "shape", "stops", "lingers", true, nullptr },
    { "velocity", "Velocity", 0.0, 1.0, 0.6, Curve::Lin, "shape", "even", "touchy", true, nullptr },
};
inline constexpr double kPreset0[] = { 0.0, 0.2, 0.7, 0.4, 0.6, 9.0, 1.0, 0.04, 0.6, 0.8, 0.25, 0.6 };
inline constexpr double kPreset1[] = { 3.0, 0.1, 0.9, 0.25, 0.0, 8.0, 1.0, 0.001, 0.8, 0.1, 0.15, 0.6 };
inline constexpr PresetInfo kPresets[] = {
    { "CZ-ish brass", kPreset0, -6.06, { 12, 0, 0.0, false, 1.0, 1.0, 1.0, 1.0, 0.9 } },
    { "Resonant pluck", kPreset1, 0.61, { 14, 0, 0.0, false, 1.0, 1.0, 1.0, 0.3, 0.7 } },
};
} // namespace phasedist

namespace wavefold {
enum P { fold, symmetry, foldEnv, foldTime, modRatio, modIndex, triangle, gate, gateRes, attack, decay, sustain, release, velocity, kCount };
inline constexpr ParamInfo kParams[] = {
    { "fold", "Fold", 0.0, 1.0, 0.35, Curve::Lin, "sound", "sine", "folded many times", true, nullptr },
    { "symmetry", "Symmetry", -1.0, 1.0, 0.0, Curve::Lin, "sound", "lopsided low", "lopsided high", true, nullptr },
    { "foldEnv", "Fold on strike", 0.0, 1.0, 0.4, Curve::Lin, "motion", "steady", "bursts open", true, nullptr },
    { "foldTime", "Fold settle", 0.01, 4.0, 0.3, Curve::Exp, "motion", nullptr, nullptr, true, nullptr },
    { "modRatio", "Modulator ratio", 0.25, 8.0, 2.0, Curve::Exp, "source", nullptr, nullptr, true, nullptr },
    { "modIndex", "Modulator depth", 0.0, 1.0, 0.1, Curve::Lin, "source", nullptr, nullptr, true, nullptr },
    { "triangle", "Triangle core", 0.0, 1.0, 0.0, Curve::Lin, "source", "sine", "triangle", true, nullptr },
    { "gate", "Low-pass gate", 0.0, 1.0, 0.7, Curve::Lin, "gate", "loudness only", "loudness and brightness", true, nullptr },
    { "gateRes", "Gate resonance", 0.0, 0.9, 0.2, Curve::Lin, "gate", nullptr, nullptr, true, nullptr },
    { "attack", "Attack", 0.001, 2.0, 0.005, Curve::Exp, "shape", "sudden", "slow", true, nullptr },
    { "decay", "Decay", 0.02, 8.0, 0.6, Curve::Exp, "shape", "short", "long", true, nullptr },
    { "sustain", "Sustain", 0.0, 1.0, 0.7, Curve::Lin, "shape", "fades away", "holds", true, nullptr },
    { "release", "Release", 0.01, 4.0, 0.25, Curve::Exp, "shape", "stops", "lingers", true, nullptr },
    { "velocity", "Velocity", 0.0, 1.0, 0.6, Curve::Lin, "shape", "even", "touchy", true, nullptr },
};
inline constexpr double kPreset0[] = { 0.15, 0.0, 0.8, 0.08, 2.0, 0.1, 0.0, 1.0, 0.4, 0.001, 0.35, 0.0, 0.2, 0.6 };
inline constexpr double kPreset1[] = { 0.45, 0.3, 0.3, 0.3, 1.0, 0.15, 0.0, 0.4, 0.2, 0.01, 0.6, 0.85, 0.25, 0.6 };
inline constexpr PresetInfo kPresets[] = {
    { "Bongo ping", kPreset0, 1.79, { 14, 0, 0.0, false, 1.0, 1.0, 1.0, 0.2, 0.7 } },
    { "Rubber lead", kPreset1, -8.63, { 10, 2, 0.06, false, 1.0, 1.0, 1.0, 1.0, 0.7 } },
};
} // namespace wavefold

namespace formant {
enum P { vowel, vowelEnv, vowelTime, shift, width, buzz, breathy, vibrato, vibRate, attack, decay, sustain, release, velocity, kCount };
inline constexpr ParamInfo kParams[] = {
    { "vowel", "Vowel", 0.0, 4.0, 0.0, Curve::Lin, "sound", "a", "u", true, nullptr },
    { "vowelEnv", "Vowel move on strike", -2.0, 2.0, 0.0, Curve::Lin, "motion", nullptr, nullptr, true, nullptr },
    { "vowelTime", "Vowel move time", 0.02, 3.0, 0.3, Curve::Exp, "motion", nullptr, nullptr, true, nullptr },
    { "shift", "Mouth size", 0.6, 1.8, 1.0, Curve::Exp, "sound", "large", "small", true, nullptr },
    { "width", "Resonance", 0.3, 0.97, 0.8, Curve::Lin, "sound", "broad", "sharp", true, nullptr },
    { "buzz", "Buzz", 0.0, 1.0, 0.6, Curve::Lin, "sound", "soft", "pressed", true, nullptr },
    { "breathy", "Breath", 0.0, 1.0, 0.1, Curve::Lin, "sound", "clear", "whispered", true, nullptr },
    { "vibrato", "Vibrato", 0.0, 1.0, 0.25, Curve::Lin, "expression", nullptr, nullptr, true, nullptr },
    { "vibRate", "Vibrato rate", 3.0, 8.0, 5.5, Curve::Lin, "expression", nullptr, nullptr, true, nullptr },
    { "attack", "Attack", 0.001, 2.0, 0.005, Curve::Exp, "shape", "sudden", "slow", true, nullptr },
    { "decay", "Decay", 0.02, 8.0, 0.6, Curve::Exp, "shape", "short", "long", true, nullptr },
    { "sustain", "Sustain", 0.0, 1.0, 0.7, Curve::Lin, "shape", "fades away", "holds", true, nullptr },
    { "release", "Release", 0.01, 4.0, 0.25, Curve::Exp, "shape", "stops", "lingers", true, nullptr },
    { "velocity", "Velocity", 0.0, 1.0, 0.6, Curve::Lin, "shape", "even", "touchy", true, nullptr },
};
inline constexpr double kPreset0[] = { 4.0, 0.0, 0.3, 1.1, 0.85, 0.3, 0.2, 0.35, 5.5, 0.25, 0.6, 0.9, 0.6, 0.6 };
inline constexpr double kPreset1[] = { 1.0, -1.0, 0.15, 0.8, 0.8, 0.9, 0.1, 0.25, 5.5, 0.005, 0.5, 0.6, 0.1, 0.6 };
inline constexpr PresetInfo kPresets[] = {
    { "Choir oo", kPreset0, -1.92, { 8, 0, 0.0, false, 1.0, 1.0, 1.0, 1.0, 0.7 } },
    { "Talking bass", kPreset1, -8.33, { 8, 2, 0.04, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
};
} // namespace formant

namespace karplus {
enum P { bright, t60, pick, hardness, stretch, body, bodyHz, release, velocity, kCount };
inline constexpr ParamInfo kParams[] = {
    { "bright", "Brightness", 0.0, 1.0, 0.6, Curve::Lin, "sound", "nylon", "steel", true, nullptr },
    { "t60", "Ring", 0.1, 20.0, 3.0, Curve::Exp, "sound", "muted", "rings on", true, nullptr },
    { "pick", "Pick position", 0.02, 0.5, 0.15, Curve::Lin, "sound", "by the bridge", "mid string", true, nullptr },
    { "hardness", "Pluck", 0.0, 1.0, 0.7, Curve::Lin, "sound", "finger", "hard pick", true, nullptr },
    { "stretch", "Stiffness", 0.0, 1.0, 0.1, Curve::Lin, "sound", "slack", "stiff like a piano wire", true, nullptr },
    { "body", "Body", 0.0, 1.0, 0.3, Curve::Lin, "sound", "bare string", "boxy body", true, nullptr },
    { "bodyHz", "Body size", 80.0, 800.0, 200.0, Curve::Exp, "sound", "large", "small", true, nullptr },
    { "release", "Damping on release", 0.01, 2.0, 0.15, Curve::Exp, "shape", "stops", "rings", true, nullptr },
    { "velocity", "Velocity", 0.0, 1.0, 0.7, Curve::Lin, "shape", "even", "touchy", true, nullptr },
};
inline constexpr double kPreset0[] = { 0.35, 2.5, 0.2, 0.4, 0.1, 0.5, 110.0, 0.15, 0.7 };
inline constexpr double kPreset1[] = { 0.75, 5.0, 0.1, 0.85, 0.1, 0.25, 180.0, 0.15, 0.7 };
inline constexpr double kPreset2[] = { 0.6, 3.0, 0.06, 0.9, 0.3, 0.15, 200.0, 0.15, 0.7 };
inline constexpr double kPreset3[] = { 0.2, 0.6, 0.25, 0.3, 0.1, 0.6, 90.0, 0.05, 0.7 };
inline constexpr PresetInfo kPresets[] = {
    { "Nylon", kPreset0, 4.4, { 12, 0, 0.0, false, 1.0, 1.0, 1.0, 0.3, 0.7 } },
    { "Steel", kPreset1, 1.05, { 12, 0, 0.0, false, 1.0, 1.0, 1.0, 0.3, 0.7 } },
    { "Koto-ish", kPreset2, 5.17, { 12, 0, 0.0, false, 1.0, 1.0, 1.0, 0.3, 0.7 } },
    { "Muted bass", kPreset3, 8.86, { 1, 1, 0.0, false, 1.0, 1.0, 1.0, 0.3, 0.7 } },
};
} // namespace karplus

namespace modal {
enum P { material, spread, bright, t60, damping, position, hardness, noise, bow, release, velocity, kCount };
inline constexpr ParamInfo kParams[] = {
    { "material", "Material", 0.0, 7.0, 1.0, Curve::Int, "sound", nullptr, nullptr, false, "string|bar|marimba bar|bell|plate|drum skin|glass bowl|pipe" },
    { "spread", "Mode spread", 0.6, 1.4, 1.0, Curve::Lin, "sound", "squeezed", "spread", true, nullptr },
    { "bright", "Brightness", -12.0, 6.0, -3.0, Curve::Lin, "sound", "dark", "bright", true, nullptr },
    { "t60", "Ring", 0.05, 15.0, 2.0, Curve::Exp, "sound", "dead", "rings on", true, nullptr },
    { "damping", "Upper modes fade", 0.0, 1.0, 0.5, Curve::Lin, "sound", "together", "upper first", true, nullptr },
    { "position", "Strike position", 0.02, 0.5, 0.2, Curve::Lin, "sound", "edge", "centre", true, nullptr },
    { "hardness", "Mallet", 0.0, 1.0, 0.6, Curve::Lin, "sound", "soft felt", "hard", true, nullptr },
    { "noise", "Strike noise", 0.0, 1.0, 0.1, Curve::Lin, "sound", "clean", "scraped", true, nullptr },
    { "bow", "Held rubbing", 0.0, 1.0, 0.0, Curve::Lin, "sound", "struck", "bowed", true, nullptr },
    { "release", "Damping on release", 0.01, 3.0, 0.3, Curve::Exp, "shape", nullptr, nullptr, true, nullptr },
    { "velocity", "Velocity", 0.0, 1.0, 0.7, Curve::Lin, "shape", nullptr, nullptr, true, nullptr },
};
inline constexpr double kPreset0[] = { 2.0, 1.0, -6.0, 1.2, 0.7, 0.22, 0.45, 0.1, 0.0, 0.3, 0.7 };
inline constexpr double kPreset1[] = { 3.0, 1.0, -2.0, 9.0, 0.4, 0.1, 0.9, 0.05, 0.0, 0.3, 0.7 };
inline constexpr double kPreset2[] = { 5.0, 1.0, -8.0, 0.6, 0.6, 0.3, 0.5, 0.4, 0.0, 0.3, 0.7 };
inline constexpr double kPreset3[] = { 6.0, 1.0, -2.0, 6.0, 0.2, 0.2, 0.1, 0.1, 0.6, 0.3, 0.7 };
inline constexpr PresetInfo kPresets[] = {
    { "Marimba", kPreset0, -1.39, { 10, 0, 0.0, false, 1.0, 1.0, 1.0, 0.3, 0.7 } },
    { "Church bell", kPreset1, 3.58, { 8, 0, 0.0, false, 1.0, 1.0, 1.0, 0.1, 0.7 } },
    { "Tom", kPreset2, -7.85, { 10, 0, 0.0, false, 1.0, 1.0, 1.0, 0.3, 0.7 } },
    { "Bowed glass", kPreset3, 6.99, { 6, 0, 0.0, false, 1.0, 1.0, 1.0, 1.0, 1.0 } },
};
} // namespace modal

namespace waveguide {
enum P { mouth, breath, velBreath, noise, stiffness, aperture, loss, vibrato, vibRate, attack, decay, sustain, release, velocity, kCount };
inline constexpr ParamInfo kParams[] = {
    { "mouth", "Mouth", 0.0, 1.0, 0.0, Curve::Int, "sound", nullptr, nullptr, false, "reed (clarinet)|air jet (flute)" },
    { "breath", "Breath", 0.2, 1.0, 0.65, Curve::Lin, "sound", "soft", "forced", true, nullptr },
    { "velBreath", "Velocity to breath", 0.0, 1.0, 0.4, Curve::Lin, "sound", "even", "harder blows harder", true, nullptr },
    { "noise", "Air noise", 0.0, 1.0, 0.15, Curve::Lin, "sound", "pure", "airy", true, nullptr },
    { "stiffness", "Reed or jet stiffness", 0.0, 1.0, 0.5, Curve::Lin, "sound", "loose", "stiff", true, nullptr },
    { "aperture", "Reed opening or jet length", 0.0, 1.0, 0.5, Curve::Lin, "sound", "closed", "open", true, nullptr },
    { "loss", "Bore brightness", 0.0, 1.0, 0.5, Curve::Lin, "sound", "dark wood", "bright metal", true, nullptr },
    { "vibrato", "Vibrato", 0.0, 1.0, 0.1, Curve::Lin, "expression", nullptr, nullptr, true, nullptr },
    { "vibRate", "Vibrato rate", 3.0, 8.0, 5.2, Curve::Lin, "expression", nullptr, nullptr, true, nullptr },
    { "attack", "Attack", 0.001, 2.0, 0.005, Curve::Exp, "shape", "sudden", "slow", true, nullptr },
    { "decay", "Decay", 0.02, 8.0, 0.6, Curve::Exp, "shape", "short", "long", true, nullptr },
    { "sustain", "Sustain", 0.0, 1.0, 0.7, Curve::Lin, "shape", "fades away", "holds", true, nullptr },
    { "release", "Release", 0.01, 4.0, 0.25, Curve::Exp, "shape", "stops", "lingers", true, nullptr },
    { "velocity", "Velocity", 0.0, 1.0, 0.6, Curve::Lin, "shape", "even", "touchy", true, nullptr },
};
inline constexpr double kPreset0[] = { 0.0, 0.6, 0.4, 0.08, 0.5, 0.5, 0.4, 0.1, 5.2, 0.03, 0.6, 0.95, 0.06, 0.6 };
inline constexpr double kPreset1[] = { 1.0, 0.75, 0.4, 0.35, 0.3, 0.45, 0.55, 0.3, 5.2, 0.06, 0.6, 0.95, 0.08, 0.6 };
inline constexpr PresetInfo kPresets[] = {
    { "Clarinet", kPreset0, 9.84, { 4, 2, 0.02, false, 1.0, 1.0, 1.0, 1.0, 1.0 } },
    { "Flute", kPreset1, -8.12, { 4, 2, 0.025, false, 1.0, 1.0, 1.0, 1.0, 1.0 } },
};
} // namespace waveguide

namespace pcm {
enum P { start, tune, loop, loopAt, loopLen, cutoff, velCutoff, resonance, attack, decay, sustain, release, velocity, kCount };
inline constexpr ParamInfo kParams[] = {
    { "start", "Start later", 0.0, 0.5, 0.0, Curve::Lin, "sound", "from the attack", "skip the attack", true, nullptr },
    { "tune", "Tune", -100.0, 100.0, 0.0, Curve::Lin, "sound", "flat", "sharp", true, nullptr },
    { "loop", "Loop", 0.0, 1.0, 0.0, Curve::Int, "sound", nullptr, nullptr, false, "play through|loop the middle" },
    { "loopAt", "Loop start", 0.05, 0.95, 0.4, Curve::Lin, "loop", nullptr, nullptr, true, nullptr },
    { "loopLen", "Loop length", 0.01, 0.5, 0.15, Curve::Exp, "loop", nullptr, nullptr, true, nullptr },
    { "cutoff", "Cutoff", 80.0, 20000.0, 20000.0, Curve::Exp, "filter", "dark", "as recorded", true, nullptr },
    { "velCutoff", "Velocity to brightness", 0.0, 1.0, 0.3, Curve::Lin, "filter", nullptr, nullptr, true, nullptr },
    { "resonance", "Resonance", 0.0, 0.9, 0.0, Curve::Lin, "filter", nullptr, nullptr, true, nullptr },
    { "attack", "Attack", 0.001, 2.0, 0.005, Curve::Exp, "shape", "sudden", "slow", true, nullptr },
    { "decay", "Decay", 0.02, 8.0, 0.6, Curve::Exp, "shape", "short", "long", true, nullptr },
    { "sustain", "Sustain", 0.0, 1.0, 0.7, Curve::Lin, "shape", "fades away", "holds", true, nullptr },
    { "release", "Release", 0.01, 4.0, 0.25, Curve::Exp, "shape", "stops", "lingers", true, nullptr },
    { "velocity", "Velocity", 0.0, 1.0, 0.6, Curve::Lin, "shape", "even", "touchy", true, nullptr },
};
inline constexpr double kPreset0[] = { 0.0, 0.0, 0.0, 0.4, 0.15, 20000.0, 0.3, 0.0, 0.005, 0.6, 0.7, 0.25, 0.6 };
inline constexpr double kPreset1[] = { 0.1, 0.0, 1.0, 0.3, 0.2, 3000.0, 0.3, 0.0, 0.2, 0.6, 0.9, 0.8, 0.6 };
inline constexpr PresetInfo kPresets[] = {
    { "As recorded", kPreset0, -0.8, { 12, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
    { "Looped and soft", kPreset1, 6.6, { 12, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
};
} // namespace pcm

namespace granular {
enum P { position, scan, spread, size, density, pitchJitter, window, cutoff, attack, decay, sustain, release, velocity, kCount };
inline constexpr ParamInfo kParams[] = {
    { "position", "Where in the sound", 0.0, 1.0, 0.3, Curve::Lin, "sound", "the attack", "the end", true, nullptr },
    { "scan", "Travel", -1.0, 1.0, 0.05, Curve::Lin, "motion", "backward", "forward", true, nullptr },
    { "spread", "Scatter", 0.0, 0.5, 0.05, Curve::Lin, "motion", "one place", "everywhere", true, nullptr },
    { "size", "Grain size", 0.005, 0.4, 0.08, Curve::Exp, "sound", "clicks", "smears", true, nullptr },
    { "density", "Grains a second", 2.0, 200.0, 40.0, Curve::Exp, "sound", "sparse", "dense", true, nullptr },
    { "pitchJitter", "Pitch scatter", 0.0, 100.0, 5.0, Curve::Lin, "sound", "in tune", "a cloud", true, nullptr },
    { "window", "Grain edge", 0.0, 1.0, 0.2, Curve::Lin, "sound", "soft", "hard", true, nullptr },
    { "cutoff", "Cutoff", 80.0, 20000.0, 12000.0, Curve::Exp, "filter", nullptr, nullptr, true, nullptr },
    { "attack", "Attack", 0.001, 2.0, 0.005, Curve::Exp, "shape", "sudden", "slow", true, nullptr },
    { "decay", "Decay", 0.02, 8.0, 0.6, Curve::Exp, "shape", "short", "long", true, nullptr },
    { "sustain", "Sustain", 0.0, 1.0, 0.7, Curve::Lin, "shape", "fades away", "holds", true, nullptr },
    { "release", "Release", 0.01, 4.0, 0.25, Curve::Exp, "shape", "stops", "lingers", true, nullptr },
    { "velocity", "Velocity", 0.0, 1.0, 0.6, Curve::Lin, "shape", "even", "touchy", true, nullptr },
};
inline constexpr double kPreset0[] = { 0.25, 0.0, 0.01, 0.12, 60.0, 5.0, 0.2, 12000.0, 0.3, 0.6, 0.9, 1.0, 0.6 };
inline constexpr double kPreset1[] = { 0.5, 0.3, 0.3, 0.04, 120.0, 40.0, 0.2, 12000.0, 0.5, 0.6, 0.9, 2.0, 0.6 };
inline constexpr PresetInfo kPresets[] = {
    { "Frozen moment", kPreset0, -1.61, { 6, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
    { "Cloud", kPreset1, 8.1, { 6, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
};
} // namespace granular

namespace clair {
enum P { body, bell, ratio, stretch, strike, decay, ring, release, shimmer, space, tremolo, sustain, slide, press, breath, velocity, trim, kCount };
inline constexpr ParamInfo kParams[] = {
    { "body", "Body", 0.0, 1.0, 0.49, Curve::Lin, "sound", "thin", "full", true, nullptr },
    { "bell", "Bell", 0.0, 1.0, 0.61, Curve::Lin, "sound", "mellow", "glassy", true, nullptr },
    { "ratio", "Tine ratio", 1.0, 18.0, 14.0, Curve::Lin, "sound", "low tine", "high tine", true, nullptr },
    { "stretch", "Stretch", 0.0, 1.0, 0.18, Curve::Lin, "sound", "true", "stretched", true, nullptr },
    { "strike", "Strike", 0.0, 1.0, 0.52, Curve::Lin, "sound", "soft", "hammered", true, nullptr },
    { "decay", "Decay", 0.25, 9.0, 3.1, Curve::Exp, "sound", "short", "long", true, nullptr },
    { "ring", "Tine ring", 0.06, 3.0, 0.55, Curve::Exp, "sound", "short", "long", true, nullptr },
    { "release", "Release", 0.04, 2.0, 0.34, Curve::Exp, "sound", "stops", "lingers", true, nullptr },
    { "shimmer", "Shimmer", 0.0, 1.0, 0.32, Curve::Lin, "sound", "dry", "chorused", true, nullptr },
    { "space", "Space", 0.0, 1.0, 0.19, Curve::Lin, "sound", "close", "roomy", true, nullptr },
    { "tremolo", "Tremolo", 0.0, 1.0, 0.08, Curve::Lin, "sound", "still", "rocking", true, nullptr },
    { "sustain", "Sustain", 0.0, 1.0, 0.06, Curve::Lin, "sound", "decays", "holds", true, nullptr },
    { "slide", "Slide response", 0.0, 1.0, 0.8, Curve::Lin, "response", nullptr, nullptr, true, nullptr },
    { "press", "Press response", 0.0, 1.0, 0.7, Curve::Lin, "response", nullptr, nullptr, true, nullptr },
    { "breath", "Breath response", 0.0, 1.0, 0.5, Curve::Lin, "response", nullptr, nullptr, true, nullptr },
    { "velocity", "Velocity", 0.0, 1.0, 0.75, Curve::Lin, "response", "even", "touchy", true, nullptr },
    { "trim", "Level", 0.2, 1.5, 1.0, Curve::Lin, "sound", "quiet", "loud", true, nullptr },
};
inline constexpr double kPreset0[] = { 0.49, 0.61, 14.0, 0.18, 0.52, 3.1, 0.55, 0.34, 0.32, 0.19, 0.08, 0.06, 0.8, 0.7, 0.5, 0.75, 1.0 };
inline constexpr double kPreset1[] = { 0.68, 0.23, 7.0, 0.08, 0.27, 2.5, 0.26, 0.34, 0.16, 0.13, 0.49, 0.04, 0.8, 0.7, 0.5, 0.75, 1.02 };
inline constexpr double kPreset2[] = { 0.16, 0.84, 10.0, 0.52, 0.57, 3.9, 1.56, 0.69, 0.52, 0.32, 0.08, 0.02, 0.8, 0.7, 0.5, 0.75, 0.95 };
inline constexpr double kPreset3[] = { 0.93, 0.5, 5.0, 0.04, 0.92, 1.08, 0.19, 0.14, 0.06, 0.04, 0.08, 0.0, 0.8, 0.7, 0.5, 0.62, 1.32 };
inline constexpr double kPreset4[] = { 0.24, 0.39, 4.0, 0.25, 0.14, 3.7, 1.15, 0.62, 0.6, 0.34, 0.08, 0.39, 0.8, 0.94, 0.94, 0.75, 0.86 };
inline constexpr double kPreset5[] = { 0.39, 0.82, 6.0, 0.91, 0.68, 2.25, 1.25, 0.52, 0.35, 0.24, 0.28, 0.12, 0.8, 0.7, 0.5, 0.75, 0.99 };
inline constexpr PresetInfo kPresets[] = {
    { "Clearwater", kPreset0, -3.06, { 10, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
    { "Velvet Current", kPreset1, -3.43, { 10, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
    { "Ice Lantern", kPreset2, -1.6, { 10, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
    { "Pocket Wire", kPreset3, -4.09, { 10, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
    { "Air Choir", kPreset4, -1.35, { 10, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
    { "Orbit Glass", kPreset5, -2.19, { 10, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
};
} // namespace clair

namespace study {
enum P { brightness, breath, attack, release, vibrato, stretch, kCount };
inline constexpr ParamInfo kParams[] = {
    { "brightness", "Brightness", -1.0, 1.0, 0.0, Curve::Lin, "sound", "darker", "brighter", true, nullptr },
    { "breath", "Breath", -1.0, 1.0, 0.0, Curve::Lin, "sound", "less noise", "more noise", true, nullptr },
    { "attack", "Attack", -1.0, 1.0, 0.0, Curve::Lin, "sound", "shorter", "longer", true, nullptr },
    { "release", "Release", -1.0, 1.0, 0.0, Curve::Lin, "sound", "shorter", "longer", true, nullptr },
    { "vibrato", "Vibrato", -1.0, 1.0, 0.0, Curve::Lin, "sound", "none", "twice as deep", true, nullptr },
    { "stretch", "Stretch", -1.0, 1.0, 0.0, Curve::Lin, "sound", "as heard", "bell-like", true, nullptr },
};
inline constexpr double kPreset0[] = { 0.0, 0.0, 0.0, 0.0, 0.0, 0.0 };
inline constexpr PresetInfo kPresets[] = {
    { "As learned", kPreset0, 0.0, { 8, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
};
} // namespace study

namespace windcore {
enum P { mouth, mouthDepth, bite, response, weight, air, reed, chamber, baffle, cone, holes, bell, body, bodySize, fingers, tongue, chiff, chiffColor, bloom, scoop, keyNoise, wobble, shimmer, drift, vibrato, vibRate, slur, keysAttack, keysSustain, breathTo, breathAmount, kCount };
inline constexpr ParamInfo kParams[] = {
    { "mouth", "Mouth shape", 0.0, 1.0, 0.5, Curve::Lin, "player", "oo", "ee", true, nullptr },
    { "mouthDepth", "Mouth strength", 0.0, 1.0, 0.30000001192092896, Curve::Lin, "player", "open throat", "strong vowel", true, nullptr },
    { "bite", "Embouchure", 0.0, 1.0, 0.4000000059604645, Curve::Lin, "player", "tight", "loose", true, nullptr },
    { "response", "Response", 0.0, 1.0, 0.5714285969734192, Curve::Lin, "player", "even", "growing", true, nullptr },
    { "weight", "Air weight", 0.0, 1.0, 0.25, Curve::Lin, "player", "quick", "heavy", true, nullptr },
    { "air", "Air", 0.0, 1.0, 0.20000000298023224, Curve::Lin, "player", "clean", "breathy", true, nullptr },
    { "reed", "Reed", 0.0, 1.0, 0.47319746017456055, Curve::Lin, "mouthpiece", "soft", "hard", true, nullptr },
    { "chamber", "Chamber", 0.0, 1.0, 0.625, Curve::Lin, "mouthpiece", "large", "small", true, nullptr },
    { "baffle", "Baffle", 0.0, 1.0, 0.5859277248382568, Curve::Lin, "mouthpiece", "low", "high", true, nullptr },
    { "cone", "Cone", 0.0, 1.0, 0.5, Curve::Lin, "horn", "slender", "stubby", true, nullptr },
    { "holes", "Tone holes", 0.0, 1.0, 0.4314554035663605, Curve::Lin, "horn", "covered", "open", true, nullptr },
    { "bell", "Bell", 0.0, 1.0, 0.5714285969734192, Curve::Lin, "horn", "dark", "bright", true, nullptr },
    { "body", "Body", 0.0, 1.0, 0.5, Curve::Lin, "horn", "plain", "full", true, nullptr },
    { "bodySize", "Body size", 0.0, 1.0, 0.46799135208129883, Curve::Lin, "horn", "large", "small", true, nullptr },
    { "fingers", "Fingers", 0.0, 1.0, 0.5228787660598755, Curve::Lin, "hands", "snappy", "lazy", true, nullptr },
    { "tongue", "Tongue", 0.0, 1.0, 0.3979400098323822, Curve::Lin, "hands", "hard", "soft", true, nullptr },
    { "chiff", "Chiff", 0.0, 1.0, 0.10000000149011612, Curve::Lin, "hands", "clean", "breathy", true, nullptr },
    { "chiffColor", "Chiff colour", 0.0, 1.0, 0.0, Curve::Lin, "hands", "reed", "air", true, nullptr },
    { "bloom", "Bloom", 0.0, 1.0, 0.44999998807907104, Curve::Lin, "hands", "instant", "slow", true, nullptr },
    { "scoop", "Scoop", 0.0, 1.0, 0.3888888955116272, Curve::Lin, "hands", "from below", "from above", true, nullptr },
    { "keyNoise", "Key noise", 0.0, 1.0, 0.20000000298023224, Curve::Lin, "hands", "silent", "noisy", true, nullptr },
    { "wobble", "Wobble", 0.0, 1.0, 0.1666666716337204, Curve::Lin, "life", "steady", "restless", true, nullptr },
    { "shimmer", "Shimmer", 0.0, 1.0, 0.1599999964237213, Curve::Lin, "life", "fixed", "shifting", true, nullptr },
    { "drift", "Pitch drift", 0.0, 1.0, 0.20000000298023224, Curve::Lin, "life", "locked", "loose", true, nullptr },
    { "vibrato", "Vibrato", 0.0, 1.0, 0.0, Curve::Lin, "life", "none", "wide", true, nullptr },
    { "vibRate", "Vibrato rate", 0.0, 1.0, 0.42500001192092896, Curve::Lin, "life", "slow", "fast", true, nullptr },
    { "slur", "Slur", 0.0, 1.0, 0.3571428656578064, Curve::Lin, "life", "seamless", "articulated", true, nullptr },
    { "keysAttack", "Breath attack from the keys", 1.0, 500.0, 35.0, Curve::Exp, "breath", "quick", "slow", true, nullptr },
    { "keysSustain", "Breath held from the keys", 0.2, 1.0, 0.8, Curve::Lin, "breath", "fades back", "holds", true, nullptr },
    { "breathTo", "Breath also moves", 0.0, 5.0, 0.0, Curve::Int, "breath", nullptr, nullptr, false, "nothing|the mouth shape|the mouth strength|the bell|the air|the embouchure" },
    { "breathAmount", "How far breath moves it", 0.0, 1.0, 0.6, Curve::Lin, "breath", "a little", "all the way", true, nullptr },
};
inline constexpr double kPreset0[] = { 0.5, 0.30000001192092896, 0.4000000059604645, 0.5714285969734192, 0.25, 0.20000000298023224, 0.47319746017456055, 0.625, 0.5859277248382568, 0.5, 0.4314554035663605, 0.5714285969734192, 0.5, 0.46799135208129883, 0.5228787660598755, 0.3979400098323822, 0.10000000149011612, 0.0, 0.44999998807907104, 0.3888888955116272, 0.20000000298023224, 0.1666666716337204, 0.1599999964237213, 0.20000000298023224, 0.0, 0.42500001192092896, 0.3571428656578064, 35.0, 0.8, 0.0, 0.6 };
inline constexpr double kPreset1[] = { 0.5748, 0.8595, 0.2869, 0.5714285969734192, 0.25, 0.2576, 0.7714, 0.4481, 0.2888, 0.5667, 0.7062, 0.7366, 0.7906, 0.7054, 0.8354, 0.8436, 0.10000000149011612, 0.0, 0.44999998807907104, 0.3888888955116272, 0.20000000298023224, 0.1103, 0.244, 0.4203, 0.1679, 0.0, 0.0438, 35.0, 0.8, 0.0, 0.6 };
inline constexpr double kPreset2[] = { 0.1809, 0.9629, 0.8821, 0.5714285969734192, 0.25, 0.1273, 0.39, 0.1857, 0.2997, 0.8524, 0.0904, 0.5305, 0.4123, 0.7054, 0.8354, 0.8436, 0.1057, 0.0, 0.44999998807907104, 0.3888888955116272, 0.2105, 0.235, 0.1806, 0.1553, 0.1285, 0.0, 0.0438, 35.0, 0.8, 0.0, 0.6 };
inline constexpr double kPreset3[] = { 0.05, 0.9, 0.4000000059604645, 0.5714285969734192, 0.25, 0.1, 0.47319746017456055, 0.625, 0.5859277248382568, 0.5, 0.4314554035663605, 0.5714285969734192, 0.5, 0.46799135208129883, 0.5228787660598755, 0.3979400098323822, 0.10000000149011612, 0.0, 0.44999998807907104, 0.3888888955116272, 0.20000000298023224, 0.1666666716337204, 0.1599999964237213, 0.20000000298023224, 0.0, 0.42500001192092896, 0.3571428656578064, 35.0, 0.8, 1.0, 0.9 };
inline constexpr double kPreset4[] = { 0.5, 0.30000001192092896, 0.4000000059604645, 1.0, 0.25, 0.1, 0.47319746017456055, 0.625, 0.5859277248382568, 0.5, 0.4314554035663605, 0.5714285969734192, 0.5, 0.46799135208129883, 0.5228787660598755, 0.3979400098323822, 0.10000000149011612, 0.0, 0.9, 0.3888888955116272, 0.20000000298023224, 0.1666666716337204, 0.1599999964237213, 0.20000000298023224, 0.0, 0.42500001192092896, 0.3571428656578064, 35.0, 0.8, 3.0, 0.6 };
inline constexpr PresetInfo kPresets[] = {
    { "Reed", kPreset0, 4.69, { 4, 2, 0.0, false, 1.0, 1.0, 1.0, 0.0, 1.0 } },
    { "Attack", kPreset1, 3.94, { 4, 2, 0.0, false, 1.0, 1.0, 1.0, 0.0, 1.0 } },
    { "Chiffy", kPreset2, 3.08, { 4, 2, 0.0, false, 1.0, 1.0, 1.0, 0.0, 1.0 } },
    { "Talking Horn", kPreset3, 2.86, { 4, 2, 0.0, false, 1.0, 1.0, 1.0, 0.0, 1.0 } },
    { "Sine to Brass", kPreset4, 6.18, { 4, 2, 0.0, false, 1.0, 1.0, 1.0, 0.0, 1.0 } },
};
} // namespace windcore

/** In the page's order. */
inline constexpr EngineInfo kEngines[] = {
    { "subtractive", "Subtractive", "subtractive", "Bright oscillators carved by a resonant filter with its own sweep.", "Start bright and take away: the filter decides what the ear calls the sound's colour, and its sweep decides how the note moves.", subtractive::kParams, subtractive::kCount, subtractive::kPresets, 3, false, false, { 12, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
    { "fm", "FM", "frequency modulation", "Four sine operators wobbling each other's phase; ratios choose the colour, falls choose how it settles.", "Whole-number ratios stay harmonic; odd ratios give bells and metal. The deeper a modulator, the more harmonics; let it fall to make a strike.", fm::kParams, fm::kCount, fm::kPresets, 4, false, false, { 12, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
    { "additive", "Additive", "additive", "Partials drawn by slope, odd against even, one resonance and stretch, with upper partials fading first if you like.", "Every pitched sound is a stack of partials. Their slope is brightness; odd-only is hollow (a clarinet); a resonance is a vowel; stretch is a piano's or a bell's.", additive::kParams, additive::kCount, additive::kPresets, 3, false, false, { 6, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
    { "wavetable", "Wavetable", "wavetable", "A row of sixteen single-cycle waves; the reading place sweeps across them with an envelope, velocity, a wobble or your breath.", "A wavetable is a timbre you can travel. Sweeping it is like a filter that can also change the wave's character, not only its brightness.", wavetable::kParams, wavetable::kCount, wavetable::kPresets, 2, false, false, { 10, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
    { "wavesequence", "Wavesequence", "wavesequence", "Steps through a list of waves as the note holds, gliding or cutting between them.", "Change over time is what makes a held note interesting. A sequence of waves is rhythm inside the timbre.", wavesequence::kParams, wavesequence::kCount, wavesequence::kPresets, 2, false, false, { 8, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
    { "vector", "Vector", "vector", "Four waves at the corners of a square, blended by a point that follows a path, orbits, or your hand.", "Blending sources is the oldest way to make a new one. A path through the blend gives a note a journey; an orbit keeps it alive.", vector::kParams, vector::kCount, vector::kPresets, 2, false, false, { 8, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
    { "phasedist", "Phase distortion", "phase distortion", "A cosine bent toward a saw, square or pulse by reading it unevenly; the resonant waves fake a filter peak.", "Bending how fast you read a wave is another way to add harmonics. Moving the bend over time sounds like a filter sweep, with a glassier edge.", phasedist::kParams, phasedist::kCount, phasedist::kPresets, 2, false, false, { 12, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
    { "wavefold", "Wavefolding", "waveshaping", "A sine folded back on itself to grow harmonics, then a low-pass gate that closes brightness with loudness.", "Folding adds harmonics in a different order than a saw has them, so the sound brightens with a vocal, rubbery sweep. A low-pass gate makes it fade the way struck things do: darker as it gets quieter.", wavefold::kParams, wavefold::kCount, wavefold::kPresets, 2, false, false, { 10, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
    { "formant", "Formant", "source and filter", "A buzz through three resonances that glide between vowels, with breath that keeps the vowel.", "Vowels are where the resonances sit, not which note is sung. Move the resonances and the same buzz says a different word.", formant::kParams, formant::kCount, formant::kPresets, 2, false, false, { 8, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
    { "karplus", "Karplus-Strong", "physical model", "A plucked string: noise round a loop one period long, duller each time round.", "Where you pluck shapes the colour (by the bridge is thin and bright); how much each trip loses shapes the ring; stiffness stretches the partials like piano wire.", karplus::kParams, karplus::kCount, karplus::kPresets, 4, false, false, { 12, 0, 0.0, false, 1.0, 1.0, 1.0, 0.3, 0.7 } },
    { "modal", "Modal", "physical model", "An object heard as its resonances: choose the material, where it is struck, with what, and whether it is rubbed as it holds.", "A material is a pattern of modes. Striking at the centre silences the even ones; a soft mallet wakes only the low ones; rubbing keeps them all singing.", modal::kParams, modal::kCount, modal::kPresets, 4, false, false, { 10, 0, 0.0, false, 1.0, 1.0, 1.0, 0.3, 0.7 } },
    { "waveguide", "Waveguide wind", "physical model", "A tube kept singing by a reed or an air jet; breath, stiffness and the bore's brightness shape it as a player would.", "A reed on a cylinder speaks in odd harmonics (a clarinet); a jet across an open tube speaks in all of them (a flute). Blowing harder brightens both, and too hard makes them squeak.", waveguide::kParams, waveguide::kCount, waveguide::kPresets, 2, false, false, { 4, 0, 0.0, false, 1.0, 1.0, 1.0, 1.0, 1.0 } },
    { "pcm", "PCM", "sample playback", "A recording played back at the note's pitch, looped or not, through a filter and an envelope.", "A sample holds a real instrument's attack better than any model. Looping the middle and shaping the end makes a short recording hold as long as you like.", pcm::kParams, pcm::kCount, pcm::kPresets, 2, true, false, { 12, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
    { "granular", "Granular", "granular", "Tiny overlapping grains from anywhere in a recording: freeze a moment, smear it, or scatter it into a cloud.", "Grains separate a sound's time from its pitch. Hold the place still and a moment of a recording becomes a held note; scatter it and it becomes a texture.", granular::kParams, granular::kCount, granular::kPresets, 2, true, false, { 6, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
    { "clair", "Clair", "frequency modulation", "The suite's electric piano: a body pair, a tine pair and a struck partial, with a small room.", "An electric piano is two things at once: a warm body and a bright tine that fades faster. Balance them and you choose between a Rhodes-like bark and a glassy bell.", clair::kParams, clair::kCount, clair::kPresets, 6, false, false, { 10, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
    { "study", "Fieldwork study", "additive (learned)", "A sound Fieldwork learned from a recording: its harmonics, noise, envelope and articulations, with six controls.", "A study is a recording turned into a description you can play and change. It is the bridge between what was heard and every other engine here.", study::kParams, study::kCount, study::kPresets, 1, false, true, { 8, 0, 0.0, false, 1.0, 1.0, 1.0, 0.8, 0.7 } },
    { "windcore", "WindCore", "physical model", "Vane's wind instrument: a reed on a conical bore, with a mouthpiece, tone holes, a mouth that shapes vowels and a body, played with breath.", "A blown instrument has no envelope of its own: the player's breath is its loudness and its colour, and a slur is a key moving while the air keeps flowing. A breath controller plays it best; from the keys, velocity sets the breath.", windcore::kParams, windcore::kCount, windcore::kPresets, 5, false, false, { 4, 2, 0.0, false, 1.0, 1.0, 1.0, 0.0, 1.0 } },
};
inline constexpr int kEngineCount = 17;

} // namespace menagerie
