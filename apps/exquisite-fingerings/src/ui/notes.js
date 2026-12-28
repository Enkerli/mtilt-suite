/** Notes in words, and back. C4 is 60. */
export const NOTE_NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];

/** @param {number} midi @param {Map<number, string>|null} [names] a key's own spelling, by pitch class */
export function noteName(midi, names = null) {
  const pc = ((midi % 12) + 12) % 12;
  return `${names?.get(pc) ?? NOTE_NAMES[pc]}${Math.floor(midi / 12) - 1}`;
}

/** "C3", "eb4" or "48", as a MIDI note; null when it can't be read. */
export function readNote(text) {
  const t = String(text).trim().replace('♯', '#').replace('♭', 'b').replace('−', '-');
  if (/^\d+$/.test(t)) return Number(t);
  const m = t.match(/^([a-g])(#|b)?(-?\d)$/i);
  if (!m) return null;
  const letter = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }[m[1].toLowerCase()];
  return (Number(m[3]) + 1) * 12 + letter + (m[2] === '#' ? 1 : m[2] ? -1 : 0);
}
