// SPDX-License-Identifier: Unlicense
/**
 * The JS side of cpp/test/render.cpp: the same script played through windcore.mjs, and what windcore.test.js
 * measures in both (pitch, level and harmonics, by stretch of the performance).
 */
import { Character, Engine, NUM_CONTROLS } from "../windcore.mjs";

/** The script as render.cpp reads it. */
export function scriptText({ controls = null, ats }) {
  const lines = [];
  if (controls) lines.push(`controls ${controls.map((v) => v.toFixed(6)).join(" ")}`);
  for (const a of ats) lines.push(`at ${a.t} ${a.note} ${a.gate ? 1 : 0} ${a.breath} ${a.bend ?? 0}`);
  return lines.join("\n") + "\n";
}

export function renderScript({ controls = null, ats }, rate, seconds) {
  const c = new Character();
  if (controls) { if (controls.length !== NUM_CONTROLS) throw new Error("controls: one value per control"); c.set(controls); }
  const e = new Engine();
  e.p = { ...c.params }; e.shared = c.tables; e.prepare(rate);
  const n = Math.floor(rate * seconds), out = new Float32Array(n);
  let k = 0, lastNote = -1, lastGate = -1, lastBend = 0;
  for (let i = 0; i < n; i++) {
    const t = i / rate;
    while (k + 1 < ats.length && ats[k + 1].t <= t) k++;
    const a = ats[k];
    let breath = a.breath;
    if (k + 1 < ats.length) { const b = ats[k + 1]; breath = Math.fround(a.breath + ((b.breath - a.breath) * (t - a.t)) / (b.t - a.t)); }
    const bend = a.bend ?? 0, gate = a.gate ? 1 : 0;
    if (a.note !== lastNote || bend !== lastBend) { e.setPitch(a.note, bend); lastNote = a.note; lastBend = bend; }
    if (gate !== lastGate) { e.setGate(gate !== 0); lastGate = gate; }
    e.setBreath(breath);
    out[i] = e.tickHost();
  }
  return out;
}

/** Level (dB RMS), pitch (fractional MIDI, by autocorrelation near the expected note) and the first six harmonics'
 *  levels relative to the fundamental (dB), over [from, to) seconds. */
export function measure(x, rate, from, to, note) {
  const a = Math.floor(from * rate), b = Math.floor(to * rate), seg = x.subarray(a, b);
  let s2 = 0; for (const v of seg) s2 += v * v;
  const rms = Math.sqrt(s2 / seg.length), level = 20 * Math.log10(rms + 1e-12);
  const f0 = 440 * 2 ** ((note - 69) / 12), lag0 = rate / f0;
  let best = 0, bestLag = lag0;
  for (let L = Math.floor(lag0 * 0.94); L <= Math.ceil(lag0 * 1.06); L++) {
    let c = 0; for (let i = 0; i + L < seg.length; i++) c += seg[i] * seg[i + L];
    if (c > best) { best = c; bestLag = L; }
  }
  // parabolic refinement
  const ac = (L) => { let c = 0; for (let i = 0; i + L < seg.length; i++) c += seg[i] * seg[i + L]; return c; };
  const y0 = ac(bestLag - 1), y1 = ac(bestLag), y2 = ac(bestLag + 1), den = y0 - 2 * y1 + y2;
  const lag = bestLag + (den !== 0 ? (0.5 * (y0 - y2)) / den : 0);
  const pitch = 69 + 12 * Math.log2(rate / lag / 440);
  const f = rate / lag, harm = [];
  for (let h = 1; h <= 6; h++) {
    let re = 0, im = 0; const w = (2 * Math.PI * f * h) / rate;
    for (let i = 0; i < seg.length; i++) { const win = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (seg.length - 1)); re += seg[i] * win * Math.cos(w * i); im += seg[i] * win * Math.sin(w * i); }
    harm.push(Math.hypot(re, im));
  }
  return { level, pitch, harmonics: harm.map((m) => 20 * Math.log10((m + 1e-12) / (harm[0] + 1e-12))) };
}
