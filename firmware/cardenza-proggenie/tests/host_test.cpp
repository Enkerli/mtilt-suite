// SPDX-License-Identifier: CC0-1.0
// The firmware's layer over the generator (components/proggen/genie.cpp) on a desktop: every setting gives a loop
// whose strikes fill its bars, every slot sounds, voicings stay in MIDI range, suggestions and replacing work.
// (The generator itself is checked against the JS in packages/proggen/cpp/test.)
//   c++ -std=c++17 -O2 -I ../components/proggen -I ../../../packages/proggen/cpp host_test.cpp ../components/proggen/genie.cpp
#include <cstdio>
#include <cstring>
#include "genie.h"

namespace {
int g_fail = 0, g_checks = 0;
void Check(bool ok, const char* what)
{
    ++g_checks;
    if (!ok && ++g_fail <= 20) std::printf("FAIL %s\n", what);
}
}

int main()
{
    genie::Begin();
    static genie::Progression p;
    char what[160];
    int combos = 0;
    for (int minor = 0; minor < 2; ++minor)
        for (int method = 0; method < genie::kMethodCount; ++method)
            for (int variety = 0; variety < genie::kVarietyCount; ++variety)
                for (int rhythm = 0; rhythm < genie::kRhythmCount; ++rhythm)
                    for (int bars = 0; bars < genie::kBarsCount; ++bars)
                        for (int seed = 1; seed <= 3; ++seed)
                        {
                            genie::Settings s;
                            s.minor = minor;
                            s.method = method;
                            s.variety = variety;
                            s.rhythm = rhythm;
                            s.bars = bars;
                            s.seed = seed;
                            s.tonic = (seed * 5) % 12;
                            s.temperature = seed % genie::kTemperatureCount;
                            s.smart = seed % genie::kSmartCount;
                            s.lead = (method + seed) % genie::kLeadCount;
                            s.shape = (variety + rhythm + seed) % genie::kShapeCount;
                            genie::Generate(s, p);
                            ++combos;
                            std::snprintf(what, sizeof what, "minor %d method %d variety %d rhythm %d bars %d seed %d", minor, method,
                                          variety, rhythm, genie::BarsOf(s), seed);
                            Check(p.bars == genie::BarsOf(s), what);
                            Check(p.beats == 4 * p.bars, what);
                            Check(p.count > 0 && p.count <= genie::kMaxSlots, what);
                            bool seen[genie::kMaxSlots] = {};
                            int beatsInBar[16] = {};
                            for (int k = 0; k < p.strikes; ++k)
                            {
                                seen[p.strike[k].slot] = true;
                                beatsInBar[p.strike[k].bar] += p.strike[k].beats;
                                if (k > 0) Check(p.strike[k].bar >= p.strike[k - 1].bar, what);
                            }
                            for (int b = 0; b < p.bars; ++b) Check(beatsInBar[b] == 4, what);
                            for (int i = 0; i < p.count; ++i)
                            {
                                Check(seen[i], what);
                                const genie::Slot& slot = p.slots[i];
                                Check(slot.count > 0 && slot.symbol[0] && slot.roman[0], what);
                                Check(slot.bass >= 36 && slot.bass < 48, what);
                                for (int n = 0; n < slot.count; ++n) Check(slot.notes[n] > 0 && slot.notes[n] < 127, what);
                            }
                            genie::Suggestion next[genie::kSuggestions];
                            const int sel = seed % p.count;
                            const int n = genie::Suggest(s, p, sel, next);
                            Check(n <= genie::kSuggestions, what);
                            if (n > 0)
                            {
                                for (int k = 1; k < n; ++k) Check(next[k].weight <= next[k - 1].weight, what);
                                genie::Replace(s, p, sel, next[n - 1].label);
                                Check(p.slots[sel].label == next[n - 1].label && !std::strcmp(p.slots[sel].symbol, next[n - 1].symbol), what);
                            }
                        }

    // Seed 1 in C major (Progression Studio's defaults: fresh, temperature 1, half notes, 8 bars), as the JS gives it.
    genie::Settings d;
    genie::Generate(d, p);
    const char* const want[] = {"Cmaj7", "Em7b5", "A7", "D7", "Ddim", "Dm7", "G7", "Gm7", "A7", "D7", "Edim7", "Am7", "Dm7", "G7", "Dm7", "G7"};
    bool same = p.count == 16;
    for (int i = 0; same && i < 16; ++i) same = !std::strcmp(p.slots[i].symbol, want[i]);
    Check(same, "seed 1, C major: the JS's progression");
    // A key change respells, keeps the labels.
    const int label3 = p.slots[3].label;
    d.tonic = 1;
    genie::Revoice(d, p);
    Check(p.slots[3].label == label3 && !std::strcmp(p.slots[0].symbol, "D\x01maj7"), "D flat: D\xE2\x99\xADmaj7");

    std::printf("%d settings, %d checks, %d failures: %s\n", combos, g_checks, g_fail, g_fail ? "FAIL" : "PASS");
    return g_fail ? 1 : 0;
}
