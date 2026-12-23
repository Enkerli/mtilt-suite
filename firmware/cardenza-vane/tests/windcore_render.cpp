// SPDX-License-Identifier: Unlicense
// Renders WindCore notes to a raw float file, for tests/windcore_vs_vane.py: nine pitches from A2 to G6, each held
// 0.8 s at three breaths, then 0.15 s of release. Built twice: on Vane's WindCore headers and on the Cardenza's.
#include <cstdio>
#include <vector>

#include "WindCharacter.h"

int main(int argc, char** argv)
{
    if (argc < 2) return 2;
    const float rate = 44100;
    static windcore::Character character;
    static windcore::Engine engine;
    engine.p = character.params;
    engine.shared = &character.tables;
    engine.prepare(rate);
    std::FILE* f = std::fopen(argv[1], "wb");
    if (f == nullptr) return 1;
    const int notes[] = {45, 50, 55, 62, 67, 74, 79, 86, 91};
    const float breaths[] = {0.25f, 0.55f, 0.9f};
    for (int n : notes)
        for (float b : breaths)
        {
            engine.setBreath(b);
            engine.noteOn(n);
            std::vector<float> held(static_cast<size_t>(rate * 0.8f)), tail(static_cast<size_t>(rate * 0.15f));
            for (auto& v : held) v = engine.tickHost();
            engine.noteOff(n);
            for (auto& v : tail) v = engine.tickHost();
            std::fwrite(held.data(), 4, held.size(), f);
            std::fwrite(tail.data(), 4, tail.size(), f);
        }
    std::fclose(f);
    return 0;
}
