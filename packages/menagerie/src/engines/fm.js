// SPDX-License-Identifier: CC0-1.0
/**
 * FM: four sine operators, each able to wobble another's phase (Chowning's
 * frequency modulation, as Yamaha's DX7 played it). Whole-number ratios give
 * harmonic colours; odd ones give bells and metal. Each modulator has its own
 * fall, so a note can start bright and settle, the way a struck thing does.
 */
import { AMP, BaseVoice, P } from "../engine.js";
import { Decay, TAU, midiToHz } from "../dsp.js";

/** For each algorithm: which operators sound (carriers) and who modulates whom (index 0 = operator 1). */
export const ALGORITHMS = [
  { name: "stack", carriers: [0], mods: [[1], [2], [3], []] },
  { name: "two into one", carriers: [0], mods: [[1], [2, 3], [], []] },
  { name: "branch", carriers: [0], mods: [[1, 2], [], [3], []] },
  { name: "three into one", carriers: [0], mods: [[1, 2, 3], [], [], []] },
  { name: "two pairs", carriers: [0, 2], mods: [[1], [], [3], []] },
  { name: "one into three", carriers: [0, 1, 2], mods: [[3], [3], [3], []] },
  { name: "pair and two", carriers: [0, 1, 2], mods: [[3], [], [], []] },
  { name: "organ", carriers: [0, 1, 2, 3], mods: [[], [], [], []] },
];

const params = [
  P("algorithm", "Algorithm", 0, 7, 0, { curve: "int", choices: ALGORITHMS.map((a) => a.name) }),
  P("r1", "Op 1 ratio", 0.5, 4, 1, { curve: "exp", group: "ratios" }),
  P("r2", "Op 2 ratio", 0.5, 16, 1, { curve: "exp", group: "ratios" }),
  P("r3", "Op 3 ratio", 0.5, 16, 2, { curve: "exp", group: "ratios" }),
  P("r4", "Op 4 ratio", 0.5, 16, 3, { curve: "exp", group: "ratios" }),
  P("l2", "Op 2 depth", 0, 1, 0.45, { ends: ["pure", "biting"], group: "depths" }),
  P("l3", "Op 3 depth", 0, 1, 0.2, { group: "depths" }),
  P("l4", "Op 4 depth", 0, 1, 0.1, { group: "depths" }),
  P("d2", "Op 2 fall", 0.02, 8, 1, { curve: "exp", ends: ["quick", "lasting"], group: "falls" }),
  P("d3", "Op 3 fall", 0.02, 8, 0.5, { curve: "exp", group: "falls" }),
  P("d4", "Op 4 fall", 0.02, 8, 0.3, { curve: "exp", group: "falls" }),
  P("modSustain", "Brightness that stays", 0, 1, 0.3, { ends: ["settles", "stays bright"], group: "falls" }),
  P("feedback", "Op 4 feedback", 0, 1, 0, { ends: ["sine", "saw-like"] }),
  P("velIndex", "Velocity to brightness", 0, 1, 0.6, { ends: ["even", "harder is brighter"] }),
  ...AMP,
];

/** A depth knob (0–1) as a modulation index in radians, heard roughly evenly along its travel. */
const index = (l) => 8 * l * l;

class Voice extends BaseVoice {
  constructor(sr) { super(sr); this.ph = new Float64Array(4); this.y = new Float64Array(4); this.fb = [0, 0]; this.me = [new Decay(sr), new Decay(sr), new Decay(sr)]; }
  setParams(p) { super.setParams(p); this.me[0].set(p.d2); this.me[1].set(p.d3); this.me[2].set(p.d4); this.alg = ALGORITHMS[p.algorithm] ?? ALGORITHMS[0]; }
  strike() { for (const e of this.me) e.strike(1); this.ph.fill(0); }
  render(out, from, to) {
    const p = this.p, hz = midiToHz(this.pitch), sr = this.sr, alg = this.alg;
    const inc = [p.r1, p.r2, p.r3, p.r4].map((r, k) => (hz * (k === 0 ? r : r * p.r1)) / sr);
    const vb = (1 - p.velIndex) + p.velIndex * this.vel * 1.4, boost = 1 + this.press * 0.8 + this.mod * 0.5;
    const ix = [0, index(p.l2), index(p.l3), index(p.l4)];
    const order = [3, 2, 1, 0], ms = p.modSustain, carriers = alg.carriers, cg = 1 / carriers.length;
    const isCarrier = [0, 1, 2, 3].map((k) => carriers.includes(k));
    for (let i = from; i < to; i++) {
      const lvl = [1, 0, 0, 0];
      for (let k = 1; k < 4; k++) lvl[k] = isCarrier[k] ? Math.min(1, ix[k] * 0.5 + 0.2) : ix[k] * (ms + (1 - ms) * this.me[k - 1].next()) * vb * boost;
      for (const k of order) {
        let pm = 0;
        for (const m of alg.mods[k]) pm += this.y[m];
        if (k === 3) { pm += p.feedback * 1.6 * (this.fb[0] + this.fb[1]) * 0.5; }
        const s = Math.sin(TAU * this.ph[k] + pm);
        if (k === 3) { this.fb[1] = this.fb[0]; this.fb[0] = s; }
        this.y[k] = s * (isCarrier[k] ? 1 : lvl[k]);
        this.ph[k] += inc[k]; if (this.ph[k] >= 1) this.ph[k] -= 1;
      }
      let x = 0;
      for (const c of carriers) x += this.y[c] * (c === 0 ? 1 : lvl[c]);
      out[i] += x * cg * this.env.next() * this.gain * 0.6;
    }
  }
}

export default {
  id: "fm", name: "FM", family: "frequency modulation",
  summary: "Four sine operators wobbling each other's phase; ratios choose the colour, falls choose how it settles.",
  lesson: "Whole-number ratios stay harmonic; odd ratios give bells and metal. The deeper a modulator, the more harmonics; let it fall to make a strike.",
  params, Voice,
  presets: {
    "Struck tine": { algorithm: 4, r1: 1, r2: 1, r3: 7, r4: 14, l2: 0.35, l4: 0.3, d2: 1.5, d4: 0.25, modSustain: 0.05, attack: 0.001, decay: 3, sustain: 0, release: 0.3 },
    "Bell": { algorithm: 0, r1: 1, r2: 3.5, r3: 1.41, r4: 1, l2: 0.55, l3: 0.3, l4: 0, d2: 4, d3: 2, modSustain: 0, attack: 0.001, decay: 6, sustain: 0, release: 1.5 },
    "FM bass": { algorithm: 0, r1: 0.5, r2: 1, r3: 1, l2: 0.5, l3: 0.25, d2: 0.25, d3: 0.15, modSustain: 0.2, feedback: 0.3, attack: 0.001, decay: 0.6, sustain: 0.5, release: 0.08 },
    "Reedy pad": { algorithm: 2, r1: 1, r2: 2, r3: 1, r4: 3, l2: 0.3, l3: 0.25, l4: 0.2, d2: 2, d3: 3, d4: 2, modSustain: 0.7, attack: 0.3, decay: 1, sustain: 0.9, release: 0.8 },
  },
};
