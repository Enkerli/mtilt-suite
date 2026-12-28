import { describe, it, expect } from 'vitest';
import { familyDensities, times, DEFAULT_FAMILY } from '../family';

describe('a family of densities', () => {
  it('starts as the five it always made', () => expect(familyDensities(DEFAULT_FAMILY)).toEqual([0.5, 0.75, 1, 1.25, 1.5]));
  it('spreads evenly and keeps both ends', () => expect(familyDensities({ lo: 0.25, hi: 2, count: 3 })).toEqual([0.25, 1.13, 2]));
  it('makes no density twice when the ends meet', () => expect(familyDensities({ lo: 1, hi: 1, count: 5 })).toEqual([1]));
  it('reads as musickers write it', () => expect([1, 0.75, 1.125].map(times)).toEqual(['×1', '×0.75', '×1.13']));
});
