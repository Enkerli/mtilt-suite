// SPDX-License-Identifier: CC0-1.0
/**
 * Recorded sound for the two engines that play it: PCM (a sample played back
 * at the note's pitch, Fairlight to Korg M1) and granular (tiny overlapping
 * grains from anywhere in it, after Xenakis and Roads).
 *
 * The recordings come in as assets beside the preset (`{ samples: [...] }`),
 * each with its root note, key range and velocity range, and its licence on
 * the preset: a preset made from VSCO 2 CE samples is as open as they are; one
 * made from your own take stays private. Without assets, both engines play a
 * small sound made here, so they always make a sound.
 */
import { AMP, BaseVoice, P } from "../engine.js";
import { Rng, Svf, TAU, clamp, midiToHz } from "../dsp.js";

/** A zone: { data: Float32Array, sampleRate, root, lo, hi, velLo, velHi, loopStart?, loopEnd? }. */
let fallback = null;
export function fallbackSample() {
  if (fallback) return fallback;
  const sr = 44100, n = sr * 2, data = new Float32Array(n), f = midiToHz(60);
  for (let k = 1; k <= 24; k++) {
    const a = (k % 2 ? 1 : 0.5) / k, t60 = 2.5 / k ** 0.6, stretch = 1 + 0.0004 * k * k;
    for (let i = 0; i < n; i++) data[i] += a * Math.sin((TAU * f * k * stretch * i) / sr) * Math.exp((-6.9 * i) / (t60 * sr));
  }
  let m = 0; for (const v of data) m = Math.max(m, Math.abs(v)); for (let i = 0; i < n; i++) data[i] /= m;
  fallback = { data, sampleRate: sr, root: 60, lo: 0, hi: 127, velLo: 0, velHi: 127, name: "made here" };
  return fallback;
}

/** The zone for a note and velocity: in range if any, else the nearest root. */
export function pickZone(samples, note, vel) {
  const list = samples?.length ? samples : [fallbackSample()], v = Math.round(vel * 127);
  const inRange = list.filter((z) => note >= (z.lo ?? 0) && note <= (z.hi ?? 127) && v >= (z.velLo ?? 0) && v <= (z.velHi ?? 127));
  const pool = inRange.length ? inRange : list;
  return pool.reduce((a, b) => (Math.abs(b.root - note) < Math.abs(a.root - note) ? b : a));
}

const read = (d, x) => { const i = Math.floor(x), f = x - i; return i + 1 < d.length ? d[i] + (d[i + 1] - d[i]) * f : i < d.length ? d[i] : 0; };

// ── PCM ───────────────────────────────────────────────────────────────────────

const pcmParams = [
  P("start", "Start later", 0, 0.5, 0, { ends: ["from the attack", "skip the attack"] }),
  P("tune", "Tune", -100, 100, 0, { ends: ["flat", "sharp"] }),
  P("loop", "Loop", 0, 1, 0, { curve: "int", choices: ["play through", "loop the middle"] }),
  P("loopAt", "Loop start", 0.05, 0.95, 0.4, { group: "loop" }),
  P("loopLen", "Loop length", 0.01, 0.5, 0.15, { curve: "exp", group: "loop" }),
  P("cutoff", "Cutoff", 80, 20000, 20000, { curve: "exp", ends: ["dark", "as recorded"], group: "filter" }),
  P("velCutoff", "Velocity to brightness", 0, 1, 0.3, { group: "filter" }),
  P("resonance", "Resonance", 0, 0.9, 0, { group: "filter" }),
  ...AMP,
];

class PcmVoice extends BaseVoice {
  constructor(sr) { super(sr); this.f = new Svf(sr); this.samples = []; this.zone = null; this.pos = 0; }
  setAssets(a) { this.samples = a?.samples ?? []; }
  strike() { this.zone = pickZone(this.samples, this.note, this.vel); this.pos = this.p.start * this.zone.data.length; }
  render(out, from, to) {
    const p = this.p, z = this.zone ?? (this.strike(), this.zone), d = z.data;
    const rate = (z.sampleRate / this.sr) * 2 ** ((this.pitch - z.root) / 12 + p.tune / 1200);
    const ls = Math.floor((z.loopStart ?? p.loopAt * d.length)), le = Math.min(d.length - 2, Math.floor(z.loopEnd ?? ls + p.loopLen * d.length));
    this.f.set(p.cutoff * (1 - p.velCutoff + p.velCutoff * this.vel) * (1 + this.press), p.resonance);
    for (let i = from; i < to; i++) {
      if (p.loop && this.pos >= le && le > ls + 8) this.pos -= le - ls;
      const y = read(d, this.pos); this.pos += rate;
      out[i] += (p.cutoff >= 19999 ? y : this.f.run(y)) * this.env.next() * this.gain * 0.6;
    }
  }
}

export const pcm = {
  id: "pcm", name: "PCM", family: "sample playback", needsSamples: true,
  summary: "A recording played back at the note's pitch, looped or not, through a filter and an envelope.",
  lesson: "A sample holds a real instrument's attack better than any model. Looping the middle and shaping the end makes a short recording hold as long as you like.",
  params: pcmParams, Voice: PcmVoice,
  presets: { "As recorded": {}, "Looped and soft": { start: 0.1, loop: 1, loopAt: 0.3, loopLen: 0.2, cutoff: 3000, attack: 0.2, sustain: 0.9, release: 0.8 } },
};

// ── Granular ──────────────────────────────────────────────────────────────────

const granParams = [
  P("position", "Where in the sound", 0, 1, 0.3, { ends: ["the attack", "the end"] }),
  P("scan", "Travel", -1, 1, 0.05, { ends: ["backward", "forward"], group: "motion" }),
  P("spread", "Scatter", 0, 0.5, 0.05, { ends: ["one place", "everywhere"], group: "motion" }),
  P("size", "Grain size", 0.005, 0.4, 0.08, { curve: "exp", ends: ["clicks", "smears"] }),
  P("density", "Grains a second", 2, 200, 40, { curve: "exp", ends: ["sparse", "dense"] }),
  P("pitchJitter", "Pitch scatter", 0, 100, 5, { ends: ["in tune", "a cloud"] }),
  P("window", "Grain edge", 0, 1, 0.2, { ends: ["soft", "hard"] }),
  P("cutoff", "Cutoff", 80, 20000, 12000, { curve: "exp", group: "filter" }),
  ...AMP,
];

class GranVoice extends BaseVoice {
  constructor(sr) { super(sr); this.samples = []; this.grains = []; this.acc = 0; this.rng = new Rng(17); this.f = new Svf(sr); this.t = 0; this.zone = null; }
  setAssets(a) { this.samples = a?.samples ?? []; }
  strike() { this.zone = pickZone(this.samples, this.note, this.vel); this.t = 0; this.grains = []; this.acc = 1; }
  render(out, from, to) {
    const p = this.p, sr = this.sr, z = this.zone ?? (this.strike(), this.zone), d = z.data;
    const keyRate = (z.sampleRate / sr) * 2 ** ((this.pitch - z.root) / 12);
    const glen = Math.max(8, Math.round(p.size * sr)), per = p.density * (1 + this.press) / sr;
    this.f.set(p.cutoff, 0.1);
    for (let i = from; i < to; i++) {
      this.t += 1 / sr;
      this.acc += per;
      if (this.acc >= 1 && this.grains.length < 64) {
        this.acc -= 1;
        let at = p.position + p.scan * this.t * 0.1 + p.spread * this.rng.noise() + this.mod * 0.3;
        at = ((at % 1) + 1) % 1;
        const cents = p.pitchJitter * this.rng.noise();
        this.grains.push({ pos: at * (d.length - glen * 2 * keyRate), inc: keyRate * 2 ** (cents / 1200), age: 0, len: glen });
      }
      let y = 0;
      for (let g = this.grains.length - 1; g >= 0; g--) {
        const gr = this.grains[g], u = gr.age / gr.len;
        const edge = p.window * 0.45 + 0.05, w = u < edge ? 0.5 - 0.5 * Math.cos((Math.PI * u) / edge) : u > 1 - edge ? 0.5 - 0.5 * Math.cos((Math.PI * (1 - u)) / edge) : 1;
        y += read(d, gr.pos) * w; gr.pos += gr.inc; gr.age++;
        if (gr.age >= gr.len) this.grains.splice(g, 1);
      }
      const norm = 1 / Math.sqrt(Math.max(1, p.density * p.size));
      out[i] += this.f.run(y * norm) * this.env.next() * this.gain * 1.8;
    }
  }
}

export const granular = {
  id: "granular", name: "Granular", family: "granular", needsSamples: true,
  summary: "Tiny overlapping grains from anywhere in a recording: freeze a moment, smear it, or scatter it into a cloud.",
  lesson: "Grains separate a sound's time from its pitch. Hold the place still and a moment of a recording becomes a held note; scatter it and it becomes a texture.",
  params: granParams, Voice: GranVoice,
  presets: { "Frozen moment": { position: 0.25, scan: 0, spread: 0.01, size: 0.12, density: 60, attack: 0.3, sustain: 0.9, release: 1 }, "Cloud": { position: 0.5, scan: 0.3, spread: 0.3, size: 0.04, density: 120, pitchJitter: 40, attack: 0.5, sustain: 0.9, release: 2 } },
};

export function clampZone(z) { return { ...z, root: clamp(z.root ?? 60, 0, 127) }; }
