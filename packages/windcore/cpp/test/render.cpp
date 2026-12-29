// SPDX-License-Identifier: Unlicense
// Renders a scripted performance through WindCore (C++) for windcore.test.js, which plays the same script through
// windcore.mjs and compares the two.
//
//   render <rate> <seconds> < script > out.f32
//
// The script, one line each (times in seconds, in order):
//   controls v0 v1 ... v26          the character controls, 0..1 (default: WindCore's own)
//   at <t> <note> <gate> <breath> <bend>
// From each `at` line to the next, breath ramps linearly; note, gate and bend change at the line.
#include "../WindCharacter.h"
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <string>
#include <vector>

struct At { double t; float note; int gate; float breath, bend; };

int main(int argc, char** argv)
{
    if (argc < 3) { std::fprintf(stderr, "render <rate> <seconds> < script\n"); return 2; }
    const double rate = std::atof(argv[1]), seconds = std::atof(argv[2]);
    windcore::Character character;
    std::vector<At> ats;
    char word[64];
    while (std::scanf("%63s", word) == 1)
    {
        if (!std::strcmp(word, "controls"))
        {
            float v[windcore::Character::kNum];
            for (auto& x : v) if (std::scanf("%f", &x) != 1) return 3;
            character.set(v);
        }
        else if (!std::strcmp(word, "at"))
        {
            At a;
            if (std::scanf("%lf %f %d %f %f", &a.t, &a.note, &a.gate, &a.breath, &a.bend) != 5) return 4;
            ats.push_back(a);
        }
        else return 5;
    }
    windcore::Engine e;
    e.p = character.params;
    e.shared = &character.tables;
    e.prepare(rate);
    const long n = (long) (rate * seconds);
    std::vector<float> out((size_t) n);
    size_t k = 0;
    float lastNote = -1; int lastGate = -1; float lastBend = 0;
    for (long i = 0; i < n; ++i)
    {
        const double t = i / rate;
        while (k + 1 < ats.size() && ats[k + 1].t <= t) ++k;
        const At& a = ats[k];
        float breath = a.breath;
        if (k + 1 < ats.size()) { const At& b = ats[k + 1]; breath = (float) (a.breath + (b.breath - a.breath) * (t - a.t) / (b.t - a.t)); }
        if (a.note != lastNote || a.bend != lastBend) { e.setPitch(a.note, a.bend); lastNote = a.note; lastBend = a.bend; }
        if (a.gate != lastGate) { e.setGate(a.gate != 0); lastGate = a.gate; }
        e.setBreath(breath);
        out[(size_t) i] = e.tickHost();
    }
    std::fwrite(out.data(), sizeof(float), out.size(), stdout);
    return 0;
}
