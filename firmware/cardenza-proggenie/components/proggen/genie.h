// SPDX-License-Identifier: CC0-1.0
// The firmware's window on ProgGenie (packages/proggen/cpp/ProgGenie.hpp): settings in, a progression out (chords,
// voicings, the bars they sound in), next-chord suggestions for a slot. Plain data, so main.cpp never compiles the
// generator itself (it is built here, in double, from flash; main.cpp is built for the synth).
#pragma once

#include <cstdint>

namespace genie {

constexpr int kMaxSlots = 64;     // 16 bars of quarter notes
constexpr int kMaxStrikes = 80;   // slots and held bars
constexpr int kMaxNotes = 8;
constexpr int kSuggestions = 6;

enum Method : uint8_t { kMarkov, kMarkovCadence, kCircle, kMethodCount };
enum Variety : uint8_t { kFaithful, kFresh, kBold, kVarietyCount };
enum Rhythm : uint8_t { kQuarter, kHalf, kWhole, kDouble, kVaried, kRhythmCount };
enum Lead : uint8_t { kStrict, kLoose, kNone, kLeadCount };
enum Shape : uint8_t { kClose, kOpen, kDrop2, kDrop3, kSpread, kRootless, kShell, kShapeCount };

constexpr int kTemperatureCount = 5;   // 0.5 0.75 1 1.3 2
constexpr int kSmartCount = 3;         // off, on (0.6), deep (1)
constexpr int kBarsCount = 4;          // 4 8 12 16

struct Settings
{
    uint8_t minor = 0;
    uint8_t tonic = 0;           // pitch class (C = 0)
    uint8_t method = kMarkov;
    uint8_t variety = kFresh;    // Progression Studio's defaults
    uint8_t temperature = 2;     // 1
    uint8_t smart = 0;
    uint8_t rhythm = kHalf;
    uint8_t bars = 1;            // 8
    uint8_t lead = kStrict;
    uint8_t shape = kClose;
    uint32_t seed = 1;
};

/** Text with ♭ and ♯ as the font's '\x01' and '\x02'. */
struct Slot
{
    int16_t label = -1;
    char symbol[20] = {};        // "D\x01m7" (D♭m7) in the key
    char roman[16] = {};         // "\x01IIm7" (♭IIm7)
    uint8_t count = 0;           // voicing notes, low to high
    uint8_t notes[kMaxNotes] = {};
    uint8_t bass = 0;            // 36 + the root
};

struct Strike
{
    uint8_t slot;
    uint8_t bar;
    uint8_t beats;
    bool held;                   // a held bar (the chord sounded again)
};

struct Progression
{
    int count = 0;
    Slot slots[kMaxSlots];
    int strikes = 0;
    Strike strike[kMaxStrikes];
    int bars = 0;
    int beats = 0;               // the loop's length
};

struct Suggestion
{
    int16_t label;
    char symbol[20];
    char roman[16];
    int weight;                  // how often it follows in the corpus
    int movement;                // semitones of voice movement from the chord before
};

int BarsOf(const Settings& s);
double TemperatureOf(const Settings& s);
const char* MethodName(int m);
const char* VarietyName(int v);
const char* RhythmName(int r);
const char* LeadName(int l);
const char* ShapeName(int s);
const char* SmartName(int s);
const char* TonicName(const Settings& s);   // the corpus's spelling for the key ('\x01' '\x02')

/** Build the tables' lookups (once, at start: they compute in floating point). */
void Begin();

/** A new progression from the settings (the walk, the bar plan, the realization and voicing). */
void Generate(const Settings& s, Progression& p);

/** Spell and voice the progression's labels again (after a change of key, voicing or voice leading). */
void Revoice(const Settings& s, Progression& p);

/** What may follow the chord before `slot` (the last one, for the first slot), as the corpus has it. */
int Suggest(const Settings& s, const Progression& p, int slot, Suggestion out[kSuggestions]);

/** Put a label into a slot, then revoice. */
void Replace(const Settings& s, Progression& p, int slot, int label);

}  // namespace genie
