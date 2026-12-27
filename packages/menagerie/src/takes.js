// SPDX-License-Identifier: CC0-1.0
/**
 * Recorded takes, played through a Menagerie sound: hear how a sound answers the way you actually play,
 * your breath, MPE pressure, slides and bends, and keep your place when you switch sounds.
 *
 * - readSmf(bytes): a Standard MIDI File as timed raw messages, every channel and controller kept (MPE included).
 * - thinTake(events, ms): the same take with fewer controller messages (at most one per controller per `ms` on each
 *   channel, always the latest value), so a take fits the plugin's queue and the page's timer.
 * - TakeCursor: the messages due between two times, and the messages that bring a fresh sound to where the take
 *   is at any moment (held notes, each channel's bend, pressure and controllers), so a switch keeps playing.
 */

/** A Standard MIDI File (format 0 or 1) as [{ t (seconds), midi: [status, data…] }], sorted, tempo changes applied. */
export function readSmf(bytes) {
  const u = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const str = (o, n) => String.fromCharCode(...u.subarray(o, o + n));
  const u32 = (o) => ((u[o] << 24) | (u[o + 1] << 16) | (u[o + 2] << 8) | u[o + 3]) >>> 0;
  const u16 = (o) => (u[o] << 8) | u[o + 1];
  if (str(0, 4) !== "MThd") throw new Error("not a MIDI file");
  const tracks = u16(10), division = u16(12);
  if (division & 0x8000) throw new Error("SMPTE time isn't read yet");
  let o = 8 + u32(4);
  const raw = [], tempos = [{ tick: 0, us: 500000 }];
  for (let k = 0; k < tracks && o + 8 <= u.length; k++) {
    if (str(o, 4) !== "MTrk") break;
    const end = o + 8 + u32(o + 4); let p = o + 8, tick = 0, run = 0;
    const vlq = () => { let v = 0, b; do { b = u[p++]; v = (v << 7) | (b & 0x7f); } while (b & 0x80 && p < end); return v; };
    while (p < end) {
      tick += vlq();
      let st = u[p];
      if (st === 0xff) { const type = u[p + 1]; p += 2; const n = vlq(); if (type === 0x51 && n === 3) tempos.push({ tick, us: (u[p] << 16) | (u[p + 1] << 8) | u[p + 2] }); p += n; continue; }
      if (st === 0xf0 || st === 0xf7) { p++; const n = vlq(); p += n; continue; }
      if (st & 0x80) { run = st; p++; } else st = run;
      const kind = st & 0xf0, n = kind === 0xc0 || kind === 0xd0 ? 1 : 2;
      raw.push({ tick, k, i: raw.length, midi: [st, ...u.subarray(p, p + n)] });
      p += n;
    }
    o = end;
  }
  tempos.sort((a, b) => a.tick - b.tick);
  const seconds = (tick) => {
    let s = 0, last = 0, us = 500000;
    for (const t of tempos) { if (t.tick > tick) break; s += ((t.tick - last) * us) / division / 1e6; last = t.tick; us = t.us; }
    return s + ((tick - last) * us) / division / 1e6;
  };
  raw.sort((a, b) => a.tick - b.tick || a.k - b.k || a.i - b.i);
  return raw.map((e) => ({ t: seconds(e.tick), midi: e.midi }));
}

// a continuous controller's key: one stream per channel and kind (pitch bend, channel pressure, a CC number, poly pressure per note)
const streamOf = ([st, a]) => {
  const kind = st & 0xf0;
  if (kind === 0xe0 || kind === 0xd0) return `${st}`;
  if (kind === 0xa0) return `${st}:${a}`;
  if (kind === 0xb0 && ![0, 32, 64, 66, 67, 98, 99, 100, 101, 6, 38, 120, 121, 123].includes(a)) return `${st}:${a}`;
  return null;
};

/** At most one message per controller stream every `ms`, keeping the latest value of each stretch. Notes all stay. */
export function thinTake(events, ms = 8) {
  const gap = ms / 1000, next = new Array(events.length).fill(Infinity), seen = new Map();
  for (let i = events.length - 1; i >= 0; i--) {
    const k = streamOf(events[i].midi);
    if (k === null) continue;
    next[i] = seen.has(k) ? seen.get(k) : Infinity;
    seen.set(k, events[i].t);
  }
  return events.filter((e, i) => streamOf(e.midi) === null || next[i] - e.t >= gap);
}

/** Leave out controller numbers (e.g. a breath controller that sends breath as CC2 and again as CC11). */
export const dropControllers = (events, numbers) => events.filter((e) => !((e.midi[0] & 0xf0) === 0xb0 && numbers.includes(e.midi[1])));

/** The take's length in seconds: its last message. */
export const takeLength = (events) => (events.length ? events[events.length - 1].t : 0);

export class TakeCursor {
  constructor(events) { this.events = events; this.length = takeLength(events); }

  /** The messages from `from` (included) to `to` (left out). */
  due(from, to) {
    const ev = this.events; let lo = 0, hi = ev.length;
    while (lo < hi) { const m = (lo + hi) >> 1; if (ev[m].t < from) lo = m + 1; else hi = m; }
    const out = [];
    for (let i = lo; i < ev.length && ev[i].t < to; i++) out.push(ev[i]);
    return out;
  }

  /**
   * Messages that bring a sound that just started to where the take is at `at`: each channel's latest
   * controllers, bend and pressure, then a note-on for every note still held (its own velocity).
   */
  restore(at) {
    const ctl = new Map(), held = new Map();
    for (const e of this.events) {
      if (e.t >= at) break;
      const [st, a, b] = e.midi, kind = st & 0xf0, ch = st & 15;
      if (kind === 0x90 && b > 0) held.set(`${ch}:${a}`, e.midi);
      else if (kind === 0x80 || kind === 0x90) held.delete(`${ch}:${a}`);
      else if (kind === 0xe0 || kind === 0xd0) ctl.set(`${st}`, e.midi);
      else if (kind === 0xb0) ctl.set(`${st}:${a}`, e.midi);
      else if (kind === 0xa0) ctl.set(`${st}:${a}`, e.midi);
    }
    return [...ctl.values(), ...held.values()];
  }

  /** Note-offs for every note held at `at` (to end a take cleanly when it stops early). */
  release(at) {
    return this.restore(at).filter((m) => (m[0] & 0xf0) === 0x90).map((m) => [0x80 | (m[0] & 15), m[1], 0]);
  }
}
