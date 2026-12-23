// SPDX-License-Identifier: CC0-1.0
/**
 * Vector: four sounds at the corners of a square, and a point that moves
 * between them (Sequential's Prophet VS, Korg's Wavestation joystick). The
 * point can drift along a path when the note starts, orbit while it holds,
 * or follow your hand on the mod wheel and pressure.
 */
import { AMP, BaseVoice, P } from "../engine.js";
import { Decay, Svf, TABLE_NAMES, clamp, midiToHz } from "../dsp.js";
import { TableReader } from "./wavetable.js";

const N = TABLE_NAMES.length;
const corner = (id, label, def) => P(id, label, 0, N - 1, def, { curve: "int", choices: TABLE_NAMES, group: "corners" });
const params = [
  corner("a", "Corner A", 0), corner("b", "Corner B", 9), corner("c", "Corner C", 7), corner("d", "Corner D", 14),
  P("x", "Left to right", 0, 1, 0.3, { ends: ["A and C", "B and D"], group: "place" }),
  P("y", "Top to bottom", 0, 1, 0.3, { ends: ["A and B", "C and D"], group: "place" }),
  P("pathX", "Path across", -1, 1, 0.4, { group: "motion" }),
  P("pathY", "Path down", -1, 1, 0.2, { group: "motion" }),
  P("pathTime", "Path time", 0.05, 8, 1.2, { curve: "exp", group: "motion" }),
  P("orbitRate", "Orbit rate", 0.03, 6, 0.3, { curve: "exp", group: "motion" }),
  P("orbit", "Orbit size", 0, 0.5, 0.05, { group: "motion" }),
  P("cutoff", "Cutoff", 80, 18000, 8000, { curve: "exp", group: "filter" }),
  P("resonance", "Resonance", 0, 0.9, 0.1, { group: "filter" }),
  ...AMP,
];

class Voice extends BaseVoice {
  constructor(sr) {
    super(sr); this.r = [0, 1, 2, 3].map((k) => { const t = new TableReader(); t.ph = k * 0.25; return t; });
    this.path = new Decay(sr); this.f = new Svf(sr); this.lfo = 0;
  }
  setParams(p) { super.setParams(p); this.path.set(p.pathTime * 3); }
  strike() { this.path.strike(1); }
  render(out, from, to) {
    const p = this.p, sr = this.sr, inc = midiToHz(this.pitch) / sr, idx = [p.a, p.b, p.c, p.d];
    this.f.set(p.cutoff, p.resonance);
    const lfoInc = p.orbitRate / sr;
    for (let i = from; i < to; i++) {
      const along = 1 - this.path.next();
      this.lfo += lfoInc; if (this.lfo >= 1) this.lfo -= 1;
      const x = clamp(p.x + p.pathX * along + p.orbit * Math.cos(2 * Math.PI * this.lfo) + this.mod * 0.5, 0, 1);
      const y = clamp(p.y + p.pathY * along + p.orbit * Math.sin(2 * Math.PI * this.lfo) + this.press * 0.5, 0, 1);
      const w = [(1 - x) * (1 - y), x * (1 - y), (1 - x) * y, x * y];
      let s = 0; for (let k = 0; k < 4; k++) s += this.r[k].next(inc, idx[k]) * w[k];
      out[i] += this.f.run(s) * this.env.next() * this.gain * 0.55;
    }
  }
}

export default {
  id: "vector", name: "Vector", family: "vector",
  summary: "Four waves at the corners of a square, blended by a point that follows a path, orbits, or your hand.",
  lesson: "Blending sources is the oldest way to make a new one. A path through the blend gives a note a journey; an orbit keeps it alive.",
  params, Voice,
  presets: {
    "Journey pad": { a: 3, b: 7, c: 12, d: 14, x: 0.1, y: 0.1, pathX: 0.7, pathY: 0.6, pathTime: 3, orbit: 0.1, attack: 0.4, sustain: 0.9, release: 1.5 },
    "Breathing reed": { a: 6, b: 13, c: 3, d: 15, x: 0.2, y: 0.5, pathX: 0.3, pathY: -0.3, pathTime: 0.4, orbit: 0.03, orbitRate: 5, attack: 0.05, sustain: 0.85 },
  },
};
