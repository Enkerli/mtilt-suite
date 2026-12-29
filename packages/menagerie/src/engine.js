// SPDX-License-Identifier: CC0-1.0
/**
 * What every engine is, and the host that plays one.
 *
 * An engine is plain data plus a voice:
 *
 *   { id, name, family, summary, lesson,
 *     params: [{ id, label, min, max, def, curve, ends, group, choices }],
 *     presets: { name: { param: value } },
 *     Voice }                                  // one sounding note
 *
 * A voice knows `setParams(p)`, `noteOn(note, velocity, legato)`, `noteOff()`,
 * `setExpr(name, value)` (press and mod from 0 to 1, bend in semitones; "breath", 0 to 1 or -1 while no breath
 * controller has spoken, from the expressive player only: an engine that is blown plays from it) and
 * `render(out, from, to)`, which adds its sound into `out`. That is the whole
 * contract, so the matcher, the morph, the evolver and the page treat FM and a
 * plucked string the same way, and a new engine is one file.
 *
 * Every parameter also has a place from 0 to 1 (`toUnit`, `fromUnit`). Search,
 * morphing and breeding all happen there, so "halfway" means the same thing
 * for a cutoff in hertz (heard on a log scale) and a mix level.
 */
import { Env, clamp } from "./dsp.js";

/** A parameter. curve: "lin", "exp" (heard on a log scale; min must be > 0) or "int" (whole steps). */
export function P(id, label, min, max, def, opts = {}) {
  return { id, label, min, max, def, curve: opts.curve ?? "lin", ends: opts.ends ?? null, group: opts.group ?? "sound", choices: opts.choices ?? null, morph: opts.morph ?? (opts.curve === "int" ? "switch" : "glide") };
}

/** The four parameters of the loudness envelope most engines share. */
export const AMP = [
  P("attack", "Attack", 0.001, 2, 0.005, { curve: "exp", ends: ["sudden", "slow"], group: "shape" }),
  P("decay", "Decay", 0.02, 8, 0.6, { curve: "exp", ends: ["short", "long"], group: "shape" }),
  P("sustain", "Sustain", 0, 1, 0.7, { ends: ["fades away", "holds"], group: "shape" }),
  P("release", "Release", 0.01, 4, 0.25, { curve: "exp", ends: ["stops", "lingers"], group: "shape" }),
  P("velocity", "Velocity", 0, 1, 0.6, { ends: ["even", "touchy"], group: "shape" }),
];

export function toUnit(p, v) {
  if (p.curve === "exp") return clamp(Math.log(v / p.min) / Math.log(p.max / p.min), 0, 1);
  return clamp((v - p.min) / (p.max - p.min), 0, 1);
}
export function fromUnit(p, u) {
  u = clamp(u, 0, 1);
  if (p.curve === "exp") return p.min * (p.max / p.min) ** u;
  const v = p.min + u * (p.max - p.min);
  return p.curve === "int" ? Math.round(v) : v;
}

/** An engine's defaults, filled under any given values, every value inside its range. */
export function fill(engine, params = {}) {
  const out = {};
  for (const p of engine.params) {
    let v = params[p.id];
    if (typeof v !== "number" || !Number.isFinite(v)) v = p.def;
    v = clamp(v, p.min, p.max);
    out[p.id] = p.curve === "int" ? Math.round(v) : v;
  }
  return out;
}
export const toUnits = (engine, params) => engine.params.map((p) => toUnit(p, params[p.id] ?? p.def));
export function fromUnits(engine, u) { const o = {}; engine.params.forEach((p, i) => { o[p.id] = fromUnit(p, u[i]); }); return o; }

/** The part most voices share: the loudness envelope, velocity and the expressions. */
export class BaseVoice {
  constructor(sr) {
    this.sr = sr; this.env = new Env(sr); this.note = 60; this.vel = 0.8; this.gain = 1;
    this.press = 0; this.mod = 0; this.bend = 0; this.p = null; this.on = false;
  }
  setParams(p) { this.p = p; if (p.attack !== undefined) this.env.set(p.attack, p.decay, p.sustain, p.release); }
  /** The note's loudness from its velocity (0–1) under the Velocity setting. */
  velGain(vel) { const s = this.p.velocity ?? 0.6; return (1 - s) + s * vel ** 1.5; }
  noteOn(note, vel, legato = false) {
    this.note = note; this.vel = vel; this.on = true;
    if (!legato) { this.gain = this.velGain(vel); this.env.gate(true, true); this.strike?.(); }
  }
  noteOff() { this.on = false; this.env.gate(false); }
  setExpr(name, v) { if (name === "press") this.press = v; else if (name === "mod") this.mod = v; else if (name === "bend") this.bend = v; }
  get pitch() { return this.note + this.bend; }
  get active() { return !this.env.idle; }
}

/**
 * Plays one engine with a preset: up to `voices` notes at once, or one note
 * that slurs (mono legato). Takes MIDI bytes or calls.
 */
export class Host {
  constructor(engine, sr, { voices = 8, legato = false } = {}) {
    this.engine = engine; this.sr = sr; this.legato = legato;
    this.voices = Array.from({ length: voices }, () => ({ v: new engine.Voice(sr), note: -1, ch: 0, age: 0 }));
    this.params = fill(engine); this.clock = 0; this.held = [];
    for (const s of this.voices) s.v.setParams(this.params);
    // Per channel: bend range and bend (semitones), pressure, the RPN being set. MPE (lower zone,
    // channel 1 the master) is on once an MPE configuration message names member channels: then a
    // member channel's bend and pressure reach only its own notes, and members bend ±48 unless an
    // RPN says otherwise. Without it, every channel's bend and pressure reach every note, as before.
    this.chan = Array.from({ length: 16 }, () => ({ range: 2, bend: 0, press: 0, rpn: [127, 127] }));
    this.members = 0;
  }
  setParams(params) { this.params = fill(this.engine, params); for (const s of this.voices) s.v.setParams(this.params); }
  /** Recordings or a study the engine plays from: { samples: [...], study }. */
  setAssets(assets) { this.assets = assets; for (const s of this.voices) s.v.setAssets?.(assets); }
  /** Whether channel ch (0-15) is an MPE member channel. */
  isMember(ch) { return this.members > 0 && ch >= 1 && ch <= this.members; }
  /** The bend and pressure a note on channel ch hears now. */
  exprFor(ch) {
    const m = this.chan[0];
    if (!this.isMember(ch)) return null;
    return { bend: m.bend + this.chan[ch].bend, press: this.chan[ch].press };
  }
  noteOn(note, vel = 0.8, ch = 0) {
    this.held = this.held.filter((h) => !(h.note === note && h.ch === ch)); this.held.push({ note, vel, ch });
    const e = this.exprFor(ch);
    if (this.legato) {
      const s = this.voices[0], slur = s.v.on;
      if (e) { s.v.setExpr("bend", e.bend); s.v.setExpr("press", e.press); }
      s.v.noteOn(note, vel, slur); s.note = note; s.ch = ch; return;
    }
    let s = this.voices.find((x) => !x.v.active) ?? this.voices.reduce((a, b) => (a.age < b.age ? a : b));
    if (e) { s.v.setExpr("bend", e.bend); s.v.setExpr("press", e.press); }
    s.v.noteOn(note, vel, false); s.note = note; s.ch = ch; s.age = ++this.clock;
  }
  noteOff(note, ch = 0) {
    const mpe = this.members > 0;
    this.held = this.held.filter((h) => !(h.note === note && (!mpe || h.ch === ch)));
    if (this.legato) {
      const s = this.voices[0];
      if (s.note !== note) return;
      const back = this.held.at(-1);
      if (back) { s.v.noteOn(back.note, back.vel, true); s.note = back.note; s.ch = back.ch; } else s.v.noteOff();
      return;
    }
    for (const s of this.voices) if (s.note === note && s.v.on && (!mpe || s.ch === ch)) s.v.noteOff();
  }
  setExpr(name, value) { for (const s of this.voices) s.v.setExpr(name, value); }
  allOff() { this.held = []; for (const s of this.voices) if (s.v.on) s.v.noteOff(); }
  /** A channel's bend or pressure changed: pass it to the notes it reaches. */
  sendExpr(name, ch) {
    if (this.members > 0 && ch === 0) { // the master channel: added to every member's own
      if (name !== "bend") { for (const s of this.voices) if (!this.isMember(s.ch)) s.v.setExpr(name, this.chan[0][name]); return; }
      for (const s of this.voices) s.v.setExpr("bend", this.chan[0].bend + (this.isMember(s.ch) ? this.chan[s.ch].bend : 0));
    } else if (this.isMember(ch)) {
      for (const s of this.voices) if (s.ch === ch) s.v.setExpr(name, name === "bend" ? this.chan[0].bend + this.chan[ch].bend : this.chan[ch].press);
    } else this.setExpr(name, this.chan[ch][name]);
  }
  /** RPN data on channel ch: 0 is the bend range, 6 (on the master channel) MPE's member count. */
  dataEntry(ch, msb, lsb) {
    const c = this.chan[ch], [hi, lo] = c.rpn;
    if (hi !== 0) return;
    if (lo === 0) c.range = msb + (lsb ?? 0) / 100;
    else if (lo === 6 && ch === 0) {
      this.members = Math.min(15, msb);
      for (let k = 1; k < 16; k++) this.chan[k].range = this.isMember(k) ? 48 : 2;
    }
  }
  /**
   * MIDI bytes: note on and off, CC1 mod, CC2 breath and channel pressure as press, pitch bend
   * (each channel's range, 2 semitones unless an RPN sets it), RPN 0 and MPE's RPN 6.
   */
  midi([st, a = 0, b = 0]) {
    const kind = st & 0xf0, ch = st & 15, c = this.chan[ch];
    if (kind === 0x90 && b > 0) this.noteOn(a, b / 127, ch);
    else if (kind === 0x80 || (kind === 0x90 && b === 0)) this.noteOff(a, ch);
    else if (kind === 0xb0 && a === 1) this.setExpr("mod", b / 127);
    else if (kind === 0xb0 && (a === 2 || a === 11)) { c.press = b / 127; this.sendExpr("press", ch); }
    else if (kind === 0xd0) { c.press = a / 127; this.sendExpr("press", ch); }
    else if (kind === 0xe0) { c.bend = (((b << 7) | a) - 8192) / 8192 * c.range; this.sendExpr("bend", ch); }
    else if (kind === 0xb0 && a === 101) c.rpn[0] = b;
    else if (kind === 0xb0 && a === 100) c.rpn[1] = b;
    else if (kind === 0xb0 && a === 6) { c.msb = b; this.dataEntry(ch, b, 0); }
    else if (kind === 0xb0 && a === 38) this.dataEntry(ch, c.msb ?? 0, b);
    else if (kind === 0xb0 && (a === 123 || a === 120)) this.allOff();
  }
  render(out, from = 0, to = out.length) {
    for (const s of this.voices) if (s.v.active || s.v.on) s.v.render(out, from, to);
  }
}

/**
 * Notes rendered offline, mono. notes: [{ t, dur, n, vel (0–1) }], with
 * optional `press` and `mod` curves [{t, v}] for the whole performance.
 */
export function renderNotes(engine, params, notes, { sampleRate = 44100, tail = 1, voices = 8, legato = false, press = null, mod = null, gain = 0.5, assets = null } = {}) {
  const host = new Host(engine, sampleRate, { voices, legato });
  if (assets) host.setAssets(assets);
  host.setParams(params);
  const end = Math.max(0, ...notes.map((x) => x.t + x.dur)) + tail;
  const n = Math.ceil(end * sampleRate), out = new Float32Array(n);
  const events = [];
  for (const x of notes) { events.push({ f: Math.round(x.t * sampleRate), on: true, x }); events.push({ f: Math.round((x.t + x.dur) * sampleRate), on: false, x }); }
  for (const [name, curve] of [["press", press], ["mod", mod]]) for (const c of curve ?? []) events.push({ f: Math.round(c.t * sampleRate), expr: name, v: c.v });
  events.sort((a, b) => a.f - b.f || (a.on === false ? -1 : 1));
  let k = 0;
  for (let at = 0; at < n; at += 64) {
    const end = Math.min(n, at + 64);
    let pos = at;
    while (k < events.length && events[k].f < end) {
      const e = events[k++], f = Math.max(pos, e.f);
      if (f > pos) { host.render(out, pos, f); pos = f; }
      if (e.expr) host.setExpr(e.expr, e.v); else if (e.on) host.noteOn(e.x.n, e.x.vel ?? 0.8); else host.noteOff(e.x.n);
    }
    if (pos < end) host.render(out, pos, end);
  }
  for (let i = 0; i < n; i++) out[i] *= gain;
  return out;
}

/**
 * MIDI rendered offline, mono: events [{ t (seconds), data: [status, a, b] }] through Host.midi, so
 * per-channel bend ranges and MPE work as they do live. Used by Trace's roundtrip check.
 */
export function renderMidi(engine, params, events, { sampleRate = 44100, tail = 1, voices = 8, legato = false, gain = 0.5, assets = null } = {}) {
  const host = new Host(engine, sampleRate, { voices, legato });
  if (assets) host.setAssets(assets);
  host.setParams(params);
  const ev = events.map((e, i) => ({ f: Math.round(e.t * sampleRate), data: e.data, i })).sort((a, b) => a.f - b.f || a.i - b.i);
  const end = (ev.length ? ev[ev.length - 1].f / sampleRate : 0) + tail;
  const n = Math.ceil(end * sampleRate), out = new Float32Array(n);
  let k = 0;
  for (let at = 0; at < n; at += 64) {
    const stop = Math.min(n, at + 64);
    let pos = at;
    while (k < ev.length && ev[k].f < stop) {
      const e = ev[k++], f = Math.max(pos, e.f);
      if (f > pos) { host.render(out, pos, f); pos = f; }
      host.midi(e.data);
    }
    if (pos < stop) host.render(out, pos, stop);
  }
  for (let i = 0; i < n; i++) out[i] *= gain;
  return out;
}

/** One held note, as the matcher hears it. */
export function renderNote(engine, params, { note = 60, velocity = 0.8, seconds = 1.2, tail = 0.6, sampleRate = 22050, assets = null } = {}) {
  return renderNotes(engine, params, [{ t: 0, dur: seconds, n: note, vel: velocity }], { sampleRate, tail, voices: 1, assets });
}
