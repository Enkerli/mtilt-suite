// SPDX-License-Identifier: CC0-1.0
/**
 * What the matcher listens for, when it already knows which note is playing.
 *
 * Fieldwork's listening (packages/fieldwork) finds the pitch and the notes in
 * any recording. Here the note is known (the matcher played it), so listening
 * can be quick: every 23 ms, the level, the first 24 harmonics (each found
 * near where it should be, so a stretched bell still counts), the noise left
 * between them in six octave bands, and where the harmonics' balance sits.
 *
 * Then the frames are gathered the way the ear follows a note: its attack
 * (first 80 ms), its early life (to 300 ms), its body, and its end. Comparing
 * the colour in each of those parts compares how the spectrum *moves*, which
 * is what Alex asked a sound match to follow, rather than only how loud the
 * note is over time.
 */
import { db, fft, midiToHz } from "./dsp.js";

export const FEATURE_VERSION = "menagerie-features/1";
export const H = 24;
export const NOISE_BANDS = [250, 500, 1000, 2000, 4000, 8000];
const N = 2048;
const HOP = 512;

const hannCache = new Map();
function hann(n) {
  let w = hannCache.get(n);
  if (!w) { w = new Float64Array(n); for (let i = 0; i < n; i++) w[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n); hannCache.set(n, w); }
  return w;
}

/**
 * Frames of one note. x: mono samples; note: MIDI number (fractional fine).
 * @returns {{ sampleRate, hopSeconds, f0, frames: Array<{ t, db, harm: Float32Array, noise: Float32Array, ratio: Float32Array }> }}
 */
export function listen(x, sampleRate, note) {
  const f0 = midiToHz(note), n = N * (sampleRate > 30000 ? 2 : 1), hop = HOP * (sampleRate > 30000 ? 2 : 1);
  const w = hann(n), binHz = sampleRate / n, frames = [];
  let wsum = 0; for (let i = 0; i < n; i++) wsum += w[i];
  const re = new Float64Array(n), im = new Float64Array(n), mag = new Float64Array(n / 2 + 1);
  for (let c = 0; c + hop <= x.length; c += hop) {
    let s = 0;
    for (let i = 0; i < n; i++) { const j = c - n / 2 + i; const v = j >= 0 && j < x.length ? x[j] : 0; re[i] = v * w[i]; im[i] = 0; if (i >= n / 2 - hop && i < n / 2 + hop) s += v * v; }
    fft(re, im);
    for (let k = 0; k <= n / 2; k++) mag[k] = (2 * Math.hypot(re[k], im[k])) / wsum;
    const harm = new Float32Array(H).fill(-120), ratio = new Float32Array(H), taken = new Uint8Array(n / 2 + 1);
    for (let k = 1; k <= H; k++) {
      const want = k * f0;
      if (want > sampleRate * 0.45) break;
      const span = Math.max(2, Math.round((want * 0.035) / binHz));
      const mid = Math.round(want / binHz);
      let best = -1, bm = 0;
      for (let b = Math.max(1, mid - span); b <= Math.min(n / 2 - 1, mid + span); b++) if (mag[b] > bm && mag[b] >= mag[b - 1] && mag[b] >= mag[b + 1]) { bm = mag[b]; best = b; }
      if (best < 0) continue;
      harm[k - 1] = db(bm); ratio[k - 1] = (best * binHz) / want;
      for (let b = best - 2; b <= best + 2; b++) if (b >= 0 && b <= n / 2) taken[b] = 1;
    }
    const noise = new Float32Array(NOISE_BANDS.length);
    for (let bI = 0; bI < NOISE_BANDS.length; bI++) {
      const lo = NOISE_BANDS[bI] / Math.SQRT2, hi = NOISE_BANDS[bI] * Math.SQRT2;
      let e = 0, cnt = 0;
      for (let b = Math.ceil(lo / binHz); b <= Math.min(n / 2, Math.floor(hi / binHz)); b++) if (!taken[b]) { e += mag[b] * mag[b]; cnt++; }
      noise[bI] = cnt ? db(Math.sqrt(e / 3)) : -120;
    }
    frames.push({ t: c / sampleRate, db: db(Math.sqrt(s / (2 * hop))), harm, noise, ratio });
  }
  return { sampleRate, hopSeconds: hop / sampleRate, f0, frames };
}

/** The parts of a note, in seconds from its start. The end part starts where the note was let go (if known). */
export const PARTS = [["attack", 0, 0.08], ["early", 0.08, 0.3], ["body", 0.3, Infinity]];

/**
 * A summary of one listened note: the level over time (relative to its
 * peak), and for each part the colour (each harmonic relative to the
 * loudest, weighted by loudness), the noise (relative to the harmonics) and
 * the balance point (centroid, in harmonics).
 */
export function summarize(heard, { release = null } = {}) {
  const fr = heard.frames;
  const peak = Math.max(-120, ...fr.map((f) => f.db));
  const level = fr.map((f) => Math.max(-60, f.db - peak));
  const parts = PARTS.map(([name, a, b]) => ({ name, a, b: release != null && b === Infinity ? release : b }));
  if (release != null) parts.push({ name: "end", a: release, b: Infinity });
  const out = { peak, level, parts: {}, stretch: 0 };
  let stretchW = 0, stretch = 0;
  for (const part of parts) {
    const colour = new Float64Array(H), noise = new Float64Array(NOISE_BANDS.length);
    let wsum = 0, cent = 0;
    for (const f of fr) {
      if (f.t < part.a || f.t >= part.b) continue;
      const rel = f.db - peak;
      if (rel < -50) continue;
      const wgt = 10 ** (rel / 20);
      const top = Math.max(...f.harm);
      let hs = 0, hc = 0;
      for (let k = 0; k < H; k++) {
        const v = Math.max(-50, f.harm[k] - top);
        colour[k] += v * wgt;
        const a = 10 ** (f.harm[k] / 20); hs += a * a * (k + 1); hc += a * a;
        if (k > 0 && f.harm[k] > top - 30 && f.ratio[k]) { stretch += Math.log2(f.ratio[k]) * wgt; stretchW += wgt; }
      }
      for (let b = 0; b < noise.length; b++) noise[b] += Math.max(-60, f.noise[b] - top) * wgt;
      cent += (hc ? Math.log2(hs / hc) : 0) * wgt;
      wsum += wgt;
    }
    if (wsum > 0) {
      for (let k = 0; k < H; k++) colour[k] /= wsum;
      for (let b = 0; b < noise.length; b++) noise[b] /= wsum;
      out.parts[part.name] = { colour, noise, centroid: cent / wsum, weight: wsum };
    }
  }
  out.stretch = stretchW ? stretch / stretchW : 0;
  return out;
}

/** Each harmonic counts a little less the higher it is, as the ear weighs them. */
const HW = Array.from({ length: H }, (_, k) => 1 / Math.sqrt(k + 1));
const HWS = HW.reduce((a, b) => a + b, 0);

/**
 * How far apart two summaries sound, in rough decibels, with its parts so a
 * musicker can see what differs: colour (per part of the note), movement
 * (how the balance shifts from part to part), level over time, noise and
 * stretch.
 */
export function distance(a, b, weights = {}) {
  const W = { colour: 1, movement: 0.6, level: 0.5, noise: 0.25, stretch: 0.3, ...weights };
  let colour = 0, cw = 0, noise = 0, nw = 0;
  for (const name of Object.keys(a.parts)) {
    const pa = a.parts[name], pb = b.parts[name];
    const w = name === "attack" ? 0.6 : name === "end" ? 0.4 : 1;
    if (!pb) { colour += 30 * w; cw += w; continue; }
    let d = 0; for (let k = 0; k < H; k++) d += Math.abs(pa.colour[k] - pb.colour[k]) * HW[k];
    colour += (d / HWS) * w; cw += w;
    let nd = 0; for (let k = 0; k < pa.noise.length; k++) nd += Math.abs(pa.noise[k] - pb.noise[k]);
    noise += (nd / pa.noise.length) * w; nw += w;
  }
  colour = cw ? colour / cw : 30; noise = nw ? noise / nw : 30;
  // movement: the change of balance between parts, in 12ths of an octave of harmonics (so 1 ≈ a semitone's worth of brightness)
  const names = ["attack", "early", "body", "end"].filter((n) => a.parts[n] && b.parts[n]);
  let movement = 0;
  for (let i = 1; i < names.length; i++) {
    const da = a.parts[names[i]].centroid - a.parts[names[i - 1]].centroid, dbb = b.parts[names[i]].centroid - b.parts[names[i - 1]].centroid;
    movement += Math.abs(da - dbb) * 12;
  }
  if (names.length > 1) movement /= names.length - 1;
  const n = Math.min(a.level.length, b.level.length);
  let level = 0; for (let i = 0; i < n; i++) level += Math.abs(a.level[i] - b.level[i]);
  level = n ? level / n : 60;
  level += Math.abs(a.level.length - b.level.length) * 0.2;
  const stretch = Math.abs(a.stretch - b.stretch) * 1200 / 10; // 10 cents of stretch ≈ 1 dB
  const total = W.colour * colour + W.movement * movement + W.level * level + W.noise * noise + W.stretch * stretch;
  return { total, colour, movement, level, noise, stretch };
}

/** One call: listen to a rendered note and summarize it. */
export function heardAs(x, sampleRate, note, release = null) { return summarize(listen(x, sampleRate, note), { release }); }
