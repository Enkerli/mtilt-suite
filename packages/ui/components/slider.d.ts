// SPDX-License-Identifier: CC0-1.0
/** The suite's one continuous control: a slider with steppers and a value you can type. See slider.js. */
export interface SliderOptions {
  label?: string;
  min?: number;
  max?: number;
  /** One press of − or +, or one arrow. Null: a hundredth of the track. */
  step?: number | null;
  value?: number;
  /** What Reset to default and Backspace go back to. Default: the first value. */
  default?: number;
  /** "exp" for frequencies and times (min above 0), "int" for whole numbers. */
  curve?: "lin" | "exp" | "int";
  /** The fill's colour: normally one of var(--es-ink-*). */
  hue?: string;
  /** Words for the two ends: ["darker", "brighter"]. */
  ends?: [string, string] | null;
  /** Value to text, for the field and for screen readers. */
  format?: ((v: number) => string) | null;
  /** Typed text to a value; null when it can't be read. Default: numbers, with k, % and a minus sign. */
  parse?: ((text: string) => number | null) | null;
  /** Fill from zero (or the middle of the track) instead of from the left end. */
  bipolar?: boolean;
  /** Tighter, without the end words. */
  compact?: boolean;
  disabled?: boolean;
  hidden?: boolean;
  onChange?: ((v: number) => void) | null;
  /** Called in place of setting the default, for a page whose engine keeps the defaults: it then sends the value back through update. */
  onReset?: ((v: number) => void) | null;
  /** Typed text that couldn't be read: nothing changed, and the page may say so in the frame's foot. */
  onUnreadable?: ((text: string) => void) | null;
}
export interface SliderHandle {
  readonly el: HTMLElement;
  readonly value: number;
  update(next: Partial<SliderOptions>): void;
  destroy(): void;
}
export function createSlider(host: Element, opts?: SliderOptions): SliderHandle;
/** A number as a musicker reads it: three figures, thousands as k. */
export function autoFormat(v: number): string;
