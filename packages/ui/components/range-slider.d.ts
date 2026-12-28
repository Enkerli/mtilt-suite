// SPDX-License-Identifier: CC0-1.0
/** Two ends and the band between them. See range-slider.js. */
export interface RangeSliderOptions {
  min?: number;
  max?: number;
  step?: number;
  /** [low, high]; the ends can meet and never cross. */
  values?: [number, number];
  /** Where Backspace puts each end back. Default: the first values. */
  defaults?: [number, number];
  format?: (v: number) => string;
  /** Names the whole range: "Passage". */
  label?: string;
  /** Names the ends: ["Start", "End"]. */
  names?: [string, string] | null;
  /** A value field and − + for each end, and the readout under the track. Read once, when it is created. */
  steppers?: boolean;
  parse?: ((text: string) => number | null) | null;
  /** The distance between the ends, in words (semitoneSpan for notes). */
  span?: ((distance: number) => string) | null;
  /** The line under the track, in words; false for none. */
  readout?: false | null | ((lo: number, hi: number) => string);
  disabled?: boolean;
  hidden?: boolean;
  onChange?: ((lo: number, hi: number) => void) | null;
  onUnreadable?: ((text: string) => void) | null;
}
export interface RangeSliderHandle {
  readonly el: HTMLElement;
  readonly values: [number, number];
  update(next: Partial<RangeSliderOptions>): void;
  destroy(): void;
}
export function createRangeSlider(el: Element, opts?: RangeSliderOptions): RangeSliderHandle;
/** MIDI note number to name: 60 → "C4". */
export function midiName(m: number): string;
/** A distance in semitones, in words: 29 → "2 octaves and 5 semitones". */
export function semitoneSpan(n: number): string;
