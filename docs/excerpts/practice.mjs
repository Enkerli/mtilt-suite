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
export function lineFromTake(notes, { bpm, beatsPerBar = 4, bars = 4, part = null, chordSpans = [], drums = false, title = "", fromBar = 0 } = {}) {
  const spb = 60 / (bpm > 0 ? bpm : 100);
  const mine = notes.filter((n) => part == null || n.part === part);
  if (!mine.length) return null;
  // `fromBar`: the window's first bar, counted from the bar of the first note (0: the first bars, as before).
  const firstBeat = (Math.floor(mine[0].t / spb / beatsPerBar) + Math.max(0, Math.floor(fromBar))) * beatsPerBar;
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

/** How many bars a take spans, from the bar of its first note to the end of its last (what lineFromTake can window). */
export function takeBarCount(notes, { bpm, beatsPerBar = 4, part = null } = {}) {
  const spb = 60 / (bpm > 0 ? bpm : 100);
  const mine = notes.filter((n) => part == null || n.part === part);
  if (!mine.length) return 0;
  const first = Math.floor(mine[0].t / spb / beatsPerBar) * beatsPerBar;
  const last = Math.max(...mine.map((n) => n.t / spb));
  return Math.max(1, Math.floor((last - first) / beatsPerBar + 1e-6) + 1);
}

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
    if (was && now && was.name !== now.name) {   // over the same chord, an echo is the phrase as it was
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
export function answer(phrase, line, { lean = 0.4, from = 0, to = 0, turn = 4, seed = 1, feel = null, step = 0.5 } = {}) {
  const L = loopBeats(line), kind = line.kind;
  const own = phrase.filter((n) => n.start >= from - 1e-9 && n.start < from + turn - 1e-9);
  if (!own.length) return line.notes.filter((n) => n.start >= to - 1e-9 && n.start < to + turn - 1e-9).map((n) => ({ ...n }));
  const rnd = mulberry32(seed);
  const echo = echoPhrase(own, { from, to, chords: line.chords, kind, length: L });
  const lean01 = clamp(lean, 0, 1);
  const vary = clamp((lean01 - 0.2) / 0.8, 0, 1);       // how many notes change at all
  const wander = clamp((lean01 - 0.6) / 0.4, 0, 1);     // how far a change may go from the line
  // Keep the opening intact (Motifs Exchange's rule): below the far end of the range, only the notes from
  // about the last two fifths of the onsets on may change, so the answer starts as an answer to what was heard.
  const onsets = [...new Set(echo.map((n) => n.start))].sort((a, b) => a - b);
  const split = lean01 >= 0.8 ? -Infinity : onsets[Math.floor(onsets.length * 0.58)] ?? -Infinity;
  let prev = null;
  let out = echo.map((n) => {
    let pitch = n.pitch;
    if (kind !== "groove" && n.start >= split - 1e-9 && rnd() < vary) {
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
  // A groove answers with a stroke of its own after the last one; comping turns its last voicing over.
  if (vary > 0 && kind === "groove") {
    const last = onsets.at(-1), at = last + step < to + turn - 1e-9 ? last + step : Math.max(to, last - step);
    const pool = [38, 47, 43, 42], p = pool[Math.floor(rnd() * pool.length)];
    if (!out.some((n) => Math.abs(n.start - at) < 1e-6 && n.pitch === p)) out.push({ start: at, len: 0.15, pitch: p, vel: 70 });
  }
  if (vary > 0 && roleOf(line) === "comp") {
    const last = onsets.at(-1), group = out.filter((n) => Math.abs(n.start - last) < 0.1).sort((a, b) => a.pitch - b.pitch);
    if (group.length > 1) { const low = group[0]; if (low.pitch + 12 < 84) low.pitch += 12; }
  }
  // Empty places borrow the line: where the musicker left a beat open, the partner may fill it from the line.
  if (lean01 > 0.25 && lean01 < 0.85) {
    for (const ln of line.notes) {
      if (ln.start < to - 1e-9 || ln.start >= to + turn - 1e-9) continue;
      const near = out.some((n) => Math.abs(n.start - ln.start) < 0.5);
      if (!near && rnd() < 0.5) out.push({ ...ln });
    }
  }
  out = out.sort((a, b) => a.start - b.start || a.pitch - b.pitch);
  // A taught feel colours the answer a little (timing, velocity, length: never pitches).
  return feel ? expressFeel(out, feel, { role: roleOf(line), step, amount: 0.42, offset: to }) : out;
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
/** A type-1 MIDI file of named parts ([{ name, notes, channel, cc? }]) in beats, at `bpm`, with chord names as markers; cc is breath (CC2), [{ start, value }]. */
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
    for (const c of part.cc || []) msgs.push({ t: Math.max(0, Math.round(c.start * tpb)), o: 0.5, b: [0xb0 | ch, 2, clamp(Math.round(c.value), 0, 127)] });   // breath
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

// ── From Motifs Exchange 0.4 (Alex's practice companion, CC0): roles, charts, calls from a rhythm, hearings,
// and a taught feel. Written afresh here in beats; the feel profile keeps Exchange's own format, so a profile
// saved in either opens in the other.

/** The role a line plays, in Exchange's (and Motifs Band's) words: lead, bass, comp or kit. */
export function roleOf(line) {
  if (line.role) return line.role;
  if (line.kind === "groove") return "kit";
  const ns = line.notes;
  if (!ns.length) return "lead";
  const stacked = ns.filter((n, i) => ns.some((m, j) => j !== i && Math.abs(m.start - n.start) < 0.06)).length;
  if (stacked > ns.length / 2) return "comp";
  const mean = ns.reduce((a, n) => a + n.pitch, 0) / ns.length;
  return mean < 52 ? "bass" : "lead";
}
export const ROLES = { lead: "Melody", bass: "Bass", comp: "Comping", kit: "Drums" };

/**
 * A chart, as Exchange and the suite's leadsheets write it: bars between bars, one or two chord symbols a bar,
 * one to four bars ("Dm7 | G7 | Cmaj7 | A7", "Dm7 G7 | Cmaj7"). Returns { bars, chords } in beats, or throws
 * an error a musicker can act on.
 */
export function parseChart(text, beatsPerBar = 4) {
  const bars = String(text || "").trim().replace(/^\||\|$/g, "").split("|").map((b) => b.trim());
  if (!bars.length || bars.length > 4 || bars.some((b) => !b)) throw new Error("Write one to four bars, between bars: Dm7 | G7 | Cmaj7 | A7.");
  const chords = [];
  bars.forEach((b, i) => {
    const names = b.split(/\s+/);
    if (names.length > 2) throw new Error("One or two chords a bar, like Dm7 G7 | Cmaj7.");
    names.forEach((name, j) => {
      if (!parseChord(name)) throw new Error(`${name} isn't a chord this reads. Try Dm7, G7, Cmaj7, Bm7b5 or F#m.`);
      const len = beatsPerBar / names.length;
      chords.push({ start: i * beatsPerBar + j * len, len, name });
    });
  });
  return { bars: bars.length, chords };
}

/** Pitches of a voicing for a chord, around middle C: three of its tones, close. */
function voicingOf(ch) {
  const t = ch.tones, third = t[1] ?? t[0];
  const low = nearestIn(58, [third]);
  return [low, low + ((((t[2] ?? t[0]) - third) % 12) + 12) % 12, low + ((((t[3] ?? t[0]) - third) % 12) + 12) % 12].sort((a, b) => a - b);
}

/** A simple call over chords for a role: what Exchange calls a starter. The same chords always give the same call. */
export function simpleCall({ chords, bars, beatsPerBar = 4, role = "lead" }) {
  const notes = [];
  const at = (b) => parseChord(chordAt(chords, b)?.name) || parseChord("C");
  for (let bar = 0; bar < bars; bar++) {
    const b0 = bar * beatsPerBar;
    if (role === "kit") {
      for (let k = 0; k < beatsPerBar; k++) {
        notes.push({ start: b0 + k, len: 0.15, pitch: 42, vel: k ? 60 : 78 });
        notes.push({ start: b0 + k, len: 0.2, pitch: k % 2 ? 38 : 36, vel: 94 });
      }
    } else if (role === "comp") {
      for (const [t, len, vel] of [[0, 0.75, 68], [1.5, 0.4, 84], [2.5, 0.4, 70]]) for (const p of voicingOf(at(b0 + t))) notes.push({ start: b0 + t, len, pitch: p, vel });
    } else {
      const steps = role === "bass" ? [[0, 0, 0.85], [1.5, 2, 0.4], [2, 0, 0.75], [3, 1, 0.7]] : [[0, 0, 0.8], [1, 1, 0.35], [1.5, 2, 0.8], [3, -1, 0.75]];
      for (const [t, k, len] of steps) {
        const ch = at(b0 + t), base = (role === "bass" ? 36 : 60) + ch.root - (ch.root > 7 ? 12 : 0);
        const tone = k < 0 ? ch.root + 5 : ch.tones[k] ?? ch.root;
        notes.push({ start: b0 + t, len, pitch: nearestIn(base + ((tone - ch.root + 12) % 12), chordScale(ch)), vel: t === 0 ? 91 : t === 1.5 ? 83 : 72 });
      }
    }
  }
  return { notes, bars, beatsPerBar, chords, kind: role === "kit" ? "groove" : "line", role, title: `${ROLES[role]} over ${chords.map((c) => c.name).join(" ")}` };
}

/**
 * A call from a rhythm: a Serpe pattern (UPI steps, as @enkerli/upi's parseUPI gives them, with accents) laid
 * over each bar. Melody and bass walk the chord's scale from the notes of `from` (or a plain start), comping
 * plays a voicing, drums alternate kick and snare.
 */
export function rhythmCall({ chords, bars, beatsPerBar = 4, role = "lead", steps, accents = [], from = [] }) {
  if (!steps?.some(Boolean)) throw new Error("That rhythm has no onsets.");
  const notes = [], per = beatsPerBar / steps.length, len = per * 0.78;
  let k = 0;
  for (let bar = 0; bar < bars; bar++) {
    steps.forEach((on, i) => {
      if (!on) return;
      const t = bar * beatsPerBar + i * per, ch = parseChord(chordAt(chords, t)?.name) || parseChord("C"), vel = accents[i] ? 102 : 76;
      if (role === "comp") for (const p of voicingOf(ch)) notes.push({ start: t, len, pitch: p, vel });
      else if (role === "kit") notes.push({ start: t, len: 0.15, pitch: k % 2 ? 38 : 36, vel });
      else {
        const src = from.length ? from[k % from.length].pitch : (role === "bass" ? 38 : 64) + (k % 3) * 2;
        notes.push({ start: t, len, pitch: nearestIn(src, chordScale(ch)), vel });
      }
      k++;
    });
  }
  return { notes, bars, beatsPerBar, chords, kind: role === "kit" ? "groove" : "line", role, title: `${ROLES[role]} on a rhythm` };
}

const NAMES = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
const KIT = { 35: "kick", 36: "kick", 37: "rim", 38: "snare", 39: "clap", 40: "snare", 42: "hat", 44: "pedal hat", 46: "open hat", 41: "low tom", 43: "low tom", 45: "mid tom", 47: "mid tom", 48: "high tom", 50: "high tom", 49: "crash", 51: "ride" };
/** A note's name for a musicker: "A♭4", or a kit piece for drums. */
// ── Spelling, for the Grand Staff ──
const FLAT_ROOTS = new Set([5, 10, 3, 8, 1, 6]);        // F, B♭, E♭, A♭, D♭, G♭ (major): their keys spell with flats
const FLAT_MINOR = new Set([2, 7, 0, 5, 10, 3]);        // D, G, C, F, B♭, E♭ (minor): relatives of those
/** Whether a chord's key spells with flats ("F", "B♭7", "Dm7", "Cm" do; "G7", "Am", "E" don't). */
export function prefersFlats(name) {
  const ch = parseChord(name);
  if (!ch) return false;
  if (/^[A-G][b♭]/.test(String(name))) return true;
  const minor = ch.tones.includes(pc(ch.root + 3)) && !ch.tones.includes(pc(ch.root + 4));
  return (minor ? FLAT_MINOR : FLAT_ROOTS).has(ch.root);
}
const SHARP_SPELL = [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [3, 0], [3, 1], [4, 0], [4, 1], [5, 0], [5, 1], [6, 0]];
const FLAT_SPELL = [[0, 0], [1, -1], [1, 0], [2, -1], [2, 0], [3, 0], [4, -1], [4, 0], [5, -1], [5, 0], [6, -1], [6, 0]];
/**
 * A pitch as written: its letter (0 = C … 6 = B), accidental (−1, 0, 1), octave, and `step`, its line or space
 * counted in diatonic steps from C−1 (middle C, 60, is step 35; each line or space up is one more).
 */
export function spell(p, flats = false) {
  const [letter, acc] = (flats ? FLAT_SPELL : SHARP_SPELL)[pc(p)];
  const octave = Math.floor((p - acc) / 12) - 1;
  return { letter, acc, octave, step: (octave + 1) * 7 + letter, name: "CDEFGAB"[letter] + (acc > 0 ? "♯" : acc < 0 ? "♭" : "") + octave };
}

export const nameOf = (p, kind = "line") => (kind === "groove" ? KIT[p] || `drum ${p}` : `${NAMES[pc(p)]}${Math.floor(p / 12) - 1}`);

/**
 * Differences between a call and a take, each as one possible hearing, never a verdict (Exchange's words for
 * it): a note in another colour, a note sitting ahead or behind, a note added, room left around one. Notes are
 * paired one to one, nearest first, by place and pitch (drums by kit piece), within `window` beats. Sorted by
 * place: [{ at, kind: "colour" | "time" | "added" | "room", text, call?, take? }].
 */
export function hearings(call, take, { chords = [], kind = "line", bpm = 100, window = 0.45 } = {}) {
  if (!take.length) return [];
  const edges = [];
  call.forEach((a, i) => take.forEach((b, j) => {
    const dt = b.start - a.start, dp = b.pitch - a.pitch;
    if (Math.abs(dt) > window || (kind === "groove" && dp)) return;
    edges.push({ i, j, dt, dp, w: Math.abs(dt) + Math.min(0.354, Math.abs(dp) * 0.092) });
  }));
  const usedA = new Set(), usedB = new Set(), out = [];
  for (const { i, j, dt, dp } of edges.sort((x, y) => x.w - y.w)) {
    if (usedA.has(i) || usedB.has(j)) continue;
    usedA.add(i); usedB.add(j);
    const a = call[i], b = take[j], ms = Math.round((Math.abs(dt) * 60000) / bpm);
    if (dp) out.push({ at: b.start, kind: "colour", call: a, take: b, text: `${nameOf(b.pitch, kind)} in place of ${nameOf(a.pitch, kind)}${chordAt(chords, b.start) ? ` over ${chordAt(chords, b.start).name}` : ""}. Hear both colours.` });
    else if (ms >= 48 && Math.abs(dt) > 0.04) out.push({ at: b.start, kind: "time", call: a, take: b, text: `${nameOf(b.pitch, kind)} sits about ${ms} ms ${dt > 0 ? "behind" : "ahead of"} the call. Listen for the space that creates.` });
  }
  take.forEach((b, j) => { if (!usedB.has(j)) out.push({ at: b.start, kind: "added", take: b, text: `You added ${nameOf(b.pitch, kind)}. It could start a new phrase.` }); });
  call.forEach((a, i) => { if (!usedA.has(i)) out.push({ at: a.start, kind: "room", call: a, text: `The call has ${nameOf(a.pitch, kind)} here. Your take leaves room around it.` }); });
  return out.sort((x, y) => x.at - y.at);
}

// ── A taught feel ──
// Running averages of where an attack sits against its grid step, how hard and how long, per role and
// position in the bar, for each subdivision; drums per kit piece. Never pitches, never the chart. Exchange's
// format ("motifs-exchange-1"), in its ticks (480 a quarter): steps of 120 (sixteenths), 160 (triplet
// eighths) or 240 (eighths), a bar of 4/4. Taught only when the musicker asks.
const TPQ = 480, BAR = 1920;
export const FEEL_FORMAT = "motifs-exchange-1";
export const emptyFeel = () => ({ format: FEEL_FORMAT, parts: {} });
const stepTicks = (step) => { const t = Math.round(step * TPQ); return t === 120 || t === 160 || t === 240 ? t : 240; };
const slotOf = (role, stepT, i, p) => `${i % (BAR / stepT)}${role === "kit" ? `-${p}` : ""}`;

/** The feel with one take taught to it (a new object; the strongest note on each step counts once). */
export function teachFeel(feel, notes, { role = "lead", step = 0.5 } = {}) {
  const out = JSON.parse(JSON.stringify(feel || emptyFeel()));
  const st = stepTicks(step), key = `${role}-${st}`;
  const part = (out.parts[key] ??= { takes: 0, slots: {} });
  const best = new Map();
  for (const n of notes) {
    const t = Math.round(n.start * TPQ), i = Math.round(t / st), id = `${i}${role === "kit" ? `-${n.pitch}` : ""}`;
    if (!best.has(id) || best.get(id).vel < n.vel) best.set(id, { t, i, p: n.pitch, vel: Math.round(n.vel || 90), d: Math.round(n.len * TPQ) });
  }
  if (!best.size) return out;
  for (const { t, i, p, vel, d } of best.values()) {
    const s = (part.slots[slotOf(role, st, i, p)] ??= [0, 0, 0, 0]);
    s[0]++; s[1] += t - i * st; s[2] += vel; s[3] += Math.max(1, Math.min(960, d));
  }
  part.takes++;
  return out;
}
/** A feel profile from its JSON (Exchange's or this page's), checked as Exchange checks it, or an error. */
export function loadFeel(text) {
  const v = typeof text === "string" ? JSON.parse(text) : text;
  if (v?.format !== FEEL_FORMAT || !v.parts || typeof v.parts !== "object") throw new Error("That isn't a feel profile (Motifs Exchange's or the Take Player's).");
  const out = emptyFeel();
  for (const [name, x] of Object.entries(v.parts)) {
    if (!/^(lead|comp|bass|kit)-(120|160|240)$/.test(name) || !Number.isSafeInteger(x?.takes) || x.takes < 1) throw new Error("That feel profile has a part this can't read.");
    const y = (out.parts[name] = { takes: x.takes, slots: {} });
    for (const [i, a] of Object.entries(x.slots || {})) {
      if (!/^(?:[0-9]|1[0-5])(?:-[0-9]{1,3})?$/.test(i) || !Array.isArray(a) || a.length !== 4 || !a.every(Number.isSafeInteger) || a[0] < 1
        || Math.abs(a[1] / a[0]) > 120 || a[2] / a[0] > 127 || a[2] < 0 || a[3] < 1 || a[3] / a[0] > 960) throw new Error("That feel profile has a step this can't read.");
      y.slots[i] = a.slice();
    }
  }
  return out;
}
/** What a feel holds for a role and step, in words: "Melody in eighths, taught from 3 takes". */
export function describeFeel(feel) {
  const parts = Object.entries(feel?.parts || {});
  if (!parts.length) return "";
  const step = { 120: "sixteenths", 160: "triplet eighths", 240: "eighths" };
  return parts.map(([k, x]) => { const [r, st] = k.split("-"); return `${ROLES[r]} in ${step[st]}, from ${x.takes} take${x.takes === 1 ? "" : "s"}`; }).join("; ");
}
function feelAt(feel, role, step, start, pitch) {
  const st = stepTicks(step), part = feel?.parts?.[`${role}-${st}`];
  if (!part) return null;
  const i = Math.round((start * TPQ) / st), s = part.slots[slotOf(role, st, i, pitch)];
  return s ? { i, st, offset: s[1] / s[0], vel: s[2] / s[0], len: s[3] / s[0] } : null;
}
/** Notes leaning `amount` of the way toward the feel where it has something to say. `offset`: where the notes' bar 1 sits. */
export function expressFeel(notes, feel, { role = "lead", step = 0.5, amount = 0.64, offset = 0 } = {}) {
  return notes.map((n) => {
    const f = feelAt(feel, role, step, n.start - offset, n.pitch);
    if (!f) return n;
    const pos = (f.i * f.st + clamp(f.offset, -f.st * 0.34, f.st * 0.34)) / TPQ + offset;
    return {
      ...n,
      start: Math.max(0, n.start + amount * (pos - n.start)),
      len: role === "kit" ? n.len : Math.max(0.05, n.len + amount * (f.len / TPQ - n.len)),
      vel: clamp(Math.round((n.vel || 90) + amount * (f.vel - (n.vel || 90))), 1, 127),
    };
  });
}

/**
 * The guides, as Exchange has them, on a copy: Beat pulls each note `strength` of the way to its step (or to
 * where the taught feel puts that step, with `pocket`); Chord scale then brings pitches into the scale of the
 * chord under them. Drums keep their pitches. What was played is never changed.
 */
export function guide(notes, { beat = false, step = 0.5, strength = 1, pocket = false, feel = null, scale = false, chords = [], role = "lead", kind = "line" } = {}) {
  return notes.map((n) => {
    let start = n.start, pitch = n.pitch;
    if (beat) {
      const i = Math.round(start / step), f = pocket ? feelAt(feel, role, step, start, pitch) : null;
      const target = i * step + (f ? clamp(f.offset / TPQ, -step * 0.3, step * 0.3) : 0);
      start = Math.max(0, start + clamp(strength, 0, 1) * (target - start));
    }
    if (scale && kind !== "groove") {
      const ch = parseChord(chordAt(chords, start)?.name);
      if (ch) pitch = nearestIn(pitch, chordScale(ch));
    }
    return { ...n, start, pitch };
  });
}

// ── From Motifs Relay 0.5 (Alex's, CC0): pass one bar of a take round the band ──
// A take's bar becomes a gesture: each group of near-simultaneous attacks keeps its time, length and loudness,
// and how far its note sits above the chord's root (drums: a degree from the kit piece). Over new chords the
// solo player takes the gesture up relative to the new roots; then the whole band shares its rhythm: melody on
// top, keys adding shells, bass on some attacks, the kit mapping accents. "What should stay?" protects one
// attack: its interval to the root survives even with the chord-scale guide on. Written afresh in beats.
const DRUM_DEGREE = { 36: 0, 38: 7, 42: 3, 46: 10, 49: 0, 51: 5 };
export const RELAY_ROLES = ["lead", "comp", "bass", "kit"];

/** The take's attack groups (within 1/15 of a beat), each its strongest note or the protected one, with its degree. */
export function relayCells(take, { chords = [], role = "lead", pin = -1 } = {}) {
  const groups = [];
  take.forEach((n, i) => {
    let g = groups.at(-1);
    const pinned = i === pin;
    if (!g || n.start - g.start > 1 / 15) groups.push((g = { start: n.start, vel: 0 }));
    if (pinned || (!g.pin && (n.vel || 90) >= g.vel)) {
      const ch = parseChord(chordAt(chords, n.start)?.name), root = ch ? ch.root : 0;
      Object.assign(g, { t: n.start, len: n.len, pitch: n.pitch, vel: n.vel || 90, pin: pinned,
        degree: role === "kit" ? DRUM_DEGREE[n.pitch] ?? 5 : pc(n.pitch - root), drum: role === "kit" ? n.pitch : null });
    }
  });
  return groups;
}

/** What a phrase looks like for borrowing: the loudest attack in each sixteenth of the bar, and its contour. */
export function relaySignature(notes) {
  const v = Array(16).fill(0), seq = [];
  let last = -1;
  for (const n of [...notes].sort((a, b) => a.start - b.start)) {
    const i = Math.min(15, Math.round(n.start / 0.25));
    v[i] = Math.max(v[i], (n.vel || 90) / 127);
    if (i !== last) { seq.push(n.pitch); last = i; }
  }
  return { v, dir: seq.slice(1).map((p, i) => Math.sign(p - seq[i])) };
}
/** The remembered take most like this one (loudness by sixteenth, then contour), never this very take; or null. */
export function closestTake(take, bank) {
  const x = relaySignature(take.notes);
  let best = null, cost = Infinity;
  for (const b of bank) {
    if (b.role === take.role && JSON.stringify(toTicks(b.notes)) === JSON.stringify(toTicks(take.notes))) continue;   // the same take, kept or not
    const y = relaySignature(b.notes);
    let d = x.v.reduce((s, v, i) => s + (v - y.v[i]) ** 2, 0);
    if (take.role !== "kit" && b.role !== "kit") d += 0.22 * x.dir.reduce((s, k, i) => s + Math.abs(k - (y.dir[i] ?? 0)), 0);
    if (d < cost) { best = b; cost = d; }
  }
  return best;
}
/** The cells with the second half borrowed from another take's cells (or its first half, moved), the protected attack kept. */
export function borrowEnding(cells, donor) {
  let end = donor.filter((z) => z.t >= 2).map((z) => ({ ...z, pin: false }));
  if (!end.length) end = donor.map((z) => ({ ...z, t: z.t + 2, pin: false }));
  const keep = cells.filter((z) => z.t < 2 || z.pin);
  return keep.concat(end.filter((z) => keep.every((k) => Math.abs(z.t - k.t) > 0.1))).sort((a, b) => a.t - b.t);
}

/**
 * One bar of the relay, over `chords` (beats 0–4 of that bar). `ensemble` false: the solo player alone
 * (`solo`: lead, comp, bass or kit); true: the whole band shares the rhythm. Options as Relay has them: Beat
 * (step, strength), Displacement (one step later, round the bar), Chord scale (never for the protected
 * attack). Returns { parts: { lead, comp, bass, kit }, pinned: [{ t, pitch, chord }] } in beats from the bar.
 */
export function relayBar(cells, { chords = [], solo = "bass", ensemble = false, scale = true, beat = false, step = 0.5, strength = 1, shift = false, soft = 0.72 } = {}) {
  const parts = { lead: [], comp: [], bass: [], kit: [] }, pinned = [], onsets = [];
  const add = (r, t, len, pitch, vel) => parts[r].push({ start: t, len: Math.max(0.05, Math.min(len, 4 - t)), pitch, vel: clamp(Math.round(ensemble && r !== solo ? vel * soft : vel), 1, 127) });
  let top = 68, low = 40;
  cells.forEach((z, k) => {
    let t = z.t;
    if (beat) t += (Math.min(4 - step, Math.round(t / step) * step) - t) * clamp(strength, 0, 1);
    if (shift) t = (t + step) % 4;
    t = clamp(t, 0, 3.999);
    const ch = parseChord(chordAt(chords, t)?.name) || parseChord("C");
    const rel = pc(ch.root + z.degree);
    const q = scale && !z.pin ? nearestUp(60 + rel, chordScale(ch)) : 60 + rel;
    let hi = nearestIn(top, [pc(q)]), lo = nearestIn(low, [pc(q)]);
    hi = hi < 60 ? hi + 12 : hi > 79 ? hi - 12 : hi;
    lo = lo < 32 ? lo + 12 : lo > 50 ? lo - 12 : lo;
    top = hi; low = lo;
    if (z.pin) pinned.push({ t, pitch: hi, chord: ch.name });
    const len = z.drum != null && z.len <= 0.21 ? 0.32 : z.len, vel = z.vel;
    const drum = z.drum ?? (k === 0 ? 36 : z.pin ? 47 : vel > 82 ? 38 : k % 2 ? 42 : 43);
    if (ensemble || solo === "lead") add("lead", t, clamp(len, 0.125, 1.33), hi, vel);
    if ((!ensemble && solo === "bass") || (ensemble && (k === 0 || z.pin || k % 2 === 0))) add("bass", t, clamp(len * 0.85, 0.15, 0.875), solo === "bass" || z.pin ? lo : nearestIn(39, [ch.root]), vel + 4);
    if ((!ensemble && solo === "comp") || (ensemble && (z.pin || k % 2 === 1))) {
      const shell = [ch.tones[1] ?? ch.root, ch.tones[3] ?? ch.tones[0]];
      for (const p of new Set([nearestIn(55, [shell[0]]), nearestIn(61, [shell[1]]), hi])) add("comp", t, clamp(len * 0.72, 0.17, 0.73), p, vel * (p === hi ? 0.86 : 0.7));
    }
    if (solo === "kit" || ensemble) add("kit", t, 0.14, drum, vel * (z.pin ? 1 : 0.86));
    onsets.push(t);
  });
  if (ensemble || solo === "kit") {
    for (let t = 0; t < 4; t += 0.5) {
      if (t % 1 === 0) add("kit", t, 0.14, t % 2 ? 38 : 36, t % 2 ? 82 : 87);
      if (onsets.every((o) => Math.abs(o - t) > 0.11)) add("kit", t, 0.11, 42, t % 1 ? 46 : 60);
    }
  }
  if (ensemble) {
    // Every chord in the bar gets a root and a voicing where nobody played one.
    for (const c of chords) {
      const ch = parseChord(c.name);
      if (!ch || c.start >= 4) continue;
      if (!parts.bass.some((n) => Math.abs(n.start - c.start) < 0.19)) add("bass", c.start, 0.6, nearestIn(39, [ch.root]), 94);
      if (!parts.comp.some((n) => Math.abs(n.start - c.start) < 0.19)) for (const p of voicingOf(ch)) add("comp", c.start, 0.62, p, 63);
    }
  }
  for (const r of RELAY_ROLES) parts[r].sort((a, b) => a.start - b.start || a.pitch - b.pitch);
  return { parts, pinned, onsets };
}

/** The nearest pitch in `pcs`, the one above on a tie (as Relay pulls D♭ up to D over G7). */
function nearestUp(pitch, pcs) {
  for (let d = 0; d < 12; d++) { if (pcs.includes(pc(pitch + d))) return pitch + d; if (pcs.includes(pc(pitch - d))) return pitch - d; }
  return pitch;
}

/** Guide chords: a quiet root, third and seventh under each chord, for the bars that ask for them. */
export function guideChords(chords) {
  const out = [];
  for (const c of chords) {
    const ch = parseChord(c.name);
    if (!ch) continue;
    for (const p of new Set([nearestIn(46, [ch.root]), nearestIn(56, [ch.tones[1] ?? ch.root]), nearestIn(61, [ch.tones[3] ?? ch.tones[2] ?? ch.root])]))
      out.push({ start: c.start, len: c.len * 0.9, pitch: p, vel: 38 });
  }
  return out;
}

// ── A vocabulary of takes (Relay's "motifs-relay/1", up to 48 one-bar phrases, in its ticks) ──
export const VOCABULARY_FORMAT = "motifs-relay/1";
const toTicks = (ns) => ns.map((n) => [Math.round(n.start * TPQ), Math.max(1, Math.round(n.len * TPQ)), n.pitch, clamp(Math.round(n.vel || 90), 1, 127)]);
const fromTicks = (ns) => ns.map(([t, d, p, v]) => ({ start: t / TPQ, len: d / TPQ, pitch: p, vel: v }));
/** A remembered take as Relay writes it: one bar, its chord(s), its role, the protected attack and its breath. */
export function vocabularyEntry({ name, role, chords, bpm, pin = -1, notes, call = [], cc = [] }) {
  const bar = (ns) => ns.filter((n) => n.start >= 0 && n.start < 4).map((n) => ({ ...n, len: Math.min(n.len, 4 - n.start) })).sort((a, b) => a.start - b.start);
  return { name: String(name).trim().slice(0, 54) || "A take", grid: chords.filter((c) => c.start < 4).map((c) => c.name).slice(0, 2).join(" ") || "C",
    role, bpm: clamp(Math.round(bpm), 36, 180), pin: pin < notes.length ? pin : -1, raw: toTicks(bar(notes)), call: toTicks(bar(call)),
    cc: cc.filter((c) => c.start >= 0 && c.start < 4).map((c) => [Math.round(c.start * TPQ), clamp(Math.round(c.value), 0, 127)]) };
}
/** An entry as notes in beats, with its chords spread over the bar. */
export function fromVocabulary(e) {
  const names = e.grid.trim().split(/\s+/);
  return { name: e.name, role: e.role, bpm: e.bpm, pin: e.pin, notes: fromTicks(e.raw), call: fromTicks(e.call), cc: e.cc.map(([t, v]) => ({ start: t / TPQ, value: v })),
    chords: names.map((n, i) => ({ start: (i * 4) / names.length, len: 4 / names.length, name: n })) };
}
/** A vocabulary from Relay's JSON or this page's: every entry checked as Relay checks it, before any is taken. */
export function readVocabulary(text) {
  const v = typeof text === "string" ? JSON.parse(text) : text;
  if (v?.format !== VOCABULARY_FORMAT || !Array.isArray(v.phrases) || v.phrases.length > 48) throw new Error("That isn't a vocabulary of takes (Motifs Relay's, up to 48 phrases).");
  const notes = (ns) => {
    if (!Array.isArray(ns) || ns.length > 512 || !ns.every((n) => Array.isArray(n) && n.length === 4 && n.every(Number.isInteger) && n[0] >= 0 && n[1] >= 1 && n[0] + n[1] <= 4 * TPQ && n[2] >= 0 && n[2] < 128 && n[3] > 0 && n[3] < 128))
      throw new Error("A phrase in that vocabulary has notes this can't read.");
    if (ns.some((n, i) => i && ns[i - 1][0] > n[0])) throw new Error("A phrase in that vocabulary is out of order.");
    return ns.map((n) => n.slice());
  };
  return v.phrases.map((a) => {
    if (!a || typeof a.name !== "string" || !a.name.trim() || a.name.length > 54 || !RELAY_ROLES.includes(a.role) || !Number.isInteger(a.bpm) || a.bpm < 36 || a.bpm > 180
      || !Number.isInteger(a.pin) || a.pin < -1 || a.pin >= (a.raw?.length ?? 0)) throw new Error("A phrase in that vocabulary has details this can't read.");
    const g = String(a.grid || "").trim();
    if (!g || g.includes("|") || g.split(/\s+/).length > 2 || g.split(/\s+/).some((n) => !parseChord(n))) throw new Error("A phrase in that vocabulary has chords this can't read.");
    if (!Array.isArray(a.cc) || a.cc.length > 6001 || !a.cc.every((z) => Array.isArray(z) && z.length === 2 && z.every(Number.isInteger) && z[0] >= 0 && z[0] < 4 * TPQ && z[1] >= 0 && z[1] <= 127))
      throw new Error("A phrase in that vocabulary has breath this can't read.");
    return { name: a.name.trim(), grid: g, role: a.role, bpm: a.bpm, pin: a.pin, raw: notes(a.raw), call: notes(a.call || []), cc: a.cc.map((z) => z.slice()) };
  });
}
/** Merges entries into a vocabulary, skipping ones already there, up to 48. */
export function mergeVocabulary(list, more) {
  const key = (e) => JSON.stringify([e.role, e.grid, e.raw]);
  const seen = new Set(list.map(key)), out = list.slice();
  let skipped = 0;
  for (const e of more) { if (seen.has(key(e)) || out.length >= 48) { skipped++; continue; } seen.add(key(e)); out.push(e); }
  return { list: out, skipped };
}
export const vocabularyJson = (list) => JSON.stringify({ format: VOCABULARY_FORMAT, phrases: list }, null, 1) + "\n";
