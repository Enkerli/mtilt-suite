// SPDX-License-Identifier: CC0-1.0
/**
 * Corrections, as hints to the tracker. A musicker looking at a trace can say,
 * for a stretch of time, what the line does there:
 *
 *   { t0, t1, midi }        it's around this pitch (MIDI, fractional; or hz)
 *   { t0, t1, octave: -1 }  it's an octave lower than traced (or +1, or -2…)
 *   { t0, t1, silent: true } nothing sounds here
 *   { t0, t1, sound: true }  something does sound here (the trace missed it)
 *
 * track(x, sr, { hints }) bends its evidence to them before it decodes the
 * line, so the corrected stretch joins the rest smoothly, and the pitch inside
 * it is still measured from the sound (refined to the cent), never drawn in.
 * A pitch hint is a window (`widthCents`, ±150 by default), not a value.
 */

/** Turn octave hints into pitch hints, from a curve traced without them (track() does this for itself). */
export function resolveHints(hints, curve) {
  return hints.map((h) => {
    if (!h.octave) return h;
    const ms = [];
    for (let k = 0; k < curve.hz.length; k++) if (curve.t[k] >= h.t0 && curve.t[k] <= h.t1 && curve.hz[k] > 0) ms.push(69 + 12 * Math.log2(curve.hz[k] / 440));
    if (!ms.length) return { ...h, sound: true };
    ms.sort((a, b) => a - b);
    return { t0: h.t0, t1: h.t1, midi: ms[ms.length >> 1] + 12 * h.octave, widthCents: h.widthCents ?? 250, from: "octave" };
  });
}

export function applyHints(hints, { obs, unvoicedObs, frames, bins, hop, sampleRate, fMin, binCents, level, gate }) {
  const frameOf = (t) => Math.max(0, Math.min(frames - 1, Math.round((t * sampleRate) / hop)));
  for (const h of hints) {
    const a = frameOf(h.t0), b = frameOf(h.t1);
    const midi = h.midi ?? (h.hz ? 69 + 12 * Math.log2(h.hz / 440) : null);
    for (let k = a; k <= b; k++) {
      const row = k * bins;
      if (h.silent) { for (let i = 0; i < bins; i++) obs[row + i] = 0; unvoicedObs[k] = 1; continue; }
      if (midi !== null) {
        const centre = (1200 * Math.log2((440 * 2 ** ((midi - 69) / 12)) / fMin)) / binCents, w = (h.widthCents ?? 150) / binCents;
        let kept = 0;
        for (let i = 0; i < bins; i++) {
          const d = (i - centre) / w;
          obs[row + i] *= Math.abs(d) <= 1 ? 1 : 1e-6;
          kept += obs[row + i];
        }
        // nothing traced near the hint: spread a little evidence over the window, so the line can go there
        if (kept < 1e-4) for (let i = Math.max(0, Math.floor(centre - w)); i <= Math.min(bins - 1, Math.ceil(centre + w)); i++) obs[row + i] += 0.5 / (2 * w + 1) * Math.exp(-(((i - centre) / w) ** 2));
        unvoicedObs[k] = 1e-6;
        continue;
      }
      if (h.sound) {
        let total = 0; for (let i = 0; i < bins; i++) total += obs[row + i];
        if (total < 1e-4) { for (let i = 0; i < bins; i++) obs[row + i] = 1 / bins; total = 1; }
        for (let i = 0; i < bins; i++) obs[row + i] /= total;
        unvoicedObs[k] = 1e-6;
      }
    }
  }
}
