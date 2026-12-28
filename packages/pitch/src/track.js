// SPDX-License-Identifier: CC0-1.0
/**
 * One melodic line out of a recording, as a continuous pitch curve (the suite's tracker: Trace's, and
 * Fieldwork's through packages/pitch).
 *
 * Nothing here rounds to a scale. The curve keeps every scoop, glide, vibrato
 * and drift the musicker played, in hertz, at one point every few
 * milliseconds. It works in three passes:
 *
 * 1. **Candidates** (probabilistic YIN, after Mauch and Dixon's pYIN, 2014).
 *    Every hop, YIN's normalised difference is read at 100 thresholds, each
 *    weighted by a beta distribution, so each frame gets a few candidate
 *    periods with a probability each instead of one hard answer.
 * 2. **The line** (a hidden Markov model, decoded by Viterbi). States are
 *    pitch bins 10 cents apart, voiced or not. A line may move only so fast,
 *    and stays voiced or silent for a while, so the decoder picks the path
 *    through the candidates that sounds most like one musicker playing. The
 *    bins only steer the choice: each frame then keeps its own candidate's
 *    exact period, never the bin's centre.
 * 3. **Refinement.** YIN's window has to be long enough for the lowest note
 *    allowed, which smears a fast vibrato on a high note. So each voiced frame
 *    is measured again with a window of a few of its own periods, centred on
 *    the frame, and the period is read between samples from a parabola.
 *
 * Returns { sampleRate, hop, t, hz, prob, db, voiced } with one entry per
 * frame (hz is 0 where nothing is sounding).
 */

import { yinAnalyser, parabola, db as toDb, hzToMidi } from "./dsp.js";
import { viterbi } from "./viterbi.js";
import { salienceGrid } from "./salience.js";
import { applyHints, resolveHints } from "./hints.js";

/** Ranges for common sources (Hz). "any" covers a five-string bass to a whistle. */
export const PRESETS = {
  any: { fMin: 28, fMax: 2100 },
  voice: { fMin: 60, fMax: 1400 },
  bass: { fMin: 28, fMax: 600 },
  sax: { fMin: 50, fMax: 1300 },
  lead: { fMin: 40, fMax: 2600 },
};

export const DEFAULTS = {
  hopMs: 4,          // one point every 4 ms (250 a second)
  binCents: 10,      // the decoder's pitch grid (a guide only; output is not snapped to it)
  maxGlide: 40,      // fastest move the line may make, in octaves per second
  stayVoiced: 0.99,  // chance a frame stays voiced (or silent) from one hop to the next
  betaA: 2, betaB: 18, // the threshold prior (mean 0.1), as in pYIN's common setting
  floorDb: -65,      // quieter than this is silence
  rangeDb: 55,       // and so is anything this far under the loudest frame
  refine: true,
  refinePeriods: 3,  // the refinement window, in periods of the note itself
  refineHarmonics: 6, // low-pass the refinement to about this many harmonics (0: keep all)
  minRunMs: 20,      // voiced stretches shorter than this are dropped
  minRunProb: 0.1,   // and so are stretches whose median voicing probability is under this (noise)
  salience: 0.5,     // share of the pitch evidence taken from harmonic salience (salience.js), 0 to 1 (0: YIN alone)
  salienceSharpness: 4, // salience raised to this power before it is shared out
  salienceVeto: 4,   // and to this power when it reweights YIN's candidates
};

/** The settings a profile (learn.js) may carry. */
export const PROFILE_KEYS = ["fMin", "fMax", "salience", "salienceSharpness", "salienceVeto", "betaA", "betaB", "refineHarmonics", "minRunProb", "minRunMs", "rangeDb", "floorDb", "maxGlide"];
const pick = (o, keys) => Object.fromEntries(keys.filter((k) => typeof o[k] === "number").map((k) => [k, o[k]]));

export function thresholdPrior(a, b) {
  const w = new Float64Array(100);
  let sum = 0;
  for (let i = 0; i < 100; i++) { const s = (i + 1) / 100; w[i] = s ** (a - 1) * Math.max(0, 1 - s) ** (b - 1); sum += w[i]; }
  for (let i = 0; i < 100; i++) w[i] /= sum;
  return w;
}

/**
 * Candidates for one frame from its dn: [{ tau (fractional), p }], and the
 * frame's total voicing probability.
 */
export function candidates(dn, tauMin, tauMax, prior) {
  const troughs = [];
  for (let t = Math.max(tauMin, 2); t < tauMax; t++) {
    if (dn[t] < dn[t - 1] && dn[t] <= dn[t + 1]) {
      const v = parabola(dn[t - 1], dn[t], dn[t + 1]);
      troughs.push({ tau: t + v.offset, value: v.value, p: 0 });
    }
  }
  if (!troughs.length) return { list: [], voiced: 0 };
  let globalMin = 0;
  for (let i = 1; i < troughs.length; i++) if (troughs[i].value < troughs[globalMin].value) globalMin = i;
  let voiced = 0;
  for (let i = 0; i < 100; i++) {
    const s = (i + 1) / 100;
    let k = -1;
    for (let j = 0; j < troughs.length; j++) if (troughs[j].value < s) { k = j; break; }
    if (k >= 0) { troughs[k].p += prior[i]; voiced += prior[i]; }
    else { troughs[globalMin].p += prior[i] * 0.01; voiced += prior[i] * 0.01; }
  }
  return { list: troughs.filter((c) => c.p > 0), voiced };
}

/**
 * A second-order Butterworth low-pass run forwards then backwards over
 * x[from .. to), so it shifts nothing in time. Returns a new Float64Array.
 */
export function zeroPhaseLowpass(x, from, to, cutoff, sampleRate) {
  const n = to - from, y = new Float64Array(n);
  for (let i = 0; i < n; i++) { const j = from + i; y[i] = j >= 0 && j < x.length ? x[j] : 0; }
  if (!(cutoff < 0.45 * sampleRate)) return y;
  const w = Math.tan((Math.PI * cutoff) / sampleRate), q = Math.SQRT1_2;
  const norm = 1 / (1 + w / q + w * w);
  const b0 = w * w * norm, b1 = 2 * b0, b2 = b0, a1 = 2 * (w * w - 1) * norm, a2 = (1 - w / q + w * w) * norm;
  const pass = (start, end, step) => {
    let x1 = y[start], x2 = y[start], y1 = y[start], y2 = y[start];
    for (let i = start; i !== end; i += step) {
      const v = y[i], o = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      x2 = x1; x1 = v; y2 = y1; y1 = o; y[i] = o;
    }
  };
  pass(0, n, 1); pass(n - 1, -1, -1);
  return y;
}

/**
 * The period near T, measured again on a window of `periods` periods centred
 * on sample c: the normalised difference at whole lags around T, then a
 * parabola through the best three. With `harmonics`, the window is first
 * low-passed (both ways, so nothing moves in time) to keep about that many
 * harmonics, which keeps a stretched string's upper partials from pulling the
 * pitch sharp. Returns T unchanged if no clean dip is found near it.
 */
export function refinePeriod(x, c, T, sampleRate, periods = 4, maxW = Infinity, harmonics = 0) {
  const W = Math.round(Math.min(maxW, Math.max(periods * T, 0.005 * sampleRate)));
  const span = Math.max(3, Math.ceil(0.08 * T));
  const t0 = Math.round(T);
  if (t0 - span < 2) return T;
  const a = c - (W >> 1) - (t0 >> 1);
  const margin = harmonics ? Math.round(3 * T) : 0;
  const from = a - margin, to = a + W + t0 + span + 1 + margin;
  const seg = harmonics ? zeroPhaseLowpass(x, from, to, (harmonics + 0.5) * (sampleRate / T), sampleRate) : null;
  const at = seg ? (i) => seg[i - from] : (i) => (i >= 0 && i < x.length ? x[i] : 0);
  let e1 = 0;
  for (let i = 0; i < W; i++) { const p = at(a + i); e1 += p * p; }
  if (e1 <= 0) return T;
  const nd = (tau) => {
    let d = 0, e2 = 0;
    for (let i = 0; i < W; i++) { const p = at(a + i), q = at(a + i + tau); d += (p - q) * (p - q); e2 += q * q; }
    return d / (e1 + e2);
  };
  // coarse to fine: long periods are searched every few lags first, so the cost stays small
  const step = Math.max(1, Math.round(T / 120));
  let best = 0, bestV = Infinity;
  for (let k = -span; k <= span; k += step) { const v = nd(t0 + k); if (v < bestV) { bestV = v; best = k; } }
  const lo = Math.max(-span, best - step), hi = Math.min(span, best + step);
  const vals = new Map();
  for (let k = lo - 1; k <= hi + 1; k++) vals.set(k, k === best ? bestV : nd(t0 + k));
  for (let k = lo; k <= hi; k++) if (vals.get(k) < vals.get(best)) best = k;
  const a0 = vals.get(best - 1), b0 = vals.get(best), c0 = vals.get(best + 1);
  if (best <= -span || best >= span || b0 > a0 || b0 > c0) return T;
  const v = parabola(a0, b0, c0);
  return t0 + best + v.offset;
}

/**
 * Trace the pitch of a mono recording.
 * @param {Float32Array} x samples between -1 and 1
 * @param {number} sampleRate
 * @param {object} [opts] DEFAULTS, plus fMin and fMax (Hz) or a preset name
 */
export function track(x, sampleRate, opts = {}) {
  if (opts.hints?.some((h) => h.octave)) {
    const plain = track(x, sampleRate, { ...opts, hints: opts.hints.filter((h) => !h.octave) });
    return track(x, sampleRate, { ...opts, hints: resolveHints(opts.hints, plain) });
  }
  const prof = opts.profile ?? {};
  const o = { ...DEFAULTS, ...PRESETS[opts.preset ?? prof.preset ?? "any"], ...pick(prof, PROFILE_KEYS), ...opts };
  const hop = Math.max(1, Math.round((o.hopMs / 1000) * sampleRate));
  const tauMin = Math.max(2, Math.floor(sampleRate / o.fMax));
  const tauMax = Math.ceil(sampleRate / o.fMin);
  const W = tauMax; // the integration window holds the longest period allowed
  const yin = yinAnalyser(W, tauMax);
  const prior = thresholdPrior(o.betaA, o.betaB);
  const frames = Math.max(1, Math.ceil(x.length / hop));
  const half = yin.n >> 1;

  // 1. candidates
  const cands = new Array(frames), voicedP = new Float64Array(frames), level = new Float64Array(frames);
  for (let k = 0; k < frames; k++) {
    const c = k * hop, start = c - half;
    level[k] = toDb(yin.run(x, start));
    const { list, voiced } = candidates(yin.dn, tauMin, tauMax, prior);
    for (const cand of list) cand.hz = sampleRate / cand.tau;
    cands[k] = list; voicedP[k] = voiced;
  }

  // silence: too quiet to be heard is not voiced, whatever its shape
  let peak = -Infinity;
  for (let k = 0; k < frames; k++) peak = Math.max(peak, level[k]);
  const gate = Math.max(o.floorDb, peak - o.rangeDb);

  // 2. the line
  const bins = Math.floor((1200 * Math.log2(o.fMax / o.fMin)) / o.binCents) + 1;
  const binOf = (hz) => Math.round((1200 * Math.log2(hz / o.fMin)) / o.binCents);
  const obs = new Float32Array(frames * bins);
  const unvoicedObs = new Float32Array(frames);
  const sal = o.salience > 0 ? salienceGrid(x, sampleRate, { fMin: o.fMin, fMax: o.fMax, hop, binCents: o.binCents, bins, frames }).grid : null;
  for (let k = 0; k < frames; k++) {
    let total = 0;
    if (level[k] >= gate) {
      for (const cand of cands[k]) {
        const b = binOf(cand.hz);
        if (b >= 0 && b < bins) { obs[k * bins + b] += cand.p; total += cand.p; }
      }
      // salience: YIN's candidates reweighted by how much of the spectrum each explains (a common
      // subharmonic of two voices, or a drum's thump, explains little), then part of the evidence
      // spread as the spectrum says; the voiced total stays YIN's
      if (sal && total > 0) {
        const row = k * bins, a = o.salience, t1 = Math.min(total, 1);
        let wsum = 0;
        for (let b = 0; b < bins; b++) if (obs[row + b] > 0) { obs[row + b] *= 0.02 + sal[row + b] ** o.salienceVeto; wsum += obs[row + b]; }
        let sum = 0;
        for (let b = 0; b < bins; b++) sum += sal[row + b] ** o.salienceSharpness;
        // what the veto took away goes to the salience's share, so the voiced total is unchanged
        const share = sum > 0 ? a * Math.min(wsum, t1) + (t1 - Math.min(wsum, t1)) : 0, keep = sum > 0 ? 1 - a : t1 / Math.max(wsum, 1e-12);
        for (let b = 0; b < bins; b++) obs[row + b] = keep * obs[row + b] + (sum > 0 ? (share * sal[row + b] ** o.salienceSharpness) / sum : 0);
      }
    }
    total = Math.min(total, 1);
    unvoicedObs[k] = (1 - total) / bins;
  }
  // corrections (learn.js): where the musicker said what the line does, the evidence is bent to it
  if (o.hints?.length) applyHints(o.hints, { obs, unvoicedObs, frames, bins, hop, sampleRate, fMin: o.fMin, binCents: o.binCents, level, gate });
  const J = Math.max(1, Math.round((o.maxGlide * (hop / sampleRate) * 1200) / o.binCents));
  const path = viterbi(obs, unvoicedObs, frames, bins, J, o.stayVoiced);

  // 3. exact pitch, then refinement
  const hz = new Float32Array(frames), prob = new Float32Array(frames);
  for (let k = 0; k < frames; k++) {
    const b = path[k];
    if (b < 0) continue;
    const centre = o.fMin * 2 ** ((b * o.binCents) / 1200);
    let best = null, bestD = Infinity;
    for (const cand of cands[k]) {
      const d = Math.abs(1200 * Math.log2(cand.hz / centre));
      if (d < bestD) { bestD = d; best = cand; }
    }
    // no candidate there (the salience chose the bin): start from the bin itself
    let tau = best && bestD <= 2 * o.binCents ? best.tau : sampleRate / centre;
    if (o.refine) tau = refinePeriod(x, k * hop, tau, sampleRate, o.refinePeriods, 2 * W, o.refineHarmonics);
    hz[k] = sampleRate / tau;
    prob[k] = Math.min(1, voicedP[k]);
  }

  // drop voiced blips too short to be a note
  const minRun = Math.round((o.minRunMs / 1000) * sampleRate / hop);
  for (let k = 0; k < frames;) {
    if (hz[k] > 0) {
      let j = k; while (j < frames && hz[j] > 0) j++;
      const ps = Array.from(prob.subarray(k, j)).sort((a, b) => a - b);
      if (j - k < minRun || ps[ps.length >> 1] < o.minRunProb) for (let i = k; i < j; i++) { hz[i] = 0; prob[i] = 0; }
      k = j;
    } else k++;
  }

  const t = new Float64Array(frames);
  for (let k = 0; k < frames; k++) t[k] = (k * hop) / sampleRate;
  return { sampleRate, hop, fMin: o.fMin, fMax: o.fMax, t, hz, prob, db: Float32Array.from(level) };
}

/** The curve as fractional MIDI numbers (69 = A4 = 440 Hz), NaN where silent. */
export function asMidi(curve) {
  return Float64Array.from(curve.hz, (f) => (f > 0 ? hzToMidi(f) : NaN));
}

/** Voiced stretches: [{ start, end (frame indices, end exclusive), t0, t1 }]. */
export function runs(curve) {
  const out = [];
  const n = curve.hz.length;
  for (let k = 0; k < n;) {
    if (curve.hz[k] > 0) {
      let j = k; while (j < n && curve.hz[j] > 0) j++;
      out.push({ start: k, end: j, t0: curve.t[k], t1: curve.t[j - 1] });
      k = j;
    } else k++;
  }
  return out;
}
