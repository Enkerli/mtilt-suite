// SPDX-License-Identifier: CC0-1.0
// DrumSynth.hpp against the JS voices: c++ -std=c++17 -O2 -I .. reference_test.cpp && ./a.out REF.bin
// (REF.bin from tests/reference.mjs). Double by default; -DDRUMSYNTH_REAL=float -DDRUMSYNTH_TABLE_SINE is the device's.
#include <cmath>
#include <cstdio>
#include <vector>
#include "DrumSynth.hpp"

int main(int argc, char** argv)
{
    if (argc < 2) return 2;
    std::FILE* f = std::fopen(argv[1], "rb");
    if (f == nullptr) return 2;
    const int sr = 44100, frames = static_cast<int>(std::ceil(1.5 * sr));
    const double cases[3][2] = {{0.8, 12345}, {1, 1}, {0.35, 2654435761.0}};
    std::vector<double> ref(frames);
    double worstAll = 0;
    for (int s = 0; s < drumsynth::kSoundCount; ++s)
    {
        double worst = 0, peak = 0;
        for (const auto& c : cases)
        {
            if (std::fread(ref.data(), sizeof(double), frames, f) != static_cast<size_t>(frames)) return 2;
            drumsynth::Voice v;
            v.start(s, c[0], static_cast<uint32_t>(static_cast<uint64_t>(c[1]) & 0xFFFFFFFFu), sr);
            for (int i = 0; i < frames; ++i)
            {
                const double y = v.active() ? static_cast<double>(v.next()) : 0;
                worst = std::fmax(worst, std::fabs(y - ref[i]));
                peak = std::fmax(peak, std::fabs(ref[i]));
            }
        }
        std::printf("%-10s worst %.3g (peak %.3f)\n", drumsynth::soundName(s), worst, peak);
        worstAll = std::fmax(worstAll, worst);
    }
    std::fclose(f);
    const double limit = sizeof(drumsynth::real) == sizeof(double) ? 1e-9 : 2e-3;
    std::printf("%s: worst %.3g (limit %.0e)\n", worstAll <= limit ? "PASS" : "FAIL", worstAll, limit);
    return worstAll <= limit ? 0 : 1;
}
