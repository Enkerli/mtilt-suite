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
 * `setExpr(name, value)` (press and mod from 0 to 1, bend in semitones) and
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
    this.voices = Array.from({ length: voices }, () => ({ v: new engine.Voice(sr), note: -1, age: 0 }));
    this.params = fill(engine); this.clock = 0; this.held = [];
    for (const s of this.voices) s.v.setParams(this.params);
  }
  setParams(params) { this.params = fill(this.engine, params); for (const s of this.voices) s.v.setParams(this.params); }
  /** Recordings or a study the engine plays from: { samples: [...], study }. */
  setAssets(assets) { this.assets = assets; for (const s of this.voices) s.v.setAssets?.(assets); }
  noteOn(note, vel = 0.8) {
    this.held = this.held.filter((h) => h.note !== note); this.held.push({ note, vel });
    if (this.legato) {
      const s = this.voices[0], slur = s.v.on;
      s.v.noteOn(note, vel, slur); s.note = note; return;
    }
    let s = this.voices.find((x) => !x.v.active) ?? this.voices.reduce((a, b) => (a.age < b.age ? a : b));
    s.v.noteOn(note, vel, false); s.note = note; s.age = ++this.clock;
  }
  noteOff(note) {
    this.held = this.held.filter((h) => h.note !== note);
    if (this.legato) {
      const s = this.voices[0];
      if (s.note !== note) return;
      const back = this.held.at(-1);
      if (back) { s.v.noteOn(back.note, back.vel, true); s.note = back.note; } else s.v.noteOff();
      return;
    }
    for (const s of this.voices) if (s.note === note && s.v.on) s.v.noteOff();
  }
  setExpr(name, value) { for (const s of this.voices) s.v.setExpr(name, value); }
  allOff() { this.held = []; for (const s of this.voices) if (s.v.on) s.v.noteOff(); }
  /** MIDI bytes: note on and off, CC1 mod, CC2 breath and channel pressure as press, pitch bend (±2). */
  midi([st, a = 0, b = 0]) {
    const kind = st & 0xf0;
    if (kind === 0x90 && b > 0) this.noteOn(a, b / 127);
    else if (kind === 0x80 || (kind === 0x90 && b === 0)) this.noteOff(a);
    else if (kind === 0xb0 && a === 1) this.setExpr("mod", b / 127);
    else if (kind === 0xb0 && (a === 2 || a === 11)) this.setExpr("press", b / 127);
    else if (kind === 0xd0) this.setExpr("press", a / 127);
    else if (kind === 0xe0) this.setExpr("bend", (((b << 7) | a) - 8192) / 8192 * 2);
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

/** One held note, as the matcher hears it. */
export function renderNote(engine, params, { note = 60, velocity = 0.8, seconds = 1.2, tail = 0.6, sampleRate = 22050, assets = null } = {}) {
  return renderNotes(engine, params, [{ t: 0, dur: seconds, n: note, vel: velocity }], { sampleRate, tail, voices: 1, assets });
}
