// SPDX-License-Identifier: CC0-1.0
// What each built-in preset costs to play: the share of one CPU core one voice takes at 48 kHz, rendered in the
// player's 64-sample steps. A guide to how many voices each preset can afford live (play.js PLAY_BY_ENGINE).
//   g++ -std=c++17 -O2 test/cost.cpp -o cost && ./cost
#include "../MenageriePlayer.hpp"
#include <chrono>
#include <cstdio>
#include <cstring>
#include <vector>

using namespace menagerie;

int main() {
    prepare();
    const double sr = 48000; const int voices = 8, secs = 2, chunk = Player::kControl;
    std::printf("%-13s %-18s %8s %7s\n", "engine", "preset", "%/voice", "voices");
    for (int e = 0; e < kEngineCount; e++) {
        const EngineInfo& E = kEngines[e];
        if (E.needsStudy || !std::strcmp(E.id, "clair")) continue;
        for (int p = 0; p < E.presetCount; p++) {
            std::vector<Voice*> v; real par[kMaxParams]; fill(e, E.presets[p].values, par);
            for (int i = 0; i < voices; i++) { v.push_back(makeVoice(e, sr)); v.back()->setParams(par); v.back()->noteOn(48 + i * 3, 0.8, false); v.back()->setExpr(kPress, 0.4); }
            std::vector<float> out(chunk, 0.0f);
            const auto t0 = std::chrono::steady_clock::now();
            for (int at = 0; at < int(sr * secs); at += chunk) { std::fill(out.begin(), out.end(), 0.f); for (Voice* x : v) x->render(out.data(), 0, chunk); }
            const double dt = std::chrono::duration<double>(std::chrono::steady_clock::now() - t0).count();
            std::printf("%-13s %-18s %7.2f%% %7d\n", E.id, E.presets[p].name, 100.0 * dt / secs / voices, E.presets[p].play.voices);
            for (Voice* x : v) delete x;
        }
    }
}
