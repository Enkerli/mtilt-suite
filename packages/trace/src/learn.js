// SPDX-License-Identifier: CC0-1.0
/**
 * Trace learning, two ways, both ending in a profile: a small JSON file of
 * settings for one kind of source (a singer, a bass, a room), which track()
 * reads (opts.profile) and anyone can open and read.
 *
 * 1. **From material whose answer is known** (trainProfile): the benchmark's
 *    lines, the noisier scenes, and folders of single notes named by pitch,
 *    such as the CC0 sample libraries (VCSL, VSCO 2 CE). It tries the settings
 *    that matter, one at a time, keeping whatever traces the examples best,
 *    and says what it changed and what that gained.
 * 2. **From corrections** (learnFromCorrections): what a musicker fixed on a
 *    trace (hints.js) says what the tracker got wrong for that source. An
 *    octave fixed means the source's range was wrong; a stretch marked silent
 *    that the trace had filled means the voicing was too eager; a pitch moved
 *    within a few semitones (another voice taken for the line) means salience
 *    should count for more. Each lesson moves one setting a step, and is
 *    written into the profile in words, so the learning stays explainable.
 *
 * Profiles: { format: "trace-profile", version: 1, name, preset, ...settings
 * (track.js PROFILE_KEYS), learned: [{ when, what }] }.
 */
import { track, PRESETS, DEFAULTS, PROFILE_KEYS } from "./track.js";
import { hzToMidi } from "./dsp.js";

export function newProfile(name = "My source", preset = "any") {
  return { format: "trace-profile", version: 1, name, preset, ...PRESETS[preset], learned: [] };
}

/** How well a curve matches an example: { rpa50, rpa10, fa } (truth(t) → Hz or 0; or a named note held throughout). */
export function exampleScore(curve, ex) {
  let tv = 0, in50 = 0, in10 = 0, tu = 0, fa = 0;
  for (let k = 0; k < curve.hz.length; k++) {
    const f = ex.truth ? ex.truth(curve.t[k]) : curve.hz[k] > 0 || curve.prob[k] > 0 ? 440 * 2 ** ((ex.midi - 69) / 12) : 0;
    const e = curve.hz[k];
    if (ex.truth ? f > 0 : e > 0) {
      tv++;
      if (e > 0) { const d = Math.abs(1200 * Math.log2(e / f)); if (d <= 50) in50++; if (d <= 10) in10++; }
    } else if (ex.truth) { tu++; if (e > 0) fa++; }
  }
  return { rpa50: tv ? in50 / tv : 0, rpa10: tv ? in10 / tv : 0, fa: tu ? fa / tu : 0, voiced: tv };
}

/** One number to make as large as possible: mostly within 50 cents, then within 10, less any false alarms. */
const objective = (r) => 0.6 * r.rpa50 + 0.4 * r.rpa10 - 0.3 * r.fa;

/** The settings trainProfile tries, each a short list of values. */
export const TRAIN_GRID = {
  salience: [0, 0.25, 0.5, 0.75],
  betaB: [12, 18, 26],
  refineHarmonics: [0, 4, 6, 10],
  minRunProb: [0.05, 0.1, 0.2],
  rangeDb: [45, 55, 65],
};

/**
 * Learn a profile from examples: [{ name, x, sampleRate, truth?(t) | midi, preset? }].
 * opts: { profile (to start from), grid (TRAIN_GRID), rounds (2), onStep(text) }.
 * Returns { profile, before, after, steps: [text] }.
 */
export function trainProfile(examples, { profile = newProfile(), grid = TRAIN_GRID, rounds = 2, onStep = () => {} } = {}) {
  const settings = { ...Object.fromEntries(PROFILE_KEYS.filter((k) => typeof profile[k] === "number").map((k) => [k, profile[k]])) };
  const value = (s) => {
    let sum = 0;
    for (const ex of examples) sum += objective(exampleScore(track(ex.x, ex.sampleRate, { preset: ex.preset ?? profile.preset, ...s }), ex));
    return sum / examples.length;
  };
  const before = value(settings);
  let best = before;
  const steps = [];
  for (let r = 0; r < rounds; r++) {
    let moved = false;
    for (const [key, values] of Object.entries(grid)) {
      const was = settings[key] ?? DEFAULTS[key];
      for (const v of values) {
        if (v === was) continue;
        const score = value({ ...settings, [key]: v });
        if (score > best + 0.002) { best = score; settings[key] = v; moved = true; }
      }
      if ((settings[key] ?? DEFAULTS[key]) !== was) { const t = `${key}: ${was} → ${settings[key]} (score ${best.toFixed(3)})`; steps.push(t); onStep(t); }
    }
    if (!moved) break;
  }
  const out = { ...profile, ...settings, learned: [...(profile.learned ?? []), { when: new Date().toISOString(), what: `trained on ${examples.length} example${examples.length === 1 ? "" : "s"}: ${steps.length ? steps.join("; ") : "the settings it had were already the best tried"} (score ${before.toFixed(3)} → ${best.toFixed(3)})` }] };
  return { profile: out, before, after: best, steps };
}

/**
 * Learn from a musicker's corrections to one trace. curve: the trace as it was
 * (before the corrections); hints: what they said (hints.js). Returns
 * { profile, lessons: [text] }: the profile a step closer to what they meant.
 */
export function learnFromCorrections(profile, curve, hints) {
  const p = { ...profile }, lessons = [];
  const traced = (h) => { const ms = []; for (let k = 0; k < curve.hz.length; k++) if (curve.t[k] >= h.t0 && curve.t[k] <= h.t1 && curve.hz[k] > 0) ms.push(hzToMidi(curve.hz[k])); ms.sort((a, b) => a - b); return ms; };
  const fMin = p.fMin ?? PRESETS[p.preset ?? "any"].fMin, fMax = p.fMax ?? PRESETS[p.preset ?? "any"].fMax;
  let lo = hzToMidi(fMin), hi = hzToMidi(fMax);
  for (const h of hints) {
    const ms = traced(h), was = ms.length ? ms[ms.length >> 1] : null;
    const meant = h.midi ?? (h.hz ? hzToMidi(h.hz) : h.octave && was !== null ? was + 12 * h.octave : null);
    if (h.silent && ms.length) {
      p.minRunProb = Math.min(0.4, +((p.minRunProb ?? DEFAULTS.minRunProb) * 1.5).toFixed(3));
      lessons.push(`Something was traced where nothing should be (${h.t0.toFixed(2)}–${h.t1.toFixed(2)} s): voicing is now a little stricter (minRunProb ${p.minRunProb}).`);
    } else if (h.sound && !ms.length) {
      p.minRunProb = Math.max(0.02, +((p.minRunProb ?? DEFAULTS.minRunProb) / 1.5).toFixed(3));
      p.rangeDb = Math.min(75, (p.rangeDb ?? DEFAULTS.rangeDb) + 5);
      lessons.push(`A sound was missed (${h.t0.toFixed(2)}–${h.t1.toFixed(2)} s): quieter sounds now count (rangeDb ${p.rangeDb}, minRunProb ${p.minRunProb}).`);
    } else if (meant !== null && was !== null) {
      const off = meant - was;
      if (Math.abs(off) >= 10) {
        // an octave (or more) wrong: the source's range keeps out where the trace went
        if (off < 0 && was > meant + 6) { hi = Math.min(hi, Math.max(meant + 7, was - 3)); }
        if (off > 0 && was < meant - 6) { lo = Math.max(lo, Math.min(meant - 7, was + 3)); }
        lessons.push(`An octave fixed (${h.t0.toFixed(2)}–${h.t1.toFixed(2)} s, traced ${Math.round(was)} meant ${Math.round(meant)}): the range is now ${Math.round(lo)} to ${Math.round(hi)} (MIDI).`);
      } else if (Math.abs(off) >= 1) {
        p.salience = Math.min(0.85, +((p.salience ?? DEFAULTS.salience) + 0.1).toFixed(2));
        lessons.push(`Another voice was taken for the line (${h.t0.toFixed(2)}–${h.t1.toFixed(2)} s): the spectrum's evidence counts for more (salience ${p.salience}).`);
      }
    }
  }
  p.fMin = +(440 * 2 ** ((lo - 69) / 12)).toFixed(2); p.fMax = +(440 * 2 ** ((hi - 69) / 12)).toFixed(2);
  if (lessons.length) p.learned = [...(p.learned ?? []), ...lessons.map((what) => ({ when: new Date().toISOString(), what }))];
  return { profile: p, lessons };
}

/** Single notes named by pitch in their file names (VCSL and VSCO style: "…_D4_…"), as examples. */
export function namedNoteMidi(name, middleC = "C4") {
  const m = name.match(/(?:^|[_\s-])([A-G])(#|b)?(-?\d)(?=[_\s.-])/);
  if (!m) return null;
  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, shift = 4 - Number(middleC.slice(1));
  return 12 * (Number(m[3]) + shift + 1) + NOTE[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
}
