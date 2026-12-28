// SPDX-License-Identifier: CC0-1.0
/** ‹ name ● ›: the thing that is open, and its neighbours. See title-pill.js. */
export interface TitlePillOptions {
  /** What the thing is, in the musicker's words: "sound", "clip", "chart", "take". */
  kind?: string;
  name?: string;
  /** Differs from what was saved: shows the dot. */
  changed?: boolean;
  /** Nothing before, or after, this one: that arrow is off. */
  atStart?: boolean;
  atEnd?: boolean;
  disabled?: boolean;
  hidden?: boolean;
  /** Heading level of the name. Default 2. */
  level?: number;
  onPrev?: (() => void) | null;
  onNext?: (() => void) | null;
  /** Makes the name a button: opens the list. */
  onOpen?: (() => void) | null;
}
export interface TitlePillHandle {
  readonly el: HTMLElement;
  update(next: Partial<TitlePillOptions>): void;
  destroy(): void;
}
export function createTitlePill(host: Element, opts?: TitlePillOptions): TitlePillHandle;
