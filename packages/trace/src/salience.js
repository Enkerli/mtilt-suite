// SPDX-License-Identifier: CC0-1.0
/**
 * Harmonic salience on the decoder's pitch grid: how much of each frame's
 * spectrum a fundamental at each bin would explain (after Klapuri, 2006).
 *
 * YIN, which gives the tracker its candidates, looks for a repeating period.
 * When a second voice joins the line, or drums play under it, the period that
 * repeats best can be neither voice's: a common subharmonic, a drum's thump.
 * Salience looks at the spectrum instead: a fundamental earns credit for every
 * harmonic it has (weighted (f0 + 27) / (h f0 + 320), so an octave below gets
 * credit for only half of them and a subharmonic for few), on a whitened
 * spectrum, so a broadband hit lifts every bin alike. track() lets it share
 * the line's pitch evidence with YIN (opts.salience).
 *
 * Returns Float32Array frames × bins, each frame's values from 0 to 1 (1 at
 * the frame's most salient bin), and the window it used.
 */
import { fft } from "./dsp.js";

const COMPRESS = 0.5; // magnitude to this power: loud enough to tell a lead from a softer second voice, flat enough for weak harmonics

export function salienceGrid(x, sampleRate, { fMin, fMax, hop, binCents, bins, frames, maxHz = 5000, maxHarmonics = 20 }) {
  let n = 1; while (n < Math.min(8192, (2.5 / fMin) * sampleRate)) n <<= 1;
  const N = 2 * n, w = Float64Array.from({ length: n }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n));
  const re = new Float64Array(N), im = new Float64Array(N), Y = new Float32Array(N / 2), env = new Float32Array(N / 2);
  const binHz = sampleRate / N, out = new Float32Array(frames * bins);
  const grid = Float64Array.from({ length: bins }, (_, b) => fMin * 2 ** ((b * binCents) / 1200));
  // per bin: the harmonics' FFT ranges and weights, worked out once
  const plan = Array.from(grid, (f0) => {
    const hs = [];
    for (let h = 1; h <= maxHarmonics && h * f0 <= Math.min(maxHz, 0.45 * sampleRate); h++) {
      const lo = Math.max(1, Math.floor((h * f0 * 0.988) / binHz)), hi = Math.min(N / 2 - 1, Math.ceil((h * f0 * 1.012) / binHz));
      hs.push(lo, hi, (f0 + 27) / (h * f0 + 320));
    }
    return Float64Array.from(hs);
  });
  const smooth = Math.max(2, Math.round(120 / binHz)); // whitening: ±120 Hz
  for (let k = 0; k < frames; k++) {
    re.fill(0); im.fill(0);
    const c = k * hop - (n >> 1);
    let e = 0;
    for (let i = 0; i < n; i++) { const j = c + i; const v = j >= 0 && j < x.length ? x[j] : 0; re[i] = v * w[i]; e += v * v; }
    if (e < 1e-12) continue;
    fft(re, im);
    for (let b = 0; b < N / 2; b++) Y[b] = Math.hypot(re[b], im[b]) ** COMPRESS;
    // a running mean as the spectral envelope (prefix sums)
    let acc = 0; const pre = new Float64Array(N / 2 + 1);
    for (let b = 0; b < N / 2; b++) { acc += Y[b]; pre[b + 1] = acc; }
    for (let b = 0; b < N / 2; b++) { const lo = Math.max(0, b - smooth), hi = Math.min(N / 2, b + smooth + 1); env[b] = (pre[hi] - pre[lo]) / (hi - lo); }
    for (let b = 0; b < N / 2; b++) Y[b] = Math.max(0, Y[b] - env[b]); // what stands above the envelope
    let top = 0;
    const row = k * bins;
    for (let g = 0; g < bins; g++) {
      const hs = plan[g];
      let s = 0;
      for (let i = 0; i < hs.length; i += 3) {
        let m = 0;
        for (let b = hs[i]; b <= hs[i + 1]; b++) if (Y[b] > m) m = Y[b];
        s += m * hs[i + 2];
      }
      out[row + g] = s; if (s > top) top = s;
    }
    if (top > 0) for (let g = 0; g < bins; g++) out[row + g] /= top;
  }
  return { grid: out, window: n };
}
