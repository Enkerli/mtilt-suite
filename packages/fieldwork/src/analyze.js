// SPDX-License-Identifier: CC0-1.0
/**
 * Listening to a recording: what Fieldwork measures, frame by frame, and how
 * it finds the notes in it.
 *
 * Every 5 ms it notes the level, the pitch (YIN) and how clear that pitch is,
 * the strength of each harmonic (up to 40), and what is left between the
 * harmonics: the noise, in eight octave bands from 125 Hz to 16 kHz. That is
 * the "harmonics plus noise" picture of a sound that analysis-synthesis has
 * used since the 1960s (Risset's trumpet, Serra's spectral modelling), and it
 * is a picture a musicker can read: a bar per harmonic, a band per octave.
 *
 * Then it finds the notes: stretches loud enough to count, split where the
 * pitch moves to a new note (a legato change) or the level jumps (a new
 * attack on the same note).
 */
import { db, hzToMidi, median, spectrum } from "./dsp.js";
import { yin } from "../../pitch/src/frame.js";   // the suite's one pitch package (Trace's tracker)

export const HARMONICS = 40;
/** Centres of the eight noise bands, in Hz (each an octave wide). */
export const BANDS = [125, 250, 500, 1000, 2000, 4000, 8000, 16000];

const pow2 = (n) => { let p = 1; while (p < n) p <<= 1; return p; };

/**
 * @param {Float32Array} x one channel
 * @param {number} sampleRate
 * @param {{ hopSeconds?: number, fMin?: number, fMax?: number, inharmonicity?: number }} [opts]
 */
export function analyzeAudio(x, sampleRate, { hopSeconds = 0.005, fMin = 40, fMax = 2200, inharmonicity = 0 } = {}) {
  const hop = Math.max(16, Math.round(sampleRate * hopSeconds));
  const pitchN = pow2(sampleRate * 0.046), specN = pow2(sampleRate * 0.085);
  const frames = [];
  let peak = 0;
  for (let i = 0; i < x.length; i++) peak = Math.max(peak, Math.abs(x[i]));
  for (let c = 0; c < x.length; c += hop) {
    // level over a 20 ms window around the frame
    const half = Math.round(sampleRate * 0.01);
    let s = 0, cnt = 0;
    for (let i = Math.max(0, c - half); i < Math.min(x.length, c + half); i++) { s += x[i] * x[i]; cnt++; }
    const rms = Math.sqrt(s / Math.max(1, cnt));
    const p = yin(x, c - pitchN / 2, pitchN, sampleRate, { fMin, fMax });
    frames.push({ t: c / sampleRate, db: db(rms), f0: p.f0, clarity: p.clarity, harm: null, harmHz: null, noise: null, centroid: 0 });
  }
  // A frame counts as voiced when its pitch is clear and it is loud enough to matter.
  const top = Math.max(...frames.map((f) => f.db));
  const floor = Math.max(top - 50, -80);
  for (const f of frames) f.voiced = f.f0 > 0 && f.clarity > 0.7 && f.db > floor;
  smoothPitch(frames);
  for (let i = 0; i < frames.length; i++) {
    const f = frames[i];
    const mag = spectrum(x, Math.round(f.t * sampleRate) - specN / 2, specN);
    Object.assign(f, measureSpectrum(mag, sampleRate, specN, f.voiced ? f.f0 : 0, inharmonicity));
  }
  return { sampleRate, hop, hopSeconds: hop / sampleRate, frames, peakDb: db(peak), topDb: top, floorDb: floor, seconds: x.length / sampleRate };
}

/** Median-of-five on the voiced pitch track, and octave slips folded back. */
function smoothPitch(frames) {
  const f0 = frames.map((f) => (f.voiced ? f.f0 : 0));
  for (let i = 0; i < frames.length; i++) {
    if (!frames[i].voiced) continue;
    const near = [];
    for (let j = i - 2; j <= i + 2; j++) if (j >= 0 && j < frames.length && f0[j] > 0) near.push(f0[j]);
    const m = median(near);
    let v = f0[i];
    // a one-frame octave jump is almost always a slip of the detector
    if (Math.abs(Math.log2(v / m) - 1) < 0.05) v /= 2;
    else if (Math.abs(Math.log2(v / m) + 1) < 0.05) v *= 2;
    frames[i].f0 = Math.abs(hzToMidi(v) - hzToMidi(m)) > 0.5 ? m : v;
  }
}

/**
 * Harmonic peaks near k·f0 (stretched by the inharmonicity B, as in a piano
 * string: f_k = k·f0·√(1 + B·k²)) and the noise left between them.
 */
export function measureSpectrum(mag, sampleRate, n, f0, B = 0) {
  const binHz = sampleRate / n, nyq = sampleRate / 2;
  const harm = new Float32Array(HARMONICS).fill(-120), harmHz = new Float32Array(HARMONICS);
  const taken = new Uint8Array(mag.length);
  if (f0 > 0) {
    for (let k = 1; k <= HARMONICS; k++) {
      const guess = k * f0 * Math.sqrt(1 + B * k * k);
      if (guess > Math.min(nyq * 0.95, 18000)) break;
      const width = Math.min(0.45 * f0, Math.max(2.5 * binHz, 0.03 * guess));
      const lo = Math.max(1, Math.floor((guess - width) / binHz)), hi = Math.min(mag.length - 2, Math.ceil((guess + width) / binHz));
      let best = lo;
      for (let b = lo; b <= hi; b++) if (mag[b] > mag[best]) best = b;
      // parabolic interpolation in dB
      const a = db(mag[best - 1]), m = db(mag[best]), c = db(mag[best + 1]), den = a - 2 * m + c;
      const off = den !== 0 ? Math.max(-0.5, Math.min(0.5, (0.5 * (a - c)) / den)) : 0;
      harm[k - 1] = m - 0.25 * (a - c) * off;
      harmHz[k - 1] = (best + off) * binHz;
      for (let b = Math.max(0, best - 3); b <= Math.min(mag.length - 1, best + 3); b++) taken[b] = 1;
    }
  }
  // Noise per octave band: the bins left over, scaled to an RMS level (see the note in FIELDWORK.md).
  const noise = new Float32Array(BANDS.length).fill(-120);
  BANDS.forEach((c, i) => {
    const lo = Math.max(1, Math.floor(c / Math.SQRT2 / binHz)), hi = Math.min(mag.length - 1, Math.floor((c * Math.SQRT2) / binHz));
    if (hi <= lo) return;
    let sum = 0, used = 0;
    for (let b = lo; b <= hi; b++) if (!taken[b]) { sum += mag[b] * mag[b]; used++; }
    if (used === 0) return;
    const all = hi - lo + 1;
    noise[i] = db(Math.sqrt(((sum * all) / used) / 3));
  });
  let num = 0, den = 0;
  for (let b = 1; b < mag.length; b++) { num += b * binHz * mag[b]; den += mag[b]; }
  return { harm, harmHz, noise, centroid: den > 0 ? num / den : 0 };
}

/**
 * The notes in an analysed recording.
 * Each: { start, end (frame indices, end exclusive), t0, t1, pitch (MIDI, fractional; null when
 * unpitched), legatoIn (it began by moving from the note before without a new attack), peakDb }.
 */
export function findNotes(analysis, { minSeconds = 0.06, splitCents = 60, reattackDb = 6 } = {}) {
  const { frames, hopSeconds } = analysis;
  const minFrames = Math.max(3, Math.round(minSeconds / hopSeconds));
  const floor = Math.max(analysis.topDb - 40, -70);
  const notes = [];
  let i = 0;
  while (i < frames.length) {
    if (frames[i].db <= floor) { i++; continue; }
    let j = i;
    while (j < frames.length && frames[j].db > floor - 6) j++;
    // [i, j) is one sounding stretch; split it by pitch moves and new attacks.
    let s = i, legatoIn = false;
    const look = Math.round(0.02 / hopSeconds);
    for (let k = i + minFrames; k < j - minFrames; k++) {
      const before = pitchAround(frames, Math.max(s, k - 3 * look), k);
      const after = pitchAround(frames, k, Math.min(j, k + 3 * look));
      const moved = before !== null && after !== null && Math.abs(after - before) * 100 > splitCents && steadyFrom(frames, k, look, after);
      const rise = frames[k].db - Math.min(...frames.slice(Math.max(s, k - look), k).map((f) => f.db));
      const reattack = rise > reattackDb && k - s > minFrames * 2;
      if (moved || reattack) {
        notes.push(makeNote(frames, s, k, legatoIn, hopSeconds));
        legatoIn = moved && !reattack;
        s = k;
        k += minFrames;
      }
    }
    if (j - s >= minFrames) notes.push(makeNote(frames, s, j, legatoIn, hopSeconds));
    // A short first piece at a different pitch is the attack's own sound (a hammer, a tongue, a scoop),
    // not a note: it joins the note it leads into.
    const first = notes.findIndex((n) => n.start === i);
    if (first >= 0 && first + 1 < notes.length && notes[first].t1 - notes[first].t0 < 0.12 && notes[first + 1].legatoIn) {
      const merged = makeNote(frames, i, notes[first + 1].end, false, hopSeconds);
      merged.pitch = notes[first + 1].pitch;
      notes.splice(first, 2, merged);
    }
    i = j;
  }
  return notes;
}

function pitchAround(frames, a, b) {
  const ps = [];
  for (let k = a; k < b; k++) if (frames[k].voiced) ps.push(hzToMidi(frames[k].f0));
  return ps.length >= Math.max(2, (b - a) / 3) ? median(ps) : null;
}
function steadyFrom(frames, k, look, target) {
  let ok = 0, seen = 0;
  for (let m = k; m < Math.min(frames.length, k + 2 * look); m++) {
    if (!frames[m].voiced) continue;
    seen++;
    if (Math.abs(hzToMidi(frames[m].f0) - target) < 0.35) ok++;
  }
  return seen > 0 && ok / seen > 0.7;
}
function makeNote(frames, start, end, legatoIn, hopSeconds) {
  const voiced = [];
  let peakDb = -120;
  for (let k = start; k < end; k++) {
    if (frames[k].voiced) voiced.push(hzToMidi(frames[k].f0));
    peakDb = Math.max(peakDb, frames[k].db);
  }
  const pitch = voiced.length >= (end - start) * 0.3 ? median(voiced) : null;
  return { start, end, t0: frames[start].t, t1: frames[end - 1].t + hopSeconds, pitch, legatoIn, peakDb };
}
