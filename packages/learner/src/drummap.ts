/**
 * Drum maps: which MIDI note each drum gets on the way out, so the suite's
 * beats reach a kit whatever layout it uses. Alex, 2026-12-22: "we need a way
 * to make sure things map to a drum output. There are competing standards,
 * though General MIDI tends to work. And we could probably send the same lines
 * to different octaves to make sure we hit at least some of the expected MIDI
 * notes."
 *
 * The suite plays drums in General MIDI (drummodel.ts, groove.ts). A map moves
 * each GM note to the note a kit expects; copies send each hit again an octave
 * or two away, for samplers and pad racks mapped from another C (24, 48, 60)
 * than the one assumed. Copies can also land on other drums in a GM kit (an
 * octave above the kick is a tom), so they are for kits that don't follow GM.
 *
 * A note's name differs by maker (36 is C1 where middle C is called C3, as in
 * Ableton Live, Logic and Cubase, and C2 where it is called C4, as on many
 * Roland devices) while the number stays the same: maps here are in note
 * numbers.
 */
import type { LoopClip } from "./live.js";

export const DRUM_PIECES = ["kick", "snare", "closedHat", "openHat", "lowTom", "midTom", "highTom", "crash", "ride"] as const;
export type DrumPiece = (typeof DRUM_PIECES)[number];

export interface DrumMap { id: string; label: string; about: string; notes: Record<DrumPiece, number> }

const map = (id: string, label: string, about: string, n: number[]): DrumMap =>
  ({ id, label, about, notes: Object.fromEntries(DRUM_PIECES.map((p, i) => [p, n[i]!])) as Record<DrumPiece, number> });

export const DRUM_MAPS: readonly DrumMap[] = [
  map("gm", "General MIDI", "The common standard: most drum plug-ins, Logic's Drum Kit Designer, and the GM kits of hardware and DAWs.", [36, 38, 42, 46, 45, 47, 50, 49, 51]),
  map("pads", "Pads in order from 36", "One drum per note upward from 36, for pad racks and samplers with no fixed roles, which usually start their first pad at 36.", [36, 37, 38, 39, 40, 41, 42, 43, 44]),
  map("suite", "Suite kit, one drum per pitch class", "The suite's own drum synth layout (packages/drumsynth): every drum on its own pitch class, so octave copies never land on another drum.", [36, 38, 42, 46, 41, 45, 43, 49, 59]),
];

/** Copies in other octaves: none, one down, one up, both, two each way. */
export const DRUM_COPIES: ReadonlyArray<{ id: number; label: string; shifts: number[] }> = [
  { id: 0, label: "none", shifts: [] },
  { id: 1, label: "an octave down", shifts: [-12] },
  { id: 2, label: "an octave up", shifts: [12] },
  { id: 3, label: "an octave down and up", shifts: [-12, 12] },
  { id: 4, label: "two octaves down and up", shifts: [-24, -12, 12, 24] },
];

/** Which piece a GM drum note is, with the neighbours GM puts beside each (side stick, pedal hat, extra toms and cymbals). */
const FROM_GM: Readonly<Record<number, DrumPiece>> = {
  35: "kick", 36: "kick", 37: "snare", 38: "snare", 39: "snare", 40: "snare",
  42: "closedHat", 44: "closedHat", 46: "openHat",
  41: "lowTom", 43: "lowTom", 45: "lowTom", 47: "midTom", 48: "midTom", 50: "highTom",
  49: "crash", 52: "crash", 55: "crash", 57: "crash", 51: "ride", 53: "ride", 59: "ride",
};

export function pieceOfGm(note: number): DrumPiece | null { return FROM_GM[note] ?? null; }

/**
 * A map from the musicker's own notes, typed in the order of DRUM_PIECES
 * ("36 38 42 46 45 47 50 49 51", commas or spaces); null unless all nine are
 * whole numbers from 0 to 127.
 */
export function customDrumMap(text: string): DrumMap | null {
  const n = text.split(/[\s,;]+/).filter(Boolean).map(Number);
  if (n.length !== DRUM_PIECES.length || n.some((x) => !Number.isInteger(x) || x < 0 || x > 127)) return null;
  return map("custom", "Your own notes", "Typed in: kick, snare, closed hat, open hat, low tom, mid tom, high tom, crash, ride.", n);
}

/**
 * A drum loop with its notes moved to a map and copied to other octaves. Notes
 * that aren't GM drums keep their pitch. Copies outside 0 to 127 are dropped,
 * and so is a copy that would land on a note the loop already plays at that
 * moment.
 */
export function mapDrumLoop(loop: LoopClip, m: DrumMap, shifts: readonly number[] = []): LoopClip {
  const out: LoopClip["notes"] = [];
  const at = new Set<string>();
  const moved = loop.notes.map((n) => {
    const p = pieceOfGm(n.pitch);
    return p ? { ...n, pitch: m.notes[p] } : n;
  });
  for (const n of moved) { out.push(n); at.add(`${n.start}:${n.pitch}`); }
  for (const n of moved) for (const s of shifts) {
    const pitch = n.pitch + s;
    if (pitch < 0 || pitch > 127 || at.has(`${n.start}:${pitch}`)) continue;
    at.add(`${n.start}:${pitch}`);
    out.push({ ...n, pitch });
  }
  out.sort((a, b) => a.start - b.start || a.pitch - b.pitch);
  return { ...loop, notes: out };
}
