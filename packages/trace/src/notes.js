// SPDX-License-Identifier: CC0-1.0
/**
 * A traced curve as the suite's notes, so any suite synth can play it.
 *
 * The suite's note (the one Clair's suite.mjs, Consort and the Take Player
 * already pass around) is
 *
 *   { t, end, n, vel, bend: [{ t, v }], press: [{ t, v }] }
 *
 * with t and end in seconds, n a whole MIDI key, vel 1–127, bend in semitones
 * away from n and press from 0 to 1. Nothing here rounds the pitch: n is only
 * the key the note hangs from, and the bend carries every cent of the line.
 *
 * What does get decided is where one note ends and the next starts, because a
 * synth re-strikes there. A note starts where a phrase starts, where the line
 * steps (its typical place over the next moment differs from the last (see `scales`)),
 * and where the level comes back up after a dip (a re-attack on the same
 * pitch). Glides, scoops and vibrato stay inside one note, as bends.
 */
import { hzToMidi, median } from "./dsp.js";
import { runs } from "./track.js";

export const NOTE_DEFAULTS = {
  scales: [[190, 70], [55, 150]], // [ms, cents]: the line's typical place over the ms before and the ms after differing by this many cents starts a note
  reattackDb: 8,      // the level climbing this much from a dip…
  attackMs: 25,       // …within this long starts a new note
  edgeMs: 160,        // a first or last piece shorter than this…
  edgeCents: 60,      // …that moves more than this is a scoop or a fall, not a note
  minNoteMs: 60,      // no note shorter than this (except a whole short phrase)
  bendStepCents: 0.5, // write a bend point when the bend moves this much
  pressStep: 1 / 127, // and a pressure point when the level moves this much
  levelRangeDb: 40,   // velocity and pressure span this many decibels under the loudest frame
};

/** Where a voiced run splits into notes: frame indices, run.start first. */
export function noteStarts(curve, run, opts = {}) {
  const o = { ...NOTE_DEFAULTS, ...opts };
  const hopS = curve.hop / curve.sampleRate;
  const fr = (ms) => Math.max(1, Math.round(ms / 1000 / hopS));
  const m = [];
  for (let k = run.start; k < run.end; k++) m.push(hzToMidi(curve.hz[k]));
  // A light median, so one stray frame can't make or break a step.
  const sm = m.map((_, i) => median(m.slice(Math.max(0, i - 2), i + 3)));
  const minLen = fr(o.minNoteMs);
  // A step: the line's typical place over the next moment differs from its place over the last
  // moment. Medians, so a scoop doesn't count, and a glide between two held places does (it
  // becomes two notes, joined by the bend). Two scales: a long one (longer than a vibrato's
  // period, so vibrato never looks like a step) with a small threshold, and a short one for fast
  // notes, such as a trill, that only counts big steps.
  const found = [];
  for (const [ms, cents] of o.scales) {
    const H = fr(ms);
    const d = new Float64Array(sm.length);
    for (let i = H; i + H <= sm.length; i++) d[i] = median(sm.slice(i, i + H)) - median(sm.slice(i - H, i));
    for (let i = H; i + H <= sm.length; i++) {
      const v = Math.abs(d[i]);
      if (v * 100 < cents || v < Math.abs(d[i - 1]) || v < Math.abs(d[i + 1] ?? 0)) continue;
      // Where it steps: the frame nearest i at which the line crosses halfway.
      const mid = median(sm.slice(i - H, i)) + d[i] / 2, up = d[i] > 0;
      let s = Math.max(1, i - (H >> 1));
      while (s < i + (H >> 1) && (up ? sm[s] < mid : sm[s] > mid)) s++;
      found.push(s);
    }
  }
  const starts = [0];
  for (const s of found.sort((x, y) => x - y)) if (s - starts[starts.length - 1] >= minLen && sm.length - s >= minLen) starts.push(s);
  // Re-attacks: a dip of reattackDb then a climb back, on the same pitch.
  const db = Array.from(curve.db.subarray(run.start, run.end));
  const look = fr(60);
  for (let i = look; i < db.length - 1; i++) {
    let lo = Infinity, at = -1;
    for (let j = i - look; j < i; j++) if (db[j] < lo) { lo = db[j]; at = j; }
    // (a quick climb: the slow swells of beating or tremolo aren't attacks)
    if (db[i] - lo >= o.reattackDb && i - at <= fr(o.attackMs) && db[i] >= db[i + 1] - 0.5 && db[i - look] - lo >= o.reattackDb * 0.5) {
      if (starts.every((s) => Math.abs(s - at) >= minLen) && at >= minLen && db.length - at >= minLen) starts.push(at);
      i += minLen;
    }
  }
  starts.sort((a, b) => a - b);
  // A fall off the end of a phrase, or a scoop into its start, is part of the note beside it: a
  // short first or last piece that never holds still is merged into its neighbour.
  const loose = (a, b) => b - a < fr(o.edgeMs) && Math.max(...sm.slice(a, b)) - Math.min(...sm.slice(a, b)) > o.edgeCents / 100;
  if (starts.length > 1 && loose(starts[starts.length - 1], sm.length)) starts.pop();
  if (starts.length > 1 && loose(0, starts[1])) starts.splice(1, 1);
  return starts.map((s) => run.start + s);
}

/** One curve → suite notes, in time order. opts: NOTE_DEFAULTS, plus voice (a number kept on each note). */
export function toNotes(curve, opts = {}) {
  const o = { ...NOTE_DEFAULTS, ...opts };
  const hopS = curve.hop / curve.sampleRate;
  let peak = -120;
  for (let k = 0; k < curve.hz.length; k++) if (curve.hz[k] > 0) peak = Math.max(peak, curve.db[k]);
  const level = (d) => Math.max(0, Math.min(1, 1 + (d - peak) / o.levelRangeDb));
  const r4 = (x) => Math.round(x * 1e4) / 1e4;
  const notes = [];
  for (const run of runs(curve)) {
    const starts = noteStarts(curve, run, o);
    for (let s = 0; s < starts.length; s++) {
      const a = starts[s], b = s + 1 < starts.length ? starts[s + 1] : run.end;
      const ms = []; for (let k = a; k < b; k++) ms.push(hzToMidi(curve.hz[k]));
      const n = Math.max(0, Math.min(127, Math.round(median(ms))));
      let head = -120; for (let k = a; k < Math.min(b, a + Math.round(0.05 / hopS) + 1); k++) head = Math.max(head, curve.db[k]);
      const note = { t: r4(curve.t[a]), end: r4(curve.t[b - 1] + hopS), n, vel: Math.max(1, Math.round(1 + 126 * level(head))), bend: [], press: [] };
      if (o.voice !== undefined) note.voice = o.voice;
      let lb = Infinity, lp = Infinity;
      for (let k = a; k < b; k++) {
        const v = ms[k - a] - n, p = level(curve.db[k]);
        if (Math.abs(v - lb) * 100 >= o.bendStepCents || k === b - 1) { note.bend.push({ t: r4(curve.t[k]), v: r4(v) }); lb = v; }
        if (Math.abs(p - lp) >= o.pressStep) { note.press.push({ t: r4(curve.t[k]), v: r4(p) }); lp = p; }
      }
      notes.push(note);
    }
  }
  return notes;
}

/** Several voices (trackPoly's, lowest first) → one list of notes, each tagged with its voice. */
export function toNotesVoices(curves, opts = {}) {
  return curves.flatMap((c, i) => toNotes(c, { ...opts, voice: i })).sort((a, b) => a.t - b.t || a.voice - b.voice);
}

/** The pitch a list of notes plays at time t (MIDI, fractional), or 0 where none sounds; for tests and checks. */
export function notesPitchAt(notes, t) {
  for (const x of notes) {
    if (t < x.t || t >= x.end) continue;
    let v = x.bend.length ? x.bend[0].v : 0;
    for (const p of x.bend) { if (p.t > t + 1e-9) break; v = p.v; }
    return x.n + v;
  }
  return 0;
}
