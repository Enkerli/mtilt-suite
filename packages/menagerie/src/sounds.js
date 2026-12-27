// SPDX-License-Identifier: CC0-1.0
/**
 * Menagerie's sounds, the way a musicker chooses them: by what kind of sound it is and how it plays, not by engine.
 *
 * - SOUND_KINDS: the words the Sounds browser filters by (bass, lead, pad…).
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
};

/** An engine's main controls as its settings (id, label, two ends, range), skipping any the engine lacks. */
export function mainControls(engineId) {
  const e = getEngine(engineId);
  return (MAIN_CONTROLS[e.id] ?? []).map((id) => e.params.find((q) => q.id === id)).filter((q) => q && !q.choices);
}

export const soundId = (engine, preset) => `builtin:${engine}/${preset}`;

/** A sound plays with breath when breath shapes its loudness strongly (play.js's breathLevel). */
export const playsWithBreath = (play) => (play?.breathLevel ?? 0) >= 0.75;

/**
 * Every built-in preset that sounds from settings alone, as the Sounds browser lists it:
 * { id, name ("Engine: Preset"), engine, engineName, preset, kind, play, breath, made: "built in", route: "open" }.
 */
export function builtinSounds() {
  const out = [];
  for (const e of ENGINES) {
    if (e.needsSamples || e.needsStudy) continue;
    for (const preset of Object.keys(e.presets)) {
      const name = `${e.name}: ${preset}`;
      const play = playFor({ engine: e.id, name });
      out.push({ id: soundId(e.id, preset), name, engine: e.id, engineName: e.name, preset, kind: KIND_BY_PRESET[`${e.id}/${preset}`] ?? "Texture", play, breath: playsWithBreath(play), made: "built in", route: "open" });
    }
  }
  return out;
}

/** The sound the first visit opens on: a warm electric piano that answers touch and needs no breath controller. */
export const FIRST_SOUND = { engine: "clair", preset: "Clearwater" };

// ── Families: how the Sounds browser groups them ──────────────────────────────

/**
 * The families the Sounds browser shows, in order: the musicker's own kept sounds first, then Clair's sounds and
 * Fieldwork studies as families of their own (Clair is the suite's electric piano; a study is a sound learned from
 * a recording), then the kinds (keys, bass, lead…).
 */
export const FAMILIES = ["Yours", "Clair", "Fieldwork studies", ...SOUND_KINDS];

/** A sound's family: { engine, kind, kept } as the page lists sounds. A kept study stays with the studies. */
export function familyOf(s) {
  if (s.engine === "study") return "Fieldwork studies";
  if (s.kept) return "Yours";
  if (s.engine === "clair") return "Clair";
  return SOUND_KINDS.includes(s.kind) ? s.kind : "Texture";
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
