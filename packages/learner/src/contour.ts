/**
 * Shape the line (docs/ECOSYSTEM.md, direction D): a qurve drawn in DrawnQurve
 * becomes the rise and fall a line from the scores leans toward.
 *
 * A qurve is 256 values from 0 to 1, left to right (LIBRARY_SPEC.md §5.1,
 * `qurve` / `drawnqurve-qurve`). Read as a contour, left is the start of each
 * pass round the progression and right its end; high is higher pitch. The
 * score model already leans toward a guide line when it morphs (its `morph`
 * option, scoremodel.ts), so the contour goes in as that guide: the same line
 * as both ends of the morph, which the model follows the whole way. Nothing in
 * the model changes, and the model still chooses every note: the shape nudges.
 */
export const QURVE_FORMAT = "drawnqurve-qurve";

/** One point of a guide line, in the model's ticks from the clip's start (twelfths of a quarter for the scores model). */
export interface ContourPoint { on: number; pitch: number }

export interface ContourOptions {
  /** Bars in one pass, and passes in the clip: the shape repeats each pass. */
  bars: number;
  rounds?: number;
  /** Beats in a bar (the meter's numerator). */
  beats?: number;
  /** The model's ticks per beat (the scores model's spec.ticks: 12). */
  ticks: number;
  /** The pitch the middle of the qurve stands for, and how many semitones its bottom-to-top spans. */
  center: number;
  range?: number;
  /** Guide points a beat. Default 2 (eighths). */
  perBeat?: number;
}

/** The qurve's values, or null when the item isn't a qurve with at least two usable values. */
export function qurveValues(item: unknown): number[] | null {
  const o = item as { envelope?: unknown; kind?: unknown; format?: unknown; payload?: { values?: unknown } } | null;
  if (!o || o.envelope !== "enkerli-library-item" || o.kind !== "qurve" || o.format !== QURVE_FORMAT) return null;
  const v = o.payload?.values;
  if (!Array.isArray(v)) return null;
  const vals = v.filter((x): x is number => typeof x === "number" && Number.isFinite(x)).map((x) => Math.max(0, Math.min(1, x)));
  return vals.length >= 2 ? vals : null;
}

/** The value of the qurve at a point from 0 (left) to 1 (right), read between its values. */
export function qurveAt(values: readonly number[], x: number): number {
  const p = Math.max(0, Math.min(1, x)) * (values.length - 1);
  const i = Math.floor(p), f = p - i;
  const a = values[i]!, b = values[Math.min(values.length - 1, i + 1)]!;
  return a + (b - a) * f;
}

/** A qurve's values as a guide line for the score model: one pass of the shape for every pass of the clip. */
export function contourLine(values: readonly number[], o: ContourOptions): ContourPoint[] {
  if (values.length < 2) return [];
  const bars = Math.max(1, Math.round(o.bars)), rounds = Math.max(1, Math.round(o.rounds ?? 1));
  const beats = Math.max(1, Math.round(o.beats ?? 4)), perBeat = Math.max(1, Math.round(o.perBeat ?? 2));
  const range = Math.max(1, o.range ?? 12);
  const passLen = bars * beats * o.ticks, step = o.ticks / perBeat, n = bars * beats * perBeat;
  const out: ContourPoint[] = [];
  for (let k = 0; k < rounds; k++) {
    for (let i = 0; i < n; i++) {
      const v = qurveAt(values, n > 1 ? i / (n - 1) : 0);
      out.push({ on: Math.round(k * passLen + i * step), pitch: Math.round(o.center - range / 2 + v * range) });
    }
  }
  return out;
}

/** The score model's morph option that makes a line follow the contour the whole way. */
export function followContour(line: ContourPoint[]): { morph: { a: ContourPoint[]; b: ContourPoint[]; amount: number } } | Record<string, never> {
  return line.length ? { morph: { a: line, b: line, amount: 0 } } : {};
}

/** A few words for the shape: "rises", "falls", "an arch", "a dip", "a wave", "flat". */
export function contourWords(values: readonly number[]): string {
  if (values.length < 2) return "flat";
  const lo = Math.min(...values), hi = Math.max(...values);
  if (hi - lo < 0.08) return "flat";
  const first = values[0]!, last = values[values.length - 1]!;
  const mid = values.slice(Math.floor(values.length * 0.25), Math.ceil(values.length * 0.75));
  const midHi = Math.max(...mid), midLo = Math.min(...mid);
  let turns = 0, dir = 0;
  for (let i = 8; i < values.length; i += 8) {
    const d = values[i]! - values[i - 8]!;
    if (Math.abs(d) < 0.03) continue;
    const s = Math.sign(d);
    if (dir && s !== dir) turns++;
    dir = s;
  }
  if (turns >= 2) return "a wave";
  if (midHi - Math.max(first, last) > 0.15) return "an arch";
  if (Math.min(first, last) - midLo > 0.15) return "a dip";
  return last > first ? "rises" : "falls";
}
