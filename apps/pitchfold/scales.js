/** The scales PitchFold names, note names, and a set in words. Plain functions, no page needed. */

// Scale presets. A mask counts steps above the root (bit i = i semitones up), so the same mask moves with
// the root; the ring shows absolute notes and goes through the root both ways (set-editor.jsx).
//
// This is the SAME taxonomy as Source/ScaleData.h (8 families, 47 scales) so
// the JS UI shows everything the C++ engine recognises.  Hex masks match
// dcScale::kFamilies entries exactly — keep them in sync if either side
// adds a scale.
export const SCALES = [
  // Diatonic — 7 modes of the major scale
  { id: 'ionian',        name: 'Ionian',          mask: 0xAB5, family: 'Diatonic' }, // 0 2 4 5 7 9 11  (Major)
  { id: 'dorian',        name: 'Dorian',          mask: 0x6AD, family: 'Diatonic' }, // 0 2 3 5 7 9 10
  { id: 'phrygian',      name: 'Phrygian',        mask: 0x5AB, family: 'Diatonic' }, // 0 1 3 5 7 8 10
  { id: 'lydian',        name: 'Lydian',          mask: 0xAD5, family: 'Diatonic' }, // 0 2 4 6 7 9 11
  { id: 'mixolydian',    name: 'Mixolydian',      mask: 0x6B5, family: 'Diatonic' }, // 0 2 4 5 7 9 10
  { id: 'aeolian',       name: 'Aeolian',         mask: 0x5AD, family: 'Diatonic' }, // 0 2 3 5 7 8 10  (Nat. Minor)
  { id: 'locrian',       name: 'Locrian',         mask: 0x56B, family: 'Diatonic' }, // 0 1 3 5 6 8 10

  // Pentatonic — 5 rotations of the major pentatonic
  { id: 'pentMaj',       name: 'Major',           mask: 0x295, family: 'Pentatonic' }, // 0 2 4 7 9
  { id: 'suspended',     name: 'Suspended',       mask: 0x4A5, family: 'Pentatonic' }, // 0 2 5 7 10  (Egyptian)
  { id: 'manGong',       name: 'Man Gong',        mask: 0x529, family: 'Pentatonic' }, // 0 3 5 8 10
  { id: 'ritusen',       name: 'Ritusen',         mask: 0x2A5, family: 'Pentatonic' }, // 0 2 5 7 9
  { id: 'pentMin',       name: 'Minor',           mask: 0x4A9, family: 'Pentatonic' }, // 0 3 5 7 10

  // Jazz Minor — 7 modes of melodic minor (ascending)
  { id: 'jazzMinor',     name: 'Jazz Minor',      mask: 0xAAD, family: 'Jazz Minor' }, // 0 2 3 5 7 9 11
  { id: 'dorianFlat2',   name: 'Dorian ♭2',       mask: 0x6AB, family: 'Jazz Minor' }, // 0 1 3 5 7 9 10
  { id: 'lydianAug',     name: 'Lydian Aug.',     mask: 0xB55, family: 'Jazz Minor' }, // 0 2 4 6 8 9 11
  { id: 'lydianDom',     name: 'Lydian Dom.',     mask: 0x6D5, family: 'Jazz Minor' }, // 0 2 4 6 7 9 10
  { id: 'mixoFlat6',     name: 'Mixo. ♭6',        mask: 0x5B5, family: 'Jazz Minor' }, // 0 2 4 5 7 8 10
  { id: 'halfDim',       name: 'Half-Dim.',       mask: 0x56D, family: 'Jazz Minor' }, // 0 2 3 5 6 8 10
  { id: 'altered',       name: 'Altered',         mask: 0x55B, family: 'Jazz Minor' }, // 0 1 3 4 6 8 10

  // Harm. Minor — 7 modes of harmonic minor
  { id: 'harmMinor',     name: 'Harmonic Minor',  mask: 0x9AD, family: 'Harm. Minor' }, // 0 2 3 5 7 8 11
  { id: 'locrianNat6',   name: 'Locrian ♮6',      mask: 0x66B, family: 'Harm. Minor' }, // 0 1 3 5 6 9 10
  { id: 'ionianSharp5',  name: 'Ionian ♯5',       mask: 0xB35, family: 'Harm. Minor' }, // 0 2 4 5 8 9 11
  { id: 'ukrainianDor',  name: 'Ukrainian Dor.',  mask: 0x6CD, family: 'Harm. Minor' }, // 0 2 3 6 7 9 10
  { id: 'phrygianDom',   name: 'Phrygian Dom.',   mask: 0x5B3, family: 'Harm. Minor' }, // 0 1 4 5 7 8 10
  { id: 'lydianSharp2',  name: 'Lydian ♯2',       mask: 0xAD9, family: 'Harm. Minor' }, // 0 3 4 6 7 9 11
  { id: 'ultraLocrian',  name: 'Ultra Locrian',   mask: 0x35B, family: 'Harm. Minor' }, // 0 1 3 4 6 8 9

  // Symmetric — equal-step / interval-pattern scales
  { id: 'chromatic',     name: 'Chromatic',       mask: 0xFFF, family: 'Symmetric' }, // all 12
  { id: 'wholeTone',     name: 'Whole Tone',      mask: 0x555, family: 'Symmetric' }, // 0 2 4 6 8 10
  { id: 'dimWH',         name: 'Dim. WH',         mask: 0xB6D, family: 'Symmetric' }, // 0 2 3 5 6 8 9 11
  { id: 'dimHW',         name: 'Dim. HW',         mask: 0x6DB, family: 'Symmetric' }, // 0 1 3 4 6 7 9 10
  { id: 'augmented',     name: 'Augmented',       mask: 0x999, family: 'Symmetric' }, // 0 3 4 7 8 11

  // Bebop — 8-note diatonic + chromatic passing tone
  { id: 'bebopDom',      name: 'Dominant',        mask: 0xEB5, family: 'Bebop' }, // 0 2 4 5 7 9 10 11
  { id: 'bebopMaj',      name: 'Major',           mask: 0xBB5, family: 'Bebop' }, // 0 2 4 5 7 8 9 11
  { id: 'bebopMin',      name: 'Minor',           mask: 0xDAD, family: 'Bebop' }, // 0 2 3 5 7 8 10 11
  { id: 'bebopMelMin',   name: 'Mel. Minor',      mask: 0xEAD, family: 'Bebop' }, // 0 2 3 5 7 9 10 11

  // Blues
  { id: 'blues',         name: 'Blues',           mask: 0x4E9, family: 'Blues' }, // 0 3 5 6 7 10
  { id: 'majBlues',      name: 'Major Blues',     mask: 0x29D, family: 'Blues' }, // 0 2 3 4 7 9

  // Chordal — triads & 7th chords as degenerate scales for chord-tone
  // quantization / "glorified arp" workflows
  { id: 'chordMaj',      name: 'Major',           mask: 0x91, family: 'Chordal' }, // 0 4 7
  { id: 'chordMin',      name: 'Minor',           mask: 0x89, family: 'Chordal' }, // 0 3 7
  { id: 'chordDim',      name: 'Diminished',      mask: 0x49, family: 'Chordal' }, // 0 3 6
  { id: 'chordAug',      name: 'Augmented',       mask: 0x111, family: 'Chordal' }, // 0 4 8
  { id: 'chordSus2',     name: 'Sus 2',           mask: 0x85, family: 'Chordal' }, // 0 2 7
  { id: 'chordSus4',     name: 'Sus 4',           mask: 0xA1, family: 'Chordal' }, // 0 5 7
  { id: 'chordMaj7',     name: 'Maj 7',           mask: 0x891, family: 'Chordal' }, // 0 4 7 11
  { id: 'chordMin7',     name: 'Min 7',           mask: 0x489, family: 'Chordal' }, // 0 3 7 10
  { id: 'chordDom7',     name: 'Dom 7',           mask: 0x491, family: 'Chordal' }, // 0 4 7 10
  { id: 'chordHalfDim7', name: 'Half-Dim 7',      mask: 0x449, family: 'Chordal' }, // 0 3 6 10
  { id: 'chordDim7',     name: 'Dim 7',           mask: 0x249, family: 'Chordal' }, // 0 3 6 9
];

// Pitch-class names — split into all-sharp / all-flat tables so the
// chromatic notation toggle (♯/♭) in the top bar can swap between them.
// Source/ScaleLattice.h uses the same convention: false = sharps, true = flats.
const PITCH_SHARP = ['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const PITCH_FLAT  = ['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];

// Resolve a pitch class index (0..11) to a name using the active spelling.
export function pitchName(pc, useFlats) {
  return (useFlats ? PITCH_FLAT : PITCH_SHARP)[((pc % 12) + 12) % 12];
}

// Group SCALES into families for the family-picker dropdown.
export const SCALE_FAMILIES = [...new Set(SCALES.map(s => s.family))].map(family => ({
  name:  family,
  modes: SCALES.filter(s => s.family === family),
}));

const MASK = 0xFFF;
/** Whether a set holds the note `steps` semitones above its root. */
export const hasStep = (mask, steps) => ((mask >> (((steps % 12) + 12) % 12)) & 1) === 1;
/** The set's notes as pitch classes, C = 0. */
export const pcsOf = (mask, root) => Array.from({ length: 12 }, (_, pc) => pc).filter((pc) => hasStep(mask, pc - root));
/** The set with one note, given as a pitch class, added or removed. */
export const togglePc = (mask, root, pc) => (mask ^ (1 << ((((pc - root) % 12) + 12) % 12))) & MASK;
export const countNotes = (mask) => pcsOf(mask, 0).length;
export const scaleOf = (mask) => SCALES.find((s) => s.mask === (mask & MASK)) ?? null;

/** A set's name away from its family's heading, where "Minor" alone could be a scale, a pentatonic or a chord. */
export function setName(mask) {
  const s = scaleOf(mask);
  if (!s) return 'own set';
  if (s.family === 'Pentatonic' && /^(Major|Minor)$/.test(s.name)) return `${s.name} pentatonic`;
  return { Bebop: `${s.name} bebop`, Chordal: `${s.name} chord` }[s.family] ?? s.name;
}
export const notesWords = (n) => (n === 1 ? '1 note' : `${n} notes`);
export const noteName = (midi, flats) => pitchName(midi, flats) + (Math.floor(midi / 12) - 1);

/** "C4", "eb3" or a note number, typed; null for anything else. */
export function readNote(text) {
  const m = /^\s*([a-g])([#♯b♭]?)(-?\d+)\s*$/i.exec(text);
  if (!m) { const n = Number(text); return text.trim() && Number.isInteger(n) ? n : null; }
  return 'c d ef g a b'.indexOf(m[1].toLowerCase()) + (/[#♯]/.test(m[2]) ? 1 : m[2] ? -1 : 0) + (Number(m[3]) + 1) * 12;
}
