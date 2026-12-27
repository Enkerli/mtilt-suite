// SPDX-License-Identifier: CC0-1.0
/** The one export of @enkerli/theory that packages/ui/components/range-slider.js needs, for pages served without a
 *  build step (packages/theory has no built dist here). Same rule as packages/theory/src/pitch.ts: C4 = 60. */
export function octaveOf(midi) { return Math.floor(midi / 12) - 1; }
