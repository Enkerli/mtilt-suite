// SPDX-License-Identifier: CC0-1.0
// PitchFold's engine and the firmware's logic, on a computer:
//   c++ -std=c++17 -O2 -I components/pitchfold -I main tests/host_test.cpp -o /tmp/pitchfold-test && /tmp/pitchfold-test
// The engine against its JS twin (tests/js_reference.mjs made the checksums below, over every set, root, note and
// snap); then the note map, the bank, the modes, the names and the keys.
#include <cstdio>
#include <cstring>
#include <vector>

#include "PitchFold.hpp"

using namespace pitchfold;

static int failures = 0;
#define CHECK(cond) do { if (! (cond)) { std::printf ("FAIL line %d: %s\n", __LINE__, #cond); ++failures; } } while (0)

static uint32_t mix (uint32_t h, int v) { return h * 31u + static_cast<uint32_t> (v & 0xffff); }

int main()
{
    // ---- the engine, against the JS twin ----
    struct Ref { pf::SnapDir dir; int lo, hi; uint32_t sum; const char* name; };
    const Ref refs[] = {
        { pf::SnapDir::Nearest, 0, 127, 0xaa041898u, "nearest 0..127" },
        { pf::SnapDir::Up, 0, 127, 0x8bb4320cu, "up 0..127" },
        { pf::SnapDir::Down, 0, 127, 0x30491a8cu, "down 0..127" },
        { pf::SnapDir::Nearest, 36, 84, 0x71b7d4d0u, "nearest 36..84" },
        { pf::SnapDir::Up, 36, 84, 0x68b406a0u, "up 36..84" },
        { pf::SnapDir::Down, 36, 84, 0x7ff43860u, "down 36..84" },
    };
    for (const Ref& r : refs)
    {
        uint32_t h = 0;
        for (int mask = 0; mask < 4096; ++mask)
            for (int root = 0; root < 12; ++root)
                for (int note = 0; note < 128; ++note) h = mix (h, pf::quantize (note, (uint16_t) mask, root, r.dir, r.lo, r.hi));
        std::printf ("quantize %-15s 0x%08x %s\n", r.name, h, h == r.sum ? "= JS" : "differs from JS");
        CHECK (h == r.sum);
    }
    {
        uint32_t c = 0, z = 0;
        int notes[8];
        for (int mask = 0; mask < 4096; ++mask)
            for (int note = 30; note < 100; note += 7)
            {
                for (int i = 0, n = pf::buildChord (note, (uint16_t) mask, mask % 12, 8, 0, 127, notes); i < n; ++i) c = mix (c, notes[i]);
                c = mix (c, 999);
                for (int i = 0, n = pf::harmonize (note, (uint16_t) mask, 8, 0, 96, notes); i < n; ++i) z = mix (z, notes[i]);
                z = mix (z, 999);
            }
        std::printf ("buildChord 0x%x, harmonize 0x%x %s\n", c, z, c == 0x2ebb42u && z == 0x65c332b8u ? "= JS" : "differ from JS");
        CHECK (c == 0x2ebb42u);
        CHECK (z == 0x65c332b8u);
    }

    // ---- the note map: a note-off lets go of what its note-on made, whatever changed in between ----
    {
        Settings s;   // C Ionian, Auto
        Folder f;
        Out out[Folder::kMaxOut];
        int n = f.NoteOn (61, 100, 1, s, out);   // C#4, the first note: nearest (C4 and D4 tie: the first found, C4)
        CHECK (n == 1 && out[0].note == 60 && out[0].velocity == 100 && out[0].channel == 1);
        n = f.NoteOn (66, 90, 1, s, out);        // F#4, rising: up, G4
        CHECK (n == 1 && out[0].note == 67);
        n = f.NoteOn (63, 90, 1, s, out);        // D#4, falling: down, D4
        CHECK (n == 1 && out[0].note == 62);
        CHECK (f.SoundingPcs() == ((1u << 0) | (1u << 7) | (1u << 2)));
        s.mask = 0x0089; s.root = 9;              // A minor triad now
        n = f.NoteOff (66, out);
        CHECK (n == 1 && out[0].note == 67 && out[0].velocity == 0);
        n = f.NoteOn (61, 80, 1, s, out);        // C#4 again while down: its C4 off, then its new note
        CHECK (n == 2 && out[0].note == 60 && out[0].velocity == 0 && out[1].velocity == 80);
        CHECK (out[1].note == 60);                // falling from D#4 to C#4: down, to C4 (A minor: A C E)
        int offs = 0;
        f.Panic ([&] (const Out& o) { CHECK (o.velocity == 0); ++offs; });
        CHECK (offs == 2);
        CHECK (f.SoundingPcs() == 0);
        CHECK (f.NoteOff (63, out) == 0);
    }
    {   // the voice modes: Spread stacks the set's next notes (eight), Chordize adds its intervals above the note
        Settings s;
        s.mask = 0x0091;   // a major triad: C E G
        Folder f;
        Out out[Folder::kMaxOut];
        s.voice = kSpread;
        int n = f.NoteOn (60, 100, 1, s, out);
        CHECK (n == 7);    // C4, E4 G4 C5 E5 G5 C6 (24 semitones above at most)
        CHECK (out[0].note == 60 && out[1].note == 64 && out[2].note == 67 && out[6].note == 84);
        CHECK (f.NoteOff (60, out) == 7);
        s.voice = kChordize;
        s.snap = kNearest;
        n = f.NoteOn (62, 100, 1, s, out);   // D4 folds to C4 (C and E tie: the first found), then +4 +7: C E G
        CHECK (n == 3 && out[0].note == 60 && out[1].note == 64 && out[2].note == 67);
        s.voice = kThrough;
        s.mask = 0x0FFF;   // chromatic: nothing moves
        n = f.NoteOn (61, 100, 3, s, out);
        CHECK (n == 1 && out[0].note == 61 && out[0].channel == 3);
    }
    {   // the range: nothing outside lo .. hi
        Settings s;
        s.lo = 48; s.hi = 72;
        s.snap = kNearest;
        Folder f;
        Out out[Folder::kMaxOut];
        f.NoteOn (40, 100, 1, s, out);
        CHECK (out[0].note == 48);   // below the range: the range's lowest note in the set, within an octave
        f.NoteOn (20, 100, 1, s, out);
        CHECK (out[0].note == 20);   // nothing in range within an octave: the plugin lets it through
        f.NoteOn (80, 100, 1, s, out);
        CHECK (out[0].note == 72);
    }

    // ---- the bank, the modes, inverting, toggling ----
    for (int fam = 0; fam < dcScale::kNumFamilies; ++fam)
        for (int m = 0; m < dcScale::kFamilies[fam].count; ++m)
        {
            const uint16_t mask = dcScale::kFamilies[fam].modes[m].mask;
            CHECK (mask & 1u);                                                   // every mode has its root
            const dcScale::ScaleID id = dcScale::pcsRecognise (mask);
            CHECK (id.exact);
            char name[64];
            ScaleName (mask, name, sizeof name);
            for (const char* c = name; *c; ++c) CHECK (*c >= 32 && *c < 127);  // the screen's font: ASCII
        }
    {
        Settings s;                                 // Ionian, the family's first mode, already
        PickFamily (s, 0, 1);
        CHECK (s.mask == 0x06AD && s.mode == 1);   // again: Dorian
        PickFamily (s, 0, -1);
        CHECK (s.mask == 0x0AB5 && s.mode == 0);   // shift: back
        PickFamily (s, 0, -1);
        CHECK (s.mode == 6);                        // and round: Locrian
        PickFamily (s, 1, 1);
        CHECK (s.mask == 0x0295 && s.family == 1 && s.mode == 0);
        s.mask = 0x06AD;
        PickFamily (s, 1, 1);                       // another family: its first mode
        CHECK (s.mask == 0x0295 && s.mode == 0);
        s.mode = 0; s.family = 0; s.mask = 0x0001;   // edited since: the family again starts over
        PickFamily (s, 0, 1);
        CHECK (s.mask == 0x0AB5 && s.mode == 0);
    }
    {
        Settings s;   // C Ionian: the next mode is D Dorian, the same notes
        NextMode (s, 1);
        CHECK (s.root == 2 && s.mask == 0x06AD);
        NextMode (s, 1);
        CHECK (s.root == 4 && s.mask == 0x05AB);   // E Phrygian
        NextMode (s, -1);
        NextMode (s, -1);
        CHECK (s.root == 0 && s.mask == 0x0AB5);
        NextMode (s, -1);
        CHECK (s.root == 11 && s.mask == 0x056B);  // B Locrian
        for (int pc = 0; pc < 12; ++pc) CHECK (HasPc (s, pc) == pf::pcActive (0x0AB5, pc));   // still C major's notes
        s = Settings{};
        Invert (s);
        CHECK (s.mask == 0x054A);                  // the black keys
        s = Settings{};
        s.root = 2;                                 // D Ionian
        CHECK (HasPc (s, 6) && ! HasPc (s, 5));     // F#, not F
        TogglePc (s, 5);
        CHECK (HasPc (s, 5));
        TogglePc (s, 6);
        CHECK (! HasPc (s, 6));
        CHECK (ModeOf (0x0AB5, 12) == 0x0AB5 && ModeOf (0x0AB5, -10) == ModeOf (0x0AB5, 2));
    }

    // ---- names ----
    {
        char b[64];
        CHECK (! std::strcmp (NoteName (60, false, b, sizeof b), "C4"));
        CHECK (! std::strcmp (NoteName (63, true, b, sizeof b), "Eb4"));
        CHECK (! std::strcmp (NoteName (61, false, b, sizeof b), "C#4"));
        CHECK (! std::strcmp (NoteName (0, false, b, sizeof b), "C-1"));
        CHECK (! std::strcmp (ScaleName (0x0AB5, b, sizeof b), "Diatonic: Ionian"));
        CHECK (! std::strcmp (ScaleName (0x06AB, b, sizeof b), "Jazz Minor: Dorian b2"));
        CHECK (! std::strcmp (ScaleName (0x066B, b, sizeof b), "Harm. Minor: Locrian nat6"));
        CHECK (! std::strcmp (ScaleName (0x0FFF, b, sizeof b), "Chromatic"));
        CHECK (! std::strcmp (ScaleName (0x0AAD, b, sizeof b), "Jazz Minor"));   // (not "Jazz Minor: Jazz Minor")
        CHECK (! std::strcmp (ScaleName (0x0003, b, sizeof b), "Custom, 2 notes"));
    }

    // ---- the keys: one octave, each semitone once; the fold map ----
    {
        bool seen[12] = {};
        int count = 0;
        for (int y = 0; y < 4; ++y)
            for (int x = 0; x < 14; ++x)
                if (const int semi = SemitoneAt (x, y); semi >= 0) { CHECK (! seen[semi]); seen[semi] = true; ++count; }
        CHECK (count == 12);
        Settings s;
        CHECK (NoteAt (s, 3, 3) == 60 && NoteAt (s, 9, 3) == 71 && NoteAt (s, 3, 2) == 61 && NoteAt (s, 2, 2) < 0);
        int map[12];
        FoldMap (s, map);
        CHECK (map[0] == 60 && map[1] == 60 && map[6] == 65 && map[11] == 71);   // F# ties F and G: F, the first found
        s.snap = kUp;
        FoldMap (s, map);
        CHECK (map[1] == 62 && map[6] == 67);
    }

    std::printf (failures ? "%d FAILED\n" : "all PASS\n", failures);
    return failures ? 1 : 0;
}
