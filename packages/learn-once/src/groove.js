// SPDX-License-Identifier: CC0-1.0
// A groove learned once from a short drum loop: a few real bars that stand for the rest, and what follows what.
// Ported from the CC0 kit "MTILT · Learn once, play locally" (lab.py, band).
import { bars } from "./midi.js";

/** Each bar as numbers per slot and instrument: how many hits, how loud, how far off the grid. */
function features(bar) {
  const f = new Map();
  for (const [s, p, v, d] of bar) {
    [1, v / 96, d / 60].forEach((x, i) => { const k = `${s},${p},${i}`; f.set(k, (f.get(k) ?? 0) + x); });
  }
  return f;
}

/**
 * The groove of `take` (bars of hits, from bars()): `cells` real bars chosen to stand for the rest, by
 * absolute differences in hits, velocities and offsets, and how often each one followed another (the loop's
 * seam included). With a tiny take, a first-order chain can simply repeat the loop.
 */
export function fitGroove(take, { cells = 5, source = "take" } = {}) {
  const fs = take.map(features);
  const dist = (i, j) => {
    const a = fs[i], b = fs[j];
    let sum = 0;
    for (const k of new Set([...a.keys(), ...b.keys()])) sum += Math.abs((a.get(k) ?? 0) - (b.get(k) ?? 0));
    return sum;
  };
  const range = [...take.keys()];
  const meanHits = take.reduce((s, b) => s + b.length, 0) / take.length;
  const argmin = (xs, key) => xs.reduce((best, x) => (key(x) < key(best) ? x : best), xs[0]);
  // Farthest-first from the most typical bar, then the real bar nearest each cluster's centre.
  let centres = [argmin(range, (i) => Math.abs(take[i].length - meanHits))];
  const assign = () => range.map((i) => argmin([...centres.keys()], (c) => dist(i, centres[c])));
  while (centres.length < cells) {
    let best = [-1, -1];
    for (const i of range) {
      const score = Math.min(...centres.map((c) => dist(i, c)));
      // Python's max over (score, i) takes the largest score, then the largest index.
      if (score > best[0] || (score === best[0] && i > best[1])) best = [score, i];
    }
    if (!best[0]) break;
    centres.push(best[1]);
  }
  for (let round = 0; round < 6; round++) {
    const ids = assign();
    const next = centres.map((_, c) => {
      const group = range.filter((i) => ids[i] === c);
      return argmin(group, (i) => group.reduce((s, j) => s + dist(i, j), 0));
    });
    if (next.every((x, k) => x === centres[k])) break;
    centres = next;
  }
  const ids = assign();
  const matrix = centres.map(() => centres.map(() => 0));
  ids.forEach((a, k) => { matrix[a][ids[(k + 1) % ids.length]] += 1; });
  return {
    source,
    fields: ["sixteenth", "MIDI note", "velocity", "offset in 480 ppq ticks"],
    sourceBars: take.length,
    representativeBars: centres.map((i) => i + 1),
    start: ids[0],
    nextCounts: matrix,
    cells: centres.map((c) => take[c]),
  };
}

/** The groove of a MIDI file's drum channel (10 by default). */
export const grooveFromMidi = (bytes, { channel = 10, cells = 5, source = "take.mid" } = {}) =>
  fitGroove(bars(bytes, channel), { cells, source });
