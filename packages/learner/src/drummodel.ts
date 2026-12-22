/**
 * The drum groove model, played: grooves for a whole kit, learned from the
 * Groove MIDI Dataset (tools/drums; Gillick et al., 2019, CC BY 4.0).
 *
 * A groove is sixteenth-note steps in 4/4. At each step the model says, for
 * each of nine kit pieces, how likely it is to play, how loud and how early
 * or late. This file runs the same network as tools/drums/train.py (its
 * check holds the two together) and draws each step seeded, so a model,
 * its settings and a seed give the same groove every time.
 *
 * Settings: the style (the dataset's own eighteen), how busy (the corpus's
 * thirds, plus a nudge either way), a fill every so many bars (on the last bar
 * of each run), and feel: how much of the model's loudness and timing to keep
 * (0 plays everything on the grid at one loudness, 1 as the drummers did).
 */

import { rng } from "@enkerli/upi";
import { MODEL_TPB } from "./cells.js";
import { decodeWeights, gruStep, linear, type Net } from "./scoremodel.js";
import type { LoopClip } from "./live.js";
import type { ShapedNote } from "./replay.js";

export const DRUM_MODEL_FORMAT = "drum-groove-model";

interface DrumSpec { voices: string[]; gm: number[]; styles: string[]; steps: number; phrase: number; buckets: number; nIn: number }

export interface DrumModel extends Net {
  name: string;
  spec: DrumSpec;
  credit?: string;
  trainedOn?: { grooves: number; bars: number; styles: Record<string, number> };
  heldOut?: Record<string, unknown>;
  check?: { x: number[][]; hit: number[][]; vel: number[][]; off: number[][] } | null;
}

const NEEDED = ["gru.weight_ih_l0", "gru.weight_hh_l0", "gru.bias_ih_l0", "gru.bias_hh_l0", "hit.weight", "hit.bias", "vel.weight", "vel.bias", "off.weight", "off.bias"];

export function looksLikeDrumModel(x: unknown): boolean {
  const o = x as { format?: string; payload?: { format?: string } } | null;
  return !!o && typeof o === "object" && (o.format === DRUM_MODEL_FORMAT || o.payload?.format === DRUM_MODEL_FORMAT);
}

export function readDrumModel(json: unknown): DrumModel {
  const o = json as Record<string, any>;
  const m = o?.payload?.format === DRUM_MODEL_FORMAT ? o.payload : o?.format === DRUM_MODEL_FORMAT && o.weights ? o : null;
  if (!m) throw new Error("this isn't a drum groove model");
  if (m.version !== 1) throw new Error(`drum groove model version ${m.version} isn't one this GloriArp reads`);
  return {
    name: m.name ?? o?.title ?? "Grooves", spec: m.spec, hidden: m.hidden, w: decodeWeights(m.weights, NEEDED),
    credit: m.credit, trainedOn: m.trainedOn, heldOut: m.heldOut, check: m.check ?? null,
  };
}

function one(n: number, k: number): number[] {
  const v = new Array<number>(n).fill(0);
  v[Math.max(0, Math.min(n - 1, k))] = 1;
  return v;
}

/** The input for step t (tools/drums/drumspec.py, step_vec). */
export function stepVec(s: DrumSpec, prevHits: ArrayLike<number>, prevVel: ArrayLike<number>, prevOff: ArrayLike<number>,
  t: number, style: number, fill: boolean, busy: number): number[] {
  return [
    ...Array.from(prevHits), ...Array.from(prevVel), ...Array.from(prevOff), ...one(s.steps, t % s.steps),
    ...one(s.phrase, Math.floor(t / s.steps) % s.phrase), ...one(s.styles.length, style), fill ? 1 : 0, ...one(s.buckets, busy),
  ];
}

/** One step: the GRU, then each piece's chance, loudness (0–1) and timing (−0.5…0.5 of a sixteenth). */
export function drumStep(m: DrumModel, x: ArrayLike<number>, h: ArrayLike<number>): { h: Float64Array; hit: Float64Array; vel: Float64Array; off: Float64Array } {
  const h2 = gruStep(m, x, h);
  const vel = linear(m, "vel", h2).map((v) => 1 / (1 + Math.exp(-v)));
  const off = linear(m, "off", h2).map((v) => 0.5 * Math.tanh(v));
  return { h: h2, hit: linear(m, "hit", h2), vel, off };
}

export interface DrumOptions {
  bars?: number;
  /** Times round, each new (1–16). Default 1. */
  rounds?: number;
  /** One of the model's styles ("funk"), or its index. Default the first. */
  style?: string | number;
  /** 0–2, the model's thirds. Default 1. */
  busy?: number;
  /** −1…1, fewer or more hits on top of `busy`. Default 0. */
  nudge?: number;
  /** A fill on the last bar of every this many bars (0: none). Default 4. */
  fillEvery?: number;
  /** 0 on the grid at one loudness, 1 as the drummers played. Default 1. */
  feel?: number;
  /** How adventurous each draw is: 0.6 safe to 1.4 wild. Default 1. */
  temperature?: number;
  seed?: number;
  channel?: number;
}

/** One hit, in steps (sixteenths) from the start. */
export interface DrumHit {
  step: number; voice: number; vel: number;
  /** The model's timing offset, in sixteenths. */
  off: number;
  /** Where the hit is played, in sixteenths from its step, once a pocket is applied (pocket.ts). */
  at?: number;
}

export interface DrumResult {
  loop: LoopClip;
  notes: ShapedNote[];
  hits: DrumHit[];
  bars: number;
  meter: { numerator: number; denominator: number };
  ticksPerBeat: number;
  settings: { style: string; busy: number; nudge: number; fillEvery: number; feel: number; temperature: number; seed: number };
}

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));

export function playDrums(m: DrumModel, opts: DrumOptions = {}): DrumResult {
  const s = m.spec;
  const nv = s.voices.length;
  const bars = clamp(Math.round(opts.bars ?? 4), 1, 16);
  const rounds = clamp(Math.round(opts.rounds ?? 1), 1, 16);
  const styleK = typeof opts.style === "number" ? clamp(Math.round(opts.style), 0, s.styles.length - 1) : Math.max(0, s.styles.indexOf(opts.style ?? s.styles[0]!));
  const busy = clamp(Math.round(opts.busy ?? 1), 0, s.buckets - 1);
  const nudge = clamp(opts.nudge ?? 0, -1, 1);
  const fillEvery = clamp(Math.round(opts.fillEvery ?? 4), 0, 16);
  const feel = clamp(opts.feel ?? 1, 0, 1);
  const temperature = clamp(opts.temperature ?? 1, 0.3, 1.8);
  const seed = Math.round(opts.seed ?? 1);
  const hits: DrumHit[] = [];
  for (let k = 0; k < rounds; k++) {
    const r = rng(seed, k);
    let h: Float64Array = new Float64Array(m.hidden);
    let ph = new Array<number>(nv).fill(0), pv = ph.slice(), po = ph.slice();
    for (let t = 0; t < bars * s.steps; t++) {
      const bar = Math.floor(t / s.steps);
      const fill = fillEvery > 0 && bar % fillEvery === fillEvery - 1;
      const out = drumStep(m, stepVec(s, ph, pv, po, t, styleK, fill, busy), h);
      h = out.h;
      const p = Array.from(out.hit, (l) => 1 / (1 + Math.exp(-(l + 1.5 * nudge) / temperature)));
      const on = p.map((q) => (r() < q ? 1 : 0));
      if (on[2] && on[3]) on[p[3]! > p[2]! ? 2 : 3] = 0; // a hat is open or closed, not both
      ph = on;
      pv = on.map((x, v) => x * out.vel[v]!);
      po = on.map((x, v) => x * out.off[v]!);
      for (let v = 0; v < nv; v++) if (on[v]) hits.push({ step: k * bars * s.steps + t, voice: v, vel: pv[v]!, off: po[v]! });
    }
  }
  const ch = opts.channel ?? 10;
  const q = 0.25; // quarters per sixteenth
  const notes: ShapedNote[] = hits.map((x) => {
    const at = Math.max(0, (x.step + feel * x.off) * q);
    const vel = clamp(Math.round(127 * (feel * x.vel + (1 - feel) * 0.7)), 1, 127);
    return { pitch: s.gm[x.voice]!, start: Math.round(at * MODEL_TPB), dur: Math.round(MODEL_TPB / 8), vel } as ShapedNote;
  });
  return {
    loop: { lengthQ: bars * rounds * 4, notes: notes.map((n) => ({ start: n.start / MODEL_TPB, len: 1 / 8, pitch: n.pitch, vel: n.vel, ch })) },
    notes, hits, bars: bars * rounds, meter: { numerator: 4, denominator: 4 }, ticksPerBeat: MODEL_TPB,
    settings: { style: s.styles[styleK]!, busy, nudge, fillEvery, feel, temperature, seed },
  };
}

export interface DrumAnalysis {
  /** Hits per bar, all pieces and each. */
  perBar: number;
  byVoice: Record<string, number>;
  /** The snare's share on 2 and 4 (the backbeat). */
  backbeat: number;
  /** The kick's share on the beats. */
  kickOnBeats: number;
  /** Share of hits on the off-sixteenths (the e and a of each beat): how syncopated. */
  offSixteenths: number;
  /** Hats and ride: share of their hits on the eighths. */
  timeOnEighths: number;
  /** Average distance from the grid, in sixteenths, and the spread of loudness: how human it plays. */
  push: number;
  dynamics: number;
}

export function analyzeDrums(r: DrumResult, voices: string[]): DrumAnalysis {
  const steps = 16;
  const bars = Math.max(1, r.bars);
  const of = (v: number) => r.hits.filter((x) => x.voice === v);
  const share = (xs: DrumHit[], f: (x: DrumHit) => boolean) => (xs.length ? xs.filter(f).length / xs.length : 0);
  const round = (x: number) => Math.round(x * 100) / 100;
  const byVoice: Record<string, number> = {};
  voices.forEach((name, v) => { const n = of(v).length; if (n) byVoice[name] = round(n / bars); });
  const time = r.hits.filter((x) => [2, 3, 8].includes(x.voice));
  const vels = r.hits.map((x) => x.vel);
  const mean = vels.reduce((a, b) => a + b, 0) / Math.max(1, vels.length);
  return {
    perBar: round(r.hits.length / bars), byVoice,
    backbeat: round(share(of(1), (x) => [4, 12].includes(x.step % steps))),
    kickOnBeats: round(share(of(0), (x) => x.step % 4 === 0)),
    offSixteenths: round(share(r.hits, (x) => x.step % 2 === 1)),
    timeOnEighths: round(share(time, (x) => x.step % 2 === 0)),
    push: round(r.hits.reduce((a, x) => a + Math.abs(x.off), 0) / Math.max(1, r.hits.length)),
    dynamics: round(Math.sqrt(vels.reduce((a, v) => a + (v - mean) ** 2, 0) / Math.max(1, vels.length))),
  };
}

export function describeDrums(a: DrumAnalysis): string[] {
  const pct = (x: number) => `${Math.round(x * 100)}%`;
  const top = Object.entries(a.byVoice).sort((x, y) => y[1] - x[1]).slice(0, 4).map(([k, v]) => `${k} ${v}`).join(", ");
  return [
    `${a.perBar} hits a bar: ${top}`,
    `snare on 2 and 4: ${pct(a.backbeat)}`,
    `kick on the beats: ${pct(a.kickOnBeats)}`,
    `off-sixteenths: ${pct(a.offSixteenths)}`,
    `hats and ride on eighths: ${pct(a.timeOnEighths)}`,
    `off the grid by ${a.push} of a sixteenth; loudness spread ${a.dynamics}`,
  ];
}
