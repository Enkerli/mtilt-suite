// SPDX-License-Identifier: CC0-1.0
/** A hexagonal or square grid of pitches, to read or to play. See pitch-grid.js. */

/** Absolute pitch classes, the tonic's pitch class, and the set's name ("Major pentatonic"). */
export interface PitchSet { pcs: Iterable<number>; tonic: number; name?: string }
/** What a playing surface sends. The pitch is in semitones (C4 = 60) and may be fractional. */
export interface PlayedNote { type: "on" | "move" | "off"; id: string; pitch: number; timbre: number; press: number }
export interface PitchCell { row: number; col: number; x: number; y: number; midi: number; pc: number }
export type PadLayoutId = "chromatic-square" | "exquis" | "scale-square" | "scale-hex";
export interface PadLayout { name: string; hint: string; layout: "square" | "exquis"; rowStep?: number; colStep?: number; diagonals?: [number, number]; inSet?: boolean }

export interface GridGeometry {
  /** "exquis": Exquis's own, isomorphic across every row. "hex" holds between one row pair only. */
  layout?: "hex" | "square" | "exquis";
  rowStep?: number;
  colStep?: number;
  /** "exquis" only: steps up-left and up-right. Default [3, 4]. */
  diagonals?: [number, number];
}
export interface PitchGridOptions extends GridGeometry {
  rows?: number;
  cols?: number;
  /** The bottom-left pitch. */
  baseMidi?: number;
  /** Steps count degrees of this scale instead of semitones. */
  scale?: Iterable<number> | null;
  /** A quarter turn to the right, as a controller on its side: the bottom row stands at the left edge. Not with pads or fit. */
  turned?: boolean;
  /** Room around the grid, in cells. */
  margin?: number;
  cellSize?: number;
  /** One of PAD_LAYOUTS, fitted to the host's width; the next that fits stands in where it can't. */
  pads?: PadLayoutId | null;
  /** Fit the geometry given here to the host's width. */
  fit?: boolean;
  /** The set to mark: its notes full size and named, the tonic filled, the others smaller, dashed and unnamed. */
  set?: PitchSet | null;
  highlight?: Iterable<number>;
  highlight2?: Iterable<number>;
  roles?: Map<number, "chord" | "scale" | "tension" | "avoid"> | null;
  now?: Iterable<number>;
  colorByPc?: boolean;
  labels?: "note" | "pc" | "midi" | "none";
  names?: Map<number, string> | null;
  /** The group's name for a screen reader. */
  label?: string | null;
  onTap?: ((cell: PitchCell) => void) | null;
  /** A pad sounds for as long as it is held. */
  onNote?: ((e: PlayedNote) => void) | null;
  onLayout?: ((l: PadsShown & { words: string }) => void) | null;
}
export interface PadsShown { wanted: PadLayoutId | null; shown: PadLayoutId | null; cols: number; px: number }
export interface PitchGridHandle {
  readonly el: SVGSVGElement;
  readonly layout: PadsShown | null;
  update(next: Partial<PitchGridOptions>): void;
  destroy(): void;
}
export function createPitchGrid(el: Element, opts?: PitchGridOptions): PitchGridHandle;
export const PAD_LAYOUTS: Record<PadLayoutId, PadLayout>;
export function layoutCells(geometry: PitchGridOptions): PitchCell[];
/** The fewest pads a row needs so that no note between rows is skipped. */
export function minColumns(geometry: GridGeometry): number;
export function fitColumns(geometry: GridGeometry, width: number, margin?: number): { cols: number; unit: number; px: number };
export function fitPads(wanted: PadLayoutId, width: number, margin?: number): { id: PadLayoutId; cols: number; unit: number; px: number };
