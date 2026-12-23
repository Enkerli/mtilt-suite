/**
 * The band layer: three parts that listen to each other (docs/BAND.md).
 *
 * Ported from Motifs Band 0.3's trio (CC0), which was built on this suite at
 * 748e65a. A drummer, a bassist and a keyboard player plan each bar together
 * before it sounds, then play it:
 *
 *   1. PLAN   Each part draws its onsets for the bar from its own source:
 *             a personal rhythm profile (bandprofile.ts), the drum groove
 *             model's beats, or the built-in CC0 vocabulary below.
 *   2. LISTEN One part leads (drums, bass or keys). With Follow at f, each
 *             of these rules fires with a chance tied to f:
 *               - leader drums: bass joins the kick; keys step off its attacks
 *               - leader bass:  the kick picks up bass accents
 *               - leader keys:  bass and kick underline keyboard attacks
 *             A muted part still counts: muting is for the ears, not the plan.
 *   3. PUBLISH The result is a BarPlan: the bar's chords, the next chord,
 *             phrase position, seed, energy, leader and every part's accents.
 *             It is the contract other suite pieces read (a `bar-plan`
 *             SuiteMessage, @enkerli/protocol), published ahead of the bar.
 *   4. PLAY   Pitches come last: bass roots on chord changes and anticipates
 *             (or, swung, approaches) the next root; keys voice-lead from
 *             their last voicing. Timing settles into the drums' pocket.
 *
 * 4/4 only. Straight feels use sixteenths (16 steps a bar), Swing uses
 * triplet eighths (12). Everything is seeded: the same chords, settings and
 * seed give the same take.
 *
 * What it does not learn: how a real group shares space. The interactions
 * are explicit rules; a joint model would need synchronized ensemble
 * recordings (Motifs Band's README says the same).
 */

import { rng } from "@enkerli/upi";
import { parseLeadsheet, realizeLeadsheet } from "@enkerli/theory";
import type { StyleModel } from "@enkerli/accompaniment";
import type { DrumResult } from "./drummodel.js";
import type { LoopClip } from "./live.js";
import type { Note } from "./types.js";

// ── Vocabulary ───────────────────────────────────────────────────────────────

/** The four feels Motifs Band named (mostly drum styles); Swing is the one in triplets. */
export const BAND_STYLES = ["Funk", "Swing", "Rock", "New Orleans"] as const;
export type BandStyle = (typeof BAND_STYLES)[number];

/** The three parts. `keys` is Motifs Band's "comp". */
export const BAND_ROLES = ["kit", "bass", "keys"] as const;
export type BandRole = (typeof BAND_ROLES)[number];

/** Channels the band plays on (1–16), as Motifs Band's MIDI export does. */
export const BAND_CHANNELS: Readonly<Record<BandRole, number>> = { bass: 2, keys: 3, kit: 10 };

/** Ticks a quarter; a bar is always four quarters. */
export const BAND_TPQ = 480;
export const BAND_BAR = 4 * BAND_TPQ;

/** Steps a bar: triplet eighths for Swing, sixteenths otherwise. */
export const bandSteps = (style: BandStyle): 12 | 16 => (style === "Swing" ? 12 : 16);

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));
const pc = (n: number) => ((n % 12) + 12) % 12;

// ── The bar plan: the contract ───────────────────────────────────────────────

/** A chord in a bar, from the step where it starts. */
export interface PlanChord { symbol: string; step: number }

/**
 * What the band agreed on for one bar, before it sounds.
 *
 * Accent masks are bit i = step i (leftmost = LSB, the suite's rule), over
 * `steps` steps. Everything a player needs to fit in is here; no pitches,
 * because each piece places its own.
 */
export interface BarPlan {
  v: 1;
  /** Bar number from the start of the take (0-based). */
  bar: number;
  /** Where the bar sits in the phrase (the chart's length unless set). */
  phrase: { at: number; of: number };
  /** This bar's chords, each from its starting step. */
  chords: PlanChord[];
  /** The next bar's first chord: what the bass anticipates. */
  next: string;
  seed: number;
  style: BandStyle;
  steps: 12 | 16;
  /** 0–1: how busy and how loud. */
  energy: number;
  leader: BandRole;
  /** 0–1: how often the others follow the leader. */
  follow: number;
  /** A fill on this bar's last beat. */
  fill: boolean;
  accents: { kick: number; snare: number; bass: number; keys: number };
  /** Which source each part played from this bar: its own profile or the built-in one (drums: also the groove model). */
  sources: Record<BandRole, "mine" | "built-in" | "model">;
  /** How many kicks the bass played with, of how many kicks. */
  locked: { withBass: number; kicks: number };
}

/** A bit mask (leftmost = LSB) from a set of steps. */
export const maskOf = (steps: Iterable<number>): number => {
  let m = 0;
  for (const i of steps) m += 2 ** i;
  return m;
};
/** The steps a mask holds. */
export const stepsOf = (mask: number, n: number): number[] =>
  Array.from({ length: n }, (_, i) => i).filter((i) => Math.floor(mask / 2 ** i) % 2 === 1);

// ── Kit vocabulary: beats as patterns of cells ───────────────────────────────

/**
 * A drum vocabulary in Motifs Band's shape: for each beat of the bar, the
 * patterns seen there and how often. A pattern is that beat's cells joined
 * by "/", each cell its GM notes joined by "." ("36.42//42/" is kick and hat,
 * rest, hat, rest). `stats` holds, per "step-note", [count, sum of
 * velocities, sum of offsets in ticks].
 */
export interface KitVocabulary {
  bars: number;
  beats: Array<Record<string, number>>;
  stats: Record<string, [number, number, number]>;
}

/** GM notes a kit vocabulary may hold (Motifs Band's small kit). */
export const KIT_NOTES = [36, 38, 42, 43, 44, 46, 47, 49, 50, 51] as const;

/**
 * The built-in CC0 beats: written for this layer, not learned from anyone's
 * playing. Each beat lists [pattern, weight]. Personal profiles replace them;
 * the drum groove model (trained on the Groove MIDI Dataset) can too.
 */
const BUILT_IN_BEATS: Readonly<Record<BandStyle, Array<Array<[string, number]>>>> = {
  Funk: [
    [["36.42//42/", 6], ["36.42//42/36", 3], ["36.42/42/42/42", 2]],
    [["38.42//42/", 6], ["38.42//42/38", 3], ["38.42//42/36", 2]],
    [["42//36.42/", 4], ["36.42//42/", 5], ["42/36/42/", 2]],
    [["38.42//42/", 5], ["38.42//46/", 3], ["38.42//42/38", 3]],
  ],
  Rock: [
    [["36.42//42/", 8], ["36.42//36.42/", 3]],
    [["38.42//42/", 9], ["38.42//42/36", 2]],
    [["36.42//36.42/", 6], ["36.42//42/", 5]],
    [["38.42//42/", 8], ["38.42//46/", 3]],
  ],
  "New Orleans": [
    [["36.42//38/42", 5], ["36.42/38/42/", 3], ["36.42//42/38", 3]],
    [["38.42//42/36", 5], ["38.42/38/42/", 3], ["38.42//36.42/", 3]],
    [["42/38/36.42/", 4], ["36.42//38/42", 4], ["42//36.42/38", 3]],
    [["38.42//42/38", 5], ["38.46//42/36", 3], ["38.42/38/38/38", 3]],
  ],
  Swing: [
    [["36.51//", 6], ["51//", 4], ["36.51//38", 2]],
    [["44.51//51", 7], ["44.51/38/51", 3], ["44.51//38.51", 2]],
    [["36.51//", 5], ["51//", 5], ["51//38", 2]],
    [["44.51//51", 7], ["44.51//38.51", 3], ["38.44.51//51", 2]],
  ],
};

/** A loudness for a built-in hit, by note and whether it falls on the beat. */
function builtInVelocity(note: number, onBeat: boolean, beat: number): number {
  if (note === 36) return onBeat ? 98 : 84;
  if (note === 38) return onBeat && beat % 2 === 1 ? 104 : 48; // backbeat, or a ghost note
  if (note === 42 || note === 44) return onBeat ? 74 : 56;
  if (note === 51) return onBeat ? 82 : 62;
  return 78;
}

const builtInKits = new Map<BandStyle, KitVocabulary>();

/** The built-in vocabulary for a feel, as a KitVocabulary (so it plays exactly as a personal one does). */
export function builtInKit(style: BandStyle): KitVocabulary {
  const done = builtInKits.get(style);
  if (done) return done;
  const N = bandSteps(style), part = N / 4;
  const beats = BUILT_IN_BEATS[style];
  const bars = beats[0]!.reduce((n, [, w]) => n + w, 0);
  const kit: KitVocabulary = { bars, beats: [], stats: {} };
  beats.forEach((choices, beat) => {
    const row: Record<string, number> = {};
    // Every beat's weights are scaled to the same total, as counts from real bars would be.
    const total = choices.reduce((n, [, w]) => n + w, 0);
    let given = 0;
    choices.forEach(([key, w], k) => {
      const n = k === choices.length - 1 ? bars - given : Math.round((w * bars) / total);
      given += n;
      row[key] = (row[key] ?? 0) + n;
      key.split("/").forEach((cell, j) => {
        const i = beat * part + j;
        if (cell) for (const p of cell.split(".")) {
          const s = (kit.stats[`${i}-${p}`] ??= [0, 0, 0]);
          s[0] += n;
          s[1] += n * builtInVelocity(+p, j === 0, beat);
        }
      });
    });
    kit.beats.push(row);
  });
  builtInKits.set(style, kit);
  return kit;
}

/** One drum hit in a bar: step, GM note, loudness (1–127), offset in ticks. */
export interface KitHit { i: number; p: number; v: number; dev: number }

/**
 * A bar of drums from a vocabulary, a beat at a time. Energy leans toward
 * busier patterns; a beat from two bars back (`recall`) often returns, which
 * is what makes a groove sound like it remembers itself.
 */
export function drumBar(kit: KitVocabulary, N: number, r: () => number, energy: number, recall?: readonly string[] | null): KitHit[] {
  const hits: KitHit[] = [];
  for (let beat = 0; beat < 4; beat++) {
    const entries = Object.entries(kit.beats[beat] ?? {});
    if (!entries.length) continue;
    const w = entries.map(([k, n]) => n ** 0.92 * Math.exp((energy - 0.5) * 0.55 * (k.match(/\d+/g) ?? []).length));
    let x = r() * w.reduce((a, b) => a + b, 0);
    let key = entries.find((_, i) => (x -= w[i]!) <= 0)?.[0] ?? entries[0]![0];
    const back = recall?.[beat];
    if (back !== undefined && r() < 0.62) key = back;
    key.split("/").forEach((cell, k) => {
      const i = beat * (N / 4) + k;
      if (cell) for (const p of cell.split(".")) {
        const a = kit.stats[`${i}-${p}`] ?? [1, 80, 0];
        hits.push({ i, p: +p, v: a[1] / a[0], dev: a[2] / a[0] });
      }
    });
  }
  return hits;
}

/** Each beat's pattern key, so a later bar can recall it. */
export function beatKeys(hits: readonly KitHit[], N: number): string[] {
  const part = N / 4;
  return Array.from({ length: 4 }, (_, q) =>
    Array.from({ length: part }, (_, k) => hits.filter((d) => d.i === q * part + k).map((d) => d.p).sort((a, b) => a - b).join(".")).join("/"));
}

/**
 * Drums from the groove model (drummodel.ts's playDrums or groove.ts's
 * playDrumsHolding), cut into bars of KitHits. The model plays sixteenths; for
 * Swing they are moved to the nearest triplet step.
 */
export function kitFromDrums(result: Pick<DrumResult, "hits" | "bars">, gm: readonly number[], style: BandStyle): KitHit[][] {
  const N = bandSteps(style), step = BAND_BAR / N;
  const bars: KitHit[][] = Array.from({ length: Math.max(1, result.bars) }, () => []);
  for (const h of result.hits) {
    const b = Math.floor(h.step / 16);
    const s16 = h.step % 16;
    const i = N === 16 ? s16 : Math.min(N - 1, Math.round((s16 * N) / 16));
    const p = gm[h.voice];
    if (p === undefined || !bars[b]) continue;
    const devTicks = N === 16 ? h.off * step : 0;
    if (!bars[b]!.some((x) => x.i === i && x.p === p)) bars[b]!.push({ i, p, v: clamp(h.vel * 127, 1, 127), dev: devTicks });
  }
  return bars;
}

// ── Bass and keys rhythm: personal slots or the built-in prior ───────────────

/**
 * The built-in CC0 chance of an onset at each step, per feel and part:
 * hand-set, not learned. Energy scales them as it scales a profile's.
 */
const BUILT_IN_PRIOR: Readonly<Record<"straight" | "swing", Record<"bass" | "keys", number[]>>> = {
  straight: {
    bass: [1, 0, 0.12, 0.34, 0.08, 0, 0.3, 0.22, 0.6, 0, 0.16, 0.4, 0.1, 0.08, 0.36, 0.26],
    keys: [0.12, 0, 0.32, 0.08, 0.46, 0.1, 0.36, 0.14, 0.1, 0, 0.44, 0.18, 0.36, 0.08, 0.4, 0.2],
  },
  swing: {
    bass: [1, 0, 0, 0.94, 0, 0.08, 0.94, 0, 0, 0.94, 0, 0.22],
    keys: [0.3, 0, 0.14, 0.2, 0, 0.42, 0.24, 0, 0.2, 0.14, 0, 0.36],
  },
};

function drawOnsets(role: "bass" | "keys", model: StyleModel | null, style: BandStyle, r: () => number, energy: number): Set<number> {
  const N = bandSteps(style);
  const a = new Set<number>();
  const scale = 0.75 + 0.5 * energy;
  if (model) {
    model.slots.slice(0, N).forEach((s, i) => { if (s.count && s.covered && r() < (s.count / s.covered) * scale) a.add(i); });
  } else {
    BUILT_IN_PRIOR[style === "Swing" ? "swing" : "straight"][role].forEach((q, i) => { if (q && r() < Math.min(1, q * scale)) a.add(i); });
  }
  if (!a.size) a.add(role === "keys" ? N / 4 - 1 : 0);
  return a;
}

// ── The profile the band reads (bandprofile.ts builds and checks it) ────────

/** One feel's personal models: a kit vocabulary and the bass and keys accumulators. */
export interface BandStyleModels { kit?: KitVocabulary; bass?: StyleModel; keys?: StyleModel }
/** A musicker's rhythm profile: what they taught the band, feel by feel. */
export interface BandProfile { format: "mtilt-band-profile"; v: 1; styles: Partial<Record<BandStyle, BandStyleModels>> }

// ── Planning a bar ───────────────────────────────────────────────────────────

/** What a bar is asked to be. */
export interface BarRequest {
  bar: number;
  /** This bar's chords (one or more), in order; they split the bar evenly. */
  chords: string[];
  /** The next bar's first chord. */
  next: string;
  phrase?: { at: number; of: number };
  style?: BandStyle;
  seed?: number;
  leader?: BandRole;
  /** 0–1. */
  follow?: number;
  /** 0–1. */
  energy?: number;
  /** 0–1: the chance each part with a profile plays from it this bar ("My style"). */
  myStyle?: number;
  fill?: boolean;
  /**
   * Steps a musicker played this bar (0 to steps − 1). With them, the leader
   * plays the musicker's rhythm (the kick, when the drums lead) and the
   * others listen to it as they would to any leader, as far as Follow says.
   */
  heard?: readonly number[];
}

/** What a bar remembers of the one before: the keys' last voicing, the bass's last note, and the beats two bars back. */
export interface BandMemory { keys?: number[] | undefined; bass?: number | undefined; beats?: string[] | null | undefined }

/** A planned bar, ready to play: the plan, and the onsets and drums behind it. */
export interface PlannedBar {
  plan: BarPlan;
  kit: KitHit[];
  bass: number[];
  keys: number[];
  beats: string[];
  /** The personal models used this bar, for timing and loudness. */
  mine: { bass: StyleModel | null; keys: StyleModel | null };
}

/**
 * Plan one bar: draw each part's onsets, then let them listen to the leader.
 *
 * `drums`, when given, is this bar's hits from the groove model, used in
 * place of the vocabulary unless the musicker's own kit profile wins the
 * My style draw.
 */
export function planBar(req: BarRequest, profile: BandProfile | null = null, memory: BandMemory = {}, drums: KitHit[] | null = null): PlannedBar {
  const style = req.style ?? "Funk";
  const seed = (req.seed ?? 17) >>> 0;
  const leader = req.leader ?? "kit";
  const follow = clamp(req.follow ?? 0.75, 0, 1);
  const energy = clamp(req.energy ?? 0.55, 0, 1);
  const myStyle = clamp(req.myStyle ?? 1, 0, 1);
  const N = bandSteps(style), part = N / 4;
  const r = rng(seed, req.bar);

  // 1. Each part's own source this bar.
  const mine = profile?.styles[style] ?? {};
  const pick = <K extends keyof BandStyleModels>(k: K): NonNullable<BandStyleModels[K]> | null =>
    mine[k] && myStyle > 0 && (myStyle === 1 || r() < myStyle) ? mine[k]! : null;
  const myKit = pick("kit"), myBass = pick("bass"), myKeys = pick("keys");

  // 2. Draw: drums, then bass and keys onsets.
  let kit: KitHit[] = myKit ? drumBar(myKit, N, r, energy, memory.beats)
    : drums ? drums.map((h) => ({ ...h }))
    : drumBar(builtInKit(style), N, r, energy, memory.beats);
  const beats = beatKeys(kit, N);
  const B = drawOnsets("bass", myBass, style, r, energy);
  const K = drawOnsets("keys", myKeys, style, r, energy);

  // Chord changes: where they fall, the bass plays (its roots).
  const starts = req.chords.map((_, j) => Math.round((j * N) / req.chords.length));
  for (const s of starts) B.add(s);
  const isChange = (i: number) => starts.includes(i);

  // A musicker's rhythm, when one was heard: the leader takes it as its own.
  const heard = [...new Set((req.heard ?? []).map((i) => Math.round(i)).filter((i) => i >= 0 && i < N))];
  if (heard.length) {
    if (leader === "bass") { B.clear(); for (const i of heard) B.add(i); }
    else if (leader === "keys") { K.clear(); for (const i of heard) K.add(i); }
    else kit = [...kit.filter((x) => x.p !== 36), ...heard.map((i) => ({ p: 36, i, v: 86, dev: 0 }))];
  }

  if (!kit.some((x) => x.p === 36)) kit.push({ p: 36, i: 0, v: 84, dev: 0 });
  const kicks = new Set(kit.filter((x) => x.p === 36).map((x) => x.i));

  // 3. Listen to the leader (Motifs Band's rules, in its order).
  const source = leader === "kit" ? kicks : leader === "bass" ? B : K;
  const f = rng(seed ^ 0x1726, req.bar);
  if (leader !== "kit") {
    // The kick picks up the leader's accents.
    for (const i of source) if (!kicks.has(i) && f() < follow * 0.85) { kit.push({ p: 36, i, v: 78, dev: 0 }); kicks.add(i); }
  }
  if (leader !== "bass") {
    // The bass joins the leader, and lets go of a few of its own onsets.
    for (const i of source) if (f() < follow) B.add(i);
    for (const i of [...B]) if (!isChange(i) && !source.has(i) && f() < follow * 0.44) B.delete(i);
  }
  if (leader !== "keys") {
    // Keys step off the leader's attacks, and answer one just before the next beat.
    for (const i of [...K]) if (source.has(i) && f() < follow) {
      const j = (i + (style === "Swing" ? 2 : 1)) % N;
      if (!source.has(j)) { K.delete(i); K.add(j); }
    }
    if (f() < follow * 0.7) {
      const j = [...source].map((i) => i + part - 1).find((k) => k < N && !source.has(k));
      if (j !== undefined) K.add(j);
    }
  }

  // 4. A fill: toms and snare on the last beat, the kick kept.
  if (req.fill) {
    kit = kit.filter((x) => x.i < N - part || x.p === 36);
    const run = [38, 50, 47, 43].slice(4 - part);
    for (let j = 0; j < part; j++) kit.push({ i: N - part + j, p: run[j]!, v: 80 + 7 * j, dev: 0 });
  }

  const bass = [...B].sort((a, b) => a - b), keys = [...K].sort((a, b) => a - b);
  const plan: BarPlan = {
    v: 1, bar: req.bar,
    phrase: req.phrase ?? { at: 0, of: 1 },
    chords: req.chords.map((symbol, j) => ({ symbol, step: starts[j]! })),
    next: req.next, seed, style, steps: N, energy, leader, follow, fill: !!req.fill,
    accents: {
      kick: maskOf(kicks), snare: maskOf(kit.filter((x) => x.p === 38).map((x) => x.i)),
      bass: maskOf(bass), keys: maskOf(keys),
    },
    sources: { kit: myKit ? "mine" : drums ? "model" : "built-in", bass: myBass ? "mine" : "built-in", keys: myKeys ? "mine" : "built-in" },
    locked: { withBass: [...kicks].filter((i) => B.has(i)).length, kicks: kicks.size },
  };
  return { plan, kit, bass, keys, beats, mine: { bass: myBass, keys: myKeys } };
}

// ── Playing a planned bar ────────────────────────────────────────────────────

/** A note the band plays: ticks from the bar's start (BAND_TPQ a quarter). */
export interface BandNote { role: BandRole; start: number; dur: number; pitch: number; vel: number }

interface ChordTones { symbol: string; root: number; pcs: number[] }

const chordCache = new Map<string, ChordTones>();
/** A chord symbol's root and pitch classes (root first, stacked in thirds). */
export function chordTones(symbol: string): ChordTones {
  const hit = chordCache.get(symbol);
  if (hit) return hit;
  const c = realizeLeadsheet(parseLeadsheet(symbol))[0]?.[0];
  if (!c) throw new Error(`can't read "${symbol}" as a chord`);
  const t = { symbol: c.symbol, root: c.rootPc, pcs: c.pcs };
  chordCache.set(symbol, t);
  return t;
}

/** The pitch with pitch class `p` nearest `near`, inside [lo, hi]. */
function nearest(p: number, near: number, lo: number, hi: number): number {
  let best = lo + pc(p - lo);
  for (let n = best; n <= hi; n += 12) if (Math.abs(n - near) < Math.abs(best - near)) best = n;
  return best;
}

const BASS_LO = 28, BASS_HI = 52;

/** The bass's pitches: roots on changes, chord tones between, the next root anticipated on the last beat (approached, swung). */
function bassPitches(pb: PlannedBar, chordAt: (i: number) => ChordTones, next: ChordTones, r: () => number, prior: number | undefined): number[] {
  const { steps: N, style } = pb.plan;
  const part = N / 4;
  const changes = new Set(pb.plan.chords.map((c) => c.step));
  let prev = prior ?? 40;
  return pb.bass.map((i, k) => {
    const c = chordAt(i);
    const last = k === pb.bass.length - 1;
    let p: number;
    if (changes.has(i)) p = nearest(c.root, prev, BASS_LO, BASS_HI);
    else if (last && i >= N - part) {
      const target = nearest(next.root, prev, BASS_LO + 1, BASS_HI - 1);
      // Swung, a walking line leads in by a half step; straight, it anticipates the root itself.
      p = style === "Swing" ? target + (prev > target ? 1 : -1) : target;
    } else {
      const choices: Array<[number, number]> = [[c.root, 2], [c.pcs[2] ?? c.root + 7, 3], [c.pcs[1] ?? c.root + 4, 1.5]];
      if (c.pcs[3] !== undefined) choices.push([c.pcs[3], 1]);
      let x = r() * choices.reduce((a, [, w]) => a + w, 0);
      const pcPick = choices.find(([, w]) => (x -= w) <= 0)?.[0] ?? c.root;
      p = nearest(pcPick, prev, BASS_LO, BASS_HI);
    }
    prev = p;
    return p;
  });
}

const KEYS_LO = 50, KEYS_HI = 77;

/** The tones the keys voice: rootless when the chord has a seventh, the triad with its root otherwise. */
function keyTones(c: ChordTones): number[] {
  const upper = c.pcs.slice(1, 5);
  return c.pcs.length >= 4 ? upper : [c.root, ...upper];
}

/**
 * A voicing for a chord that moves least from the last one: every inversion
 * in close position, every octave that fits the range, the cheapest wins.
 */
export function voiceLead(c: ChordTones, prior: readonly number[] | undefined, r: () => number): number[] {
  const tones = [...new Set(keyTones(c).map(pc))].sort((a, b) => a - b);
  const options: number[][] = [];
  for (let k = 0; k < tones.length; k++) {
    const u = tones.slice(k).concat(tones.slice(0, k));
    for (let i = 1; i < u.length; i++) while (u[i]! <= u[i - 1]!) u[i]! += 12;
    for (let base = 36; base <= 72; base += 12) {
      const v = u.map((x) => x + base);
      if (v[0]! >= KEYS_LO && v.at(-1)! <= KEYS_HI) options.push(v);
    }
  }
  if (!options.length) return tones.map((t) => nearest(t, 62, KEYS_LO, KEYS_HI)).sort((a, b) => a - b);
  let best = options[0]!, cost = Infinity;
  for (const v of options) {
    const centre = (v[0]! + v.at(-1)!) / 2;
    let x = Math.abs(centre - 62) * 0.35 + r() * 0.6;
    if (prior?.length) {
      if (prior.length === v.length) v.forEach((p, i) => { const d = Math.abs(p - prior[i]!); x += d * 0.72 + Math.max(0, d - 5) * 1.75; });
      else x += Math.abs(centre - (prior[0]! + prior.at(-1)!) / 2) * v.length;
    }
    if (x < cost) { cost = x; best = v; }
  }
  return best;
}

/** How the band plays a bar: its notes, and what the next bar remembers. */
export interface PlayedBar { notes: BandNote[]; memory: BandMemory }

/**
 * Play a planned bar: pitches, then timing in the drums' pocket, then
 * loudness from energy. Notes of a part never overlap the part's next onset
 * and never cross the barline.
 */
export function playBar(pb: PlannedBar, memory: BandMemory = {}): PlayedBar {
  const { plan } = pb;
  const N = plan.steps, step = BAND_BAR / N;
  const chords = plan.chords.map((c) => ({ ...c, tones: chordTones(c.symbol) }));
  const chordAt = (i: number) => [...chords].reverse().find((c) => c.step <= i)!.tones;
  const next = chordTones(plan.next);
  const changes = new Set(plan.chords.map((c) => c.step));
  const pocket = (i: number) => clamp(pb.kit.find((x) => x.i === i)?.dev ?? 0, -27, 27);
  const kicks = new Set(stepsOf(plan.accents.kick, N));
  const loud = (v: number, r: () => number) => clamp(Math.round(v * (0.72 + 0.48 * plan.energy) + r() * 7 - 3), 15, 121);
  const notes: BandNote[] = [];

  // Drums.
  const rk = rng(plan.seed + BAND_CHANNELS.kit * 98639, plan.bar);
  for (const h of pb.kit) {
    notes.push({ role: "kit", start: Math.max(0, Math.round(h.i * step + clamp(h.dev, -32, 32))), dur: 57, pitch: h.p, vel: loud(h.v, rk) });
  }

  // Bass and keys: where each onset lands, how loud, how long.
  const part = (role: "bass" | "keys", onsets: number[], pitches: number[][]) => {
    const r = rng(plan.seed + BAND_CHANNELS[role] * 98639, plan.bar);
    const model = pb.mine[role];
    const placed = onsets.map((i, k) => {
      const s = model?.slots[i];
      const offset = s?.count ? s.devSum / s.count : pocket(i) * 0.65;
      const t = i * step;
      const start = Math.max(changes.has(i) ? t : 0, Math.round(t + clamp(offset, -35, 35)));
      let vel = s?.count ? s.velSum / s.count : role === "bass" ? (i % (N / 4) === 0 ? 94 : 80) : 72;
      if (role === "bass" && kicks.has(i)) vel += 7;
      const dur = s?.count ? s.durSum / s.count : role === "bass" ? 2 * BAND_TPQ : 1.5 * step;
      return { start, vel: loud(vel, r), dur, pitches: pitches[k]! };
    });
    const ends = [...placed.map((x) => x.start), BAND_BAR, ...plan.chords.map((c) => c.step * step)].sort((a, b) => a - b);
    for (const x of placed) {
      const nextStart = ends.find((e) => e > x.start) ?? BAND_BAR;
      const dur = Math.max(1, Math.min(Math.round(x.dur), nextStart - x.start - 2));
      for (const p of x.pitches) notes.push({ role, start: x.start, dur, pitch: p, vel: x.vel });
    }
  };

  const rb = rng(plan.seed ^ 0x6ba55, plan.bar);
  const bassNotes = bassPitches(pb, chordAt, next, rb, memory.bass);
  part("bass", pb.bass, bassNotes.map((p) => [p]));

  const rv = rng(plan.seed ^ 0x6e75, plan.bar);
  let voicing = memory.keys;
  const voicings = pb.keys.map((i) => (voicing = voiceLead(chordAt(i), voicing, rv)));
  part("keys", pb.keys, voicings);

  notes.sort((a, b) => a.start - b.start || a.pitch - b.pitch);
  return {
    notes,
    memory: { keys: voicing ?? memory.keys, bass: bassNotes.at(-1) ?? memory.bass, beats: pb.beats },
  };
}

// ── A whole take ─────────────────────────────────────────────────────────────

export interface BandOptions {
  /** Bar notation: "Dm7 | G7 | Cmaj7 | Em7 A7". */
  chords: string;
  /** Bars to play (1–64); the chart repeats to fill them. Default: the chart's length. */
  bars?: number;
  style?: BandStyle;
  seed?: number;
  leader?: BandRole;
  /** 0–1. Default 0.75. */
  follow?: number;
  /** 0–1. Default 0.55. */
  energy?: number;
  /** A fill on the last bar of every this many bars (0: none). Default 0. */
  fillEvery?: number;
  /** 0–1: the chance each trained part plays from the profile each bar. Default 1. */
  myStyle?: number;
  profile?: BandProfile | null;
  /** Drums from the groove model, one list of hits a bar (kitFromDrums); bars beyond them use the vocabulary. */
  drums?: KitHit[][] | null;
  /** Parts that sound; a silent part still shapes the plan. Default all three. */
  playing?: readonly BandRole[];
}

export interface BandTake {
  plans: BarPlan[];
  /** Every note, in ticks from the take's start (BAND_TPQ a quarter), channel 0–15. */
  notes: Note[];
  /** The take as GloriArp loops it: quarters, channels 1–16. */
  loop: LoopClip;
  bars: number;
  /** Kicks the bass played with, of all kicks. */
  locked: { withBass: number; kicks: number };
}

/** The chart's bars, each one or more chord symbols. */
export function bandChart(chords: string): string[][] {
  const rows = realizeLeadsheet(parseLeadsheet(chords)).filter((b) => b.length).map((b) => b.map((c) => c.symbol));
  if (!rows.length) throw new Error("no chords to play over");
  return rows;
}

/** Plan and play a take over a chart, bar by bar, each bar remembering the last. */
export function playBand(opts: BandOptions): BandTake {
  const chart = bandChart(opts.chords);
  const n = clamp(Math.round(opts.bars ?? chart.length), 1, 64);
  const fillEvery = clamp(Math.round(opts.fillEvery ?? 0), 0, 16);
  const playing = new Set(opts.playing ?? BAND_ROLES);
  const plans: BarPlan[] = [];
  const notes: Note[] = [];
  let memory: BandMemory = {};
  let twoBack: string[] | null = null;
  for (let b = 0; b < n; b++) {
    const here = chart[b % chart.length]!, after = chart[(b + 1) % chart.length]!;
    const planned = planBar({
      bar: b, chords: here, next: after[0]!, phrase: { at: b % chart.length, of: chart.length },
      ...(opts.style !== undefined ? { style: opts.style } : {}),
      ...(opts.seed !== undefined ? { seed: opts.seed } : {}),
      ...(opts.leader !== undefined ? { leader: opts.leader } : {}),
      ...(opts.follow !== undefined ? { follow: opts.follow } : {}),
      ...(opts.energy !== undefined ? { energy: opts.energy } : {}),
      ...(opts.myStyle !== undefined ? { myStyle: opts.myStyle } : {}),
      fill: fillEvery > 0 && b % fillEvery === fillEvery - 1,
    }, opts.profile ?? null, { ...memory, beats: twoBack }, opts.drums?.[b] ?? null);
    const played = playBar(planned, memory);
    twoBack = memory.beats ?? null;
    memory = played.memory;
    plans.push(planned.plan);
    for (const x of played.notes) {
      if (!playing.has(x.role)) continue;
      notes.push({ pitch: x.pitch, start: b * BAND_BAR + x.start, dur: x.dur, vel: x.vel, channel: BAND_CHANNELS[x.role] - 1 });
    }
  }
  notes.sort((a, b) => a.start - b.start || (a.channel ?? 0) - (b.channel ?? 0) || a.pitch - b.pitch);
  return {
    plans, notes, bars: n,
    loop: {
      lengthQ: n * 4,
      notes: notes.map((x) => ({ start: x.start / BAND_TPQ, len: x.dur / BAND_TPQ, pitch: x.pitch, vel: x.vel, ch: (x.channel ?? 0) + 1 })),
    },
    locked: plans.reduce((a, p) => ({ withBass: a.withBass + p.locked.withBass, kicks: a.kicks + p.locked.kicks }), { withBass: 0, kicks: 0 }),
  };
}

/** A plan in a sentence: what the band agreed for that bar. */
export function describePlan(p: BarPlan): string {
  const who = { kit: "drums", bass: "bass", keys: "keys" } as const;
  const n = (m: number) => stepsOf(m, p.steps).length;
  return `Bar ${p.bar + 1}: ${p.chords.map((c) => c.symbol).join(" ")} → ${p.next}; ${who[p.leader]} lead, follow ${Math.round(p.follow * 100)}%, energy ${Math.round(p.energy * 100)}%; `
    + `${n(p.accents.kick)} kicks (${p.locked.withBass} with bass), ${n(p.accents.bass)} bass, ${n(p.accents.keys)} keys${p.fill ? ", fill" : ""}.`;
}
