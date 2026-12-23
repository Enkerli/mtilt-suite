// ProgGenie in C++: the @enkerli/proggen generator, realization and voice
// leading, ported line for line so the same seed gives the same progression,
// the same chord symbols and the same voicings as the JS (see test/).
//
// Header-only, no allocation after construction, no hardware. The walk runs
// in double on purpose: the JS does, and matching it exactly is the point.
// Do not build this file with -fsingle-precision-constant.
//
// Not ported (yet): curation multipliers (the walk runs as if none were set),
// sections/extensions, reharm, modulation, MIDI chord input.
//
// CC0, like @enkerli/proggen.
#pragma once

#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstring>
#include <string>
#include <vector>

#include "ProgGenieTables.hpp"

namespace proggen {

enum class Mode : uint8_t { Major, Minor };
enum class Variety : uint8_t { Faithful, Fresh, Bold };
enum class Method : uint8_t { Markov, MarkovCadence, Circle };
enum class Rhythm : uint8_t { Quarter, Half, Whole, Double, Quad, Varied };
enum class Shape : uint8_t { Close, Open, Drop2, Drop3, Spread, Rootless, Shell };
enum class Lead : uint8_t { None, Loose, Strict };

inline constexpr int kBeatsPerBar = 4;
inline constexpr double kSmartOn = 0.6, kSmartDeep = 1.0;  // Progression Studio's levels

inline int mod12(int n) { return ((n % 12) + 12) % 12; }

/** mulberry32, as in generate.js. */
struct Mulberry32 {
  uint32_t a;
  explicit Mulberry32(uint32_t seed) : a(seed) {}
  double operator()() {
    a = a + 0x6d2b79f5u;
    uint32_t t = (a ^ (a >> 15)) * (1u | a);
    t = (t + ((t ^ (t >> 7)) * (61u | t))) ^ t;
    return double(t ^ (t >> 14)) / 4294967296.0;
  }
};

/** A realized chord: symbol, root and pitch classes in dictionary order. */
struct Chord {
  int label = -1;
  int rootPc = 0;
  uint8_t pcCount = 0;
  uint8_t pcs[12] = {};
  bool known = false;
  char symbol[24] = {};
};

using Notes = std::vector<int>;

/** A bar of the harmonic-rhythm plan: chord durations, or a held (repeat) bar. */
struct Bar {
  bool repeat = false;
  uint8_t count = 0;
  uint8_t durs[4] = {};
};

/** Minimal L1 (taxicab) voice leading between pitch-class sets (Tymoczko). */
struct VoiceLeading {
  int size = 0;
  int count = 0;
  int8_t from[26] = {}, to[26] = {};
};

inline int intervalClass(int a, int b) {
  const int d = mod12(b - a);
  return std::min(d, 12 - d);
}

inline VoiceLeading minimalVoiceLeading(const int* aIn, int aLen, const int* bIn, int bLen) {
  // pcSet: dedupe, sort.
  auto pcSet = [](const int* in, int len, int* out) {
    int n = 0;
    for (int i = 0; i < len; i++) {
      const int pc = mod12(in[i]);
      bool seen = false;
      for (int k = 0; k < n; k++) seen |= out[k] == pc;
      if (!seen) out[n++] = pc;
    }
    for (int i = 1; i < n; i++)  // insertion sort: n <= 12 (std::sort here trips GCC 13's -Warray-bounds)
      for (int k = i; k > 0 && out[k - 1] > out[k]; k--) std::swap(out[k - 1], out[k]);
    return n;
  };
  int a[12], b[12];
  const int m0 = pcSet(aIn, aLen, a), n0 = pcSet(bIn, bLen, b);
  VoiceLeading best;
  if (!m0 || !n0) return best;
  constexpr int kInf = 1 << 29;
  bool have = false;
  for (int r = 0; r < n0; r++) {
    int ax[13], bx[13];
    for (int i = 0; i < m0; i++) ax[i] = a[i];
    ax[m0] = a[0];
    for (int j = 0; j < n0; j++) bx[j] = b[(j + r) % n0];
    bx[n0] = bx[0];
    const int m = m0 + 1, n = n0 + 1;
    int e[13][13];
    for (int i = 0; i < m; i++) {
      for (int j = 0; j < n; j++) {
        const int d = intervalClass(ax[i], bx[j]);
        if (i == 0 && j == 0) { e[i][j] = d; continue; }
        const int up = i > 0 ? e[i - 1][j] : kInf;
        const int left = j > 0 ? e[i][j - 1] : kInf;
        const int diag = i > 0 && j > 0 ? e[i - 1][j - 1] : kInf;
        e[i][j] = d + std::min(up, std::min(left, diag));
      }
    }
    VoiceLeading c;
    int i = m - 1, j = n - 1;
    int8_t px[26], py[26];
    int np = 0;
    while (i > 0 || j > 0) {
      px[np] = int8_t(ax[i]); py[np] = int8_t(bx[j]); np++;
      const int up = i > 0 ? e[i - 1][j] : kInf;
      const int left = j > 0 ? e[i][j - 1] : kInf;
      const int diag = i > 0 && j > 0 ? e[i - 1][j - 1] : kInf;
      const int bestStep = std::min(up, std::min(left, diag));
      if (bestStep == diag) { i--; j--; }
      else if (bestStep == up) { i--; }
      else { j--; }
    }
    // pairs = [ (ax0,bx0), reversed path... ] minus the last (the duplicate)
    // → the reversed path without its first element (the (m-1,n-1) pair).
    c.count = 0;
    c.from[c.count] = int8_t(ax[0]); c.to[c.count] = int8_t(bx[0]); c.count++;
    for (int k = np - 1; k >= 1; k--) { c.from[c.count] = px[k]; c.to[c.count] = py[k]; c.count++; }
    c.size = e[m - 1][n - 1] - intervalClass(ax[0], bx[0]);
    if (!have || c.size < best.size) { best = c; have = true; }
  }
  // Sort the mapping by (from, to).
  int idx[26];
  for (int k = 0; k < best.count; k++) idx[k] = k;
  std::stable_sort(idx, idx + best.count, [&](int p, int q) {
    return best.from[p] != best.from[q] ? best.from[p] < best.from[q] : best.to[p] < best.to[q];
  });
  VoiceLeading out;
  out.size = best.size;
  out.count = best.count;
  for (int k = 0; k < best.count; k++) { out.from[k] = best.from[idx[k]]; out.to[k] = best.to[idx[k]]; }
  return out;
}

inline bool contains(const Notes& v, int x) { return std::find(v.begin(), v.end(), x) != v.end(); }

/** Unique values of `in` in first-seen order (JS `[...new Set(...)]`). */
inline Notes uniq(const Notes& in) {
  Notes out;
  for (int x : in) if (!contains(out, x)) out.push_back(x);
  return out;
}

/** voiceChord: a chord's pcs as MIDI notes in a shape (generate.js). */
inline Notes voiceChord(const Notes& pcs, int rootPc, Shape shape = Shape::Close, int base = 60) {
  const int r = mod12(rootPc);
  Notes m;
  for (int pc : pcs) m.push_back(mod12(pc));
  Notes ordered = uniq(m);
  std::stable_sort(ordered.begin(), ordered.end(),
                   [r](int a, int b) { return (a - r + 12) % 12 < (b - r + 12) % 12; });
  auto stack = [base](const Notes& list) {
    Notes notes;
    bool any = false;
    int cursor = 0;
    for (int pc : list) {
      int n = base + pc;
      while (any && n <= cursor) n += 12;
      notes.push_back(n);
      cursor = n;
      any = true;
    }
    return notes;
  };
  if (shape == Shape::Shell) {
    auto find = [&](int lo, int hi) {
      for (int pc : ordered) { const int d = (pc - r + 12) % 12; if (d >= lo && d <= hi) return pc; }
      return -1;
    };
    Notes sh{r};
    const int third = find(3, 4), seventh = find(10, 11);
    if (third >= 0) sh.push_back(third);
    if (seventh >= 0) sh.push_back(seventh);
    if (sh.size() >= 2) return stack(sh);
  }
  if (shape == Shape::Rootless && ordered.size() >= 3) {
    Notes kept;
    for (int pc : ordered) if (pc != r) kept.push_back(pc);
    ordered = kept;
  }
  Notes notes = stack(ordered);
  const size_t len = notes.size();
  if (shape == Shape::Open && len >= 3) {
    for (size_t i = 1; i < len; i += 2) notes[i] += 12;
    std::sort(notes.begin(), notes.end());
  } else if (shape == Shape::Drop2 && len >= 2) {
    notes[len - 2] -= 12;
    std::sort(notes.begin(), notes.end());
  } else if (shape == Shape::Drop3 && len >= 3) {
    notes[len - 3] -= 12;
    std::sort(notes.begin(), notes.end());
  } else if (shape == Shape::Spread && len >= 2) {
    for (size_t i = 1; i < len; i++) notes[i] += 12;
    std::sort(notes.begin(), notes.end());
  }
  return notes;
}

/** voiceLed: the minimal voicing of `toPcs` led from `fromNotes`. */
inline Notes voiceLed(const Notes& fromNotes, const Notes& toPcs) {
  Notes fm, tm;
  for (int n : fromNotes) fm.push_back(mod12(n));
  for (int pc : toPcs) tm.push_back(mod12(pc));
  const Notes fromPcs = uniq(fm), toUniq = uniq(tm);
  const VoiceLeading vl = minimalVoiceLeading(fromPcs.data(), int(fromPcs.size()), toUniq.data(), int(toUniq.size()));
  auto firstWithPc = [&](int pc) {
    for (int n : fromNotes) if (mod12(n) == pc) return n;
    return 60 + pc;
  };
  Notes notes, seenTo;
  for (int k = 0; k < vl.count; k++) {
    const int toPc = vl.to[k];
    if (contains(seenTo, toPc)) continue;
    seenTo.push_back(toPc);
    const int source = firstWithPc(vl.from[k]);
    int note = source + ((((toPc - mod12(source)) % 12) + 18) % 12) - 6;
    while (contains(notes, note)) note += 12;
    notes.push_back(note);
  }
  int center = 60;
  if (!notes.empty()) {
    double sum = 0;
    for (int n : notes) sum += n;
    center = int(std::floor(sum / double(notes.size()) + 0.5));
  }
  for (int pc : toUniq) {
    if (contains(seenTo, pc)) continue;
    seenTo.push_back(pc);
    int note = center + ((((pc - mod12(center)) % 12) + 18) % 12) - 6;
    while (contains(notes, note)) note += 12;
    notes.push_back(note);
  }
  std::sort(notes.begin(), notes.end());
  return notes;
}

/** Total voice movement: each target note to its nearest source note. */
inline int voiceMovement(const Notes& from, const Notes& to) {
  if (from.empty()) return 0;
  int s = 0;
  for (int n : to) {
    int best = 1 << 30;
    for (int m : from) best = std::min(best, std::abs(m - n));
    s += best;
  }
  return s;
}

inline Notes octaveAlign(const Notes& notes, const Notes& prev) {
  if (prev.empty() || notes.empty()) return notes;
  auto mean = [](const Notes& a) {
    double s = 0;
    for (int n : a) s += n;
    return s / double(a.size());
  };
  const double target = mean(prev);
  Notes best = notes;
  double bestD = INFINITY;
  for (int k = -2; k <= 2; k++) {
    Notes shifted = notes;
    for (int& n : shifted) n += k * 12;
    const double d = std::fabs(mean(shifted) - target);
    if (d < bestD) { bestD = d; best = shifted; }
  }
  return best;
}

/** rhythmPlan (generate.js): bars of chord durations or held bars. */
inline std::vector<Bar> rhythmPlan(int bars, Rhythm rhythm, uint32_t seed = 1) {
  std::vector<Bar> plan;
  auto durs = [](std::initializer_list<int> d) {
    Bar b;
    for (int x : d) b.durs[b.count++] = uint8_t(x);
    return b;
  };
  if (rhythm == Rhythm::Varied) {
    Mulberry32 rng(seed);
    static const uint8_t patterns[6][5] = {{1, 4}, {2, 2, 2}, {2, 2, 2}, {3, 1, 1, 2}, {3, 2, 1, 1}, {4, 1, 1, 1, 1}};
    int b = 0;
    while (b < bars) {
      if (bars - b >= 2 && rng() < 0.18) {
        plan.push_back(durs({4}));
        Bar rep; rep.repeat = true;
        plan.push_back(rep);
        b += 2;
        continue;
      }
      const uint8_t* p = patterns[int(std::floor(rng() * 6))];
      Bar bar;
      for (int i = 0; i < p[0]; i++) bar.durs[bar.count++] = p[1 + i];
      plan.push_back(bar);
      b += 1;
    }
    return plan;
  }
  static const int kBeats[] = {1, 2, 4, 8, 16, 2};
  const int per = kBeats[int(rhythm)];
  if (per <= kBeatsPerBar) {
    Bar bar;
    for (int acc = 0; acc < kBeatsPerBar; acc += per) bar.durs[bar.count++] = uint8_t(std::min(per, kBeatsPerBar - acc));
    for (int i = 0; i < bars; i++) plan.push_back(bar);
    return plan;
  }
  const int span = per / kBeatsPerBar;
  for (int i = 0; i < bars; i++) {
    if (i % span == 0) plan.push_back(durs({kBeatsPerBar}));
    else { Bar rep; rep.repeat = true; plan.push_back(rep); }
  }
  return plan;
}

inline int chordSlots(const std::vector<Bar>& plan) {
  int n = 0;
  for (const Bar& b : plan) n += b.repeat ? 0 : b.count;
  return n;
}

struct GenParams {
  Mode mode = Mode::Major;
  int length = 16;
  uint32_t seed = 1;
  Method method = Method::Markov;
  double temperature = 1;
  int startFrom = -1;  // label index, or -1 for the tonic
  Variety variety = Variety::Faithful;
  double smart = 0;
};

struct Suggestion {
  int label;
  Chord chord;
  Notes notes;
  int movement;
  int weight;
};

/** One mode's tables plus the walk, realization and suggestions over them. */
class Corpus {
 public:
  explicit Corpus(Mode mode) : mode_(mode), t_(mode == Mode::Major ? tables::kMajor : tables::kMinor) {
    hasRow_.assign(t_.labelCount, false);
    inTable_.assign(t_.labelCount, false);
    for (int k = 0; k < t_.fromCount; k++) {
      const int from = t_.fromOrder[k];
      hasRow_[from] = true;
      inTable_[from] = true;
      for (uint32_t e = t_.rowAt[from]; e < t_.rowAt[from + 1]; e++) inTable_[t_.rowTo[e]] = true;
    }
    for (int n = 0; n < tables::kNumeralCount; n++) {
      if (!std::strcmp(tables::kNumerals[n], "I")) numI_ = n;
      if (!std::strcmp(tables::kNumerals[n], "II")) numII_ = n;
      if (!std::strcmp(tables::kNumerals[n], "V")) numV_ = n;
    }
    tonic_ = startLabel();
  }

  Mode mode() const { return mode_; }
  int labelCount() const { return t_.labelCount; }
  const char* name(int label) const { return t_.labels[label].name; }
  bool hasRow(int label) const { return label >= 0 && hasRow_[label]; }
  int tonic() const { return tonic_; }

  int find(const char* name) const {
    for (int i = 0; i < t_.labelCount; i++) if (!std::strcmp(t_.labels[i].name, name)) return i;
    return -1;
  }

  /** startLabel: the mode's preferred tonic label (or the heaviest row). */
  int startLabel() const {
    static const char* const major[] = {"Imaj7", "I", "I6"};
    static const char* const minor[] = {"Im7", "Im", "Im6", "ImM7"};
    const char* const* pref = mode_ == Mode::Minor ? minor : major;
    const int n = mode_ == Mode::Minor ? 4 : 3;
    for (int i = 0; i < n; i++) { const int l = find(pref[i]); if (hasRow(l)) return l; }
    int best = -1;
    double bestMass = -1;
    for (int k = 0; k < t_.fromCount; k++) {
      const int from = t_.fromOrder[k];
      double mass = 0;
      for (uint32_t e = t_.rowAt[from]; e < t_.rowAt[from + 1]; e++) mass += t_.rowCount[e];
      if (mass > bestMass) { best = from; bestMass = mass; }
    }
    return best;
  }

  /** generateLabels: markov walk, markov + cadence, or the circle of fifths. */
  std::vector<int> generate(const GenParams& p) {
    if (p.method == Method::Circle) return circle(p.length);
    std::vector<int> labels = walk(p);
    if (p.method == Method::MarkovCadence) applyCadence(labels);
    return labels;
  }

  /** realizeLabel in a key (tonic index into kTonics[mode]). */
  Chord realize(int label, int tonicIndex) const {
    Chord c;
    const tables::Label& L = t_.labels[label];
    c.label = label;
    c.known = L.known;
    c.rootPc = mod12(tonicIndex + numeralOffset(L.numeral));
    c.pcCount = L.pcsLen;
    for (int i = 0; i < L.pcsLen; i++) c.pcs[i] = uint8_t(mod12(c.rootPc + tables::kPcs[L.pcsAt + i]));
    std::snprintf(c.symbol, sizeof c.symbol, "%s%s", t_.spell[tonicIndex * tables::kNumeralCount + L.numeral], L.suffix);
    return c;
  }

  static Notes pcsOf(const Chord& c) { return Notes(c.pcs, c.pcs + c.pcCount); }

  /** voiceProgression: voicings for realized chords. Bass is 36 + root. */
  static std::vector<Notes> voice(const std::vector<Chord>& chords, Lead lead, Shape shape) {
    std::vector<Notes> out;
    for (const Chord& c : chords) {
      Notes notes;
      if (lead == Lead::Strict && !out.empty()) notes = voiceLed(out.back(), pcsOf(c));
      else {
        notes = voiceChord(pcsOf(c), c.rootPc, shape);
        if (lead == Lead::Loose && !out.empty()) notes = octaveAlign(notes, out.back());
      }
      out.push_back(notes);
    }
    return out;
  }

  /** nextChordSuggestions: the corpus row's top followers, voice-led. */
  std::vector<Suggestion> next(int tonicIndex, int lastLabel, const Notes& lastVoicing, int max = 6) const {
    std::vector<Suggestion> out;
    if (!hasRow(lastLabel) || t_.rowAt[lastLabel] == t_.rowAt[lastLabel + 1]) return out;
    std::vector<uint32_t> order;
    for (uint32_t e = t_.rowAt[lastLabel]; e < t_.rowAt[lastLabel + 1]; e++) order.push_back(e);
    std::stable_sort(order.begin(), order.end(), [&](uint32_t a, uint32_t b) { return t_.rowCount[a] > t_.rowCount[b]; });
    if (order.size() > 16) order.resize(16);
    std::vector<int> seen;
    for (uint32_t e : order) {
      const int label = t_.rowTo[e];
      if (label == lastLabel || std::find(seen.begin(), seen.end(), label) != seen.end()) continue;
      seen.push_back(label);
      Suggestion s{label, realize(label, tonicIndex), {}, 0, t_.rowCount[e]};
      s.notes = lastVoicing.empty() ? voiceChord(pcsOf(s.chord), s.chord.rootPc, Shape::Close) : voiceLed(lastVoicing, pcsOf(s.chord));
      s.movement = voiceMovement(lastVoicing, s.notes);
      out.push_back(s);
    }
    std::stable_sort(out.begin(), out.end(), [](const Suggestion& a, const Suggestion& b) { return a.weight > b.weight; });
    if (int(out.size()) > max) out.resize(max);
    return out;
  }

  int numeralOf(int label) const { return t_.labels[label].numeral; }

  /** Semitones of a numeral above the tonic in this mode's frame. */
  int numeralOffset(int numeral) const {
    static const int kMajor[] = {0, 2, 4, 5, 7, 9, 11}, kMinor[] = {0, 2, 3, 5, 7, 8, 10};
    const char* s = tables::kNumerals[numeral];
    int alt = 0;
    // Prefixes: ♭ E2 99 AD, ♯ E2 99 AF, 𝄪 F0 9D 84 AA, 𝄫 F0 9D 84 AB, b, #.
    for (;;) {
      if (!std::strncmp(s, "\xE2\x99\xAD", 3)) { alt -= 1; s += 3; }
      else if (!std::strncmp(s, "\xE2\x99\xAF", 3)) { alt += 1; s += 3; }
      else if (!std::strncmp(s, "\xF0\x9D\x84\xAA", 4)) { alt += 2; s += 4; }
      else if (!std::strncmp(s, "\xF0\x9D\x84\xAB", 4)) { alt -= 2; s += 4; }
      else if (*s == 'b') { alt -= 1; s++; }
      else if (*s == '#') { alt += 1; s++; }
      else break;
    }
    static const char* const romans[] = {"I", "II", "III", "IV", "V", "VI", "VII"};
    int degree = 0;
    for (int d = 0; d < 7; d++) if (!std::strcmp(s, romans[d])) degree = d;
    return (mode_ == Mode::Major ? kMajor : kMinor)[degree] + alt;
  }

 private:
  struct Entry { uint16_t to; double w; };

  int rowFind(int label, int to) const {
    for (uint32_t e = t_.rowAt[label]; e < t_.rowAt[label + 1]; e++) if (t_.rowTo[e] == to) return int(t_.rowCount[e]);
    return -1;
  }

  int context(int prev2, int cur) const {
    int lo = 0, hi = t_.ctxCount - 1;
    while (lo <= hi) {
      const int mid = (lo + hi) / 2;
      const int a = t_.ctxPrev2[mid], b = t_.ctxCur[mid];
      if (a == prev2 && b == cur) return mid;
      if (a < prev2 || (a == prev2 && b < cur)) lo = mid + 1; else hi = mid - 1;
    }
    return -1;
  }

  std::vector<int> walk(const GenParams& p) {
    Mulberry32 rng(p.seed);
    const int tonic = tonic_;
    const int start = p.startFrom >= 0 ? p.startFrom : tonic;
    std::vector<int> labels{start};
    int current = start;
    struct V { double repeat, ret, cadence; };
    static const V kFresh{0.04, 0.5, 0.55}, kBold{0.02, 0.3, 0.3};
    const V* v = p.variety == Variety::Fresh ? &kFresh : p.variety == Variety::Bold ? &kBold : nullptr;
    while (int(labels.size()) < p.length) {
      if (hasRow(current)) {
        row_.clear();
        for (uint32_t e = t_.rowAt[current]; e < t_.rowAt[current + 1]; e++) row_.push_back({t_.rowTo[e], double(t_.rowCount[e])});
        const int prev2 = labels.size() >= 2 ? labels[labels.size() - 2] : -1;
        if (p.smart > 0 && prev2 >= 0) {
          const int ctx = context(prev2, current);
          if (ctx >= 0) blend(ctx, p.smart);
        }
        if (v) applyVariety(current, prev2, *v);
        current = pick(rng, p.temperature);
      } else {
        current = tonic;
      }
      labels.push_back(current);
    }
    return labels;
  }

  void blend(int ctx, double strength) {
    double total1 = 0, total2 = 0;
    for (const Entry& e : row_) total1 = total1 + e.w;
    for (uint32_t k = t_.ctxAt[ctx]; k < t_.ctxAt[ctx + 1]; k++) total2 = total2 + t_.triCount[k];
    if (total1 == 0 || total2 == 0) return;
    const double K = 8;
    const double lambda = strength * (total2 / (total2 + K));
    for (Entry& e : row_) e.w = (1 - lambda) * e.w;
    for (uint32_t k = t_.ctxAt[ctx]; k < t_.ctxAt[ctx + 1]; k++) {
      const double add = lambda * total1 * (double(t_.triCount[k]) / total2);
      bool found = false;
      for (Entry& e : row_) if (e.to == t_.triTo[k]) { e.w = e.w + add; found = true; break; }
      if (!found) row_.push_back({t_.triTo[k], 0 + add});
    }
  }

  template <class V>
  void applyVariety(int current, int prev2, const V& v) {
    const int curNumeral = numeralOf(current);
    const int prevNumeral = prev2 >= 0 ? numeralOf(prev2) : -1;
    for (Entry& e : row_) {
      const int toNumeral = numeralOf(e.to);
      double f = 1;
      if (e.to == current) f *= v.repeat;
      if (prev2 >= 0 && e.to == prev2) f *= v.ret;
      if (curNumeral == numV_ && toNumeral == numI_) f *= v.cadence;
      if (prevNumeral == numII_ && curNumeral == numV_ && toNumeral == numI_) f *= v.cadence;
      if (f != 1) e.w = e.w * f;
    }
  }

  int pick(Mulberry32& rng, double temperature) {
    const double inv = 1 / std::max(0.01, temperature);
    double total = 0;
    weights_.clear();
    for (const Entry& e : row_) {
      const double w = temperature == 1 ? e.w : std::pow(e.w, inv);
      total += w;
      weights_.push_back(w);
    }
    double r = rng() * total;
    for (size_t i = 0; i < row_.size(); i++) {
      r -= weights_[i];
      if (r <= 0) return row_[i].to;
    }
    return row_[0].to;
  }

  int commonPredecessor(int target) const {
    int best = -1, bestCount = -1;
    for (int k = 0; k < t_.fromCount; k++) {
      const int from = t_.fromOrder[k];
      const int n = rowFind(from, target);
      if (n >= 0 && from != target && n > bestCount) { best = from; bestCount = n; }
    }
    return best;
  }

  void applyCadence(std::vector<int>& labels) const {
    const size_t n = labels.size();
    if (n < 2) return;
    const int pre = commonPredecessor(tonic_);
    if (pre < 0) return;
    labels[n - 2] = pre;
    labels[n - 1] = tonic_;
    if (n >= 3 && labels[n - 3] == pre) labels[n - 3] = tonic_;
  }

  int commonLabelForNumeral(const char* numeral) const {
    // labelMass: every label's outgoing + incoming counts, in insertion order
    // (= label index order for labels that appear in the transitions).
    std::vector<double> mass(t_.labelCount, 0);
    for (int k = 0; k < t_.fromCount; k++) {
      const int from = t_.fromOrder[k];
      for (uint32_t e = t_.rowAt[from]; e < t_.rowAt[from + 1]; e++) {
        mass[from] += t_.rowCount[e];
        mass[t_.rowTo[e]] += t_.rowCount[e];
      }
    }
    int best = -1;
    double bestMass = -1;
    for (int l = 0; l < t_.labelCount; l++) {
      if (!inTable_[l]) continue;
      if (!std::strcmp(tables::kNumerals[t_.labels[l].numeral], numeral) && mass[l] > bestMass) { best = l; bestMass = mass[l]; }
    }
    return best;
  }

  std::vector<int> circle(int length) const {
    static const char* const kCycle[] = {"I", "IV", "VII", "III", "VI", "II", "V"};
    std::vector<int> labels;
    for (int i = 0; i < length - 1; i++) labels.push_back(commonLabelForNumeral(kCycle[i % 7]));
    labels.push_back(tonic_);
    return labels;
  }

  Mode mode_;
  const tables::Mode& t_;
  std::vector<bool> hasRow_, inTable_;
  int numI_ = -1, numII_ = -1, numV_ = -1;
  int tonic_ = -1;
  std::vector<Entry> row_;
  std::vector<double> weights_;
};

}  // namespace proggen
