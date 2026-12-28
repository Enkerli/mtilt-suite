// SPDX-License-Identifier: CC0-1.0
// Learn once, play locally (docs/LEARN_ONCE.md): fit a small model once, on any computer, and carry it as a few
// readable tables to Pd, a browser page or a MIDI file. Ported from the CC0 kit "MTILT · Learn once, play locally".
export { Q, NOTES, LEVELS, SLOTS, writeMidi, probe, drumTake, bars } from "./midi.js";
export { fitGroove, grooveFromMidi } from "./groove.js";
export { readWav, synthetic, measureProbe, fitVoice, rank } from "./voice.js";
export { breathPd, pocketPd } from "./pd.js";
