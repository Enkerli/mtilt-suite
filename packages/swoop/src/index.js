// SPDX-License-Identifier: CC0-1.0
/**
 * Swoop's model: what the page, the plugin and the hardware firmwares share, free of the DOM and of audio.
 *
 * A chart of chord symbols becomes pads. Each pad gives four ribbons, each a pitch-class set (the suite's mask:
 * pitch class i is bit i, so C is 1 and Cmaj7 is 2193; CONVENTIONS.md):
 *
 *   guides    thirds and sevenths (or their stand-ins), or every chord tone when the first ribbon shows the chord
 *   penta     a five-note set to start from
 *   tensions  colour tones over the chord (♯11 over major, 11 over minor…)
 *   next      every tone of the next pad, to lean into it
 *
 * The chords come from the suite's dictionary (@enkerli/theory: parseChordSymbol, the qualities, spelling), not a
 * copy of it. The ribbons are Swoop 0.2's (Alex's design), unchanged. Between two targets on a ribbon the pitch is a
 * continuous curve; each ribbon's stability sets how wide the plateau around each target is (100: only the targets;
 * 0: no plateau at all).
 *
 * MPE out (lower zone: master channel 1, members 2–16, ±48 semitones) is MpeOut, with the glide smoothing of 0.2.
 */
import { parseChordSymbol, findQualityByKey, spellInChordContext, spelledToPc } from "@enkerli/theory";

export const VERSION = "0.3.0";
export const LANES = ["guides", "penta", "tensions", "next"];
export const NAMES = ["C", "D♭", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
export const pc = (n) => ((Math.round(n) % 12) + 12) % 12;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(v, b));
/** A mask from pitch classes (any octave). */
export const mask = (pcs) => pcs.reduce((s, n) => s | (1 << pc(n)), 0);
/** The pitch classes of a mask, rising from C. */
export const bits = (m) => NAMES.map((_, i) => i).filter((i) => (m >> i) & 1);
/** "C · E · G  [100010010000]": the set and its bits, C first (the suite's way, so the order can't be misread). */
export const describeMask = (m) => bits(m).map((i) => NAMES[i]).join(" · ") + "  [" + NAMES.map((_, i) => (m >> i) & 1).join("") + "]";

const DEGREES = ["R", "♭9", "9", "♯9", "3", "11", "♯11", "5", "♭13", "13", "♭7", "7"];

/** A chord symbol as a pad, or an Error that says which symbol to check. */
export function chord(symbol) {
  const s = String(symbol).trim();
  const p = parseChordSymbol(s);
  const q = p?.qualityKey ? findQualityByKey(p.qualityKey) : undefined;
  if (!p || !q) throw new Error(`Check the chord “${s}”: the suite's dictionary doesn't know it.`);
  const root = spelledToPc(p.root), bass = p.bassName ? pc(spelledToPc(parseChordSymbol(p.bassName + "maj")?.root ?? p.root)) : root;
  const a = q.pcs;
  const h = a.includes(4) ? 4 : a.includes(3) ? 3 : a.includes(5) ? 5 : a[1];
  const j = [10, 11, 9, 7, 6, 8].find((x) => a.includes(x) && x !== h) ?? 0;
  const alt = q.key === "alt7", minor = h === 3, dim = a.includes(6) && !a.includes(7) && minor;
  const penta = alt ? [0, 3, 4, 8, 10] : dim ? [0, 3, 5, 6, j] : minor ? [0, 3, 5, 7, j === 7 ? 10 : j] : j === 10 ? [0, 2, h, 7, 10] : [0, 2, h, 7, 9];
  const tensions = alt ? [1, 3, 6, 8] : [a.includes(1) ? 1 : a.includes(3) && h === 4 ? 3 : 2, minor ? 5 : 6, dim || a.includes(8) ? 8 : 9];
  const at = (rel) => mask(rel.map((x) => x + root));
  return {
    symbol: s, root, bass, rootName: p.rootName, quality: q,
    masks: { guides: at([h, j]), penta: at(penta), tensions: at(tensions), chord: at(a) },
    edits: {},
  };
}

/** The degree of a pitch class over a pad ("♭7"), from the quality's own intervals where it has them. */
export function degreeOf(c, p) {
  const rel = pc(p - c.root), i = c.quality.pcs.indexOf(rel);
  return i >= 0 ? c.quality.intervals[i] : DEGREES[rel];
}
/** A pitch class spelled over a pad (F♯ over D, G♭ over A♭7). */
export const spell = (c, p) => spellInChordContext(pc(p), c.root, c.rootName);

/** "Dm7 | G7 | Cmaj7" (bars or spaces) as pads: 1 to 128 of them. */
export function parseChart(text) {
  const list = String(text).split(/[|\s]+/).filter(Boolean);
  if (!list.length || list.length > 128) throw new Error("Use 1 to 128 chords.");
  return list.map(chord);
}
export const chartText = (chords) => chords.map((c) => c.symbol).join(" | ");

/** Charts to start from (0.2's). */
export const STARTERS = {
  Turnaround: "Dm7 | G7 | Cmaj7 | A7",
  "Side slip": "Fm9 | B♭13 | Emaj9 | A13",
  Minor: "Bm7b5 | E7alt | Am9 | Am6",
};

/**
 * The mask a ribbon shows for pad i. `full`: the first ribbon shows every chord tone. An edit (a pad's own set,
 * chosen on its ribbon's heading) wins; the first ribbon keeps guides and chord edits apart (as 0.2: key "chord").
 */
export function laneMask(chords, i, lane, { full = false } = {}) {
  const c = chords[i], next = chords[(i + 1) % chords.length];
  if (lane === "guides" || lane === 0) return full ? c.edits.chord ?? c.masks.chord : c.edits.guides ?? c.masks.guides;
  if (lane === "penta" || lane === 1) return c.edits.penta ?? c.masks.penta;
  if (lane === "tensions" || lane === 2) return c.edits.tensions ?? c.masks.tensions;
  return c.edits.next ?? next.masks.chord;
}
/** Which key an edit of that ribbon is kept under. */
export const editKey = (lane, full) => (lane === 0 || lane === "guides" ? (full ? "chord" : "guides") : typeof lane === "number" ? LANES[lane] : lane);

/**
 * A ribbon's targets as MIDI notes, highest first (the top of the ribbon): between 4 and 8 of them (or all of a big
 * set), centred on `centre` (G4).
 */
export function laneNotes(m, { centre = 67, low = 12, high = 119 } = {}) {
  const n = bits(m);
  if (!n.length) return [];
  const count = Math.max(n.length, Math.min(8, Math.max(4, n.length * 2)));
  const pool = [];
  for (let k = low; k <= high; k++) if (n.includes(k % 12)) pool.push(k);
  let start = pool.findIndex((k) => k >= centre);
  if (start < 0) start = pool.length;
  start = Math.max(0, Math.min(pool.length - count, start - Math.floor(count / 2)));
  return pool.slice(start, start + count).reverse();
}

const smooth = (t) => t * t * (3 - 2 * t);

/**
 * The pitch at place `pos` on a ribbon (0 is the centre of the top target, notes.length − 1 the bottom one), with
 * plateaus of `stability` (0–100) around each target. At 100 the pitch is the nearest target only (locked).
 * Returns { note, locked, index } (index: the nearest target).
 */
export function pitchAt(pos, notes, stability) {
  if (!notes.length) return { note: 60, locked: true, index: 0 };
  const p = clamp(pos, 0, notes.length - 1), i = Math.floor(p), z = clamp(stability, 0, 100) / 200, locked = z === 0.5;
  let t = locked ? Math.round(p) - i : clamp((p - i - z) / (1 - 2 * z));
  t = smooth(t);
  const a = notes[i], b = notes[i + 1] ?? a;
  return { note: a + (b - a) * t, locked, index: Math.round(p) };
}

/** A ribbon place from a touch: y from 0 (top) to 1, plus a held finger's offset (see `landing`). */
export const placeAt = (y, count, offset = 0) => clamp(y * count - 0.5 + offset, 0, Math.max(0, count - 1));

/** When the pad changes under a held finger: the offset that lands it on its nearest new target, then moves from there. */
export function landing(note, y, notes) {
  if (!notes.length) return 0;
  const nearest = notes.reduce((best, n, i) => (Math.abs(n - note) < Math.abs(notes[best] - note) ? i : best), 0);
  return nearest + 0.5 - y * notes.length;
}

/**
 * Sideways motion, dx from −1 to 1 (the finger's distance from where it touched, over its reach): a bend of up to
 * `range` semitones past a small dead zone, or none when `range` is 0 (then the motion is tone only).
 */
export function sideBend(dx, range) {
  const d = clamp(dx, -1, 1);
  return Math.sign(d) * clamp((Math.abs(d) - 0.06) / 0.94) * range;
}

/**
 * One gesture on a ribbon, everything it sends: the note (pitch with bend), brightness (CC74) and pressure.
 * g: { y, x (0–1 across the ribbon), dx (−1…1 from where it touched), offset, pen, pressure }.
 */
export function gesture(g, notes, stability, bendRange) {
  const at = pitchAt(placeAt(g.y, notes.length, g.offset ?? 0), notes, stability);
  const b = at.locked ? 0 : sideBend(g.dx ?? 0, bendRange);
  return {
    note: at.note + b, base: at.note, index: at.index, locked: at.locked,
    bright: !at.locked && bendRange ? Math.abs(g.dx ?? 0) : clamp(g.x ?? 0.5),
    pressure: g.pen ? clamp(g.pressure ?? 0.5) : 0.5 + 0.45 * Math.abs(clamp(g.dx ?? 0, -1, 1)),
  };
}

// ── The board's layout ─────────────────────────────────────────────────────

/**
 * Which ribbons show, and in what order: { order, hidden }, both of lane numbers (0 guides, 1 penta, 2 tensions,
 * 3 next, as LANES). The default is the board as built: all four, in that order. A musicker can focus on one ribbon
 * (the others hidden when they get in the way) and reorder them, since their order shapes the gestures (which ribbon
 * sits under which finger, which one a slide crosses into). The page, the plugin (its session) and both firmwares
 * keep the same two things; cpp/swoop_layout.h is the same rules in C for the firmwares (the tests compare them).
 *
 * On the page the shown ribbons sit side by side in that order. On a device with fewer rows than lanes (the
 * Cardenza's three key rows, the FM-1's one lane at a time) see rowsFor and stopsFor.
 */
export const DEFAULT_LAYOUT = Object.freeze({ order: Object.freeze([0, 1, 2, 3]), hidden: Object.freeze([]) });

/** A layout made whole: every lane once in `order` (missing ones appended), `hidden` a subset, never all four. */
export function layout(l) {
  const order = [];
  for (const k of Array.isArray(l?.order) ? l.order : []) if (Number.isInteger(k) && k >= 0 && k < 4 && !order.includes(k)) order.push(k);
  for (let k = 0; k < 4; k++) if (!order.includes(k)) order.push(k);
  let hidden = [...new Set((Array.isArray(l?.hidden) ? l.hidden : []).filter((k) => Number.isInteger(k) && k >= 0 && k < 4))].sort();
  if (hidden.length >= 4) hidden = [];
  return { order, hidden };
}
/** The lanes that show, in order. */
export const shownLanes = (l) => { const x = layout(l); return x.order.filter((k) => !x.hidden.includes(k)); };
/** True when it is the board as built. */
export const isDefaultLayout = (l) => { const x = layout(l); return x.hidden.length === 0 && x.order.every((k, i) => k === i); };
/** Only this lane shows; asked again of the lane already alone, every lane shows again. The order stays. */
export function focusLane(l, lane) {
  const x = layout(l), s = shownLanes(x);
  if (s.length === 1 && s[0] === lane) return { order: x.order, hidden: [] };
  return { order: x.order, hidden: [0, 1, 2, 3].filter((k) => k !== lane) };
}
/** Show or hide a lane (the last one shown stays). */
export function toggleLane(l, lane) {
  const x = layout(l);
  const hidden = x.hidden.includes(lane) ? x.hidden.filter((k) => k !== lane) : [...x.hidden, lane];
  return layout({ order: x.order, hidden: hidden.length >= 4 ? x.hidden : hidden });
}
/** Move a lane `by` places among the shown ones (−1: earlier, to the left or up a row). Hidden lanes keep their places. */
export function moveLane(l, lane, by) {
  const x = layout(l), shown = shownLanes(x), at = shown.indexOf(lane), to = at + by;
  if (at < 0 || to < 0 || to >= shown.length) return x;
  const order = [...x.order], i = order.indexOf(lane), j = order.indexOf(shown[to]);
  [order[i], order[j]] = [order[j], order[i]];
  return { order, hidden: x.hidden };
}
/** Swap two lanes' places in the order (a device's gesture: hold, press in one row, then in another). */
export function swapLanes(l, a, b) {
  const x = layout(l), order = [...x.order], i = order.indexOf(a), j = order.indexOf(b);
  if (i < 0 || j < 0) return x;
  [order[i], order[j]] = [order[j], order[i]];
  return { order, hidden: x.hidden };
}
/** Every lane shown again, the order kept. */
export const showAll = (l) => ({ order: layout(l).order, hidden: [] });

/**
 * A device's rows (the Cardenza's three key rows): row i shows order[i], silent and dark when that lane is hidden,
 * so a focused row stays under the hand that chose it. Only when none of the first `count` lanes shows do the shown
 * lanes take the rows from the top. -1: a silent row.
 */
export function rowsFor(l, count) {
  const x = layout(l), rows = x.order.slice(0, count).map((k) => (x.hidden.includes(k) ? -1 : k));
  if (rows.some((k) => k >= 0)) return rows;
  const s = shownLanes(x);
  return Array.from({ length: count }, (_, i) => s[i] ?? -1);
}

/**
 * The stops a one-lane device steps through (the FM-1's ALGO), in order: the shown lanes, the first one (guides)
 * giving two stops, guides then every chord tone, as the FM-1 always had. Each stop is "guides", "chord", "penta",
 * "tensions" or "next".
 */
export function stopsFor(l) {
  return shownLanes(l).flatMap((k) => (k === 0 ? ["guides", "chord"] : [LANES[k]]));
}
/** A layout in two small numbers for a device's settings: the order as four 2-bit fields (first lane lowest), the hidden lanes as a 4-bit mask. */
export const packLayout = (l) => { const x = layout(l); return { order: x.order.reduce((a, k, i) => a | (k << (2 * i)), 0), hidden: x.hidden.reduce((a, k) => a | (1 << k), 0) }; };
export const unpackLayout = (order, hidden) => layout({ order: [0, 1, 2, 3].map((i) => (order >> (2 * i)) & 3), hidden: [0, 1, 2, 3].filter((k) => (hidden >> k) & 1) });

// ── One line, and ribbons alongside it ────────────────────────────────────

/**
 * Swoop is mainly a monophonic instrument (Alex, 2026-12-27): several ribbons make one line, which is also what lets a
 * line cross from ribbon to ribbon. So by default every finger on the line's ribbons shares one voice: the latest
 * finger down sounds, the voice glides to it, and when it lifts the voice glides back to the latest finger still
 * held (the line goes on, no new attack). `lineLeader` picks that finger: the one with the highest `at` (the order
 * fingers came down in). Off ("each finger its own note", the way 0.3.0 played), every finger is its own voice.
 */
export function lineLeader(fingers) {
  let best = null;
  for (const f of fingers) if (f && (best === null || f.at > best.at)) best = f;
  return best;
}

/**
 * One or two ribbons can sit alongside the line (his idea, same day): their fingers sound with the line, on
 * occasion, without taking it over. Each is { source, follow, stable }:
 *
 *   source   which set it offers, from the pad: "chord" (every chord tone, the default), "guides", "penta",
 *            "tensions" or "next" (an edit of that set on a pad is shared with the line's ribbon of the same set)
 *   follow   false: its own notes, a ribbon like the others whose every finger is its own voice.
 *            true: it follows the line. Its places are steps in its set, above or below the line (FOLLOW_STEPS), so
 *            a held finger plays the line's parallel in that set (a chord tone below, two above…) and moves with it.
 *   stable   its stability, as the line's ribbons have (free notes only)
 */
export const HARMONY_SOURCES = ["chord", "guides", "penta", "tensions", "next"];
export const HARMONY_MAX = 2;
/** A following ribbon's places, top to bottom: steps in its set from the line (+1: the next one above). */
export const FOLLOW_STEPS = [2, 1, -1, -2, -3];
export const DEFAULT_HARMONY = Object.freeze([]);

/** The ribbons alongside, made whole: at most two, each with a known source, a follow flag and a stability. */
export function harmony(h) {
  const list = Array.isArray(h) ? h : [];
  return list.slice(0, HARMONY_MAX).map((x) => ({
    source: HARMONY_SOURCES.includes(x?.source) ? x.source : "chord",
    follow: !!x?.follow,
    stable: Number.isFinite(x?.stable) ? clamp(Math.round(x.stable), 0, 100) : 100,
  }));
}
/** The next ribbon to add alongside: chord tones first, then guides (or chord tones again if guides are taken). */
export function addHarmony(h) {
  const x = harmony(h);
  if (x.length >= HARMONY_MAX) return x;
  return [...x, { source: x.some((y) => y.source === "chord") ? "guides" : "chord", follow: false, stable: 100 }];
}
export const removeHarmony = (h, i) => harmony(h).filter((_, j) => j !== i);

/** The set a ribbon alongside shows for pad i. */
export function harmonyMask(chords, i, source) {
  if (source === "chord") return laneMask(chords, i, 0, { full: true });
  if (source === "guides") return laneMask(chords, i, 0, { full: false });
  return laneMask(chords, i, source);
}
/** Where an edit of a ribbon alongside is kept on a pad: with the line's ribbon of the same set. */
export const harmonyEditKey = (source) => source;

/**
 * A following ribbon's note: the |step|-th note of its set above (step > 0) or below (step < 0) the line's pitch,
 * counted from the line (at least half a semitone away, so a line bent a little off a set note still counts as on
 * it, and the harmony is never the line's own note). Always a note of the set, so it holds still while the line
 * glides and steps when the line passes a set note; the voice's glide smooths the step. null: no such note in range.
 */
export function followNote(line, m, step, { low = 12, high = 119 } = {}) {
  const n = bits(m);
  if (!n.length || !step) return null;
  let k = step > 0 ? Math.ceil(line + 0.5) : Math.floor(line - 0.5), left = Math.abs(step);
  const dir = Math.sign(step);
  for (; k >= low && k <= high; k += dir) if (n.includes(k % 12) && --left === 0) return k;
  return null;
}
/** What a step reads as on a following ribbon's place: "+1", "−2". */
export const stepText = (step) => (step > 0 ? "+" : "−") + Math.abs(step);

/** A pad's chord, voiced as 0.2 voices it: the bass two octaves down, the chord tones around C4. */
export function padNotes(c) {
  return [36 + c.bass, ...bits(c.masks.chord).map((x) => x + 48 + (x < 4 ? 12 : 0))];
}

/** A pitch as the live tuner names it: "F♯ −12¢". */
export function tunerText(note) {
  const r = Math.round(note), c = Math.round(100 * (note - r));
  return `${NAMES[pc(r)]} ${c >= 0 ? "+" : "−"}${Math.abs(c)}¢`;
}

/**
 * Pads from a MIDI file's chord-name markers (meta FF 06, GloriArp's and ProgGenie's), in time order.
 * Returns { chords, skipped }.
 */
export function chordsFromMarkers(markers) {
  const chords = [];
  let skipped = 0;
  for (const m of markers) { try { chords.push(chord(String(m.text ?? m).trim())); } catch { skipped++; } }
  return { chords, skipped };
}

/**
 * A pad from the notes held on a chord track (a host's MIDI): the suite's detector names it, or null.
 * `detect` is @enkerli/theory's detectChordFromPcs, passed in so this file stays small for the hardware ports.
 */
export function chordFromHeld(heldMask, bassPc, detect) {
  if (bits(heldMask).length < 2) return null;
  const m = detect(bits(heldMask));
  if (!m) return null;
  try {
    const c = chord(m.symbol);
    if (bassPc != null && bassPc !== c.root) c.bass = pc(bassPc);
    return c;
  } catch { return null; }
}

// ── Following another piece's chords ───────────────────────────────────────

/**
 * Two pads are the same chord when they share a root and a chord set, however each spells it ("C△7" from a
 * detector, "Cmaj7" from a chart). The bass is left out: a slash chord follows its chord.
 */
export const sameChord = (a, b) => !!a && !!b && a.root === b.root && a.masks.chord === b.masks.chord;

/**
 * What comes after the chord another piece is playing now, so the fourth ribbon (the next chord's tones) can lean
 * into it while Swoop follows that piece. Three sources, the surest first:
 *
 *   plan         a bar plan (the suite's `bar-plan` message, docs/BAND.md) says the next bar's first chord outright
 *   progression  a progression the other piece shared (the suite's `progression` message, or Swoop's own chart when
 *                the host plays the same changes): where the chord now sits in it says what follows. A chord that
 *                comes more than once is placed by the one heard before it.
 *   learned      the order the chords came in so far: once a loop has gone round, each chord's last follower
 *
 * Held notes alone (a host's chord track) give only the chord now; the loop is learned from them, so even plain
 * MIDI gets a next chord after one pass. `next()` returns { chord, source } or null.
 */
export class ChordFollower {
  constructor() { this.reset(); }
  reset() { this.history = []; this.after = new Map(); this.progression = []; this.plan = null; }
  /** The chord now, as heard (a pad). A repeat of the chord already sounding changes nothing. */
  heard(c) {
    if (!c) return;
    const last = this.history.at(-1);
    if (sameChord(last, c)) return;
    if (last) this.after.set(keyOf(last), c);
    this.history.push(c);
    if (this.history.length > 64) this.history.shift();
    if (this.plan && !sameChord(this.plan.now, c)) this.plan = null;   // a plan holds for the chord it came with
  }
  /** A progression another piece shared: its pads, in order (it loops). */
  adopt(chords) { this.progression = Array.isArray(chords) ? chords.filter(Boolean) : []; }
  /** A bar plan: the chord it starts on and the next bar's first chord. */
  planned(now, next) { if (now) this.heard(now); this.plan = now && next ? { now, next } : null; }
  get current() { return this.history.at(-1) ?? null; }
  next() {
    const now = this.current;
    if (!now) return null;
    if (this.plan && sameChord(this.plan.now, now)) return { chord: this.plan.next, source: "plan" };
    const p = this.progression;
    if (p.length) {
      const at = p.map((c, i) => (sameChord(c, now) ? i : -1)).filter((i) => i >= 0);
      if (at.length) {
        const before = this.history.at(-2);
        const i = (before && at.find((j) => sameChord(p[(j - 1 + p.length) % p.length], before))) ?? at[0];
        return { chord: p[(i + 1) % p.length], source: "progression" };
      }
    }
    const learned = this.after.get(keyOf(now));
    return learned ? { chord: learned, source: "learned" } : null;
  }
}
const keyOf = (c) => c.root + ":" + c.masks.chord;

/**
 * A suite message (packages/protocol's SuiteMessage, from the browser's bus or the SysEx frames on a plugin's MIDI
 * input) as what Swoop follows: { progression: [pads] } for a shared progression, { now, next } for a bar plan or a
 * chord. `chartOf(prog)` turns a canonical progression into chord text (@enkerli/theory's progressionChordText,
 * passed in so this file stays small for the hardware ports). null: nothing Swoop can use.
 */
export function fromSuiteMessage(m, chartOf) {
  if (!m || m.protocol !== "enkerli-suite" || !m.body) return null;
  const pad = (symbol) => { try { return chord(String(symbol)); } catch { return null; } };
  if (m.type === "progression" && m.body.prog && chartOf) {
    try { const chords = parseChart(chartOf(m.body.prog)); return { progression: chords, from: m.from }; } catch { return null; }
  }
  if (m.type === "bar-plan") {
    // the bar's first chord now; next is its second chord when it has one, else the next bar's first
    const list = Array.isArray(m.body.chords) ? m.body.chords : [];
    const now = list.length ? pad(list[0].symbol) : null, next = list.length > 1 ? pad(list[1].symbol) : pad(m.body.next);
    return now ? { now, next, from: m.from } : null;
  }
  if (m.type === "chord") {
    // a chord now, with the one that follows when the sender knows it (body.next: GloriArp's take)
    const now = m.body.symbol ? pad(m.body.symbol) : null;
    return now ? { now, next: m.body.next ? pad(m.body.next) : null, from: m.from } : null;
  }
  return null;
}

// ── MPE out ────────────────────────────────────────────────────────────────

/**
 * MPE voices on the lower zone (master 1, members 2–16, ±48 semitones). `send(bytes, voiceTag)` gets every message;
 * glide smoothing (a one-pole on pitch, `glide()` ms per time constant) runs on `clock` (performance.now and
 * setTimeout by default; tests pass their own).
 */
export class MpeOut {
  constructor(send, { glide = () => 32, clock = defaultClock } = {}) {
    this.send = send; this.glide = glide; this.clock = clock; this.used = new Set(); this.cursor = 1;
  }
  /** The zone and the bend range (RPN 6 then RPN 0 on every channel). */
  setup(tag) {
    const rpn = (c, p, v) => { for (const [k, x] of [[101, 0], [100, p], [6, v], [101, 127], [100, 127]]) this.send([0xb0 + c, k, x], tag); };
    rpn(0, 6, 15); rpn(0, 0, 2);
    for (let c = 1; c <= 15; c++) rpn(c, 0, 48);
  }
  get full() { return this.used.size === 15; }
  /** A voice at `note` (fractional MIDI note); null when all fifteen channels are taken. velocity 1–127, pressure 0–127. */
  voice(note, { velocity = 92, pressure = 70, tag } = {}) {
    if (this.full) return null;
    while (this.used.has(this.cursor)) this.cursor = (this.cursor % 15) + 1;
    const c = this.cursor; this.used.add(c); this.cursor = (c % 15) + 1;
    const out = this, clock = this.clock;
    let root = Math.round(note), pitch = note, target = note, last = clock.now(), timer = 0, prev = -1, cc = -1, pr = -1, alive = true;
    const send = (b) => out.send(b, tag);
    const wheel = () => {
      const v = Math.round(clamp(8192 + ((pitch - root) * 8192) / 48, 0, 16383));
      if (v !== prev) { send([0xe0 + c, v & 127, v >> 7]); prev = v; }
    };
    const tick = () => {
      timer = 0; if (!alive) return;
      const now = clock.now();
      pitch += (target - pitch) * (1 - Math.exp(-(now - last) / Math.max(1, out.glide()))); last = now;
      if (Math.abs(target - pitch) < 0.003) pitch = target;
      wheel(); if (target !== pitch) timer = clock.later(tick, 10);
    };
    const on = () => { wheel(); send([0xb0 + c, 74, (cc = 64)]); send([0x90 + c, root, velocity]); send([0xd0 + c, (pr = pressure)]); };
    const off = () => { send([0x80 + c, root, 64]); send([0xd0 + c, 0]); send([0xe0 + c, 0, 64]); prev = -1; };
    on();
    return {
      channel: c,
      get pitch() { return pitch; },
      /** Move it: a note, brightness and pressure (0–1). `locked`: jump, no glide (a new note when it leaves its key). */
      set(n, bright = 0.5, force = 0.5, locked = false) {
        if (!alive) return;
        if (locked || Math.abs(n - root) > 48) {
          clock.cancel(timer); timer = 0; target = pitch = n;
          if (root !== Math.round(n) || (locked && prev !== 8192)) { off(); root = Math.round(n); on(); } else wheel();
        } else { target = n; if (!timer && pitch !== target) { last = clock.now(); timer = clock.later(tick, 10); } }
        const slide = Math.round(clamp(bright) * 127), p = Math.round(clamp(force) * 127);
        if (cc !== slide) send([0xb0 + c, 74, (cc = slide)]);
        if (pr !== p) send([0xd0 + c, (pr = p)]);
      },
      off() { if (!alive) return; alive = false; clock.cancel(timer); off(); out.used.delete(c); },
    };
  }
}
const defaultClock = { now: () => performance.now(), later: (f, ms) => setTimeout(f, ms), cancel: (t) => clearTimeout(t) };

/** A take as a Standard MIDI File: events [[ms, bytes]] (meta FF 06 markers included), SMF 0 at 500 PPQ and 120 bpm, one tick a millisecond. */
export function smf(events) {
  const track = [0, 255, 81, 3, 7, 161, 32];
  let last = 0;
  for (const [t, data] of events) {
    let d = Math.max(0, Math.round(t - last)); last += d;
    const bytes = [d & 127];
    while ((d >>= 7)) bytes.unshift(128 | (d & 127));
    track.push(...bytes, ...data);
  }
  track.push(0, 255, 47, 0);
  const n = track.length;
  return new Uint8Array([77, 84, 104, 100, 0, 0, 0, 6, 0, 0, 0, 1, 1, 244, 77, 84, 114, 107, n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255, ...track]);
}
/** A chord marker for a take (meta FF 06). */
export const marker = (text) => { const b = Array.from(new TextEncoder().encode(text)).slice(0, 127); return [255, 6, b.length, ...b]; };

/**
 * The chord-name markers of a Standard MIDI File (meta FF 06, and FF 01 text where a file keeps chords there), in
 * time order: [{ tick, text }]. Throws on a file that isn't MIDI.
 */
export function markersFromSmf(bytes) {
  const u = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const str = (a, b) => String.fromCharCode(...u.subarray(a, b));
  if (u.length < 14 || str(0, 4) !== "MThd") throw new Error("That isn't a MIDI file.");
  const u32 = (i) => ((u[i] << 24) | (u[i + 1] << 16) | (u[i + 2] << 8) | u[i + 3]) >>> 0;
  const tracks = (u[10] << 8) | u[11];
  let p = 8 + u32(4);
  const out = [], text = new TextDecoder();
  for (let t = 0; t < tracks && p + 8 <= u.length; t++) {
    if (str(p, p + 4) !== "MTrk") break;
    const end = Math.min(u.length, p + 8 + u32(p + 4));
    p += 8;
    let tick = 0, running = 0;
    const vlq = () => { let v = 0, b, n = 0; do { b = u[p++]; v = (v << 7) | (b & 127); } while (b & 128 && p < end && ++n < 4); return v; };
    while (p < end) {
      tick += vlq();
      let st = u[p];
      if (st < 128) st = running; else { p++; if (st < 0xf0) running = st; }
      if (st === 0xff) {
        const type = u[p++], len = vlq();
        if ((type === 6 || type === 1) && len) out.push({ tick, text: text.decode(u.subarray(p, p + len)).trim(), type });
        p += len;
        if (type === 0x2f) break;
      } else if (st === 0xf0 || st === 0xf7) p += vlq();
      else p += (st >> 4) === 0xc || (st >> 4) === 0xd ? 1 : 2;
    }
    p = end;
  }
  const markers = out.filter((m) => m.type === 6);
  return (markers.length ? markers : out).sort((a, b) => a.tick - b.tick).map(({ tick, text }) => ({ tick, text }));
}
