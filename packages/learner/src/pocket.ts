/**
 * The pocket: where a groove's hits sit around the grid, set by the musicker.
 *
 * Alex, 2026-12-22: "the grooves are fully on the time grid so there's exactly
 * no meaning for 'pocket' terms like 'laid back'." Then: "we should make sure
 * that GloriArp can produce varied results which do become 'laidback' (perhaps
 * in some parts more than others) and that 'swing' can apply in different ways
 * which fit findings from the extensive literature on the phenomenon, from
 * Keil's Participatory Discrepancies to Youtubers pointing out that it's more
 * than about the differences in timing between two eighth notes."
 *
 * The drum model's own timing is real but small (about 6 ms on average at
 * 120 BPM). The pocket puts timing back on purpose, on top of what the model
 * played, in four layers, each paraphrased from what the sources found:
 *
 * 1. Lay: who leans, and how far. Keil (1987) puts the life of a groove in
 *    "participatory discrepancies": small offsets between the drummer's parts,
 *    the bass and the soloists. Butterfield (2006) measures them under about
 *    50 ms; a backbeat behind the beat reads as relaxed, ahead of it as drive.
 *    Prögler's measurements have the ride usually ahead of the bass, by roughly
 *    30 to 70 ms. So `lean` picks which parts move: the backbeat alone, the ride
 *    and hats ahead with the backbeat behind, or the whole kit against the line.
 *
 * 2. Drift: the lean doesn't hold still. Keil: "the matrix is not stable";
 *    Prögler's players moved in and out of phase with the bass, and one took
 *    about a bar to settle. Each group of the kit (kick; snare and toms; hats
 *    and cymbals) follows its own slow random walk, bar by bar. `shape` lets the
 *    lean grow or ease over each phrase (our own design, not a finding).
 *
 * 3. Swing: more than one ratio. The long-short ratio (2:1 the triplet shuffle;
 *    Hein's primer adds quintuplet 3:2 and septuplet 4:3 swing) at the eighth
 *    (jazz, older styles) or the sixteenth (funk, hip-hop) level. Friberg and
 *    Sundström (2002) found drummers' ratios above 2:1 at medium tempos and
 *    soloists' below, the soloists late on downbeats and together with the
 *    drummer on off-beats; Nelias and others (2022) found that delaying only
 *    the downbeats made solos swing more, where random timing didn't. So
 *    `kind` "layered" has the ride and hats swing hardest while the kick, snare
 *    and toms land late on downbeats and meet the ride on its off-beats (their
 *    finding between players, moved inside one kit: our adaptation). Lighter
 *    swing at faster tempos (Friberg and Sundström; Hein; Soundbrenner) is
 *    `tempo`: the ratio narrows as the tempo rises, on our own curve.
 *
 * 4. Accent: swing is also loudness and articulation (Hein; jazzadvice on
 *    accenting upbeats; Soundbrenner: the hi-hat closing on 2 and 4 as a light
 *    lift). `accent` makes the swung off-beats louder, the downbeats between
 *    them a little softer, and the backbeat on 2 and 4 firmer.
 *
 * Each hit keeps the model's offset (`off`) and gains `at`, where it's played,
 * in sixteenths from its step: what the measures, axes and word readings use.
 */
import type { DrumHit, DrumResult } from "./drummodel.js";

/** Which parts of the kit lean when the pocket is laid back (or pushing, the other way). */
export type Lean = "backbeat" | "ride" | "kit";
/** How the lean moves over each phrase. */
export type LeanShape = "even" | "builds" | "eases";
/** How swing spreads across the kit. */
export type SwingKind = "even" | "layered";

export interface Pocket {
  /** -1 pushing … 1 laid back: how far the leaning parts sit off the others, up to 0.3 of a sixteenth (about 37 ms at 120 BPM). */
  lay?: number;
  /** 0 straight … 1: the long-short ratio, from 1:1 to 3:1 (2:1, the triplet shuffle, at 0.5). */
  swing?: number;
  /** 0 … 1: each hit off by chance, up to a spread of 0.12 of a sixteenth. */
  loose?: number;
  /** Who leans. Default "backbeat". */
  lean?: Lean;
  /** 0 … 1: how far each part of the kit wanders in and out of its lean, bar by bar. */
  drift?: number;
  /** How the lean moves over each phrase. Default "even". */
  shape?: LeanShape;
  /** Bars in a phrase, for `shape`. Default the groove's fill length, else 4. */
  phrase?: number;
  /** How swing spreads across the kit. Default "even". */
  kind?: SwingKind;
  /** The swung level: eighths (8) or sixteenths (16). Default 16. */
  level?: 8 | 16;
  /** Whether the ratio narrows as the tempo rises (and widens below 120 BPM). Needs `bpm`. */
  tempo?: boolean;
  /** The tempo, for `tempo`. */
  bpm?: number;
  /** 0 … 1: swung off-beats louder, the downbeats between them softer, the backbeat firmer. */
  accent?: number;
}

export const LEANS: ReadonlyArray<{ id: Lean; label: string; about: string }> = [
  { id: "backbeat", label: "The backbeat", about: "The snare and toms behind (or ahead of) the kick and cymbals: a relaxed backbeat, or one that drives." },
  { id: "ride", label: "Ride ahead, backbeat behind", about: "The ride and hats ahead and the snare behind, pulling apart: Prögler measured the ride usually ahead of the bass." },
  { id: "kit", label: "The whole kit", about: "Every part behind (or ahead of) the grid, so against GloriArp's line and anything else on the grid." },
];
export const SHAPES: ReadonlyArray<{ id: LeanShape; label: string }> = [
  { id: "even", label: "All through" }, { id: "builds", label: "Grows over each phrase" }, { id: "eases", label: "Eases over each phrase" },
];
export const SWING_KINDS: ReadonlyArray<{ id: SwingKind; label: string; about: string }> = [
  { id: "even", label: "The whole kit", about: "Every part swings the same ratio, as a sequencer's swing does." },
  { id: "layered", label: "Ride swings hardest", about: "The ride and hats swing hardest; the kick, snare and toms land late on downbeats and meet the ride on its off-beats (after Friberg and Sundström)." },
];

/** The drum model's voices, grouped: kick, snare, closed hat, open hat, low/mid/high tom, crash, ride. */
const KICK = 0, SNARE = 1;
const CYMBALS = new Set([2, 3, 7, 8]);     // hats, crash, ride: what carries the swing in "layered"
const group = (v: number): 0 | 1 | 2 => (v === KICK ? 0 : CYMBALS.has(v) ? 2 : 1);   // kick; snare and toms; cymbals

/** How far each part leans per preset, as a share of `lay`. */
const LEAN_WEIGHTS: Record<Lean, readonly number[]> = {
  //          kick snare chh  ohh  lt   mt   ht   crash ride
  backbeat: [0,   1,    0,   0,   1,   1,   1,   0,    0],
  ride:     [0,   1,   -0.5, -0.5, 0.5, 0.5, 0.5, -0.5, -0.5],
  kit:      [1,   1,    1,   1,   1,   1,   1,   1,    1],
};

const LAY_MAX = 0.3;      // sixteenths
const DRIFT_MAX = 0.08;   // sixteenths each part can wander on its own, at drift 1
const LOOSE_MAX = 0.12;   // sixteenths of spread

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Number.isFinite(x) ? x : 0));

/** Where a hit is played, in sixteenths from its step: its pocket position, else the model's offset at this feel. */
export function playedOff(x: DrumHit, feel = 1): number {
  return x.at ?? feel * x.off;
}

/** A seeded random source (mulberry32): the same seed, the same pocket. */
function rng(seed: number): () => number {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The long-short ratio a swing setting gives: 1 + 2 × swing, narrowed or widened by the tempo when asked. */
export function swingRatio(p: Pocket): number {
  const s = clamp(p.swing ?? 0, 0, 1);
  if (!s) return 1;
  let r = 1 + 2 * s;
  if (p.tempo && p.bpm && p.bpm > 0) r = 1 + (r - 1) * tempoFactor(p.bpm);
  return r;
}

/** Our curve for lighter swing at faster tempos: 1 at 120 BPM, about half at 190, nearly straight past 240, a little wider below 120. */
export function tempoFactor(bpm: number): number {
  return clamp((260 - bpm) / 140, 0.15, 1.3);
}

/** A ratio in words: the named swings near it (Hein's primer), or the number. */
export function ratioWords(r: number): string {
  const named: ReadonlyArray<[number, string]> = [[1, "straight"], [4 / 3, "septuplet swing, 4 to 3"], [1.5, "quintuplet swing, 3 to 2"], [2, "triplet swing, 2 to 1"], [3, "dotted, 3 to 1"]];
  for (const [x, w] of named) if (Math.abs(r - x) < 0.06) return w;
  return `${(Math.round(r * 10) / 10).toFixed(1)} to 1`;
}

/**
 * Where a step lands once swung: each pair of the swung level (a quarter for eighths,
 * an eighth for sixteenths) is warped so its first half lasts r/(1+r) of the pair.
 * Steps between (the sixteenths inside a swung eighth) are spread in proportion.
 * `late` adds a delay to the pair's downbeat only, easing to none at its off-beat:
 * the late downbeat, with the off-beat still met. Returns the delay in sixteenths.
 */
function swingDelay(step: number, span: number, r: number, late = 0): number {
  const u = (((step % span) + span) % span) / span;          // place in the pair, 0 … 1
  const a = r / (1 + r);                                      // where the off-beat falls
  const warped = u < 0.5 ? (u / 0.5) * a : a + ((u - 0.5) / 0.5) * (1 - a);
  const lateHere = u < 0.5 ? late * (1 - u / 0.5) : 0;        // the downbeat late, the off-beat on time
  return (warped - u) * span + lateHere * span;
}

/** How late the downbeats land in "layered", as a share of the pair, so their own ratio sits halfway to straight. */
function layeredLate(r: number): number {
  if (r <= 1) return 0;
  const a = r / (1 + r), rs = 1 + (r - 1) / 2;
  return Math.max(0, (a - rs * (1 - a)) / (1 + rs));
}

/**
 * Each part's wander, bar by bar, for each of the three groups: a slow seeded walk,
 * -1 … 1, that keeps most of where it was and drifts back toward the middle, so it
 * moves in and out of phase rather than sticking at one end.
 */
function drifts(bars: number, seed: number): number[][] {
  const rand = rng(seed + 101);
  return [0, 1, 2].map(() => {
    let w = rand() * 2 - 1;
    const out: number[] = [];
    for (let b = 0; b < bars; b++) { if (b) w = clamp(0.7 * w + 0.6 * (rand() * 2 - 1), -1, 1); out.push(w); }
    return out;
  });
}

/** How far the lean reaches in a bar of the phrase: all through, growing toward the phrase's end, or easing toward it. */
function shapeAt(shape: LeanShape, bar: number, phrase: number): number {
  if (shape === "even" || phrase < 2) return 1;
  const p = (bar % phrase) / (phrase - 1);
  return shape === "builds" ? 0.3 + 0.7 * p : 1 - 0.7 * p;
}

/** Whether a pocket changes anything. */
export function pocketIsFlat(p: Pocket): boolean {
  return !(p.lay ?? 0) && !(p.swing ?? 0) && !(p.loose ?? 0) && !(p.drift ?? 0) && !(p.accent ?? 0);
}

/** A groove with its pocket applied: each hit's `at` (and velocity, with accents), and the notes moved to match. Nothing changes with nothing set. */
export function applyPocket(r: DrumResult, p: Pocket, feel = r.settings.feel): DrumResult {
  if (pocketIsFlat(p)) return r;
  const lay = clamp(p.lay ?? 0, -1, 1), loose = clamp(p.loose ?? 0, 0, 1);
  const drift = clamp(p.drift ?? 0, 0, 1), accent = clamp(p.accent ?? 0, 0, 1);
  const weights = LEAN_WEIGHTS[p.lean ?? "backbeat"] ?? LEAN_WEIGHTS.backbeat;
  const shape = p.shape ?? "even";
  const phrase = Math.max(1, Math.round(p.phrase ?? (r.settings.fillEvery || 4)));
  const ratio = swingRatio(p);
  const span = p.level === 8 ? 4 : 2;
  const layered = p.kind === "layered";
  const late = layered ? layeredLate(ratio) : 0;
  const stepsPerBar = 16;
  const walk = drift ? drifts(Math.max(1, r.bars), r.settings.seed) : null;
  const rand = rng(r.settings.seed + 7);
  const gauss = () => { const u = Math.max(1e-9, rand()), v = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

  const hits = r.hits.map((x) => {
    const bar = Math.floor(x.step / stepsPerBar);
    const g = group(x.voice);
    const w = walk ? walk[g]![bar % walk[g]!.length]! : 0;
    let at = feel * x.off;
    // 1–2. The lean, shaped over the phrase and wandering bar by bar; and each part's own wander, lean or not.
    at += LAY_MAX * lay * (weights[x.voice] ?? 0) * shapeAt(shape, bar, phrase) * (1 + 0.6 * drift * w);
    at += DRIFT_MAX * drift * w;
    // 3. Swing: the cymbals at the full ratio; in "layered", the rest at the full ratio's off-beats with late downbeats.
    if (ratio > 1) at += swingDelay(x.step, span, ratio, layered && !CYMBALS.has(x.voice) ? late : 0);
    if (loose) at += LOOSE_MAX * loose * clamp(gauss(), -2.5, 2.5);
    at = Math.max(-x.step, at);
    // 4. Accents: the swung off-beats louder, the downbeats between them softer, the backbeat on 2 and 4 firmer.
    let vel = x.vel;
    if (accent) {
      const inPair = ((x.step % span) + span) % span;
      const inBar = x.step % stepsPerBar;
      if (x.voice === SNARE && (inBar === 4 || inBar === 12)) vel *= 1 + 0.2 * accent;
      else if (inPair === span / 2) vel *= 1 + 0.25 * accent;
      else if (inPair === 0 && inBar % 4 !== 0) vel *= 1 - 0.2 * accent;
      vel = clamp(vel, 0.05, 1);
    }
    return { ...x, at: Math.round(at * 1000) / 1000, ...(vel !== x.vel ? { vel: Math.round(vel * 1000) / 1000 } : {}) };
  });

  const q = 0.25; // quarters per sixteenth
  const tpb = r.ticksPerBeat;
  // Notes and loop notes are one per hit, in the same order (drummodel.ts, groove.ts).
  const sameOrder = r.notes.length === hits.length && r.loop.notes.length === hits.length;
  if (!sameOrder) return { ...r, hits };
  const velOf = (i: number, old: number) => (hits[i]!.vel === r.hits[i]!.vel ? old : Math.max(1, Math.min(127, Math.round(old * hits[i]!.vel / Math.max(1e-6, r.hits[i]!.vel)))));
  const notes = r.notes.map((n, i) => ({ ...n, start: Math.round((hits[i]!.step + hits[i]!.at) * q * tpb), vel: velOf(i, n.vel) }));
  const loop = { ...r.loop, notes: r.loop.notes.map((n, i) => ({ ...n, start: (hits[i]!.step + hits[i]!.at) * q, vel: velOf(i, n.vel) })) };
  return { ...r, hits, notes, loop };
}
