// SPDX-License-Identifier: CC0-1.0
/**
 * Several lines at once: a first experiment toward tracing each voice of an
 * ensemble (docs/TRACE.md, "Next: several voices").
 *
 * 1. **Pitches per frame** (after Klapuri, 2006). A long-window spectrum,
 *    compressed, is searched for the fundamental whose harmonics add up to
 *    the most; that voice's harmonics are then taken out of the spectrum, as
 *    far as a smooth envelope of its own harmonics says they belong to it, and
 *    the search runs again, up to a few candidates a frame.
 * 2. **Voices through them.** With the number of voices given and the voices
 *    kept in register order (bass lowest, soprano highest, as an ensemble
 *    mostly sings), a Viterbi search picks, frame by frame, which candidate
 *    each voice takes, paying for jumps, so each voice follows its own line.
 * 3. **Each voice's pitch, refined.** Every harmonic of a voice that no other
 *    voice shares is read between bins (a parabola on the log spectrum) and
 *    divided by its number; the median of those is the voice's pitch.
 *
 * Returns { voices: [curve, …] } from lowest to highest, each in track()'s
 * form (t, hz, prob, db), so every export works on each voice.
 */

import { fft, hzToMidi } from "./dsp.js";

const hann = (n) => Float64Array.from({ length: n }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n));

export const POLY_DEFAULTS = {
  voices: 4,
  fMin: 55, fMax: 1100,
  hopMs: 10,
  windowMs: 90,
  harmonics: 12,     // harmonics read when refining a voice
  gridCents: 5,      // the search grid (each voice's pitch is then refined from its harmonics)
  maxHz: 5000,       // harmonics summed up to this frequency when looking for pitches
  candidates: 6,     // pitches looked for per frame, before voices are assigned
  jumpCents: 250,    // a voice's typical largest move from one frame to the next
  floorDb: -60,
};

/** Magnitude spectra (compressed by a square root), one per hop. */
function spectra(x, sr, o) {
  let n = 1; while (n < (o.windowMs / 1000) * sr) n <<= 1;
  const N = n * 2, w = hann(n), hop = Math.round((o.hopMs / 1000) * sr);
  const frames = Math.ceil(x.length / hop), out = [], level = new Float64Array(frames);
  const re = new Float64Array(N), im = new Float64Array(N);
  let wsum = 0; for (const v of w) wsum += v;
  for (let k = 0; k < frames; k++) {
    re.fill(0); im.fill(0);
    const c = k * hop - (n >> 1);
    let e = 0;
    for (let i = 0; i < n; i++) { const j = c + i; const v = j >= 0 && j < x.length ? x[j] : 0; re[i] = v * w[i]; e += v * v; }
    level[k] = 10 * Math.log10(Math.max(e / n, 1e-24));
    fft(re, im);
    const mag = new Float32Array(N / 2);
    for (let b = 0; b < N / 2; b++) mag[b] = (2 * Math.hypot(re[b], im[b])) / wsum;
    out.push(mag);
  }
  return { mags: out, level, hop, N, binHz: sr / N };
}

/** The spectral peak near hz (within ±tol, as a fraction): { bin (fractional), mag, hz }. */
function peakNear(mag, binHz, hz, tol = 0.03) {
  const lo = Math.max(1, Math.floor((hz * (1 - tol)) / binHz)), hi = Math.min(mag.length - 2, Math.ceil((hz * (1 + tol)) / binHz));
  if (hi < lo) return null;
  let b = lo;
  for (let i = lo; i <= hi; i++) if (mag[i] > mag[b]) b = i;
  const a = Math.log(mag[b - 1] + 1e-12), m = Math.log(mag[b] + 1e-12), c = Math.log(mag[b + 1] + 1e-12);
  const den = a - 2 * m + c;
  const off = den < 0 ? Math.max(-0.5, Math.min(0.5, (0.5 * (a - c)) / den)) : 0;
  return { bin: b + off, mag: mag[b], hz: (b + off) * binHz, at: b };
}

/** Up to `count` fundamentals in one spectrum, by harmonic summation and cancellation. */
export function pitchesIn(magIn, binHz, o, grid) {
  const mag = Float32Array.from(magIn, Math.sqrt);
  const found = [];
  for (let iter = 0; iter < o.candidates; iter++) {
    let best = -1, bestS = 0;
    for (let g = 0; g < grid.length; g++) {
      const f0 = grid[g];
      let s = 0;
      // Klapuri's weights: (f0 + 27) / (h f0 + 320), every harmonic up to 5 kHz, so a fundamental
      // gets credit for all its harmonics and an octave above it for only half of them
      for (let h = 1; h * f0 <= o.maxHz; h++) {
        const p = peakNear(mag, binHz, h * f0, 0.012);
        if (p) s += (p.mag * (f0 + 27)) / (h * f0 + 320);
      }
      if (s > bestS) { bestS = s; best = g; }
    }
    if (best < 0 || (found.length && bestS < 0.12 * found[0].salience)) break;
    const f0 = grid[best];
    found.push({ hz: f0, salience: bestS });
    // take out what belongs to it: each harmonic down to the smooth envelope of its neighbours
    const amps = [];
    const Hc = Math.floor(o.maxHz / f0);
    for (let h = 1; h <= Hc; h++) { const p = peakNear(mag, binHz, h * f0, 0.012); amps.push(p); }
    for (let h = 1; h <= Hc; h++) {
      const p = amps[h - 1];
      if (!p) continue;
      // what its neighbours say this harmonic should be; the rest belongs to another voice
      const nb = [amps[h - 2], amps[h]].filter(Boolean).map((q) => q.mag);
      const env = nb.length ? nb.reduce((s, v) => s + v, 0) / nb.length : p.mag;
      const take = Math.min(p.mag, 1.1 * env);
      for (let b = Math.max(0, p.at - 3); b <= Math.min(mag.length - 1, p.at + 3); b++) mag[b] = Math.max(0, mag[b] - take * (mag[b] / Math.max(p.mag, 1e-12)));
    }
  }
  return found;
}

/**
 * Assign candidates to voices, frame by frame, in register order, by Viterbi.
 * cands[k] = [{ hz, salience }] sorted low to high. Returns per frame an array
 * of V hz values (0 where a voice is not found).
 */
export function assign(cands, V, jumpCents, { beam = 400, missing: missCost = 6, leapCap = Infinity } = {}) {
  // states: V-tuples of candidate indices, strictly increasing, or -1 (missing) for a voice
  const statesOf = (n) => {
    const out = [];
    const rec = (v, from, cur) => {
      if (v === V) { out.push(cur.slice()); return; }
      cur.push(-1); rec(v + 1, from, cur); cur.pop();
      for (let i = from; i < n; i++) { cur.push(i); rec(v + 1, i + 1, cur); cur.pop(); }
    };
    rec(0, 0, []);
    return out;
  };
  const frames = cands.length;
  const S = cands.map((c) => statesOf(c.length));
  const score = (k, st) => {
    let s = 0, missing = 0;
    for (const i of st) if (i < 0) missing++; else s += Math.log(cands[k][i].salience + 1e-6);
    return s - missing * missCost;
  };
  const move = (a, b) => { // cost of going from hz a to hz b for one voice
    if (!a && !b) return 0;
    if (!a || !b) return 2.5;
    const c = Math.abs(1200 * Math.log2(b / a));
    return Math.min(leapCap, (c / jumpCents) ** 2);
  };
  let prev = S[0].map((st) => score(0, st));
  const back = [];
  for (let k = 1; k < frames; k++) {
    const cur = new Float64Array(S[k].length), bk = new Int32Array(S[k].length);
    for (let j = 0; j < S[k].length; j++) {
      const st = S[k][j], own = score(k, st);
      let best = -Infinity, arg = 0;
      for (let i = 0; i < S[k - 1].length; i++) {
        if (prev[i] === -Infinity) continue;
        const ps = S[k - 1][i];
        let c = prev[i];
        for (let v = 0; v < V; v++) c -= move(ps[v] < 0 ? 0 : cands[k - 1][ps[v]].hz, st[v] < 0 ? 0 : cands[k][st[v]].hz);
        if (c > best) { best = c; arg = i; }
      }
      cur[j] = best + own; bk[j] = arg;
    }
    // a beam: only the best few hundred states carry on (five voices among seven pitches are thousands)
    if (cur.length > beam) { const cut = Float64Array.from(cur).sort()[cur.length - beam]; for (let j = 0; j < cur.length; j++) if (cur[j] < cut) cur[j] = -Infinity; }
    back.push(bk); prev = Array.from(cur);
  }
  let j = 0; for (let i = 1; i < prev.length; i++) if (prev[i] > prev[j]) j = i;
  const out = new Array(frames);
  for (let k = frames - 1; k >= 0; k--) {
    const st = S[k][j];
    out[k] = st.map((i) => (i < 0 ? 0 : cands[k][i].hz));
    if (k > 0) j = back[k - 1][j];
  }
  return out;
}

/** A voice's pitch read from its own harmonics, leaving out those another voice shares. */
function refineVoice(mag, binHz, hz, others, H) {
  const ests = [];
  for (let h = 1; h <= H; h++) {
    const target = h * hz;
    if (target > binHz * mag.length * 0.9) break;
    if (others.some((o) => { for (let g = 1; g <= H; g++) if (Math.abs(1200 * Math.log2((g * o) / target)) < 40) return true; return false; })) continue;
    const p = peakNear(mag, binHz, target, 0.01);
    if (p) ests.push({ f0: p.hz / h, w: p.mag });
  }
  if (!ests.length) return hz;
  ests.sort((a, b) => a.f0 - b.f0);
  const total = ests.reduce((s, e) => s + e.w, 0);
  let acc = 0;
  for (const e of ests) { acc += e.w; if (acc >= total / 2) return Math.abs(1200 * Math.log2(e.f0 / hz)) < 30 ? e.f0 : hz; }
  return hz;
}

/** Trace several voices at once. */
export function trackPoly(x, sampleRate, opts = {}) {
  const o = { ...POLY_DEFAULTS, ...opts };
  const { mags, level, hop, binHz } = spectra(x, sampleRate, o);
  const grid = [];
  for (let c = 0; ; c += o.gridCents) { const f = o.fMin * 2 ** (c / 1200); if (f > o.fMax) break; grid.push(f); }
  let peak = -Infinity; for (const l of level) peak = Math.max(peak, l);
  const gate = Math.max(o.floorDb, peak - 50);
  const cands = mags.map((m, k) => (level[k] < gate ? [] : pitchesIn(m, binHz, o, grid).sort((a, b) => a.hz - b.hz)));
  const paths = assign(cands, o.voices, o.jumpCents);
  const frames = mags.length;
  const voices = Array.from({ length: o.voices }, () => ({ sampleRate, hop, fMin: o.fMin, fMax: o.fMax, t: new Float64Array(frames), hz: new Float32Array(frames), prob: new Float32Array(frames), db: Float32Array.from(level) }));
  for (let k = 0; k < frames; k++) {
    const row = paths[k];
    for (let v = 0; v < o.voices; v++) {
      voices[v].t[k] = (k * hop) / sampleRate;
      if (!row[v]) continue;
      const others = row.filter((h, i) => i !== v && h > 0);
      voices[v].hz[k] = refineVoice(mags[k], binHz, row[v], others, o.harmonics);
      voices[v].prob[k] = 1;
    }
  }
  return { voices };
}

export { hzToMidi };
