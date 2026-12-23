// Checks ProgGenie.hpp against cases written by reference.mjs.
//   node packages/proggen/cpp/test/reference.mjs > cases.txt
//   c++ -std=c++17 -O2 -I packages/proggen/cpp packages/proggen/cpp/test/reference_test.cpp -o ref && ./ref cases.txt
#include <cstdio>
#include <cstdlib>
#include <fstream>
#include <iostream>
#include <sstream>
#include <string>
#include <vector>

#include "ProgGenie.hpp"

using namespace proggen;

static std::vector<std::string> split(const std::string& s, char sep) {
  std::vector<std::string> out;
  std::string cur;
  for (char c : s) {
    if (c == sep) { out.push_back(cur); cur.clear(); } else cur += c;
  }
  out.push_back(cur);
  return out;
}

static std::string join(const Notes& v, const char* sep = ",") {
  std::string s;
  for (size_t i = 0; i < v.size(); i++) { if (i) s += sep; s += std::to_string(v[i]); }
  return s;
}

int main(int argc, char** argv) {
  if (argc < 2) { std::fprintf(stderr, "usage: ref cases.txt\n"); return 2; }
  std::ifstream in(argv[1]);
  Corpus major(Mode::Major), minor(Mode::Minor);
  int cases = 0, fails = 0;
  auto fail = [&](const std::string& what, const std::string& want, const std::string& got) {
    if (++fails <= 12) std::printf("FAIL %s\n  want %s\n  got  %s\n", what.c_str(), want.c_str(), got.c_str());
  };
  std::string line;
  while (std::getline(in, line)) {
    if (line.empty()) continue;
    const auto f = split(line, '\t');
    cases++;
    if (f[0] == "VL") {
      Notes a, b;
      for (auto& x : split(f[1], ',')) a.push_back(std::atoi(x.c_str()));
      for (auto& x : split(f[2], ',')) b.push_back(std::atoi(x.c_str()));
      const int size = minimalVoiceLeading(a.data(), int(a.size()), b.data(), int(b.size())).size;
      if (size != std::atoi(f[3].c_str())) fail("VL " + f[1] + " -> " + f[2], f[3], std::to_string(size));
    } else if (f[0] == "RHYTHM") {
      static const char* const names[] = {"quarter", "half", "whole", "double", "quad", "varied"};
      int r = 0;
      for (int i = 0; i < 6; i++) if (f[1] == names[i]) r = i;
      const auto plan = rhythmPlan(std::atoi(f[2].c_str()), Rhythm(r), uint32_t(std::atol(f[3].c_str())));
      std::string got;
      for (size_t i = 0; i < plan.size(); i++) {
        if (i) got += " ";
        if (plan[i].repeat) got += "%";
        else for (int k = 0; k < plan[i].count; k++) got += std::to_string(plan[i].durs[k]);
      }
      if (got != f[4]) fail("RHYTHM " + f[1] + " " + f[2] + " " + f[3], f[4], got);
    } else if (f[0] == "GEN") {
      Corpus& c = f[1] == "minor" ? minor : major;
      GenParams p;
      p.mode = c.mode();
      p.method = f[2] == "circle" ? Method::Circle : f[2] == "markov-cadence" ? Method::MarkovCadence : Method::Markov;
      p.variety = f[3] == "fresh" ? Variety::Fresh : f[3] == "bold" ? Variety::Bold : Variety::Faithful;
      p.temperature = std::strtod(f[4].c_str(), nullptr);
      p.smart = std::strtod(f[5].c_str(), nullptr);
      p.seed = uint32_t(std::atol(f[6].c_str()));
      p.length = std::atoi(f[7].c_str());
      const int tonic = std::atoi(f[8].c_str());
      const Lead lead = f[9] == "strict" ? Lead::Strict : f[9] == "loose" ? Lead::Loose : Lead::None;
      static const char* const shapes[] = {"close", "open", "drop2", "drop3", "spread", "rootless", "shell"};
      Shape shape = Shape::Close;
      for (int i = 0; i < 7; i++) if (f[10] == shapes[i]) shape = Shape(i);
      const int at = std::atoi(f[11].c_str());
      const std::string tag = "GEN " + f[1] + " " + f[2] + " " + f[3] + " T" + f[4] + " S" + f[5] + " seed " + f[6] + " len " + f[7];

      const auto labels = c.generate(p);
      std::string got;
      for (size_t i = 0; i < labels.size(); i++) { if (i) got += "|"; got += c.name(labels[i]); }
      if (got != f[12]) { fail(tag + " labels", f[12], got); continue; }

      std::vector<Chord> chords;
      std::string sym;
      for (size_t i = 0; i < labels.size(); i++) {
        chords.push_back(c.realize(labels[i], tonic));
        if (i) sym += "|";
        sym += chords.back().symbol;
      }
      if (sym != f[13]) { fail(tag + " symbols", f[13], sym); continue; }

      const auto voiced = Corpus::voice(chords, lead, shape);
      std::string vs;
      for (size_t i = 0; i < voiced.size(); i++) {
        if (i) vs += " ";
        vs += join(voiced[i]) + "/" + std::to_string(36 + chords[i].rootPc);
      }
      if (vs != f[14]) { fail(tag + " voicings " + f[9] + " " + f[10], f[14], vs); continue; }

      const auto sug = c.next(tonic, labels[at], voiced[at]);
      std::string ss;
      for (size_t i = 0; i < sug.size(); i++) {
        if (i) ss += "|";
        ss += std::string(c.name(sug[i].label)) + ":" + sug[i].chord.symbol + ":" + join(sug[i].notes) + ":" +
              std::to_string(sug[i].movement) + ":" + std::to_string(sug[i].weight);
      }
      const std::string want = f.size() > 15 ? f[15] : "";
      if (ss != want) fail(tag + " next @" + f[11], want, ss);
    }
  }
  std::printf("%d cases, %d failures: %s\n", cases, fails, fails ? "FAIL" : "PASS");
  return fails ? 1 : 0;
}
