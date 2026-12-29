// SPDX-License-Identifier: CC0-1.0
/**
 * How a preset is played, as against how it sounds: the part of a patch a musicker reaches for on stage.
 *
 * Two kinds of setting, kept apart because they change for different reasons:
 *
 *   play  the patch's own: how many voices, poly or mono or legato, glide, and how much pressure, the
 *         timbre slide (CC74), the mod wheel and breath move it. Travels with the preset, so a bass comes
 *         up mono with a short glide and a bell comes up with sixteen voices.
 *   rig   the controller's: MPE on or off, the pitch-bend ranges, where breath comes from. Stays when the
 *         preset changes, because it describes what is plugged in, not the sound.
 *
 * Every engine has defaults (PLAY_BY_ENGINE) and some presets their own (PLAY_BY_PRESET); a preset's JSON may
 * carry its own `play` on top. build-tables.mjs writes them into MenagerieTables.hpp for the C++ player.
 * The voice counts follow what each engine costs (docs/MENAGERIE.md, "Playing it live").
 */

export const MODES = ["poly", "mono", "legato"];
export const BREATH_FROM = ["cc2", "cc11", "pressure", "off"];

/** The patch's settings. */
export const PLAY_DEFAULTS = Object.freeze({
  voices: 10,          // 1–16 (mono and legato use one)
  mode: "poly",        // poly | mono (each note strikes) | legato (overlapping notes slur, one breath)
  glide: 0,            // seconds to reach a new pitch (mono and legato: only between overlapping notes unless glideAlways)
  glideAlways: false,  // glide on every note, from the last one played
  pressTone: 1,        // how far pressure (aftertouch, MPE pressure) opens the sound (the engine's own response)
  timbreTone: 1,       // how far the timbre slide (CC74, MPE Y) moves the engine's modulation
  modWheel: 1,         // how far the mod wheel (CC1) moves it
  breathLevel: 0.8,    // how much breath sets loudness (0: none; 1: no breath, no sound), once a breath controller has spoken
  breathTone: 0.7,     // how far breath opens the sound, as pressure does
});

/** The controller's settings. */
export const RIG_DEFAULTS = Object.freeze({
  mpe: true,           // MPE's lower zone: channel 1 for the whole instrument, 2–16 a note each (an MPE Configuration Message overrides)
  bend: 2,             // pitch-bend range in semitones: plain MIDI and MPE's channel 1
  memberBend: 48,      // pitch-bend range on MPE's note channels
  breath: "cc2",       // where breath comes from: CC2 (with CC34 for 14 bits, as Flue sends it), CC11, channel pressure, or off
});

/** Per engine: what its sound can afford and how it wants to be played. */
export const PLAY_BY_ENGINE = Object.freeze({
  subtractive: { voices: 12 },
  fm: { voices: 12 },
  additive: { voices: 6 },
  wavetable: { voices: 10 },
  wavesequence: { voices: 8 },
  vector: { voices: 8 },
  phasedist: { voices: 12 },
  wavefold: { voices: 10 },
  formant: { voices: 8 },
  karplus: { voices: 12, breathLevel: 0.3 },
  modal: { voices: 10, breathLevel: 0.3 },
  waveguide: { voices: 4, breathLevel: 1, breathTone: 1 },
  pcm: { voices: 12 },
  granular: { voices: 6 },
  clair: { voices: 10 },
  study: { voices: 8 },
  // blown: breath is the reed's own loudness and colour (kBreath), so the player leaves loudness alone; one horn slurs
  windcore: { voices: 4, mode: "legato", breathLevel: 0, breathTone: 1 },
});

/** Per preset, where it plays differently from its engine's defaults. Keyed "engine/Preset name". */
export const PLAY_BY_PRESET = Object.freeze({
  "subtractive/Round bass": { mode: "legato", glide: 0.04, breathLevel: 0.6 },
  "subtractive/Hollow lead": { mode: "legato", glide: 0.08, breathLevel: 1, breathTone: 0.9 },
  "subtractive/Soft brass": { breathLevel: 1, breathTone: 0.9 },
  "fm/FM bass": { mode: "legato", glide: 0.03, breathLevel: 0.6 },
  "fm/Bell": { voices: 16, breathLevel: 0.2 },
  "fm/Struck tine": { voices: 16, breathLevel: 0.2 },
  "additive/Choir ah": { breathLevel: 1 },
  "vector/Breathing reed": { mode: "legato", glide: 0.03, breathLevel: 1, breathTone: 0.9 },
  "phasedist/CZ-ish brass": { breathLevel: 1, breathTone: 0.9 },
  "phasedist/Resonant pluck": { voices: 14, breathLevel: 0.3 },
  "wavefold/Rubber lead": { mode: "legato", glide: 0.06, breathLevel: 1 },
  "wavefold/Bongo ping": { voices: 14, breathLevel: 0.2 },
  "formant/Choir oo": { breathLevel: 1 },
  "formant/Talking bass": { mode: "legato", glide: 0.04, breathLevel: 0.8 },
  "karplus/Muted bass": { mode: "mono", voices: 1 },
  "modal/Bowed glass": { voices: 6, breathLevel: 1, breathTone: 1 },
  "modal/Church bell": { voices: 8, breathLevel: 0.1 },
  "waveguide/Clarinet": { mode: "legato", glide: 0.02 },
  "waveguide/Flute": { mode: "legato", glide: 0.025 },
});

const clamp = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
const num = (x, d) => (typeof x === "number" && Number.isFinite(x) ? x : d);

/** Any object (a preset's `play`, the page's controls) as complete, in-range play settings. */
export function normalizePlay(p = {}, base = PLAY_DEFAULTS) {
  const o = { ...base };
  if (!p || typeof p !== "object") return o;
  o.voices = Math.round(clamp(num(p.voices, o.voices), 1, 16));
  o.mode = MODES.includes(p.mode) ? p.mode : o.mode;
  o.glide = clamp(num(p.glide, o.glide), 0, 2);
  o.glideAlways = typeof p.glideAlways === "boolean" ? p.glideAlways : o.glideAlways;
  for (const k of ["pressTone", "timbreTone", "modWheel", "breathLevel", "breathTone"]) o[k] = clamp(num(p[k], o[k]), 0, 1);
  return o;
}

/** The same for the controller's settings. */
export function normalizeRig(r = {}, base = RIG_DEFAULTS) {
  const o = { ...base };
  if (!r || typeof r !== "object") return o;
  o.mpe = typeof r.mpe === "boolean" ? r.mpe : o.mpe;
  o.bend = clamp(num(r.bend, o.bend), 0, 96);
  o.memberBend = clamp(num(r.memberBend, o.memberBend), 0, 96);
  o.breath = BREATH_FROM.includes(r.breath) ? r.breath : o.breath;
  return o;
}

/** How a preset plays: its engine's defaults, its own (by name), then what its JSON carries. */
export function playFor(preset) {
  const engine = preset?.engine ?? "";
  const name = String(preset?.name ?? "");
  // a built-in preset's name is "Engine: Preset" on the page; its table name is the part after the colon
  const short = name.includes(": ") ? name.slice(name.indexOf(": ") + 2) : name;
  let p = normalizePlay(PLAY_BY_ENGINE[engine] ?? {});
  const own = PLAY_BY_PRESET[`${engine}/${short}`] ?? PLAY_BY_PRESET[`${engine}/${name}`];
  if (own) p = normalizePlay(own, p);
  if (preset?.play) p = normalizePlay(preset.play, p);
  return p;
}

/** The table form: a built-in preset by engine id and its table name (build-tables.mjs). */
export function playForTable(engine, presetName) {
  let p = normalizePlay(PLAY_BY_ENGINE[engine] ?? {});
  const own = PLAY_BY_PRESET[`${engine}/${presetName}`];
  return own ? normalizePlay(own, p) : p;
}
