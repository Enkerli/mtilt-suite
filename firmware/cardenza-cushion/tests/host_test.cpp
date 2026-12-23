// SPDX-License-Identifier: Unlicense
// The firmware's logic on a computer: the knobs (ranges, steps, the screen's words), where they sit on the keys,
// the presets, the audition sounds and the limiter.
//   c++ -std=c++17 -O2 -I components/cushion -I main tests/host_test.cpp -o $TMPDIR/ht && $TMPDIR/ht
#include <cstdio>
#include <cstring>
#include <vector>

#include "Cushion.hpp"

using namespace cushion;
using namespace cushion::cardenza;

static int failures = 0;
#define CHECK(cond) do { if (! (cond)) { std::printf ("FAIL line %d: %s\n", __LINE__, #cond); ++failures; } } while (0)

int main()
{
    // every knob: Get after Set, clamped to its range; positions 0 and 1 at its ends
    for (int k = 0; k < kKnobCount; ++k)
    {
        Params p = PresetParams (0);
        const Knob& kn = kKnobs[k];
        Set (p, k, kn.hi + 100); CHECK (std::fabs (Get (p, k) - kn.hi) < 1e-5f);
        Set (p, k, kn.lo - 100); CHECK (std::fabs (Get (p, k) - kn.lo) < 1e-5f);
        SetPosition (p, k, 0.5f); CHECK (std::fabs (Position (p, k) - 0.5f) < 0.02f);
        CHECK (std::strlen (kn.tag) == 2);
        // stepping up from the bottom reaches the top, each step on the grid, then stays there
        Set (p, k, kn.lo);
        int steps = 0;
        while (Get (p, k) < kn.hi - 1e-4f && steps < 1000) { const float was = Get (p, k); Step (p, k, +1, false); CHECK (Get (p, k) > was); ++steps; }
        CHECK (steps == (int) std::lround ((kn.hi - kn.lo) / kn.step));
        Step (p, k, +1, true); CHECK (std::fabs (Get (p, k) - kn.hi) < 1e-5f);
        Step (p, k, -1, true); CHECK (Get (p, k) < kn.hi);
    }

    // a step off the grid lands on it
    {
        Params p = PresetParams (0);
        Set (p, 2, 1.23f); Step (p, 2, +1, false); CHECK (std::fabs (Get (p, 2) - 1.25f) < 1e-4f);
        Set (p, 2, 1.23f); Step (p, 2, -1, false); CHECK (std::fabs (Get (p, 2) - 1.20f) < 1e-4f);
    }

    // the screen's words
    {
        Params p = PresetParams (0);
        char b[24];
        Set (p, 0, 0.3f); CHECK (! std::strcmp (Format (p, 0, b, sizeof b), "30%"));
        Set (p, 2, 1.1f); CHECK (! std::strcmp (Format (p, 2, b, sizeof b), "1.10 S"));
        Set (p, 3, 0.9f); CHECK (! std::strcmp (Format (p, 3, b, sizeof b), "X0.90"));
        Set (p, 8, 6.0f); CHECK (! std::strcmp (Format (p, 8, b, sizeof b), "6 MS"));
        Set (p, 12, 7.0f); CHECK (! std::strcmp (Format (p, 12, b, sizeof b), "7"));
        Set (p, 13, 1.5f); CHECK (! std::strcmp (Format (p, 13, b, sizeof b), "+1.5 DB"));
        Set (p, 11, 0.5f); CHECK (! std::strcmp (Format (p, 11, b, sizeof b), "FLAT"));
        Set (p, 11, 0.6f); CHECK (! std::strcmp (Format (p, 11, b, sizeof b), "+20"));
    }

    // the keys: every knob has its own cell, none on the audition row; KnobAt undoes CellOf
    for (int k = 0; k < kKnobCount; ++k)
    {
        const Cell c = CellOf (k);
        CHECK (KnobAt (c.x, c.y) == k);
        CHECK (c.y == 1 || c.y == 2);
        CHECK (! (c.y == 2 && c.x <= 1));   // (fn, shift)
        CHECK (AuditionNoteAt (c.x, c.y) < 0);
    }
    CHECK (KnobAt (0, 0) < 0);
    CHECK (AuditionNoteAt (3, 3) == 48 && AuditionNoteAt (12, 3) == 69 && AuditionNoteAt (13, 3) < 0);

    // the presets: ten, named, every value in its knob's range
    CHECK (PresetCount() == 10);
    for (int i = 0; i < PresetCount(); ++i)
    {
        CHECK (PresetName (i) && PresetName (i)[0]);
        for (int k = 0; k < kKnobCount; ++k)
            CHECK (Get (PresetParams (i), k) >= kKnobs[k].lo - 1e-5f && Get (PresetParams (i), k) <= kKnobs[k].hi + 1e-5f);
    }

    // the audition: a pluck sounds and rings, Silence stops it, a burst is short
    {
        Audition a;
        a.Prepare (44100);
        std::vector<float> out (128);
        a.Pluck (60);
        float peak = 0;
        for (int b = 0; b < 40; ++b) { std::fill (out.begin(), out.end(), 0.0f); a.Process (out.data(), 128); for (float v : out) peak = std::max (peak, std::fabs (v)); }
        CHECK (peak > 0.05f && peak < 1.0f);
        CHECK (a.Ringing (60));
        a.Silence();
        std::fill (out.begin(), out.end(), 0.0f); a.Process (out.data(), 128);
        float after = 0; for (float v : out) after = std::max (after, std::fabs (v));
        CHECK (after < 1e-6f && ! a.Sounding());
        a.Burst();
        CHECK (a.Sounding());
        for (int b = 0; b < 140; ++b) { std::fill (out.begin(), out.end(), 0.0f); a.Process (out.data(), 128); }   // 0.41 s (-60 dB: 0.31 s)
        CHECK (! a.Sounding());
    }

    // the limiter holds a loud input under its ceiling; a quiet one passes untouched
    {
        Limiter lim;
        lim.Prepare (44100);
        std::vector<float> l (128), r (128);
        for (int i = 0; i < 128; ++i) { l[i] = 0.3f * std::sin (0.05f * i); r[i] = l[i]; }
        CHECK (lim.Process (l.data(), r.data(), 128) == 1.0f);
        for (int i = 0; i < 128; ++i) { l[i] = 3.0f * std::sin (0.05f * i); r[i] = -l[i]; }
        lim.Process (l.data(), r.data(), 128);
        for (int i = 0; i < 128; ++i) CHECK (std::fabs (l[i]) <= Limiter::kCeiling + 1e-6f && std::fabs (r[i]) <= Limiter::kCeiling + 1e-6f);
    }

    // the host's volume
    CHECK (HostGain (true, 0) == 0.0f);
    CHECK (std::fabs (HostGain (false, 0) - 1.0f) < 1e-6f);
    CHECK (std::fabs (HostGain (false, -6 * 256) - 0.501f) < 0.001f);

    std::printf (failures ? "%d FAILED\n" : "all PASS\n", failures);
    return failures ? 1 : 0;
}
