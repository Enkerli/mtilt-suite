// SPDX-License-Identifier: CC0-1.0
/**
 * Three engines the suite already had, brought in as they are so the matcher,
 * the morph and the evolver can reach them:
 *
 * - Clair, the suite's sample-free electric piano (two phase-modulation pairs
 *   and a struck partial; packages/clair), with its seventeen controls.
 * - A Fieldwork study, a sound learned from a recording (harmonics plus noise,
 *   its articulations; packages/fieldwork), with the study's six controls.
 *   The study itself comes in as an asset beside the preset.
 * - WindCore, Vane's reed on a conical bore (packages/windcore), with its
 *   twenty-seven character controls. It is blown: it plays from a breath
 *   controller's breath, and from the keys through a synthetic breath when
 *   none has spoken.
 *
 * Relative imports, so the same files load in Node and in an AudioWorklet.
 */
import { P } from "../engine.js";
import { Clair, bank, limits } from "../../../clair/clair.mjs";
import { StudySynth } from "../../../fieldwork/src/voice.js";
import { BreathEnvelope, CONTROLS, Character, Engine, NUM_CONTROLS, defaultPosition, findControl } from "../../../windcore/windcore.mjs";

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

// ── WindCore ──────────────────────────────────────────────────────────────────

/** What breath can move as well as the reed (a choice per preset): the index in WIND_BREATH_TO is the setting's value. */
const WIND_BREATH_TO = [null, "mouth", "mouthDepth", "bell", "air", "bite"];
const windParams = [
  ...CONTROLS.map((c, i) => P(c.id, c.label, 0, 1, defaultPosition(i), { ends: [c.low, c.high], group: c.group })),
  P("keysAttack", "Breath attack from the keys", 1, 500, 35, { curve: "exp", ends: ["quick", "slow"], group: "breath" }),
  P("keysSustain", "Breath held from the keys", 0.2, 1, 0.8, { ends: ["fades back", "holds"], group: "breath" }),
  P("breathTo", "Breath also moves", 0, WIND_BREATH_TO.length - 1, 0, { curve: "int", group: "breath", choices: ["nothing", "the mouth shape", "the mouth strength", "the bell", "the air", "the embouchure"] }),
  P("breathAmount", "How far breath moves it", 0, 1, 0.6, { ends: ["a little", "all the way"], group: "breath" }),
];
/** Vane's own makeup for WindCore, which is calibrated to about -18 dB RMS at mf (SynthVoice.cpp). */
const WIND_GAIN = 0.3;
/** Samples between control updates (the breath, the mod wheel and what breath moves). */
const WIND_STEP = 64;
const WIND_MOUTH = findControl("mouth");

/**
 * One wind player on one WindCore. A note after silence is tongued; a legato note is a key moving in the same breath;
 * a note while one sounds, not legato, is a tongue stroke. The breath is the breath controller's once one has spoken
 * (the expressive player's "breath"), else a synthetic breath from the key's velocity; pressure (MPE, aftertouch) can
 * only add to either. The mod wheel and the timbre slide open the mouth toward ee. MenagerieBorrowed.hpp the same.
 */
class WindCoreVoice {
  constructor(sr) {
    this.sr = sr; this.c = new Character(); this.e = new Engine(); this.e.prepare(sr); this.env = new BreathEnvelope(); this.env.prepare(sr);
    this.base = new Float32Array(NUM_CONTROLS); this.pos = new Float32Array(NUM_CONTROLS);
    this.press = 0; this.mod = 0; this.bend = 0; this.breath = -1; this.air = 0; this.on = false; this.quiet = 0; this.left = 0;
    for (let i = 0; i < NUM_CONTROLS; i++) this.base[i] = defaultPosition(i);
  }
  setParams(p) {
    this.p = p;
    for (let i = 0; i < NUM_CONTROLS; i++) this.base[i] = p[CONTROLS[i].id];
    this.q = { attackMs: p.keysAttack, decayMs: 120, sustain: p.keysSustain, releaseMs: 180, velToAttack: 0.6 };
    this.left = 0;
  }
  get sounding() { return this.on || this.quiet < this.sr * 0.1; }
  noteOn(note, vel, legato = false) {
    if (legato && this.on) this.env.noteOn(vel, true, this.air);
    else {
      if (this.sounding) this.e.tongueStroke(); else { this.e.reset(); this.air = 0; this.left = 0; }
      this.env.noteOn(vel, false);
    }
    this.on = true; this.quiet = 0;
    this.e.setPitch(note, this.bend); this.e.setGate(true);
  }
  noteOff() { this.on = false; this.env.noteOff(); this.e.setGate(false); }
  setExpr(name, v) {
    if (name === "press") this.press = v;
    else if (name === "mod") this.mod = v;
    else if (name === "bend") { this.bend = v; this.e.setBend(v); }
    else if (name === "breath") this.breath = v;
  }
  get active() { return this.on || this.quiet < this.sr * 0.25; }
  /** Every WIND_STEP samples: the breath the reed is blown with, and the controls it and the mod wheel move. */
  control(n) {
    const keys = this.env.advance(n, this.q);
    const air = Math.max(this.breath >= 0 ? this.breath : keys, this.press);
    this.pos.set(this.base);
    if (this.mod > 0) this.pos[WIND_MOUTH] = Math.min(1, this.pos[WIND_MOUTH] + 0.8 * this.mod);
    const to = WIND_BREATH_TO[this.p.breathTo];
    if (to) { const i = findControl(to); this.pos[i] = Math.min(1, Math.max(0, this.pos[i] + this.p.breathAmount * air)); }
    if (this.c.set(this.pos) || this.e.shared !== this.c.tables) { Object.assign(this.e.p, this.c.params); this.e.shared = this.c.tables; }
    return air;
  }
  render(out, from, to) {
    for (let i = from; i < to; ) {
      if (this.left === 0) { this.from = this.air; this.air = this.control(WIND_STEP); this.left = WIND_STEP; }
      const n = Math.min(this.left, to - i), done = WIND_STEP - this.left;
      for (let k = 0; k < n; k++) {
        this.e.setBreath(this.from + ((this.air - this.from) * (done + k + 1)) / WIND_STEP);
        const y = this.e.tickHost() * WIND_GAIN;
        out[i + k] += y;
        this.quiet = Math.abs(y) > 1e-5 ? 0 : this.quiet + 1;
      }
      i += n; this.left -= n;
    }
  }
}

export const windcore = {
  id: "windcore", name: "WindCore", family: "physical model",
  summary: "Vane's wind instrument: a reed on a conical bore, with a mouthpiece, tone holes, a mouth that shapes vowels and a body, played with breath.",
  lesson: "A blown instrument has no envelope of its own: the player's breath is its loudness and its colour, and a slur is a key moving while the air keeps flowing. A breath controller plays it best; from the keys, velocity sets the breath.",
  params: windParams, Voice: WindCoreVoice, blown: true,
  // Vane's own WindCore sounds (Tools/PresetGen, "WindCore - ..."), their WindCore part, as the Cardenza's Vane plays them
  presets: {
    "Reed": {},
    "Attack": { air: 0.2576, baffle: 0.2888, bell: 0.7366, bite: 0.2869, body: 0.7906, bodySize: 0.7054, chamber: 0.4481, cone: 0.5667, drift: 0.4203, fingers: 0.8354, holes: 0.7062, mouth: 0.5748, mouthDepth: 0.8595, reed: 0.7714, shimmer: 0.244, slur: 0.0438, tongue: 0.8436, vibRate: 0, vibrato: 0.1679, wobble: 0.1103 },
    "Chiffy": { air: 0.1273, baffle: 0.2997, bell: 0.5305, bite: 0.8821, body: 0.4123, bodySize: 0.7054, chamber: 0.1857, chiff: 0.1057, cone: 0.8524, drift: 0.1553, fingers: 0.8354, holes: 0.0904, keyNoise: 0.2105, mouth: 0.1809, mouthDepth: 0.9629, reed: 0.39, shimmer: 0.1806, slur: 0.0438, tongue: 0.8436, vibRate: 0, vibrato: 0.1285, wobble: 0.235 },
    "Talking Horn": { air: 0.1, mouth: 0.05, mouthDepth: 0.9, breathTo: 1, breathAmount: 0.9 },
    "Sine to Brass": { air: 0.1, response: 1, bloom: 0.9, breathTo: 3, breathAmount: 0.6 },
  },
};
