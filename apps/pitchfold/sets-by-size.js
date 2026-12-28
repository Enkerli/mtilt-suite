/** The sets the browser's rings show: one evenly spread set for each size, and the chords inside it. From PickPCS. */

export const SIZES = [8, 7, 6, 5, 4, 3];
const SPREAD = {
  8: [0, 2, 3, 5, 6, 8, 9, 11], 7: [0, 2, 4, 5, 7, 9, 11], 6: [0, 2, 4, 6, 8, 10],
  5: [0, 2, 4, 7, 9], 4: [0, 3, 6, 9], 3: [0, 4, 8],
};
export const intervalsOf = (size) => SPREAD[size] ?? [];
/** Steps above the root as one number, bit i = i semitones up. */
export const maskOf = (intervals) => intervals.reduce((m, iv) => m | (1 << (((iv % 12) + 12) % 12)), 0);
/** The i-th note on the circle of fifths, from C. */
export const fifth = (i) => (i * 7) % 12;
/** Where a pitch class stands on that circle. Seven is its own way back: 7 × 7 = 49 = 1 (mod 12). */
export const fifthOf = (pc) => (pc * 7) % 12;

const QUALITIES = [
  ['maj7', [0, 4, 7, 11]], ['dom7', [0, 4, 7, 10]], ['min7', [0, 3, 7, 10]], ['halfDim7', [0, 3, 6, 10]], ['dim7', [0, 3, 6, 9]], ['minMaj7', [0, 3, 7, 11]],
  ['maj', [0, 4, 7]], ['min', [0, 3, 7]], ['dim', [0, 3, 6]], ['aug', [0, 4, 8]], ['sus4', [0, 5, 7]],
];
/** What kind of chord these pitch classes make over `root`; null when it has no name here. */
export function qualityOf(pcs, root) {
  const steps = pcs.map((pc) => (pc - root + 12) % 12).sort((a, b) => a - b).join();
  return QUALITIES.find(([, q]) => q.join() === steps)?.[0] ?? null;
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
const MARKS = { dim: '°', dim7: '°7', halfDim7: 'ø7', maj7: '∆', dom7: '7', min7: '⁻7', minMaj7: '⁻∆', aug: '+', sus4: 'sus' };
export function numeral(degree, quality) {
  const r = ROMAN[degree] ?? String(degree + 1);
  return (['min', 'min7', 'minMaj7', 'dim', 'dim7', 'halfDim7'].includes(quality) ? r.toLowerCase() : r) + (MARKS[quality] ?? '');
}

/** The chords on every degree of a set, by kind. Four-note ones only where the set has more than five notes. */
export function chordsIn(size, root) {
  const pcs = intervalsOf(size).map((iv) => (iv + root) % 12);
  const stack = (offsets) => pcs.map((on, i) => {
    const notes = offsets.map((o) => pcs[(i + o) % pcs.length]);
    return { root: on, pcs: notes, numeral: numeral(i, qualityOf(notes, on)) };
  });
  return [
    { id: 'triads', tag: '3', words: 'Three notes on', chords: stack([0, 2, 4]) },
    { id: 'sus', tag: 's', words: 'Suspended on', chords: stack([0, 3, 4]) },
    ...(size > 5 ? [{ id: 'sevenths', tag: '7', words: 'Four notes on', chords: stack([0, 2, 4, 6]) }] : []),
  ];
}
