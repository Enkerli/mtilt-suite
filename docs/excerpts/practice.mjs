// Practise with a partner: the pure part of the Take Player's practice space (docs/PRACTICE.md says why it
// looks the way it does). Nothing here touches the page, the clock or the sound; practice-panel.mjs does.
//
// The idea, in Alex's words (2026-12-21): a musicker plays a line, a comping pattern, a groove or a bass line
// shown on a grid, at a tempo they set; slips are pointed out subtly; there is no game layer, because the
// music is its own reward and many "mistakes" are discoveries. Then musicker and model trade the line back and
// forth, and it changes as they learn from one another, with beat and scale snapping each toggled.
//
// Everything is in BEATS (quarter notes) from the start of the loop, so tempo never changes what was played.
//
//   A line       { notes: [{ start, len, pitch, vel }], bars, beatsPerBar, chords: [{ start, len, name }], kind }
//                kind "line" (melody, bass, comping) or "groove" (drums: pitch is the kit piece, no scale)
//   A pass       what the musicker played over one time round the loop, the same note shape
//   Marks        how a pass sits against the line: each line note "with" (played, and how early or late) or
//                "open" (not played this time); each note of the musicker's own "new". Never "wrong".

// ── Small helpers ──
const pc = (n) => ((n % 12) + 12) % 12;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/** The suite's seeded generator (mulberry32, as @enkerli/upi and GloriArp's loop use), so a seed gives the same answer. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── Chords ──
// Enough of a chord name to know its tones and the scale that goes with it. The page also has EnkerliChords
// (chords.js), which names chords from notes and markers; this only reads names, the common ones.
const LETTER = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const QUALITIES = [
  // suffix pattern, intervals (semitones above the root). First match wins, so longer suffixes come first.
  [/^(maj7|M7|Δ7?|∆7?)/, [0, 4, 7, 11]],
  [/^(m7b5|ø7?|min7b5|-7b5)/, [0, 3, 6, 10]],
  [/^(dim7|°7|o7)/, [0, 3, 6, 9]],
  [/^(dim|°|o)(?!\w)/, [0, 3, 6]],
  [/^(mM7|mMaj7|m∆|-∆)/, [0, 3, 7, 11]],
  [/^(m9|min9|-9)/, [0, 3, 7, 10, 2]],
  [/^(m7|min7|-7)/, [0, 3, 7, 10]],
  [/^(m6|min6|-6)/, [0, 3, 7, 9]],
  [/^(m|min|-)(?![a])/, [0, 3, 7]],
  [/^(aug|\+)/, [0, 4, 8]],
  [/^(7sus4|7sus)/, [0, 5, 7, 10]],
  [/^(sus4|sus)/, [0, 5, 7]],
  [/^sus2/, [0, 2, 7]],
  [/^(13)/, [0, 4, 7, 10, 2, 9]],
  [/^(9)/, [0, 4, 7, 10, 2]],
  [/^(7)/, [0, 4, 7, 10]],
  [/^(6)/, [0, 4, 7, 9]],
  [/^(maj|M)?/, [0, 4, 7]],
];

/** "Dm7" → { name, root: 2, tones: [2, 5, 9, 0] } (pitch classes), or null for "NC" and what isn't a chord. */
export function parseChord(name) {
  const s = String(name || "").trim();
  const m = /^([A-Ga-g])([#♯b♭]?)(.*)$/.exec(s);
  if (!m) return null;
  let root = LETTER[m[1].toUpperCase()];
  if (m[2] === "#" || m[2] === "♯") root++;
  if (m[2] === "b" || m[2] === "♭") root--;
  let rest = m[3].split("/")[0];
  let iv = [0, 4, 7];
  for (const [re, ivs] of QUALITIES) if (re.test(rest)) { iv = ivs; rest = rest.replace(re, ""); break; }
  const tones = iv.map((i) => pc(root + i));
  if (/#11|♯11/.test(rest)) tones.push(pc(root + 6));
  if (/b9|♭9/.test(rest)) tones.push(pc(root + 1));
  if (/b13|♭13/.test(rest)) tones.push(pc(root + 8));
  return { name: s, root: pc(root), tones: [...new Set(tones)] };
}

// The scale a chord suggests (the usual chord-scale pairings): its tones first, then the steps between them.
// "Scale from the chord" snapping uses this, so a note lands on something that belongs to the moment.
const SCALES = {
  ionian: [0, 2, 4, 5, 7, 9, 11], lydian: [0, 2, 4, 6, 7, 9, 11], mixolydian: [0, 2, 4, 5, 7, 9, 10],
  lydianDominant: [0, 2, 4, 6, 7, 9, 10], dorian: [0, 2, 3, 5, 7, 9, 10], aeolian: [0, 2, 3, 5, 7, 8, 10], melodicMinor: [0, 2, 3, 5, 7, 9, 11],
  locrian: [0, 1, 3, 5, 6, 8, 10], diminished: [0, 2, 3, 5, 6, 8, 9, 11], wholeTone: [0, 2, 4, 6, 8, 10],
  sus: [0, 2, 5, 7, 9, 10],
};
/** The scale a chord suggests, as pitch classes, with the chord's own tones always in it. */
export function chordScale(chord) {
  if (!chord) return SCALES.ionian.slice();
  const rel = new Set(chord.tones.map((t) => pc(t - chord.root)));
  const has = (i) => rel.has(i);
  let s;
  if (has(3) && has(6) && has(9) && !has(10)) s = SCALES.diminished;
  else if (has(3) && has(6)) s = SCALES.locrian;
  else if (has(3) && has(11)) s = SCALES.melodicMinor;
  else if (has(3)) s = has(10) || has(9) ? SCALES.dorian : SCALES.aeolian;   // m7, m6: dorian; a plain minor triad: aeolian
  else if (has(4) && has(8) && !has(7)) s = SCALES.wholeTone;
  else if (has(4) && has(10)) s = has(6) ? SCALES.lydianDominant : SCALES.mixolydian;
  else if (has(4)) s = has(6) ? SCALES.lydian : SCALES.ionian;
  else s = SCALES.sus;
  const out = new Set(s.map((i) => pc(chord.root + i)));
  for (const t of chord.tones) out.add(t);
  return [...out].sort((a, b) => a - b);
}

/** The chord span sounding at beat b ({ start, len, name }), or null. */
export function chordAt(chords, b) {
  for (const c of chords || []) if (b >= c.start - 1e-9 && b < c.start + c.len - 1e-9) return c;
  return null;
}

/** The nearest pitch to `pitch` whose pitch class is in `pcs`; ties go to the one below (a softer landing). */
export function nearestIn(pitch, pcs) {
  if (!pcs || !pcs.length) return pitch;
  for (let d = 0; d < 12; d++) {
    if (pcs.includes(pc(pitch - d))) return pitch - d;
    if (pcs.includes(pc(pitch + d))) return pitch + d;
  }
  return pitch;
}

// ── Snapping (Beat and Scale, each its own toggle, as DrawnQurve's X and Y quantize are) ──
/**
 * The notes with beat and scale snapping applied, as the toggles say. beat: a grid step in beats (0.5 eighths,
 * 1/3 triplet eighths, 0.25 sixteenths) or 0 for off; strength 0..1 pulls part of the way (1 is all the way);
 * scale: snap each pitch into the scale of the chord under its start. A groove's pitches are kit pieces, so
 * the scale never moves them. The notes given are never changed: what was played stays whole.
 */
export function snapNotes(notes, { beat = 0, strength = 1, scale = false, chords = [], kind = "line" } = {}) {
  return notes.map((n) => {
    let start = n.start, pitch = n.pitch;
    if (beat > 0) start = start + (Math.round(start / beat) * beat - start) * clamp(strength, 0, 1);
    if (scale && kind !== "groove") {
      const ch = parseChord(chordAt(chords, start)?.name);
      if (ch) pitch = nearestIn(pitch, chordScale(ch));
    }
    return { ...n, start: Math.max(0, start), pitch };
  });
}

// ── Seeds: what to practise ──
/** Beats in one time round the loop. */
export const loopBeats = (line) => line.bars * line.beatsPerBar;

/**
 * A line from a take's notes (player.js's parseMIDI shape: { t, end, n, vel, part } in seconds), at the take's
 * tempo: the first `bars` bars from the first note's bar, the part asked for, with the chord spans given
 * ({ t, end, name } in seconds, as EnkerliChords.chordLane gives them).
 */
export function lineFromTake(notes, { bpm, beatsPerBar = 4, bars = 4, part = null, chordSpans = [], drums = false, title = "" } = {}) {
  const spb = 60 / (bpm > 0 ? bpm : 100);
  const mine = notes.filter((n) => part == null || n.part === part);
  if (!mine.length) return null;
  const firstBeat = Math.floor(mine[0].t / spb / beatsPerBar) * beatsPerBar;
  const length = bars * beatsPerBar;
  const out = [];
  for (const n of mine) {
    const start = n.t / spb - firstBeat;
    if (start < -1e-6 || start >= length - 1e-6) continue;
    out.push({ start: round(start), len: round(Math.max(0.05, Math.min((n.end - n.t) / spb, length - start))), pitch: n.n, vel: n.vel || 90 });
  }
  const chords = [];
  for (const c of chordSpans) {
    const s = Math.max(0, c.t / spb - firstBeat), e = Math.min(length, c.end / spb - firstBeat);
    if (e > s + 1e-6 && c.name && c.name !== "NC") chords.push({ start: round(s), len: round(e - s), name: c.name });
  }
  return { notes: out, bars, beatsPerBar, chords, kind: drums ? "groove" : "line", title };
}
const round = (v) => Math.round(v * 1000) / 1000;

const N = (start, len, pitch, vel = 92) => ({ start, len, pitch, vel });
const chordsOf = (names, beatsPerChord) => names.map((name, i) => ({ start: i * beatsPerChord, len: beatsPerChord, name }));
/** A few short starting points, one of each kind, so there is always something to begin with. */
export const STARTERS = [
  {
    id: "melody", title: "A short melody over C, Am, F, G", kind: "line", bars: 4, beatsPerBar: 4,
    chords: chordsOf(["C", "Am", "F", "G"], 4),
    notes: [N(0, 1, 64), N(1, 1, 67), N(2, 2, 72), N(4, 1, 69), N(5, 0.5, 67), N(5.5, 0.5, 64), N(6, 2, 64),
      N(8, 1, 65), N(9, 1, 69), N(10, 1.5, 72), N(11.5, 0.5, 71), N(12, 1, 71), N(13, 1, 67), N(14, 2, 62)],
  },
  {
    id: "bass", title: "A bass line over Dm7, G7, Cmaj7", kind: "line", bars: 4, beatsPerBar: 4,
    chords: chordsOf(["Dm7", "G7", "Cmaj7", "Cmaj7"], 4),
    notes: [N(0, 1, 38), N(1, 1, 41), N(2, 1, 45), N(3, 1, 44), N(4, 1, 43), N(5, 1, 47), N(6, 1, 50), N(7, 1, 49),
      N(8, 1, 48), N(9, 1, 52), N(10, 1, 55), N(11, 1, 52), N(12, 1.5, 48), N(13.5, 0.5, 47), N(14, 1, 45), N(15, 1, 43)],
  },
  {
    id: "comping", title: "Comping on the off-beats, Am7 to D7", kind: "line", bars: 2, beatsPerBar: 4,
    chords: chordsOf(["Am7", "D7"], 4),
    notes: [
      ...[0.5, 2.5, 3.5].flatMap((s) => [N(s, 0.4, 55, 80), N(s, 0.4, 60, 80), N(s, 0.4, 64, 80)]),
      ...[4.5, 6, 7.5].flatMap((s) => [N(s, 0.4, 54, 80), N(s, 0.4, 60, 80), N(s, 0.4, 66, 80)]),
    ],
  },
  {
    id: "groove", title: "A groove: kick, snare and hat", kind: "groove", bars: 2, beatsPerBar: 4, chords: [],
    notes: [
      ...[0, 1.5, 2.5, 4, 5.5, 6.75].map((s) => N(s, 0.25, 36, 100)),
      ...[1, 3, 5, 7].map((s) => N(s, 0.25, 38, 96)),
      ...[0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5].map((s, i) => N(s, 0.2, 42, i % 2 ? 60 : 84)),
    ],
  },
];
/** A starter as a line of its own (a copy, so practising never changes the starter). */
export function starterLine(id) {
  const s = STARTERS.find((x) => x.id === id) || STARTERS[0];
  return { notes: s.notes.map((n) => ({ ...n })), bars: s.bars, beatsPerBar: s.beatsPerBar, chords: s.chords.map((c) => ({ ...c })), kind: s.kind, title: s.title };
}

// ── How a pass sits against the line ──
/**
 * Marks for one pass. Each line note finds the nearest played note of the same pitch within `window` beats
 * (then the same pitch class, which is the same note in another register: a choice, not a slip). A line note
 * nobody played is "open": there for whenever it's wanted. A played note nothing matched is "new". Offsets
 * are in beats, negative for early. Played notes are matched once each.
 */
export function comparePass(line, played, { window = 0.3 } = {}) {
  const L = loopBeats(line);
  const used = new Set();
  const marks = line.notes.map((ln, i) => {
    let best = -1, bestD = Infinity, octave = false;
    for (const pass of [0, 1]) {
      for (let k = 0; k < played.length; k++) {
        if (used.has(k)) continue;
        const p = played[k];
        if (pass === 0 ? p.pitch !== ln.pitch : pc(p.pitch) !== pc(ln.pitch) || p.pitch === ln.pitch) continue;
        let d = p.start - ln.start;
        if (d > L / 2) d -= L;                 // wrapped round the loop's end (a pickup into the first note)
        if (d < -L / 2) d += L;
        if (Math.abs(d) <= window && Math.abs(d) < Math.abs(bestD)) { best = k; bestD = d; octave = pass === 1; }
      }
      if (best >= 0) break;
    }
    if (best < 0) return { index: i, status: "open" };
    used.add(best);
    return { index: i, status: "with", offset: round(bestD), octave, played: best };
  });
  const extras = played.map((p, k) => ({ p, k })).filter(({ k }) => !used.has(k)).map(({ p, k }) => ({ note: p, played: k, status: "new" }));
  return { marks, extras };
}

/** Where a beat sits, in words a musicker reads at a glance: "beat 3 of bar 2", "the and of beat 1 of bar 1". */
export function placeOf(start, beatsPerBar = 4) {
  const bar = Math.floor(start / beatsPerBar + 1e-9) + 1;
  const inBar = start - (bar - 1) * beatsPerBar;
  const beat = Math.floor(inBar + 1e-9) + 1, frac = inBar - (beat - 1);
  const where = Math.abs(frac) < 0.06 ? `beat ${beat}` : Math.abs(frac - 0.5) < 0.06 ? `the "and" of beat ${beat}` : `just after beat ${beat}`;
  return `${where} of bar ${bar}`;
}

/**
 * At most one quiet hint, and only for something that keeps happening: the same line note arriving early (or
 * late) by more than `lean` beats in at least `need` of the last `of` passes, the same way each time. Nothing
 * about notes left open (that is a choice) or notes of one's own (those are discoveries). Returns
 * { index, offset, text } or null. `history` is the list of comparePass results, oldest first.
 */
export function nextHint(history, line, { of = 3, need = 2, lean = 0.08 } = {}) {
  const recent = history.slice(-of);
  if (recent.length < need) return null;
  let best = null;
  for (let i = 0; i < line.notes.length; i++) {
    const offs = recent.map((h) => h.marks[i]).filter((m) => m && m.status === "with" && Math.abs(m.offset) > lean).map((m) => m.offset);
    if (offs.length < need) continue;
    const early = offs.filter((o) => o < 0).length, late = offs.length - early;
    if (early && late) continue;                     // both ways: that's feel, not a habit
    const mean = offs.reduce((a, b) => a + b, 0) / offs.length;
    if (!best || Math.abs(mean) > Math.abs(best.offset)) best = { index: i, offset: round(mean) };
  }
  if (!best) return null;
  const where = placeOf(line.notes[best.index].start, line.beatsPerBar);
  best.text = best.offset < 0
    ? `The note on ${where} has been arriving a little early. Leaning back on it is one option; so is keeping it.`
    : `The note on ${where} has been arriving a little late. Leaning into it is one option; so is keeping it.`;
  return best;
}

// ── The line follows the musicker ──
/**
 * Changes the musicker keeps making: a note of their own at the same place (to `grid` beats) and pitch in at
 * least `need` of the last `of` passes. Each comes with the line note it would replace, if one sits on that
 * place and wasn't played in those passes (an open note given up for the new one), or null (an added note).
 */
export function adoptions(history, played, line, { of = 3, need = 2, grid = 0.25 } = {}) {
  const recent = history.slice(-of), pres = played.slice(-of);
  if (recent.length < need) return [];
  const seen = new Map();
  recent.forEach((h, j) => {
    for (const x of h.extras) {
      const n = pres[j][x.played];
      const slot = Math.round(n.start / grid) * grid, key = `${slot}:${n.pitch}`;
      const e = seen.get(key) || { slot, pitch: n.pitch, count: 0, len: n.len, vel: n.vel };
      e.count++;
      seen.set(key, e);
    }
  });
  const out = [];
  for (const e of seen.values()) {
    if (e.count < need) continue;
    if (line.notes.some((ln) => ln.pitch === e.pitch && Math.abs(ln.start - e.slot) < grid / 2)) continue;
    const replaces = line.notes.findIndex((ln, i) =>
      Math.abs(ln.start - e.slot) < grid / 2 && line.kind !== "groove" && recent.every((h) => h.marks[i]?.status === "open"));
    out.push({ start: round(e.slot), pitch: e.pitch, len: round(Math.max(0.1, e.len)), vel: e.vel || 90, replaces: replaces >= 0 ? replaces : null });
  }
  return out.sort((a, b) => a.start - b.start);
}

/** The line with one change taken on (a note of the musicker's, in place of an open note or beside the rest). */
export function adopt(line, change) {
  const notes = line.notes.filter((_, i) => i !== change.replaces);
  notes.push({ start: change.start, len: change.len, pitch: change.pitch, vel: change.vel });
  notes.sort((a, b) => a.start - b.start || a.pitch - b.pitch);
  return { ...line, notes };
}

/** A note the musicker tapped to keep, at the place it was played, beside what's there. */
export function keepNote(line, note, { grid = 0.25 } = {}) {
  return adopt(line, { start: round(Math.round(note.start / grid) * grid), len: note.len, pitch: note.pitch, vel: note.vel || 90, replaces: null });
}

// ── Trading turns: the model's answer ──
// The answer is made from the musicker's own phrase, which is where peer learning starts: the partner listens
// first. One control, "lean", says how far it goes from what it heard:
//   0     echo: the phrase again over the chords that come next (each note keeps how it sat on its chord)
//   0.5   answer: echo, then some notes step toward the shared line (or away), and empty places borrow it
//   1     wander: the rhythm kept, most pitches redrawn from the chord's scale (the mutating loop's idea)
// Every draw is seeded, so a seed, a phrase and a lean always give the same answer.

/** The phrase, played again from `atBeat` over the chords there (each note moved with its chord, then into its scale). */
export function echoPhrase(phrase, { from = 0, to = 0, chords = [], kind = "line", length = 4 } = {}) {
  return phrase.map((n) => {
    if (kind === "groove") return { ...n, start: n.start - from + to };
    const was = parseChord(chordAt(chords, n.start)?.name);
    const now = parseChord(chordAt(chords, (n.start - from + to) % Math.max(length, 1e-9))?.name);
    let pitch = n.pitch;
    if (was && now) {
      let move = pc(now.root - was.root);
      if (move > 6) move -= 12;
      pitch = nearestIn(pitch + move, chordScale(now));
    }
    return { ...n, start: n.start - from + to, pitch };
  });
}

/** The shared line's pitch sounding at beat b (the last note started at or before it), or null. */
function lineAt(line, b) {
  let p = null;
  for (const n of line.notes) if (n.start <= b + 1e-9) p = n.pitch; else break;
  return p;
}

/**
 * The partner's turn: `phrase` is what the musicker played in their turn (beats from the loop's start, between
 * `from` and from + turn), answered from `to` for `turn` beats. With an empty phrase the partner plays the
 * shared line for that turn, and goes on.
 */
export function answer(phrase, line, { lean = 0.4, from = 0, to = 0, turn = 4, seed = 1 } = {}) {
  const L = loopBeats(line), kind = line.kind;
  const own = phrase.filter((n) => n.start >= from - 1e-9 && n.start < from + turn - 1e-9);
  if (!own.length) return line.notes.filter((n) => n.start >= to - 1e-9 && n.start < to + turn - 1e-9).map((n) => ({ ...n }));
  const rnd = mulberry32(seed);
  const echo = echoPhrase(own, { from, to, chords: line.chords, kind, length: L });
  const lean01 = clamp(lean, 0, 1);
  const vary = clamp((lean01 - 0.2) / 0.8, 0, 1);       // how many notes change at all
  const wander = clamp((lean01 - 0.6) / 0.4, 0, 1);     // how far a change may go from the line
  let prev = null;
  const out = echo.map((n) => {
    let pitch = n.pitch;
    if (kind !== "groove" && rnd() < vary) {
      const sc = chordScale(parseChord(chordAt(line.chords, n.start % L)?.name));
      const guide = lineAt(line, n.start % L);
      if (guide != null && rnd() > wander) {
        // a step toward the line (or, now and then, past it: the partner has ideas too)
        const dir = Math.sign(guide - pitch) || (rnd() < 0.5 ? -1 : 1);
        pitch = stepBy(pitch, sc, rnd() < 0.8 ? dir : -dir);
      } else {
        pitch = stepBy(pitch, sc, Math.round((rnd() * 2 - 1) * (2 + 3 * wander)) || 1);
      }
      if (pitch === prev) pitch = stepBy(pitch, sc, rnd() < 0.5 ? 1 : -1);   // no repeat where a change was asked for
    }
    prev = pitch;
    return { ...n, pitch, vel: clamp(Math.round(n.vel || 90), 1, 127) };
  });
  // Empty places borrow the line: where the musicker left a beat open, the partner may fill it from the line.
  if (lean01 > 0.25 && lean01 < 0.85) {
    for (const ln of line.notes) {
      if (ln.start < to - 1e-9 || ln.start >= to + turn - 1e-9) continue;
      const near = out.some((n) => Math.abs(n.start - ln.start) < 0.5);
      if (!near && rnd() < 0.5) out.push({ ...ln });
    }
  }
  return out.sort((a, b) => a.start - b.start || a.pitch - b.pitch);
}
/** `pitch` moved `k` steps along the scale (pitch classes `sc`), from wherever it is. */
export function stepBy(pitch, sc, k) {
  if (!k) return pitch;
  let p = nearestIn(pitch, sc);
  const dir = Math.sign(k);
  for (let i = 0; i < Math.abs(k); i++) { do { p += dir; } while (!sc.includes(pc(p))); }
  return clamp(p, 0, 127);
}

// ── Keeping the practice ──
/** A type-1 MIDI file of named parts ([{ name, notes, channel }]) in beats, at `bpm`, with chord names as markers. */
export function practiceSmf(parts, { bpm = 100, beatsPerBar = 4, chords = [], tpb = 480 } = {}) {
  const vlq = (n) => { const o = [n & 0x7f]; while ((n >>= 7)) o.unshift((n & 0x7f) | 0x80); return o; };
  const text = (s) => Array.from(new TextEncoder().encode(String(s).slice(0, 120)));
  const chunk = (bytes) => [0x4d, 0x54, 0x72, 0x6b, (bytes.length >>> 24) & 0xff, (bytes.length >>> 16) & 0xff, (bytes.length >>> 8) & 0xff, bytes.length & 0xff, ...bytes];
  const us = Math.round(60000000 / (bpm > 0 ? bpm : 100));
  const conductor = [0, 0xff, 0x51, 3, (us >> 16) & 0xff, (us >> 8) & 0xff, us & 0xff, 0, 0xff, 0x58, 4, beatsPerBar & 0xff, 2, 24, 8];
  let now = 0;
  for (const c of [...chords].sort((a, b) => a.start - b.start)) {
    const t = Math.round(c.start * tpb), tx = text(c.name);
    conductor.push(...vlq(t - now), 0xff, 0x06, ...vlq(tx.length), ...tx);
    now = t;
  }
  conductor.push(0, 0xff, 0x2f, 0);
  const tracks = [chunk(conductor)];
  for (const part of parts) {
    const ch = (part.channel ?? 0) & 0x0f, msgs = [];
    for (const n of part.notes) {
      const on = Math.max(0, Math.round(n.start * tpb)), off = Math.max(on + 1, Math.round((n.start + n.len) * tpb));
      msgs.push({ t: on, o: 1, b: [0x90 | ch, n.pitch & 0x7f, clamp(Math.round(n.vel || 90), 1, 127)] });
      msgs.push({ t: off, o: 0, b: [0x80 | ch, n.pitch & 0x7f, 0] });
    }
    msgs.sort((a, b) => a.t - b.t || a.o - b.o);
    const nm = text(part.name), tr = [0, 0xff, 0x03, ...vlq(nm.length), ...nm];
    let at = 0;
    for (const m of msgs) { tr.push(...vlq(m.t - at), ...m.b); at = m.t; }
    tr.push(0, 0xff, 0x2f, 0);
    tracks.push(chunk(tr));
  }
  const head = [0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 1, 0, tracks.length, tpb >> 8, tpb & 0xff];
  return new Uint8Array([...head, ...tracks.flat()]);
}
