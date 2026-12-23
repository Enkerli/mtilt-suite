// SPDX-License-Identifier: CC0-1.0
/**
 * Two engines the suite already had, brought in as they are so the matcher,
 * the morph and the evolver can reach them:
 *
 * - Clair, the suite's sample-free electric piano (two phase-modulation pairs
 *   and a struck partial; packages/clair), with its seventeen controls.
 * - A Fieldwork study, a sound learned from a recording (harmonics plus noise,
 *   its articulations; packages/fieldwork), with the study's six controls.
 *   The study itself comes in as an asset beside the preset.
 *
 * Relative imports, so the same files load in Node and in an AudioWorklet.
 */
import { P } from "../engine.js";
import { Clair, bank, limits } from "../../../clair/clair.mjs";
import { StudySynth } from "../../../fieldwork/src/voice.js";

// ── Clair ─────────────────────────────────────────────────────────────────────

const CLAIR_LABELS = {
  body: ["Body", "thin", "full"], bell: ["Bell", "mellow", "glassy"], ratio: ["Tine ratio", "low tine", "high tine"],
  stretch: ["Stretch", "true", "stretched"], strike: ["Strike", "soft", "hammered"], decay: ["Decay", "short", "long"],
  ring: ["Tine ring", "short", "long"], release: ["Release", "stops", "lingers"], shimmer: ["Shimmer", "dry", "chorused"],
  space: ["Space", "close", "roomy"], tremolo: ["Tremolo", "still", "rocking"], sustain: ["Sustain", "decays", "holds"],
  slide: ["Slide response", "", ""], press: ["Press response", "", ""], breath: ["Breath response", "", ""],
  velocity: ["Velocity", "even", "touchy"], trim: ["Level", "quiet", "loud"],
};
const EXP = new Set(["decay", "ring", "release"]);
const clairParams = Object.entries(limits).map(([id, [lo, hi]]) => {
  const [label, a, b] = CLAIR_LABELS[id] ?? [id, "", ""];
  return P(id, label, lo, hi, bank.Clearwater[id], { curve: EXP.has(id) ? "exp" : "lin", ends: a ? [a, b] : null, group: ["slide", "press", "breath", "velocity"].includes(id) ? "response" : "sound" });
});

class ClairVoice {
  // Clair's channel 1 bends ±2 until told otherwise; ±48 lets a voice follow any glide (0.6-cent steps).
  constructor(sr) { this.sr = sr; this.c = new Clair(sr, 3); this.l = new Float32Array(128); this.r = new Float32Array(128); this.n = -1; this.on = false; for (const [a, b] of [[101, 0], [100, 0], [6, 48], [38, 0], [101, 127], [100, 127]]) this.c.midi([0xb0, a, b]); }
  setParams(p) { this.p = p; this.c.p = { ...p }; }
  noteOn(note, vel, legato = false) {
    if (this.n >= 0 && !legato) this.c.midi([0x80, this.n, 64]);
    this.c.legato = legato; this.n = Math.round(note); this.on = true;
    this.c.midi([0x90, this.n, Math.max(1, Math.round(vel * 127))]);
  }
  noteOff() { if (this.n >= 0) this.c.midi([0x80, this.n, 64]); this.on = false; }
  setExpr(name, v) {
    if (name === "press") this.c.midi([0xd0, Math.round(v * 127), 0]);
    else if (name === "mod") this.c.midi([0xb0, 74, Math.round(64 + v * 63)]);
    else if (name === "bend") { const b = Math.max(0, Math.min(16383, Math.round(8192 + (v / 48) * 8192))); this.c.midi([0xe0, b & 127, (b >> 7) & 127]); }
  }
  get active() { return this.on || this.c.voices.some((v) => v.live); }
  render(out, from, to) {
    for (let at = from; at < to; at += 128) {
      const n = Math.min(128, to - at);
      this.c.render(this.l, this.r, 0, n);
      for (let i = 0; i < n; i++) out[at + i] += (this.l[i] + this.r[i]) * 1.2;
    }
  }
}

export const clair = {
  id: "clair", name: "Clair", family: "frequency modulation",
  summary: "The suite's electric piano: a body pair, a tine pair and a struck partial, with a small room.",
  lesson: "An electric piano is two things at once: a warm body and a bright tine that fades faster. Balance them and you choose between a Rhodes-like bark and a glassy bell.",
  params: clairParams, Voice: ClairVoice,
  presets: Object.fromEntries(Object.entries(bank).map(([k, v]) => [k, { ...v }])),
};

// ── A Fieldwork study ─────────────────────────────────────────────────────────

const C = (id, label, ends) => P(id, label, -1, 1, 0, { ends });
const studyParams = [
  C("brightness", "Brightness", ["darker", "brighter"]), C("breath", "Breath", ["less noise", "more noise"]),
  C("attack", "Attack", ["shorter", "longer"]), C("release", "Release", ["shorter", "longer"]),
  C("vibrato", "Vibrato", ["none", "twice as deep"]), C("stretch", "Stretch", ["as heard", "bell-like"]),
];

class StudyVoice {
  constructor(sr) { this.sr = sr; this.s = new StudySynth(sr, { voices: 1 }); this.n = -1; this.on = false; }
  setAssets(a) { if (a?.study) this.s.load(a.study); }
  setParams(p) { this.p = p; for (const k of Object.keys(this.s.controls)) this.s.setControl(k, p[k] ?? 0); }
  noteOn(note, vel, legato = false) {
    if (!this.s.study) return;
    if (this.n >= 0 && !legato) this.s.midi([0x80, this.n, 0]);
    this.s.legato = legato; this.n = Math.round(note); this.on = true;
    this.s.midi([0x90, this.n, Math.max(1, Math.round(vel * 127))]);
  }
  noteOff() { if (this.n >= 0 && this.s.study) this.s.midi([0x80, this.n, 0]); this.on = false; }
  // pressure swells the study from 0.7 of its loudness to all of it (MenagerieBorrowed.hpp the same): at rest, the
  // expressive player says "no pressure", which must not silence it
  setExpr(name, v) { if (name === "press") this.s.midi([0xb0, 2, Math.round((0.7 + 0.3 * v) * 127)]); else if (name === "mod") this.s.midi([0xb0, 1, Math.round(v * 127)]); }
  get active() { return this.on || this.s.voices.some((v) => v.active); }
  render(out, from, to) { if (this.s.study) this.s.render(out, from, to); }
}

export const study = {
  id: "study", name: "Fieldwork study", family: "additive (learned)", needsStudy: true,
  summary: "A sound Fieldwork learned from a recording: its harmonics, noise, envelope and articulations, with six controls.",
  lesson: "A study is a recording turned into a description you can play and change. It is the bridge between what was heard and every other engine here.",
  params: studyParams, Voice: StudyVoice,
  presets: { "As learned": {} },
};
