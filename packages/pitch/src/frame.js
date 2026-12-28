// SPDX-License-Identifier: CC0-1.0
/**
 * One frame's pitch, plain YIN with a threshold: what Fieldwork asks of a held note (packages/fieldwork's
 * analyze.js), on the same difference function the tracker uses (dsp.js's yinAnalyser). The tracker (track.js)
 * reads the same function at many thresholds and decodes a line; this reads one threshold, for one frame.
 */
import { yinAnalyser, parabola } from "./dsp.js";

const analysers = new Map();
function analyser(W, tauMax) {
  const key = `${W}:${tauMax}`;
  let a = analysers.get(key);
  if (!a) { a = yinAnalyser(W, tauMax); analysers.set(key, a); if (analysers.size > 16) analysers.delete(analysers.keys().next().value); }
  return a;
}

/**
 * The fundamental of x[start .. start+n), between fMin and fMax (Hz).
 * Returns { f0, clarity }: clarity is 1 − the dip of the normalised difference (1 = a clean period, near 0 =
 * noise); f0 is 0 when no dip passes the threshold.
 */
export function yin(x, start, n, sampleRate, { fMin = 40, fMax = 2000, threshold = 0.15 } = {}) {
  const W = n >> 1, tauMax = Math.min(W - 1, Math.floor(sampleRate / fMin)), tauMin = Math.max(2, Math.floor(sampleRate / fMax));
  const a = analyser(W, tauMax);
  a.run(x, start);
  const dn = a.dn;
  let tau = -1;
  for (let t = tauMin; t <= tauMax; t++) {
    if (dn[t] < threshold) { while (t + 1 <= tauMax && dn[t + 1] < dn[t]) t++; tau = t; break; }
  }
  if (tau < 0) {
    let best = tauMin;
    for (let t = tauMin; t <= tauMax; t++) if (dn[t] < dn[best]) best = t;
    return { f0: 0, clarity: Math.max(0, 1 - dn[best]) };
  }
  const better = tau > 1 && tau < tauMax ? tau + parabola(dn[tau - 1], dn[tau], dn[tau + 1]).offset : tau;
  return { f0: sampleRate / better, clarity: Math.max(0, 1 - dn[tau]) };
}
