/**
 * Five shared axes across musicking dimensions (docs/VOCABULARY.md, "Moving a
 * word between dimensions"): bright or dark, rough or smooth, heavy or light,
 * tense or at rest, moving on or coming back. Research keeps finding the first
 * three for timbre (luminance, texture, mass: Zacharakis, Pastiadis and Reiss,
 * 2014); the last two are music theory's metaphors of tension and motion
 * (Larson, Musical Forces, 2012).
 *
 * Each dimension measures each axis its own way (a line's brightness is its
 * register and rise; a groove's, its hats and cymbals; a progression's, its
 * major colour). The raw numbers mean nothing across dimensions, so they are
 * compared as percentiles among the material heard in that dimension: "brighter
 * than most lines heard" can then meet "brighter than most grooves heard".
 *
 * A word learned in one dimension gets a profile on the axes (how its score
 * goes with each); in another dimension, that profile gives a first guess,
 * which the musicker's answers there take over from. Every measure here is a
 * starting guess at what an axis is in a dimension, open to correction.
 */
import { analyzeLine, type LineNote } from "./lineanalysis.js";
import { chordShape } from "./harmony.js";
import type { Chord } from "./types.js";
import type { DrumHit } from "./drummodel.js";
import { playedOff } from "./pocket.js";

export const AXES = [
  { id: "bright", low: "dark", high: "bright" },
  { id: "rough", low: "smooth", high: "rough" },
  { id: "heavy", low: "light", high: "heavy" },
  { id: "tense", low: "at rest", high: "tense" },
  { id: "onward", low: "coming back", high: "moving on" },
] as const;
export type AxisId = (typeof AXES)[number]["id"];
export type Axes = Record<AxisId, number>;
export type AxisDimension = "line" | "groove" | "chords";

const clamp01 = (x: number) => Math.max(0, Math.min(1, Number.isFinite(x) ? x : 0));
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const sd = (xs: number[]) => { const m = mean(xs); return Math.sqrt(mean(xs.map((x) => (x - m) ** 2))); };

/** A line's axes: register, rise and short notes are bright; leaps and notes off the chord rough; low and long heavy; off-beat and unresolved tense; leaving and not coming back onward. */
export function lineAxes(line: readonly LineNote[]): Axes {
  if (line.length < 2) return { bright: 0, rough: 0, heavy: 0, tense: 0, onward: 0 };
  const a = analyzeLine([...line]);
  const ps = line.map((n) => n.pitch);
  const reg = clamp01((mean(ps) - 36) / 48);
  const shortness = clamp01(1 - mean(line.map((n) => n.dur)) / 24);
  const q = Math.max(2, Math.floor(line.length / 4));
  const home = mean(ps.slice(0, q));
  const half = Math.floor(line.length / 2);
  const first = new Set(ps.slice(0, half));
  const revisits = ps.slice(half).filter((p) => first.has(p)).length / Math.max(1, line.length - half);
  return {
    bright: 0.6 * reg + 0.2 * shortness + 0.2 * clamp01(0.5 + a.rise / 24),
    rough: 0.5 * a.bigLeaps + 0.5 * (1 - a.chordTones),
    heavy: 0.6 * (1 - reg) + 0.4 * (1 - shortness),
    tense: 0.4 * (1 - a.chordTonesOnBeats) + 0.3 * (a.endsStable ? 0 : 1) + 0.3 * a.syncopation,
    onward: (clamp01(Math.abs(ps[ps.length - 1]! - ps[0]!) / 12) + clamp01(Math.abs(mean(ps.slice(-q)) - home) / 12) + (1 - revisits)) / 3,
  };
}

/**
 * A groove's axes (GM kit order of the drum model: kick, snare, closed hat,
 * open hat, low, mid and high tom, crash, ride): hats and cymbals are bright;
 * loose timing and uneven loudness rough; kick, snare and low toms, loud,
 * heavy; off-sixteenths and hits ahead of the beat tense; bars unlike the one
 * before onward.
 */
export function grooveAxes(g: { hits: readonly DrumHit[]; bars: number }, feel = 1): Axes {
  const hits = g.hits;
  if (!hits.length) return { bright: 0, rough: 0, heavy: 0, tense: 0, onward: 0 };
  const high = new Set([2, 3, 6, 7, 8]), low = new Set([0, 1, 4]);
  const offs = hits.map((x) => playedOff(x, feel)), vels = hits.map((x) => feel * x.vel + (1 - feel) * 0.7);
  const weight = hits.filter((x) => low.has(x.voice)).reduce((a, x) => a + x.vel, 0) / Math.max(1, g.bars);
  const ahead = -mean(hits.filter((x) => x.voice <= 1).map((x) => playedOff(x, feel)));
  const bars: Array<Set<string>> = [];
  for (const x of hits) (bars[Math.floor(x.step / 16)] ??= new Set()).add(`${x.step % 16}:${x.voice}`);
  const changes: number[] = [];
  for (let b = 1; b < bars.length; b++) {
    const A = bars[b - 1] ?? new Set<string>(), B = bars[b] ?? new Set<string>();
    const inter = [...A].filter((k) => B.has(k)).length, union = new Set([...A, ...B]).size;
    changes.push(union ? 1 - inter / union : 0);
  }
  return {
    bright: hits.filter((x) => high.has(x.voice)).length / hits.length,
    rough: clamp01(sd(offs) * 4) * 0.6 + clamp01(sd(vels) * 3) * 0.4,
    heavy: clamp01(weight / 8) * 0.6 + mean(vels) * 0.4,
    tense: 0.6 * hits.filter((x) => x.step % 2 === 1).length / hits.length + 0.4 * clamp01(0.5 + ahead * 4),
    onward: mean(changes),
  };
}

/** A progression's axes: major colour is bright; half steps and tritones rough; many notes heavy; dominants, suspensions and diminished chords tense; new roots, and not ending where it began, onward. */
export function chordAxes(chords: readonly Chord[]): Axes {
  if (!chords.length) return { bright: 0, rough: 0, heavy: 0, tense: 0, onward: 0 };
  const colour: Record<string, number> = { major: 1, dominant: 0.6, sus: 0.5, other: 0.5, minor: 0, "half-diminished": 0, diminished: 0 };
  const shapes = chords.map((c) => chordShape(c).quality);
  const rough = chords.map((c) => {
    const pcs = [...new Set(c.pcs.map((p) => ((p % 12) + 12) % 12))];
    let clash = 0, pairs = 0;
    for (let i = 0; i < pcs.length; i++) for (let j = i + 1; j < pcs.length; j++) {
      const d = Math.abs(pcs[i]! - pcs[j]!) % 12;
      const iv = Math.min(d, 12 - d);
      pairs++;
      if (iv === 1 || iv === 6) clash++;
    }
    return pairs ? clash / pairs : 0;
  });
  const roots = chords.map((c) => c.rootPc);
  return {
    bright: mean(shapes.map((q) => colour[q] ?? 0.5)),
    rough: clamp01(mean(rough) * 3),
    heavy: clamp01(mean(chords.map((c) => new Set(c.pcs).size)) / 6),
    tense: shapes.filter((q) => q === "dominant" || q === "sus" || q === "diminished" || q === "half-diminished").length / shapes.length,
    onward: 0.5 * (new Set(roots).size / roots.length) + 0.5 * (roots[roots.length - 1] === roots[0] ? 0 : 1),
  };
}

/** Where each axis value sits among the pool's (0 the lowest heard, 1 the highest; 0.5 with no pool). */
export function percentiles(v: Axes, pool: readonly Axes[]): Axes {
  const out = {} as Axes;
  for (const { id } of AXES) {
    if (pool.length < 2) { out[id] = 0.5; continue; }
    let below = 0, same = 0;
    for (const p of pool) { if (p[id] < v[id] - 1e-12) below++; else if (Math.abs(p[id] - v[id]) <= 1e-12) same++; }
    out[id] = (below + 0.5 * same) / pool.length;
  }
  return out;
}

/** How a word goes with each axis among some material: the rank correlation of its scores with each axis (−1…1); zeros with fewer than five. */
export function axisProfile(scores: readonly number[], axes: readonly Axes[]): Axes {
  const out = { bright: 0, rough: 0, heavy: 0, tense: 0, onward: 0 } as Axes;
  if (scores.length < 5 || scores.length !== axes.length) return out;
  const rank = (xs: readonly number[]) => {
    const idx = xs.map((x, i) => [x, i] as const).sort((a, b) => a[0] - b[0]);
    const r = new Array<number>(xs.length);
    for (let k = 0; k < idx.length;) {
      let j = k;
      while (j + 1 < idx.length && idx[j + 1]![0] === idx[k]![0]) j++;
      for (let t = k; t <= j; t++) r[idx[t]![1]] = (k + j) / 2;
      k = j + 1;
    }
    return r;
  };
  const rs = rank(scores);
  for (const { id } of AXES) {
    const ra = rank(axes.map((a) => a[id]));
    const mx = mean(rs), my = mean(ra);
    let c = 0, vx = 0, vy = 0;
    for (let i = 0; i < rs.length; i++) { c += (rs[i]! - mx) * (ra[i]! - my); vx += (rs[i]! - mx) ** 2; vy += (ra[i]! - my) ** 2; }
    out[id] = vx > 0 && vy > 0 ? c / Math.sqrt(vx * vy) : 0;
  }
  return out;
}

/** A first guess at how much of a word something has, from the word's profile and where the thing sits on the axes (percentiles). */
export function transferScore(profile: Axes, pct: Axes): number {
  let s = 0;
  for (const { id } of AXES) s += profile[id] * (pct[id] - 0.5);
  return s;
}

/** True when a profile says anything: some axis goes with the word at least this much. */
export function profileSays(profile: Axes, at = 0.3): boolean {
  return AXES.some(({ id }) => Math.abs(profile[id]) >= at);
}

/** A profile in words, strongest first: "bright", "smooth", "coming back". */
export function describeProfile(profile: Axes, at = 0.3): string[] {
  return AXES.filter(({ id }) => Math.abs(profile[id]) >= at)
    .sort((a, b) => Math.abs(profile[b.id]) - Math.abs(profile[a.id]))
    .map((x) => (profile[x.id] > 0 ? x.high : x.low));
}

/** Where something sits on the axes, in words: the axes it is clearly at one end of (percentiles below 0.25 or above 0.75). */
export function describeAxes(pct: Axes): string[] {
  return AXES.filter(({ id }) => pct[id] <= 0.25 || pct[id] >= 0.75).map((x) => (pct[x.id] >= 0.75 ? x.high : x.low));
}

/** Of candidates, the one at `at` along a score (0 the least, 1 the most). */
export function pickByScore<T>(cands: readonly T[], score: (c: T) => number, at: number): { pick: T; rank: number } {
  const sorted = cands.map((c, i) => ({ c, s: score(c), i })).sort((a, b) => a.s - b.s || a.i - b.i);
  const k = Math.max(0, Math.min(sorted.length - 1, Math.round(Math.max(0, Math.min(1, at)) * (sorted.length - 1))));
  return { pick: sorted[k]!.c, rank: k };
}
