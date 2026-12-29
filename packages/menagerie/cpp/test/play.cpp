// SPDX-License-Identifier: CC0-1.0
// Plays a performance through MenageriePlayer.hpp exactly as player.js renderPlayed does, raw float32 to stdout.
//   play <engine> <v1,v2,…|-> <t:b0:b1:b2;…> <rate> <seconds> <gain> <play: voices,mode,glide,always,press,timbre,wheel,bLevel,bTone>
//        <rig: mpe,bend,memberBend,breath> [tuning: 128 pitches, comma-separated, "nan" for a hole]
#define MENAGERIE_NO_STUDY 1        // a study needs its study: player.test.js leaves it out
#include "../MenagerieBorrowed.hpp"   // Clair and WindCore as well as Menagerie's own engines
#include "../MenageriePlayer.hpp"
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
    if (argc < 9) { std::fprintf(stderr, "usage: play engine params events rate seconds gain play rig [tuning]\n"); return 2; }
    const int engine = engineIndex(argv[1]);
    if (engine < 0) { std::fprintf(stderr, "no engine %s\n", argv[1]); return 2; }
    double params[kMaxParams]; for (double& p : params) p = NAN;
    if (std::string(argv[2]) != "-") { auto v = parse(argv[2], ';', ','); if (!v.empty()) for (size_t i = 0; i < v[0].size(); i++) params[i] = v[0][i]; }
    const auto events = parse(argv[3], ';', ':');
    const double rate = std::atof(argv[4]), seconds = std::atof(argv[5]), gain = std::atof(argv[6]);
    const auto pl = parse(argv[7], ';', ',')[0], rg = parse(argv[8], ';', ',')[0];
    Play play; play.voices = int(pl[0]); play.mode = int(pl[1]); play.glide = pl[2]; play.glideAlways = pl[3] != 0;
    play.pressTone = pl[4]; play.timbreTone = pl[5]; play.modWheel = pl[6]; play.breathLevel = pl[7]; play.breathTone = pl[8];
    Rig rig; rig.mpe = rg[0] != 0; rig.bend = rg[1]; rig.memberBend = rg[2]; rig.breath = int(rg[3]);
    prepare(); useBorrowed();
    auto p = std::make_unique<Player>();
    p->setRig(rig); p->setPlay(play);
    p->setEngine(engine, rate);
    p->setParams(params);
    TableTuner tuner;
    if (argc > 9 && std::string(argv[9]).size()) {
        auto t = parse(argv[9], ';', ',');
        for (size_t k = 0; k < 128 && k < t[0].size(); k++) tuner.table[k] = t[0][k];
        p->setTuner(&tuner);
    }
    const int n = int(std::ceil(seconds * rate));
    std::vector<float> out(size_t(n), 0.0f);
    struct Ev { long f; uint8_t d[3]; int size; };
    std::vector<Ev> ev;
    for (auto& x : events) {
        Ev e { long(jsRound(x[0] * rate)), { 0, 0, 0 }, int(x.size()) - 1 };
        for (int i = 0; i < e.size && i < 3; i++) e.d[i] = uint8_t(int(x[size_t(i) + 1]));
        ev.push_back(e);
    }
    std::stable_sort(ev.begin(), ev.end(), [](const Ev& a, const Ev& b) { return a.f < b.f; });
    size_t k = 0;
    for (int at = 0; at < n; at += 128) {
        const int stop = std::min(n, at + 128); int pos = at;
        while (k < ev.size() && ev[k].f < stop) {
            const Ev& e = ev[k++]; const int f = int(std::max<long>(pos, e.f));
            if (f > pos) { p->render(out.data(), pos, f); pos = f; }
            p->midi(e.d, e.size);
        }
        if (pos < stop) p->render(out.data(), pos, stop);
    }
    for (auto& v : out) v = float(v * gain);
    std::fwrite(out.data(), sizeof(float), out.size(), stdout);
    return 0;
}
