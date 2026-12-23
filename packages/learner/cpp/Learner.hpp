// SPDX-License-Identifier: CC0-1.0
//
// Learner.hpp: the suite's groove learner (@enkerli/learner) in C++, for
// hosts without JavaScript (the Cardenza firmware first).
//
// A port of packages/learner/src: harmony.ts, cells.ts, model.ts,
// generate.ts, realize.ts and the parts of live.ts a device needs, plus the
// bar-notation chord reader from @enkerli/theory (leadsheet.ts,
// chordSymbol.ts) over tables generated from the theory package
// (LearnerChordTables.hpp, tools/export_tables.mjs).
//
// Same inputs, same take: test/check.mjs runs the TypeScript and this file on
// the same cases and compares every note. JS semantics kept on purpose:
// Math.round is floor(x + 0.5), sorts are stable, Set iteration is insertion
// order, and the random stream is the suite's mulberry32 morpher.
//
// Not ported: chord DETECTION (a live bar is always learned over chords
// given to it here: the device knows its own progression), the chord
// channel, MIDI files, model JSON, traces and spelling.
#pragma once

#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstring>
#include <limits>
#include <map>
#include <string>
#include <unordered_map>
#include <vector>

#include "LearnerChordTables.hpp"

namespace learner {

inline double jsRound(double x) { return std::floor(x + 0.5); }
inline int mod12(int n) { return ((n % 12) + 12) % 12; }

// ─── Chords ─────────────────────────────────────────────────────────────

struct Chord {
  std::string symbol;   // display symbol, e.g. "B♭7"; compared to spot a change
  int rootPc = 0;
  std::vector<int> pcs; // root first, the theory package's order
};

struct ChordSpan {
  double start = 0, end = 0;
  Chord chord;
};

struct Meter {
  int numerator = 4, denominator = 4;
};

namespace text {

inline constexpr const char* kSharp = "\xE2\x99\xAF";        // ♯
inline constexpr const char* kFlat = "\xE2\x99\xAD";         // ♭
inline constexpr const char* kDSharp = "\xF0\x9D\x84\xAA";   // 𝄪
inline constexpr const char* kDFlat = "\xF0\x9D\x84\xAB";    // 𝄫
inline constexpr const char* kDelta = "\xCE\x94";            // Δ (Greek)
inline constexpr const char* kIncrement = "\xE2\x88\x86";    // ∆ (the maj7 glyph)

inline bool at(const std::string& s, size_t pos, const char* p) {
  const size_t n = std::strlen(p);
  return pos + n <= s.size() && s.compare(pos, n, p) == 0;
}

inline std::string replaceAll(const std::string& s, const char* from, const char* to) {
  const size_t n = std::strlen(from);
  std::string out;
  size_t i = 0;
  while (i < s.size()) {
    if (at(s, i, from)) { out += to; i += n; }
    else out += s[i++];
  }
  return out;
}

inline bool isSpace(char c) { return c == ' ' || c == '\t' || c == '\n' || c == '\r' || c == '\f' || c == '\v'; }

inline std::string trim(const std::string& s) {
  size_t a = 0, b = s.size();
  while (a < b && isSpace(s[a])) a++;
  while (b > a && isSpace(s[b - 1])) b--;
  return s.substr(a, b - a);
}

// String.prototype.toLowerCase for what chord suffixes hold: ASCII, Δ and Ø.
inline std::string jsLower(const std::string& s) {
  std::string out;
  for (size_t i = 0; i < s.size(); i++) {
    const unsigned char c = (unsigned char)s[i];
    if (c >= 'A' && c <= 'Z') out += char(c + 32);
    else if (c == 0xCE && i + 1 < s.size() && (unsigned char)s[i + 1] == 0x94) { out += "\xCE\xB4"; i++; }
    else if (c == 0xC3 && i + 1 < s.size() && (unsigned char)s[i + 1] == 0x98) { out += "\xC3\xB8"; i++; }
    else out += char(c);
  }
  return out;
}

inline std::string asciiUpper(const std::string& s) {
  std::string out = s;
  for (char& c : out) if (c >= 'a' && c <= 'z') c = char(c - 32);
  return out;
}

/** ## → 𝄪, bb → 𝄫, # → ♯, b → ♭ (leadsheet.ts normalizeAccidentals). */
inline std::string normalizeAccidentals(const std::string& s) {
  return replaceAll(replaceAll(replaceAll(replaceAll(s, "##", kDSharp), "bb", kDFlat), "#", kSharp), "b", kFlat);
}

inline std::string toAsciiAccidentals(const std::string& s) {
  return replaceAll(replaceAll(replaceAll(replaceAll(s, kDSharp, "##"), kDFlat, "bb"), kSharp, "#"), kFlat, "b");
}

/** Strip parenthesized groups: "7(∆7,9)" → "7". */
inline std::string stripParens(const std::string& s) {
  std::string out;
  size_t i = 0;
  while (i < s.size()) {
    if (s[i] == '(') {
      const size_t close = s.find(')', i + 1);
      if (close != std::string::npos) { i = close + 1; continue; }
    }
    out += s[i++];
  }
  return out;
}

} // namespace text

// ─── Spelled notes (spelling.ts) ────────────────────────────────────────

struct Spelled {
  int letter = 0;      // 0 = C … 6 = B
  int alteration = 0;
};

inline constexpr int kLetterPcs[7] = {0, 2, 4, 5, 7, 9, 11};
inline constexpr const char* kLetters = "CDEFGAB";

inline bool parseSpelled(const std::string& name, Spelled& out) {
  const std::string s = text::trim(name);
  if (s.empty()) return false;
  char c = s[0];
  if (c >= 'a' && c <= 'z') c = char(c - 32);
  const char* p = std::strchr(kLetters, c);
  if (c < 'A' || c > 'G' || !p) return false;
  int alt = 0;
  size_t i = 1;
  while (i < s.size()) {
    if (s[i] == '#') { alt += 1; i++; }
    else if (s[i] == 'b') { alt -= 1; i++; }
    else if (s[i] == 'x') { alt += 2; i++; }
    else if (text::at(s, i, text::kSharp)) { alt += 1; i += 3; }
    else if (text::at(s, i, text::kFlat)) { alt -= 1; i += 3; }
    else if (text::at(s, i, text::kDSharp)) { alt += 2; i += 4; }
    else if (text::at(s, i, text::kDFlat)) { alt -= 2; i += 4; }
    else return false;
  }
  out.letter = int(p - kLetters);
  out.alteration = alt;
  return true;
}

inline int spelledToPc(const Spelled& n) { return mod12(kLetterPcs[n.letter] + n.alteration); }

inline std::string formatSpelled(const Spelled& n) {
  std::string acc;
  int alt = n.alteration;
  while (alt >= 2) { acc += text::kDSharp; alt -= 2; }
  while (alt <= -2) { acc += text::kDFlat; alt += 2; }
  if (alt == 1) acc = std::string(text::kSharp) + acc;
  if (alt == -1) acc = std::string(text::kFlat) + acc;
  return std::string(1, kLetters[n.letter]) + acc;
}

// ─── Chord symbols (chordSymbol.ts, leadsheet.ts) ───────────────────────

namespace detail {

inline int suffixLookup(const std::string& s) {
  int lo = 0, hi = tables::kSuffixCount - 1;
  while (lo <= hi) {
    const int mid = (lo + hi) / 2;
    const int c = std::strcmp(tables::kSuffixes[mid].text, s.c_str());
    if (c == 0) return tables::kSuffixes[mid].quality;
    if (c < 0) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}

inline void addUnique(std::vector<std::string>& v, const std::string& s) {
  if (std::find(v.begin(), v.end(), s) == v.end()) v.push_back(s);
}

inline std::string foldMinor(const std::string& base) {
  std::string s = base;
  // ^min(?=$|[^a-z]) → m
  if (s.compare(0, 3, "min") == 0 && (s.size() == 3 || !(s[3] >= 'a' && s[3] <= 'z'))) s = "m" + s.substr(3);
  // ^mi(?=[0-9#♯b♭MΔ∆]) → m
  if (s.size() > 2 && s.compare(0, 2, "mi") == 0) {
    const char n = s[2];
    if ((n >= '0' && n <= '9') || n == '#' || n == 'b' || n == 'M' || text::at(s, 2, text::kSharp)
        || text::at(s, 2, text::kFlat) || text::at(s, 2, text::kDelta) || text::at(s, 2, text::kIncrement))
      s = "m" + s.substr(2);
  }
  return s;
}

} // namespace detail

/** qualityKeyForSuffix: the quality's index in tables::kQualities, or −1. */
inline int qualityForSuffix(const std::string& suffix) {
  std::vector<std::string> out;
  detail::addUnique(out, suffix);
  detail::addUnique(out, text::jsLower(suffix));
  const std::string ascii = text::replaceAll(text::toAsciiAccidentals(suffix), text::kDelta, text::kIncrement);
  detail::addUnique(out, ascii);
  detail::addUnique(out, text::jsLower(ascii));
  const std::vector<std::string> bases = out;
  for (const std::string& b : bases) {
    const std::string f = detail::foldMinor(b);
    if (f != b) detail::addUnique(out, f);
  }
  for (const std::string& v : out) {
    const int q = detail::suffixLookup(v);
    if (q >= 0) return q;
  }
  return -1;
}

/** leadsheet.ts resolveQuality: the suffix as written, ASCII, then without parentheses. */
inline int resolveQuality(const std::string& suffix) {
  const std::string ascii = text::toAsciiAccidentals(suffix);
  int q = qualityForSuffix(suffix);
  if (q < 0) q = qualityForSuffix(ascii);
  if (q < 0) q = qualityForSuffix(text::stripParens(suffix));
  if (q < 0) q = qualityForSuffix(text::stripParens(ascii));
  return q;
}

/** realizeChord: an unknown quality sounds as the bare root, never dropped. */
inline Chord realizeChord(const std::string& rootName, const std::string& suffix, const std::string& bass) {
  Spelled sp;
  const int rootPc = parseSpelled(rootName, sp) ? spelledToPc(sp) : 0;
  const int q = resolveQuality(suffix);
  Chord c;
  c.rootPc = rootPc;
  if (q >= 0) {
    const auto& Q = tables::kQualities[q];
    for (int i = 0; i < Q.count; i++) c.pcs.push_back(mod12(rootPc + Q.pcs[i]));
  } else {
    c.pcs.push_back(rootPc);
  }
  c.symbol = rootName + suffix + (bass.empty() ? "" : "/" + bass);
  return c;
}

inline bool isNoChord(const std::string& s) {
  const std::string u = text::asciiUpper(text::trim(s));
  return u == "NC" || u == "N.C." || u == "N.C" || u == "X";
}

/**
 * One bar-notation token → a chord. Absolute symbols ("B♭7♯9", "Dm7/G"), and
 * Roman numerals in C major ("IIm7", "♭VII", "vi"), as parseLeadsheet reads
 * them with its default key. False for what it would drop.
 */
inline bool parseChordToken(const std::string& token, Chord& out) {
  // Roman numeral: optional accidentals, a run of I/V letters, the rest a suffix.
  const size_t slash = token.rfind('/');
  const bool hasSlash = slash != std::string::npos && slash > 0;
  const std::string head = hasSlash ? token.substr(0, slash) : token;
  {
    size_t p = 0;
    int alt = 0;
    while (p < head.size()) {
      if (head[p] == 'b') { alt -= 1; p++; }
      else if (head[p] == '#') { alt += 1; p++; }
      else if (text::at(head, p, text::kFlat)) { alt -= 1; p += 3; }
      else if (text::at(head, p, text::kSharp)) { alt += 1; p += 3; }
      else if (text::at(head, p, text::kDFlat)) { alt -= 2; p += 4; }
      else if (text::at(head, p, text::kDSharp)) { alt += 2; p += 4; }
      else break;
    }
    size_t r = p;
    while (r < head.size() && (head[r] == 'I' || head[r] == 'i' || head[r] == 'V' || head[r] == 'v')) r++;
    if (r > p) {
      const std::string run = head.substr(p, r - p);
      const std::string upper = text::asciiUpper(run);
      static const char* const kRomans[7] = {"I", "II", "III", "IV", "V", "VI", "VII"};
      int degree = 0;
      for (int i = 0; i < 7; i++) if (upper == kRomans[i]) degree = i + 1;
      if (degree) {
        std::string suffix = text::normalizeAccidentals(head.substr(r));
        if (upper != run) { // any lowercase letter: minor
          static const char* const kPrefixes[] = {"min", "maj", "Maj", "M", "dim", "\xC2\xB0", "aug", "+", "sus", "\xC3\xB8", "h"};
          bool explicitQuality = suffix.compare(0, 1, "m") == 0 && suffix.compare(0, 3, "maj") != 0;
          for (const char* pre : kPrefixes) if (text::at(suffix, 0, pre)) explicitQuality = true;
          if (suffix.empty()) suffix = "m";
          else if (!explicitQuality) suffix = "m" + suffix;
        }
        Spelled root{degree - 1, alt}; // C major: every degree's natural letter
        const std::string bass = hasSlash ? text::normalizeAccidentals(token.substr(slash + 1)) : "";
        out = realizeChord(formatSpelled(root), suffix, bass);
        return true;
      }
    }
  }
  // Absolute symbol.
  const std::string symbol = text::trim(token);
  if (symbol.empty() || isNoChord(symbol)) return false;
  const char c0 = symbol[0];
  if (!((c0 >= 'A' && c0 <= 'G') || (c0 >= 'a' && c0 <= 'g'))) return false;
  size_t len = 1;
  static const char* const kAcc[] = {text::kDSharp, text::kDFlat, "##", "bb", "\xE2\x99\xAF\xE2\x99\xAF",
                                     "\xE2\x99\xAD\xE2\x99\xAD", "#", text::kSharp, "b", text::kFlat};
  for (const char* a : kAcc) if (text::at(symbol, 1, a)) { len += std::strlen(a); break; }
  Spelled root;
  if (!parseSpelled(symbol.substr(0, len), root)) return false;
  std::string rest = symbol.substr(len);
  std::string bassName;
  const size_t bs = rest.rfind('/');
  if (bs != std::string::npos) {
    Spelled bass;
    if (parseSpelled(rest.substr(bs + 1), bass)) {
      bassName = formatSpelled(bass);
      rest = rest.substr(0, bs);
    }
  }
  out = realizeChord(formatSpelled(root), text::normalizeAccidentals(rest), bassName);
  return true;
}

/** Bar notation → realized bars: "|" between bars, "%" or "-" repeats a bar. */
inline std::vector<std::vector<Chord>> parseLeadsheet(const std::string& s) {
  std::vector<std::vector<Chord>> out;
  std::vector<Chord> prev;
  size_t a = 0;
  while (a <= s.size()) {
    size_t b = s.find('|', a);
    if (b == std::string::npos) b = s.size();
    const std::string barText = s.substr(a, b - a);
    std::vector<std::string> tokens;
    size_t i = 0;
    while (i < barText.size()) {
      while (i < barText.size() && text::isSpace(barText[i])) i++;
      size_t j = i;
      while (j < barText.size() && !text::isSpace(barText[j])) j++;
      if (j > i) tokens.push_back(barText.substr(i, j - i));
      i = j;
    }
    if (tokens.size() == 1 && (tokens[0] == "%" || tokens[0] == "-")) {
      out.push_back(prev);
    } else if (!tokens.empty()) {
      std::vector<Chord> chords;
      for (const std::string& t : tokens) {
        Chord c;
        if (parseChordToken(t, c)) chords.push_back(c);
      }
      if (!chords.empty()) { prev = chords; out.push_back(chords); }
    }
    a = b + 1;
  }
  return out;
}

/** overChord.ts framesFromLeadsheet: bars split evenly, tiled to `bars` (0: the sheet's own length). */
inline std::vector<ChordSpan> framesFromLeadsheet(const std::string& s, int tpb = 480, double beatsPerBar = 4, int bars = 0) {
  const auto sheet = parseLeadsheet(s);
  std::vector<ChordSpan> frames;
  if (sheet.empty()) return frames;
  const double barTicks = beatsPerBar * tpb;
  const int count = bars ? bars : int(sheet.size());
  for (int b = 0; b < count; b++) {
    const auto& chords = sheet[b % sheet.size()];
    const double span = barTicks / std::max<size_t>(1, chords.size());
    for (size_t i = 0; i < chords.size(); i++)
      frames.push_back({b * barTicks + i * span, b * barTicks + (i + 1) * span, chords[i]});
  }
  return frames;
}

// ─── Harmony (harmony.ts) ───────────────────────────────────────────────

enum class Role : uint8_t { Chord, Tension, Approach, Raw };

/** A pitch remembered as a function of its chord. fn is 1, 3, 5, 7, 9, 11 or 13. */
struct Tone {
  Role role = Role::Chord;
  int8_t fn = 1;
  int8_t alt = 0;
  int16_t pitch = 0; // Raw only
  static Tone chord(int fn) { Tone t; t.role = Role::Chord; t.fn = int8_t(fn); return t; }
  static Tone tension(int fn, int alt) { Tone t; t.role = Role::Tension; t.fn = int8_t(fn); t.alt = int8_t(alt); return t; }
  static Tone approach(int fn, int alt) { Tone t; t.role = Role::Approach; t.fn = int8_t(fn); t.alt = int8_t(alt); return t; }
  static Tone raw(int pitch) { Tone t; t.role = Role::Raw; t.pitch = int16_t(pitch); return t; }
};

enum class Quality : uint8_t { Major, Minor, Dominant, HalfDiminished, Diminished, Sus, Other };

struct ChordShape {
  int third = -1, fifth = -1, seventh = -1; // −1: the chord has none
  int ext9 = -1, ext11 = -1, ext13 = -1;
  Quality quality = Quality::Other;
  int of(int fn) const {
    switch (fn) { case 1: return 0; case 3: return third; case 5: return fifth; case 7: return seventh; default: return -1; }
  }
};

inline ChordShape chordShape(const Chord& chord) {
  bool iv[12] = {};
  int order[12], n = 0; // Set insertion order
  for (int pc : chord.pcs) {
    const int i = mod12(pc - chord.rootPc);
    if (!iv[i]) { iv[i] = true; order[n++] = i; }
  }
  ChordShape s;
  if (iv[4]) s.third = 4; else if (iv[3]) s.third = 3; else if (iv[5]) s.third = 5; else if (iv[2]) s.third = 2;
  if (iv[7]) s.fifth = 7;
  else if (iv[6] && s.third == 3) s.fifth = 6;
  else if (iv[8] && s.third == 4) s.fifth = 8;
  else if (iv[6]) s.fifth = 6;
  if (iv[10]) s.seventh = 10;
  else if (iv[11]) s.seventh = 11;
  else if (iv[9] && s.third == 3 && s.fifth == 6) s.seventh = 9;
  else if (iv[9]) s.seventh = 9;
  for (int k = 0; k < n; k++) {
    const int i = order[k];
    if (i == 0 || i == s.third || i == s.fifth || i == s.seventh) continue;
    if (i == 1 || i == 2 || i == 3) s.ext9 = i;
    else if (i == 5 || i == 6) s.ext11 = i;
    else if (i == 8 || i == 9) s.ext13 = i;
  }
  const int t = s.third, f = s.fifth, v = s.seventh;
  if (t == 5 || t == 2) s.quality = Quality::Sus;
  else if (t == 4 && v == 10) s.quality = Quality::Dominant;
  else if (t == 4) s.quality = Quality::Major;
  else if (t == 3 && f == 6 && v == 10) s.quality = Quality::HalfDiminished;
  else if (t == 3 && f == 6) s.quality = Quality::Diminished;
  else if (t == 3) s.quality = Quality::Minor;
  return s;
}

/** Remember one pitch as a function of the chord it sounded over (null: raw). */
inline Tone encodeTone(int pitch, const Chord* chord) {
  if (!chord) return Tone::raw(pitch);
  const ChordShape s = chordShape(*chord);
  const int i = mod12(pitch - chord->rootPc);
  for (int fn : {1, 3, 5, 7}) if (s.of(fn) == i) return Tone::chord(fn);
  switch (i) {
    case 1: case 2: case 3: return Tone::tension(9, i - 2);
    case 5: case 6: return Tone::tension(11, i - 5);
    case 8: case 9: return Tone::tension(13, i - 9);
    case 4: return Tone::chord(3);
    case 7: return Tone::chord(5);
    case 10: case 11: return Tone::chord(7);
    default: return Tone::chord(1);
  }
}

inline int intervalFor(int fn, int alt, const Chord& chord, bool line = false) {
  const ChordShape s = chordShape(chord);
  if (fn == 1) return 0;
  if (fn == 3) return s.third >= 0 ? s.third : 4;
  if (fn == 5) return s.fifth >= 0 ? s.fifth : 7;
  if (fn == 7) {
    if (s.seventh >= 0) return s.seventh;
    return s.quality == Quality::Minor || s.quality == Quality::Sus || s.quality == Quality::Dominant ? 10 : 11;
  }
  const int own = fn == 9 ? s.ext9 : fn == 11 ? s.ext11 : s.ext13;
  if (own >= 0) return own;
  if (fn == 9) {
    if (s.quality == Quality::Dominant) return 2 + std::max(-1, std::min(1, alt));
    if (s.quality == Quality::HalfDiminished) return 2;
    return 2;
  }
  if (fn == 11) {
    if (line) return 5 + (alt > 0 ? 1 : 0);
    if (s.quality == Quality::Major || s.quality == Quality::Dominant) return 6;
    return 5;
  }
  if (s.quality == Quality::HalfDiminished) return 8;
  if (s.quality == Quality::Dominant) return 9 + std::max(-1, std::min(0, alt));
  if (s.quality == Quality::Minor && alt < 0) return 8;
  return 9;
}

inline int targetPc(const Tone& tone, const Chord& chord, bool line = false) {
  if (tone.role == Role::Raw) return mod12(tone.pitch);
  if (tone.role == Role::Approach) return mod12(chord.rootPc + intervalFor(tone.fn, 0, chord, line) + tone.alt);
  const int alt = tone.role == Role::Tension ? tone.alt : 0;
  return mod12(chord.rootPc + intervalFor(tone.fn, alt, chord, line));
}

inline int rootShift(int fromPc, int toPc) {
  const int d = mod12(toPc - fromPc);
  return d > 6 ? d - 12 : d;
}

// ─── Cells (cells.ts) ───────────────────────────────────────────────────

inline constexpr int kModelTpb = 480;

enum class Mode : uint8_t { Comping = 0, Bass = 1, Drums = 2, Melody = 3 };

struct Note {
  int pitch = 60;
  double start = 0; // ticks
  double dur = 1;
  int vel = 100;
  int channel = 0;  // 0–15
};

struct CellTone {
  Tone tone;
  int pitch = 0, vel = 0, dur = 0, spread = 0;
};

struct Hit {
  int step = 0, micro = 0, srcRootPc = -1;
  std::vector<CellTone> tones; // bottom → top
};

struct Cell {
  std::vector<Hit> hits;
  int bar = 1;
  int weight = 0;
  std::vector<std::string> chords;
};

struct Clip {
  std::vector<Note> notes;
  int ticksPerBeat = kModelTpb;
  Meter meter;
  std::vector<ChordSpan> chords;
  double lengthTicks = -1; // −1: whole bars covering the last note
};

inline int detectGrid(const Clip& c) {
  auto err = [&](int g) {
    double sum = 0;
    int n = 0;
    const double step = double(c.ticksPerBeat) / g;
    for (const Note& note : c.notes) {
      const double r = note.start / step;
      sum += std::fabs(r - jsRound(r));
      n++;
    }
    return n ? sum / n / g : 0.0;
  };
  const double e4 = err(4), e3 = err(3), e6 = err(6);
  if (e3 < e4 * 0.6 && e3 <= e6 * 1.1) return 3;
  if (e6 < e4 * 0.6 && e6 < e3 * 0.8) return 6;
  return 4;
}

inline double barTicks(int tpb, const Meter& m) { return jsRound(double(tpb) * 4 * m.numerator / m.denominator); }

inline const Chord* chordAt(const std::vector<ChordSpan>& spans, double tick) {
  if (spans.empty()) return nullptr;
  for (const ChordSpan& s : spans) if (tick >= s.start && tick < s.end) return &s.chord;
  const ChordSpan& last = spans.back();
  return tick >= last.end ? &last.chord : &spans.front().chord;
}

namespace detail {

inline bool chordHas(const Clip& clip, const CellTone& t, const Hit& hit) {
  if (hit.srcRootPc < 0 || t.tone.role != Role::Chord) return false;
  const Chord* chord = nullptr;
  for (const ChordSpan& s : clip.chords) if (s.chord.rootPc == hit.srcRootPc) { chord = &s.chord; break; }
  if (!chord) return true;
  const int iv = chordShape(*chord).of(t.tone.fn);
  return iv >= 0 && mod12(chord->rootPc + iv) == mod12(t.pitch);
}

inline void markApproaches(std::vector<Cell>& cells, const Clip& clip, int stepsPerBar) {
  struct Flat { Hit* hit; int abs; };
  std::vector<Flat> flat;
  for (size_t ci = 0; ci < cells.size(); ci++)
    for (Hit& h : cells[ci].hits) flat.push_back({&h, int(ci) * stepsPerBar + h.step});
  std::stable_sort(flat.begin(), flat.end(), [](const Flat& a, const Flat& b) { return a.abs < b.abs; });
  const double shortLimit = (kModelTpb / 4) * 1.5;
  for (size_t i = 0; i < flat.size(); i++) {
    Hit& hit = *flat[i].hit;
    const int abs = flat[i].abs;
    for (CellTone& t : hit.tones) {
      if (t.tone.role == Role::Raw || t.dur > shortLimit) continue;
      if (t.tone.role == Role::Chord && chordHas(clip, t, hit)) continue;
      for (size_t j = i + 1; j < flat.size() && flat[j].abs - abs <= 2; j++) {
        const CellTone* target = nullptr;
        for (const CellTone& u : flat[j].hit->tones) {
          const int d = std::abs(u.pitch - t.pitch);
          if (u.tone.role == Role::Chord && d >= 1 && d <= 2) { target = &u; break; }
        }
        if (target) { t.tone = Tone::approach(target->tone.fn, t.pitch - target->pitch); break; }
      }
    }
  }
}

} // namespace detail

/** One clip → one cell per bar (trailing empty bars dropped). */
inline std::vector<Cell> clipToCells(const Clip& clip, Mode mode, int grid, double simultaneity = 0.3) {
  const int tpb = clip.ticksPerBeat;
  const double bar = barTicks(tpb, clip.meter);
  const double scale = double(kModelTpb) / tpb;
  const double beatsPerBar = double(clip.meter.numerator * 4) / clip.meter.denominator;
  const int stepsPerBar = int(jsRound(beatsPerBar * grid));
  const double stepSrc = double(tpb) / grid;
  const double simul = stepSrc * simultaneity;
  const bool mono = mode == Mode::Bass || mode == Mode::Melody;

  double lastEnd = 0;
  for (const Note& n : clip.notes) lastEnd = std::max(lastEnd, n.start);
  const double length = clip.lengthTicks >= 0 ? clip.lengthTicks : std::max(bar, std::ceil((lastEnd + 1) / bar) * bar);
  const int nBars = std::max(1, int(jsRound(length / bar)));

  std::vector<Note> sorted = clip.notes;
  std::stable_sort(sorted.begin(), sorted.end(), [](const Note& a, const Note& b) {
    return a.start != b.start ? a.start < b.start : a.pitch < b.pitch;
  });
  std::vector<std::vector<Note>> groups;
  for (const Note& n : sorted) {
    if (!mono && !groups.empty() && n.start - groups.back()[0].start <= simul) groups.back().push_back(n);
    else groups.push_back({n});
  }

  std::vector<Cell> cells(nBars);
  for (int b = 0; b < nBars; b++) cells[b].bar = b + 1;

  for (const auto& g : groups) {
    const double t0 = g[0].start;
    const int absStep = int(jsRound(t0 / stepSrc));
    const int b = std::min(nBars - 1, int(std::floor(double(absStep) / stepsPerBar)));
    if (b < 0) continue;
    const int step = absStep - b * stepsPerBar;
    if (step >= stepsPerBar) continue;
    const Chord* chord = mode == Mode::Drums ? nullptr : chordAt(clip.chords, absStep * stepSrc);
    std::vector<Note> byPitch = g;
    std::stable_sort(byPitch.begin(), byPitch.end(), [](const Note& x, const Note& y) { return x.pitch < y.pitch; });
    Hit hit;
    hit.step = step;
    hit.micro = int(jsRound((t0 - absStep * stepSrc) * scale));
    hit.srcRootPc = chord ? chord->rootPc : -1;
    for (const Note& n : byPitch)
      hit.tones.push_back({encodeTone(n.pitch, chord), n.pitch, n.vel,
                           std::max(1, int(jsRound(n.dur * scale))), int(jsRound((n.start - t0) * scale))});
    Cell& cell = cells[b];
    cell.hits.push_back(std::move(hit));
    if (chord && std::find(cell.chords.begin(), cell.chords.end(), chord->symbol) == cell.chords.end())
      cell.chords.push_back(chord->symbol);
  }

  if (mode != Mode::Drums) detail::markApproaches(cells, clip, stepsPerBar);
  while (cells.size() > 1 && cells.back().hits.empty()) cells.pop_back();
  return cells;
}

inline std::string cellRhythm(const Cell& cell, int stepsPerBar) {
  std::string on(stepsPerBar, '.');
  for (const Hit& h : cell.hits) on[h.step] = h.tones.size() > 1 ? char('0' + std::min<size_t>(9, h.tones.size())) : 'x';
  return on;
}

/** Identical gestures (rhythm, functions, velocities, rough lengths) share one key. */
inline std::string cellKey(const Cell& c, int stepsPerBar) {
  std::string k = cellRhythm(c, stepsPerBar) + "|";
  for (size_t i = 0; i < c.hits.size(); i++) {
    const Hit& h = c.hits[i];
    if (i) k += ";";
    k += std::to_string(h.step) + ":";
    for (size_t j = 0; j < h.tones.size(); j++) {
      const CellTone& t = h.tones[j];
      if (j) k += ",";
      switch (t.tone.role) {
        case Role::Raw: k += "r" + std::to_string(t.tone.pitch); break;
        case Role::Chord: k += "c" + std::to_string(t.tone.fn); break;
        case Role::Tension: k += "t" + std::to_string(t.tone.fn) + "~" + std::to_string(t.tone.alt); break;
        case Role::Approach: k += "a" + std::to_string(t.tone.fn) + "~" + std::to_string(t.tone.alt); break;
      }
      k += "@" + std::to_string(t.vel) + "/" + std::to_string(int(jsRound(t.dur / 30.0)));
    }
  }
  return k;
}

// ─── The model (model.ts) ───────────────────────────────────────────────

struct StepStats {
  double onset = 0, velMean = 0, velSd = 0, microMean = 0, microSd = 0, size = 0;
};

struct Register {
  int low = 0, high = 127;
  double center = 60, span = 0;
};

struct Model {
  Mode mode = Mode::Comping;
  int ticksPerBeat = kModelTpb;
  Meter meter;
  int grid = 4;
  int stepsPerBar = 16;
  std::vector<Cell> cells;
  std::map<int, std::map<int, int>> transitions; // from → to → count
  std::vector<StepStats> steps;
  Register reg;
};

namespace detail {

inline std::vector<StepStats> stepStats(const std::vector<Cell>& cells, int stepsPerBar) {
  double totalBars = 0;
  for (const Cell& c : cells) totalBars += c.weight;
  std::vector<StepStats> out(stepsPerBar);
  for (int step = 0; step < stepsPerBar; step++) {
    double w = 0, vs = 0, vss = 0, ms = 0, mss = 0, sz = 0, n = 0;
    for (const Cell& c : cells)
      for (const Hit& h : c.hits) {
        if (h.step != step) continue;
        int v = std::numeric_limits<int>::min();
        for (const CellTone& t : h.tones) v = std::max(v, t.vel);
        w += c.weight; n += c.weight;
        vs += double(v) * c.weight; vss += double(v) * v * c.weight;
        ms += double(h.micro) * c.weight; mss += double(h.micro) * h.micro * c.weight;
        sz += double(h.tones.size()) * c.weight;
      }
    auto mean = [&](double s) { return n ? s / n : 0.0; };
    auto sd = [&](double s, double ss) { return n ? std::sqrt(std::max(0.0, ss / n - std::pow(s / n, 2))) : 0.0; };
    StepStats& st = out[step];
    st.onset = totalBars ? std::min(1.0, w / totalBars) : 0;
    st.velMean = mean(vs); st.velSd = sd(vs, vss);
    st.microMean = mean(ms); st.microSd = sd(ms, mss);
    st.size = mean(sz);
  }
  return out;
}

inline Register registerOf(const std::vector<Cell>& cells, Mode mode) {
  Register r;
  int lo = 1 << 30, hi = -(1 << 30), count = 0;
  double centers = 0, spans = 0;
  int nCenters = 0, nSpans = 0;
  for (const Cell& c : cells)
    for (const Hit& h : c.hits) {
      double s = 0;
      for (const CellTone& t : h.tones) { lo = std::min(lo, t.pitch); hi = std::max(hi, t.pitch); s += t.pitch; count++; }
      centers += s / h.tones.size(); nCenters++;
      if (h.tones.size() > 1) { spans += h.tones.back().pitch - h.tones.front().pitch; nSpans++; }
    }
  if (!count || mode == Mode::Drums) return r;
  r.low = lo; r.high = hi;
  r.center = jsRound(centers / nCenters * 10) / 10;
  r.span = nSpans ? jsRound(spans / nSpans * 10) / 10 : 0;
  return r;
}

} // namespace detail

/** Incremental learner: observe clips (a live stream bar by bar), then model(). */
class Learner {
 public:
  explicit Learner(Mode mode, int grid = 0) : mode_(mode), grid_(grid) {}

  Mode mode() const { return mode_; }

  int bars() const {
    int s = 0;
    for (const Cell& c : cells_) s += c.weight;
    return s;
  }

  /** False, learning nothing, for a clip in another meter than the model's. */
  bool observe(const Clip& clip, bool continues = false) {
    if (!hasMeter_) { meter_ = clip.meter; hasMeter_ = true; }
    else if (clip.meter.numerator != meter_.numerator || clip.meter.denominator != meter_.denominator) return false;
    if (!grid_) grid_ = detectGrid(clip);
    const std::vector<Cell> cells = clipToCells(clip, mode_, grid_);
    const int spb = stepsPerBar();
    int prev = continues ? last_ : -1;
    for (const Cell& c : cells) {
      const std::string key = cellKey(c, spb);
      auto it = index_.find(key);
      int idx;
      if (it == index_.end()) {
        idx = int(cells_.size());
        cells_.push_back(c);
        cells_.back().weight = 0;
        index_.emplace(key, idx);
      } else {
        idx = it->second;
      }
      cells_[idx].weight++;
      if (prev >= 0) transitions_[prev][idx]++;
      prev = idx;
    }
    last_ = prev;
    return true;
  }

  /** A snapshot to generate from. Call only once bars() > 0. */
  Model model() const {
    Model m;
    m.mode = mode_;
    m.meter = hasMeter_ ? meter_ : Meter{};
    m.grid = grid_ ? grid_ : 4;
    m.stepsPerBar = stepsPerBar();
    m.cells = cells_;
    m.transitions = transitions_;
    m.steps = detail::stepStats(cells_, m.stepsPerBar);
    m.reg = detail::registerOf(cells_, mode_);
    return m;
  }

 private:
  int stepsPerBar() const {
    const Meter m = hasMeter_ ? meter_ : Meter{};
    return int(jsRound(double(m.numerator * 4) / m.denominator * (grid_ ? grid_ : 4)));
  }

  Mode mode_;
  int grid_;
  bool hasMeter_ = false;
  Meter meter_;
  std::vector<Cell> cells_;
  std::unordered_map<std::string, int> index_;
  std::map<int, std::map<int, int>> transitions_;
  int last_ = -1;
};

// ─── Randomness (@enkerli/upi rng.js) ───────────────────────────────────

struct Mulberry32 {
  uint32_t s;
  Mulberry32(uint32_t seed, uint32_t pass) : s(seed * 0x9e3779b1u + pass * 0x85ebca6bu) {}
  double next() {
    s += 0x6d2b79f5u;
    uint32_t t = s;
    t = (t ^ (t >> 15)) * (t | 1u);
    t ^= t + (t ^ (t >> 7)) * (t | 61u);
    return double(t ^ (t >> 14)) / 4294967296.0;
  }
};

/** morpher(seed, pass, rate): a `rate` fraction of decisions re-roll on each pass. */
struct Morpher {
  Mulberry32 base, mut, pick;
  uint32_t pass;
  double rate;
  Morpher(uint32_t seed, uint32_t pass_, double rate_)
      : base(seed, 0), mut(seed, pass_), pick(seed ^ 0x9e3779b9u, pass_), pass(pass_), rate(rate_) {}
  double operator()() {
    const double a = base.next(), b = mut.next(), p = pick.next();
    return pass > 0 && p < rate ? b : a;
  }
};

// ─── Realization (realize.ts) ───────────────────────────────────────────

inline int nearestWithPc(int pc, int near) {
  const int base = near - mod12(near - pc);
  return near - base <= base + 12 - near ? base : base + 12;
}

inline int foldInto(int p, int lo, int hi) {
  while (p < lo && p + 12 <= hi + 6) p += 12;
  while (p > hi && p - 12 >= lo - 6) p -= 12;
  return p;
}

struct CompState {
  std::vector<int> prev; // empty: none yet
};

struct LineState {
  bool has = false;
  int lastSrc = 0, lastOut = 0, frame = -1;
};

namespace detail {

inline double motion(const std::vector<int>& a, const std::vector<int>& b) {
  auto one = [](const std::vector<int>& x, const std::vector<int>& y) {
    double s = 0;
    for (int p : x) {
      int m = std::numeric_limits<int>::max();
      for (int q : y) m = std::min(m, std::abs(p - q));
      s += m;
    }
    return s;
  };
  return (one(a, b) + one(b, a)) / 2;
}

} // namespace detail

inline std::vector<int> voiceCompHit(const std::vector<CellTone>& tones, int srcRootPc, const Chord& chord,
                                     const Model& model, CompState& st) {
  const int n = int(tones.size());
  const bool line = n == 1;
  std::vector<int> pcs(n), moved(n), shape(n);
  const int shift = srcRootPc < 0 ? 0 : rootShift(srcRootPc, chord.rootPc);
  for (int j = 0; j < n; j++) {
    pcs[j] = targetPc(tones[j].tone, chord, line);
    moved[j] = tones[j].pitch + shift;
    shape[j] = nearestWithPc(pcs[j], moved[j]);
  }
  if (line) return shape;

  const int mMin = *std::min_element(moved.begin(), moved.end());
  const int mMax = *std::max_element(moved.begin(), moved.end());
  double srcSum = 0;
  for (const CellTone& t : tones) srcSum += t.pitch;
  const double srcMid = srcSum / n;
  const int srcSpan = mMax - mMin;
  const int low = model.reg.low, high = model.reg.high;
  const double inf = std::numeric_limits<double>::infinity();
  std::vector<int> sorted(n);
  auto cost = [&](const std::vector<int>& c) -> double {
    sorted = c;
    std::sort(sorted.begin(), sorted.end());
    for (int i = 1; i < n; i++) if (sorted[i] == sorted[i - 1]) return inf;
    double sum = 0;
    for (int x : c) sum += x;
    const double mid = sum / n;
    const double drift = std::fabs(mid - srcMid);
    double k = 0.5 * drift + (drift > 7 ? 10 : 0);
    k += 0.4 * std::fabs(double((sorted[n - 1] - sorted[0]) - srcSpan));
    if (!st.prev.empty()) k += detail::motion(c, st.prev);
    if (sorted[0] < low - 5 || sorted[n - 1] > high + 5) k += 40;
    for (int i = 1; i < n; i++)
      if (sorted[i - 1] < 52 && sorted[i] - sorted[i - 1] < 3) k += 6;
    return k;
  };

  std::vector<int> best = shape;
  double bestCost = cost(shape);
  std::vector<int> order(n), out(n);
  const int lo = mMin - 7, hi = mMax + 7;
  for (int r = 0; r < n; r++) {
    for (int i = 0; i < n; i++) order[i] = (i + r) % n;
    for (int bottom = lo; bottom <= hi; bottom++) {
      if (mod12(bottom) != pcs[order[0]]) continue;
      int p = bottom;
      out[order[0]] = p;
      for (int i = 1; i < n; i++) {
        p = p + 1 + mod12(pcs[order[i]] - (p + 1));
        out[order[i]] = p;
      }
      const double k = cost(out);
      if (k < bestCost) { best = out; bestCost = k; }
    }
  }
  st.prev = best;
  std::sort(st.prev.begin(), st.prev.end());
  return best;
}

inline int voiceLineNote(const CellTone& t, int srcRootPc, const Chord& chord, int frame, const Model& model,
                         LineState& st) {
  const int pc = targetPc(t.tone, chord, true);
  const int shift = srcRootPc < 0 ? 0 : rootShift(srcRootPc, chord.rootPc);
  const int anchored = t.pitch + shift;
  int desired = anchored;
  if (st.has && st.frame == frame) {
    const int contour = st.lastOut + (t.pitch - st.lastSrc);
    desired = std::abs(contour - anchored) <= 9 ? contour : anchored;
  }
  const int out = foldInto(nearestWithPc(pc, desired), model.reg.low - 2, model.reg.high + 2);
  st.has = true; st.lastSrc = t.pitch; st.lastOut = out; st.frame = frame;
  return out;
}

// ─── Generation (generate.ts) ───────────────────────────────────────────

struct GenerateOptions {
  std::vector<ChordSpan> frames;  // model ticks; or…
  std::string progression;        // …bar notation
  int bars = 0;                   // 0: the progression's length (4 for drums without one)
  uint32_t seed = 1;
  uint32_t pass = 0;
  double morph = 0.3;
  double variation = 0.25;
  double wander = 0.25;
  bool anticipate = true;
};

struct GenerateResult {
  std::vector<Note> notes;
  std::vector<ChordSpan> frames;
  int ticksPerBeat = kModelTpb;
  int bars = 0;
};

namespace detail {

inline double clamp01(double x) { return std::max(0.0, std::min(1.0, x)); }
inline int clampVel(double v) { return int(std::max(1.0, std::min(127.0, jsRound(v)))); }

template <class M>
int weightedPick(const M& w, double r) {
  double total = 0;
  for (const auto& kv : w) total += kv.second;
  double acc = 0;
  for (const auto& kv : w) {
    acc += kv.second / total;
    if (r < acc) return kv.first;
  }
  return w.rbegin()->first;
}

inline std::vector<Hit> vary(const std::vector<Hit>& src, const Model& model, double v, Morpher& R) {
  std::vector<const Hit*> byStep(model.stepsPerBar, nullptr);
  for (const Hit& h : src) if (h.step >= 0 && h.step < model.stepsPerBar) byStep[h.step] = &h;
  std::vector<Hit> out;
  for (int step = 0; step < model.stepsPerBar; step++) {
    const double rDrop = R(), rAdd = R(), rDonor = R(), rVel = R(), rMicro = R();
    const StepStats& stats = model.steps[step];
    const Hit* h = byStep[step];
    if (h && step != 0 && rDrop < v * (1 - stats.onset) * 0.7) h = nullptr;
    else if (!h && rAdd < v * stats.onset * 0.5) {
      std::vector<const Hit*> donors;
      for (const Cell& c : model.cells)
        for (const Hit& x : c.hits) if (x.step == step) donors.push_back(&x);
      if (!donors.empty()) h = donors[size_t(std::floor(rDonor * donors.size()))];
    }
    if (!h) continue;
    const int dv = int(jsRound((rVel * 2 - 1) * v * stats.velSd));
    const int dm = int(jsRound((rMicro * 2 - 1) * v * stats.microSd * 0.5));
    Hit o = *h;
    o.micro = h->micro + dm;
    for (CellTone& t : o.tones) t.vel = clampVel(t.vel + dv);
    out.push_back(std::move(o));
  }
  return out;
}

inline int frameIndex(const std::vector<ChordSpan>& frames, double tick) {
  for (size_t i = 0; i < frames.size(); i++) if (tick >= frames[i].start && tick < frames[i].end) return int(i);
  return -1;
}

inline std::vector<Note> fixOverlaps(const std::vector<Note>& notes) {
  std::vector<Note> sorted = notes;
  std::stable_sort(sorted.begin(), sorted.end(), [](const Note& a, const Note& b) {
    return a.start != b.start ? a.start < b.start : a.pitch < b.pitch;
  });
  std::unordered_map<int, size_t> open;
  std::vector<Note> out;
  for (const Note& n : sorted) {
    const int key = n.channel * 1024 + n.pitch;
    auto it = open.find(key);
    if (it != open.end()) {
      Note& o = out[it->second];
      if (o.start + o.dur > n.start) {
        if (n.start - o.start < 10) continue;
        o.dur = n.start - o.start;
      }
    }
    open[key] = out.size();
    out.push_back(n);
  }
  return out;
}

} // namespace detail

/** A model + a progression → a new take. False when a pitched model has no chords to play over. */
inline bool generate(const Model& model, const GenerateOptions& opts, GenerateResult& res) {
  const int tpb = model.ticksPerBeat;
  const double beatsPerBar = double(model.meter.numerator * 4) / model.meter.denominator;
  const double barLen = jsRound(beatsPerBar * tpb);
  const double stepTicks = double(tpb) / model.grid;
  const bool pitched = model.mode != Mode::Drums;

  std::vector<ChordSpan> frames = opts.frames;
  if (frames.empty() && !opts.progression.empty()) {
    frames = framesFromLeadsheet(opts.progression, tpb, beatsPerBar, opts.bars);
    if (frames.empty()) return false;
  }
  if (pitched && frames.empty()) return false;
  const int bars = opts.bars ? opts.bars : (!frames.empty() ? int(jsRound(frames.back().end / barLen)) : 4);

  const double variation = detail::clamp01(opts.variation);
  const double wander = detail::clamp01(opts.wander);
  Morpher R(opts.seed, opts.pass, detail::clamp01(opts.morph));

  std::vector<Note> notes;
  CompState comp;
  LineState line;
  int prevCell = -1;
  std::map<int, int> weights;
  for (size_t i = 0; i < model.cells.size(); i++) weights[int(i)] = model.cells[i].weight;

  for (int b = 0; b < bars; b++) {
    const double barStart = b * barLen;
    const double useTransition = R(), pickR = R();
    const std::map<int, int>* row = nullptr;
    if (prevCell >= 0) {
      auto it = model.transitions.find(prevCell);
      if (it != model.transitions.end()) row = &it->second;
    }
    const int ci = row && useTransition < 1 - wander ? detail::weightedPick(*row, pickR) : detail::weightedPick(weights, pickR);
    prevCell = ci;
    const Cell& cell = model.cells[ci];
    const std::vector<Hit> hits = detail::vary(cell.hits, model, variation, R);

    for (const Hit& h : hits) {
      const double grid = barStart + h.step * stepTicks;
      int fi = detail::frameIndex(frames, grid);
      const int nextFi = fi + 1;
      if (pitched && opts.anticipate && fi >= 0 && nextFi < int(frames.size())) {
        const double toChange = frames[nextFi].start - grid;
        int held = std::numeric_limits<int>::min();
        for (const CellTone& t : h.tones) held = std::max(held, t.dur);
        const bool differs = frames[nextFi].chord.symbol != frames[fi].chord.symbol;
        if (differs && (toChange <= stepTicks || (toChange <= 2 * stepTicks && held > toChange))) fi = nextFi;
      }
      const ChordSpan* span = fi >= 0 ? &frames[fi] : nullptr;
      const Chord* chord = span ? &span->chord : nullptr;

      std::vector<int> pitches;
      if (!pitched) {
        for (const CellTone& t : h.tones) pitches.push_back(t.tone.role == Role::Raw ? t.tone.pitch : t.pitch);
      } else if (!chord) {
        continue;
      } else if (model.mode == Mode::Comping) {
        pitches = voiceCompHit(h.tones, h.srcRootPc, *chord, model, comp);
      } else {
        for (const CellTone& t : h.tones) pitches.push_back(voiceLineNote(t, h.srcRootPc, *chord, fi, model, line));
      }

      for (size_t j = 0; j < h.tones.size(); j++) {
        const CellTone& t = h.tones[j];
        const double start = std::max(0.0, grid + h.micro + t.spread);
        double dur = t.dur;
        if (span && pitched && fi + 1 < int(frames.size())) {
          const ChordSpan& next = frames[fi + 1];
          if (next.chord.symbol != span->chord.symbol) dur = std::min(dur, std::max(15.0, span->end - start - 5));
        }
        Note n;
        n.pitch = pitches[j];
        n.start = start;
        n.dur = std::max(15.0, dur);
        n.vel = detail::clampVel(t.vel);
        n.channel = model.mode == Mode::Drums ? 9 : 0;
        notes.push_back(n);
      }
    }
  }

  res.notes = detail::fixOverlaps(notes);
  res.frames = frames;
  res.ticksPerBeat = tpb;
  res.bars = bars;
  return true;
}

// ─── Live learning (live.ts) ────────────────────────────────────────────

/** One note of a captured bar: quarter notes from the bar's start, channel 1–16. */
struct CapturedNote {
  double start = 0, len = 0;
  int pitch = 60, vel = 100, ch = 1;
};

struct CapturedBar {
  int index = 0;       // consecutive numbers make one phrase
  int num = 4, den = 4;
  std::vector<CapturedNote> notes;
};

struct LoopClip {
  std::vector<CapturedNote> notes;
  double lengthQ = 0;
};

/** ingest.ts spansFromProgression: realized bars (empty ones skipped) tiled over nBars, rounded. */
inline std::vector<ChordSpan> spansFromBars(const std::vector<std::vector<Chord>>& sheet, int tpb, const Meter& meter,
                                            int nBars) {
  std::vector<const std::vector<Chord>*> bars;
  for (const auto& b : sheet) if (!b.empty()) bars.push_back(&b);
  std::vector<ChordSpan> out;
  if (bars.empty()) return out;
  const double bar = barTicks(tpb, meter);
  for (int b = 0; b < nBars; b++) {
    const auto& chords = *bars[b % bars.size()];
    const double w = bar / chords.size();
    for (size_t i = 0; i < chords.size(); i++)
      out.push_back({jsRound(b * bar + i * w), jsRound(b * bar + (i + 1) * w), chords[i]});
  }
  return out;
}

/**
 * A captured bar as a clip to learn from, played over `learnOver` (realized
 * bars, as parseLeadsheet gives them). False when the bar is empty.
 */
inline bool barToClip(const CapturedBar& bar, Mode mode, const std::vector<std::vector<Chord>>& learnOver, Clip& clip) {
  if (bar.notes.empty()) return false;
  clip = Clip{};
  clip.ticksPerBeat = kModelTpb;
  clip.meter = {bar.num, bar.den};
  const double k = double(kModelTpb) * bar.den / 4;
  double lastStart = 0;
  for (const CapturedNote& n : bar.notes) {
    Note o;
    o.pitch = n.pitch;
    o.vel = n.vel;
    o.channel = n.ch - 1;
    o.start = std::max(0.0, jsRound(n.start * k));
    o.dur = std::max(1.0, jsRound(n.len * k));
    lastStart = std::max(lastStart, o.start);
    clip.notes.push_back(o);
  }
  const double barLen = barTicks(kModelTpb, clip.meter);
  const int nBars = std::max(1, int(std::ceil((lastStart + 1) / barLen)));
  if (mode != Mode::Drums) clip.chords = spansFromBars(learnOver, kModelTpb, clip.meter, nBars);
  clip.lengthTicks = nBars * barLen;
  return true;
}

inline GenerateResult chainPasses(const std::vector<GenerateResult>& passes, const Model& model) {
  if (passes.size() == 1) return passes[0];
  const double beatsPerBar = double(model.meter.numerator * 4) / model.meter.denominator;
  GenerateResult out;
  double offset = 0;
  for (const GenerateResult& p : passes) {
    for (Note n : p.notes) { n.start += offset; out.notes.push_back(n); }
    for (ChordSpan f : p.frames) { f.start += offset; f.end += offset; out.frames.push_back(f); }
    offset += jsRound(p.bars * beatsPerBar * p.ticksPerBeat);
    out.bars += p.bars;
  }
  out.ticksPerBeat = passes[0].ticksPerBeat;
  return out;
}

/** A take for the host: quarter notes, channel 1–16 (0: 10 for drums, else 1). */
inline LoopClip takeToLoop(const GenerateResult& take, const Model& model, int channel = 0) {
  const double q = 4.0 / (model.meter.denominator * take.ticksPerBeat);
  const double barQ = double(model.meter.numerator * 4) / model.meter.denominator;
  const int ch = channel ? channel : (model.mode == Mode::Drums ? 10 : 1);
  LoopClip loop;
  loop.lengthQ = take.bars * barQ;
  for (const Note& n : take.notes) loop.notes.push_back({n.start * q, std::max(1.0 / 64, n.dur * q), n.pitch, n.vel, ch});
  return loop;
}

struct TakeOptions {
  std::vector<ChordSpan> frames;
  std::string progression;
  int bars = 0;
  uint32_t seed = 1;
  uint32_t pass = 0;
  double variation = 0.25, morph = 0.3, wander = 0.25;
  int rounds = 1;   // times round the progression in one loop, 1–16
  int channel = 0;
};

/** One learner per mode, fed bar by bar; switching mode keeps each mode's model. */
class LiveSession {
 public:
  Mode mode = Mode::Comping;

  bool learnBar(const CapturedBar& bar, const std::vector<std::vector<Chord>>& learnOver) {
    Clip clip;
    if (!barToClip(bar, mode, learnOver, clip)) return false;
    Slot& s = slots_[int(mode)];
    if (!s.has) { s.learner = Learner(mode); s.has = true; }
    const bool continues = s.hasLast && s.lastIndex == bar.index - 1;
    if (!s.learner.observe(clip, continues)) return false;
    s.hasLast = true;
    s.lastIndex = bar.index;
    return true;
  }

  bool learnBar(const CapturedBar& bar, const std::string& learnOver) { return learnBar(bar, parseLeadsheet(learnOver)); }

  void forget() { forget(mode); }
  void forget(Mode m) { slots_[int(m)] = Slot{}; }

  int bars() const { return bars(mode); }
  int bars(Mode m) const { const Slot& s = slots_[int(m)]; return s.has ? s.learner.bars() : 0; }

  bool model(Model& out) const { return model(mode, out); }
  bool model(Mode m, Model& out) const {
    if (!bars(m)) return false;
    out = slots_[int(m)].learner.model();
    return true;
  }

  /** A take of the current mode's model. False until something is learned, or with no chords to play over. */
  bool take(const TakeOptions& o, LoopClip& loop, GenerateResult* takeOut = nullptr) const {
    Model m;
    if (!model(m)) return false;
    const int rounds = std::max(1, std::min(16, o.rounds));
    std::vector<GenerateResult> passes;
    for (int r = 0; r < rounds; r++) {
      GenerateOptions g;
      if (!o.frames.empty()) g.frames = o.frames;
      else g.progression = o.progression;
      g.bars = o.bars;
      g.seed = o.seed;
      g.pass = o.pass + uint32_t(r);
      g.variation = o.variation;
      g.morph = o.morph;
      g.wander = o.wander;
      GenerateResult res;
      if (!generate(m, g, res)) return false;
      passes.push_back(std::move(res));
    }
    const GenerateResult take = chainPasses(passes, m);
    loop = takeToLoop(take, m, o.channel);
    if (takeOut) *takeOut = take;
    return true;
  }

 private:
  struct Slot {
    bool has = false;
    Learner learner{Mode::Comping};
    bool hasLast = false;
    int lastIndex = 0;
  };
  Slot slots_[4];
};

} // namespace learner
