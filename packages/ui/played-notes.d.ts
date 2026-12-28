// SPDX-License-Identifier: CC0-1.0
/** What the pads and ribbons send, as MIDI bytes. See played-notes.js. */
import type { PlayedNote } from "./components/pitch-grid.js";
export interface PlayedNotesOptions {
  /** A channel for each note. Default true. */
  mpe?: boolean;
  /** The sound's bend range on MPE's note channels, in semitones. Default 48. */
  memberBend?: number;
  /** The same on channel 1, for plain MIDI. Default 2. */
  bend?: number;
  velocity?: number;
}
export interface PlayedNotesHandle {
  readonly count: number;
  play(e: PlayedNote): void;
  update(next: Partial<PlayedNotesOptions>): void;
  release(): void;
}
export function createPlayedNotes(send: (bytes: number[]) => void, opts?: PlayedNotesOptions): PlayedNotesHandle;
