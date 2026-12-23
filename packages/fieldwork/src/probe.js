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
import { probePlan, slicePassages } from "./probe-plan.js";
export { probePlan, slicePassages };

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

export const clairSounds = () => Object.keys(bank);
export { bank as clairBank };
