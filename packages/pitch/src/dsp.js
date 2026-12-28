// SPDX-License-Identifier: CC0-1.0
/**
 * The suite's signal tools for pitch (Trace's, shared with Fieldwork since 2026-12-27): an FFT, the YIN
 * difference function and its cumulative mean normalised form (de Cheveigné and Kawahara, 2002), and
 * conversions between hertz, MIDI and cents. Plain code with no library, so a C++ port can follow it line by line.
 */

export const hzToMidi = (f) => 69 + 12 * Math.log2(f / 440);
export const midiToHz = (m) => 440 * 2 ** ((m - 69) / 12);
export const cents = (a, b) => 1200 * Math.log2(a / b);
export const db = (x) => 20 * Math.log10(Math.max(x, 1e-12));

/** In-place radix-2 complex FFT; re and im are Float64Arrays of one power-of-two length. */
export function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang), half = len >> 1;
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < half; k++) {
        const a = i + k, b = a + half;
        const xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr;
        re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
      }
    }
  }
}

/**
 * A reusable YIN analyser for frames of W + tauMax samples.
 * dn(start) fills and returns the cumulative mean normalised difference
 * dn[0..tauMax] of x[start .. start + W + tauMax), padding with zeros
 * outside x, and the frame's RMS over its first W samples.
 */
export function yinAnalyser(W, tauMax) {
  const n = W + tauMax + 1;
  let size = 1; while (size < n + W) size <<= 1;
  const ar = new Float64Array(size), ai = new Float64Array(size), br = new Float64Array(size), bi = new Float64Array(size);
  const frame = new Float64Array(n), cum = new Float64Array(n + 1);
  const d = new Float64Array(tauMax + 1), dn = new Float64Array(tauMax + 1);
  return {
    n, dn, d,
    run(x, start) {
      for (let i = 0; i < n; i++) { const j = start + i; frame[i] = j >= 0 && j < x.length ? x[j] : 0; }
      ar.fill(0); ai.fill(0); br.fill(0); bi.fill(0);
      for (let i = 0; i < W; i++) ar[i] = frame[i];
      for (let i = 0; i < n; i++) br[i] = frame[i];
      fft(ar, ai); fft(br, bi);
      // r(τ) = Σ_{i<W} x_i x_{i+τ}: conj(A)·B, then an inverse FFT by conjugating in and out
      for (let k = 0; k < size; k++) {
        const re = ar[k] * br[k] + ai[k] * bi[k], im = ar[k] * bi[k] - ai[k] * br[k];
        ar[k] = re; ai[k] = -im;
      }
      fft(ar, ai);
      for (let i = 0; i < n; i++) cum[i + 1] = cum[i] + frame[i] * frame[i];
      // d(τ) = Σ_{i<W} (x_i − x_{i+τ})² = e(0..W) + e(τ..τ+W) − 2 r(τ)
      d[0] = 0; dn[0] = 1;
      let run = 0;
      for (let tau = 1; tau <= tauMax; tau++) {
        d[tau] = Math.max(0, cum[W] + (cum[W + tau] - cum[tau]) - (2 * ar[tau]) / size);
        run += d[tau];
        dn[tau] = run > 0 ? (d[tau] * tau) / run : 1;
      }
      return Math.sqrt(cum[W] / W);
    },
  };
}

/** The vertex of the parabola through (−1, a), (0, b), (1, c): { offset, value }. */
export function parabola(a, b, c) {
  const den = a - 2 * b + c;
  if (!(den > 0)) return { offset: 0, value: b };
  const offset = Math.max(-1, Math.min(1, (0.5 * (a - c)) / den));
  return { offset, value: b - 0.25 * (a - c) * offset };
}

/** Median of numbers (a sorted copy). */
export function median(xs) {
  if (!xs.length) return NaN;
  const s = Float64Array.from(xs).sort(), m = s.length >> 1;
  return s.length & 1 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** A small seeded random generator (mulberry32), so test material replays exactly. */
export function seeded(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
