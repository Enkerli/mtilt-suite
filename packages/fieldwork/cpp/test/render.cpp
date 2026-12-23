// Render a performance through FieldworkVoice.hpp: study JSON and events (a text file: "time kind a b"
// lines, kind 0 MIDI bytes a b c, 1 control name value) in, raw float samples out. cpp/native.test.js
// runs the same through voice.js and compares.
#include "../FieldworkStudyJson.hpp"
#include <cstdio>
#include <fstream>
#include <sstream>
#include <iostream>

int main(int argc, char** argv) {
    if (argc < 5) { std::fprintf(stderr, "render study.json events.txt rate seconds [noshape] > out.f32\n"); return 2; }
    std::ifstream f(argv[1]); std::stringstream ss; ss << f.rdbuf();
    std::string why;
    auto study = fieldwork::studyFromJson(ss.str(), &why);
    if (! study) { std::fprintf(stderr, "%s\n", why.c_str()); return 1; }
    const double rate = std::atof(argv[3]), seconds = std::atof(argv[4]);
    fieldwork::Synth synth(rate);
    synth.load(study.release());
    if (argc > 5) synth.useShape = false;
    struct Ev { double t; int kind; int a, b, c; std::string name; double v; };
    std::vector<Ev> evs;
    std::ifstream e(argv[2]); std::string line;
    while (std::getline(e, line)) {
        std::istringstream l(line); Ev x{}; l >> x.t >> x.kind;
        if (x.kind == 0) l >> x.a >> x.b >> x.c; else l >> x.name >> x.v;
        evs.push_back(x);
    }
    const int n = int(std::ceil(seconds * rate));
    std::vector<float> out(size_t(n), 0.f);
    size_t k = 0;
    for (int at = 0; at < n; at += fieldwork::kBlock) {
        const double tEnd = double(at + fieldwork::kBlock) / rate;
        while (k < evs.size() && evs[k].t < tEnd) {
            const Ev& x = evs[k++];
            if (x.kind == 0) { const uint8_t d[3] = { uint8_t(x.a), uint8_t(x.b), uint8_t(x.c) }; synth.midi(d, 3); }
            else if (x.name == "legato") synth.legato = x.v > 0.5;
            else synth.setControl(x.name, x.v);
        }
        synth.render(out.data(), at, std::min(n, at + fieldwork::kBlock));
    }
    std::fwrite(out.data(), sizeof(float), out.size(), stdout);
    return 0;
}
