// SPDX-License-Identifier: CC0-1.0
/**
 * The small signal tools Fieldwork listens with: an FFT, a Hann window and
 * decibels. Pitch (YIN, de Cheveigné and Kawahara, 2002) comes from the suite's
 * one pitch package, packages/pitch, which Trace tracks with too. Plain code, so
 * anyone reading it can follow what "listening" means here.
 */

export const db = (x) => 20 * Math.log10(Math.max(x, 1e-9));
export const fromDb = (d) => 10 ** (d / 20);
// hertz and MIDI numbers: the pitch package's, one definition for the suite
export { midiToHz, hzToMidi } from "../../pitch/src/dsp.js";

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
 * YIN for one frame: the suite's pitch package's (packages/pitch, Trace's tracker shared with Fieldwork), kept
 * here under its old name. Returns { f0, clarity }; f0 is 0 when nothing passes the threshold.
 */
export { yin } from "../../pitch/src/frame.js";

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
