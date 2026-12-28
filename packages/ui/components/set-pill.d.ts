// SPDX-License-Identifier: CC0-1.0
/** The set a piece plays or listens in: one button that opens the pitch-class ring. See set-pill.js. */
import type { PitchSet } from "./pitch-grid.js";
/** As the pads and ribbons take it. No name: nobody has named these notes. */
export interface NamedPitchSet extends PitchSet { pcs: number[] }
export interface SetPillOptions {
  /** What the set is for, read before its name. Default "Set". */
  label?: string;
  set?: PitchSet;
  /** The dialog's heading, and one line on what the set does here. */
  title?: string;
  hint?: string;
  disabled?: boolean;
  hidden?: boolean;
  onChange?: ((set: NamedPitchSet) => void) | null;
}
export interface SetPillHandle {
  readonly el: HTMLElement;
  readonly set: PitchSet;
  update(next: Partial<SetPillOptions>): void;
  /** Opens the ring, from a ribbon's head for example. */
  open(): void;
  destroy(): void;
}
export function createSetPill(host: Element, opts?: SetPillOptions): SetPillHandle;
export const NAMED_SETS: ReadonlyArray<{ id: string; name: string; steps: number[] }>;
export function namedSet(id: string, tonic?: number): NamedPitchSet;
export function nameSet(pcs: Iterable<number>, tonic: number): NamedPitchSet;
