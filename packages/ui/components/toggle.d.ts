// SPDX-License-Identifier: CC0-1.0
/** One setting, on or off: ink when on, its state a word in its name. See toggle.js. */
export interface ToggleOptions {
  label?: string;
  pressed?: boolean;
  /** The words for off and on. Default ["off", "on"]. */
  words?: [string, string];
  disabled?: boolean;
  hidden?: boolean;
  onChange?: ((pressed: boolean) => void) | null;
}
export interface ToggleHandle {
  readonly el: HTMLButtonElement;
  readonly pressed: boolean;
  update(next: Partial<ToggleOptions>): void;
  destroy(): void;
}
export function createToggle(host: Element, opts?: ToggleOptions): ToggleHandle;
