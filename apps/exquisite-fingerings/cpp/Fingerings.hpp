// SPDX-License-Identifier: CC0-1.0
// Exquisite Fingerings in C++: the Exquis grid in intervals mode (src/core/grid.js) and the fingering suggestions
// (src/analysis/fingering-synthesizer.js) as the app makes them with no handprints, note for note: the same pads,
// the same fingers, the same scores in the same order (test/check.mjs compares them). Header-only C++17, no
// allocation beyond std::vector, for the Cardenza firmware and anything else.
//
// The grid: 11 rows bottom to top, 6 pads on even rows and 5 on odd ones, odd rows offset half a pad right. Along a
// row each pad is a semitone up; up-right (NE) a major third, up-left (NW) a minor third. Pad (row, col) sounds
// baseMidi + kRowStart[row] + col.
#pragma once

#include <algorithm>
#include <cmath>
#include <vector>

namespace fingerings {

constexpr int kRows = 11;
constexpr int kRowStart[kRows] = {0, 4, 7, 11, 14, 18, 21, 25, 28, 32, 35};
constexpr double kHexW = 38, kHexH = 33, kPadding = 48;

inline int rowLength(int row) { return row % 2 == 0 ? 6 : 5; }
inline int padIndex(int row, int col) { return kRowStart[row] + col; }
inline int midiNote(int row, int col, int baseMidi = 48) { return baseMidi + padIndex(row, col); }
inline int pitchClass(int midi) { return ((midi % 12) + 12) % 12; }

/** getCellCenter, portrait: x right, y down, row 0 at the bottom. */
inline void cellCenter(int row, int col, double& x, double& y) {
  x = col * kHexW + (row % 2 ? kHexW / 2 : 0) + kPadding;
  y = (kRows - 1 - row) * kHexH + kPadding;
}

/** getGridDistance: euclidean distance between pad centres, in pad widths. */
inline double gridDistance(int row1, int col1, int row2, int col2) {
  double x1, y1, x2, y2;
  cellCenter(row1, col1, x1, y1);
  cellCenter(row2, col2, x2, y2);
  return std::sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1)) / kHexW;
}

enum class Hand { Left, Right };

struct Position {
  int row = 0, col = 0, padIndex = 0, midiNote = 0, pc = 0;
  int finger = 0;   // 1 thumb .. 5 little finger
};

struct Fingering {
  Hand hand = Hand::Right;
  int baseMidi = 48;
  std::vector<Position> positions;   // in finger order
  double score = 0;
};

/** findPadCombinations: one pad per pitch class (the first three of each, row by row, as the app limits them), in the
 *  target's order, its repeats once; rows 0..maxRow. */
inline std::vector<std::vector<Position>> padCombinations(const std::vector<int>& targetPcs, int baseMidi = 48, int maxRow = 5) {
  std::vector<int> keys;   // a Map's keys: insertion order, repeats once
  for (int pc : targetPcs)
    if (std::find(keys.begin(), keys.end(), pc) == keys.end()) keys.push_back(pc);
  std::vector<std::vector<Position>> pads(keys.size());
  for (int row = 0; row <= maxRow; row++)
    for (int col = 0; col < rowLength(row); col++) {
      Position p;
      p.row = row;
      p.col = col;
      p.padIndex = padIndex(row, col);
      p.midiNote = baseMidi + p.padIndex;
      p.pc = pitchClass(p.midiNote);
      for (size_t k = 0; k < keys.size(); k++)
        if (keys[k] == p.pc) pads[k].push_back(p);
    }
  for (auto& list : pads)
    if (list.size() > 3) list.resize(3);
  std::vector<std::vector<Position>> out;
  std::vector<Position> current;
  // generateCombos, depth first
  struct Walk {
    const std::vector<std::vector<Position>>& pads;
    std::vector<std::vector<Position>>& out;
    std::vector<Position>& current;
    void operator()(size_t index) {
      if (index == pads.size()) { out.push_back(current); return; }
      for (const Position& pad : pads[index]) {
        current.push_back(pad);
        (*this)(index + 1);
        current.pop_back();
      }
    }
  } walk{pads, out, current};
  walk(0);
  return out;
}

/** assignFingers with no handprints: five pads at most (the first five), lower rows first, then from the thumb's side
 *  (left to right for the right hand, right to left for the left), fingers 1, 2, 3... */
inline std::vector<Position> assignFingers(std::vector<Position> pads, Hand hand) {
  if (pads.size() > 5) pads.resize(5);
  std::stable_sort(pads.begin(), pads.end(), [hand](const Position& a, const Position& b) {
    if (a.row != b.row) return a.row < b.row;
    return hand == Hand::Right ? a.col < b.col : b.col < a.col;
  });
  for (size_t i = 0; i < pads.size(); i++) pads[i].finger = static_cast<int>(i) + 1;
  return pads;
}

/** calculateSpan: the widest distance between two of the fingering's pads. */
inline double span(const std::vector<Position>& positions) {
  double widest = 0;
  for (size_t i = 0; i < positions.size(); i++)
    for (size_t j = i + 1; j < positions.size(); j++)
      widest = std::max(widest, gridDistance(positions[i].row, positions[i].col, positions[j].row, positions[j].col));
  return widest;
}

/** scoreFingering with no handprints: 50, compact spans up (under 1.5 pads +10, up to 3 +5, over 4 -20), low rows
 *  up (10 - 2 x the mean row, when positive), kept within 0..100. */
inline double score(const std::vector<Position>& positions) {
  double s = 50;
  const double w = span(positions);
  if (w < 1.5) s += 10;
  else if (w <= 3.0) s += 5;
  else if (w > 4.0) s -= 20;
  double sum = 0;
  for (const Position& p : positions) sum += p.row;
  const double avgRow = sum / positions.size();
  s += std::max<double>(0, 10 - avgRow * 2);
  return std::min<double>(100, std::max<double>(0, s));
}

/** synthesizeFingerings with no handprints: every combination fingered and scored, best first (ties in combination
 *  order), the first `maxSuggestions`. None for no pitch classes (where the app would score one empty fingering NaN). */
inline std::vector<Fingering> suggest(const std::vector<int>& targetPcs, int baseMidi = 48, Hand hand = Hand::Right,
                                      int maxSuggestions = 5) {
  std::vector<Fingering> out;
  if (targetPcs.empty() || maxSuggestions <= 0) return out;
  for (auto& combo : padCombinations(targetPcs, baseMidi)) {
    Fingering f;
    f.hand = hand;
    f.baseMidi = baseMidi;
    f.positions = assignFingers(std::move(combo), hand);
    f.score = score(f.positions);
    out.push_back(std::move(f));
  }
  std::stable_sort(out.begin(), out.end(), [](const Fingering& a, const Fingering& b) { return a.score > b.score; });
  if (static_cast<int>(out.size()) > maxSuggestions) out.resize(maxSuggestions);
  return out;
}

}  // namespace fingerings
