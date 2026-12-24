// SPDX-License-Identifier: CC0-1.0
/**
 * A small learned judge for the ensemble tracker's candidates.
 *
 * The lines that ensemble.js finds hold the voices' pitches most of the time, but also leftover harmonics of
 * a voice (three and five times its pitch, on a reed) and strays; which pitches are voices is where rules
 * kept trading one kind of material for another (a sax's leftover twelfth looks like a choir's real one).
 * So each pitch at each moment is described by a few numbers (how much of the spectrum it explains, alone and
 * with the others taken out, whether it sits at a whole multiple of another pitch and how strong that one
 * is, how steady its line is, where it sits in the chord, how its first harmonics stand), and a small network
 * trained on CC0 scores played by real recorded instruments and the synthetic choir says how likely it is a
 * voice (tools/train-cands.mjs). The voices are then chosen through those likelihoods.
 */
import { salienceRow, cancel, peakNear } from "./ensemble.js";

const midiOf = (hz) => 69 + 12 * Math.log2(hz / 440);
const cents = (a, b) => 1200 * Math.log2(a / b);

/** Each line's salience with every other line at that moment taken out (frames × lines). */
export function looSalience(lines, mags, binHz, firstTop, frames, o) {
  const out = lines.map(() => new Float32Array(frames)), one = new Float32Array(1);
  for (let k = 0; k < frames; k++) {
    const idx = lines.map((L, i) => i).filter((i) => lines[i].hz[k] > 0);
    for (const i of idx) {
      if (idx.length < 2) { out[i][k] = lines[i].sal[k]; continue; }
      const m = Float32Array.from(mags[k]);
      for (const j of idx) if (j !== i) cancel(m, binHz, lines[j].hz[k], o);
      salienceRow(m, binHz, [lines[i].hz[k]], o, one);
      out[i][k] = one[0] / (firstTop[k] || 1);
    }
  }
  return out;
}

export const FEATURES = 30;

/** The numbers that describe candidate c (line c.i) at frame k among `here`. */
export function candFeatures(k, c, here, lines, loo, mag, binHz, relDb, frames) {
  const f = new Float32Array(FEATURES);
  const L = lines[c.i], lg = (v) => Math.log(Math.max(v, 1e-4));
  const m = midiOf(c.hz), mids = here.map((d) => midiOf(d.hz));
  const lo = Math.min(...mids), hi = Math.max(...mids);
  const sorted = [...here].sort((a, b) => b.salience - a.salience);
  let q = 0;
  f[q++] = lg(c.salience);
  f[q++] = lg(loo[c.i][k]);
  f[q++] = lg(loo[c.i][k]) - lg(c.salience);
  f[q++] = sorted.indexOf(c) / 6;
  f[q++] = here.length / 7;
  f[q++] = (m - 60) / 24;
  f[q++] = (m - lo) / 24;
  f[q++] = (hi - m) / 24;
  f[q++] = c.i / 7;
  // whole multiples of a lower pitch (h = 2…6): is it one, and how strong is it beside that pitch
  for (let h = 2; h <= 6; h++) {
    let best = null;
    for (const d of here) if (d !== c && d.hz < c.hz && Math.abs(cents(c.hz, h * d.hz)) < 35 && (!best || d.salience > best.salience)) best = d;
    f[q++] = best ? 1 : 0;
    f[q++] = best ? Math.max(-3, Math.min(3, lg(c.salience) - lg(best.salience))) : 0;
  }
  // is it itself the root of others (pitches at its multiples)
  let roots = 0; for (const d of here) if (d !== c && d.hz > c.hz) { const r = d.hz / c.hz, h = Math.round(r); if (h >= 2 && h <= 6 && Math.abs(cents(r, h)) < 35) roots++; }
  f[q++] = roots / 3;
  // its line around this moment: how steady, how long it has sounded
  let run = 0; for (let j = k; j >= 0 && L.hz[j] > 0 && Math.abs(cents(L.hz[j], c.hz)) < 80; j--) run++;
  let ahead = 0; for (let j = k + 1; j < frames && L.hz[j] > 0 && Math.abs(cents(L.hz[j], c.hz)) < 80; j++) ahead++;
  f[q++] = Math.log1p(run) / 5;
  f[q++] = Math.log1p(ahead) / 5;
  f[q++] = Math.log1p(run + ahead) / 5;
  // its first harmonics in the spectrum, beside the strongest of them
  const amps = [];
  for (let h = 1; h <= 6; h++) { const p = peakNear(mag, binHz, h * c.hz, 0.015); amps.push(p ? p.mag : 0); }
  const top = Math.max(...amps, 1e-9);
  for (let h = 0; h < 6; h++) f[q++] = Math.log(Math.max(amps[h], top * 1e-3) / top) / 7;
  f[q++] = relDb / 50;
  return f;
}

/** A network's answer for one candidate: { mu, sd, w1 (H×F), b1, w2 (H), b2 } → probability. */
export function predict(net, f) {
  const H = net.b1.length, F = f.length;
  let z = net.b2;
  for (let h = 0; h < H; h++) {
    let a = net.b1[h];
    for (let i = 0; i < F; i++) a += net.w1[h * F + i] * ((f[i] - net.mu[i]) / net.sd[i]);
    z += net.w2[h] * Math.tanh(a);
  }
  return 1 / (1 + Math.exp(-z));
}

/** The trained judge, if one is in the repository (models/cands.json); else null. */
export let CAND_MODEL = null;
export function setCandModel(m) { CAND_MODEL = m; }
