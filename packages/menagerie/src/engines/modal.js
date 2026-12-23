// SPDX-License-Identifier: CC0-1.0
/**
 * Modal: a struck or rubbed object heard as its modes, each a resonance that
 * rings at its own frequency and fades at its own rate (Adrien's modal
 * synthesis; Mutable Instruments' Rings). The material chooses where the
 * modes sit (a bar's, a bell's, a drum skin's); the mallet chooses which of
 * them wake up.
 */
import { BaseVoice, P } from "../engine.js";
import { OnePole, Rng, clamp, midiToHz } from "../dsp.js";

/** Mode frequencies over the first, from the standard results for each shape. */
export const MATERIALS = [
  { name: "string", modes: Array.from({ length: 24 }, (_, i) => i + 1) },
  { name: "bar", modes: [1, 2.756, 5.404, 8.933, 13.344, 18.64, 24.81, 31.87, 39.81] },
  { name: "marimba bar", modes: [1, 3.99, 9.2, 10.2, 15.0, 21.4, 27.2] },
  { name: "bell", modes: [0.5, 1, 1.19, 1.5, 2.0, 2.51, 2.66, 3.01, 4.0, 4.24, 5.42, 6.0] },
  { name: "plate", modes: [1, 2.5, 4, 5, 6.5, 8.5, 9, 10, 12.5, 13, 16, 17] },
  { name: "drum skin", modes: [1, 1.594, 2.136, 2.296, 2.653, 2.918, 3.156, 3.501, 3.6, 4.06, 4.15, 4.6] },
  { name: "glass bowl", modes: [1, 2.32, 4.25, 6.63, 9.38, 12.5] },
  { name: "pipe", modes: Array.from({ length: 12 }, (_, i) => 2 * i + 1) },
];

const params = [
  P("material", "Material", 0, MATERIALS.length - 1, 1, { curve: "int", choices: MATERIALS.map((m) => m.name) }),
  P("spread", "Mode spread", 0.6, 1.4, 1, { ends: ["squeezed", "spread"] }),
  P("bright", "Brightness", -12, 6, -3, { ends: ["dark", "bright"] }),
  P("t60", "Ring", 0.05, 15, 2, { curve: "exp", ends: ["dead", "rings on"] }),
  P("damping", "Upper modes fade", 0, 1, 0.5, { ends: ["together", "upper first"] }),
  P("position", "Strike position", 0.02, 0.5, 0.2, { ends: ["edge", "centre"] }),
  P("hardness", "Mallet", 0, 1, 0.6, { ends: ["soft felt", "hard"] }),
  P("noise", "Strike noise", 0, 1, 0.1, { ends: ["clean", "scraped"] }),
  P("bow", "Held rubbing", 0, 1, 0, { ends: ["struck", "bowed"] }),
  P("release", "Damping on release", 0.01, 3, 0.3, { curve: "exp", group: "shape" }),
  P("velocity", "Velocity", 0, 1, 0.7, { group: "shape" }),
];

class Voice extends BaseVoice {
  constructor(sr) {
    super(sr); this.n = 0; this.c1 = new Float64Array(24); this.c2 = new Float64Array(24); this.amp = new Float64Array(24);
    this.y1 = new Float64Array(24); this.y2 = new Float64Array(24); this.rng = new Rng(5); this.mallet = 0; this.malletLen = 1;
    this.noiseLp = new OnePole(); this.level = 0;
  }
  setParams(p) { this.p = p; }
  noteOn(note, vel, legato = false) {
    this.note = note; this.vel = vel; this.on = true;
    if (!legato) { this.gain = this.velGain(vel); this.mallet = 0; this.level = 1; }
  }
  noteOff() { this.on = false; }
  get active() { return this.on || this.level > 1e-4; }
  setup() {
    const p = this.p, sr = this.sr, f0 = midiToHz(this.pitch), mat = MATERIALS[p.material] ?? MATERIALS[1];
    const relT = this.on ? Infinity : p.release;
    let n = 0;
    for (let k = 0; k < mat.modes.length && n < 24; k++) {
      const ratio = 1 + (mat.modes[k] - 1) * p.spread, f = f0 * ratio;
      if (f > sr * 0.45 || f < 20) continue;
      const t60 = Math.min(relT, p.t60 / (1 + p.damping * 4 * Math.log2(Math.max(1, ratio))));
      const r = 10 ** (-3 / (Math.max(0.005, t60) * sr)), w = (2 * Math.PI * f) / sr;
      this.c1[n] = 2 * r * Math.cos(w); this.c2[n] = -r * r;
      const where = Math.abs(Math.sin(Math.PI * (k + 1) * p.position));
      this.amp[n] = 10 ** ((p.bright * Math.log2(Math.max(1, ratio))) / 20) * (0.25 + 0.75 * where) * Math.sin(w) * (1 - r * r) * 40;
      n++;
    }
    this.n = n;
    const hard = p.hardness * (0.6 + 0.4 * this.vel);
    this.malletLen = Math.max(2, Math.round(sr * (0.004 - 0.0037 * hard)));
    this.noiseLp.setHz(500 + hard * 8000, sr);
  }
  render(out, from, to) {
    this.setup();
    const p = this.p, n = this.n, bow = (p.bow + this.press * 0.6) * (this.on ? 1 : 0);
    for (let i = from; i < to; i++) {
      let x = 0;
      if (this.mallet < this.malletLen) { x = 0.5 - 0.5 * Math.cos((2 * Math.PI * this.mallet) / this.malletLen); this.mallet++; x += p.noise * this.rng.noise() * x; }
      if (bow > 0) x += bow * 0.02 * this.noiseLp.run(this.rng.noise());
      let s = 0;
      for (let k = 0; k < n; k++) {
        const y = this.c1[k] * this.y1[k] + this.c2[k] * this.y2[k] + x * this.amp[k];
        this.y2[k] = this.y1[k]; this.y1[k] = y; s += y;
      }
      this.level = this.level * 0.999 + Math.abs(s) * 0.001;
      out[i] += s * this.gain * 1.6;
    }
  }
}

export default {
  id: "modal", name: "Modal", family: "physical model",
  summary: "An object heard as its resonances: choose the material, where it is struck, with what, and whether it is rubbed as it holds.",
  lesson: "A material is a pattern of modes. Striking at the centre silences the even ones; a soft mallet wakes only the low ones; rubbing keeps them all singing.",
  params, Voice,
  presets: {
    "Marimba": { material: 2, bright: -6, t60: 1.2, damping: 0.7, position: 0.22, hardness: 0.45 },
    "Church bell": { material: 3, bright: -2, t60: 9, damping: 0.4, position: 0.1, hardness: 0.9, noise: 0.05 },
    "Tom": { material: 5, bright: -8, t60: 0.6, damping: 0.6, position: 0.3, hardness: 0.5, noise: 0.4 },
    "Bowed glass": { material: 6, bright: -2, t60: 6, damping: 0.2, hardness: 0.1, bow: 0.6 },
  },
};
