// SPDX-License-Identifier: CC0-1.0
/** The suite's read-only piano roll, with what each note does in its chord. See piano-roll.js. */
export interface RollNote {
  startBeat: number;
  lengthBeats: number;
  /** MIDI note. */
  pitch: number;
  /** 0 to 127. Default 96. */
  velocity?: number;
}
/** @enkerli/theory's RealizedChord fits as it is. */
export interface RollChord {
  symbol?: string;
  rootPc: number;
  /** Sounding pitch classes, 0 = C. */
  pcs: number[];
  /** Where it starts in its bar, in beats from the bar line. Default: chords share the bar evenly. */
  beat?: number;
}
/** From this beat on, no chord. */
export interface RollGap { beat: number }
/** One entry a bar: a chord, several, or null for none. */
export type RollChords = ReadonlyArray<RollChord | RollGap | null | ReadonlyArray<RollChord | RollGap | null>>;
/** "chord": a chord tone. "nct": a non-chord tone. "none": no chord there. */
export type NoteRole = "root" | "chord" | "nct" | "none";
export interface ChordSpan { bar: number; beat: number; start: number; end: number; chord: RollChord | null }
export interface NotePart { start: number; end: number; role: NoteRole; span: ChordSpan | null }
export interface RoleCount { bar: number; beat: number; symbol: string | null; chordGiven: boolean; root: number; chord: number; nct: number }
export interface NoteRect {
  x: number; y: number; w: number; h: number; velocity: number; pitch: number;
  /** With chords: one for each role the note takes in turn. */
  parts?: { x: number; w: number; role: NoteRole }[];
}

export function roleOf(pitch: number, chord: RollChord | null | undefined): NoteRole;
export function chordSpans(chords: RollChords | null | undefined, opts?: { beatsPerBar?: number }): ChordSpan[];
export function noteRoles(note: RollNote, spans: ChordSpan[]): NotePart[];
export function countRoles(notes: RollNote[], chords: RollChords, opts?: { beatsPerBar?: number }): RoleCount[];
export function describeNotes(notes: RollNote[], opts?: { beatsPerBar?: number; chords?: RollChords | null }): string[];
export function layoutNotes(notes: RollNote[], opts?: {
  width?: number; height?: number; lengthBeats?: number; padSemitones?: number; beatsPerBar?: number; chords?: RollChords | null;
}): { rects: NoteRect[]; lo: number; hi: number; pxPerBeat: number; rowH: number };

export interface PianoRollOptions {
  notes?: RollNote[];
  /** 0: from the notes. */
  lengthBeats?: number;
  beatsPerBar?: number;
  /** Negative: hidden. */
  playheadBeat?: number;
  /** CSS px. Default 160. */
  height?: number;
  noteList?: "details" | "hidden" | "none";
  /** With chords, notes are marked by what they do. */
  chords?: RollChords | null;
  /** Whether the marks show. Default true. */
  roles?: boolean;
  /** The switch for them, over the roll. Default true. */
  rolesSwitch?: boolean;
  onRoles?: ((on: boolean) => void) | null;
}
export interface PianoRollHandle {
  readonly roles: boolean;
  update(next: Partial<PianoRollOptions>): void;
  setPlayhead(beat: number): void;
  destroy(): void;
}
export function createPianoRoll(el: Element, opts?: PianoRollOptions): PianoRollHandle;
