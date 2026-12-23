// SPDX-License-Identifier: CC0-1.0
/**
 * Wavesequence: the note steps through a list of waves in time, each step
 * gliding into the next (Korg's Wavestation). A short list at a fast rate is
 * a texture; a slow one is a sound that changes its mind as it holds.
 */
import { AMP, BaseVoice, P } from "../engine.js";
import { Svf, TABLE_NAMES, midiToHz } from "../dsp.js";
import { TableReader } from "./wavetable.js";

const COUNT = TABLE_NAMES.length;
const params = [
  P("start", "First wave", 0, COUNT - 1, 9, { curve: "int", choices: TABLE_NAMES }),
  P("stride", "Step between waves", -7, 7, 3, { curve: "int" }),
  P("steps", "Steps", 2, 8, 4, { curve: "int" }),
  P("rate", "Steps a second", 0.3, 40, 4, { curve: "exp", ends: ["slow", "a buzz"], group: "motion" }),
  P("glide", "Glide between steps", 0, 1, 0.5, { ends: ["hard cuts", "smooth"], group: "motion" }),
  P("loop", "Loop", 0, 2, 1, { curve: "int", choices: ["once", "around", "back and forth"], group: "motion" }),
  P("velRate", "Velocity to rate", 0, 1, 0.3, { group: "motion" }),
  P("cutoff", "Cutoff", 80, 18000, 7000, { curve: "exp", group: "filter" }),
  P("resonance", "Resonance", 0, 0.9, 0.15, { group: "filter" }),
  ...AMP,
];

/** The wave index of step j for these settings, and the position along the sequence at time t. */
export function sequenceOf(p) {
  const s = []; for (let j = 0; j < p.steps; j++) s.push((((p.start + j * p.stride) % COUNT) + COUNT) % COUNT);
  return s;
}
function placeAt(p, steps) {
  const n = p.steps;
  if (p.loop === 0) return Math.min(steps, n - 1);
  if (p.loop === 1) return steps % n;
  const per = 2 * (n - 1) || 1, m = steps % per; return m < n - 1 ? m : per - m;
}

class Voice extends BaseVoice {
  constructor(sr) { super(sr); this.r = new TableReader(); this.f = new Svf(sr); this.t = 0; }
  setParams(p) { super.setParams(p); this.seq = sequenceOf(p); }
  strike() { this.t = 0; }
  render(out, from, to) {
    const p = this.p, sr = this.sr, inc = midiToHz(this.pitch) / sr, seq = this.seq;
    const rate = p.rate * (1 + p.velRate * (this.vel - 0.5) * 2) * (1 + this.mod) / sr;
    this.f.set(p.cutoff * (1 + this.press * 2), p.resonance);
    const sharp = 1 / Math.max(0.02, p.glide);
    for (let i = from; i < to; i++) {
      this.t += rate;
      const whole = Math.floor(this.t), frac = this.t - whole;
      const a = seq[placeAt(p, whole)], b = seq[placeAt(p, whole + 1)];
      const blend = p.loop === 0 && whole >= p.steps - 1 ? 0 : Math.min(1, Math.max(0, (frac - (1 - 1 / sharp)) * sharp));
      // blend between two possibly distant waves: read both at the same phase
      const ph = this.r.ph;
      const ya = this.r.next(inc, a);
      let y = ya;
      if (blend > 0 && b !== a) { const keep = this.r.ph; this.r.ph = ph; const yb = this.r.next(inc, b); this.r.ph = keep; y = ya + (yb - ya) * blend; }
      out[i] += this.f.run(y) * this.env.next() * this.gain * 0.5;
    }
  }
}

export default {
  id: "wavesequence", name: "Wavesequence", family: "wavesequence",
  summary: "Steps through a list of waves as the note holds, gliding or cutting between them.",
  lesson: "Change over time is what makes a held note interesting. A sequence of waves is rhythm inside the timbre.",
  params, Voice,
  presets: {
    "Shifting organ": { start: 4, stride: 1, steps: 4, rate: 0.8, glide: 0.9, attack: 0.05, sustain: 0.9, release: 0.5 },
    "Glass rhythm": { start: 14, stride: -5, steps: 6, rate: 8, glide: 0.1, loop: 1, attack: 0.002, decay: 1.5, sustain: 0.4 },
  },
};
