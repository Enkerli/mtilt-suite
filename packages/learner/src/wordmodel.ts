/**
 * A word, learned on what the score line model learned (docs/WORDS_FROM_MODELS.md).
 *
 * The first words (DESCRIPTORS.md) were weightings of measures chosen in
 * advance, so a word could only mean something on that list. Here a line is
 * described in the model's own terms instead: the model reads the line note by
 * note, as it would play it, and the line becomes
 *
 *   - the average of the model's inner state over the line, and its state at
 *     the end of each pass (what the model has made of the line so far), and
 *   - how surprised the model was by each step (bits per interval and per
 *     rhythm step, their mean and spread).
 *
 * A word is then a direction in that space, fitted to what the musicker said:
 * "this one is cheesier than that one" (words.ts compareWord), "it is cheesy,
 * a bit, very, all in, or not at all" (sayWord amounts), weighted by how close
 * each saying's context is to the one at hand. The fit is a Bradley-Terry
 * model with a strong pull toward zero, so a handful of answers can't make a
 * strong claim. The named analysis (lineanalysis.ts) only explains the word
 * afterwards ("cheesier lines here tend to..."); it never shapes it.
 *
 * Headless: GloriArp keeps the answers and the lines they were said of.
 */
import type { Choice, ChoiceContext } from "./choice.js";
import { contextSimilarity } from "./choice.js";
import { analyzeLine, type LineAnalysis, type LineNote } from "./lineanalysis.js";
import { condVec, eventVec, gruStep, ioiClass, ioiLogits, ivCtx, ivLogits, ReadingAcc, RETURN_FEATURES, type LineReading, type ScoreModel } from "./scoremodel.js";
import { wordId } from "./words.js";
import { GROOVE_HINTS } from "./drumwords.js";

/** How a line was played: what the model needs to read it as it played it. */
export interface LineSetting {
  /** Beats in a bar (2, 3 or 4). */
  num: number;
  part: "melody" | "bass";
  /** 0 major, 1 minor; the model's busy and wide steps (0–2); the folk blend (0–1). */
  key: number;
  density: number;
  span: number;
  folk?: number;
  /** Bars in one pass: the model starts afresh on each pass, as it does when it plays. */
  bars: number;
}

export type { LineReading };

const ivClass = (iv: number): number => {
  if (iv > 12) iv = ((iv - 1) % 12) + 1;
  else if (iv < -12) iv = -(((-iv - 1) % 12) + 1);
  return iv + 12;
};

function gateClass(gates: number[], dur: number, gap: number): number {
  const r = Math.min(1, dur / Math.max(1, gap));
  let best = 0;
  for (let k = 1; k < gates.length; k++) if (Math.abs(gates[k]! - r) < Math.abs(gates[best]! - r)) best = k;
  return best;
}

const meanSd = (xs: number[]): [number, number] => {
  if (!xs.length) return [0, 0];
  const m = xs.reduce((a, b) => a + b, 0) / xs.length;
  return [m, Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / xs.length)];
};

/** Reads a line the way the model plays one, pass by pass, and describes it in the model's terms. */
export function readLineInModel(m: ScoreModel, line: LineNote[], set: LineSetting): LineReading {
  const s = m.spec;
  const part = set.part;
  const partK = Math.max(0, s.parts.indexOf(part));
  const cond = condVec(s, partK, set.key, set.density, set.span, s.corpora ? (set.folk ?? 0) : 0);
  const center = s.center[part] ?? (part === "bass" ? 43 : 72);
  const passLen = Math.max(1, set.bars) * set.num * s.ticks;
  const acc = new ReadingAcc(m.hidden);
  const byPass = new Map<number, LineNote[]>();
  for (const n of line) {
    const k = Math.floor(n.on / passLen);
    (byPass.get(k) ?? byPass.set(k, []).get(k)!).push(n);
  }
  for (const [k, ev] of [...byPass.entries()].sort((a, b) => a[0] - b[0])) {
    const start = k * passLen;
    let h: Float64Array = new Float64Array(m.hidden);
    let ioiK = ioiClass(s, s.ticks), ivK = s.intervals.indexOf(0), gateK = s.gates.length - 1;
    for (let t = 0; t < ev.length; t++) {
      const n = ev[t]!;
      h = gruStep(m, eventVec(s, ioiK, ivK, gateK, n.on - start, set.num, n.pitch, n.root, n.mask, center, t === 0, cond), h);
      acc.state(h, n.pitch);
      const nx = ev[t + 1];
      if (!nx) break;
      const kIoi = ioiClass(s, nx.on - n.on);
      const kIv = Math.max(0, Math.min(s.intervals.length - 1, ivClass(nx.pitch - n.pitch)));
      acc.surprise(ioiLogits(m, h), kIoi, ivLogits(m, h, ivCtx(s, kIoi, nx.on - start, set.num, n.pitch, nx.root, nx.mask)), kIv);
      ioiK = kIoi; ivK = kIv; gateK = gateClass(s.gates, n.dur, nx.on - n.on);
    }
    acc.endPass(h);
  }
  return acc.done(line.length);
}

// ── The word ─────────────────────────────────────────────────────────────────

/**
 * What a word is mostly about, in the musicker's own words: a hint makes the
 * features it names weigh more in the fit (they are pulled toward zero ten
 * times less), as answers about features are worth more than many examples
 * (Raghavan, Madani and Jones, 2006). Examples still decide the direction.
 */
export const HINTS: Readonly<Record<string, { label: string; features: (dim: number) => number[] }>> = {
  returns: { label: "leaving and not coming back", features: (dim) => RETURN_FEATURES.map((_, i) => dim - RETURN_FEATURES.length + i) },
  surprise: { label: "how surprising it is to the model", features: (dim) => [0, 1, 2, 3].map((i) => dim - RETURN_FEATURES.length - 4 + i) },
  ...GROOVE_HINTS,
};

/** Which hints belong to lines and which to grooves. */
export const LINE_HINTS = ["returns", "surprise"] as const;
export const GROOVE_HINT_NAMES = Object.keys(GROOVE_HINTS);

/** The hints a word starts with, from what the musicker said of it (Alex, 2026-12-21, of meandering). */
export const DEFAULT_HINTS: Readonly<Record<string, string[]>> = { meandering: ["returns"] };

/** A line said or compared, with its reading. */
export interface WordItem { id: string; reading: LineReading; line?: LineNote[] }

/** One pair the fit learns from: `more` has more of the word than `less`, this much. */
interface Pair { more: string; less: string; w: number }

export interface WordFit {
  word: string;
  /** Answers used, after context weighting: comparisons, and amounts said. */
  answers: number;
  pairs: number;
  /** Per feature: centre and scale (from the lines it was fitted on), and weight. */
  mean: number[];
  scale: number[];
  w: number[];
  /** How the score maps to the amount scale said (-1 not at all … 1 all in), when amounts were said: amount ≈ a·score + b. */
  calib: { a: number; b: number } | null;
  /** The highest and lowest score among the lines answered about. */
  top: number;
  bottom: number;
}

/** The pairs answers imply: comparisons as they are, amounts said of two lines as "more than", by how far apart. */
function pairsOf(choices: readonly Choice[], word: string, here?: ChoiceContext, known?: (id: string) => boolean): { pairs: Pair[]; said: Map<string, number>; used: number } {
  const id = wordId(word);
  const pairs: Pair[] = [];
  const said = new Map<string, { sum: number; w: number }>();
  let used = 0;
  for (const c of choices) {
    if (c.signal !== "word" || c.word !== id) continue;
    const near = here ? contextSimilarity(c.context, here) : 1;
    if (near <= 0) continue;
    if (c.offered.length === 1 && typeof c.amount === "number") {
      const x = c.offered[0]!.id;
      if (known && !known(x)) continue;
      const e = said.get(x) ?? { sum: 0, w: 0 };
      e.sum += near * c.amount; e.w += near; said.set(x, e);
      used++;
    } else if (c.offered.length === 2 && c.kept) {
      const other = c.offered.find((o) => o.id !== c.kept)!.id;
      if (known && (!known(c.kept) || !known(other))) continue;
      pairs.push({ more: c.kept, less: other, w: near });
      used++;
    }
  }
  const amounts = new Map([...said].map(([k, v]) => [k, v.sum / v.w] as const));
  const ids = [...amounts.keys()];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const a = amounts.get(ids[i]!)!, b = amounts.get(ids[j]!)!;
    if (Math.abs(a - b) < 0.2) continue;
    pairs.push(a > b ? { more: ids[i]!, less: ids[j]!, w: 0.5 * Math.abs(a - b) } : { more: ids[j]!, less: ids[i]!, w: 0.5 * Math.abs(a - b) });
  }
  return { pairs, said: amounts, used };
}

/**
 * Where each item stands for a word from what was said alone, with no model:
 * the amount said (averaged), moved up by comparisons won and down by those
 * lost. Enough to see how a word goes with the shared axes in a dimension
 * where no line model reads the items (axes.ts).
 */
export function wordStandings(choices: readonly Choice[], word: string): Array<{ id: string; score: number }> {
  const { pairs, said } = pairsOf(choices, word);
  const net = new Map<string, { won: number; n: number }>();
  for (const p of pairs) {
    const m = net.get(p.more) ?? { won: 0, n: 0 }; m.won += p.w; m.n += p.w; net.set(p.more, m);
    const l = net.get(p.less) ?? { won: 0, n: 0 }; l.won -= p.w; l.n += p.w; net.set(p.less, l);
  }
  const ids = new Set([...said.keys(), ...net.keys()]);
  return [...ids].map((id) => {
    const c = net.get(id);
    return { id, score: (said.get(id) ?? 0) + (c ? c.won / (c.n + 1) : 0) };
  });
}

const dot = (a: number[], b: number[]) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i]! * b[i]!; return s; };

/** The fitted word's score for a reading: higher is more of the word. */
export function wordScore(f: WordFit, r: LineReading): number {
  let s = 0;
  for (let i = 0; i < f.w.length; i++) s += f.w[i]! * ((r.vec[i]! - f.mean[i]!) / f.scale[i]!);
  return s;
}

/** The fitted word's guess at the amount said (-1 not at all … 1 all in), where amounts were said; else null. */
export function wordAmount(f: WordFit, r: LineReading): number | null {
  return f.calib ? f.calib.a * wordScore(f, r) + f.calib.b : null;
}

function fitPairs(pairs: Pair[], z: Map<string, number[]>, dim: number, lambda: number[]): number[] {
  const w = new Array<number>(dim).fill(0);
  if (!pairs.length) return w;
  const diffs = pairs.map((p) => ({ d: z.get(p.more)!.map((v, i) => v - z.get(p.less)![i]!), w: p.w }));
  const tw = diffs.reduce((a, b) => a + b.w, 0);
  const lr = 0.5;
  for (let it = 0; it < 400; it++) {
    const g = w.map((x, i) => lambda[i]! * x);
    for (const { d, w: pw } of diffs) {
      const s = dot(w, d);
      const p = 1 / (1 + Math.exp(-s));
      const k = (pw * (1 - p)) / tw;
      for (let i = 0; i < dim; i++) g[i]! -= k * d[i]!;
    }
    for (let i = 0; i < dim; i++) w[i]! -= lr * g[i]!;
  }
  return w;
}

/**
 * Fits a word to what was said of the lines in `items`. `pool` (lines heard,
 * answered about or not) sets each feature's centre and scale, so the word is
 * measured against the lines the musicker actually hears. Returns null with
 * fewer than two answers.
 */
export function fitWord(word: string, choices: readonly Choice[], items: readonly WordItem[], o: { here?: ChoiceContext; pool?: readonly LineReading[]; lambda?: number; hints?: readonly string[] } = {}): WordFit | null {
  const byId = new Map(items.map((x) => [x.id, x] as const));
  const { pairs, said, used } = pairsOf(choices, word, o.here, (id) => byId.has(id));
  if (used < 2 || !pairs.length) return null;
  const all = [...items.map((x) => x.reading), ...(o.pool ?? [])];
  const dim = all[0]!.vec.length;
  const mean = new Array<number>(dim).fill(0), scale = new Array<number>(dim).fill(0);
  for (const r of all) for (let i = 0; i < dim; i++) mean[i]! += r.vec[i]! / all.length;
  for (const r of all) for (let i = 0; i < dim; i++) scale[i]! += (r.vec[i]! - mean[i]!) ** 2 / all.length;
  for (let i = 0; i < dim; i++) scale[i] = Math.sqrt(scale[i]!) || 1;
  const z = new Map(items.map((x) => [x.id, x.reading.vec.map((v, i) => (v - mean[i]!) / scale[i]!)] as const));
  // The pull toward zero grows with the number of features and shrinks as answers come.
  const lambda = o.lambda ?? 2 / Math.sqrt(Math.max(1, pairs.length));
  const lam = new Array<number>(dim).fill(lambda);
  for (const hint of o.hints ?? []) for (const i of HINTS[hint]?.features(dim) ?? []) if (i >= 0 && i < dim) lam[i] = lambda / 10;
  const w = fitPairs(pairs, z, dim, lam);
  const f: WordFit = { word: wordId(word), answers: used, pairs: pairs.length, mean, scale, w, calib: null, top: 0, bottom: 0 };
  const scores = items.map((x) => wordScore(f, x.reading));
  f.top = Math.max(...scores); f.bottom = Math.min(...scores);
  const rated = [...said].filter(([id]) => byId.has(id)).map(([id, a]) => [wordScore(f, byId.get(id)!.reading), a] as const);
  if (rated.length >= 2) {
    const [mx, ma] = [rated.reduce((s, r) => s + r[0], 0) / rated.length, rated.reduce((s, r) => s + r[1], 0) / rated.length];
    const cov = rated.reduce((s, r) => s + (r[0] - mx) * (r[1] - ma), 0), vx = rated.reduce((s, r) => s + (r[0] - mx) ** 2, 0);
    if (vx > 1e-9 && cov > 0) f.calib = { a: cov / vx, b: ma - (cov / vx) * mx };
  }
  return f;
}

/**
 * How well the word predicts what was said, each answer left out in turn and
 * guessed from the rest: of the comparisons (said or implied by amounts), how
 * many it orders the right way. Chance is half.
 */
export function heldBackAgreement(word: string, choices: readonly Choice[], items: readonly WordItem[], o: { here?: ChoiceContext; pool?: readonly LineReading[]; hints?: readonly string[] } = {}): { right: number; of: number } {
  const id = wordId(word);
  const mine = choices.filter((c) => c.signal === "word" && c.word === id);
  const byId = new Map(items.map((x) => [x.id, x] as const));
  let right = 0, of = 0;
  mine.forEach((c, k) => {
    const rest = mine.filter((_, j) => j !== k);
    const f = fitWord(word, rest, items, o);
    if (!f) return;
    if (c.offered.length === 2 && c.kept) {
      const other = c.offered.find((x) => x.id !== c.kept)!.id;
      const a = byId.get(c.kept), b = byId.get(other);
      if (!a || !b) return;
      of++;
      if (wordScore(f, a.reading) > wordScore(f, b.reading)) right++;
    } else if (c.offered.length === 1 && typeof c.amount === "number") {
      // An amount left out: does the fit place it on the right side of the other lines said of?
      const x = byId.get(c.offered[0]!.id);
      if (!x) return;
      const s = wordScore(f, x.reading);
      for (const d of rest) {
        if (d.offered.length !== 1 || typeof d.amount !== "number" || Math.abs(d.amount - c.amount) < 0.2) continue;
        const y = byId.get(d.offered[0]!.id);
        if (!y || y.id === x.id) continue;
        of++;
        if ((s > wordScore(f, y.reading)) === (c.amount > d.amount)) right++;
      }
    }
  });
  return { right, of };
}

/** Readable traits of a line, for explaining a word: the analysis GloriArp shows, as numbers. */
const TRAITS: Array<[keyof LineAnalysis, string, string]> = [
  ["density", "more notes a beat", "fewer notes a beat"],
  ["span", "a wider range", "a narrower range"],
  ["steps", "more steps", "fewer steps"],
  ["bigLeaps", "more large leaps", "fewer large leaps"],
  ["leapsTurnBack", "leaps that turn back", "leaps that keep going"],
  ["syncopation", "more syncopation", "less syncopation"],
  ["chordTones", "more chord tones", "fewer chord tones"],
  ["chordTonesOnBeats", "chord tones on the beats", "fewer chord tones on the beats"],
  ["motifs", "figures that come back", "fewer figures that come back"],
  ["repeats", "more repeated notes", "fewer repeated notes"],
];

/**
 * What goes with the word among the lines heard: the analysis traits whose
 * values rise or fall most with the word's score, strongest first. Explains the
 * word; it played no part in fitting it.
 */
export function explainWord(f: WordFit, lines: ReadonlyArray<{ reading: LineReading; line: LineNote[] }>, n = 3): string[] {
  if (lines.length < 5) return [];
  const sc = lines.map((x) => wordScore(f, x.reading));
  const an = lines.map((x) => analyzeLine(x.line));
  const corr = (xs: number[], ys: number[]) => {
    const [mx] = meanSd(xs), [my] = meanSd(ys);
    let c = 0, vx = 0, vy = 0;
    for (let i = 0; i < xs.length; i++) { c += (xs[i]! - mx) * (ys[i]! - my); vx += (xs[i]! - mx) ** 2; vy += (ys[i]! - my) ** 2; }
    return vx > 1e-12 && vy > 1e-12 ? c / Math.sqrt(vx * vy) : 0;
  };
  const bits = corr(sc, lines.map((x) => x.reading.bits));
  const rows = TRAITS.map(([k, up, down]) => {
    const r = corr(sc, an.map((a) => Number(a[k])));
    return { r, text: r > 0 ? up : down };
  });
  rows.push({ r: bits, text: bits > 0 ? "more surprises for the model" : "fewer surprises for the model" });
  const dim = lines[0]!.reading.vec.length;
  RETURN_FEATURES.forEach((rf, i) => {
    const r = corr(sc, lines.map((x) => x.reading.vec[dim - RETURN_FEATURES.length + i]!));
    rows.push({ r, text: r > 0 ? rf.up : rf.down });
  });
  return rows.filter((x) => Math.abs(x.r) >= 0.3).sort((a, b) => Math.abs(b.r) - Math.abs(a.r)).slice(0, n).map((x) => x.text);
}

/**
 * Of candidate lines, the one at `amount` along the word: 0 the least so,
 * 1 the most so. Ties keep the earlier candidate.
 */
export function pickAlong<T>(f: WordFit, cands: ReadonlyArray<T & { reading: LineReading }>, amount: number): { pick: T & { reading: LineReading }; score: number; rank: number } {
  const scored = cands.map((c, i) => ({ c, s: wordScore(f, c.reading), i })).sort((a, b) => a.s - b.s || a.i - b.i);
  const k = Math.max(0, Math.min(scored.length - 1, Math.round(Math.max(0, Math.min(1, amount)) * (scored.length - 1))));
  return { pick: scored[k]!.c, score: scored[k]!.s, rank: k };
}
