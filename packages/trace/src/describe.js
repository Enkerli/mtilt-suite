// SPDX-License-Identifier: CC0-1.0
/**
 * Words and numbers about a traced line: its vibrato and its range.
 * Descriptions only: nothing here changes the curve.
 */
import { hzToMidi, median } from "./dsp.js";

/** Mean-removed copy of m with a centred moving mean `len` frames long. */
function minusMean(m, len) {
  const out = new Float64Array(m.length), h = len / 2;
  for (let i = 0; i < m.length; i++) {
    const a = Math.max(0, Math.round(i - h)), b = Math.min(m.length, Math.round(i + h) + 1);
    let s = 0; for (let j = a; j < b; j++) s += m[j];
    out[i] = m[i] - s / (b - a);
  }
  return out;
}

/**
 * Vibrato in frames [from, to) of one voiced stretch: the strongest period
 * between 3 and 10 Hz, found by autocorrelation of the curve minus a moving
 * median (which follows note changes and glides but not the vibrato); the
 * depth is then measured against a moving mean exactly one vibrato period
 * long, which takes out the vibrato and nothing else.
 */
function vibratoIn(curve, from, to) {
  const fps = curve.sampleRate / curve.hop;
  const m = Array.from(curve.hz.subarray(from, to), (f) => hzToMidi(f) * 100);
  const half = Math.round(0.16 * fps), dev = new Float64Array(m.length);
  for (let i = 0; i < m.length; i++) dev[i] = m[i] - median(m.slice(Math.max(0, i - half), i + half + 1));
  let e0 = 0;
  for (const v of dev) e0 += v * v;
  if (e0 <= 0) return null;
  const lagMin = Math.floor(fps / 10), lagMax = Math.ceil(fps / 3);
  let best = 0, bestR = 0;
  for (let lag = lagMin; lag <= lagMax && lag < dev.length / 2; lag++) {
    let r = 0;
    for (let i = 0; i + lag < dev.length; i++) r += dev[i] * dev[i + lag];
    r /= (e0 * (dev.length - lag)) / dev.length;
    if (r > bestR) { bestR = r; best = lag; }
  }
  if (bestR < 0.35 || !best) return null;
  const exact = minusMean(m, best), edge = Math.ceil(best / 2);
  let e = 0, cnt = 0;
  for (let i = edge; i < exact.length - edge; i++) { e += exact[i] * exact[i]; cnt++; }
  return { rate: fps / best, depth: Math.sqrt(e / Math.max(1, cnt)) * Math.SQRT2, regularity: bestR, t0: curve.t[from], t1: curve.t[to - 1] };
}

/**
 * The clearest vibrato in the line: every voiced stretch is read in windows
 * of about a second, and the most regular one wins. Returns { rate (Hz),
 * depth (cents, peak), regularity (0..1), t0, t1 } or null.
 */
export function vibrato(curve) {
  const fps = curve.sampleRate / curve.hop, win = Math.round(0.9 * fps), step = Math.round(0.25 * fps);
  let best = null;
  for (let k = 0; k < curve.hz.length;) {
    if (!(curve.hz[k] > 0)) { k++; continue; }
    let j = k; while (j < curve.hz.length && curve.hz[j] > 0) j++;
    if (j - k >= 0.6 * fps) {
      for (let a = k; a < j; a += step) {
        const b = Math.min(j, a + win);
        if (b - a < 0.6 * fps) break;
        const v = vibratoIn(curve, a, b);
        if (v && (!best || v.regularity > best.regularity)) best = v;
        if (b === j) break;
      }
    }
    k = j;
  }
  return best;
}

/** Lowest, highest and middle pitch of the voiced frames, in fractional MIDI. */
export function range(curve) {
  const ms = [];
  for (const f of curve.hz) if (f > 0) ms.push(hzToMidi(f));
  if (!ms.length) return null;
  ms.sort((a, b) => a - b);
  return { low: ms[Math.floor(ms.length * 0.02)], high: ms[Math.floor(ms.length * 0.98)], middle: ms[ms.length >> 1] };
}
