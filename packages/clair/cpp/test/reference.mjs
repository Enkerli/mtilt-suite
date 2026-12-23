// SPDX-License-Identifier: CC0-1.0
// The same performance through the browser's Clair (clair.mjs's Clair class, driven as its worklet drives it:
// 128-frame blocks, the patch's glide at each, events at their frames) and through cpp/Clair.hpp, to compare.
//   score(rate)                → the performance: [{frame, midi?, pan?, level?, patch?, zones?, legato?}]
//   renderWorklet(score, rate, frames) → { left, right } as the worklet would write them
//   scoreText(score)           → the performance as lines for clair_test.cpp
import { Clair, bank, patch as clampPatch } from "../../clair.mjs";

const KEYS = Object.keys(bank.Clearwater);

/** A performance that reaches every part of the voice: MPE members with bend, pressure, slide and poly pressure,
 *  breath, the pedal, legato lines, a patch change while notes ring, a channel reset, all notes off. */
export function score(rate) {
  const out = [], at = (s) => Math.round(s * rate);
  const put = (s, midi, extra = {}) => out.push({ frame: at(s), midi, ...extra });
  out.push({ frame: 0, patch: bank.Clearwater });
  // A chord on members 1-4, each with its own curves.
  [[1, 48, 90], [2, 55, 70], [3, 64, 100], [4, 71, 60]].forEach(([c, n, v], i) => put(0.01 + i * 0.007, [0x90 + c, n, v]));
  for (let j = 0; j <= 60; j++) {
    const t = 0.05 + j * 0.02;
    put(t, [0xe3, (8192 + Math.round(400 * Math.sin(j / 6))) & 127, (8192 + Math.round(400 * Math.sin(j / 6))) >> 7]);
    put(t, [0xd2, Math.round(60 + 50 * Math.sin(j / 9))]);
    put(t, [0xb1, 74, Math.round(64 + 50 * Math.cos(j / 7))]);
    put(t, [0xb0, 2, Math.round(64 + 60 * Math.sin(j / 11))]);
    if (j === 20) put(t, [0xa4, 71, 100]);
  }
  put(0.9, [0xb0, 64, 127]);                       // the pedal down on the manager
  put(1.0, [0x81, 48, 40]); put(1.05, [0x82, 55, 90]);
  out.push({ frame: 128 * Math.round(at(1.1) / 128), patch: bank["Ice Lantern"] });   // a patch change while notes ring (block-aligned, as a port message lands)
  put(1.3, [0xb0, 64, 0]);
  put(1.35, [0x93, 76, 110], { pan: -0.7, level: 0.5 });
  put(1.6, [0xb3, 121, 0]);                         // reset member 3
  out.push({ frame: at(1.7), legato: true });
  // A legato line on member 5: overlapping notes glide.
  [[60, 1.7], [62, 1.9], [65, 2.05], [64, 2.3]].forEach(([n, t], i, all) => {
    put(t, [0x95, n, 85]);
    if (i) put(t + 0.01, [0x85, all[i - 1][0], 64]);
  });
  put(2.6, [0x85, 64, 64]);
  out.push({ frame: 128 * Math.round(at(2.2) / 128), patch: bank["Air Choir"] });
  put(2.7, [0x96, 52, 127]); put(2.71, [0x97, 59, 20]);
  put(2.9, [0xb6, 123, 0]); put(2.9, [0xb7, 123, 0]);
  // Plain MIDI from here: zones off, a block chord on one channel.
  out.push({ frame: at(3.2), zones: [0, 0, 2] });
  [60, 64, 67].forEach((n) => put(3.25, [0x90, n, 96]));
  put(3.4, [0xe0, 0, 80]);
  put(3.6, [0x80, 60, 64]); put(3.6, [0x80, 64, 64]); put(3.6, [0x80, 67, 0]);
  return out.sort((a, b) => a.frame - b.frame);   // stable: same-frame events keep their order
}

/** The worklet's process(), over the whole performance. */
export function renderWorklet(sc, rate, frames) {
  const s = new Clair(rate, 32), params = KEYS;
  let goal = null;
  const L = new Float32Array(frames), R = new Float32Array(frames);
  let k = 0;
  for (let at = 0; at < frames; at += 128) {
    const n = Math.min(128, frames - at), end = at + n;
    // Messages that are not timed events land before the block they fall in (as port messages do).
    while (k < sc.length && sc[k].frame <= at && !sc[k].midi) {
      const m = sc[k++];
      if (m.patch) { goal = clampPatch(m.patch, goal || s.p); if (!s.voices.some((v) => v.live)) { s.p = goal; goal = null; } }
      if (m.zones) s.zones(...m.zones);
      if (m.legato != null) s.legato = m.legato;
    }
    if (goal) {
      const a = 1 - Math.exp(-n / (rate * 0.006));
      let left = false;
      for (const key of params) {
        const d = goal[key] - s.p[key];
        if (Math.abs(d) > 0.00001) { left = true; s.p[key] += d * a; } else s.p[key] = goal[key];
      }
      if (!left) goal = null;
    }
    const l = new Float32Array(n), r = new Float32Array(n);
    let pos = 0;
    while (k < sc.length && sc[k].frame < end && sc[k].midi) {
      const ev = sc[k++], next = Math.max(0, ev.frame - at);
      if (next > pos) s.render(l, r, pos, next);
      s.midi(ev.midi, ev.pan, ev.level); pos = next;
    }
    if (pos < n) s.render(l, r, pos);
    L.set(l, at); R.set(r, at);
  }
  return { left: L, right: R };
}

/** One line per event: "m frame b0 b1 b2 pan level" (pan/level "-" when unset), "p frame <17 numbers>",
 *  "z frame lo hi range", "l frame 0|1". */
export function scoreText(sc) {
  return sc.map((e) => {
    if (e.midi) return ["m", e.frame, ...[0, 1, 2].map((i) => e.midi[i] ?? 0), e.midi.length, e.pan ?? "-", e.level ?? "-"].join(" ");
    if (e.patch) return ["p", e.frame, ...KEYS.map((key) => e.patch[key])].join(" ");
    if (e.zones) return ["z", e.frame, ...e.zones].join(" ");
    return ["l", e.frame, e.legato ? 1 : 0].join(" ");
  }).join("\n") + "\n";
}
