// SPDX-License-Identifier: CC0-1.0
/**
 * Probing a synth: playing it a set of notes chosen to show how it sounds
 * (low to high, soft to loud, short and long, legato pairs, a swell) and
 * keeping each note's sound beside the MIDI that made it.
 *
 * Those pairs, "these notes went in, this sound came out", are what a synth
 * model learns from, and what a study is learned from. The same probe runs
 * three ways: offline through Clair here (no browser needed), from the
 * Fieldwork page through WebMIDI to any synth on the Mac with its sound coming
 * back through an audio input, and on any recording of the same plan.
 *
 * Clair is CC0, its sounds too, so what it plays may travel the open route.
 * A synth whose licence says nothing about its output stays private.
 */
import { Clair, bank } from "@enkerli/clair/clair.mjs";
import { clairEvents } from "@enkerli/clair";

/**
 * A probe plan: notes on the suite's shape, with a label for each passage.
 * @param {{ low?: number, high?: number, step?: number, velocities?: number[], held?: number, gap?: number, legato?: boolean, swell?: boolean }} [opts]
 */
export function probePlan({ low = 36, high = 84, step = 12, velocities = [40, 80, 120], held = 1.2, gap = 0.6, legato = true, swell = true } = {}) {
  const notes = [], passages = [];
  let t = 0.2;
  for (let n = low; n <= high; n += step) {
    for (const vel of velocities) {
      notes.push({ t, end: t + held, n, vel });
      passages.push({ label: `note ${n} at velocity ${vel}`, kind: "note", n, vel, t0: t, t1: t + held + gap });
      t += held + gap;
    }
  }
  // short notes: staccato
  const mid = Math.round((low + high) / 2 / 12) * 12;
  const s0 = t;
  for (let i = 0; i < 4; i++) { notes.push({ t, end: t + 0.12, n: mid + [0, 4, 7, 12][i], vel: 96 }); t += 0.3; }
  passages.push({ label: "staccato", kind: "staccato", t0: s0, t1: t + gap });
  t += gap;
  if (legato) {
    const l0 = t;
    const line = [mid, mid + 2, mid + 4, mid + 7, mid + 4, mid];
    line.forEach((n, i) => { notes.push({ t, end: t + 0.5 + (i < line.length - 1 ? 0.08 : 0), n, vel: 90 }); t += 0.5; });
    passages.push({ label: "legato line", kind: "legato", t0: l0, t1: t + gap });
    t += 0.4 + gap;
  }
  if (swell) {
    const press = [];
    for (let i = 0; i <= 20; i++) press.push({ t: i * 0.15, v: 0.15 + 0.85 * Math.sin((Math.PI * i) / 20) });
    notes.push({ t, end: t + 3, n: mid, vel: 90, press });
    passages.push({ label: "swell", kind: "swell", n: mid, t0: t, t1: t + 3 + gap });
    t += 3 + gap;
  }
  return { notes, passages, seconds: t + 1 };
}

/**
 * Clair played offline, the way its worklet plays it: events at their frames, blocks of 128.
 * @returns {Float32Array} mono (the mean of Clair's two channels)
 */
export function renderClairOffline(notes, { patch = bank.Clearwater, sampleRate = 44100, tail = 1.5 } = {}) {
  const { groups, duration } = clairEvents(notes);
  const n = Math.ceil((duration + tail) * sampleRate), mono = new Float32Array(n);
  for (const events of groups) {
    const synth = new Clair(sampleRate, 32); synth.p = { ...patch };
    const q = events.map((e) => ({ ...e, frame: Math.round(e.time * sampleRate) })).sort((a, b) => a.frame - b.frame);
    let k = 0;
    for (let at = 0; at < n; at += 128) {
      const l = new Float32Array(Math.min(128, n - at)), r = new Float32Array(l.length), end = at + l.length;
      let pos = 0;
      while (k < q.length && q[k].frame < end) {
        const ev = q[k++], next = Math.max(0, ev.frame - at);
        if (next > pos) synth.render(l, r, pos, next);
        synth.midi(ev.data, ev.pan, ev.level); pos = next;
      }
      if (pos < l.length) synth.render(l, r, pos);
      for (let i = 0; i < l.length; i++) mono[at + i] += (l[i] + r[i]) / 2;
    }
  }
  return mono;
}

/** Cut a probe recording into its passages: [{ passage, samples }]. */
export function slicePassages(samples, sampleRate, passages) {
  return passages.map((p) => ({ passage: p, samples: samples.slice(Math.round(p.t0 * sampleRate), Math.min(samples.length, Math.round(p.t1 * sampleRate))) }));
}

export const clairSounds = () => Object.keys(bank);
export { bank as clairBank };
