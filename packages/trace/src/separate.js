// SPDX-License-Identifier: CC0-1.0
/**
 * Voices hidden on another voice's harmonics: a step in the spirit of stem separation for the ensemble tracker
 * (ensemble.js, option `hidden`, on in the "sung" preset).
 *
 * The ensemble tracker finds the most present line, takes its harmonics out, and looks again. A voice an octave
 * above another (a tenor over the bass, a soprano over the tenor) puts every one of its harmonics on top of one of
 * the lower voice's, a twelfth above on every third one, and taking out the lower voice takes the upper one with
 * it. In the choral pieces of the polyphonic test, a voice sitting on another's harmonics was lost 52 to 91% of
 * the time, and the first search almost never held it.
 *
 * Loudness can't split two partials that share a frequency: within one analysis frame they beat, so the shared
 * harmonic can come out softer than the lower voice alone (a tone colour learned per voice was tried, and didn't
 * help). Where they sit can: two singers never move exactly together, each with their own vibrato and drift. A
 * lower voice's harmonics that nobody shares sit on its harmonic series to a fraction of a cent, while those an
 * upper voice shares are pulled off it, towards the upper voice, all the same way. Measured on the test: about
 * 10 cents for the synthetic choir (none for the same voice alone), 4 cents on recorded saxophones (half a cent
 * alone), and nothing on a piano, whose octaves have no vibrato.
 *
 * So for each voice found and each multiple (twice, three, four times its pitch) with no voice already there, the
 * lower voice's pitch is read from its harmonics that aren't multiples of that number, and the others are checked
 * against it. Where they're pulled the same way, by enough and for long enough, there's a voice, and its pitch is
 * read from those same harmonics (each one's frequency over its number in the upper voice's own series).
 */
import { peakNear } from "./ensemble.js";

export const HIDDEN_DEFAULTS = {
  multiples: [2, 3, 4], // an upper voice at twice, three or four times a lower voice's pitch
  hiddenHarmonics: 12,  // the lower voice's harmonics read
  sharedCents: 40,      // a harmonic this close to another voice's harmonic is left out (another voice's doing)
  minHarmonics: 3,      // shared harmonics needed to judge
  devCents: 3,          // the shared harmonics' mean pull off the lower voice's series that says a voice is there
  smoothFrames: 4,      // each side, the stretch the pull is taken as a median over
  minFrames: 8,         // a hidden voice holds at least this long
};

const pctile = (arr, p) => {
  if (!arr.length) return NaN;
  const s = Float64Array.from(arr).sort();
  return s[Math.min(s.length - 1, Math.max(0, Math.floor(p * (s.length - 1) + 0.5)))];
};

/** Is frequency f within `cents` of a harmonic (1…16) of any of the pitches in `others`? */
export function shared(f, others, cents) {
  for (const q of others) {
    if (!(q > 0)) continue;
    const h = Math.round(f / q);
    if (h >= 1 && h <= 16 && Math.abs(1200 * Math.log2(f / (h * q))) < cents) return true;
  }
  return false;
}

/**
 * `voices` are the pitch curves found so far (one Float32Array per voice, 0 where silent), `mags` the frames'
 * spectra (ensemble.js spectraOf). Returns [{ hz, conf, of, m }]: a curve for each (voice, multiple) where a hidden
 * voice was found, with conf 0…1 per frame, the voice it sits on and the multiple.
 */
export function findHidden(mags, binHz, voices, o = {}) {
  const s = { ...HIDDEN_DEFAULTS, ...o };
  const frames = mags.length, out = [];
  const c = (a, b) => 1200 * Math.log2(a / b);
  for (let v = 0; v < voices.length; v++) {
    const L = voices[v];
    for (const m of s.multiples) {
      const pull = new Float32Array(frames).fill(NaN), up = new Float32Array(frames);
      for (let k = 0; k < frames; k++) {
        const f = L[k]; if (!(f > 0) || m * f > s.maxHz || m * f > s.fMax) continue;
        const others = [];
        let there = false;
        for (let j = 0; j < voices.length; j++) {
          if (j === v || !(voices[j][k] > 0)) continue;
          if (Math.abs(c(voices[j][k], m * f)) < 50) { there = true; break; }
          others.push(voices[j][k]);
        }
        if (there) continue; // a voice is already there
        // the lower voice's own pitch, from its harmonics that aren't multiples of m (nor another voice's)
        let num = 0, den = 0;
        for (let h = 1; h <= s.hiddenHarmonics; h++) {
          if (h % m === 0 || shared(h * f, others, s.sharedCents)) continue;
          const p = peakNear(mags[k], binHz, h * f, 0.015); if (p) { num += p.mag * Math.log2(p.hz / h); den += p.mag; }
        }
        if (!den) continue;
        const f0 = 2 ** (num / den);
        // its harmonics that are multiples of m: how far, and which way, they sit off its series
        let dev = 0, w = 0, lu = 0, n = 0;
        for (let j = 1; j * m <= s.hiddenHarmonics; j++) {
          const h = j * m; if (shared(h * f0, others, s.sharedCents)) continue;
          const p = peakNear(mags[k], binHz, h * f0, 0.015); if (!p) continue;
          dev += p.mag * c(p.hz, h * f0); lu += p.mag * Math.log2(p.hz / j); w += p.mag; n++;
        }
        if (n < s.minHarmonics) continue;
        pull[k] = Math.abs(dev / w); up[k] = 2 ** (lu / w);
      }
      // a median over a short stretch, then kept only where it lasts
      const sm = new Float32Array(frames);
      for (let k = 0; k < frames; k++) {
        if (Number.isNaN(pull[k])) continue;
        const win = [];
        for (let j = Math.max(0, k - s.smoothFrames); j <= Math.min(frames - 1, k + s.smoothFrames); j++) if (!Number.isNaN(pull[j])) win.push(pull[j]);
        if (win.length >= s.smoothFrames) sm[k] = pctile(win, 0.5);
      }
      const hz = new Float32Array(frames), conf = new Float32Array(frames);
      let any = false;
      for (let k = 0; k < frames;) {
        if (!(sm[k] > s.devCents)) { k++; continue; }
        let e = k; while (e < frames && sm[e] > s.devCents) e++;
        if (e - k >= s.minFrames) for (let j = k; j < e; j++) { hz[j] = up[j]; conf[j] = Math.min(1, sm[j] / (3 * s.devCents)); any = true; }
        k = e;
      }
      if (any) out.push({ hz, conf, of: v, m });
    }
  }
  return out;
}
