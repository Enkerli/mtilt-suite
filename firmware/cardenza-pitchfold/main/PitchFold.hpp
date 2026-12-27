// SPDX-License-Identifier: CC0-1.0
// PitchFold on the Cardenza, apart from the hardware: the settings (a pitch-class set and its root, the snap, the
// voice mode, the octave the keys play in), what happens to a note (the plugin's processBlock, note by note: snap,
// fold onto the set, voice, and remember what each input note became so its note-off lets go of the same notes),
// the scale bank's browsing, and the names the screen writes. Pure C++: tests/host_test.cpp runs it on a computer.
#pragma once

#include <algorithm>
#include <array>
#include <cstdint>
#include <cstdio>
#include <cstring>

#include "PCSEngine.h"
#include "ScaleData.h"
#include "VoiceProcessor.h"

namespace pitchfold {

// ---- Settings ----------------------------------------------------------------------------------------------------

/** The plugin's "Snap Direction": Auto follows the melody (up when it rises, down when it falls). */
enum Snap : uint8_t { kAuto, kNearest, kUp, kDown, kSnapCount };
inline const char* SnapName(int s)
{
    static const char* const kNames[kSnapCount] = {"AUTO", "NEAREST", "UP", "DOWN"};
    return kNames[std::clamp(s, 0, kSnapCount - 1)];
}

/** The plugin's voice modes that make sense with one output (Mono Merge and Voice Split are about channels). */
enum Voice : uint8_t { kThrough, kSpread, kChordize, kVoiceCount };
inline const char* VoiceName(int v)
{
    static const char* const kNames[kVoiceCount] = {"THROUGH", "SPREAD", "CHORDIZE"};
    return kNames[std::clamp(v, 0, kVoiceCount - 1)];
}
inline pf::VoiceMode VoiceModeOf(int v)
{
    return v == kSpread ? pf::VoiceMode::PolySpread : v == kChordize ? pf::VoiceMode::Chordize : pf::VoiceMode::Through;
}

struct Settings
{
    uint16_t mask = 0x0AB5;    // the set, root-relative, leftmost-LSB (bit 0: the root): the plugin's default, Ionian
    int8_t root = 0;           // C
    uint8_t snap = kAuto;
    uint8_t voice = kThrough;
    int8_t octave = 4;         // the keys' C: C4 (60)
    bool flats = false;
    int8_t family = 0, mode = 0;   // where the bank was last (the set may have changed since: see ScaleName)
    uint8_t lo = 0, hi = 127;      // the output's range

    bool operator==(const Settings& o) const { return std::memcmp(this, &o, sizeof *this) == 0; }
    bool operator!=(const Settings& o) const { return !(*this == o); }
};

/** Bit i of the set as an absolute pitch class pc (0: C). */
inline bool HasPc(const Settings& s, int pc) { return pf::pcActive(s.mask, pc - s.root); }

/** Turn an absolute pitch class in or out of the set. */
inline void TogglePc(Settings& s, int pc)
{
    const int interval = ((pc - s.root) % 12 + 12) % 12;
    s.mask = static_cast<uint16_t>(s.mask ^ (1u << interval));
}

/** The set read from another of its notes: bit j of the result is bit (j + by) of the mask. */
inline uint16_t ModeOf(uint16_t mask, int by)
{
    by = ((by % 12) + 12) % 12;
    if (by == 0) return mask;
    return static_cast<uint16_t>(((mask >> by) | (mask << (12 - by))) & 0x0FFF);
}

/** The same notes from the set's next note up (dir 1) or down (-1): Ionian, then Dorian (its root a tone up)... */
inline void NextMode(Settings& s, int dir)
{
    if (dcScale::pcsNoteCount(s.mask) < 2) return;   // (nothing else to start from)
    for (int by = 1; by < 12; ++by)
    {
        const int step = dir > 0 ? by : 12 - by;
        if (pf::pcActive(s.mask, step))
        {
            s.mask = ModeOf(s.mask, step);
            s.root = static_cast<int8_t>((s.root + step) % 12);
            return;
        }
    }
}

/** A family of the bank (0 .. 7): its first mode. Again: its next one (shift: the one before). */
inline void PickFamily(Settings& s, int family, int dir)
{
    family = std::clamp(family, 0, dcScale::kNumFamilies - 1);
    const dcScale::Family& f = dcScale::kFamilies[family];
    const bool again = s.family == family && s.mask == f.modes[std::clamp<int>(s.mode, 0, f.count - 1)].mask;
    s.mode = static_cast<int8_t>(again ? (s.mode + f.count + dir) % f.count : 0);
    s.family = static_cast<int8_t>(family);
    s.mask = f.modes[s.mode].mask;
}

/** The other notes: what was in the set is out, and the other way round (the plugin's Invert). */
inline void Invert(Settings& s) { s.mask = dcScale::pcsComplement(s.mask); }

// ---- Names -------------------------------------------------------------------------------------------------------

inline const char* PcName(int pc, bool flats)
{
    static const char* const kSharps[12] = {"C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"};
    static const char* const kFlats[12] = {"C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"};
    pc = ((pc % 12) + 12) % 12;
    return flats ? kFlats[pc] : kSharps[pc];
}

/** "C4" (MIDI 60), "Eb2" ... */
inline const char* NoteName(int note, bool flats, char* out, int size)
{
    std::snprintf(out, size, "%s%d", PcName(note, flats), note / 12 - 1);
    return out;
}

/** The bank's names in ASCII (the screen's font has no accidentals): ♭ b, ♯ #, ♮ "nat". */
inline const char* Ascii(const char* in, char* out, int size)
{
    int n = 0;
    for (const unsigned char* p = reinterpret_cast<const unsigned char*>(in); *p && n < size - 1;)
    {
        if (p[0] == 0xE2 && p[1] == 0x99 && (p[2] == 0xAD || p[2] == 0xAE || p[2] == 0xAF))
        {
            const char* r = p[2] == 0xAD ? "b" : p[2] == 0xAF ? "#" : "nat";
            for (; *r && n < size - 1; ++r) out[n++] = *r;
            p += 3;
        }
        else if (*p >= 0x80) ++p;   // (anything else not ASCII: left out)
        else out[n++] = static_cast<char>(*p++);
    }
    out[n] = 0;
    return out;
}

/** "Diatonic: Dorian", the bank's name of the set whatever it came from; else "Custom, 6 notes" / "Chromatic". */
inline const char* ScaleName(uint16_t mask, char* out, int size)
{
    const int count = dcScale::pcsNoteCount(mask);
    if (count == 12) { std::snprintf(out, size, "Chromatic"); return out; }
    if (count == 0) { std::snprintf(out, size, "Empty: notes pass"); return out; }
    const dcScale::ScaleID id = dcScale::pcsRecognise(mask);
    if (id.family >= 0 && id.exact)
    {
        char family[32], mode[32];
        Ascii(dcScale::kFamilies[id.family].name, family, sizeof family);
        Ascii(dcScale::kFamilies[id.family].modes[id.mode].name, mode, sizeof mode);
        if (std::strcmp(family, mode) == 0) std::snprintf(out, size, "%s", family);   // (Jazz Minor's first mode)
        else std::snprintf(out, size, "%s: %s", family, mode);
    }
    else std::snprintf(out, size, "Custom, %d notes", count);
    return out;
}

// ---- What happens to a note --------------------------------------------------------------------------------------

/** A MIDI message out: note on (vel > 0) or note off (vel 0), on a channel 1 .. 16. */
struct Out
{
    uint8_t note, velocity, channel;
};

/**
 * The plugin's processBlock for one note at a time (no time grid, no look-ahead: those need a host's clock). An input
 * note is snapped, folded onto the set, voiced; what it became is kept, by input note, so that its note-off lets go of
 * exactly those notes, whatever the settings are by then.
 */
class Folder
{
public:
    static constexpr int kMaxOut = pf::VoiceProcessor::kMaxChordVoices * 2;   // a retrigger's offs, then the ons

    /** A note-on: the offs of the same input's notes if it was still down, then the new notes. Returns how many. */
    int NoteOn(int input, int velocity, int channel, const Settings& s, Out* out)
    {
        if (input < 0 || input > 127) return 0;
        pf::SnapDir dir = pf::SnapDir::Nearest;
        if (s.snap == kAuto)
        {
            if (last_ >= 0 && input > last_) dir = pf::SnapDir::Up;
            else if (last_ >= 0 && input < last_) dir = pf::SnapDir::Down;
        }
        else if (s.snap == kUp) dir = pf::SnapDir::Up;
        else if (s.snap == kDown) dir = pf::SnapDir::Down;
        last_ = input;

        const int folded = pf::quantize(input, s.mask, s.root, dir, s.lo, s.hi);
        pf::VoiceConfig cfg;
        cfg.mode = VoiceModeOf(s.voice);
        cfg.chordMask = s.mask;
        cfg.chordRoot = s.root;
        cfg.loNote = s.lo;
        cfg.hiNote = s.hi;
        int notes[pf::VoiceProcessor::kMaxChordVoices], channels[pf::VoiceProcessor::kMaxChordVoices];
        const int n = voices_.processNoteOn(folded, channel, cfg, notes, channels);

        int count = Release(input, out);
        Record& r = map_[input];
        r.count = static_cast<uint8_t>(std::min(n, pf::VoiceProcessor::kMaxChordVoices));
        for (int i = 0; i < r.count; ++i)
        {
            r.note[i] = static_cast<uint8_t>(notes[i]);
            r.channel[i] = static_cast<uint8_t>(channels[i]);
            out[count++] = {r.note[i], static_cast<uint8_t>(std::clamp(velocity, 1, 127)), r.channel[i]};
        }
        lastIn_ = input;
        lastOut_ = n > 0 ? notes[0] : -1;
        lastCount_ = n;
        return count;
    }

    /** A note-off: the notes that input became. */
    int NoteOff(int input, Out* out) { return input < 0 || input > 127 ? 0 : Release(input, out); }

    /** Every note still down, let go (the plugin's panic). Calls emit(Out) for each; forgets the melody's direction. */
    template <class Emit>
    void Panic(Emit emit)
    {
        Out buffer[kMaxOut];
        for (int i = 0; i < 128; ++i)
            for (int k = 0, n = Release(i, buffer); k < n; ++k) emit(buffer[k]);
        voices_.reset();
        last_ = -1;
    }

    /** What the last note-on did (the screen): its input, its first output (-1: none), how many notes. */
    int LastIn() const { return lastIn_; }
    int LastOut() const { return lastOut_; }
    int LastCount() const { return lastCount_; }

    /** The output notes down now, as a 12-bit set of pitch classes (the lights, the screen's clock). */
    uint16_t SoundingPcs() const
    {
        uint16_t pcs = 0;
        for (const Record& r : map_)
            for (int i = 0; i < r.count; ++i) pcs = static_cast<uint16_t>(pcs | (1u << (r.note[i] % 12)));
        return pcs;
    }
    bool Down(int input) const { return input >= 0 && input < 128 && map_[input].count > 0; }

private:
    struct Record
    {
        uint8_t count = 0;
        uint8_t note[pf::VoiceProcessor::kMaxChordVoices] = {};
        uint8_t channel[pf::VoiceProcessor::kMaxChordVoices] = {};
    };

    int Release(int input, Out* out)
    {
        Record& r = map_[input];
        const int n = r.count;
        for (int i = 0; i < n; ++i) out[i] = {r.note[i], 0, r.channel[i]};
        r.count = 0;
        return n;
    }

    std::array<Record, 128> map_{};
    pf::VoiceProcessor voices_;
    int last_ = -1;
    int lastIn_ = -1, lastOut_ = -1, lastCount_ = 0;
};

/** Where each of the twelve inputs lands (the screen's fold map): Auto read as Nearest, from the keys' octave. */
inline void FoldMap(const Settings& s, int out[12])
{
    const pf::SnapDir dir = s.snap == kUp ? pf::SnapDir::Up : s.snap == kDown ? pf::SnapDir::Down : pf::SnapDir::Nearest;
    const int c = 12 * (s.octave + 1);
    for (int pc = 0; pc < 12; ++pc) out[pc] = pf::quantize(c + pc, s.mask, s.root, dir, s.lo, s.hi);
}

// ---- The keys' notes ---------------------------------------------------------------------------------------------

/**
 * The bottom two rows as a tracker's keyboard, one octave: z x c v b n m the white keys from C, s d g h j the black
 * ones between them. Returns the semitone above the keys' C (0 .. 11), or -1. Columns of the HAL's grid (x, y).
 */
inline int SemitoneAt(int x, int y)
{
    if (y == 3 && x >= 3 && x <= 9)
    {
        static const int kWhite[7] = {0, 2, 4, 5, 7, 9, 11};
        return kWhite[x - 3];
    }
    if (y == 2)
        switch (x)
        {
        case 3: return 1;    // s
        case 4: return 3;    // d
        case 6: return 6;    // g
        case 7: return 8;    // h
        case 8: return 10;   // j
        default: return -1;
        }
    return -1;
}
inline int NoteAt(const Settings& s, int x, int y)
{
    const int semi = SemitoneAt(x, y);
    return semi < 0 ? -1 : std::clamp(12 * (s.octave + 1) + semi, 0, 127);
}

}  // namespace pitchfold
