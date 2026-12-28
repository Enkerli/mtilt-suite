// SPDX-License-Identifier: CC0-1.0
/** The one export of @enkerli/theory that range-slider.js needs, so the shared controls show on this page straight
 *  from a checkout, before anything is built. Same rule as packages/theory/src/pitch.ts: C4 = 60. */
export const octaveOf = (midi) => Math.floor(midi / 12) - 1;
