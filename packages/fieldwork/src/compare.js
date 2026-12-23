// SPDX-License-Identifier: CC0-1.0
/**
 * How close is a study to what it learned from? Fieldwork renders the same
 * notes through the study and compares the two sounds: their spectra (at
 * three window sizes, in decibels, so quiet detail counts) and their level
 * over time. One number from 0 to 100, and the parts it is made of, so a
 * musicker can see whether the colour or the envelope is what's off.
 *
 * This is the listening check, not the musicker's verdict: their rating
 * ("how close does it sound?") goes in the catalogue beside it.
 */
import { db, spectrum } from "./dsp.js";

function spectralFrames(x, n, hop) {
  const out = [];
  for (let s = 0; s + n <= x.length; s += hop) out.push(spectrum(x, s, n));
  return out;
}

/** Mean absolute difference of log spectra (dB, floored at 60 dB under each frame's peak). */
export function spectralDistance(a, b, sampleRate) {
  const len = Math.min(a.length, b.length);
  let total = 0, count = 0;
  for (const n of [512, 2048, 8192]) {
    if (len < n) continue;
    const A = spectralFrames(a.subarray(0, len), n, n / 2), B = spectralFrames(b.subarray(0, len), n, n / 2);
    for (let i = 0; i < Math.min(A.length, B.length); i++) {
      const pa = db(Math.max(...A[i])), pb = db(Math.max(...B[i])), floor = Math.max(pa, pb) - 60;
      if (Math.max(pa, pb) < -70) continue;
      let s = 0;
      const top = Math.floor(Math.min(A[i].length, (A[i].length * 16000) / (sampleRate / 2)));
      for (let k = 1; k < top; k++) s += Math.abs(Math.max(floor, db(A[i][k])) - Math.max(floor, db(B[i][k])));
      total += s / top; count++;
    }
  }
  return count ? total / count : 0;
}

/** Mean absolute difference of the two level curves (dB, 10 ms windows, over the louder one's −50 dB floor). */
export function envelopeDistance(a, b, sampleRate) {
  const w = Math.round(sampleRate * 0.01), len = Math.min(a.length, b.length);
  let s = 0, n = 0;
  const lv = (x, i) => { let q = 0; for (let j = i; j < i + w; j++) q += x[j] * x[j]; return db(Math.sqrt(q / w)); };
  for (let i = 0; i + w <= len; i += w) {
    const la = lv(a, i), lb = lv(b, i), floor = Math.max(la, lb) - 50;
    if (Math.max(la, lb) < -70) continue;
    s += Math.abs(Math.max(floor, la) - Math.max(floor, lb)); n++;
  }
  return n ? s / n : 0;
}

/** { score 0..100, colour (dB), envelope (dB) }: 100 would be identical; a score above 70 is close. */
export function closeness(original, rendered, sampleRate) {
  const colour = spectralDistance(original, rendered, sampleRate), envelope = envelopeDistance(original, rendered, sampleRate);
  const score = Math.max(0, Math.min(100, 100 - 3 * colour - 2 * envelope));
  return { score: Math.round(score), colour: Math.round(colour * 10) / 10, envelope: Math.round(envelope * 10) / 10 };
}
