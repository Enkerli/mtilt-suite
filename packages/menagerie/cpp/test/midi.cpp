// SPDX-License-Identifier: CC0-1.0
// Renders MIDI bytes through Menagerie.hpp's Host.midi exactly as engine.js renderMidi does, raw float32 to stdout.
//   midi <engine> <v1,v2,…|-> <t:status:a:b;…> <rate> <tail> <voices> <gain>
#include "../Menagerie.hpp"
#include <algorithm>
#include <cstdio>
#include <cstdlib>
#include <string>
#include <vector>

using namespace menagerie;

static std::vector<std::vector<double>> parse(const std::string& s, char rec, char field) {
    std::vector<std::vector<double>> out; std::vector<double> cur; std::string num;
    auto flush = [&] { if (!num.empty()) { cur.push_back(std::strtod(num.c_str(), nullptr)); num.clear(); } };
    for (char c : s) {
        if (c == field) flush();
        else if (c == rec) { flush(); if (!cur.empty()) out.push_back(cur); cur.clear(); }
        else num += c;
    }
    flush(); if (!cur.empty()) out.push_back(cur);
    return out;
}

int main(int argc, char** argv) {
    if (argc < 8) { std::fprintf(stderr, "usage: midi engine params events rate tail voices gain\n"); return 2; }
    const int engine = engineIndex(argv[1]);
    if (engine < 0) { std::fprintf(stderr, "no engine %s\n", argv[1]); return 2; }
    double params[kMaxParams]; for (double& p : params) p = NAN;
    if (std::string(argv[2]) != "-") { auto v = parse(argv[2], ';', ','); if (!v.empty()) for (size_t i = 0; i < v[0].size(); i++) params[i] = v[0][i]; }
    const auto events = parse(argv[3], ';', ':');
    const double rate = std::atof(argv[4]), tail = std::atof(argv[5]), gain = std::atof(argv[7]);
    prepare();
    Host host; host.setEngine(engine, rate, std::atoi(argv[6]), false); host.setParams(params);
    std::vector<long> frames; for (auto& e : events) frames.push_back(long(jsRound(e[0] * rate)));
    const double end = (frames.empty() ? 0 : frames.back() / rate) + tail;
    const int n = int(std::ceil(end * rate));
    std::vector<float> out(size_t(n), 0.0f);
    size_t k = 0;
    for (int at = 0; at < n; at += 64) {
        const int stop = std::min(n, at + 64); int pos = at;
        while (k < events.size() && frames[k] < stop) {
            const int f = int(std::max<long>(pos, frames[k]));
            if (f > pos) { host.render(out.data(), pos, f); pos = f; }
            const uint8_t d[3] = { uint8_t(events[k][1]), uint8_t(events[k].size() > 2 ? events[k][2] : 0), uint8_t(events[k].size() > 3 ? events[k][3] : 0) };
            host.midi(d, 3); k++;
        }
        if (pos < stop) host.render(out.data(), pos, stop);
    }
    for (auto& v : out) v = float(v * gain);
    std::fwrite(out.data(), sizeof(float), out.size(), stdout);
    return 0;
}
