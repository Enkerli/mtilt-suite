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
  /** 0: nothing holds. 100: only the targets sound. Default 60. null: as 100, and no slider for it. */
  stability?: number | null;
  /** Places that aren't pitches, low to high, in place of the set's notes. `names` writes them, `feel` sounds them. */
  targets?: number[];
  /** Narrower, with a dashed edge: a ribbon that adds to the others. */
  aside?: boolean;
  /** Pitch classes to keep named, with the tonic, where there is no room to name every note. */
  guides?: number[];
  /** A short word beside the name. Default: the set's name. */
  tag?: string;
  /** Entries become --es-ribbon-* properties, with the class es-ribbon-look, for the piece's own page to style. */
  look?: Record<string, string>;
  /** Spells a target: the note, and what stands small beside it (its octave when left out). */
  names?: (pitch: number) => [note: string, small: string];
  /** The set in words, for the ribbon's and its head's names. */
  words?: string;
}
/** What a backdrop gets: the targets on show, low to high, and the first one's place in the whole ribbon. */
export interface RibbonLane {
  readonly k: number;
  readonly r: Ribbon;
  readonly vt: number[];
  readonly v0: number;
  readonly surface: HTMLElement;
}
/** Where a finger or a key is on a ribbon. */
export interface RibbonGesture {
  /** 0 on the lowest target on show, one more on each above it. */
  place: number;
  /** -1 to 1: sideways from where it touched. */
  side: number;
  /** The same in px, 0 from the keys. */
  dx: number;
  width: number;
  /** 0 at the ribbon's left edge, 1 at its right. */
  across: number;
  keys: boolean;
  pen: boolean;
  /** 0 to 1: a pen's, else 0.6. */
  pressure: number;
}
/** pitch is null only where a piece's `feel` answered null. */
export interface RibbonNote extends PlayedNote { ribbon: number }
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
  /** Turns a gesture into sound in place of the ribbons' own way. base: the pitch without the bend, or the place on a ribbon
   *  with `targets`; pitch null: no note there. */
  feel?: ((gesture: RibbonGesture, lane: RibbonLane) => { base: number; pitch: number | null; timbre: number; press: number }) | null;
  hidden?: boolean;
  onNote?: ((e: RibbonNote) => void) | null;
  onStability?: ((ribbon: number, stability: number) => void) | null;
  /** Makes each ribbon's head a button, to open its set for example. */
  onHead?: ((ribbon: number) => void) | null;
}
export interface RibbonsHandle {
  readonly el: HTMLElement;
  readonly state: RibbonsOptions;
  update(next: Partial<RibbonsOptions>): void;
  /** Lets every note go. */
  release(): void;
  /** Works out a ribbon's held notes again (all, with no number), when what `feel` reads has changed. */
  refresh(ribbon?: number): void;
  /** Fades the fingers whose notes (ids from onNote) the piece holds back. */
  quiet(ids: Iterable<string>): void;
  ghost(pitch: number, ms?: number): void;
  destroy(): void;
}
export function createRibbons(host: Element, opts?: RibbonsOptions): RibbonsHandle;
