// SPDX-License-Identifier: CC0-1.0
/**
 * Pitch-class sets as the from-scratch layouts use them: the set a musicker plays in, named in plain words with
 * the proper term beside it, and the helpers the playing surface, Trace's reference lines and Practice's guides
 * share. Pitch classes follow the suite convention (CONVENTIONS.md): pc i is bit i of a 12-bit mask.
 *
 * Pitch is a number of semitones on the MIDI scale and may be fractional: 61.5 is a quarter tone above C♯4.
 * Nothing here rounds a pitch unless asked to (nearestInSet, snap).
 */

export const PC_NAMES = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];

/** Sets a musicker can pick by name; `pcs` are relative to the tonic. */
export const NAMED_SETS = [
  { id: "maj-pent", name: "Major pentatonic", short: "maj. pent.", term: "5 notes, no half steps", pcs: [0, 2, 4, 7, 9] },
  { id: "min-pent", name: "Minor pentatonic", short: "min. pent.", term: "5 notes", pcs: [0, 3, 5, 7, 10] },
  { id: "blues", name: "Blues", short: "blues", term: "minor pentatonic with the flat fifth", pcs: [0, 3, 5, 6, 7, 10] },
  { id: "dorian", name: "Dorian", short: "dorian", term: "minor with a raised sixth", pcs: [0, 2, 3, 5, 7, 9, 10] },
  { id: "major", name: "Major", short: "major", term: "Ionian", pcs: [0, 2, 4, 5, 7, 9, 11] },
  { id: "harm-min", name: "Harmonic minor", short: "harm. min.", term: "minor with a raised seventh", pcs: [0, 2, 3, 5, 7, 8, 11] },
  { id: "whole", name: "Whole tone", short: "whole tone", term: "6 equal steps", pcs: [0, 2, 4, 6, 8, 10] },
  { id: "all", name: "All twelve", short: "all 12", term: "chromatic", pcs: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] },
];

/** A set in use: a tonic pitch class and the absolute pitch classes it holds, with its number (`mask`: the suite's
 *  PCS number, C = 1 … B = 2048, as Swoop and PickPCS show it). */
export function makeSet(tonic = 2, rel = NAMED_SETS[0].pcs, id = null) {
  const pcs = [...new Set(rel.map((p) => (((p + tonic) % 12) + 12) % 12))].sort((a, b) => a - b);
  const named = id ? NAMED_SETS.find((s) => s.id === id) : NAMED_SETS.find((s) => sameRel(s.pcs, rel));
  const mask = pcs.reduce((m, p) => m | (1 << p), 0);
  return { tonic, pcs, rel: [...rel], id: named?.id ?? null, name: named?.name ?? "Your own set", short: named?.short ?? "own set", term: named?.term ?? "", mask };
}
const sameRel = (a, b) => a.length === b.length && a.every((x, i) => x === [...b].sort((p, q) => p - q)[i]);

/** "D major pentatonic", with the pitch classes for the proper term: "{D, E, F♯, A, B}". */
export const setWords = (s) => `${PC_NAMES[s.tonic]} ${s.name.toLowerCase()}`;
export const setMembers = (s) => `{${s.pcs.map((p) => PC_NAMES[p]).join(", ")}}`;

export const pcOf = (pitch) => ((Math.round(pitch) % 12) + 12) % 12;
export const inSet = (s, pitch) => s.pcs.includes(pcOf(pitch));

/** Every member of the set between two pitches, as whole MIDI numbers. */
export function membersBetween(s, lo, hi) {
  const out = [];
  for (let m = Math.ceil(lo); m <= Math.floor(hi); m++) if (s.pcs.includes(((m % 12) + 12) % 12)) out.push(m);
  return out;
}

/** The nearest member of the set to a (fractional) pitch. */
export function nearestInSet(s, pitch) {
  let best = Math.round(pitch), d = Infinity;
  for (let m = Math.floor(pitch) - 7; m <= Math.ceil(pitch) + 7; m++) {
    if (!s.pcs.includes(((m % 12) + 12) % 12)) continue;
    const dd = Math.abs(m - pitch);
    if (dd < d) { d = dd; best = m; }
  }
  return best;
}

/** The set member `steps` away from a member (1: the next one up). */
export function stepInSet(s, member, steps) {
  let m = member, n = Math.abs(steps), dir = Math.sign(steps);
  while (n > 0) { m += dir; if (s.pcs.includes(((m % 12) + 12) % 12)) n--; }
  return m;
}

/** "A4", "A4 +14¢": a pitch named after its nearest semitone, with the cents only when they matter. */
export function pitchWords(pitch, { cents = true } = {}) {
  const r = Math.round(pitch), c = Math.round((pitch - r) * 100);
  const name = `${PC_NAMES[((r % 12) + 12) % 12]}${Math.floor(r / 12) - 1}`;
  if (!cents || Math.abs(c) < 3) return name;
  return `${name} ${c > 0 ? "+" : "−"}${Math.abs(c)}¢`;
}

export const hz = (pitch) => 440 * 2 ** ((pitch - 69) / 12);
export const pitchOfHz = (f) => 69 + 12 * Math.log2(f / 440);
