// SPDX-License-Identifier: CC0-1.0
/**
 * Viterbi decoding of the line, in the log domain.
 *
 * States are (pitch bin, voiced or not), as in pYIN. From one frame to the
 * next the bin may move by at most J bins, with weights falling off in a
 * triangle, and the voiced flag stays with probability `stay`. Observations:
 * obs[k*bins + b] for voiced states (the candidates' probabilities), and one
 * value per frame for every unvoiced state.
 *
 * Returns Int32Array path: the bin per frame, or -1 where unvoiced.
 */
export function viterbi(obs, unvoicedObs, frames, bins, J, stay = 0.99) {
  const tri = new Float64Array(2 * J + 1);
  let s = 0;
  for (let d = -J; d <= J; d++) { tri[d + J] = J + 1 - Math.abs(d); s += tri[d + J]; }
  for (let i = 0; i < tri.length; i++) tri[i] = Math.log(tri[i] / s);
  const lStay = Math.log(stay), lSwitch = Math.log(1 - stay);
  const tiny = 1e-30;

  // delta for voiced (0..bins-1) and unvoiced (bins..2bins-1)
  let prev = new Float64Array(2 * bins), cur = new Float64Array(2 * bins);
  // back-pointers: 2 bytes per state per frame (bins stay well under 16 384)
  const back = 2 * bins < 32768 ? new Int16Array(frames * 2 * bins) : new Int32Array(frames * 2 * bins);
  for (let b = 0; b < bins; b++) {
    prev[b] = Math.log(obs[b] + tiny);
    prev[bins + b] = Math.log(unvoicedObs[0] + tiny);
  }
  for (let k = 1; k < frames; k++) {
    const lu = Math.log(unvoicedObs[k] + tiny), base = k * 2 * bins, ob = k * bins;
    for (let b = 0; b < bins; b++) {
      // best predecessor in each layer within the band
      let bestV = -Infinity, argV = b, bestU = -Infinity, argU = b;
      const lo = Math.max(0, b - J), hi = Math.min(bins - 1, b + J);
      for (let p = lo; p <= hi; p++) {
        const w = tri[p - b + J];
        const v = prev[p] + w, u = prev[bins + p] + w;
        if (v > bestV) { bestV = v; argV = p; }
        if (u > bestU) { bestU = u; argU = p; }
      }
      // into voiced b
      const vv = bestV + lStay, uv = bestU + lSwitch;
      if (vv >= uv) { cur[b] = vv; back[base + b] = argV; } else { cur[b] = uv; back[base + b] = bins + argU; }
      cur[b] += Math.log(obs[ob + b] + tiny);
      // into unvoiced b
      const uu = bestU + lStay, vu = bestV + lSwitch;
      if (uu >= vu) { cur[bins + b] = uu; back[base + bins + b] = bins + argU; } else { cur[bins + b] = vu; back[base + bins + b] = argV; }
      cur[bins + b] += lu;
    }
    const t = prev; prev = cur; cur = t;
  }
  let state = 0;
  for (let i = 1; i < 2 * bins; i++) if (prev[i] > prev[state]) state = i;
  const path = new Int32Array(frames);
  for (let k = frames - 1; k >= 0; k--) {
    path[k] = state < bins ? state : -1;
    if (k > 0) state = back[k * 2 * bins + state];
  }
  return path;
}
