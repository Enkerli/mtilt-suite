// SPDX-License-Identifier: CC0-1.0
/** Trace: unquantized pitch curves from recordings. Runs in Node and in a browser. */
export { track, asMidi, runs, PRESETS, DEFAULTS, refinePeriod } from "./track.js";
export { vibrato, range } from "./describe.js";
export { toCsv, toJson, fromJson, toMidi, toMpe, toSvg, toMidiVoices, toCsvVoices } from "./export.js";
export { toNotes, toNotesVoices, noteStarts, notesPitchAt, NOTE_DEFAULTS } from "./notes.js";
export { traceTake } from "./take.js";
export { readSmf, mpeNotes } from "./smf.js";
export { trackPoly, POLY_DEFAULTS } from "./poly.js";
export { trackEnsemble, ENSEMBLE_DEFAULTS } from "./ensemble.js";
export { chordsOf, nameChord, nearestRatio, chordLine, chordsCsv, CHORD_TYPES } from "./chords.js";
export { salienceGrid } from "../../pitch/src/salience.js";
export { applyHints, resolveHints } from "../../pitch/src/hints.js";
export { trainProfile, learnFromCorrections, newProfile, namedNoteMidi, exampleScore, TRAIN_GRID } from "./learn.js";
export { readWav, writeWav, mixDown } from "./wav.js";
export { hzToMidi, midiToHz, cents } from "./dsp.js";
