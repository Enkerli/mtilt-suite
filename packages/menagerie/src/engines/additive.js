// SPDX-License-Identifier: CC0-1.0
/**
 * Additive: the sound built partial by partial, each a sine with its own
 * level and fall (Risset's and the Synclavier's way, and what Fieldwork's
 * studies hear in recordings). Seven controls draw the whole spectrum: its
 * slope, odd against even, one resonance (a formant), stretch, and how fast
 * the upper partials fade compared with the lower ones.
 */
import { AMP, BaseVoice, P } from "../engine.js";
import { Rng, TAU, midiToHz } from "../dsp.js";

const N = 48;
const params = [
  P("tilt", "Slope", -18, 0, -6, { ends: ["dark", "bright"] }),
  P("oddEven", "Odd against even", -1, 1, 0, { ends: ["even only", "odd only"] }),
  P("formant", "Resonance at", 150, 6000, 1200, { curve: "exp", ends: ["low", "high"], group: "colour" }),
  P("formantGain", "Resonance", 0, 30, 6, { ends: ["none", "strong"], group: "colour" }),
  P("formantWidth", "Resonance width", 0.15, 3, 0.8, { curve: "exp", ends: ["narrow", "wide"], group: "colour" }),
  P("stretch", "Stretch", 0, 1, 0, { ends: ["harmonic", "stretched like a piano"], group: "colour" }),
  P("upperFade", "Upper partials fade", 0, 1, 0.2, { ends: ["together", "upper first"], group: "shape" }),
  P("partials", "Partials", 1, N, 32, { ends: ["few", "many"] }),
  P("shimmer", "Shimmer", 0, 1, 0.05, { ends: ["still", "alive"] }),
  ...AMP,
];

/** Each partial's level for these settings, f0 in Hz. */
export function partialLevels(p, f0) {
  const out = new Float64Array(N);
  for (let k = 1; k <= N; k++) {
    let a = 10 ** ((p.tilt * Math.log2(k)) / 20);
    const odd = k % 2 === 1;
    if (k > 1) a *= odd ? Math.min(1, 1 + p.oddEven) : Math.min(1, 1 - p.oddEven);
    const oct = Math.log2((k * f0) / p.formant) / p.formantWidth;
    a *= 10 ** ((p.formantGain * Math.exp(-oct * oct)) / 20);
    const lim = p.partials - k + 1; a *= lim >= 1 ? 1 : Math.max(0, lim);
    out[k - 1] = a;
  }
  let s = 0; for (const a of out) s += a * a;
  const norm = 1 / Math.sqrt(s || 1);
  for (let k = 0; k < N; k++) out[k] *= norm;
  return out;
}

class Voice extends BaseVoice {
  constructor(sr) { super(sr); this.ph = new Float64Array(N); this.fade = new Float64Array(N); this.rng = new Rng(11); this.drift = new Float64Array(N); }
  strike() { this.fade.fill(1); for (let k = 0; k < N; k++) this.ph[k] = this.rng.next(); }
  render(out, from, to) {
    const p = this.p, sr = this.sr, f0 = midiToHz(this.pitch);
    const lv = partialLevels(p, f0), B = 0.0012 * p.stretch * p.stretch;
    const bright = 1 + this.press * 0.5 + this.mod * 0.3;
    const inc = new Float64Array(N), k60 = new Float64Array(N);
    let top = 0;
    for (let k = 1; k <= N; k++) {
      const f = k * f0 * Math.sqrt(1 + B * k * k);
      if (f > sr * 0.45 || lv[k - 1] < 1e-5) break;
      top = k; inc[k - 1] = f / sr;
      const t60 = Math.max(0.03, p.decay / (1 + p.upperFade * 6 * Math.log2(k)));
      k60[k - 1] = k === 1 || p.upperFade === 0 ? 1 : Math.exp(-6.9 / (t60 * sr));
      lv[k - 1] *= bright ** Math.log2(k);
    }
    for (let k = 0; k < top; k++) this.drift[k] += (this.rng.noise() * 0.5 - this.drift[k]) * 0.05;
    const g = this.gain * 0.5;
    for (let i = from; i < to; i++) {
      let x = 0;
      for (let k = 0; k < top; k++) {
        x += Math.sin(TAU * this.ph[k]) * lv[k] * this.fade[k];
        this.fade[k] *= k60[k];
        this.ph[k] += inc[k] * (1 + p.shimmer * 0.0015 * this.drift[k]); if (this.ph[k] >= 1) this.ph[k] -= 1;
      }
      out[i] += x * this.env.next() * g;
    }
  }
}

export default {
  id: "additive", name: "Additive", family: "additive",
  summary: "Partials drawn by slope, odd against even, one resonance and stretch, with upper partials fading first if you like.",
  lesson: "Every pitched sound is a stack of partials. Their slope is brightness; odd-only is hollow (a clarinet); a resonance is a vowel; stretch is a piano's or a bell's.",
  params, Voice,
  presets: {
    "Hollow wood": { tilt: -9, oddEven: 0.85, formant: 900, formantGain: 4, upperFade: 0.4, attack: 0.02, decay: 1.5, sustain: 0.8 },
    "Glass bowl": { tilt: -4, stretch: 0.8, upperFade: 0.6, partials: 12, attack: 0.003, decay: 5, sustain: 0, release: 1.5 },
    "Choir ah": { tilt: -10, formant: 750, formantGain: 18, formantWidth: 0.5, shimmer: 0.5, attack: 0.25, sustain: 0.9, release: 0.6 },
  },
};
