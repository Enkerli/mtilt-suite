// SPDX-License-Identifier: CC0-1.0
/**
 * Karplus-Strong: a burst of noise fed round a delay as long as one period of
 * the note, a little duller each time round (Karplus and Strong, 1983; Jaffe
 * and Smith's extensions for pick position, stretch and tuning). The simplest
 * physical model, and a convincing plucked string.
 */
import { BaseVoice, P } from "../engine.js";
import { AllPass1, Delay, OnePole, Rng, Svf, clamp, midiToHz } from "../dsp.js";

const params = [
  P("bright", "Brightness", 0, 1, 0.6, { ends: ["nylon", "steel"] }),
  P("t60", "Ring", 0.1, 20, 3, { curve: "exp", ends: ["muted", "rings on"] }),
  P("pick", "Pick position", 0.02, 0.5, 0.15, { ends: ["by the bridge", "mid string"] }),
  P("hardness", "Pluck", 0, 1, 0.7, { ends: ["finger", "hard pick"] }),
  P("stretch", "Stiffness", 0, 1, 0.1, { ends: ["slack", "stiff like a piano wire"] }),
  P("body", "Body", 0, 1, 0.3, { ends: ["bare string", "boxy body"] }),
  P("bodyHz", "Body size", 80, 800, 200, { curve: "exp", ends: ["large", "small"] }),
  P("release", "Damping on release", 0.01, 2, 0.15, { curve: "exp", ends: ["stops", "rings"], group: "shape" }),
  P("velocity", "Velocity", 0, 1, 0.7, { ends: ["even", "touchy"], group: "shape" }),
];

class Voice extends BaseVoice {
  constructor(sr) {
    super(sr); this.d = new Delay(Math.ceil(sr / 20) + 8); this.lp = new OnePole(); this.ap = [new AllPass1(), new AllPass1()];
    this.ex = new OnePole(); this.rng = new Rng(3); this.b1 = new Svf(sr); this.b2 = new Svf(sr); this.level = 0; this.burst = null; this.k = 0; this.y1 = 0;
  }
  setParams(p) { this.p = p; this.b1.set(p.bodyHz, 0.7); this.b2.set(p.bodyHz * 4.3, 0.6); }
  noteOn(note, vel, legato = false) {
    this.note = note; this.vel = vel; this.on = true;
    if (legato) return; // a slur on a string: the pitch moves, the string keeps ringing
    this.gain = this.velGain(vel); this.level = 1; this.strike();
  }
  noteOff() { this.on = false; }
  get active() { return this.level > 1e-4 || this.on; }
  strike() {
    const p = this.p, sr = this.sr, n = Math.max(2, Math.round(sr / midiToHz(this.pitch)));
    this.ex.setHz(400 + (p.hardness * (0.5 + this.vel * 0.5)) ** 2 * 12000, sr);
    const raw = new Float32Array(n), out = new Float32Array(n), off = Math.max(1, Math.round(p.pick * n));
    for (let i = 0; i < n; i++) raw[i] = this.ex.run(this.rng.noise());
    for (let i = 0; i < n; i++) out[i] = raw[i] - (i >= off ? raw[i - off] : 0);
    let m = 0; for (const v of out) m += v; m /= n; for (let i = 0; i < n; i++) out[i] -= m;
    this.burst = out; this.k = 0;
  }
  render(out, from, to) {
    const p = this.p, sr = this.sr, f0 = midiToHz(this.pitch), w = (2 * Math.PI * f0) / sr;
    // loop filter: brightness sets its cutoff; ring sets the loss per trip
    const c = clamp(0.05 + p.bright * 0.94 + this.press * 0.05, 0.02, 0.999);
    const a = 1 - c; // y = c x + a y1
    const lpDelay = Math.atan2(a * Math.sin(w), 1 - a * Math.cos(w)) / w;
    const apA = -0.6 * p.stretch, apDelay = (1 - apA) / (1 + apA);
    for (const x of this.ap) x.a = apA;
    const len = clamp(sr / f0 - lpDelay - (p.stretch > 0 ? 2 * apDelay : 0), 2, this.d.buf.length - 4);
    const tripGain = 10 ** (-3 / (p.t60 * f0)), relGain = 10 ** (-3 / (p.release * f0));
    const loss = this.on ? tripGain : Math.min(tripGain, relGain);
    for (let i = from; i < to; i++) {
      let x = 0;
      if (this.burst && this.k < this.burst.length) x = this.burst[this.k++];
      let y = this.d.read(len);
      y = c * y + a * this.y1; this.y1 = y;
      if (p.stretch > 0) y = this.ap[1].run(this.ap[0].run(y));
      y *= loss;
      this.d.write(y + x);
      this.b1.run(y); this.b2.run(y);
      const s = y + p.body * (this.b1.bp * 1.2 + this.b2.bp * 0.6);
      this.level = this.level * 0.999 + Math.abs(y) * 0.001;
      out[i] += s * this.gain * 0.8;
    }
  }
}

export default {
  id: "karplus", name: "Karplus-Strong", family: "physical model",
  summary: "A plucked string: noise round a loop one period long, duller each time round.",
  lesson: "Where you pluck shapes the colour (by the bridge is thin and bright); how much each trip loses shapes the ring; stiffness stretches the partials like piano wire.",
  params, Voice,
  presets: {
    "Nylon": { bright: 0.35, t60: 2.5, pick: 0.2, hardness: 0.4, body: 0.5, bodyHz: 110 },
    "Steel": { bright: 0.75, t60: 5, pick: 0.1, hardness: 0.85, body: 0.25, bodyHz: 180 },
    "Koto-ish": { bright: 0.6, t60: 3, pick: 0.06, hardness: 0.9, stretch: 0.3, body: 0.15 },
    "Muted bass": { bright: 0.2, t60: 0.6, pick: 0.25, hardness: 0.3, body: 0.6, bodyHz: 90, release: 0.05 },
  },
};
