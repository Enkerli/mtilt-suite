/**
 * Words for grooves, learned on what the drum model learned
 * (docs/WORDS_FROM_MODELS.md, "Grooves"). The same approach as for lines
 * (wordmodel.ts): the drum model reads a groove a sixteenth at a time, as it
 * plays one, and the groove becomes
 *
 *   - the average of the model's inner state, and its state at the end of
 *     each bar (what it has made of the groove);
 *   - how surprised the model was, step by step, by which pieces played and
 *     which didn't (bits per step);
 *   - its feel, as heard: how early or late the kick, the snare and the hats
 *     sit, how much the timing and the loudness vary, and how much louder the
 *     beats are than the rest;
 *   - how busy and how syncopated it is.
 *
 * Feel, surprise and busyness can be hinted (wordmodel.ts HINTS): "laid back"
 * is likely about feel, but the answers decide.
 */
import { analyzeDrums, drumStep, stepVec, type DrumModel, type DrumResult } from "./drummodel.js";
import type { LineReading } from "./scoremodel.js";
import { playedOff } from "./pocket.js";

/** Terms musickers use for grooves, offered beside the suite's words (words.ts); any other word is welcome. */
export const GROOVE_TERMS: readonly string[] = [
  "laid back", "pushing", "driving", "stiff", "tight", "loose", "heavy", "light", "busy", "sparse", "swung", "straight",
  "funky", "cheesy", "unsettled", "inspiring", "muddy",
];

/** The groove's own measures, after the model's state and surprise, in this order. */
export const GROOVE_FEATURES: ReadonlyArray<{ id: string; up: string; down: string }> = [
  { id: "kickOff", up: "the kick later", down: "the kick earlier" },
  { id: "snareOff", up: "the snare later", down: "the snare earlier" },
  { id: "hatOff", up: "the hats or ride later", down: "the hats or ride earlier" },
  { id: "offSpread", up: "looser timing", down: "tighter timing" },
  { id: "velSpread", up: "more varied loudness", down: "more even loudness" },
  { id: "accent", up: "beats louder than the rest", down: "beats no louder than the rest" },
  { id: "density", up: "more hits", down: "fewer hits" },
  { id: "syncopation", up: "more off-sixteenths", down: "fewer off-sixteenths" },
];

/** Where the hintable groups sit in a groove reading of length `dim`. */
export const GROOVE_HINTS: Readonly<Record<string, { label: string; features: (dim: number) => number[] }>> = {
  feel: { label: "feel: timing and loudness", features: (dim) => [0, 1, 2, 3, 4, 5].map((i) => dim - 8 + i) },
  busyness: { label: "how busy and syncopated", features: (dim) => [dim - 2, dim - 1] },
  "groove-surprise": { label: "how surprising it is to the model", features: (dim) => [dim - 10, dim - 9] },
};

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));

/**
 * Reads a groove the way the drum model plays one, each pass from a fresh
 * state, with the timing and loudness as heard (Feel applied). `barsPerPass`
 * is the bars in one pass (the model starts afresh each pass).
 */
export function readGrooveInModel(m: DrumModel, r: DrumResult, barsPerPass: number): LineReading {
  const s = m.spec;
  const nv = s.voices.length;
  const steps = s.steps;
  const feel = r.settings.feel;
  const styleK = Math.max(0, s.styles.indexOf(r.settings.style));
  const passSteps = Math.max(1, barsPerPass) * steps;
  const total = r.bars * steps;
  const at = new Map<number, typeof r.hits>();
  for (const x of r.hits) (at.get(x.step) ?? at.set(x.step, []).get(x.step)!).push(x);
  const H = m.hidden;
  const sum = new Float64Array(H), ends = new Float64Array(H);
  let n = 0, nEnds = 0;
  const bits: number[] = [];
  let h: Float64Array = new Float64Array(H);
  let ph = new Array<number>(nv).fill(0), pv = ph.slice(), po = ph.slice();
  for (let t = 0; t < total; t++) {
    const local = t % passSteps;
    if (local === 0) { h = new Float64Array(H); ph = ph.map(() => 0); pv = ph.slice(); po = ph.slice(); }
    const bar = Math.floor(local / steps);
    const fill = r.settings.fillEvery > 0 && bar % r.settings.fillEvery === r.settings.fillEvery - 1;
    const out = drumStep(m, stepVec(s, ph, pv, po, local, styleK, fill, r.settings.busy), h);
    h = out.h;
    for (let i = 0; i < H; i++) sum[i]! += h[i]!;
    n++;
    const here = at.get(t) ?? [];
    const on = new Array<number>(nv).fill(0), vel = on.slice(), off = on.slice();
    for (const x of here) { on[x.voice] = 1; vel[x.voice] = feel * x.vel + (1 - feel) * 0.7; off[x.voice] = playedOff(x, feel); }
    let b = 0;
    for (let v = 0; v < nv; v++) {
      const p = clamp(1 / (1 + Math.exp(-out.hit[v]!)), 1e-6, 1 - 1e-6);
      b += -Math.log2(on[v] ? p : 1 - p);
    }
    bits.push(b);
    if ((local + 1) % steps === 0) { for (let i = 0; i < H; i++) ends[i]! += h[i]!; nEnds++; }
    ph = on; pv = vel; po = off;
  }
  const mean = (xs: number[]) => xs.reduce((a, c) => a + c, 0) / Math.max(1, xs.length);
  const sd = (xs: number[]) => { const m0 = mean(xs); return Math.sqrt(mean(xs.map((x) => (x - m0) ** 2))); };
  const heard = r.hits.map((x) => ({ ...x, off: playedOff(x, feel), vel: feel * x.vel + (1 - feel) * 0.7 }));
  const offOf = (vs: number[]) => mean(heard.filter((x) => vs.includes(x.voice)).map((x) => x.off));
  const onBeat = heard.filter((x) => x.step % 4 === 0).map((x) => x.vel), offBeat = heard.filter((x) => x.step % 4 !== 0).map((x) => x.vel);
  const a = analyzeDrums(r, s.voices);
  const feelNums = [
    offOf([0]), offOf([1]), offOf([2, 3, 8]),
    sd(heard.map((x) => x.off)), sd(heard.map((x) => x.vel)),
    onBeat.length && offBeat.length ? mean(onBeat) - mean(offBeat) : 0,
  ];
  return {
    vec: [
      ...Array.from(sum, (x) => x / Math.max(1, n)), ...Array.from(ends, (x) => x / Math.max(1, nEnds)),
      mean(bits), sd(bits), ...feelNums, a.perBar / 20, a.offSixteenths,
    ],
    bits: mean(bits), notes: r.hits.length,
  };
}

/**
 * What goes with a groove word among the grooves heard: the groove's own
 * measures whose values rise or fall most with the word's score.
 */
export function explainGrooveWord(score: (r: LineReading) => number, grooves: readonly LineReading[], n = 3): string[] {
  if (grooves.length < 5) return [];
  const sc = grooves.map(score);
  const dim = grooves[0]!.vec.length;
  const corr = (xs: number[], ys: number[]) => {
    const mx = xs.reduce((a, b) => a + b, 0) / xs.length, my = ys.reduce((a, b) => a + b, 0) / ys.length;
    let c = 0, vx = 0, vy = 0;
    for (let i = 0; i < xs.length; i++) { c += (xs[i]! - mx) * (ys[i]! - my); vx += (xs[i]! - mx) ** 2; vy += (ys[i]! - my) ** 2; }
    return vx > 1e-12 && vy > 1e-12 ? c / Math.sqrt(vx * vy) : 0;
  };
  const rows = GROOVE_FEATURES.map((f, i) => {
    const r = corr(sc, grooves.map((g) => g.vec[dim - GROOVE_FEATURES.length + i]!));
    return { r, text: r > 0 ? f.up : f.down };
  });
  const b = corr(sc, grooves.map((g) => g.bits));
  rows.push({ r: b, text: b > 0 ? "more surprises for the model" : "fewer surprises for the model" });
  return rows.filter((x) => Math.abs(x.r) >= 0.3).sort((x, y) => Math.abs(y.r) - Math.abs(x.r)).slice(0, n).map((x) => x.text);
}
