// SPDX-License-Identifier: CC0-1.0
/**
 * What the page looks like: the suite's frame around it, and the suite's sliders, strips and on/off pills over its own
 * form fields, which keep their ids, values and listeners (packages/ui/components/form-fields.js). main.ts calls it
 * before it reads the page; opened straight from a checkout, index.html calls it alone, so the page can be looked at
 * without building anything (its lists are then empty: main.ts fills them).
 */
import { mountPluginFrame } from "../../../packages/ui/components/plugin-frame.js";
import { suiteFields } from "../../../packages/ui/components/form-fields.js";
import { createSegmented } from "../../../packages/ui/components/segmented.js";
import { createChordPads } from "../../../packages/ui/components/chord-pads.js";

const pct = (v) => `${Math.round(v * 100)}%`;
/** A slider that leans either way from the middle. */
const lean = (left, right) => (v) => (Math.abs(v) < 0.005 ? "in the middle" : `${pct(Math.abs(v))} ${v < 0 ? left : right}`);
const amount = (label, ends = null, more = {}) => ({ label, ends, format: pct, parse: readShare, step: 0.05, curve: "lin", ...more });
/** "40%", "40" or "0.4", all four tenths. */
function readShare(text) {
  const n = parseFloat(String(text).replace(",", ".").replace("−", "-"));
  return Number.isFinite(n) ? (/%/.test(text) || Math.abs(n) > 1 ? n / 100 : n) : null;
}

/** Each field's words and shape, by id. Fields not named here keep the words of their own label. */
export const FIELDS = {
  bandStyle: "strip", bandLeader: "strip", bandTeachRole: "strip",
  bandFill: { strip: true, words: { 0: "never", 2: "2", 4: "4", 8: "8 bars" } }, fillEvery: { strip: true, words: { 0: "never", 2: "2", 4: "4", 8: "8 bars" } },
  bandFollow: amount("Follow", ["on their own", "with the leader"]), bandEnergy: amount("Energy", ["calm", "busy and loud"]),
  bandMine: amount("My style", ["the band's own", "yours every bar"]),
  drumBusy: "strip", busy: "strip", wide: "strip", keyChoice: "strip", pocketLean: "strip", pocketShape: "strip", pocketKind: "strip", pocketLevel: "strip",
  drumNudge: { label: "How many hits", ends: ["fewer", "more"], step: 0.1, curve: "lin", bipolar: true, format: lean("fewer", "more"), parse: readShare },
  feel: amount("Feel", ["on the grid", "as they played"]),
  pocketLay: { label: "Pocket", ends: ["pushing", "laid back"], step: 0.05, curve: "lin", bipolar: true, format: lean("pushing", "laid back"), parse: readShare },
  pocketDrift: amount("Drift"), pocketLoose: amount("Loose"), pocketSwing: amount("Swing", ["straight", "3 to 1"]), pocketAccent: amount("Accents"),
  folk: amount("What it leans to", ["scores", "folk tunes"]),
  grooveSteer: amount("Along the word", ["less", "all in"]), wordSteer: amount("Along the word", ["less", "all in"]),
  "shape-turnBack": amount("Leaps turn back"), "shape-arch": amount("Phrase arch"), "shape-beatTones": amount("Chord tones on beats"), "shape-motifs": amount("Motifs return"),
  bars: "strip", rounds: { strip: true, words: { 1: "1 time", 2: "2", 4: "4", 8: "8 times round" } }, gate: "strip",
  variation: amount("Variation"), wander: amount("Wander"), pocket: amount("Pocket", ["on the grid", "pushed and pulled"]), slide: amount("Slides"),
  change: amount("Change", ["repeat", "all new"]),
  tapBase: { label: "First pad, as a note number" },
  bandModelDrums: { label: "Drums from the groove model" },
};
const MODES = [["comping", "Comping"], ["bass", "Bass"], ["melody", "Melody"], ["drums", "Drums"]].map(([value, label]) => ({ value, label }));
/** Where a take comes from: in each mode, the ones that apply (main.ts says which). */
export const SOURCES = [
  { value: "learned", label: "What it learned", title: "What GloriArp learned in this mode, played over the chords" },
  { value: "replay", label: "The bars just heard", title: "The last bars heard, played again over the chords, GloriArp's way" },
  { value: "style", label: "A style", title: "A GloriArp style from the suite library or a file, played over the chords" },
  { value: "loop", label: "A mutating loop", title: "Chord tones on a Serpe rhythm, in a loop that repeats and drifts as much as Change says, like a Turing Machine; it needs nothing learned" },
  { value: "scores", label: "Lines from scores", title: "Lines from a small model trained on public-domain scores (composers who died by 1950, and traditional tunes), played over the chords" },
  { value: "beats", label: "Beats", title: "Grooves for a whole kit from a small model trained on the Groove MIDI Dataset (CC BY 4.0), in drums mode" },
  { value: "band", label: "The band", title: "Drums, bass and keys that plan each bar together and follow a leader, on channels 10, 2 and 3, over the chords; in any mode" },
];

/** Dresses the page. Returns the frame, and the three controls main.ts drives: mode, source and pads. */
export function dressPage({ shell } = {}) {
  const $ = (id) => document.getElementById(id);
  // A label's tooltip goes with its control, which takes the label's place.
  for (const l of document.querySelectorAll("label[title]")) { const f = l.querySelector("input, select"); if (f && !f.title) f.title = l.title; }
  suiteFields(document.body, FIELDS);
  for (const b of document.querySelectorAll("button:not([class])")) b.className = "es-btn es-small";
  const mode = createSegmented($("modes"), { label: "What it plays", options: MODES, value: "comping" });
  const source = createSegmented($("source"), { label: "Take from", showLabel: true, options: SOURCES, value: "learned" });
  const pads = createChordPads($("pads"), { label: "Chords to tap", chords: [] });
  const frame = mountPluginFrame({ app: "gloriarp", ...(shell === undefined ? {} : { shell }), idle: "Choose what to play over, then Play. With Listen on, it learns from what you play." });
  return { frame, mode, source, pads };
}
