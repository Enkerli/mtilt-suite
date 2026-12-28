// SPDX-License-Identifier: CC0-1.0
/** Pill tabs for the sections of one panel; a bottom bar on phones when asked. See tabs.js. */
export interface TabItem {
  id: string;
  label: string;
  /** Shown while its tab is selected, hidden otherwise. */
  panel?: HTMLElement;
  disabled?: boolean;
}
export interface TabsOptions {
  /** What the tabs are sections of. */
  label?: string;
  tabs?: TabItem[];
  selected?: string | null;
  /** Become a bar along the bottom of a phone's window. One per page. */
  bar?: boolean;
  hidden?: boolean;
  onChange?: ((id: string) => void) | null;
}
export interface TabsHandle {
  readonly el: HTMLElement;
  readonly selected: string | null;
  update(next: Partial<TabsOptions>): void;
  destroy(): void;
}
export function createTabs(host: Element, opts?: TabsOptions): TabsHandle;
