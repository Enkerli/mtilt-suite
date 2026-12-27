// SPDX-License-Identifier: CC0-1.0
// The C++ side of check.mjs: reads cases on stdin, prints one line per result.
//
//   chord <token>                                  → chord <symbol>|<rootPc>|<pcs> or chord null
//   frames <beatsPerBar> <bars> <bar notation>     → frames [[start,end,"symbol","pcs"],…]
//   live <mode>                                    (starts a session)
//   bar <index> <num> <den> <n> <s l p v c>×n <learn over>  → bar 1|0
//   take <seed> <pass> <variation> <morph> <wander> <rounds> <bars> <channel> <progression>
//                                                  → take [lengthQ,[[s,l,p,v,c],…]] or take null
#include <cstdio>
#include <iostream>
#include <sstream>

#include "../Learner.hpp"

using namespace learner;

static std::string num(double x) {
  char b[40];
  std::snprintf(b, sizeof b, "%.17g", x);
  return b;
}

static std::string json(const std::string& s) {
  std::string o = "\"";
  for (char c : s) {
    if (c == '"' || c == '\\') o += '\\';
    o += c;
  }
  return o + "\"";
}

static std::string pcsText(const std::vector<int>& pcs) {
  std::string o;
  for (size_t i = 0; i < pcs.size(); i++) o += (i ? "," : "") + std::to_string(pcs[i]);
  return o;
}

static std::string restOf(std::istringstream& in) {
  std::string rest;
  std::getline(in, rest);
  return text::trim(rest);
}

int main() {
  std::string line;
  LiveSession session;
  while (std::getline(std::cin, line)) {
    std::istringstream in(line);
    std::string cmd;
    in >> cmd;
    if (cmd == "chord") {
      const std::string token = line.substr(6);
      Chord c;
      if (parseChordToken(token, c)) std::cout << "chord " << c.symbol << "|" << c.rootPc << "|" << pcsText(c.pcs) << "\n";
      else std::cout << "chord null\n";
    } else if (cmd == "frames") {
      double bpb;
      int bars;
      in >> bpb >> bars;
      const auto f = framesFromLeadsheet(restOf(in), 480, bpb, bars);
      std::cout << "frames [";
      for (size_t i = 0; i < f.size(); i++)
        std::cout << (i ? "," : "") << "[" << num(f[i].start) << "," << num(f[i].end) << "," << json(f[i].chord.symbol) << ","
                  << json(pcsText(f[i].chord.pcs)) << "]";
      std::cout << "]\n";
    } else if (cmd == "live") {
      std::string m;
      in >> m;
      session = LiveSession{};
      session.mode = m == "bass" ? Mode::Bass : m == "drums" ? Mode::Drums : m == "melody" ? Mode::Melody : Mode::Comping;
    } else if (cmd == "bar") {
      CapturedBar bar;
      int n;
      in >> bar.index >> bar.num >> bar.den >> n;
      for (int i = 0; i < n; i++) {
        CapturedNote c;
        in >> c.start >> c.len >> c.pitch >> c.vel >> c.ch;
        bar.notes.push_back(c);
      }
      std::cout << "bar " << (session.learnBar(bar, restOf(in)) ? 1 : 0) << "\n";
    } else if (cmd == "take") {
      TakeOptions o;
      in >> o.seed >> o.pass >> o.variation >> o.morph >> o.wander >> o.rounds >> o.bars >> o.channel;
      o.progression = restOf(in);
      LoopClip loop;
      if (!session.take(o, loop)) { std::cout << "take null\n"; continue; }
      std::cout << "take [" << num(loop.lengthQ) << ",[";
      for (size_t i = 0; i < loop.notes.size(); i++) {
        const auto& n = loop.notes[i];
        std::cout << (i ? "," : "") << "[" << num(n.start) << "," << num(n.len) << "," << n.pitch << "," << n.vel << "," << n.ch << "]";
      }
      std::cout << "]]\n";
    }
  }
  return 0;
}
