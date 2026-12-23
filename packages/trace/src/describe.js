// SPDX-License-Identifier: CC0-1.0
/**
 * Words and numbers about a traced line: its vibrato, its range, its
 * glides. Descriptions only: nothing here changes the curve.
 */
import { hzToMidi } from "./dsp.js";

/**
 * The vibrato in the longest voiced stretch (or in frames [from, to)): the
 * curve minus a slow trend (a half-second moving mean), then the strongest
 * period between 3 and 10 Hz by autocorrelation; the depth is measured
 * against a moving mean exactly one vibrato period long, which removes the
 * vibrato from the trend and nothing else. Returns { rate (Hz),
 * depth (cents, peak), regularity (0..1) } or null when none is clear.
 */
export function vibrato(curve, from = -1, to = -1) {
  if (from < 0) {
    let best = [0, 0];
    for (let k = 0; k < curve.hz.length;) {
      if (curve.hz[k] > 0) { let j = k; while (j < curve.hz.length && curve.hz[j] > 0) j++; if (j - k > best[1] - best[0]) best = [k, j]; k = j; } else k++;
    }
    [from, to] = best;
  }
  const fps = curve.sampleRate / curve.hop;
  if ((to - from) / fps < 0.6) return null;
  const m = Array.from(curve.hz.subarray(from, to), (f) => hzToMidi(f) * 100);
  const detrend = (len) => {
    const out = new Float64Array(m.length), h = len / 2;
    for (let i = 0; i < m.length; i++) {
      const a = Math.max(0, Math.round(i - h)), b = Math.min(m.length, Math.round(i + h) + 1);
      let s = 0; for (let j = a; j < b; j++) s += m[j];
      out[i] = m[i] - s / (b - a);
    }
    return out;
  };
  const dev = detrend(0.5 * fps);
  const lagMin = Math.floor(fps / 10), lagMax = Math.ceil(fps / 3);
  let e0 = 0;
  for (const v of dev) e0 += v * v;
  if (e0 <= 0) return null;
  let best = 0, bestR = 0;
  for (let lag = lagMin; lag <= lagMax && lag < dev.length / 2; lag++) {
    let r = 0;
    for (let i = 0; i + lag < dev.length; i++) r += dev[i] * dev[i + lag];
    r /= e0 * (dev.length - lag) / dev.length;
    if (r > bestR) { bestR = r; best = lag; }
  }
  if (bestR < 0.3) return null;
  const exact = detrend(best), edge = Math.ceil(best / 2);
  let e = 0, cnt = 0;
  for (let i = edge; i < exact.length - edge; i++) { e += exact[i] * exact[i]; cnt++; }
  const rms = Math.sqrt(e / Math.max(1, cnt));
  return { rate: fps / best, depth: rms * Math.SQRT2, regularity: bestR };
}

/** Lowest, highest and middle pitch of the voiced frames, in fractional MIDI. */
export function range(curve) {
  const ms = [];
  for (const f of curve.hz) if (f > 0) ms.push(hzToMidi(f));
  if (!ms.length) return null;
  ms.sort((a, b) => a - b);
  return { low: ms[Math.floor(ms.length * 0.02)], high: ms[Math.floor(ms.length * 0.98)], middle: ms[ms.length >> 1] };
}
