/** Notes as the suite writes them (C4 = 60), and read back from what is typed. */
import { midiName } from '@enkerli/ui/range-slider';

/** The kit pieces most drum machines put on these notes, said beside the name. */
const PIECES = { 36: 'kick', 38: 'snare', 42: 'hat' };
export const noteWords = (n) => `${midiName(n)}${PIECES[n] ? `, ${PIECES[n]}` : ''}`;

/** "C2", "f#3", "Eb4" or "38" as a MIDI note, 0 to 127; null when it can't be read. */
export function readNote(text) {
  const t = String(text).split(',')[0].trim().replace('♯', '#').replace('♭', 'b').replace('−', '-');
  const m = t.match(/^([a-g])(#|b)?(-?\d+)$/i);
  const n = /^\d+$/.test(t) ? Number(t)
    : m ? (Number(m[3]) + 1) * 12 + { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }[m[1].toLowerCase()] + (m[2] === '#' ? 1 : m[2] ? -1 : 0)
    : NaN;
  return n >= 0 && n <= 127 ? n : null;
}
