// SPDX-License-Identifier: CC0-1.0
/**
 * Pitches and sets in a musicker's words, shared by the pads (pitch-grid.js) and the ribbons (ribbons.js). Not a
 * control. A pitch is a number of semitones on the MIDI scale (C4 = 60) and may be fractional: 61.5 is a quarter tone
 * above C♯4. A set is { pcs, tonic, name }: absolute pitch classes, the tonic's pitch class, "Major pentatonic".
 */

export const NOTE_NAMES = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];

export const pcOf = (pitch) => ((Math.round(pitch) % 12) + 12) % 12;
const octave = (pitch) => Math.floor(Math.round(pitch) / 12) - 1;

/** "A4", or "A4 +14¢": named after the nearest semitone, with cents only when they matter. */
export function pitchWords(pitch) {
  const cents = Math.round((pitch - Math.round(pitch)) * 100), name = `${NOTE_NAMES[pcOf(pitch)]}${octave(pitch)}`;
  return Math.abs(cents) < 3 ? name : `${name} ${cents > 0 ? "+" : "−"}${Math.abs(cents)}¢`;
}

/** "F sharp", or "flat 7" for a degree: for a screen reader, since many skip ♯ and ♭ in silence. */
export const spokenNote = (name) => name.replaceAll("♯", " sharp ").replaceAll("♭", " flat ").replace(/ +/g, " ").trim();
/** "F sharp 4" */
export const spokenPitch = (pitch) => `${spokenNote(NOTE_NAMES[pcOf(pitch)])} ${octave(pitch)}`;

/** "D major pentatonic"; a set with no name is told by its notes. */
export function setWords(set) {
  if (set.name) return `${NOTE_NAMES[set.tonic]} ${set.name.toLowerCase()}`;
  return [...set.pcs].map((pc) => NOTE_NAMES[pc]).join(", ");
}

/** Every note of the set from low to high, as whole MIDI numbers. */
export function membersBetween(set, low, high) {
  const pcs = new Set(set.pcs), out = [];
  for (let m = Math.ceil(low); m <= Math.floor(high); m++) if (pcs.has(pcOf(m))) out.push(m);
  return out;
}
