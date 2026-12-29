// SPDX-License-Identifier: CC0-1.0
/**
 * The expressive player: any engine, played the way a musicker plays a real instrument. Where Host (engine.js)
 * plays notes with one pressure and one bend for all of them, the Player gives every note its own:
 *
 *   MPE        each note on its own channel bends, presses and slides (CC74) on its own; channel 1 (the
 *              manager) bends and presses them all. The lower zone by default; an MPE Configuration Message
 *              (RPN 6) sets the zones, RPN 0 the bend ranges. Plain MIDI on channel 1 plays as before.
 *   tuning     a table of pitches (fractional MIDI notes) by key: a Scala file, a built-in temperament, or, in
 *              the plugin, an MTS-ESP master (MenageriePlayer.hpp). Held notes follow a change of tuning.
 *   breath     CC2 (14 bits with CC34, as Flue sends it), CC11 or channel pressure: once a breath controller
 *              has spoken, it sets each note's loudness (breathLevel) and opens its sound (breathTone); an engine
 *              that is blown (WindCore) hears the breath itself ("breath": 0–1, or -1 before a breath controller speaks).
 *   legato     mono or legato modes with a note stack; legato notes slur inside one breath, with glide.
 *   sustain    the pedal (CC64), per channel or for a whole zone.
 *
 * Expression is smoothed and applied every CONTROL samples (about 1.3 ms at 48 kHz); a note's loudness ramps
 * across each step, so breath and MPE pressure never step audibly. Released notes keep their last expression
 * (an MPE channel can be reused while a tail rings).
 *
 * MenageriePlayer.hpp is this, line for line, for the plugin, the app and the boards (player.test.js checks
 * the two against each other).
 */
import { fill } from "./engine.js";
import { normalizePlay, normalizeRig } from "./play.js";

/** Samples between expression updates. */
export const CONTROL = 64;
export const MAX_VOICES = 16;
/** Seconds for expression to settle (one pole). */
const SMOOTH = 0.004;

const clamp = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);

function channel(range) {
  return { bend: 0, range, press: 0, timbre: 0, mod: 0, breath: 0, breathMsb: 0, expr: 1, sustain: false, rpnMsb: 127, rpnLsb: 127, dataMsb: 0 };
}

export class Player {
  /** engine: one of ENGINES; play, rig: settings (play.js). */
  constructor(engine, sr, { play = {}, rig = {} } = {}) {
    this.engine = engine; this.sr = sr;
    this.slots = Array.from({ length: MAX_VOICES }, () => ({
      v: new engine.Voice(sr), key: -1, ch: 0, down: false, held: false, age: 0, vel: 0.8,
      base: 60, target: 60, cur: 60, semis: 0, press: 0, mod: 0, gain: 1, g0: 1, poly: 0, breath: -1,
    }));
    this.params = fill(engine);
    for (const s of this.slots) s.v.setParams(this.params);
    this.play = normalizePlay(play);
    this.rig = normalizeRig(rig);
    this.channels = Array.from({ length: 16 }, () => channel(2));
    this.lower = this.rig.mpe ? 15 : 0; this.upper = 0; this.zones();
    this.breathSeen = false; this.stack = []; this.clock = 0; this.left = 0; this.last = null;
    this.tuning = null;
    this.scratch = new Float32Array(CONTROL);
  }

  setParams(params) { this.params = fill(this.engine, params); for (const s of this.slots) s.v.setParams(this.params); }
  setAssets(assets) { this.assets = assets; for (const s of this.slots) s.v.setAssets?.(assets); }
  setPlay(play) {
    const was = this.play.mode;
    this.play = normalizePlay(play, this.play);
    if ((was === "poly") !== (this.play.mode === "poly")) this.allOff();
  }
  setRig(rig) { this.rig = normalizeRig(rig, this.rig); this.lower = this.rig.mpe ? 15 : 0; this.upper = 0; this.zones(); }
  /** 128 pitches as fractional MIDI notes (NaN: the tuning has no such key), or null for twelve equal steps. */
  setTuning(table) { this.tuning = table ? Float64Array.from(table) : null; }
  /** Pressure, the slides, breath and the zones from another player (a new preset takes over the held controls). */
  takeControllers(o) {
    this.channels = o.channels.map((c) => ({ ...c }));
    this.lower = o.lower; this.upper = o.upper; this.breathSeen = o.breathSeen; this.last = o.last;
  }

  pitchOf(key) {
    if (!this.tuning) return key;
    const p = this.tuning[key];
    return Number.isFinite(p) ? p : null;
  }
  manager(ch) {
    if (this.lower > 0 && ch >= 1 && ch <= this.lower) return 0;
    if (this.upper > 0 && ch <= 14 && ch >= 15 - this.upper) return 15;
    return ch;
  }
  zones() { for (let ch = 0; ch < 16; ch++) this.channels[ch].range = this.manager(ch) !== ch ? this.rig.memberBend : this.rig.bend; }
  sustained(ch) { return this.channels[ch].sustain || this.channels[this.manager(ch)].sustain; }

  /** Where a note's expression is headed: semitones of bend, pressure and modulation for the engine, loudness. */
  aim(s) {
    const c = this.channels[s.ch], m = this.manager(s.ch), g = this.channels[m], member = m !== s.ch, pl = this.play;
    const semis = c.bend * c.range + (member ? g.bend * g.range : 0);
    const press = Math.max(c.press, s.poly, member ? g.press : 0);
    const breath = Math.max(c.breath, member ? g.breath : 0);
    const timbre = Math.max(c.timbre, member ? g.timbre : 0);
    const wheel = Math.max(c.mod, member ? g.mod : 0);
    const expr = member ? c.expr * g.expr : c.expr;
    const seen = this.breathSeen;
    return {
      semis,
      press: clamp(Math.max(press * pl.pressTone, seen ? breath * pl.breathTone : 0), 0, 1),
      mod: clamp(wheel * pl.modWheel + timbre * pl.timbreTone, 0, 1),
      gain: expr * (seen ? 1 - pl.breathLevel + pl.breathLevel * breath ** 1.5 : 1),
      breath: seen ? clamp(breath, 0, 1) : -1,
    };
  }
  jump(s) { const a = this.aim(s); s.semis = a.semis; s.press = a.press; s.mod = a.mod; s.gain = a.gain; s.g0 = a.gain; s.breath = a.breath; }
  express(s) { s.v.setExpr("bend", s.cur + s.semis - s.base); s.v.setExpr("press", s.press); s.v.setExpr("mod", s.mod); s.v.setExpr("breath", s.breath); }

  noteOn(key, vel = 0.8, ch = 0) {
    const pitch = this.pitchOf(key);
    if (pitch === null) return;
    if (this.play.mode !== "poly") { this.monoOn(key, vel, ch, pitch); return; }
    const n = this.play.voices, use = this.slots.slice(0, n);
    const s = use.find((x) => x.key === key && x.ch === ch && (x.v.on || x.v.active))
      ?? use.find((x) => !x.v.active && !x.v.on)
      ?? oldest(use.filter((x) => !x.down && !x.held)) ?? oldest(use);
    s.key = key; s.ch = ch; s.down = true; s.held = false; s.age = ++this.clock; s.poly = 0; s.vel = vel;
    s.target = pitch; s.base = pitch;
    s.cur = this.play.glideAlways && this.play.glide > 0 && this.last !== null ? this.last : pitch;
    this.jump(s); this.express(s);
    s.v.noteOn(pitch, vel, false);
    this.last = pitch;
  }
  monoOn(key, vel, ch, pitch) {
    const s = this.slots[0], wasDown = this.stack.length > 0 && s.down, sounding = s.v.on || s.v.active;
    this.stack = this.stack.filter((x) => !(x.key === key && x.ch === ch)); this.stack.push({ key, ch, vel });
    const slur = this.play.mode === "legato" && wasDown && s.v.on;
    const newCh = s.ch !== ch;
    s.key = key; s.ch = ch; s.down = true; s.held = false; s.age = ++this.clock; s.poly = 0; s.vel = vel; s.target = pitch;
    const glide = this.play.glide > 0 && this.last !== null && (wasDown || this.play.glideAlways);
    if (!glide) s.cur = pitch; else if (!sounding) s.cur = this.last;
    s.base = pitch;
    if (!slur || newCh) this.jump(s);
    this.express(s);
    s.v.noteOn(pitch, vel, slur);
    this.last = pitch;
  }
  noteOff(key, ch = 0) {
    if (this.play.mode !== "poly") { this.monoOff(key, ch); return; }
    for (const s of this.slots) if (s.down && s.key === key && s.ch === ch) this.release(s);
  }
  monoOff(key, ch) {
    this.stack = this.stack.filter((x) => !(x.key === key && x.ch === ch));
    const s = this.slots[0];
    if (!(s.down && s.key === key && s.ch === ch)) return;
    const top = this.stack.at(-1), pitch = top ? this.pitchOf(top.key) : null;
    if (!top || pitch === null) { this.release(s); return; }
    const newCh = s.ch !== top.ch;
    s.key = top.key; s.ch = top.ch; s.target = pitch; s.vel = top.vel; s.base = pitch; s.poly = 0;
    if (!(this.play.glide > 0)) s.cur = pitch;
    if (newCh) this.jump(s);
    this.express(s);
    s.v.noteOn(pitch, top.vel, this.play.mode === "legato");
    this.last = pitch;
  }
  release(s) {
    s.down = false;
    if (this.sustained(s.ch)) s.held = true; else s.v.noteOff();
  }
  /** Lift the pedal on a channel: its held notes (a manager's: its whole zone's) end. */
  pedalUp(ch) {
    for (const s of this.slots) if (s.held && (s.ch === ch || this.manager(s.ch) === ch) && !this.sustained(s.ch)) { s.held = false; s.v.noteOff(); }
  }
  allOff() {
    this.stack = [];
    for (const s of this.slots) { s.down = false; s.held = false; if (s.v.on) s.v.noteOff(); }
  }

  /** MIDI bytes, on any channel. */
  midi([st, a = 0, b = 0]) {
    const kind = st & 0xf0, ch = st & 0x0f, c = this.channels[ch];
    if (kind === 0x90 && b > 0) this.noteOn(a, b / 127, ch);
    else if (kind === 0x80 || kind === 0x90) this.noteOff(a, ch);
    else if (kind === 0xa0) { for (const s of this.slots) if (s.down && s.key === a && s.ch === ch) s.poly = b / 127; }
    else if (kind === 0xd0) { if (this.rig.breath === "pressure") this.breathIn(c, a / 127); else c.press = a / 127; }
    else if (kind === 0xe0) c.bend = Math.max(-1, (((b << 7) | a) - 8192) / 8192);
    else if (kind === 0xb0) this.cc(ch, a, b);
  }
  breathIn(c, v) { c.breath = v; this.breathSeen = true; }
  cc(ch, a, b) {
    const c = this.channels[ch], from = this.rig.breath;
    if (a === 1) c.mod = b / 127;
    else if (a === 2 && from === "cc2") { c.breathMsb = b; this.breathIn(c, (b * 128) / 16383); }
    else if (a === 34 && from === "cc2") this.breathIn(c, (c.breathMsb * 128 + b) / 16383);
    else if (a === 11 && from === "cc11") { c.breathMsb = b; this.breathIn(c, (b * 128) / 16383); }
    else if (a === 43 && from === "cc11") this.breathIn(c, (c.breathMsb * 128 + b) / 16383);
    else if (a === 11) c.expr = b / 127;
    else if (a === 74) c.timbre = b / 127;
    else if (a === 64) { const was = c.sustain; c.sustain = b >= 64; if (was && !c.sustain) this.pedalUp(ch); }
    else if (a === 101) c.rpnMsb = b;
    else if (a === 100) c.rpnLsb = b;
    else if (a === 6) { c.dataMsb = b; this.rpn(ch, b, 0); }
    else if (a === 38) this.rpn(ch, c.dataMsb, b);
    else if (a === 121) {
      Object.assign(c, { bend: 0, press: 0, timbre: 0, mod: 0, expr: 1 });
      if (c.sustain) { c.sustain = false; this.pedalUp(ch); }
      for (const s of this.slots) if (s.ch === ch) s.poly = 0;
    } else if (a === 123 || a === 120) this.allOff();
  }
  rpn(ch, msb, lsb) {
    const c = this.channels[ch];
    if (c.rpnMsb !== 0) return;
    if (c.rpnLsb === 0) {
      const range = msb + lsb / 100, m = this.manager(ch);
      if (m !== ch) { for (let k = 0; k < 16; k++) if (k !== m && this.manager(k) === m) this.channels[k].range = range; }
      else c.range = range;
    } else if (c.rpnLsb === 6 && (ch === 0 || ch === 15)) {
      const n = clamp(msb, 0, 15);
      if (ch === 0) { this.lower = n; this.upper = Math.min(this.upper, Math.max(0, 14 - n)); }
      else { this.upper = n; this.lower = Math.min(this.lower, Math.max(0, 14 - n)); }
      this.zones();
    }
  }

  /** Every CONTROL samples: expression a step closer to where it is headed, and the glide. */
  control() {
    const sr = this.sr, k = 1 - Math.exp(-CONTROL / (SMOOTH * sr));
    const gk = this.play.glide > 0 ? 1 - Math.exp(-CONTROL / ((this.play.glide / 4) * sr)) : 1;
    for (const s of this.slots) {
      if (!(s.v.active || s.v.on)) continue;
      s.g0 = s.gain;
      if (s.down || s.held) {
        const a = this.aim(s);
        s.semis += (a.semis - s.semis) * k; s.press += (a.press - s.press) * k; s.mod += (a.mod - s.mod) * k;
        s.gain += (a.gain - s.gain) * k;
        s.breath = a.breath < 0 || s.breath < 0 ? a.breath : s.breath + (a.breath - s.breath) * k;
      }
      s.cur += (s.target - s.cur) * gk;
      this.express(s);
    }
  }
  /** A held note goes where the tuning now puts its key. */
  retune() {
    if (!this.tuning) return;
    for (const s of this.slots) if (s.down || s.held) { const p = this.pitchOf(s.key); if (p !== null) s.target = p; }
  }
  /** Adds into out[from, to). */
  render(out, from = 0, to = out.length) {
    this.retune();
    const tmp = this.scratch;
    while (from < to) {
      if (this.left === 0) { this.control(); this.left = CONTROL; }
      const n = Math.min(this.left, to - from), done = CONTROL - this.left;
      for (const s of this.slots) {
        if (!(s.v.active || s.v.on)) continue;
        tmp.fill(0, 0, n);
        s.v.render(tmp, 0, n);
        const dg = (s.gain - s.g0) / CONTROL;
        for (let i = 0; i < n; i++) out[from + i] += tmp[i] * (s.g0 + dg * (done + i + 1));
      }
      from += n; this.left -= n;
    }
  }
  anySound() { return this.slots.some((s) => s.v.active || s.v.on); }
}

function oldest(xs) { return xs.length ? xs.reduce((a, b) => (a.age <= b.age ? a : b)) : undefined; }

/**
 * Notes, controls and bends rendered offline through a Player, mono: what the page's tests and the parity test
 * play. events: [{ t, midi: [bytes] }] (any channel), sorted or not.
 */
export function renderPlayed(engine, params, events, { sampleRate = 44100, seconds = null, play = {}, rig = {}, tuning = null, assets = null, gain = 0.5, block = 128 } = {}) {
  const p = new Player(engine, sampleRate, { play, rig });
  if (assets) p.setAssets(assets);
  p.setParams(params);
  if (tuning) p.setTuning(tuning);
  const evs = events.map((e) => ({ f: Math.round(e.t * sampleRate), midi: e.midi })).sort((a, b) => a.f - b.f);
  const end = seconds ?? (Math.max(0, ...events.map((e) => e.t)) + 1);
  const n = Math.ceil(end * sampleRate), out = new Float32Array(n);
  let k = 0;
  for (let at = 0; at < n; at += block) {
    const stop = Math.min(n, at + block);
    let pos = at;
    while (k < evs.length && evs[k].f < stop) {
      const e = evs[k++], f = Math.max(pos, e.f);
      if (f > pos) { p.render(out, pos, f); pos = f; }
      p.midi(e.midi);
    }
    if (pos < stop) p.render(out, pos, stop);
  }
  for (let i = 0; i < n; i++) out[i] *= gain;
  return out;
}
