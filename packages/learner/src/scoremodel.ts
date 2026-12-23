/**
 * The score line model, played: lines learned from public-domain scores
 * (tools/scores: PDMX, composers who died in 1950 or earlier), played over
 * the chords GloriArp is given.
 *
 * The model is trained in Python (tools/scores/train.py) and saved as JSON:
 * its feature lists (spec), a small GRU and three heads, as base64 float32.
 * This file builds the same feature vectors as tools/scores/spec.py and runs
 * the same network, so a line played here is one the trained model would
 * play; scoremodel.test.ts holds the two to the file's own check.
 *
 * Each note is predicted from the notes before it, in three steps: when the
 * next note comes, the interval to it (given the chord where it lands, as
 * seen from the note before), and how much of the gap the note fills.
 * Harmony is relative throughout, so the model plays over any chords.
 *
 * Repeated notes: real lines repeat notes now and then, and the model learns
 * that, but repeats read as stuck in a loop like this, so the interval 0 is
 * held back (repeatPenalty, twice as hard right after a repeat). The register
 * is kept by refusing moves that leave it.
 *
 * Every draw is seeded (@enkerli/upi's rng): a model, its settings and a seed
 * give the same line each time, so a skipped line can be played again from
 * its seed, which is what preference tuning later needs.
 */

import { rng } from "@enkerli/upi";
import { MODEL_TPB } from "./cells.js";
import { chordShape } from "./harmony.js";
import { spansFromBars } from "./ingest.js";
import type { LoopClip } from "./live.js";
import type { ShapedNote } from "./replay.js";
import type { ChordSpan, Meter, Mode } from "./types.js";
import type { LineNote } from "./lineanalysis.js";

export const SCORE_MODEL_FORMAT = "score-line-model";

interface Spec {
  ioi: number[]; intervals: number[]; gates: number[]; parts: string[]; modes: string[];
  buckets: number; center: Record<string, number>; ticks: number; nIn: number; nIvCtx: number;
  /** Where lines came from (["scores", "folk"]); absent in a model trained on the scores alone. */
  corpora?: string[];
}

export interface Tensor { shape: number[]; data: Float32Array }
/** A GRU and its heads, as the trainers save them (PyTorch's state_dict names). */
export interface Net { hidden: number; w: Record<string, Tensor> }

/** A trained model, ready to play. */
export interface ScoreModel {
  name: string;
  spec: Spec;
  hidden: number;
  w: Record<string, Tensor>;
  /** What it was trained on and how it did on lines it never saw, as train.py wrote them. */
  trainedOn?: { lines: number; notes: number; composers: Record<string, number> };
  heldOut?: Record<string, unknown>;
  check?: { x: number[][]; ivc: number[][]; ioi: number[]; iv: number[]; out: number[][][] } | null;
}

export function fromBase64(b64: string): Uint8Array {
  if (typeof atob === "function") {
    const s = atob(b64);
    const out = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  }
  const B = (globalThis as { Buffer?: { from(s: string, enc: string): Uint8Array } }).Buffer;
  if (!B) throw new Error("no base64 decoder here");
  return new Uint8Array(B.from(b64, "base64"));
}

const NEEDED = ["gru.weight_ih_l0", "gru.weight_hh_l0", "gru.bias_ih_l0", "gru.bias_hh_l0", "ioi.weight", "ioi.bias", "iv1.weight", "iv1.bias", "iv2.weight", "iv2.bias", "gate.weight", "gate.bias"];

/** Whether something read from a file or the library looks like a score line model (the payload, or the library item around it). */
export function looksLikeScoreModel(x: unknown): boolean {
  const o = x as { format?: string; payload?: { format?: string } } | null;
  return !!o && typeof o === "object" && (o.format === SCORE_MODEL_FORMAT || o.payload?.format === SCORE_MODEL_FORMAT);
}

/** A model from its JSON (train.py's file, or the library item holding it). */
export function readScoreModel(json: unknown): ScoreModel {
  const o = json as Record<string, any>;
  // A library item carries the format too, around the model in its payload.
  const m = o?.payload?.format === SCORE_MODEL_FORMAT ? o.payload : o?.format === SCORE_MODEL_FORMAT && o.weights ? o : null;
  if (!m) throw new Error("this isn't a score line model");
  if (m.version !== 1) throw new Error(`score line model version ${m.version} isn't one this GloriArp reads`);
  const w = decodeWeights(m.weights, NEEDED);
  return { name: m.name ?? o?.title ?? "Scores", spec: m.spec, hidden: m.hidden, w, trainedOn: m.trainedOn, heldOut: m.heldOut, check: m.check ?? null };
}

/** The named tensors of a saved model, decoded from base64 float32. */
export function decodeWeights(weights: Record<string, { shape: number[]; data: string }> | undefined, names: string[]): Record<string, Tensor> {
  const w: Record<string, Tensor> = {};
  for (const k of names) {
    const t = weights?.[k];
    if (!t) throw new Error(`the model has no ${k}`);
    const bytes = fromBase64(t.data);
    const f = new Float32Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
    w[k] = { shape: t.shape, data: f };
  }
  return w;
}

// ── The network ─────────────────────────────────────────────────────────────

/** out += W·x for W of shape [rows, cols], starting at row r0. */
function matvec(W: Tensor, x: ArrayLike<number>, r0: number, rows: number, out: Float64Array): void {
  const cols = W.shape[1]!;
  for (let r = 0; r < rows; r++) {
    let s = 0;
    const base = (r0 + r) * cols;
    for (let c = 0; c < cols; c++) { const xc = x[c]!; if (xc !== 0) s += W.data[base + c]! * xc; }
    out[r] = out[r]! + s;
  }
}

const sig = (v: number) => 1 / (1 + Math.exp(-v));

/** One GRU step (PyTorch's gate order: reset, update, new). */
export function gruStep(m: Net, x: ArrayLike<number>, h: ArrayLike<number>): Float64Array {
  const H = m.hidden;
  const gi = new Float64Array(3 * H), gh = new Float64Array(3 * H);
  for (let i = 0; i < 3 * H; i++) { gi[i] = m.w["gru.bias_ih_l0"]!.data[i]!; gh[i] = m.w["gru.bias_hh_l0"]!.data[i]!; }
  // The input is mostly one-hot: only its non-zero entries are multiplied.
  const Wi = m.w["gru.weight_ih_l0"]!, cols = Wi.shape[1]!;
  const nz: number[] = [];
  for (let c = 0; c < cols; c++) if (x[c] !== 0) nz.push(c);
  for (let r = 0; r < 3 * H; r++) {
    let sum = 0;
    const base = r * cols;
    for (const c of nz) sum += Wi.data[base + c]! * x[c]!;
    gi[r] = gi[r]! + sum;
  }
  matvec(m.w["gru.weight_hh_l0"]!, h, 0, 3 * H, gh);
  const out = new Float64Array(H);
  for (let i = 0; i < H; i++) {
    const r = sig(gi[i]! + gh[i]!);
    const z = sig(gi[H + i]! + gh[H + i]!);
    const n = Math.tanh(gi[2 * H + i]! + r * gh[2 * H + i]!);
    out[i] = (1 - z) * n + z * h[i]!;
  }
  return out;
}

export function linear(m: Net, name: string, x: ArrayLike<number>): Float64Array {
  const W = m.w[`${name}.weight`]!, b = m.w[`${name}.bias`]!;
  const out = Float64Array.from(b.data);
  matvec(W, x, 0, W.shape[0]!, out);
  return out;
}

const cat = (...xs: ArrayLike<number>[]): number[] => xs.flatMap((x) => Array.from(x));

export function ioiLogits(m: ScoreModel, h: Float64Array): Float64Array { return linear(m, "ioi", h); }
export function ivLogits(m: ScoreModel, h: Float64Array, ivc: number[]): Float64Array {
  return linear(m, "iv2", Array.from(linear(m, "iv1", cat(h, ivc)), Math.tanh));
}
export function gateLogits(m: ScoreModel, h: Float64Array, ioiK: number, ivK: number): Float64Array {
  return linear(m, "gate", cat(h, one(m.spec.ioi.length, ioiK), one(m.spec.intervals.length, ivK)));
}

// ── Features (tools/scores/spec.py) ─────────────────────────────────────────

function one(n: number, k: number): number[] {
  const v = new Array<number>(n).fill(0);
  v[Math.max(0, Math.min(n - 1, k))] = 1;
  return v;
}
const mod12 = (n: number) => ((n % 12) + 12) % 12;
const rot = (mask: number, by: number): number[] => Array.from({ length: 12 }, (_, k) => (mask >> mod12(by + k)) & 1);

export function ioiClass(s: Spec, gap: number): number {
  const g = Math.max(1, gap);
  let best = 0, bd = Infinity;
  s.ioi.forEach((v, k) => {
    const d = g < v ? Math.abs(g / v - 1) : Math.abs(v / g - 1);
    if (d < bd) { best = k; bd = d; }
  });
  return best;
}

export function condVec(s: Spec, part: number, mode: number, density: number, span: number, folk = 0): number[] {
  const base = [...one(s.parts.length, part), ...one(s.modes.length, mode), ...one(s.buckets, density), ...one(s.buckets, span)];
  return s.corpora ? [...base, 1 - folk, folk] : base;
}

/**
 * Where a note may start within a beat (tools/scores/spec.py, onset_allowed):
 * on the beat, the sixteenths or the triplet eighths, and within one beat only
 * one of the two, so a line never drifts off the beat.
 */
export function onsetAllowed(s: Spec, cur: number, next: number): boolean {
  const p2 = next % s.ticks;
  const duple = [3, 6, 9], triple = [4, 8];
  if (p2 !== 0 && !duple.includes(p2) && !triple.includes(p2)) return false;
  if (Math.floor(next / s.ticks) !== Math.floor(cur / s.ticks) || p2 === 0) return true;
  const p1 = cur % s.ticks;
  if (duple.includes(p1)) return duple.includes(p2);
  if (triple.includes(p1)) return triple.includes(p2);
  return true;
}

function beatOf(s: Spec, onset: number, num: number): [number, number] {
  return [onset % s.ticks, Math.min(3, Math.floor(onset / s.ticks) % num)];
}

export function eventVec(s: Spec, ioiK: number, ivK: number, gateK: number, onset: number, num: number, pitch: number,
  root: number, mask: number, center: number, first: boolean, cond: number[]): number[] {
  const [pos, beat] = beatOf(s, onset, num);
  return [
    ...one(s.ioi.length, ioiK), ...one(s.intervals.length, ivK), ...one(s.gates.length, gateK), ...one(s.ticks, pos), ...one(4, beat),
    num % 3 ? 1 : 0, num % 3 === 0 ? 1 : 0,
    ...one(12, mod12(pitch - root)), (mask >> mod12(pitch)) & 1, ...rot(mask, root),
    (pitch - center) / 12, first ? 1 : 0, ...cond,
  ];
}

export function ivCtx(s: Spec, ioiK: number, onset: number, num: number, prevPitch: number, root: number, mask: number): number[] {
  const [pos, beat] = beatOf(s, onset, num);
  return [...one(s.ioi.length, ioiK), ...one(s.ticks, pos), ...one(4, beat), ...rot(mask, mod12(prevPitch)), ...one(12, mod12(root - prevPitch))];
}

// ── Playing ─────────────────────────────────────────────────────────────────

export interface ScoreLineOptions {
  /** Chords to play over, bar notation. */
  progression: string;
  bars?: number;
  /** Times round the progression in one clip, each a new line (1–16). Default 1. */
  rounds?: number;
  meter?: Meter;
  /** Bass plays the model's bass lines; comping and melody its melodies. */
  mode?: Mode;
  /** 0 major, 1 minor; default: from the first chord. */
  key?: number;
  /** How much the line leans to the folk tunes: 0 the scores, 1 the folk tunes, between a blend. Default 0. Ignored by a model trained on the scores alone. */
  folk?: number;
  /** How busy (0–2) and how wide (0–2): the model's own three steps of each. Default 1, 1. */
  density?: number;
  span?: number;
  /** How adventurous each draw is: 0.5 safe to 1.4 wild. Default 0.9. */
  temperature?: number;
  /** How hard repeated notes are held back. Default 2.5. */
  repeatPenalty?: number;
  seed?: number;
  channel?: number;
  /**
   * Gentle steering from melodic theory, each 0 (off) to 1, as nudges to the
   * model's own choices, never rules (lineanalysis.ts names the sources):
   *   turnBack   after a large leap, prefer a step back the other way
   *   arch       lean toward a rise and fall over each pass
   *   beatTones  land on chord tones on the beats
   *   motifs     bring back the figure of the bar before, as is or moved
   */
  shape?: Shape;
  /** Start like line `a` and move toward line `b` (twelfths from the clip's start); `amount` 0 stays with a, 1 goes to b early. */
  morph?: { a: Array<{ on: number; pitch: number }>; b: Array<{ on: number; pitch: number }>; amount: number };
  /** Also describe the line in the model's own terms as it plays it (wordmodel.ts); costs almost nothing. */
  read?: boolean;
}

/**
 * A line in the model's own terms (wordmodel.ts): the mean of its inner state
 * over the line, its state at the end of each pass, then how surprised it was
 * (bits per interval and per rhythm step, mean and spread), and the mean bits.
 */
export interface LineReading { vec: number[]; bits: number; notes: number }

/** Gathers a reading step by step; scoremodel plays and wordmodel reads with the same one. */
/**
 * Measures of leaving and coming back (Alex, 2026-12-21: meandering is "leaving
 * and not coming back"), appended to a reading after the surprise numbers, in
 * this order. Two in the model's terms, four in the notes; each the mean over
 * the passes.
 */
export const RETURN_FEATURES: ReadonlyArray<{ id: string; up: string; down: string }> = [
  { id: "stateRevisit", up: "the model's state rarely back where it has been", down: "the model's state often back where it has been" },
  { id: "stateEndsAway", up: "the model ending far from where it started", down: "the model ending close to where it started" },
  { id: "notesAway", up: "more time away from the opening register", down: "more time near the opening register" },
  { id: "endsAway", up: "an ending far from the first note", down: "an ending near the first note" },
  { id: "revisits", up: "notes of the first half coming back in the second", down: "fewer notes of the first half coming back" },
  { id: "drifts", up: "drifting from where it starts", down: "staying around where it starts" },
];

/** Gathers a reading step by step; scoremodel plays and wordmodel reads with the same one. */
export class ReadingAcc {
  private sum: Float64Array; private ends: Float64Array; private steps = 0; private passes = 0;
  private ivBits: number[] = []; private ioiBits: number[] = [];
  private hs: Float64Array[] = []; private ps: number[] = [];
  private ret = new Array<number>(RETURN_FEATURES.length).fill(0);
  constructor(private H: number) { this.sum = new Float64Array(H); this.ends = new Float64Array(H); }
  state(h: ArrayLike<number>, pitch: number): void {
    for (let i = 0; i < this.H; i++) this.sum[i]! += h[i]!;
    this.steps++;
    this.hs.push(Float64Array.from(h));
    this.ps.push(pitch);
  }
  surprise(ioiLo: ArrayLike<number>, kIoi: number, ivLo: ArrayLike<number>, kIv: number): void {
    this.ioiBits.push(-logSoftmaxAt(ioiLo, kIoi) / Math.LN2);
    this.ivBits.push(-logSoftmaxAt(ivLo, kIv) / Math.LN2);
  }
  endPass(h: ArrayLike<number>): void {
    for (let i = 0; i < this.H; i++) this.ends[i]! += h[i]!;
    this.passes++;
    const r = returnsOf(this.hs, this.ps);
    for (let i = 0; i < r.length; i++) this.ret[i]! += r[i]!;
    this.hs = []; this.ps = [];
  }
  done(notes: number): LineReading {
    const ms = (xs: number[]): [number, number] => {
      if (!xs.length) return [0, 0];
      const m = xs.reduce((a, b) => a + b, 0) / xs.length;
      return [m, Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / xs.length)];
    };
    const [mi, si] = ms(this.ivBits), [mr, sr] = ms(this.ioiBits);
    return {
      vec: [...Array.from(this.sum, (x) => x / Math.max(1, this.steps)), ...Array.from(this.ends, (x) => x / Math.max(1, this.passes)), mi, si, mr, sr,
        ...this.ret.map((x) => x / Math.max(1, this.passes))],
      bits: mi, notes,
    };
  }
}

/** One pass's leaving and coming back (RETURN_FEATURES), from its states and pitches. */
function returnsOf(hs: Float64Array[], ps: number[]): number[] {
  const n = hs.length;
  if (n < 6) return new Array<number>(RETURN_FEATURES.length).fill(0);
  const H = hs[0]!.length;
  const dist = (a: Float64Array, b: ArrayLike<number>) => { let s = 0; for (let i = 0; i < H; i++) s += (a[i]! - b[i]!) ** 2; return Math.sqrt(s); };
  const c = new Float64Array(H);
  for (const h of hs) for (let i = 0; i < H; i++) c[i]! += h[i]! / n;
  const spread = hs.reduce((a, h) => a + dist(h, c), 0) / n || 1;
  // How near each state comes to one at least four notes before it: far means it doesn't come back.
  let rev = 0, k = 0;
  for (let t = 4; t < n; t++) {
    let best = Infinity;
    for (let u = 0; u <= t - 4; u++) best = Math.min(best, dist(hs[t]!, hs[u]!));
    rev += best; k++;
  }
  const start = new Float64Array(H);
  for (let t = 0; t < 3; t++) for (let i = 0; i < H; i++) start[i]! += hs[t]![i]! / 3;
  const q = Math.max(2, Math.floor(n / 4));
  const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
  const home = mean(ps.slice(0, q));
  const half = Math.floor(n / 2);
  const firstHalf = new Set(ps.slice(0, half));
  return [
    rev / Math.max(1, k) / spread,
    dist(hs[n - 1]!, start) / spread,
    ps.filter((p) => Math.abs(p - home) > 5).length / n,
    Math.abs(ps[n - 1]! - ps[0]!) / 12,
    ps.slice(half).filter((p) => firstHalf.has(p)).length / Math.max(1, n - half),
    Math.abs(mean(ps.slice(n - q)) - home) / 12,
  ];
}

export function logSoftmaxAt(lo: ArrayLike<number>, k: number): number {
  let mx = -Infinity;
  for (let i = 0; i < lo.length; i++) if (lo[i]! > mx) mx = lo[i]!;
  let sum = 0;
  for (let i = 0; i < lo.length; i++) sum += Math.exp(lo[i]! - mx);
  return lo[k]! - mx - Math.log(sum);
}

export interface Shape { turnBack?: number; arch?: number; beatTones?: number; motifs?: number }

export interface ScoreLineResult {
  /** The line in twelfths of a quarter, with the chord under each note: what lineanalysis.ts reads. */
  line: LineNote[];
  loop: LoopClip;
  notes: ShapedNote[];
  bars: number;
  meter: Meter;
  ticksPerBeat: number;
  /** The line in the model's own terms, when asked for (`read`). */
  reading?: LineReading;
  /** The settings it played with, after defaults: what a choice record keeps. */
  settings: { part: string; key: number; density: number; span: number; folk: number; temperature: number; repeatPenalty: number; seed: number };
  notices: string[];
}

function draw(logits: Float64Array | number[], temp: number, r: () => number): number {
  const t = Math.max(1e-3, temp);
  let mx = -Infinity;
  for (const v of logits) if (v > mx) mx = v;
  const p = Array.from(logits, (v) => Math.exp((v - mx) / t));
  const sum = p.reduce((a, b) => a + b, 0);
  let x = r() * sum;
  for (let k = 0; k < p.length; k++) { x -= p[k]!; if (x < 0) return k; }
  return p.length - 1;
}

const clamp01 = (x: number | undefined) => (Number.isFinite(x) ? Math.max(0, Math.min(1, x as number)) : 0);
const pcsMask = (pcs: number[]) => pcs.reduce((m, pc) => m | (1 << mod12(pc)), 0);

/** Lines from the model over a progression, rendered for `rounds` passes, each a new line. */
export function playScoreLines(m: ScoreModel, opts: ScoreLineOptions): ScoreLineResult {
  const s = m.spec;
  const mode = opts.mode ?? "melody";
  if (mode === "drums") throw new Error("lines from scores play over chords: choose comping, bass or melody");
  const part = mode === "bass" ? "bass" : "melody";
  const partK = Math.max(0, s.parts.indexOf(part));
  const meter = opts.meter ?? { numerator: 4, denominator: 4 };
  const num = Math.max(2, Math.min(4, meter.numerator));
  const bars = Math.max(1, Math.min(16, Math.round(opts.bars ?? 4)));
  const rounds = Math.max(1, Math.min(16, Math.round(opts.rounds ?? 1)));
  const total = bars * rounds;
  const spans = spansFromBars(opts.progression, MODEL_TPB, meter, total);
  if (!spans.length) throw new Error("no chords to play over: type some, or follow the chord channel");
  const tickOf = (on: number) => Math.round((on * MODEL_TPB) / s.ticks);
  const chordAt = (on: number): ChordSpan["chord"] => {
    const t = tickOf(on);
    return (spans.find((x) => t >= x.start && t < x.end) ?? spans[spans.length - 1]!).chord;
  };
  const first = chordShape(spans[0]!.chord).quality;
  const key = opts.key ?? (["minor", "half-diminished", "diminished"].includes(first) ? 1 : 0);
  const density = Math.max(0, Math.min(2, Math.round(opts.density ?? 1)));
  const span = Math.max(0, Math.min(2, Math.round(opts.span ?? 1)));
  const temperature = Math.max(0.3, Math.min(1.6, opts.temperature ?? 0.9));
  const repeatPenalty = Math.max(0, opts.repeatPenalty ?? 2.5);
  const seed = Math.round(opts.seed ?? 1);
  const folk = s.corpora ? Math.max(0, Math.min(1, opts.folk ?? 0)) : 0;
  const cond = condVec(s, partK, key, density, span, folk);
  const center = s.center[part] ?? (part === "bass" ? 43 : 72);
  const low = center - 14, high = center + 16;
  const barLen = num * s.ticks;
  const REPEAT = s.intervals.indexOf(0);
  const lastGate = s.gates.length - 1;

  const shape = {
    turnBack: clamp01(opts.shape?.turnBack), arch: clamp01(opts.shape?.arch),
    beatTones: clamp01(opts.shape?.beatTones), motifs: clamp01(opts.shape?.motifs),
  };
  const morph = opts.morph && opts.morph.a.length && opts.morph.b.length ? opts.morph : null;
  const clipLen = total * barLen;
  // How far toward line b, at a point of the clip: a smooth turn, earlier as the amount grows.
  const towardB = (on: number) => (morph ? 1 / (1 + Math.exp(-10 * (on / clipLen - (1 - clamp01(morph.amount))))) : 0);
  const lineAt = (ln: Array<{ on: number; pitch: number }>, t: number) => {
    let best = ln[0]!;
    for (const x of ln) { if (x.on <= t) best = x; else break; }
    return best;
  };
  const nextOnset = (ln: Array<{ on: number; pitch: number }>, t: number) => ln.find((x) => x.on > t)?.on ?? Infinity;
  const events: Array<{ on: number; pitch: number; dur: number }> = [];
  const acc = opts.read ? new ReadingAcc(m.hidden) : null;
  for (let k = 0; k < rounds; k++) {
    const r = rng(seed, k);
    const start = k * bars * barLen, end = (k + 1) * bars * barLen;
    let chord = chordAt(start);
    let mask = pcsMask(chord.pcs);
    const tones: number[] = [];
    for (let q = center - 6; q <= center + 6; q++) if ((mask >> mod12(q)) & 1) tones.push(q);
    // A new pass starts near where the last one ended, so the clip doesn't jump.
    const near = events.length ? events[events.length - 1]!.pitch : center;
    let pitch = tones.length
      ? (part === "bass" || events.length ? tones.reduce((a, b) => (Math.abs(b - near) < Math.abs(a - near) ? b : a)) : tones[Math.floor(r() * tones.length)]!)
      : center;
    if (morph && !events.length) {
      // The take's first note, moved by octaves into this part's range: a high take answered as bass would
      // otherwise start the line outside it, where no interval is allowed (seen on CC0 scores: pitches past 127).
      pitch = (towardB(start) < 0.5 ? morph.a[0]! : morph.b[0]!).pitch;
      while (pitch > high) pitch -= 12;
      while (pitch < low) pitch += 12;
    }
    if (events.length && pitch === events[events.length - 1]!.pitch && tones.length > 1) pitch = tones.find((q) => q !== pitch)!;
    let on = start;
    let h: Float64Array = new Float64Array(m.hidden);
    let ioiK = ioiClass(s, s.ticks), ivK = s.intervals.indexOf(0), gateK = lastGate, prevRep = false, firstNote = true;
    for (let guard = 0; guard < 4096; guard++) {
      chord = chordAt(on);
      mask = pcsMask(chord.pcs);
      h = gruStep(m, eventVec(s, ioiK, ivK, gateK, on - start, num, pitch, chord.rootPc, mask, center, firstNote, cond), h);
      acc?.state(h, pitch);
      const rawIoi = ioiLogits(m, h);
      const loIoi = Array.from(rawIoi);
      const passEvents = events.filter((e) => e.on >= start);
      // Motifs: the gap that followed the note one bar back.
      const back = passEvents.findIndex((e) => e.on === on - barLen);
      const oldGap = back >= 0 && back + 1 < passEvents.length ? passEvents[back + 1]!.on - passEvents[back]!.on : 0;
      const wb = towardB(on), wa = 1 - wb;
      const aNext = morph ? nextOnset(morph.a, on) : Infinity, bNext = morph ? nextOnset(morph.b, on) : Infinity;
      s.ioi.forEach((gap, k2) => {
        if (!onsetAllowed(s, on - start, on - start + gap)) { loIoi[k2] = -1e9; return; }
        if (shape.motifs && gap === oldGap) loIoi[k2] = loIoi[k2]! + 2.5 * shape.motifs;
        if (morph) loIoi[k2] = loIoi[k2]! + 3.5 * (wa * Number(on + gap === aNext) + wb * Number(on + gap === bNext));
      });
      const kIoi = draw(loIoi, temperature, r);
      const next = on + s.ioi[kIoi]!;
      if (next >= end) { events.push({ on, pitch, dur: Math.max(1, end - on) }); acc?.endPass(h); break; }
      const c2 = chordAt(next);
      const rawIv = ivLogits(m, h, ivCtx(s, kIoi, next - start, num, pitch, c2.rootPc, pcsMask(c2.pcs)));
      const lo = Array.from(rawIv);
      lo[REPEAT] = lo[REPEAT]! - repeatPenalty * (prevRep ? 2 : 1);
      const lastMove = passEvents.length ? pitch - passEvents[passEvents.length - 1]!.pitch : 0;
      const progress = (next - start) / (end - start);
      const target = center + (part === "bass" ? 5 : 7) * Math.sin(Math.PI * progress) - 3;
      const mask2 = pcsMask(c2.pcs);
      const oldMove = back >= 0 && back + 1 < passEvents.length && passEvents[back + 1]!.on === next - barLen
        ? passEvents[back + 1]!.pitch - passEvents[back]!.pitch : null;
      const wbNext = towardB(next), waNext = 1 - wbNext;
      const pa = morph ? lineAt(morph.a, next).pitch : 0, pb = morph ? lineAt(morph.b, next).pitch : 0;
      s.intervals.forEach((iv, k2) => {
        if (pitch + iv < low || pitch + iv > high) { lo[k2] = -1e9; return; }
        let bias = 0;
        if (shape.turnBack && Math.abs(lastMove) >= 5) {
          if (Math.sign(iv) === -Math.sign(lastMove) && Math.abs(iv) <= 4) bias += 2.5 * shape.turnBack;
          else if (Math.sign(iv) === Math.sign(lastMove) && Math.abs(iv) >= 3) bias -= 2.5 * shape.turnBack;
        }
        if (shape.arch) bias -= (shape.arch * Math.abs(pitch + iv - target)) / 3;
        if (shape.beatTones && (next - start) % s.ticks === 0 && (mask2 >> mod12(pitch + iv)) & 1) bias += 2 * shape.beatTones;
        if (shape.motifs && oldMove !== null && iv === oldMove) bias += 2.5 * shape.motifs;
        if (morph) bias += 3.5 * (waNext * Math.exp(-Math.abs(pitch + iv - pa) / 1.5) + wbNext * Math.exp(-Math.abs(pitch + iv - pb) / 1.5));
        lo[k2] = lo[k2]! + bias;
      });
      const kIv = draw(lo, temperature, r);
      acc?.surprise(rawIoi, kIoi, rawIv, kIv);
      const kGate = draw(gateLogits(m, h, kIoi, kIv), temperature, r);
      events.push({ on, pitch, dur: Math.max(1, Math.round(s.gates[kGate]! * s.ioi[kIoi]!)) });
      prevRep = s.intervals[kIv] === 0;
      pitch += s.intervals[kIv]!;
      on = next; ioiK = kIoi; ivK = kIv; gateK = kGate; firstNote = false;
    }
  }

  const ch = opts.channel ?? 1;
  const line: LineNote[] = events.map((e) => {
    const c = chordAt(e.on);
    return { on: e.on, dur: e.dur, pitch: e.pitch, root: c.rootPc, mask: pcsMask(c.pcs) };
  });
  const notes: ShapedNote[] = events.map((e, i) => ({
    pitch: e.pitch, start: tickOf(e.on), dur: Math.max(10, tickOf(e.dur)),
    vel: Math.max(1, Math.min(127, 78 + (e.on % barLen === 0 ? 12 : e.on % s.ticks === 0 ? 4 : -4) + ((i * 7) % 5) - 2)),
  } as ShapedNote));
  const q = 4 / (meter.denominator * MODEL_TPB);
  const barQ = (meter.numerator * 4) / meter.denominator;
  return {
    loop: { lengthQ: total * barQ, notes: notes.map((n) => ({ start: n.start * q, len: Math.max(1 / 64, n.dur * q), pitch: n.pitch, vel: n.vel, ch })) },
    line, notes, bars: total, meter, ticksPerBeat: MODEL_TPB, ...(acc ? { reading: acc.done(line.length) } : {}),
    settings: { part, key, density, span, folk, temperature, repeatPenalty, seed },
    notices: meter.denominator !== 4 || meter.numerator > 4 ? ["The model learned 2/4, 3/4 and 4/4; other meters are played as the nearest of those."] : [],
  };
}

