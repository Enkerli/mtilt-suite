/**
 * The pocket: where a groove's hits sit around the grid, set by the musicker.
 * Alex, 2026-12-22: "the grooves are fully on the time grid so there's exactly
 * no meaning for 'pocket' terms like 'laid back'. Everything is stiff, square…
 * on the grid."
 *
 * The drum model's own timing is real but small (it learned the average, so
 * its offsets shrink toward the grid: about 6 ms on average at 120 BPM). Three
 * settings put timing back on purpose, on top of what the model played:
 *
 *   lay    -1 pushing … 1 laid back: the backbeat (snare and toms) ahead of or
 *          behind the kick and hats, up to 0.3 of a sixteenth (about 37 ms at
 *          120 BPM), as a laid-back feel lands late without slowing the tempo;
 *   swing  0 … 1: the off-sixteenths late, up to half a sixteenth (3 to 1, the
 *          wide end of what jazz uses; 2 to 1, the triplet feel, sits at 2/3);
 *   loose  0 … 1: each hit off by chance, up to a spread of 0.12 of a sixteenth.
 *
 * Each hit keeps the model's offset (`off`) and gains `at`, where it is played,
 * in sixteenths from its step: what the measures, axes and word readings use.
 */
import type { DrumHit, DrumResult } from "./drummodel.js";

export interface Pocket { lay?: number; swing?: number; loose?: number }

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Number.isFinite(x) ? x : 0));

/** Where a hit is played, in sixteenths from its step: its pocket position, else the model's offset at this feel. */
export function playedOff(x: DrumHit, feel = 1): number {
  return x.at ?? feel * x.off;
}

function rng(seed: number): () => number {
  let a = (seed * 2654435761) >>> 0 || 1;
  return () => { a ^= a << 13; a >>>= 0; a ^= a >>> 17; a ^= a << 5; a >>>= 0; return a / 4294967296; };
}

/** A groove with its pocket applied: each hit's `at`, and the notes moved to match. Nothing changes when all three are 0. */
export function applyPocket(r: DrumResult, p: Pocket, feel = r.settings.feel): DrumResult {
  const lay = clamp(p.lay ?? 0, -1, 1), swing = clamp(p.swing ?? 0, 0, 1), loose = clamp(p.loose ?? 0, 0, 1);
  if (!lay && !swing && !loose) return r;
  const rand = rng(r.settings.seed + 7);
  const gauss = () => { const u = Math.max(1e-9, rand()), v = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const backbeat = new Set([1, 4, 5, 6]); // snare and toms (the drum model's voice order)
  const hits = r.hits.map((x) => {
    let at = feel * x.off;
    if (backbeat.has(x.voice)) at += 0.3 * lay;
    if (x.step % 2 === 1) at += 0.5 * swing;
    if (loose) at += 0.12 * loose * clamp(gauss(), -2.5, 2.5);
    at = Math.max(-x.step, at);
    return { ...x, at: Math.round(at * 1000) / 1000 };
  });
  const q = 0.25; // quarters per sixteenth
  const tpb = r.ticksPerBeat;
  // Notes and loop notes are one per hit, in the same order (drummodel.ts, groove.ts).
  const sameOrder = r.notes.length === hits.length && r.loop.notes.length === hits.length;
  if (!sameOrder) return { ...r, hits };
  const notes = r.notes.map((n, i) => ({ ...n, start: Math.round((hits[i]!.step + hits[i]!.at) * q * tpb) }));
  const loop = { ...r.loop, notes: r.loop.notes.map((n, i) => ({ ...n, start: (hits[i]!.step + hits[i]!.at) * q })) };
  return { ...r, hits, notes, loop };
}
