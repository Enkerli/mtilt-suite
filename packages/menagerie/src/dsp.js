// SPDX-License-Identifier: CC0-1.0
/**
 * The building blocks every Menagerie engine shares: an envelope, a filter,
 * band-limited oscillators, a delay line, seeded noise, and wavetables built
 * from harmonic recipes. Plain code, so an engine reads as what it does.
 */

export const TAU = 2 * Math.PI;
export const midiToHz = (n) => 440 * 2 ** ((n - 69) / 12);
export const hzToMidi = (f) => 69 + 12 * Math.log2(f / 440);
export const db = (x) => 20 * Math.log10(Math.max(x, 1e-9));
export const fromDb = (d) => 10 ** (d / 20);
export const clamp = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
export const lerp = (a, b, t) => a + (b - a) * t;

/** A small, fast, seeded random source (xorshift32); `next()` is in [0, 1). */
export class Rng {
  constructor(seed = 1) { this.s = (seed >>> 0) || 0x9e3779b9; }
  nextU32() { let x = this.s; x ^= x << 13; x ^= x >>> 17; x ^= x << 5; this.s = x >>> 0; return this.s; }
  next() { return this.nextU32() / 4294967296; }
  /** White noise in [-1, 1). */
  noise() { return this.next() * 2 - 1; }
  /** A normal draw (Box-Muller). */
  gauss() { const u = Math.max(1e-12, this.next()), v = this.next(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); }
}

/**
 * Attack, decay, sustain, release, with exponential decay and release
 * (the way a capacitor discharges), times in seconds.
 */
export class Env {
  constructor(sr) { this.sr = sr; this.v = 0; this.stage = 0; this.set(0.005, 0.3, 0.7, 0.3); }
  set(a, d, s, r) {
    this.a = Math.max(1e-4, a); this.d = Math.max(1e-3, d); this.s = clamp(s, 0, 1); this.r = Math.max(1e-3, r);
    this.aInc = 1 / (this.a * this.sr);
    this.dK = Math.exp(-4.6 / (this.d * this.sr)); // -40 dB over d
    this.rK = Math.exp(-4.6 / (this.r * this.sr));
  }
  gate(on, retrigger = true) {
    if (on) { if (retrigger || this.stage === 0 || this.stage === 4) this.stage = 1; }
    else if (this.stage) this.stage = 4;
  }
  next() {
    switch (this.stage) {
      case 1: this.v += this.aInc; if (this.v >= 1) { this.v = 1; this.stage = 2; } break;
      case 2: this.v = this.s + (this.v - this.s) * this.dK; if (this.v - this.s < 1e-4) { this.v = this.s; this.stage = 3; } break;
      case 3: this.v = this.s; break;
      case 4: this.v *= this.rK; if (this.v < 1e-5) { this.v = 0; this.stage = 0; } break;
      default: this.v = 0;
    }
    return this.v;
  }
  get idle() { return this.stage === 0; }
}

/** A decay-only envelope: struck from a level, falling to -60 dB over t60 seconds. */
export class Decay {
  constructor(sr) { this.sr = sr; this.v = 0; this.k = 1; }
  set(t60) { this.k = Math.exp(-6.9 / (Math.max(1e-3, t60) * this.sr)); }
  strike(level = 1) { this.v = level; }
  next() { const v = this.v; this.v *= this.k; return v; }
}

/**
 * Cytomic's TPT state-variable filter (Andrew Simper): low, band and high
 * pass from one structure, stable under fast cutoff changes.
 */
export class Svf {
  constructor(sr) { this.sr = sr; this.ic1 = 0; this.ic2 = 0; this.set(1000, 0.2); }
  set(hz, res) {
    const f = clamp(hz, 10, this.sr * 0.45);
    const g = Math.tan((Math.PI * f) / this.sr), k = 2 - 2 * clamp(res, 0, 0.985);
    this.g = g; this.k = k; this.a1 = 1 / (1 + g * (g + k)); this.a2 = g * this.a1; this.a3 = g * this.a2;
  }
  /** Returns the low-pass; band and high are left in .bp and .hp. */
  run(x) {
    const v3 = x - this.ic2, v1 = this.a1 * this.ic1 + this.a2 * v3, v2 = this.ic2 + this.a2 * this.ic1 + this.a3 * v3;
    this.ic1 = 2 * v1 - this.ic1; this.ic2 = 2 * v2 - this.ic2;
    this.bp = v1; this.hp = x - this.k * v1 - v2;
    return v2;
  }
  reset() { this.ic1 = this.ic2 = 0; }
}

/** A one-pole low pass: y += c (x - y). */
export class OnePole {
  constructor() { this.y = 0; this.c = 1; }
  setHz(hz, sr) { this.c = 1 - Math.exp((-TAU * clamp(hz, 1, sr * 0.49)) / sr); }
  run(x) { this.y += this.c * (x - this.y); return this.y; }
}

/** PolyBLEP: the correction that rounds off a saw's jump so it doesn't alias much. */
export function blep(t, dt) {
  if (t < dt) { t /= dt; return t + t - t * t - 1; }
  if (t > 1 - dt) { t = (t - 1) / dt; return t * t + t + t + 1; }
  return 0;
}

/** A band-limited saw and pulse (and their mix) from one phase. */
export class BlepOsc {
  constructor() { this.ph = 0; this.tri = 0; }
  /** inc: cycles per sample; shape: 0 saw … 1 pulse; pw: pulse width. */
  next(inc, shape = 0, pw = 0.5) {
    const t = this.ph;
    let saw = 2 * t - 1 - blep(t, inc);
    let p2 = t + 1 - pw; if (p2 >= 1) p2 -= 1;
    let pulse = (t < pw ? 1 : -1) + blep(t, inc) - blep(p2, inc);
    this.ph += inc; if (this.ph >= 1) this.ph -= 1;
    return saw + (pulse - saw) * shape;
  }
}

/** A delay line with linear interpolation, for waveguides and plucked strings. */
export class Delay {
  constructor(maxSamples) { this.buf = new Float32Array(maxSamples + 4); this.w = 0; }
  write(x) { this.buf[this.w] = x; this.w = (this.w + 1) % this.buf.length; }
  /** Read `d` samples behind the last write (d may be fractional, at least 1). */
  read(d) {
    const n = this.buf.length;
    let r = this.w - d; while (r < 0) r += n;
    const i = Math.floor(r), f = r - i, a = this.buf[i % n], b = this.buf[(i + 1) % n];
    return a + (b - a) * f;
  }
  clear() { this.buf.fill(0); }
}

/** A first-order all-pass, for fine tuning a loop and for stiffness. */
export class AllPass1 {
  constructor() { this.x1 = 0; this.y1 = 0; this.a = 0; }
  setDelay(d) { this.a = (1 - d) / (1 + d); }
  run(x) { const y = this.a * x + this.x1 - this.a * this.y1; this.x1 = x; this.y1 = y; return y; }
}

// ── Wavetables ────────────────────────────────────────────────────────────────

export const TABLE_SIZE = 2048;
const MIP_LEVELS = 11; // top harmonic halves per level: 1024, 512, … 1

/**
 * A single-cycle wave held as its harmonic recipe and built once per octave
 * with only the harmonics that fit, so it plays without aliasing at any pitch.
 * @param {number[]} amps harmonic amplitudes (index 0 = fundamental)
 * @param {number[]} [phases]
 */
export function buildTable(amps, phases = null, name = "") {
  const levels = [], N = TABLE_SIZE;
  for (let L = 0; L < MIP_LEVELS; L++) {
    const maxH = Math.max(1, Math.floor(N / 2 / 2 ** L));
    // the spectrum of sum a_k sin(2 pi k i / N + ph_k), then one inverse FFT
    const re = new Float64Array(N), im = new Float64Array(N);
    for (let h = 0; h < Math.min(amps.length, maxH, N / 2 - 1); h++) {
      const a = amps[h]; if (!a) continue;
      const ph = phases ? phases[h] : 0, k = h + 1;
      re[k] = (a / 2) * Math.sin(ph); im[k] = -(a / 2) * Math.cos(ph);
      re[N - k] = re[k]; im[N - k] = -im[k];
    }
    for (let i = 0; i < N; i++) im[i] = -im[i];
    fft(re, im); // conj(FFT(conj(X))) = N * IFFT(X); only the real part is needed
    const t = new Float32Array(N + 1);
    let peak = 0; for (let i = 0; i < N; i++) { t[i] = re[i]; peak = Math.max(peak, Math.abs(re[i])); }
    if (peak > 0) for (let i = 0; i < N; i++) t[i] /= peak;
    t[N] = t[0];
    levels.push(t);
  }
  return { name, amps: amps.slice(), levels };
}

/** In-place radix-2 complex FFT (re, im: Float64Array of a power-of-two length). */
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

/** The level whose harmonics all fit below Nyquist at this increment (cycles per sample). */
export function mipFor(inc) {
  const maxH = 0.5 / Math.max(inc, 1e-9);
  let L = 0; while (L < MIP_LEVELS - 1 && TABLE_SIZE / 2 / 2 ** L > maxH) L++;
  return L;
}

/** Read a table at phase ph (0–1). */
export function readTable(table, L, ph) {
  const t = table.levels[L], x = ph * TABLE_SIZE, i = Math.floor(x), f = x - i;
  return t[i] + (t[i + 1] - t[i]) * f;
}

/** A recorded single cycle (any length) turned into a band-limitable table, by its DFT. */
export function tableFromCycle(cycle, name = "cycle", maxHarm = 256) {
  const n = cycle.length, H = Math.min(maxHarm, Math.floor(n / 2));
  const amps = [], phases = [];
  for (let k = 1; k <= H; k++) {
    let re = 0, im = 0;
    for (let i = 0; i < n; i++) { const a = (TAU * k * i) / n; re += cycle[i] * Math.cos(a); im -= cycle[i] * Math.sin(a); }
    amps.push((2 * Math.hypot(re, im)) / n); phases.push(Math.atan2(im, re) + Math.PI / 2);
  }
  return buildTable(amps, phases, name);
}

/**
 * The built-in bank: sixteen waves from harmonic recipes, ordered roughly from
 * dark to bright, so a position sweep reads as "opening up". All made here,
 * so they are CC0 with the rest of the code.
 */
function recipes() {
  const H = 256, r = [];
  const make = (name, f) => r.push({ name, amps: Array.from({ length: H }, (_, i) => f(i + 1)) });
  make("sine", (k) => (k === 1 ? 1 : 0));
  make("soft", (k) => (k <= 4 ? 1 / k ** 2 : 0));
  make("triangle", (k) => (k % 2 ? 1 / k ** 2 : 0));
  make("flute", (k) => (k === 1 ? 1 : k === 2 ? 0.35 : k === 3 ? 0.18 : k <= 8 ? 0.04 / k : 0));
  make("organ", (k) => ({ 1: 1, 2: 0.7, 3: 0.5, 4: 0.4, 6: 0.25, 8: 0.3, 16: 0.12 })[k] ?? 0);
  make("hollow", (k) => (k % 2 ? 1 / k : 0.08 / k));
  make("clarinet", (k) => (k % 2 ? 1 / k ** 0.9 : 0.02) * Math.exp(-k / 20));
  make("vowel ah", (k) => Math.exp(-(((k * 110 - 700) / 260) ** 2)) + 0.6 * Math.exp(-(((k * 110 - 1150) / 300) ** 2)) + 0.2 / k);
  make("vowel ee", (k) => Math.exp(-(((k * 110 - 300) / 120) ** 2)) + 0.5 * Math.exp(-(((k * 110 - 2300) / 400) ** 2)) + 0.1 / k);
  make("saw", (k) => 1 / k);
  make("square", (k) => (k % 2 ? 1 / k : 0));
  make("pulse 25", (k) => Math.abs(Math.sin((Math.PI * k) / 4)) / k);
  make("nasal", (k) => (1 / k) * (1 + 2 * Math.exp(-(((k - 7) / 2.5) ** 2))));
  make("reed", (k) => (1 / k ** 0.7) * (k % 3 === 0 ? 0.4 : 1));
  make("glass", (k) => (k === 1 ? 1 : k % 5 === 0 ? 0.5 / Math.sqrt(k) : k % 7 === 0 ? 0.35 / Math.sqrt(k) : 0));
  make("buzz", (k) => 1 / k ** 0.5);
  return r;
}

let bankCache = null;
/** The built-in tables, built once. */
export function builtinTables() {
  if (!bankCache) bankCache = recipes().map((x) => buildTable(x.amps, null, x.name));
  return bankCache;
}
export const TABLE_NAMES = recipes().map((x) => x.name);

/** Equal-power crossfade gains for t in 0–1. */
export function xfade(t) { const a = clamp(t, 0, 1) * (Math.PI / 2); return [Math.cos(a), Math.sin(a)]; }
