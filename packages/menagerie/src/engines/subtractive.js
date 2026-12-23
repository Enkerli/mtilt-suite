// SPDX-License-Identifier: CC0-1.0
/**
 * Subtractive: two bright oscillators, a sub and noise, carved by a resonant
 * filter that opens and closes with its own envelope. The classic analogue
 * voice (Moog, ARP, Prophet), and the one most sound-design lessons start from.
 */
import { AMP, BaseVoice, P } from "../engine.js";
import { BlepOsc, Decay, Rng, Svf, midiToHz } from "../dsp.js";

const params = [
  P("shape", "Wave", 0, 1, 0.2, { ends: ["saw", "pulse"] }),
  P("width", "Pulse width", 0.05, 0.5, 0.5, { ends: ["thin", "square"] }),
  P("detune", "Second oscillator", -24, 24, 0.1, { ends: ["below", "above"], group: "colour" }),
  P("osc2", "Second level", 0, 1, 0.4, { ends: ["off", "equal"] }),
  P("sub", "Sub octave", 0, 1, 0.2, { ends: ["off", "heavy"] }),
  P("noise", "Noise", 0, 1, 0.02, { ends: ["clean", "breathy"] }),
  P("cutoff", "Cutoff", 40, 16000, 1800, { curve: "exp", ends: ["dark", "open"], group: "filter" }),
  P("resonance", "Resonance", 0, 0.95, 0.25, { ends: ["smooth", "ringing"], group: "filter" }),
  P("envAmount", "Filter sweep", -4, 6, 2, { ends: ["closes", "opens"], group: "filter" }),
  P("fdecay", "Sweep time", 0.01, 4, 0.35, { curve: "exp", ends: ["snap", "slow"], group: "filter" }),
  P("keytrack", "Key follow", 0, 1, 0.5, { ends: ["fixed", "follows"], group: "filter" }),
  P("drive", "Drive", 0, 1, 0.1, { ends: ["clean", "saturated"] }),
  ...AMP,
];

class Voice extends BaseVoice {
  constructor(sr) {
    super(sr); this.o1 = new BlepOsc(); this.o2 = new BlepOsc(); this.so = new BlepOsc();
    this.f = new Svf(sr); this.fe = new Decay(sr); this.rng = new Rng(7);
  }
  setParams(p) { super.setParams(p); this.fe.set(p.fdecay * 3); }
  strike() { this.fe.strike(1); }
  render(out, from, to) {
    const p = this.p, sr = this.sr, hz = midiToHz(this.pitch);
    const i1 = hz / sr, i2 = (hz * 2 ** (p.detune / 12)) / sr, i3 = hz / 2 / sr;
    const base = p.cutoff * (hz / 261.6) ** p.keytrack;
    const g = this.gain, dr = 1 + p.drive * 6, norm = 1 / (1 + p.osc2 + p.sub);
    for (let i = from; i < to; i++) {
      if ((i & 15) === 0) {
        const oct = p.envAmount * this.fe.v * (0.4 + 0.6 * this.vel) + this.press * 1.5 + this.mod;
        this.f.set(base * 2 ** oct, p.resonance);
      }
      this.fe.next();
      let x = (this.o1.next(i1, p.shape, p.width) + p.osc2 * this.o2.next(i2, p.shape, p.width) + p.sub * this.so.next(i3, 1, 0.5)) * norm;
      x += p.noise * this.rng.noise();
      let y = this.f.run(x);
      if (p.drive > 0) y = Math.tanh(y * dr) / Math.tanh(dr);
      out[i] += y * this.env.next() * g * 0.7;
    }
  }
}

export default {
  id: "subtractive", name: "Subtractive", family: "subtractive",
  summary: "Bright oscillators carved by a resonant filter with its own sweep.",
  lesson: "Start bright and take away: the filter decides what the ear calls the sound's colour, and its sweep decides how the note moves.",
  params, Voice,
  presets: {
    "Round bass": { shape: 0, detune: -12, osc2: 0.5, sub: 0.6, cutoff: 260, resonance: 0.3, envAmount: 2.5, fdecay: 0.18, attack: 0.002, decay: 0.4, sustain: 0.6, release: 0.08 },
    "Soft brass": { shape: 0, detune: 0.08, osc2: 0.7, cutoff: 500, resonance: 0.1, envAmount: 2.2, fdecay: 0.5, attack: 0.06, sustain: 0.85, release: 0.25 },
    "Hollow lead": { shape: 1, width: 0.32, detune: 12, osc2: 0.25, cutoff: 2400, resonance: 0.45, envAmount: 0.8, fdecay: 0.3, attack: 0.01, sustain: 0.9, release: 0.2 },
  },
};
