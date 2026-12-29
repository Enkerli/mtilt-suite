// SPDX-License-Identifier: CC0-1.0
/**
 * Menagerie's sounds, the way a musicker chooses them: by what kind of sound it is and how it plays, not by engine.
 *
 * - FUNCTIONS: what a sound is for (bass, lead, keys, pad…), how the Sounds browser groups them first.
 * - SOUND_KINDS: finer words (brass, bell, voice…), a second way to group and filter; FUNCTION_BY_KIND joins the two.
 * - KIND_BY_PRESET: the kind of every built-in preset.
 * - MAIN_CONTROLS: per engine, the few settings that change the sound most, shown on the stage with the engine's
 *   own words for their two ends; the rest stay one step away, in Settings.
 * - builtinSounds(): every built-in preset that sounds without a recording, as a list the browser can show.
 * - FIRST_SOUND: what plays the first time, before anything was chosen.
 */
import { ENGINES, getEngine } from "./engines/index.js";
import { playFor } from "./play.js";
import { makePreset } from "./preset.js";

export const SOUND_KINDS = ["Keys", "Bass", "Lead", "Pad", "Brass", "Wind", "Voice", "Pluck", "Bell", "Mallet", "Organ", "Texture"];

export const KIND_BY_PRESET = {
  "subtractive/Round bass": "Bass", "subtractive/Soft brass": "Brass", "subtractive/Hollow lead": "Lead",
  "fm/Struck tine": "Keys", "fm/Bell": "Bell", "fm/FM bass": "Bass", "fm/Reedy pad": "Pad",
  "additive/Hollow wood": "Mallet", "additive/Glass bowl": "Bell", "additive/Choir ah": "Voice",
  "wavetable/Opening vowel": "Pad", "wavetable/Glass sweep": "Pad",
  "wavesequence/Shifting organ": "Organ", "wavesequence/Glass rhythm": "Texture",
  "vector/Journey pad": "Pad", "vector/Breathing reed": "Wind",
  "phasedist/CZ-ish brass": "Brass", "phasedist/Resonant pluck": "Pluck",
  "wavefold/Bongo ping": "Mallet", "wavefold/Rubber lead": "Lead",
  "formant/Choir oo": "Voice", "formant/Talking bass": "Bass",
  "karplus/Nylon": "Pluck", "karplus/Steel": "Pluck", "karplus/Koto-ish": "Pluck", "karplus/Muted bass": "Bass",
  "modal/Marimba": "Mallet", "modal/Church bell": "Bell", "modal/Tom": "Mallet", "modal/Bowed glass": "Pad",
  "waveguide/Clarinet": "Wind", "waveguide/Flute": "Wind",
  "clair/Clearwater": "Keys", "clair/Velvet Current": "Keys", "clair/Ice Lantern": "Keys", "clair/Pocket Wire": "Keys",
  "clair/Air Choir": "Keys", "clair/Orbit Glass": "Keys",
  "windcore/Reed": "Wind", "windcore/Attack": "Wind", "windcore/Chiffy": "Wind", "windcore/Talking Horn": "Voice",
  "windcore/Sine to Brass": "Brass",
};

/** The settings that change each engine's sound most: the stage shows these, Settings shows all. */
export const MAIN_CONTROLS = {
  subtractive: ["cutoff", "resonance", "envAmount", "release"],
  fm: ["l2", "d2", "feedback", "release"],
  additive: ["tilt", "oddEven", "formant", "shimmer"],
  wavetable: ["position", "sweep", "unison", "cutoff"],
  wavesequence: ["rate", "glide", "cutoff", "release"],
  vector: ["x", "y", "cutoff", "release"],
  phasedist: ["dcw", "detune", "line2", "release"],
  wavefold: ["fold", "symmetry", "foldEnv", "gate"],
  formant: ["vowel", "buzz", "breathy", "vibrato"],
  karplus: ["bright", "t60", "pick", "body"],
  modal: ["bright", "t60", "hardness", "bow"],
  waveguide: ["breath", "noise", "stiffness", "loss"],
  pcm: ["start", "cutoff", "attack", "release"],
  granular: ["position", "size", "density", "pitchJitter"],
  clair: ["bell", "strike", "decay", "shimmer"],
  study: ["brightness", "breath", "attack", "release"],
  windcore: ["bite", "air", "bell", "vibrato"],
};

/** An engine's main controls as its settings (id, label, two ends, range), skipping any the engine lacks. */
export function mainControls(engineId) {
  const e = getEngine(engineId);
  return (MAIN_CONTROLS[e.id] ?? []).map((id) => e.params.find((q) => q.id === id)).filter((q) => q && !q.choices);
}

export const soundId = (engine, preset) => `builtin:${engine}/${preset}`;

/** A sound plays with breath when breath shapes its loudness strongly (play.js's breathLevel), or when its engine is
 *  blown (WindCore: breath is the reed's own loudness, so the player's breathLevel stays at 0). */
export const playsWithBreath = (play, engine = null) => Boolean(engine?.blown) || (play?.breathLevel ?? 0) >= 0.75;

/**
 * Every built-in preset that sounds from settings alone, as the Sounds browser lists it:
 * { id, name ("Engine: Preset"), engine, engineName, preset, kind, function, play, breath, made: "built in", route: "open" }.
 */
export function builtinSounds() {
  const out = [];
  for (const e of ENGINES) {
    if (e.needsSamples || e.needsStudy) continue;
    for (const preset of Object.keys(e.presets)) {
      const name = `${e.name}: ${preset}`;
      const play = playFor({ engine: e.id, name });
      const kind = KIND_BY_PRESET[`${e.id}/${preset}`] ?? "Texture";
      out.push({ id: soundId(e.id, preset), name, engine: e.id, engineName: e.name, preset, kind, function: functionOf({ kind }), play, breath: playsWithBreath(play, e), made: "built in", route: "open" });
    }
  }
  return out;
}

/** The sound the first visit opens on: a warm electric piano that answers touch and needs no breath controller. */
export const FIRST_SOUND = { engine: "clair", preset: "Clearwater" };

// ── Functions: how the Sounds browser groups them first ──────────────────────

/**
 * What a sound is for, in the order the Sounds browser lists them (Alex's answer E7, 27 December 2026): a musicker
 * looks for a bass or a pad before an engine. Clair's sounds are among the keys; the musicker's own kept sounds sit
 * under their function, labelled as theirs. The finer kinds (brass, bell, voice…) and the engines are other views.
 */
export const FUNCTIONS = ["Bass", "Lead", "Keys", "Pad", "Pluck", "Percussion", "Texture"];

/** Each kind's function. */
export const FUNCTION_BY_KIND = {
  Keys: "Keys", Organ: "Keys", Bass: "Bass", Lead: "Lead", Brass: "Lead", Wind: "Lead", Pad: "Pad", Voice: "Pad",
  Pluck: "Pluck", Bell: "Percussion", Mallet: "Percussion", Texture: "Texture",
};

/** Fieldwork studies the musicker hasn't kept as one of their sounds yet: tucked away, at the end, until adopted. */
export const EXPERIMENTS = "Experiments from Fieldwork";

/** A study's function, from what Fieldwork measured: one learned from Clair's sounds is keys, as Clair is; a struck
 *  one plucks; a sustained one leads. */
export function studyFunction(study) {
  const from = study?.learnedFrom ?? [];
  if (from.length && from.every((f) => /^Clair,/.test(f.title ?? ""))) return "Keys";
  return study?.kind === "struck" ? "Pluck" : "Lead";
}

/** A sound's function: { function?, kind?, study? } as the page lists sounds (a function it was kept with wins). */
export function functionOf(s) {
  if (FUNCTIONS.includes(s?.function)) return s.function;
  if (FUNCTION_BY_KIND[s?.kind]) return FUNCTION_BY_KIND[s.kind];
  if (s?.study) return studyFunction(s.study);
  return "Texture";
}

/**
 * A Fieldwork study (packages/fieldwork: format fieldwork-study, as a file or a library item) as a sound on
 * Menagerie's study engine: the study rides along as the preset's asset, its six controls are the preset's
 * settings, its sources and route are the study's. Throws, with words a musicker can read, when it can't play.
 */
export function studyPreset(x, { id } = {}) {
  const s = x?.envelope === "enkerli-library-item" ? x.payload : x;
  if (!s || s.format !== "fieldwork-study") throw new Error("it isn't a Fieldwork study");
  if (!Array.isArray(s.zones) || !s.zones.length) throw new Error("the study has no notes to play from");
  const seen = new Set(), sources = [];
  for (const f of s.learnedFrom ?? []) {
    const name = f.title ?? f.id ?? "recording", key = `${f.id ?? ""}|${name}`;
    if (seen.has(key)) continue;
    seen.add(key);
    sources.push({ name, licence: f.licence ?? s.licence ?? "NOASSERTION", route: f.route ?? (s.route === "open" ? "open" : "private"), ...(f.id ? { evidence: `Fieldwork catalogue entry ${f.id}` } : {}) });
  }
  const controls = s.controls ?? {};
  return makePreset({
    engine: "study", name: s.name ?? "Fieldwork study", ...(id ? { id } : {}),
    params: Object.fromEntries(Object.entries(controls).filter(([, v]) => Number.isFinite(v))),
    sources, route: s.route === "open" ? "open" : "private",
    assets: { study: s }, lineage: { op: "studied", parents: [] },
  });
}
