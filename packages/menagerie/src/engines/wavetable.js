// SPDX-License-Identifier: CC0-1.0
/**
 * Wavetable: one cycle at a time, read from a row of sixteen waves, with the
 * reading place free to move between them (PPG, Waldorf). Moving the place is
 * the sound's motion: an envelope, velocity, an LFO or your breath can sweep it.
 *
 * Also here: the reader that wavesequence and vector share.
 */
import { AMP, BaseVoice, P } from "../engine.js";
import { Decay, Svf, TABLE_NAMES, builtinTables, clamp, midiToHz, mipFor, readTable } from "../dsp.js";

const LAST = TABLE_NAMES.length - 1;

/** A phase reader that blends two neighbouring tables at a fractional position. */
export class TableReader {
  constructor(tables = builtinTables()) { this.tables = tables; this.ph = 0; }
  /** pos: 0 … tables.length-1 (fractional blends neighbours). */
  next(inc, pos) {
    const t = this.tables, L = mipFor(inc), i = clamp(Math.floor(pos), 0, t.length - 1), f = pos - i;
    let y = readTable(t[i], L, this.ph);
    if (f > 1e-4 && i + 1 < t.length) y += (readTable(t[i + 1], L, this.ph) - y) * f;
    this.ph += inc; if (this.ph >= 1) this.ph -= 1;
    return y;
  }
}

const params = [
  P("position", "Wave", 0, LAST, 4, { ends: [TABLE_NAMES[0], TABLE_NAMES[LAST]] }),
  P("sweep", "Wave sweep", -LAST, LAST, 3, { ends: ["sweeps down", "sweeps up"], group: "motion" }),
  P("sweepTime", "Sweep time", 0.02, 6, 0.6, { curve: "exp", ends: ["quick", "slow"], group: "motion" }),
  P("velPos", "Velocity to wave", -6, 6, 1.5, { group: "motion" }),
  P("lfoRate", "Wobble rate", 0.05, 12, 0.8, { curve: "exp", group: "motion" }),
  P("lfoDepth", "Wobble depth", 0, 4, 0, { ends: ["still", "wide"], group: "motion" }),
  P("unison", "Second voice detune", 0, 40, 6, { ends: ["one voice", "wide chorus"] }),
  P("cutoff", "Cutoff", 80, 18000, 9000, { curve: "exp", ends: ["dark", "open"], group: "filter" }),
  P("resonance", "Resonance", 0, 0.9, 0.1, { group: "filter" }),
  ...AMP,
];

class Voice extends BaseVoice {
  constructor(sr) { super(sr); this.a = new TableReader(); this.b = new TableReader(); this.b.ph = 0.37; this.sw = new Decay(sr); this.f = new Svf(sr); this.lfo = 0; }
  setParams(p) { super.setParams(p); this.sw.set(p.sweepTime * 3); }
  strike() { this.sw.strike(1); }
  render(out, from, to) {
    const p = this.p, sr = this.sr, hz = midiToHz(this.pitch), inc = hz / sr;
    const det = 2 ** (p.unison / 1200), mix = p.unison > 0.5 ? 0.5 : 0;
    const base = p.position + p.velPos * (this.vel - 0.6) + this.press * 3 + this.mod * 2;
    this.f.set(p.cutoff * (1 + this.press), p.resonance);
    const lfoInc = p.lfoRate / sr;
    for (let i = from; i < to; i++) {
      this.lfo += lfoInc; if (this.lfo >= 1) this.lfo -= 1;
      const pos = clamp(base + p.sweep * (1 - this.sw.next()) + p.lfoDepth * Math.sin(2 * Math.PI * this.lfo), 0, LAST);
      let y = this.a.next(inc, pos);
      if (mix) y = (y + this.b.next(inc * det, pos)) * 0.6;
      out[i] += this.f.run(y) * this.env.next() * this.gain * 0.5;
    }
  }
}

export default {
  id: "wavetable", name: "Wavetable", family: "wavetable",
  summary: "A row of sixteen single-cycle waves; the reading place sweeps across them with an envelope, velocity, a wobble or your breath.",
  lesson: "A wavetable is a timbre you can travel. Sweeping it is like a filter that can also change the wave's character, not only its brightness.",
  params, Voice,
  presets: {
    "Opening vowel": { position: 6, sweep: 2, sweepTime: 0.8, velPos: 1, attack: 0.02, sustain: 0.8 },
    "Glass sweep": { position: 10, sweep: 4, sweepTime: 2.5, lfoDepth: 0.4, lfoRate: 0.3, unison: 9, attack: 0.15, sustain: 0.9, release: 1.2 },
  },
};
