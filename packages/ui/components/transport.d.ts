// SPDX-License-Identifier: CC0-1.0
/** The suite's one playback control. See transport.js. */
export type Direction = "reverse" | "pingpong" | "forward";
export interface PlayState { external: boolean; clockRunning: boolean; userPaused: boolean; started: number }
export interface LoopLength { mode: "free" | "sync"; seconds?: number; beats?: number }
export interface TransportOptions {
  /** One direction: a plain Play and Pause button. None: no button, for a host that starts and stops it. */
  directions?: Direction[];
  direction?: Direction;
  /** From playReducer. */
  state?: PlayState;
  loop?: LoopLength | null;
  freeAllowed?: boolean;
  /** Null: the page shows its own clock and tempo. */
  clock?: { source: "own" | "host" | "midi"; bpm?: number } | null;
  label?: string;
  /** Beats from the start, for "Bar 3, beat 2"; null for none. */
  position?: number | null;
  beatsPerBar?: number;
  /** Why nothing can play, in words; null when it can. */
  unavailable?: string | null;
  /** The plain button's words in the page's language. */
  words?: { play?: string; pause?: string; ready?: string; playing?: string; paused?: string } | null;
  onDirection?: ((dir: Direction) => void) | null;
  onToggle?: (() => void) | null;
  onLoop?: ((loop: LoopLength) => void) | null;
  onTempo?: ((bpm: number) => void) | null;
}
export interface TransportHandle { readonly root: HTMLElement; update(next: Partial<TransportOptions>): void; destroy(): void }
export function createTransport(el: Element, opts?: TransportOptions): TransportHandle;
/** Space plays and pauses the page, except in fields and on controls that Space presses. Returns the way to stop. */
export function bindPlayKey(onToggle: () => void, opts?: { root?: EventTarget; onRestart?: () => void }): () => void;
export function clockText(clock?: { source?: string; bpm?: number } | null): string;
