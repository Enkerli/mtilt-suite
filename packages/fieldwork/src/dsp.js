// SPDX-License-Identifier: CC0-1.0
/**
 * The small signal tools Fieldwork listens with: an FFT, a Hann window, YIN
 * pitch (de Cheveigné and Kawahara, 2002) and decibels. Plain code, so anyone
 * reading it can follow what "listening" means here.
 */

export const db = (x) => 20 * Math.log10(Math.max(x, 1e-9));
export const fromDb = (d) => 10 ** (d / 20);
export const midiToHz = (n) => 440 * 2 ** ((n - 69) / 12);
export const hzToMidi = (f) => 69 + 12 * Math.log2(f / 440);

const windows = new Map();
/** A Hann window of length n (cached). */
export function hann(n) {
  let w = windows.get(n);
  if (!w) {
    w = new Float32Array(n);
    for (let i = 0; i < n; i++) w[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n);
    windows.set(n, w);
  }
  return w;
}

/** In-place radix-2 complex FFT. re, im: Float64Array of a power-of-two length. */
export function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const a = i + k, b = a + len / 2;
        const xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr;
        re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
      }
    }
  }
}

/**
 * Magnitude spectrum of x[start .. start+n) under a Hann window, scaled so a
 * sine of amplitude A shows a peak of about A. Returns n/2+1 bins.
 */
export function spectrum(x, start, n) {
  const w = hann(n), re = new Float64Array(n), im = new Float64Array(n);
  let wsum = 0;
  for (let i = 0; i < n; i++) { const j = start + i; re[i] = (j >= 0 && j < x.length ? x[j] : 0) * w[i]; wsum += w[i]; }
  fft(re, im);
  const mag = new Float32Array(n / 2 + 1);
  for (let k = 0; k <= n / 2; k++) mag[k] = (2 * Math.hypot(re[k], im[k])) / wsum;
  return mag;
}

/**
 * YIN: the fundamental of x[start .. start+n), between fMin and fMax.
 * Returns { f0, clarity } where clarity is 1 − the dip of the normalised
 * difference (1 = a clean period, near 0 = noise). f0 is 0 when nothing
 * passes the threshold.
 */
export function yin(x, start, n, sampleRate, { fMin = 40, fMax = 2000, threshold = 0.15 } = {}) {
  const W = n >> 1, tauMax = Math.min(W - 1, Math.floor(sampleRate / fMin)), tauMin = Math.max(2, Math.floor(sampleRate / fMax));
  // The difference function d(τ) = Σ_{i<W} (x_i − x_{i+τ})² = e(0..W) + e(τ..τ+W) − 2 r(τ), with r the
  // correlation of the first half against the whole frame, computed through one pair of FFTs.
  let size = 1; while (size < n * 2) size <<= 1;
  const ar = new Float64Array(size), ai = new Float64Array(size), br = new Float64Array(size), bi = new Float64Array(size);
  const frame = new Float64Array(n);
  for (let i = 0; i < n; i++) { const j = start + i; frame[i] = j >= 0 && j < x.length ? x[j] : 0; }
  for (let i = 0; i < W; i++) ar[i] = frame[i];
  for (let i = 0; i < n; i++) br[i] = frame[i];
  fft(ar, ai); fft(br, bi);
  // conj(A)·B, then an inverse FFT (by conjugating in and out)
  for (let k = 0; k < size; k++) {
    const re = ar[k] * br[k] + ai[k] * bi[k], im = ar[k] * bi[k] - ai[k] * br[k];
    ar[k] = re; ai[k] = -im;
  }
  fft(ar, ai);
  const cum = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) cum[i + 1] = cum[i] + frame[i] * frame[i];
  const d = new Float64Array(tauMax + 1);
  for (let tau = 1; tau <= tauMax; tau++) {
    const rw = ar[tau] / size;
    d[tau] = Math.max(0, cum[W] + (cum[W + tau] - cum[tau]) - 2 * rw);
  }
  // cumulative mean normalised difference
  const dn = new Float64Array(tauMax + 1); dn[0] = 1;
  let run = 0;
  for (let tau = 1; tau <= tauMax; tau++) { run += d[tau]; dn[tau] = run > 0 ? (d[tau] * tau) / run : 1; }
  let tau = -1;
  for (let t = tauMin; t <= tauMax; t++) {
    if (dn[t] < threshold) { while (t + 1 <= tauMax && dn[t + 1] < dn[t]) t++; tau = t; break; }
  }
  if (tau < 0) {
    let best = tauMin;
    for (let t = tauMin; t <= tauMax; t++) if (dn[t] < dn[best]) best = t;
    return { f0: 0, clarity: Math.max(0, 1 - dn[best]) };
  }
  // parabolic interpolation around the dip
  let better = tau;
  if (tau > 1 && tau < tauMax) {
    const a = dn[tau - 1], b = dn[tau], c = dn[tau + 1], den = a - 2 * b + c;
    if (den !== 0) better = tau + (0.5 * (a - c)) / den;
  }
  return { f0: sampleRate / better, clarity: Math.max(0, 1 - dn[tau]) };
}

/** Median of a list of numbers (copy sorted). */
export function median(xs) {
  if (!xs.length) return NaN;
  const s = [...xs].sort((a, b) => a - b), m = s.length >> 1;
  return s.length & 1 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** Least-squares line through (x, y): { slope, intercept, r2 }. */
export function fitLine(xs, ys) {
  const n = xs.length;
  if (n < 2) return { slope: 0, intercept: n ? ys[0] : 0, r2: 0 };
  let sx = 0, sy = 0, sxx = 0, sxy = 0, syy = 0;
  for (let i = 0; i < n; i++) { sx += xs[i]; sy += ys[i]; sxx += xs[i] * xs[i]; sxy += xs[i] * ys[i]; syy += ys[i] * ys[i]; }
  const den = n * sxx - sx * sx;
  if (den === 0) return { slope: 0, intercept: sy / n, r2: 0 };
  const slope = (n * sxy - sx * sy) / den, intercept = (sy - slope * sx) / n;
  const vy = n * syy - sy * sy;
  const r2 = vy > 0 ? ((n * sxy - sx * sy) ** 2) / (den * vy) : 0;
  return { slope, intercept, r2 };
}

/** A tiny seeded random generator (mulberry32), so renders replay exactly. */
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
