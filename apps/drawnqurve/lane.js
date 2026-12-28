/** What a lane sends, in words, and clearing with a way back. */
/* global SCALES, sampleLaneQuantized, applyLane, pitchName */
import { toast } from '@enkerli/ui/toast';

export const inPlugin = () => typeof window.__JUCE__ !== 'undefined';

/** "CC 74", "Aftertouch", "Pitch bend", "Notes". */
export const sends = (l) => ({ CC: `CC ${l.targetDetail}`, PitchBend: 'Pitch bend', Note: 'Notes' })[l.target] ?? l.target;

/** A scale's name away from its family's heading, where "Minor" alone could be a scale, a pentatonic or a chord. */
export function scaleName(id) {
  const s = SCALES.find((x) => x.id === id);
  if (!s) return 'own set';
  if (s.family === 'Pentatonic' && /^(Major|Minor)$/.test(s.name)) return `${s.name} pentatonic`;
  return { Bebop: `${s.name} bebop`, Chordal: `${s.name} chord` }[s.family] ?? s.name;
}

export const noteName = (midi, flats) => pitchName(midi, flats) + (Math.floor(midi / 12) - 1);

/** A value as it goes out: 0 to 127, or 0 to 16383 for pitch bend (the raw 14 bits, as MIDI monitors show it). */
export const outWords = (target, v, flats) => (target === 'Note' ? noteName(Math.round(v), flats) : String(Math.round(v)));

/** "C4", "eb3" or a note number, typed; null for anything else. */
export function readNote(text) {
  const m = /^\s*([a-g])([#♯b♭]?)(-?\d+)\s*$/i.exec(text);
  if (!m) { const n = Number(text); return text.trim() && Number.isInteger(n) ? n : null; }
  return 'c d ef g a b'.indexOf(m[1].toLowerCase()) + (/[#♯]/.test(m[2]) ? 1 : m[2] ? -1 : 0) + (Number(m[3]) + 1) * 12;
}

export const canSend = (l) => !!(l.curve && l.enabled);

/** What the lane sends at this point of the loop, quantized as the engine does it. */
export function readOut(l, phase, flats) {
  const { value, semitone } = applyLane(l, sampleLaneQuantized(l, phase));
  if (l.target === 'Note' && semitone != null) return noteName(semitone, flats);
  return String(Math.round(value * (l.target === 'PitchBend' ? 16383 : 127)));
}

const curvesOf = (l) => (l.curves?.length ? l.curves : [l.curve]);

/** Clears the lanes at once; the toast puts every curve back where it was. */
export function clearLanes(eng, lanes, words) {
  const kept = lanes.map((l) => [l.id, curvesOf(l)]);
  for (const l of lanes) eng.clearLane(l.id);
  toast(`Cleared ${words}`, { undo: () => { for (const [id, curves] of kept) curves.forEach((c, q) => { if (c) eng.setCurve(id, c, q); }); } });
}
