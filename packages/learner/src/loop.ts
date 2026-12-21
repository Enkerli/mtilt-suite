/**
 * The mutating loop: a tested sequencer technique, played through GloriArp.
 *
 * The idea comes from the Turing Machine (Music Thing Modular) and Mutable
 * Instruments' Marbles ("déjà vu"): a short loop of steps that repeats, and
 * one knob that says how likely each step is to change on each pass. At one
 * end the loop is locked and repeats exactly; at the other it is new every
 * pass; in between it drifts, which is where these modules are loved.
 *
 * Here each part comes from a suite piece rather than from scratch:
 *
 *   where notes fall   a Serpe rhythm (UPI: "E(5,8)", "10110110", "tresillo"),
 *                      spread over one bar, its accents kept
 *   what plays         a chord tone, kept as GloriArp keeps tones: a chord
 *                      FUNCTION (1, 3, 5, 7) and an octave, so the same step
 *                      plays the 3rd of Dm7 and then the 3rd of G7
 *   over what          the chords GloriArp plays over (typed, from ProgGenie
 *                      through the chord channel, or followed)
 *
 * A step's value is its place on a ladder of chord functions, four to the
 * octave: 0 is the root, 1 the 3rd, 2 the 5th, 3 the 7th, 4 the root an
 * octave up, and so on. A triad's 7th falls back to what fits its quality,
 * as everywhere in GloriArp (harmony.ts, intervalFor).
 *
 * Every draw is seeded (the suite's mulberry32, @enkerli/upi's rng), so a
 * seed, a rhythm and a Change setting always give the same loop. Each pass
 * draws from its own stream, so turning Change does not reshuffle the passes
 * that would have stayed the same.
 *
 * No step repeats the note before it: a new value never lands on its
 * neighbours' values, and a realized pitch that would repeat the previous
 * one moves to the next chord tone. Alex heard far too many repeated notes in
 * the earlier line model; an arpeggiator that restrikes one note reads as
 * stuck.
 *
 * The loop is rendered for `rounds` passes into one clip, which the plugin
 * loops; so the clip repeats after that many passes, like GloriArp's other
 * sources. Holding a pass (holdCells) starts the loop from that pass's steps.
 */

import { parsePolyUPI, rng } from "@enkerli/upi";
import { mod12, targetPc, type ChordFn } from "./harmony.js";
import { MODEL_TPB, barTicks } from "./cells.js";
import { spansFromBars } from "./ingest.js";
import { nearestWithPc } from "./realize.js";
import type { LoopClip } from "./live.js";
import type { ShapedNote } from "./replay.js";
import type { ChordSpan, Meter, Mode } from "./types.js";
import type { Choice, ChoiceContext } from "./choice.js";

/** The ladder's functions, bottom to top within one octave. */
const LADDER: readonly ChordFn[] = ["1", "3", "5", "7"];
/** The rhythm a loop plays when none is typed: the cinquillo, five in eight. */
export const DEFAULT_LOOP_RHYTHM = "E(5,8)";

/** Where each mode's loop sits: the lowest root, and how many ladder places it spans. */
const REGISTER: Record<Exclude<Mode, "drums">, { low: number; places: number }> = {
  bass: { low: 36, places: 9 },     // C2, a little over two octaves
  comping: { low: 52, places: 9 },  // around E3, an arpeggio in the middle
  melody: { low: 60, places: 10 },  // C4 up
};

export interface LoopOptions {
  /** Chords to play over, bar notation ("Dm7 | G7 | Cmaj7 | A7"). */
  progression: string;
  /** A UPI rhythm, spread over one bar. Blank: DEFAULT_LOOP_RHYTHM. A pattern with lanes plays its first. */
  rhythm?: string;
  /** Bars in one pass of the loop (1–16). Default 2. */
  bars?: number;
  /** Passes rendered into the clip before it repeats (1–16). Default 4. */
  rounds?: number;
  /** 0: the loop repeats exactly; 1: every step is new every pass. Default 0.25. */
  change?: number;
  seed?: number;
  /** Bass, comping or melody: where it sits. */
  mode?: Mode;
  /** The first pass's steps (from holdCells), in place of a fresh draw. */
  cells?: number[];
  /** How long notes sound, as GloriArp's gates name it. */
  gate?: string;
  channel?: number;
  meter?: Meter;
}

export interface LoopResult {
  loop: LoopClip;
  /** In model ticks (MODEL_TPB per beat), for saving as .mid. */
  notes: ShapedNote[];
  bars: number;
  meter: Meter;
  ticksPerBeat: number;
  /** Each pass's steps (ladder places), first pass first. */
  passes: number[][];
  /** The rhythm as played, after a blank or unreadable one fell back to the default. */
  rhythm: string;
  /** Steps per bar the rhythm spreads over, and where its onsets are. */
  grid: number;
  onsets: number[];
  accents: number[];
  notices: string[];
}

const clamp = (x: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, x));
const clamp01 = (x: number | undefined, d: number): number => (Number.isFinite(x) ? clamp(x as number, 0, 1) : d);

/** The rhythm's one bar: steps, onsets and accents; the default when it can't be read. */
export function loopRhythm(text: string | undefined): { rhythm: string; grid: number; onsets: number[]; accents: number[]; fellBack: boolean } {
  const want = text?.trim() || DEFAULT_LOOP_RHYTHM;
  const read = (r: string) => {
    const p = parsePolyUPI(r, { n: 16 });
    const lane = p.ok ? p.lanes[0] : null;
    const steps: number[] = lane?.steps ?? [];
    if (!steps.length || !steps.some(Boolean)) return null;
    const accentsAt: number[] = (lane as { accents?: number[] } | null)?.accents ?? [];
    const onsets = steps.flatMap((s, i) => (s ? [i] : []));
    return { grid: steps.length, onsets, accents: onsets.map((i) => (accentsAt[i] ? 1 : 0)) };
  };
  const got = read(want);
  if (got) return { rhythm: want, ...got, fellBack: false };
  return { rhythm: DEFAULT_LOOP_RHYTHM, ...read(DEFAULT_LOOP_RHYTHM)!, fellBack: true };
}

/**
 * A fresh first pass: a walk on the ladder that starts near the middle and
 * moves by chord tones, mostly by one or two places, never staying put.
 */
function firstPass(n: number, places: number, r: () => number): number[] {
  const out: number[] = [];
  let at = Math.floor(places / 2) - 1 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    if (i > 0) {
      const size = r() < 0.6 ? 1 : r() < 0.75 ? 2 : 3;
      let dir = r() < 0.5 ? -1 : 1;
      // Lean back toward the middle near the edges, so it doesn't stick there.
      if (at + dir * size < 0 || at + dir * size > places - 1) dir = -dir;
      at = clamp(at + dir * size, 0, places - 1);
      if (at === out[i - 1]) at = clamp(at + (at > 0 ? -1 : 1), 0, places - 1);
    }
    out.push(at);
  }
  return out;
}

/**
 * A new value for one step: near its neighbours, never equal to either of
 * them (the loop wraps, so the first step's neighbour is the last). When
 * nothing near fits, any other place.
 */
function redraw(prev: number, next: number, current: number, places: number, r: () => number): number {
  const near: number[] = [];
  for (const base of [prev, next]) for (const d of [-3, -2, -1, 1, 2, 3]) {
    const v = base + d;
    if (v >= 0 && v < places && v !== prev && v !== next && v !== current) near.push(v);
  }
  if (near.length) return near[Math.floor(r() * near.length)]!;
  const any = Array.from({ length: places }, (_, i) => i).filter((v) => v !== prev && v !== next);
  return any.length ? any[Math.floor(r() * any.length)]! : current;
}

/** One pass after `from`: each step changes with probability `change`, drawn from pass `k`'s own stream. */
export function mutate(from: number[], change: number, places: number, seed: number, k: number): number[] {
  const r = rng(seed, k + 1);
  const out = from.slice();
  const n = out.length;
  for (let i = 0; i < n; i++) {
    // Draw both numbers for every step, changed or not, so a step's fate
    // doesn't depend on what the steps before it did.
    const roll = r();
    const pick = rng(seed ^ 0x5bd1e995, (k + 1) * 4096 + i);
    if (n > 1 && roll < change) out[i] = redraw(out[(i - 1 + n) % n]!, out[(i + 1) % n]!, out[i]!, places, pick);
  }
  return out;
}

/** The pitch a ladder place plays over a chord: that function, in that octave above the chord's root near `low`. */
export function placePitch(place: number, chord: ChordSpan["chord"], low: number): number {
  const fn = LADDER[place % LADDER.length]!;
  const octave = Math.floor(place / LADDER.length);
  const root = nearestWithPc(chord.rootPc, low + 3);
  const pc = targetPc({ role: "chord", fn }, chord, true);
  return root + 12 * octave + mod12(pc - chord.rootPc);
}

const GATE_SHARE: Record<string, number> = { staccato: 0.35, tenuto: 0.9, legato: 1, mixed: 0.7, "as-played": 0.7 };

/** The mutating loop over a progression, rendered for `rounds` passes. */
export function mutatingLoop(opts: LoopOptions): LoopResult {
  const mode = opts.mode ?? "bass";
  if (mode === "drums") throw new Error("a mutating loop plays chord tones: choose comping, bass or melody");
  const meter = opts.meter ?? { numerator: 4, denominator: 4 };
  const tpb = MODEL_TPB;
  const barLen = barTicks(tpb, meter);
  const bars = clamp(Math.round(opts.bars ?? 2), 1, 16);
  const rounds = clamp(Math.round(opts.rounds ?? 4), 1, 16);
  const change = clamp01(opts.change, 0.25);
  const seed = Math.round(opts.seed ?? 1);
  const notices: string[] = [];

  const rh = loopRhythm(opts.rhythm);
  if (rh.fellBack) notices.push(`The rhythm “${opts.rhythm}” isn't one GloriArp can read, so the loop plays ${DEFAULT_LOOP_RHYTHM}.`);
  const stepTicks = barLen / rh.grid;

  const spans = spansFromBars(opts.progression, tpb, meter, bars * rounds);
  if (!spans.length) throw new Error("no chords to play over: type some, or follow the chord channel");
  const chordAt = (t: number) => spans.find((s) => t >= s.start && t < s.end)?.chord ?? spans[spans.length - 1]!.chord;

  const { low, places } = REGISTER[mode];
  const n = rh.onsets.length * bars;
  const held = opts.cells && opts.cells.length === n && opts.cells.every((v) => Number.isInteger(v) && v >= 0 && v < places);
  if (opts.cells?.length && !held) notices.push("The held loop doesn't fit this rhythm or length, so a fresh one plays.");
  const passes: number[][] = [held ? opts.cells!.slice() : firstPass(n, places, rng(seed, 0))];
  for (let k = 1; k < rounds; k++) passes.push(mutate(passes[k - 1]!, change, places, seed, k));

  // Each onset's span until the next, in steps, for the gate.
  const gaps = rh.onsets.map((s, i) => (rh.onsets[(i + 1) % rh.onsets.length]! - s + rh.grid) % rh.grid || rh.grid);
  const share = GATE_SHARE[opts.gate ?? ""] ?? GATE_SHARE["as-played"]!;

  const notes: ShapedNote[] = [];
  // A pitch that would repeat the one before moves to the next chord tone,
  // toward the middle. Within a pass the step before step 0 is the pass's own
  // last step, as it is when the pass repeats or is held, so a held pass
  // sounds as it did; only where a new pass meets the old one is the note
  // that actually sounded before checked too.
  const avoid = (place: number, chord: ChordSpan["chord"], prev: number): number => {
    let pitch = placePitch(place, chord, low);
    if (pitch !== prev) return pitch;
    const step = place < places / 2 ? 1 : -1;
    pitch = placePitch(clamp(place + step, 0, places - 1), chord, low);
    return pitch !== prev ? pitch : placePitch(clamp(place - step, 0, places - 1), chord, low);
  };
  let sounded = -1;
  passes.forEach((pass, k) => {
    const at = pass.map((_, j) => {
      const bar = k * bars + Math.floor(j / rh.onsets.length);
      const o = j % rh.onsets.length;
      const start = Math.round(bar * barLen + rh.onsets[o]! * stepTicks);
      return { o, start, chord: chordAt(start) };
    });
    // Realize the pass as a ring: each step against the step before it, the
    // first against the last, until nothing repeats (a few rounds at most).
    const walk = (before: number): number[] => {
      const out: number[] = [];
      pass.forEach((place, j) => out.push(avoid(place, at[j]!.chord, j === 0 ? before : out[j - 1]!)));
      return out;
    };
    let pitches = walk(placePitch(pass[pass.length - 1]!, at[pass.length - 1]!.chord, low));
    for (let round = 0; round < 3 && pitches.length > 1 && pitches[0] === pitches[pitches.length - 1]; round++) pitches = walk(pitches[pitches.length - 1]!);
    // Where a changed pass meets the one before, the note that sounded counts.
    if (pitches[0] === sounded) pitches = walk(sounded);
    pitches.forEach((pitch, j) => {
      const { o, start } = at[j]!;
      const downbeat = rh.onsets[o] === 0;
      const vel = clamp(Math.round(76 + (rh.accents[o] ? 22 : 0) + (downbeat ? 10 : 0)), 1, 127);
      const dur = Math.max(tpb / 16, Math.round(gaps[o]! * stepTicks * share));
      notes.push({ pitch, start, dur, vel } as ShapedNote);
    });
    sounded = pitches[pitches.length - 1]!;
  });

  const q = 4 / (meter.denominator * tpb);
  const barQ = (meter.numerator * 4) / meter.denominator;
  const ch = opts.channel ?? 1;
  const loop: LoopClip = {
    lengthQ: bars * rounds * barQ,
    notes: notes.map((x) => ({ start: x.start * q, len: Math.max(1 / 64, x.dur * q), pitch: x.pitch, vel: x.vel, ch })),
  };
  return {
    loop, notes, bars: bars * rounds, meter, ticksPerBeat: tpb, passes, rhythm: rh.rhythm,
    grid: rh.grid, onsets: rh.onsets, accents: rh.accents, notices,
  };
}

/** The steps of the pass playing at `beat` (in quarters from the clip's start), to hold. */
export function holdCells(result: LoopResult, beat: number, barsPerPass: number): { pass: number; cells: number[] } {
  const barQ = (result.meter.numerator * 4) / result.meter.denominator;
  const passQ = barsPerPass * barQ;
  const pass = clamp(Math.floor((((beat % result.loop.lengthQ) + result.loop.lengthQ) % result.loop.lengthQ) / passQ), 0, result.passes.length - 1);
  return { pass, cells: result.passes[pass]!.slice() };
}

/**
 * Holding a pass, as a choice record (choice.ts): the steps kept, with the
 * Change setting and how far the pass had drifted from the first, so a
 * learner can tell which amount of change you keep, and for what.
 */
export function fromLoopHold(
  result: LoopResult, pass: number, change: number,
  opts: { context?: ChoiceContext; at?: string } = {},
): Choice {
  const first = result.passes[0]!;
  const kept = result.passes[pass] ?? first;
  const drift = kept.filter((v, i) => v !== first[i]).length / Math.max(1, kept.length);
  const id = `loop pass ${pass + 1}: ${kept.join(" ")}`;
  return {
    at: opts.at ?? new Date().toISOString(), app: "gloriarp", dimension: "line",
    context: { ...(opts.context ?? {}), tags: [...(opts.context?.tags ?? []), "mutating-loop", result.rhythm] },
    offered: result.passes.map((p, k) => ({
      id: k === pass ? id : `loop pass ${k + 1}: ${p.join(" ")}`,
      traits: { pass: k, change, drift: p.filter((v, i) => v !== first[i]).length / Math.max(1, p.length) },
    })),
    kept: id, signal: "hold",
    strength: 0.6 * (1 + drift),
  };
}
