// SPDX-License-Identifier: CC0-1.0
/**
 * Waveguide wind: air pressure travelling up and down a tube, kept going by a
 * reed or an air jet at the mouth (Smith's digital waveguides; the clarinet and
 * flute of Cook and Scavone's Synthesis ToolKit). A light cousin of Vane's
 * WindCore, here so the matcher and the morph can reach a blown sound too.
 */
import { AMP, BaseVoice, P } from "../engine.js";
import { Delay, OnePole, Rng, clamp, midiToHz } from "../dsp.js";

const params = [
  P("mouth", "Mouth", 0, 1, 0, { curve: "int", choices: ["reed (clarinet)", "air jet (flute)"] }),
  P("breath", "Breath", 0.2, 1, 0.65, { ends: ["soft", "forced"] }),
  P("velBreath", "Velocity to breath", 0, 1, 0.4, { ends: ["even", "harder blows harder"] }),
  P("noise", "Air noise", 0, 1, 0.15, { ends: ["pure", "airy"] }),
  P("stiffness", "Reed or jet stiffness", 0, 1, 0.5, { ends: ["loose", "stiff"] }),
  P("aperture", "Reed opening or jet length", 0, 1, 0.5, { ends: ["closed", "open"] }),
  P("loss", "Bore brightness", 0, 1, 0.5, { ends: ["dark wood", "bright metal"] }),
  P("vibrato", "Vibrato", 0, 1, 0.1, { group: "expression" }),
  P("vibRate", "Vibrato rate", 3, 8, 5.2, { group: "expression" }),
  ...AMP,
];

class Voice extends BaseVoice {
  constructor(sr) {
    super(sr); this.bore = new Delay(Math.ceil(sr / 20) + 8); this.jet = new Delay(Math.ceil(sr / 20) + 8);
    this.lp = new OnePole(); this.dc = 0; this.dcx = 0; this.rng = new Rng(9); this.vib = 0; this.out1 = 0; this.hp = 0;
  }
  strike() { this.bore.clear(); this.jet.clear(); this.lp.y = 0; }
  render(out, from, to) {
    const p = this.p, sr = this.sr, jet = p.mouth >= 1;
    this.lp.setHz(1500 + p.loss ** 2 * 9000, sr);
    // the loop filter delays the wave a little; take that off the tube so the note is in tune
    const w0 = (2 * Math.PI * midiToHz(this.pitch)) / sr, a = 1 - this.lp.c;
    const lpDelay = Math.atan2(a * Math.sin(w0), 1 - a * Math.cos(w0)) / w0;
    const breathBase = clamp(p.breath * (1 - p.velBreath + p.velBreath * (0.5 + this.vel)) + this.press * 0.3, 0, 1.4);
    const vibInc = p.vibRate / sr;
    for (let i = from; i < to; i++) {
      this.vib += vibInc; if (this.vib >= 1) this.vib -= 1;
      const v = Math.sin(2 * Math.PI * this.vib) * (p.vibrato * 0.006 + this.mod * 0.01);
      const f0 = midiToHz(this.pitch) * (1 + v);
      const e = this.env.next();
      const breath = breathBase * e;
      const air = breath * (1 + p.noise * 0.25 * this.rng.noise());
      let y;
      if (!jet) {
        const len = clamp(sr / f0 / 2 - lpDelay, 2, this.bore.buf.length - 4);
        const back = -0.95 * this.lp.run(this.bore.read(len));
        const diff = back - air * 0.7;
        const slope = -0.2 - p.stiffness * 0.4, offset = 0.55 + p.aperture * 0.3;
        const refl = clamp(offset + slope * diff, -1, 1);
        this.bore.write(air * 0.7 + diff * refl);
        y = this.bore.read(len);
      } else {
        const len = clamp(sr / (f0 * 2 / 3) - lpDelay + 1.2, 4, this.bore.buf.length - 4); // a flute overblows: tune the tube a fifth low (as the STK flute does)
        let temp = -this.lp.run(this.bore.read(len));
        // dc blocker
        const d = temp - this.dcx + 0.995 * this.dc; this.dcx = temp; this.dc = d; temp = d;
        let pd = air - 0.5 * temp;
        this.jet.write(pd);
        pd = this.jet.read(clamp(len * (0.2 + p.aperture * 0.3), 2, this.jet.buf.length - 4));
        const g = 1 + p.stiffness;
        let j = pd * g; j = clamp(j * (j * j - 1), -1, 1);
        this.bore.write(j + 0.5 * temp);
        y = this.bore.read(len);
      }
      // the bell lets the highs out: a gentle high pass on what we hear
      const hp = y - this.out1 * 0.6; this.out1 = y;
      out[i] += hp * this.gain * (jet ? 0.6 : 2.4);
    }
  }
}

export default {
  id: "waveguide", name: "Waveguide wind", family: "physical model",
  summary: "A tube kept singing by a reed or an air jet; breath, stiffness and the bore's brightness shape it as a player would.",
  lesson: "A reed on a cylinder speaks in odd harmonics (a clarinet); a jet across an open tube speaks in all of them (a flute). Blowing harder brightens both, and too hard makes them squeak.",
  params, Voice,
  presets: {
    "Clarinet": { mouth: 0, breath: 0.6, stiffness: 0.5, aperture: 0.5, loss: 0.4, noise: 0.08, attack: 0.03, sustain: 0.95, release: 0.06 },
    "Flute": { mouth: 1, breath: 0.75, noise: 0.35, stiffness: 0.3, aperture: 0.45, loss: 0.55, vibrato: 0.3, attack: 0.06, sustain: 0.95, release: 0.08 },
  },
};
