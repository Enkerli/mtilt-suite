// SPDX-License-Identifier: CC0-1.0
/** One pad a chord, with the number key that plays it. See chord-pads.js. */
export interface ChordPadsOptions {
  /** The group's name. Default "Chords". */
  label?: string;
  /** Chord symbols, or anything that carries one (@enkerli/theory's RealizedChord fits). detail: small words under the symbol. */
  chords?: ReadonlyArray<string | { symbol: string; detail?: string }>;
  /** The chosen pad, from 0. null: none. */
  value?: number | null;
  /** 1 to 9 choose from anywhere on the page. Default true; turn it off for a second set of pads. */
  numberKeys?: boolean;
  disabled?: boolean;
  hidden?: boolean;
  /** A pad went down. Comes again for the pad already chosen. */
  onChoose?: ((index: number) => void) | null;
  /** The chosen pad came up. */
  onRelease?: ((index: number) => void) | null;
}
export interface ChordPadsHandle {
  readonly el: HTMLElement;
  readonly value: number | null;
  update(next: Partial<ChordPadsOptions>): void;
  destroy(): void;
}
export function createChordPads(host: Element, opts?: ChordPadsOptions): ChordPadsHandle;
