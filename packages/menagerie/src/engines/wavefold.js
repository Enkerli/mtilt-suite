// SPDX-License-Identifier: CC0-1.0
/**
 * Wavefolding: a smooth wave pushed past the top and bent back down, again
 * and again, so harmonics grow out of a sine instead of being filtered out of
 * a saw (Buchla's "West Coast" way). A low-pass gate after it closes loudness
 * and brightness together, as a vactrol does, so notes ping like struck wood.
 */
import { AMP, BaseVoice, P } from "../engine.js";
import { Decay, Svf, TAU, midiToHz } from "../dsp.js";

const params = [
  P("fold", "Fold", 0, 1, 0.35, { ends: ["sine", "folded many times"] }),
  P("symmetry", "Symmetry", -1, 1, 0, { ends: ["lopsided low", "lopsided high"] }),
  P("foldEnv", "Fold on strike", 0, 1, 0.4, { ends: ["steady", "bursts open"], group: "motion" }),
  P("foldTime", "Fold settle", 0.01, 4, 0.3, { curve: "exp", group: "motion" }),
  P("modRatio", "Modulator ratio", 0.25, 8, 2, { curve: "exp", group: "source" }),
  P("modIndex", "Modulator depth", 0, 1, 0.1, { group: "source" }),
  P("triangle", "Triangle core", 0, 1, 0, { ends: ["sine", "triangle"], group: "source" }),
  P("gate", "Low-pass gate", 0, 1, 0.7, { ends: ["loudness only", "loudness and brightness"], group: "gate" }),
  P("gateRes", "Gate resonance", 0, 0.9, 0.2, { group: "gate" }),
  ...AMP,
];

/** The folder: a sine of the input's height folds it smoothly, without corners (and so without much aliasing at modest drive). */
export const fold = (x, g, off) => Math.sin((Math.PI / 2) * (x * g + off));

class Voice extends BaseVoice {
  constructor(sr) { super(sr); this.ph = 0; this.mph = 0; this.fe = new Decay(sr); this.lpg = new Svf(sr); }
  setParams(p) { super.setParams(p); this.fe.set(p.foldTime * 3); }
  strike() { this.fe.strike(1); }
  render(out, from, to) {
    const p = this.p, sr = this.sr, hz = midiToHz(this.pitch), inc = hz / sr, minc = inc * p.modRatio;
    const nyqGuard = Math.min(1, 2500 / hz); // fold less on very high notes
    for (let i = from; i < to; i++) {
      const e = this.env.next();
      const fe = this.fe.next() * this.vel;
      const g = (1 + (p.fold + p.foldEnv * fe + this.press * 0.5 + this.mod * 0.3) * 9 * nyqGuard);
      const m = Math.sin(TAU * this.mph) * p.modIndex * 4;
      const s = Math.sin(TAU * this.ph + m);
      const tri = (2 / Math.PI) * Math.asin(s);
      const x = s + (tri - s) * p.triangle;
      let y = fold(x, g, p.symmetry * 0.5) - fold(0, g, p.symmetry * 0.5) * 0.5;
      if ((i & 15) === 0) this.lpg.set(Math.min(sr * 0.45, 80 + 18000 * (1 - p.gate + p.gate * e) ** 2), p.gateRes);
      y = this.lpg.run(y);
      this.ph += inc; if (this.ph >= 1) this.ph -= 1;
      this.mph += minc; if (this.mph >= 1) this.mph -= 1;
      out[i] += y * e * this.gain * 0.5;
    }
  }
}

export default {
  id: "wavefold", name: "Wavefolding", family: "waveshaping",
  summary: "A sine folded back on itself to grow harmonics, then a low-pass gate that closes brightness with loudness.",
  lesson: "Folding adds harmonics in a different order than a saw has them, so the sound brightens with a vocal, rubbery sweep. A low-pass gate makes it fade the way struck things do: darker as it gets quieter.",
  params, Voice,
  presets: {
    "Bongo ping": { fold: 0.15, foldEnv: 0.8, foldTime: 0.08, gate: 1, gateRes: 0.4, attack: 0.001, decay: 0.35, sustain: 0, release: 0.2 },
    "Rubber lead": { fold: 0.45, symmetry: 0.3, foldEnv: 0.3, modRatio: 1, modIndex: 0.15, gate: 0.4, attack: 0.01, sustain: 0.85 },
  },
};
