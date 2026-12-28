import { describe, expect, it } from 'vitest';
import { countNotes, noteName, pcsOf, readNote, setName, togglePc } from './scales.js';
import { SIZES, chordsIn, fifth, fifthOf, intervalsOf, maskOf } from './sets-by-size.js';

describe('a set as steps above its root', () => {
  it('gives the notes of D dorian and of C major as the same notes', () => {
    expect(pcsOf(0x6AD, 2)).toEqual(pcsOf(0xAB5, 0));
  });
  it('adds and removes a note given by its pitch class', () => {
    const withoutF = togglePc(0xAB5, 7, 0);        // G ionian without C, its fourth
    expect(pcsOf(withoutF, 7)).toEqual([2, 4, 6, 7, 9, 11]);
    expect(togglePc(withoutF, 7, 0)).toBe(0xAB5);
  });
  it('says which family a short name belongs to', () => {
    expect([0x295, 0x91, 0xAB5, 0x3].map(setName)).toEqual(['Major pentatonic', 'Major chord', 'Ionian', 'own set']);
  });
  it('reads notes back as it writes them', () => {
    for (const midi of [0, 21, 60, 61, 127]) expect([readNote(noteName(midi, false)), readNote(noteName(midi, true))]).toEqual([midi, midi]);
    expect([readNote('eb3'), readNote('64'), readNote('H2'), readNote('')]).toEqual([51, 64, null, null]);
  });
});

describe('sets by size', () => {
  it('has as many notes in each as the ring says', () => {
    for (const n of SIZES) expect(countNotes(maskOf(intervalsOf(n)))).toBe(n);
  });
  it('finds every root on the circle of fifths', () => {
    for (let pc = 0; pc < 12; pc++) expect(fifth(fifthOf(pc))).toBe(pc);
  });
  it('names the chords of a major scale, and leaves four-note ones out of small sets', () => {
    const [triads, sus, sevenths] = chordsIn(7, 0);
    expect(triads.chords.map((c) => c.numeral)).toEqual(['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']);
    expect(sevenths.chords.map((c) => c.numeral)).toEqual(['I∆', 'ii⁻7', 'iii⁻7', 'IV∆', 'V7', 'vi⁻7', 'viiø7']);
    expect(sus.chords[0]).toEqual({ root: 0, pcs: [0, 5, 7], numeral: 'Isus' });
    expect(chordsIn(5, 0).map((r) => r.id)).toEqual(['triads', 'sus']);
  });
});
