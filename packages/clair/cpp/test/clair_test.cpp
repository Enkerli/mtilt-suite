// SPDX-License-Identifier: CC0-1.0
// Renders a performance (reference.mjs's scoreText) through Clair.hpp as the worklet would, and compares it with
// the browser's render (float32 interleaved L R). Prints the largest difference; exits 1 past the tolerance.
//   clair_test <score.txt> <expected.f32> <rate> [tolerance]
#include "../Clair.hpp"
#include <cstdio>
#include <fstream>
#include <sstream>
#include <string>
#include <vector>

struct Event { char kind; int64_t frame; uint8_t data[3]; int size; double pan, level; double nums[17]; };

int main(int argc, char** argv)
{
    if (argc < 4) { std::fprintf(stderr, "usage: clair_test score.txt expected.f32 rate [tolerance]\n"); return 2; }
    const double rate = std::atof(argv[3]), tol = argc > 4 ? std::atof(argv[4]) : 1e-4;
    std::vector<Event> score;
    std::ifstream in(argv[1]);
    for (std::string line; std::getline(in, line);)
    {
        if (line.empty()) continue;
        std::istringstream s(line);
        Event e {}; s >> e.kind >> e.frame;
        if (e.kind == 'm')
        {
            int b0, b1, b2; std::string pan, level;
            s >> b0 >> b1 >> b2 >> e.size >> pan >> level;
            e.data[0] = (uint8_t) b0; e.data[1] = (uint8_t) b1; e.data[2] = (uint8_t) b2;
            e.pan = pan == "-" ? clair::kUnset : std::atof(pan.c_str());
            e.level = level == "-" ? clair::kUnset : std::atof(level.c_str());
        }
        else if (e.kind == 'p') for (double& x : e.nums) s >> x;
        else if (e.kind == 'z') s >> e.nums[0] >> e.nums[1] >> e.nums[2];
        else s >> e.nums[0];
        score.push_back(e);
    }
    std::vector<float> want;
    {
        std::ifstream ex(argv[2], std::ios::binary);
        ex.seekg(0, std::ios::end); const size_t bytes = (size_t) ex.tellg(); ex.seekg(0);
        want.resize(bytes / sizeof(float));
        ex.read(reinterpret_cast<char*>(want.data()), (std::streamsize) bytes);
    }
    const size_t frames = want.size() / 2;

    clair::Synth synth;
    synth.setSampleRate(rate, 32);
    std::vector<float> L(frames), R(frames);
    size_t k = 0;
    for (size_t at = 0; at < frames; at += 128)
    {
        const size_t n = std::min<size_t>(128, frames - at), end = at + n;
        while (k < score.size() && score[k].frame <= (int64_t) at && score[k].kind != 'm')
        {
            const Event& e = score[k++];
            if (e.kind == 'p') { clair::Patch p; std::copy(e.nums, e.nums + 17, p.begin()); synth.setPatch(p); }
            if (e.kind == 'z') synth.zones((int) e.nums[0], (int) e.nums[1], e.nums[2]);
            if (e.kind == 'l') synth.setLegato(e.nums[0] != 0);
        }
        size_t pos = 0;
        while (k < score.size() && score[k].frame < (int64_t) end && score[k].kind == 'm')
        {
            const Event& e = score[k++];
            const size_t next = (size_t) std::max<int64_t>(0, e.frame - (int64_t) at);
            if (next > pos) synth.render(&L[at + pos], &R[at + pos], (uint32_t) (next - pos));
            synth.midi(e.data, e.size, e.pan, e.level); pos = next;
        }
        if (pos < n) synth.render(&L[at + pos], &R[at + pos], (uint32_t) (n - pos));
    }
    double worst = 0, peak = 0; size_t where = 0;
    for (size_t i = 0; i < frames; ++i)
    {
        const double d = std::max(std::fabs(L[i] - want[2 * i]), std::fabs(R[i] - want[2 * i + 1]));
        peak = std::max(peak, (double) std::fabs(want[2 * i]));
        if (d > worst) { worst = d; where = i; }
    }
    std::printf("frames %zu peak %.6f worst %.3g at %zu\n", frames, peak, worst, where);
    return worst <= tol && peak > 0.01 ? 0 : 1;
}
