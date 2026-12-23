// SPDX-License-Identifier: CC0-1.0
/**
 * Phase distortion: a cosine read at an uneven speed, faster through part of
 * each cycle, so it bends toward a saw, a square or a pulse (Casio's CZ
 * series). The "resonant" waves sweep a hidden partial through a window, the
 * CZ's way of sounding like a resonant filter without one.
 */
import { AMP, BaseVoice, P } from "../engine.js";
import { Decay, TAU, midiToHz } from "../dsp.js";

export const WAVES = ["saw", "square", "pulse", "resonant saw", "resonant triangle"];
const params = [
  P("wave", "Wave", 0, WAVES.length - 1, 0, { curve: "int", choices: WAVES }),
  P("dcw", "Bend", 0, 1, 0.4, { ends: ["cosine", "fully bent"] }),
  P("dcwEnv", "Bend on strike", 0, 1, 0.5, { group: "motion" }),
  P("dcwTime", "Bend settle", 0.01, 6, 0.5, { curve: "exp", group: "motion" }),
  P("line2", "Second line", 0, 1, 0, { ends: ["off", "equal"] }),
  P("detune", "Second line detune", 0, 30, 8, { ends: ["unison", "wide"] }),
  P("line2Wave", "Second line wave", 0, WAVES.length - 1, 1, { curve: "int", choices: WAVES }),
  ...AMP,
];

/** One sample of a CZ-style wave at phase ph (0–1) with bend d (0–1). */
export function pdWave(wave, ph, d) {
  const knee = 0.5 - 0.49 * d;
  const warp = (x) => (x < knee ? (x * 0.5) / knee : 0.5 + ((x - knee) * 0.5) / (1 - knee));
  switch (wave) {
    case 0: return -Math.cos(TAU * warp(ph));
    case 1: { const half = (ph * 2) % 1; const w = warp(half); return Math.cos(Math.PI * w) * (ph < 0.5 ? 1 : -1); }
    case 2: { const k2 = 1 - 0.95 * d; return ph < k2 ? -Math.cos((TAU * ph) / k2) : -1; }
    case 3: return (1 - ph) * Math.cos(TAU * ph * (1 + d * 14)) * 1.2;
    default: { const win = ph < 0.5 ? 2 * ph : 2 - 2 * ph; return win * Math.cos(TAU * ph * (1 + d * 14)) * 1.2; }
  }
}

class Voice extends BaseVoice {
  constructor(sr) { super(sr); this.ph = 0; this.ph2 = 0.3; this.de = new Decay(sr); }
  setParams(p) { super.setParams(p); this.de.set(p.dcwTime * 3); }
  strike() { this.de.strike(1); }
  render(out, from, to) {
    const p = this.p, sr = this.sr, hz = midiToHz(this.pitch), inc = hz / sr, inc2 = inc * 2 ** (p.detune / 1200);
    const guard = Math.min(1, 1800 / hz);
    for (let i = from; i < to; i++) {
      const d = Math.min(1, (p.dcw + p.dcwEnv * this.de.next() * this.vel + this.press * 0.4 + this.mod * 0.3) * guard);
      let y = pdWave(p.wave, this.ph, d);
      if (p.line2 > 0) y = (y + p.line2 * pdWave(p.line2Wave, this.ph2, d)) / (1 + p.line2);
      this.ph += inc; if (this.ph >= 1) this.ph -= 1;
      this.ph2 += inc2; if (this.ph2 >= 1) this.ph2 -= 1;
      out[i] += y * this.env.next() * this.gain * 0.5;
    }
  }
}

export default {
  id: "phasedist", name: "Phase distortion", family: "phase distortion",
  summary: "A cosine bent toward a saw, square or pulse by reading it unevenly; the resonant waves fake a filter peak.",
  lesson: "Bending how fast you read a wave is another way to add harmonics. Moving the bend over time sounds like a filter sweep, with a glassier edge.",
  params, Voice,
  presets: {
    "CZ-ish brass": { wave: 0, dcw: 0.2, dcwEnv: 0.7, dcwTime: 0.4, line2: 0.6, detune: 9, attack: 0.04, sustain: 0.8 },
    "Resonant pluck": { wave: 3, dcw: 0.1, dcwEnv: 0.9, dcwTime: 0.25, attack: 0.001, decay: 0.8, sustain: 0.1, release: 0.15 },
  },
};
