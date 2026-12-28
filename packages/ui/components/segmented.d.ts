// SPDX-License-Identifier: CC0-1.0
/** Two to five choices of one setting, as real radio buttons on one strip. See segmented.js. */
export interface SegmentedOption<T> { value: T; label?: string; title?: string; disabled?: boolean }
export interface SegmentedOptions<T = string> {
  /** What is being chosen; always read by screen readers. */
  label?: string;
  /** Show the label beside the strip too. */
  showLabel?: boolean;
  /** Keep the choices on one row where they don't fit: the strip slides sideways, with the chosen one in view. */
  oneRow?: boolean;
  options?: ReadonlyArray<SegmentedOption<T> | (T & (string | number))>;
  value?: T | null;
  disabled?: boolean;
  hidden?: boolean;
  onChange?: ((value: T) => void) | null;
}
export interface SegmentedHandle<T = string> {
  readonly el: HTMLElement;
  readonly value: T | null;
  update(next: Partial<SegmentedOptions<T>>): void;
  destroy(): void;
}
export function createSegmented<T = string>(host: Element, opts?: SegmentedOptions<T>): SegmentedHandle<T>;
