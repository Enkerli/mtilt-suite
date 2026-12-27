// SPDX-License-Identifier: CC0-1.0
/** The suite's playing surface for free pitch over a set. See ribbons.js. */
import type { PitchSet, PlayedNote } from "./pitch-grid.js";

export interface Ribbon {
  name: string;
  /** The notes that hold. Left out: all twelve. */
  set?: PitchSet;
  /** Lowest and highest pitch, as MIDI notes. */
  low: number;
  high: number;
  /** 0: nothing holds. 100: only the targets sound. Default 60. */
  stability?: number;
  /** Pitch classes to keep named, with the tonic, where there is no room to name every note. */
  guides?: number[];
  /** A short word beside the name. Default: the set's name. */
  tag?: string;
  /** Entries become --es-ribbon-* properties, with the class es-ribbon-look, for the piece's own page to style. */
  look?: Record<string, string>;
}
/** What a backdrop gets: the targets on show, low to high, and the first one's place in the whole ribbon. */
export interface RibbonLane {
  readonly k: number;
  readonly r: Ribbon;
  readonly vt: number[];
  readonly v0: number;
  readonly surface: HTMLElement;
}
export interface RibbonsOptions {
  ribbons?: Ribbon[];
  label?: string;
  /** Semitones at the edge. 0: sideways only brightens. Default 1. */
  bend?: number;
  /** Milliseconds a note takes to reach its new target, by the keys or with a new chord. Default 90. */
  glide?: number;
  /** A stability slider for each ribbon, under the board. Default true. */
  showStability?: boolean;
  /** The glide thread. Default true. */
  thread?: boolean;
  /** Draws behind the ticks after every layout, in place of the thread. */
  backdrop?: ((lane: RibbonLane, layer: SVGSVGElement) => void) | null;
  hidden?: boolean;
  onNote?: ((e: PlayedNote) => void) | null;
  onStability?: ((ribbon: number, stability: number) => void) | null;
  /** Makes each ribbon's head a button, to open its set for example. */
  onHead?: ((ribbon: number) => void) | null;
}
export interface RibbonsHandle {
  readonly el: HTMLElement;
  readonly state: RibbonsOptions;
  update(next: Partial<RibbonsOptions>): void;
  ghost(pitch: number, ms?: number): void;
  destroy(): void;
}
export function createRibbons(host: Element, opts?: RibbonsOptions): RibbonsHandle;
