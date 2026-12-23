// SPDX-License-Identifier: CC0-1.0
/**
 * Formant: a buzzing source shaped by three resonances that move together
 * from one vowel to the next, the way a mouth shapes a voice (source-filter
 * speech synthesis, after Klatt). Breath noise rides on the same resonances,
 * so a whisper keeps its vowel.
 */
import { AMP, BaseVoice, P } from "../engine.js";
import { BlepOsc, Rng, Svf, clamp, midiToHz } from "../dsp.js";

/** Peterson and Barney's averages (adult voice), Hz, for a, e, i, o, u. */
export const VOWELS = [
  { name: "a", f: [730, 1090, 2440] }, { name: "e", f: [530, 1840, 2480] }, { name: "i", f: [270, 2290, 3010] },
  { name: "o", f: [570, 840, 2410] }, { name: "u", f: [300, 870, 2240] },
];
const GAINS = [1, 0.5, 0.25];

const params = [
  P("vowel", "Vowel", 0, 4, 0, { ends: ["a", "u"] }),
  P("vowelEnv", "Vowel move on strike", -2, 2, 0, { group: "motion" }),
  P("vowelTime", "Vowel move time", 0.02, 3, 0.3, { curve: "exp", group: "motion" }),
  P("shift", "Mouth size", 0.6, 1.8, 1, { curve: "exp", ends: ["large", "small"] }),
  P("width", "Resonance", 0.3, 0.97, 0.8, { ends: ["broad", "sharp"] }),
  P("buzz", "Buzz", 0, 1, 0.6, { ends: ["soft", "pressed"] }),
  P("breathy", "Breath", 0, 1, 0.1, { ends: ["clear", "whispered"] }),
  P("vibrato", "Vibrato", 0, 1, 0.25, { group: "expression" }),
  P("vibRate", "Vibrato rate", 3, 8, 5.5, { group: "expression" }),
  ...AMP,
];

export function formantsAt(v) {
  v = clamp(v, 0, 4); const i = Math.min(3, Math.floor(v)), f = v - i;
  return VOWELS[i].f.map((x, k) => x + (VOWELS[i + 1].f[k] - x) * f);
}

class Voice extends BaseVoice {
  constructor(sr) { super(sr); this.o = new BlepOsc(); this.bp = [new Svf(sr), new Svf(sr), new Svf(sr)]; this.rng = new Rng(13); this.vib = 0; this.t = 0; }
  strike() { this.t = 0; }
  render(out, from, to) {
    const p = this.p, sr = this.sr, vibInc = p.vibRate / sr;
    for (let i = from; i < to; i++) {
      if ((i & 31) === 0) {
        const move = p.vowelEnv * Math.exp(-this.t / p.vowelTime);
        const fs = formantsAt(p.vowel + p.vowelEnv - move + this.mod * 2);
        for (let k = 0; k < 3; k++) this.bp[k].set(fs[k] * p.shift, p.width);
      }
      this.t += 1 / sr;
      this.vib += vibInc; if (this.vib >= 1) this.vib -= 1;
      const v = 1 + Math.sin(2 * Math.PI * this.vib) * p.vibrato * 0.008 * Math.min(1, this.t * 2);
      const inc = (midiToHz(this.pitch) * v) / sr;
      const src = this.o.next(inc, p.buzz, 0.1 + 0.3 * (1 - p.buzz)) * (1 - p.breathy) + this.rng.noise() * p.breathy * 1.5;
      let y = 0;
      for (let k = 0; k < 3; k++) { this.bp[k].run(src); y += this.bp[k].bp * GAINS[k]; }
      out[i] += y * this.env.next() * this.gain * (0.6 + this.press * 0.4);
    }
  }
}

export default {
  id: "formant", name: "Formant", family: "source and filter",
  summary: "A buzz through three resonances that glide between vowels, with breath that keeps the vowel.",
  lesson: "Vowels are where the resonances sit, not which note is sung. Move the resonances and the same buzz says a different word.",
  params, Voice,
  presets: {
    "Choir oo": { vowel: 4, shift: 1.1, width: 0.85, buzz: 0.3, breathy: 0.2, vibrato: 0.35, attack: 0.25, sustain: 0.9, release: 0.6 },
    "Talking bass": { vowel: 1, vowelEnv: -1, vowelTime: 0.15, shift: 0.8, buzz: 0.9, attack: 0.005, decay: 0.5, sustain: 0.6, release: 0.1 },
  },
};
