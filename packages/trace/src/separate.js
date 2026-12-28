// SPDX-License-Identifier: CC0-1.0
/**
 * Each voice's own tone colour, learned over time, for taking it out of the mix (a step in the spirit of stem
 * separation, used by ensemble.js when `separate` is on).
 *
 * The ensemble tracker finds the most present line, takes its harmonics out, and looks again. Taking them out
 * is where an upper voice gets lost: a tenor an octave above the bass, or a soprano a twelfth above the alto,
 * puts every one of its harmonics on top of one of the lower voice's, and judging each harmonic only by its
 * two neighbours (spectral smoothness) takes the upper voice away with the lower one. A sung vowel isn't
 * smooth across harmonics anyway: its formants make every other harmonic stand out on their own.
 *
 * Separation systems solve this by knowing what each source sounds like. Here, each line found gets a
 * spectral envelope of its own: how loud its harmonics are at each frequency (in sixth-octave bands, so a
 * formant stays put as the pitch moves), read from its harmonics over the surrounding second wherever no other
 * line's harmonic falls on them, and taken at a low percentile so a doubled stretch doesn't teach it a louder
 * colour. In each frame the envelope is scaled to the line's harmonics that aren't shared, and only what that
 * predicts is taken out: whatever stands above it at a shared harmonic is left for the voice on top.
 */
import { peakNear } from "./ensemble.js";

export const SEPARATE_DEFAULTS = {
  bandsPerOctave: 6,
  envBaseHz: 50,
  envSeconds: 0.6,      // each side of a frame, the stretch an envelope is read from
  envPercentile: 0.4,   // a low share, so stretches where another voice sits on the harmonics count less
  scalePercentile: 0.4, // the frame's level, from its harmonics against the envelope
  envHarmonics: 24,     // harmonics read for the envelope
  sharedCents: 40,      // a harmonic this close to another line's harmonic is shared
  takeFactor: 1.0,      // what the envelope predicts, times this, is taken out of a shared harmonic
  freeFactor: 1.15,     // and of a harmonic nobody else has (a little more: what's left is noise)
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
 * A line's envelope over time. `hz` is its pitch per frame (0 where silent); `others(k)` the other lines'
 * pitches at frame k. Returns { env: Float32Array(frames × bands) (log magnitude relative to the frame's level,
 * NaN where unknown), scale: Float32Array(frames), bands, band(f) }.
 */
export function learnEnvelope(mags, binHz, hz, others, o) {
  const s = { ...SEPARATE_DEFAULTS, ...o };
  const frames = hz.length, B = Math.ceil(Math.log2(s.maxHz / s.envBaseHz) * s.bandsPerOctave) + 1;
  const band = (f) => Math.max(0, Math.min(B - 1, Math.round(Math.log2(f / s.envBaseHz) * s.bandsPerOctave)));
  // every harmonic of the line, frame by frame: band, log magnitude, shared or not
  const obs = new Array(frames);
  for (let k = 0; k < frames; k++) {
    const f0 = hz[k]; if (!(f0 > 0)) continue;
    const oth = others(k), row = [];
    for (let h = 1; h <= s.envHarmonics && h * f0 <= s.maxHz; h++) {
      const p = peakNear(mags[k], binHz, h * f0, 0.015);
      if (!p) continue;
      row.push({ b: band(h * f0), lm: Math.log(p.mag + 1e-9), sh: shared(h * f0, oth, s.sharedCents) });
    }
    obs[k] = row;
  }
  const W = Math.max(1, Math.round((s.envSeconds * 1000) / s.hopMs));
  const scale = new Float32Array(frames), env = new Float32Array(frames * B).fill(NaN);
  // first guess at each frame's level: the median of its free harmonics (all of them if none is free)
  for (let k = 0; k < frames; k++) {
    const row = obs[k]; if (!row) continue;
    const free = row.filter((r) => !r.sh);
    scale[k] = pctile((free.length >= 2 ? free : row).map((r) => r.lm), 0.5);
  }
  for (let round = 0; round < 2; round++) {
    // the envelope: for each band, a low percentile of (harmonic − level) around the frame, free harmonics first
    for (let k = 0; k < frames; k++) {
      if (!obs[k]) continue;
      const free = Array.from({ length: B }, () => []), any = Array.from({ length: B }, () => []);
      for (let j = Math.max(0, k - W); j <= Math.min(frames - 1, k + W); j++) {
        const row = obs[j]; if (!row) continue;
        for (const r of row) { const v = r.lm - scale[j]; any[r.b].push(v); if (!r.sh) free[r.b].push(v); }
      }
      for (let b = 0; b < B; b++) {
        const src = free[b].length >= 3 ? free[b] : any[b].length >= 3 ? any[b] : null;
        if (src) env[k * B + b] = pctile(src, s.envPercentile);
      }
    }
    // each frame's level again, from its free harmonics against the envelope
    for (let k = 0; k < frames; k++) {
      const row = obs[k]; if (!row) continue;
      const use = row.filter((r) => !r.sh && !Number.isNaN(env[k * B + r.b]));
      const src = use.length >= 2 ? use : row.filter((r) => !Number.isNaN(env[k * B + r.b]));
      if (src.length) scale[k] = pctile(src.map((r) => r.lm - env[k * B + r.b]), s.scalePercentile);
    }
  }
  return { env, scale, bands: B, band };
}

/**
 * Take a line's harmonics out of one frame's spectrum, each down to what its envelope predicts (and where the
 * envelope knows nothing of that band, down to its neighbours, as cancel() does).
 */
export function cancelByEnvelope(mag, binHz, f0, E, k, others, o) {
  const s = { ...SEPARATE_DEFAULTS, ...o };
  const H = Math.min(o.maxHarmonics * 2, Math.floor(o.maxHz / f0)), amps = [];
  for (let h = 1; h <= H; h++) amps.push(peakNear(mag, binHz, h * f0, 0.015));
  for (let h = 1; h <= H; h++) {
    const p = amps[h - 1]; if (!p) continue;
    const e = E.env[k * E.bands + E.band(h * f0)];
    let pred;
    if (!Number.isNaN(e)) pred = Math.exp(E.scale[k] + e) * (shared(h * f0, others, s.sharedCents) ? s.takeFactor : s.freeFactor);
    else {
      const nb = [amps[h - 2], amps[h]].filter(Boolean).map((q) => q.mag);
      pred = 1.1 * (nb.length ? nb.reduce((a, v) => a + v, 0) / nb.length : p.mag);
    }
    const take = Math.min(p.mag, pred);
    const wide = Math.max(4, Math.ceil((0.02 * h * f0) / binHz));
    for (let b = Math.max(0, p.at - wide); b <= Math.min(mag.length - 1, p.at + wide); b++) mag[b] = Math.max(0, mag[b] - take * (mag[b] / Math.max(p.mag, 1e-12)));
  }
}

export const HIDDEN_DEFAULTS = {
  multiples: [2, 3, 4], // an upper voice at twice, three or four times a lower voice's pitch
  devCents: 3,          // the shared harmonics' mean pull away from the lower voice's series that says another voice is there
  smoothFrames: 4,      // each side, the stretch the pull is taken as a median over
  minFrames: 8,         // a hidden voice holds at least this long
  hiddenHarmonics: 12,  // the lower voice's harmonics read
  minHarmonics: 2,      // shared harmonics needed to judge
  belowTop: false,      // only under the highest voice chosen
  z: 0,                 // the pull must be this many times the lower voice's own scatter
  stretch: false,       // fit a stiff string's stretch (pianos) before measuring the pull
  signed: false,        // the pull's direction counts: an upper voice pulls all its harmonics the same way
};

/**
 * Voices hidden on another voice's harmonics, found by where those harmonics sit rather than how loud they are.
 *
 * Two voices an octave apart share every harmonic of the upper one, and loudness can't split them: within a
 * frame the two partials beat, so the shared harmonic can come out softer than the lower voice alone. But two
 * singers (or two saxes) never move exactly together: each has its own vibrato and drift. So a lower voice's
 * harmonics that no other voice shares sit on its harmonic series to a fraction of a cent, while those an upper
 * voice shares are pulled off it, towards the upper voice. Where the pull holds, the upper voice is there, and its
 * pitch is read from those same harmonics (their frequency over their number in its own series).
 *
 * `voices` are the pitch curves found so far (frames each, 0 where silent). Returns a list of { hz, conf }
 * curves, one per (voice, multiple) where something was found, with conf 0…1 per frame. A piano's octaves have no
 * vibrato to tell them apart, and stay hidden.
 */
export function findHidden(mags, binHz, voices, o = {}) {
  const s = { ...SEPARATE_DEFAULTS, ...HIDDEN_DEFAULTS, ...o };
  const frames = mags.length, out = [];
  const c = (a, b) => 1200 * Math.log2(a / b);
  for (let v = 0; v < voices.length; v++) {
    const L = voices[v];
    for (const m of s.multiples) {
      const score = new Float32Array(frames).fill(NaN), up = new Float32Array(frames);
      for (let k = 0; k < frames; k++) {
        const f = L[k]; if (!(f > 0) || m * f > s.maxHz || m * f > s.fMax) continue;
        // a voice hidden on another's harmonics sits under the top voice heard (the top one is never hidden)
        if (s.belowTop) { let top = 0; for (const V of voices) if (V[k] > top) top = V[k]; if (m * f > top * 2 ** (50 / 1200)) continue; }
        const others = [];
        let found = false;
        for (let j = 0; j < voices.length; j++) {
          if (j === v || !(voices[j][k] > 0)) continue;
          if (Math.abs(c(voices[j][k], m * f)) < 50) { found = true; break; }
          others.push(voices[j][k]);
        }
        // other pitches heard at this moment, chosen as voices or not (a voice missed still has harmonics)
        if (!found && s.heard) for (const q of s.heard(k)) {
          if (Math.abs(c(q, f)) < 50) continue;
          if (Math.abs(c(q, m * f)) < 50) { if (s.heardBlocks) { found = true; break; } continue; }
          others.push(q);
        }
        if (found) continue; // already a voice there
        // the lower voice's own pitch, from its harmonics that aren't multiples of m
        // (a stiff string's partials run sharp of whole multiples, f_h = h·f0·√(1 + B·h²): B is fitted too, so a
        // piano's stretch isn't taken for a pull)
        const free = [];
        for (let h = 1; h <= s.hiddenHarmonics; h++) {
          if (h % m === 0 || shared(h * f, others, s.sharedCents)) continue;
          const p = peakNear(mags[k], binHz, h * f * (s.stretch ? Math.sqrt(1 + 3e-4 * h * h) : 1), s.stretch ? 0.03 : 0.015); if (p) free.push({ h, l: Math.log2(p.hz), w: p.mag });
        }
        if (!free.length) continue;
        let fit = null;
        for (const B of s.stretch && free.length >= 3 ? [0, 1e-5, 3e-5, 1e-4, 2e-4, 4e-4, 8e-4] : [0]) {
          const st = (h) => 0.5 * Math.log2(1 + B * h * h);
          let num = 0, den = 0; for (const q of free) { num += q.w * (q.l - Math.log2(q.h) - st(q.h)); den += q.w; }
          const l0 = num / den;
          let r = 0; for (const q of free) r += q.w * (q.l - Math.log2(q.h) - st(q.h) - l0) ** 2;
          if (!fit || r < fit.r) fit = { r: r / den, f0: 2 ** l0, B };
        }
        const f0 = fit.f0, at = (h) => h * f0 * Math.sqrt(1 + fit.B * h * h);
        let dev = 0, w = 0, lu = 0, n = 0;
        for (let j = 1; j * m <= s.hiddenHarmonics; j++) {
          const h = j * m; if (shared(at(h), others, s.sharedCents)) continue;
          const p = peakNear(mags[k], binHz, at(h), 0.015); if (!p) continue;
          dev += p.mag * (s.signed ? c(p.hz, at(h)) : Math.abs(c(p.hz, at(h)))); lu += p.mag * Math.log2(p.hz / j); w += p.mag; n++;
        }
        if (n < s.minHarmonics) continue;
        // the pull counts only where it stands out from how far the lower voice's own free harmonics stray from its
        // series (vibrato smearing a reed's harmonics over the window, noise): that scatter, in cents, times `z`
        const scatter = free.length >= 3 ? 1200 * Math.sqrt(fit.r) : 0;
        score[k] = Math.abs(dev / w) > s.z * scatter ? Math.abs(dev / w) : 0; up[k] = 2 ** (lu / w);
      }
      // a median over a short stretch, then held only where it lasts
      const sm = new Float32Array(frames);
      for (let k = 0; k < frames; k++) {
        const win = [];
        for (let j = Math.max(0, k - s.smoothFrames); j <= Math.min(frames - 1, k + s.smoothFrames); j++) if (!Number.isNaN(score[j])) win.push(score[j]);
        sm[k] = Number.isNaN(score[k]) || win.length < s.smoothFrames ? 0 : pctile(win, 0.5);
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
