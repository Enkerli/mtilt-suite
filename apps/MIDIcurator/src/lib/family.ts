/** A family of variants: how many, and the densities they are spread over. */
export const DENSITY_MIN = 0.25;
export const DENSITY_MAX = 2;
export interface FamilyShape { lo: number; hi: number; count: number }
export const DEFAULT_FAMILY: FamilyShape = { lo: 0.5, hi: 1.5, count: 5 };

/** Evenly spread densities, both ends included, to the nearest hundredth, none twice: ×0.5 ×0.75 ×1 ×1.25 ×1.5. */
export function familyDensities({ lo, hi, count }: FamilyShape): number[] {
  const n = Math.max(1, Math.round(count));
  const at = (i: number) => (n === 1 ? (lo + hi) / 2 : lo + ((hi - lo) * i) / (n - 1));
  return [...new Set(Array.from({ length: n }, (_, i) => Math.round(at(i) * 100) / 100))];
}
export const times = (v: number) => `×${Number(v.toFixed(2))}`;
