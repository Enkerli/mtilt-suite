// SPDX-License-Identifier: CC0-1.0
// Renders notes through Menagerie.hpp exactly as engine.js renderNotes does, raw float32 to stdout.
//   render <engine> <v1,v2,…|-> <t:dur:note:vel;…> <rate> <tail> <voices> <legato 0|1> <gain> [press t:v;…] [mod t:v;…]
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
    if (argc < 9) { std::fprintf(stderr, "usage: render engine params notes rate tail voices legato gain [press] [mod]\n"); return 2; }
    const int engine = engineIndex(argv[1]);
    if (engine < 0) { std::fprintf(stderr, "no engine %s\n", argv[1]); return 2; }
    double params[kMaxParams]; for (double& p : params) p = NAN;
    if (std::string(argv[2]) != "-") { auto v = parse(argv[2], ';', ','); if (!v.empty()) for (size_t i = 0; i < v[0].size(); i++) params[i] = v[0][i]; }
    const auto notes = parse(argv[3], ';', ':');
    const double rate = std::atof(argv[4]), tail = std::atof(argv[5]), gain = std::atof(argv[8]);
    const int voices = std::atoi(argv[6]); const bool legato = std::atoi(argv[7]) != 0;
    prepare();
    Host host; host.setEngine(engine, rate, voices, legato); host.setParams(params);
    double end = 0; for (auto& x : notes) end = std::max(end, x[0] + x[1]);
    end += tail;
    const int n = int(std::ceil(end * rate));
    std::vector<float> out(size_t(n), 0.0f);
    struct Ev { long f; int kind; double a, b; size_t order; };   // kind: 0 off, 1 on, 2 press, 3 mod
    std::vector<Ev> ev; size_t order = 0;
    for (auto& x : notes) { ev.push_back({ long(jsRound(x[0] * rate)), 1, x[2], x[3], order++ }); ev.push_back({ long(jsRound((x[0] + x[1]) * rate)), 0, x[2], 0, order++ }); }
    for (int c = 0; c < 2; c++) if (argc > 9 + c) for (auto& x : parse(argv[9 + c], ';', ':')) ev.push_back({ long(jsRound(x[0] * rate)), 2 + c, x[1], 0, order++ });
    std::stable_sort(ev.begin(), ev.end(), [](const Ev& a, const Ev& b) { if (a.f != b.f) return a.f < b.f; return a.kind == 0 && b.kind != 0; });
    size_t k = 0;
    for (int at = 0; at < n; at += 64) {
        const int stop = std::min(n, at + 64); int pos = at;
        while (k < ev.size() && ev[k].f < stop) {
            const Ev& e = ev[k++]; const int f = int(std::max<long>(pos, e.f));
            if (f > pos) { host.render(out.data(), pos, f); pos = f; }
            if (e.kind == 2) host.setExpr(kPress, e.a); else if (e.kind == 3) host.setExpr(kMod, e.a);
            else if (e.kind == 1) host.noteOn(int(e.a), e.b); else host.noteOff(int(e.a));
        }
        if (pos < stop) host.render(out.data(), pos, stop);
    }
    for (auto& v : out) v = float(v * gain);
    std::fwrite(out.data(), sizeof(float), out.size(), stdout);
    return 0;
}
