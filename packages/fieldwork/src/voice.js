// SPDX-License-Identifier: CC0-1.0
/**
 * The voice that plays a sound study: harmonics plus noise, the same picture
 * the study was learned in, so what you hear is what the study says.
 *
 * Each note is a bank of up to 40 sine partials (stretched by the study's
 * inharmonicity) over eight bands of filtered noise. Every 64 samples the
 * voice works out each partial's level from the study: the zone's harmonic
 * shape at this pitch (sampled in frequency, so a body's resonances stay where
 * they are), the attack's own shape fading into the body's, the envelope, how
 * much brighter the sound is for how loud it is, and the controls.
 *
 * Articulations, all from the study:
 * - attack: the learned attack time, scoop and attack spectrum and noise;
 * - legato: with legato on, a new note while one is held glides there in the
 *   learned glide time, without a new attack;
 * - release and staccato: the learned release, from wherever the note is;
 * - swell: expression (CC2 breath or CC11, or a note's `press` curve) moves
 *   the level and, through the brightness rule, the colour;
 * - vibrato: the learned rate, depth and delay, scaled by the vibrato
 *   control and the mod wheel.
 *
 * When the study carries a shape model (articulate.js), the colour comes
 * from it instead of from the nearest zones: the network gives each
 * harmonic's and band's level for this pitch, velocity, moment and loudness,
 * so notes between those heard change colour smoothly. The envelope stays the
 * study's either way. `useShape = false` plays the zones.
 *
 * Plain JavaScript, so it runs in a Node render loop, in a browser's
 * AudioWorklet, and could be ported to C++ line for line, as Clair was.
 */
import { BANDS } from "./analyze.js";
import { seeded } from "./dsp.js";
import { zonesFor } from "./study.js";
import { predictShape } from "./articulate.js";

const BLOCK = 64;
const MAXH = 40;
const dbToLin = (d) => Math.exp(d * 0.11512925464970229);
const midiHz = (n) => 440 * Math.pow(2, (n - 69) / 12);

/** The six controls, each from −1 to 1, 0 being the study as learned. */
export const CONTROLS = {
  brightness: { label: "Brightness", what: "tilts the harmonics: up to 6 dB per octave brighter or darker" },
  breath: { label: "Breath", what: "the noise under the harmonics, up to 18 dB more or less" },
  attack: { label: "Attack", what: "the attack time, up to four times longer or shorter" },
  release: { label: "Release", what: "the release time, up to four times longer or shorter" },
  vibrato: { label: "Vibrato", what: "none at −1, the learned vibrato at 0, twice as deep at 1" },
  stretch: { label: "Stretch", what: "stretches the harmonics apart, as a stiffer string does (bell-like at 1)" },
};

class Band {
  constructor(sr, hz) {
    // a state-variable band-pass, about an octave wide
    this.g = Math.tan(Math.PI * Math.min(hz, sr * 0.45) / sr); this.k = 1 / 1.414;
    this.a1 = 1 / (1 + this.g * (this.g + this.k)); this.s1 = 0; this.s2 = 0; this.norm = 1;
  }
  tick(x) {
    const v1 = this.a1 * (this.s1 + this.g * (x - this.s2)), v2 = this.s2 + this.g * v1;
    this.s1 = 2 * v1 - this.s1; this.s2 = 2 * v2 - this.s2;
    return v1 * this.k * 2;  // band-pass, unity at the centre
  }
}

class Voice {
  constructor(sr, seed) {
    this.sr = sr; this.active = false; this.rand = seeded(seed);
    this.re = new Float64Array(MAXH); this.im = new Float64Array(MAXH);
    this.amp = new Float64Array(MAXH); this.target = new Float64Array(MAXH);
    this.bands = BANDS.map((hz) => new Band(sr, hz));
    this.bandAmp = new Float64Array(BANDS.length); this.bandTarget = new Float64Array(BANDS.length);
    this.harmDb = new Float64Array(MAXH);
  }
}

export class StudySynth {
  /** @param {number} sampleRate @param {{ voices?: number, study?: object }} [opts] */
  constructor(sampleRate, { voices = 8, study = null } = {}) {
    this.sr = sampleRate;
    this.voices = Array.from({ length: voices }, (_, i) => new Voice(sampleRate, 101 + i));
    this.controls = { brightness: 0, breath: 0, attack: 0, release: 0, vibrato: 0, stretch: 0 };
    this.expression = 1; this.mod = 0; this.bend = 0; this.legato = false; this.held = [];
    this.gain = 1; this.useShape = true;
    // measure each band's gain on white noise once, so a band asked for −30 dB gives −30 dB
    const probe = new Voice(sampleRate, 7), n = Math.round(sampleRate * 0.5);
    this.bandNorm = probe.bands.map((b, i) => {
      if (BANDS[i] > sampleRate * 0.45) return 0;
      let s = 0;
      for (let j = 0; j < n; j++) { const y = b.tick(probe.rand() * 2 - 1); if (j > 2000) s += y * y; }
      return 1 / Math.sqrt(s / (n - 2000));
    });
    if (study) this.load(study);
  }

  load(study) { this.study = study; this.legato = study.kind === "sustained" && this.legato; }

  setControl(name, v) { if (name in this.controls) this.controls[name] = Math.max(-1, Math.min(1, v)); }

  /** Raw MIDI: notes, CC1 mod wheel (vibrato), CC2/CC11 expression, CC74 brightness, CC68 legato, bend ±2. */
  midi(data) {
    const st = data[0] & 0xf0, a = data[1] ?? 0, b = data[2] ?? 0;
    if (st === 0x90 && b > 0) this.noteOn(a, b);
    else if (st === 0x80 || (st === 0x90 && b === 0)) this.noteOff(a);
    else if (st === 0xb0) {
      if (a === 1) this.mod = b / 127;
      else if (a === 2 || a === 11) this.expression = b / 127;
      else if (a === 74) this.controls.brightness = (b - 64) / 63;
      else if (a === 68) this.legato = b >= 64;
      else if (a === 120 || a === 123) this.allOff(a === 120);
    } else if (st === 0xe0) this.bend = ((((b << 7) | a) - 8192) / 8192) * 2;
  }

  noteOn(n, vel = 100) {
    if (!this.study) return;
    const st = this.study;
    if (this.legato && this.held.length) {
      // glide the sounding voice to the new note, no new attack
      const v = this.voices.find((x) => x.active && !x.released && x.note === this.held[this.held.length - 1]);
      this.held.push(n);
      if (v) { v.note = n; v.from = v.pitch; v.glideT = 0; v.blip = 0; v.slurred = true; return; }
    } else this.held.push(n);
    let v = this.voices.find((x) => !x.active) ?? this.voices.reduce((a, b) => (a.level < b.level ? a : b));
    v.active = true; v.released = false; v.note = n; v.pitch = n; v.from = n; v.glideT = 1e9; v.vel = vel;
    v.t = 0; v.relT = 0; v.relLevel = 1; v.level = 0; v.blip = 1e9; v.vibPhase = 0; v.slurred = false; v.env = 0;
    v.scoop = st.scoop?.cents ?? 0;
    for (let k = 0; k < MAXH; k++) { v.re[k] = 1; v.im[k] = 0; v.amp[k] = 0; }
    v.bandAmp.fill(0);
    for (const b of v.bands) { b.s1 = 0; b.s2 = 0; }
  }

  noteOff(n) {
    const i = this.held.lastIndexOf(n);
    if (i >= 0) this.held.splice(i, 1);
    if (this.legato && this.held.length) {
      const v = this.voices.find((x) => x.active && !x.released && x.note === n);
      if (v) { v.note = this.held[this.held.length - 1]; v.from = v.pitch; v.glideT = 0; return; }
    }
    for (const v of this.voices) if (v.active && !v.released && v.note === n) { v.released = true; v.relT = 0; v.relLevel = v.env ?? 1; }
  }

  allOff(hard = false) { this.held = []; for (const v of this.voices) { if (hard) v.active = false; else if (v.active) { v.released = true; v.relT = 0; v.relLevel = v.env ?? 1; } } }

  /** Mix into out[from .. to). */
  render(out, from = 0, to = out.length) {
    for (let at = from; at < to; at += BLOCK) {
      const end = Math.min(to, at + BLOCK), len = end - at;
      for (const v of this.voices) if (v.active) this.block(v, out, at, len);
    }
  }

  /** One control block of one voice: work out the targets, then run the oscillators and noise. */
  block(v, out, at, len) {
    const st = this.study, c = this.controls, sr = this.sr, dt = len / sr;
    // pitch: glide, scoop, vibrato, bend
    if (v.glideT < 1e8) { v.glideT += dt; const g = Math.max(0.005, st.glide || 0.06); const w = 1 - Math.exp(-v.glideT / (g / 3)); v.pitch = v.from + (v.note - v.from) * w; if (w > 0.999) v.glideT = 1e9; }
    else v.pitch = v.note;
    const scoopS = Math.max(0.005, st.scoop?.seconds || 0.03);
    const scoop = v.scoop * Math.exp(-v.t / (scoopS / 3));
    const vib = st.vibrato || { rate: 0, depth: 0, delay: 0 };
    const vibDepth = (vib.depth || (this.mod > 0 ? 20 : 0)) * Math.max(0, 1 + c.vibrato) * (1 + this.mod) * Math.min(1, Math.max(0, (v.t - vib.delay) / 0.3));
    v.vibPhase += 2 * Math.PI * (vib.rate || 5.5) * dt;
    const cents = scoop + vibDepth * Math.sin(v.vibPhase) + this.bend * 100;
    const f0 = midiHz(v.pitch + cents / 100);
    const zones = zonesFor(st, v.pitch);
    const z0 = zones[0][0];
    const zoneVel = zones.reduce((s, [z, w]) => s + z.velocity * w, 0);
    const zoneDb = zones.reduce((s, [z, w]) => s + z.levelDb * w, 0);
    const lerpEnv = (f) => zones.reduce((s, [z, w]) => s + z.envelope[f] * w, 0);
    const velOff = v.vel - zoneVel;
    const attack = Math.max(0.002, lerpEnv("attack") * Math.exp((st.dynamics?.attackPerVelocity || 0) * velOff) * Math.pow(4, c.attack));
    const release = Math.max(0.01, lerpEnv("release") * Math.pow(4, c.release));
    const struck = z0.kind === "struck";
    // envelope (linear, 0..1 of the zone's peak)
    let env;
    if (v.t < attack) { const x = v.t / attack; env = 1 - (1 - x) * (1 - x); }
    else if (struck) env = 1;   // struck notes fade harmonic by harmonic (below)
    else { const sus = lerpEnv("sustain"), dec = Math.max(0.005, lerpEnv("decay")); env = sus + (1 - sus) * Math.exp(-(v.t - attack) / dec); }
    const useShape = Boolean(st.shape && this.useShape);
    if (struck && !v.released) {
      // the overall fade of a struck note, when the colour doesn't fade it harmonic by harmonic
      if (useShape || !z0.harmDecay) env *= Math.exp(-Math.max(0, v.t - attack) / Math.max(0.05, lerpEnv("decay")));
    }
    v.env = env;
    let out_env = env;
    if (v.released) { out_env = v.relLevel * Math.exp(-v.relT / release); v.relT += dt; }
    const expr = Math.max(0.001, this.expression);
    const loudDb = (st.dynamics?.dbPerVelocity ?? 0.3) * velOff + 20 * Math.log10(expr);
    // the shape model learned brightness against loudness itself; the zones need the rule
    const tilt = (useShape ? 0 : (st.brightness?.perDb || 0) * loudDb) + c.brightness * 6;
    const shape = useShape ? predictShape(st.shape, { pitch: v.pitch, velocity: v.vel, t: v.t, loudness: 20 * Math.log10(Math.max(1e-6, out_env * expr)), slurred: v.slurred }) : null;
    const attackBlend = Math.exp(-v.t / Math.max(0.015, attack));
    const B = Math.max(0, (st.inharmonicity || 0) + c.stretch * (c.stretch > 0 ? 0.002 : 0) + (c.stretch < 0 ? c.stretch * (st.inharmonicity || 0) : 0));
    const gainDb = zoneDb + loudDb + 20 * Math.log10(Math.max(1e-6, out_env)) + 20 * Math.log10(this.gain);
    const nyq = sr * 0.47;
    let count = 0;
    for (let k = 1; k <= MAXH; k++) {
      const fk = k * f0 * Math.sqrt(1 + B * k * k);
      if (fk >= nyq) break;
      count = k;
      let hdb = 0;
      if (shape) hdb = k <= shape.harm.length ? shape.harm[k - 1] : shape.harm[shape.harm.length - 1] - 12 * Math.log2(k / shape.harm.length);
      else for (const [z, w] of zones) {
        // Near a note it heard, the voice keeps that note's harmonic pattern (harmonic k for harmonic k);
        // an octave or more away, it keeps the body's resonances where they were in frequency.
        const kz = fk / midiHz(z.pitch), far = Math.min(1, Math.abs(v.pitch - z.pitch) / 12);
        const kk = k + (kz - k) * far;
        hdb += w * (sampleHarm(z.harm, kk) + sampleHarm(z.attackDelta, kk, true) * attackBlend
          + (struck && z.harmDecay ? sampleHarm(z.harmDecay, kk, true) * Math.max(0, v.t - attack) : 0));
      }
      hdb += tilt * Math.log2(k);
      v.target[k - 1] = hdb > -100 ? dbToLin(hdb + gainDb) : 0;  // harmonic levels are amplitudes already
      // rotation for this block
      const w = (2 * Math.PI * fk) / sr; v.c = v.c || new Float64Array(MAXH); v.s = v.s || new Float64Array(MAXH);
      v.c[k - 1] = Math.cos(w); v.s[k - 1] = Math.sin(w);
    }
    // noise bands
    for (let b = 0; b < BANDS.length; b++) {
      let ndb = 0;
      if (shape) ndb = shape.noise[b];
      else for (const [z, w] of zones) ndb += w * (z.noise[b] + (z.noiseAttack[b] - z.noise[b]) * attackBlend);
      if (v.blip < 0.15) ndb += 6 * (1 - v.blip / 0.15);
      ndb += c.breath * 18;
      v.bandTarget[b] = ndb > -100 && this.bandNorm[b] ? dbToLin(ndb + gainDb) * this.bandNorm[b] : 0;
    }
    if (v.blip < 1e8) v.blip += dt;
    // run the block, ramping every level from where it was to its target
    for (let i = 0; i < len; i++) {
      let s = 0;
      const r = (i + 1) / len;
      for (let k = 0; k < count; k++) {
        const re = v.re[k], im = v.im[k], cc = v.c[k], ss = v.s[k];
        v.re[k] = re * cc - im * ss; v.im[k] = re * ss + im * cc;
        s += (v.amp[k] + (v.target[k] - v.amp[k]) * r) * v.im[k];
      }
      const white = v.rand() * 2 - 1;
      for (let b = 0; b < BANDS.length; b++) {
        const a = v.bandAmp[b] + (v.bandTarget[b] - v.bandAmp[b]) * r;
        if (a > 0) s += a * v.bands[b].tick(white);
      }
      out[at + i] += s;
    }
    for (let k = 0; k < MAXH; k++) { v.amp[k] = k < count ? v.target[k] : 0; const m = Math.hypot(v.re[k], v.im[k]) || 1; v.re[k] /= m; v.im[k] /= m; }
    for (let b = 0; b < BANDS.length; b++) v.bandAmp[b] = v.bandTarget[b];
    v.t += dt;
    v.level = gainDb;
    if ((v.released && (gainDb < -90 || v.relT > release * 12)) || (struck && v.t - dt > attack && gainDb < -95)) v.active = false;
  }
}

/** A harmonic array read at a fractional harmonic number kz (1-based), with a −12 dB/octave roll-off past its end. */
function sampleHarm(arr, kz, delta = false) {
  if (!arr) return 0;
  const n = arr.length;
  if (delta) {
    // a change per harmonic (attack shape, fade rate): plain interpolation, held past the end
    const x = Math.max(1, Math.min(n, kz)), i = Math.floor(x) - 1, f = x - Math.floor(x);
    return (arr[i] ?? 0) + ((arr[Math.min(n - 1, i + 1)] ?? 0) - (arr[i] ?? 0)) * f;
  }
  if (kz <= 1) return arr[0] ?? -120;
  // the last harmonic that holds a value
  let last = n; while (last > 1 && !(arr[last - 1] > -110)) last--;
  if (kz >= last) return (arr[last - 1] ?? -120) - 12 * Math.log2(kz / last);
  const i = Math.floor(kz) - 1, f = kz - Math.floor(kz);
  const a = arr[i], b = arr[i + 1];
  if (!(a > -110)) return f > 0.5 ? b : -120;
  if (!(b > -110)) return f < 0.5 ? a : -120;
  return a + (b - a) * f;
}

/**
 * Render notes through a study, offline. Notes are the suite's shape (as Clair takes them):
 * { t, end, n, vel, bend: [{t, v}] semitones, press: [{t, v}] expression 0..1, legato: true to slur into it }.
 * @returns {Float32Array}
 */
export function renderStudy(study, notes, { sampleRate = 44100, controls = {}, legato = false, tail = 1.5, gain = 1, expression, useShape = true } = {}) {
  const synth = new StudySynth(sampleRate, { study });
  synth.useShape = useShape;
  synth.legato = legato; synth.gain = gain;
  for (const [k, val] of Object.entries(controls)) synth.setControl(k, val);
  const events = [];
  for (const n of notes) {
    events.push({ t: n.t, on: true, n: n.n, vel: n.vel ?? 100, legato: n.legato ?? legato, press: Boolean(n.press?.length) });
    events.push({ t: n.end, on: false, n: n.n });
    for (const p of n.press ?? []) events.push({ t: n.t + p.t, expr: p.v });
    for (const p of n.bend ?? []) events.push({ t: n.t + p.t, bend: p.v });
  }
  for (const p of expression ?? []) events.push({ t: p.t, expr: p.v });
  events.sort((a, b) => a.t - b.t || (a.on === false ? -1 : 1));
  const seconds = Math.max(0, ...notes.map((n) => n.end)) + tail;
  const out = new Float32Array(Math.ceil(seconds * sampleRate));
  let k = 0;
  for (let at = 0; at < out.length; at += BLOCK) {
    const tEnd = (at + BLOCK) / sampleRate;
    while (k < events.length && events[k].t < tEnd) {
      const e = events[k++];
      if (e.on === true) { synth.legato = e.legato; if (!e.press && !expression) synth.expression = 1; synth.noteOn(e.n, e.vel); }
      else if (e.on === false) synth.noteOff(e.n);
      else if (e.expr !== undefined) synth.expression = e.expr;
      else if (e.bend !== undefined) synth.bend = e.bend;
    }
    synth.render(out, at, Math.min(out.length, at + BLOCK));
  }
  return out;
}

/**
 * A short phrase that shows every articulation a study learned: three attacks from soft to loud,
 * a slurred line, staccato, a swell, and a long note for the vibrato. Notes in the suite's shape.
 */
export function articulationDemo(study) {
  const mid = Math.round((study.range.low + study.range.high) / 2);
  const notes = [];
  let t = 0.1;
  const struck = study.kind === "struck";
  for (const vel of [40, 80, 120]) { notes.push({ t, end: t + 0.7, n: mid, vel, part: "attack" }); t += 0.9; }
  t += 0.2;
  for (const [i, d] of [0, 2, 4, 5, 7, 5, 4, 2, 0].entries()) { notes.push({ t, end: t + 0.36, n: mid + d, vel: 90, legato: !struck && i > 0, part: "legato" }); t += 0.3; }
  t += 0.6;
  for (const d of [0, 4, 7, 12, 7, 4, 0]) { notes.push({ t, end: t + 0.09, n: mid + d, vel: 100, part: "staccato" }); t += 0.18; }
  t += 0.5;
  const press = [];
  for (let i = 0; i <= 24; i++) press.push({ t: i * 0.125, v: 0.12 + 0.88 * Math.sin((Math.PI * i) / 24) });
  notes.push({ t, end: t + 3, n: mid, vel: 90, press, part: "swell" }); t += 3.4;
  notes.push({ t, end: t + 2.5, n: mid + 7, vel: 100, part: "long" });
  return notes;
}
