import { describe, it, expect } from 'vitest';
import { parsePolyUPI } from '@enkerli/upi';
import { grooveToPolyUpi, laneLabel } from './groove.js';

const groove = {
  envelope: 'enkerli-library-item', kind: 'pattern', format: 'mtilt-groove', title: 'Funk, kick held',
  payload: { v: 1, stepsPerBar: 16, bars: 1, meter: { numerator: 4, denominator: 4 }, lanes: [
    { name: 'kick', gm: 36, held: true, hits: [{ step: 0, vel: 0.9, off: 0 }, { step: 8, vel: 0.9, off: 0 }] },
    { name: 'snare', gm: 38, hits: [{ step: 4, vel: 0.8, off: 0.1 }, { step: 12, vel: 0.7, off: -0.1 }] },
    { name: 'closed hat', gm: 42, hits: [0, 2, 4, 6, 8, 10, 12, 14].map((step) => ({ step, vel: 0.5, off: 0 })) },
    { name: 'crash', gm: 49, hits: [] },
  ] },
};

describe('a groove from the library, as a Serpe poly pattern', () => {
  it('writes a labelled lane per piece that plays, which Serpe reads back', () => {
    const r = grooveToPolyUpi(groove);
    expect(r.title).toBe('Funk, kick held');
    expect(r.lanes).toEqual([{ label: 'kick', gm: 36, held: true }, { label: 'snare', gm: 38, held: false }, { label: 'closed-hat', gm: 42, held: false }]);
    const p = parsePolyUPI(r.upi, { n: 16 });
    expect(p.ok).toBe(true);
    expect(p.lanes.map((l) => [l.label, l.steps.join('')])).toEqual([
      ['kick', '1000000010000000'], ['snare', '0000100000001000'], ['closed-hat', '1010101010101010'],
    ]);
  });

  it('makes labels Serpe reads, and refuses what isn\'t a groove', () => {
    expect(laneLabel('Closed Hat')).toBe('closed-hat');
    expect(laneLabel('808')).toBe('lane-808');
    expect(grooveToPolyUpi({ ...groove, format: 'upi' })).toBeNull();
    expect(grooveToPolyUpi({ ...groove, payload: { ...groove.payload, lanes: [] } })).toBeNull();
  });
});
