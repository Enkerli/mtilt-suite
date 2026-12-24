// SPDX-License-Identifier: CC0-1.0
// Reads cases from stdin, one a line: baseMidi hand(L|R) maxSuggestions pc..., and prints each case's suggestions
// on one line: score row,col,finger,midi ... ; ... (test/check.mjs compares them with the app's).
#include <cstdio>
#include <iostream>
#include <sstream>
#include <string>

#include "../Fingerings.hpp"

int main() {
  std::string line;
  while (std::getline(std::cin, line)) {
    std::istringstream in(line);
    int base = 48, max = 5;
    char hand = 'R';
    in >> base >> hand >> max;
    std::vector<int> pcs;
    for (int pc; in >> pc;) pcs.push_back(pc);
    const auto list = fingerings::suggest(pcs, base, hand == 'L' ? fingerings::Hand::Left : fingerings::Hand::Right, max);
    std::string out;
    char buffer[64];
    for (const auto& f : list) {
      std::snprintf(buffer, sizeof buffer, "%s%.17g", out.empty() ? "" : " ; ", f.score);
      out += buffer;
      for (const auto& p : f.positions) {
        std::snprintf(buffer, sizeof buffer, " %d,%d,%d,%d", p.row, p.col, p.finger, p.midiNote);
        out += buffer;
      }
    }
    std::printf("%s\n", out.c_str());
  }
  return 0;
}
