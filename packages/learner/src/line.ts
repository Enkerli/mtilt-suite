/**
 * Lines as suite library items (docs/ECOSYSTEM.md §6, direction A).
 *
 * A **line** is one part over a progression: a melody, a bass line, a
 * counterline. A **motif** is a short line, tagged `motif`. In the library a
 * line is a `phrase` item whose payload is an `@enkerli/accompaniment`
 * `AccompanimentPhrase`, carried verbatim (LIBRARY_SPEC §4 already names that
 * as the phrase payload). Each note keeps its sounding pitch *and* how it
 * sits on the chord under it (`chordRelation`), and the phrase keeps the
 * chords it was made over (`harmonicFrames`). So every piece can move a line
 * the way it already knows: GloriArp replays it over other chords, PitchFold
 * folds it, Consort harmonizes and arranges it.
 *
 * What made the line rides along in two places: the envelope's facets (to
 * find it by: part, chords, bars, the model and its settings) and the
 * phrase's `annotations` (strings, so a reader without the envelope still
 * knows the chords and the tempo).
 *
 * Lines from GloriArp are private by default, like its takes: license
 * NOASSERTION, facet `localOnly: true`.
 */
import { newId, nowIso, type LibraryItem } from "@enkerli/library";
import {
  extractPhrase, validatePhrase, PHRASE_SCHEMA_V,
  type AccompanimentPhrase, type AccompanimentRole, type HarmonicFrame,
} from "@enkerli/accompaniment";
import { writeAbcTune, writeAbcBook, type WriteAbcOptions } from "@enkerli/abc";
import { spansFromBars } from "./ingest.js";
import { barTicks } from "./cells.js";
import type { LearnerTake } from "./library.js";

/** The payload's self-name: an AccompanimentPhrase, verbatim. */
export const LINE_FORMAT = "accompaniment-phrase";
export const LINE_V = PHRASE_SCHEMA_V;
/** A line this many bars long or shorter is also tagged `motif`. */
export const MOTIF_MAX_BARS = 2;

/** A note in absolute ticks, as readers want it back. */
export interface TickNote { pitch: number; start: number; dur: number; vel: number }

/** What a line is, besides its notes. */
export interface LineMeta {
  role: Extract<AccompanimentRole, "melody" | "bass" | "counter" | "melodic-fill">;
  /** Bar notation, as stored everywhere ("Dm7 | G7 | Cmaj7"). */
  chords: string;
  bars: number;
  meter: { numerator: number; denominator: number };
  ticksPerBeat: number;
  bpm: number;
  /** Who made it: "gloriarp", "consort", "midicurator"… (a library app id). */
  app?: string;
  /** How it was made, in the maker's words: "scores", "loop", "learned"… */
  source?: string;
  seed?: number;
  /** The score model's title and settings, when the model made it. */
  scoreModel?: string;
  busy?: number;
  wide?: number;
  /** 0 major, 1 minor (the score model's own key setting). */
  key?: number;
}

export interface WrapLineOptions {
  name: string;
  id?: string;
  savedAt?: string;
  /** Library ids this line came from, each with its role ("model", "take", "progression"). */
  derivedFrom?: Array<{ id: string; role: string }>;
  generatorVersion?: string;
  /** Private to the musicker's own devices (default true). */
  localOnly?: boolean;
}

const roleOfMode = (mode: string): LineMeta["role"] =>
  mode === "bass" ? "bass" : "melody";

/** The chords as harmonic frames over `bars` bars; empty when there are none to read. */
export function framesFor(chords: string, tpb: number, meter: LineMeta["meter"], bars: number): HarmonicFrame[] {
  if (!chords.trim()) return [];
  try {
    return spansFromBars(chords, tpb, meter, bars).map((s) => ({ start: s.start, end: s.end, chord: s.chord }));
  } catch {
    return [];
  }
}

/**
 * A line as an AccompanimentPhrase: each note with its chord relation,
 * against the chords it was played over. Notes are kept as they sounded.
 */
export function linePhrase(notes: readonly TickNote[], meta: LineMeta, id: string = newId()): AccompanimentPhrase {
  const lengthTicks = Math.max(1, meta.bars * barTicks(meta.ticksPerBeat, meta.meter));
  const frames = framesFor(meta.chords, meta.ticksPerBeat, meta.meter, meta.bars);
  const input = notes
    .filter((n) => n.dur > 0 && n.start >= 0 && n.start < lengthTicks)
    .map((n) => ({ pitch: n.pitch, startTick: n.start, durationTicks: n.dur, velocity: n.vel, voice: 0 }));
  const annotations: Record<string, string> = {
    chords: meta.chords,
    bpm: String(meta.bpm),
    ...(meta.app ? { app: meta.app } : {}),
    ...(meta.source ? { source: meta.source } : {}),
    ...(meta.seed !== undefined ? { seed: String(meta.seed) } : {}),
    ...(meta.scoreModel ? { scoreModel: meta.scoreModel } : {}),
  };
  if (frames.length) {
    const phrase = extractPhrase(input, {
      id, role: meta.role, meter: meta.meter, ticksPerBeat: meta.ticksPerBeat, lengthTicks, frames,
    });
    return { ...phrase, annotations: { ...(phrase.annotations ?? {}), ...annotations } };
  }
  // No chords to relate to: the notes alone, still a valid phrase.
  return {
    v: PHRASE_SCHEMA_V, id, role: meta.role, lengthTicks, ticksPerBeat: meta.ticksPerBeat, meter: meta.meter,
    events: input.map((n) => ({
      onset: n.startTick, duration: Math.min(n.durationTicks, lengthTicks - n.startTick),
      velocity: Math.max(1, Math.min(127, Math.round(n.velocity))), note: n.pitch, pitchClass: ((n.pitch % 12) + 12) % 12, voice: 0,
    })),
    annotations,
  };
}

/** A line as a `phrase` library item. */
export function wrapLine(phrase: AccompanimentPhrase, meta: LineMeta, opts: WrapLineOptions): LibraryItem {
  const name = opts.name.trim() || "Line";
  const localOnly = opts.localOnly ?? true;
  const app = meta.app ?? "gloriarp";
  const motif = meta.bars <= MOTIF_MAX_BARS;
  return {
    envelope: "enkerli-library-item",
    envelopeVersion: 1,
    id: opts.id ?? phrase.id,
    kind: "phrase",
    format: LINE_FORMAT,
    formatVersion: LINE_V,
    title: name,
    app: app as LibraryItem["app"],
    savedAt: opts.savedAt ?? nowIso(),
    provenance: {
      license: localOnly ? "NOASSERTION" : "CC0-1.0",
      generator: { app, ...(opts.generatorVersion ? { version: opts.generatorVersion } : {}) },
      ...(opts.derivedFrom?.length ? { derivedFrom: opts.derivedFrom } : {}),
    },
    facets: {
      line: true,
      role: meta.role,
      bars: meta.bars,
      meter: `${meta.meter.numerator}/${meta.meter.denominator}`,
      bpm: meta.bpm,
      notes: phrase.events.length,
      ...(meta.chords ? { chords: meta.chords } : {}),
      ...(meta.source ? { source: meta.source } : {}),
      ...(meta.seed !== undefined ? { seed: meta.seed } : {}),
      ...(meta.scoreModel ? { scoreModel: meta.scoreModel } : {}),
      ...(meta.busy !== undefined ? { busy: meta.busy } : {}),
      ...(meta.wide !== undefined ? { wide: meta.wide } : {}),
      ...(meta.key !== undefined ? { key: meta.key } : {}),
      ...(localOnly ? { localOnly: true } : {}),
    },
    tags: ["line", meta.role, ...(motif ? ["motif"] : []), ...(localOnly ? ["local-only"] : [])],
    payload: phrase as unknown as Record<string, unknown>,
  };
}

/**
 * A GloriArp take as a line item, for takes that are one line (melody or
 * bass mode): the score model's lines, the mutating loop, a melody it
 * learned. Drums and comping are not lines; null for them.
 */
export function lineFromTake(take: LearnerTake, opts: WrapLineOptions): LibraryItem | null {
  if (take.mode !== "melody" && take.mode !== "bass") return null;
  if (!take.notes.length) return null;
  const meta: LineMeta = {
    role: roleOfMode(take.mode),
    chords: take.chords,
    bars: take.bars,
    meter: take.meter,
    ticksPerBeat: take.ticksPerBeat,
    bpm: take.bpm,
    app: "gloriarp",
    source: take.source,
    seed: take.seed,
    ...(take.scoreModel ? { scoreModel: take.scoreModel } : {}),
    ...(take.busy !== undefined ? { busy: take.busy } : {}),
    ...(take.wide !== undefined ? { wide: take.wide } : {}),
    ...(take.key !== undefined ? { key: take.key } : {}),
  };
  const id = opts.id ?? newId();
  return wrapLine(linePhrase(take.notes, meta, id), meta, { ...opts, id });
}

/** Whether a library item is a line this module (or any writer of the format) wrote. */
export function isLineItem(x: unknown): x is LibraryItem {
  const i = x as Partial<LibraryItem> | null;
  return !!i && i.kind === "phrase" && i.format === LINE_FORMAT && !!i.payload;
}

/** A line read back: its notes in absolute ticks, its chords and tempo, and the phrase itself. */
export interface ReadLine {
  title: string;
  role: string;
  notes: TickNote[];
  chords: string;
  bpm: number;
  bars: number;
  meter: { numerator: number; denominator: number };
  ticksPerBeat: number;
  phrase: AccompanimentPhrase;
}

/** Reads a line item (or a bare AccompanimentPhrase); throws on anything else. */
export function readLine(x: unknown): ReadLine {
  const item = isLineItem(x) ? x : null;
  const phrase = (item ? item.payload : x) as AccompanimentPhrase;
  const v = validatePhrase(phrase);
  if (!v.ok) throw new Error(`not a line: ${v.errors.join("; ")}`);
  const ann = phrase.annotations ?? {};
  const bar = barTicks(phrase.ticksPerBeat, phrase.meter);
  const notes = phrase.events
    .filter((e) => typeof e.note === "number")
    .map((e) => ({ pitch: e.note!, start: e.onset, dur: e.duration, vel: e.velocity }))
    .sort((a, b) => a.start - b.start || a.pitch - b.pitch);
  const facetChords = typeof item?.facets?.chords === "string" ? item.facets.chords : "";
  return {
    title: item?.title ?? phrase.id,
    role: phrase.role,
    notes,
    chords: ann.chords ?? facetChords,
    bpm: Number(ann.bpm) || Number(item?.facets?.bpm) || 100,
    bars: Math.max(1, Math.round(phrase.lengthTicks / bar)),
    meter: phrase.meter,
    ticksPerBeat: phrase.ticksPerBeat,
    phrase,
  };
}

// ── Lines as tunes ─────────────────────────────────────────────────────────

/** What writing a line as an ABC tune needs, from a line read back. */
export function lineTuneOptions(line: ReadLine, extra: Partial<WriteAbcOptions> = {}): WriteAbcOptions {
  const frames = line.phrase.harmonicFrames?.length
    ? line.phrase.harmonicFrames
    : framesFor(line.chords, line.ticksPerBeat, line.meter, line.bars);
  const ann = line.phrase.annotations ?? {};
  return {
    title: line.title,
    notes: line.notes.map((n) => ({ pitch: n.pitch, startTick: n.start, durationTicks: n.dur })),
    harmonies: frames.map((f) => ({ tick: f.start, symbol: f.chord.symbol })),
    ticksPerBeat: line.ticksPerBeat,
    meter: line.meter,
    bars: line.bars,
    bpm: line.bpm,
    ...(ann.scoreModel ? { source: `MTILT model: ${ann.scoreModel}` } : ann.app ? { source: ann.app } : {}),
    ...extra,
  };
}

/** A line (a library item or a bare phrase) as one ABC tune, ready for Twirl's Music box or any ABC reader. */
export function lineAbc(x: unknown, extra: Partial<WriteAbcOptions> = {}): string {
  const line = readLine(x);
  const item = isLineItem(x) ? x : null;
  const minor = item?.facets?.key === 1;
  return writeAbcTune(lineTuneOptions(line, { ...(minor ? { minor: true } : {}), ...extra }));
}

/** Several lines as one tune book, in the order given. */
export function linesAbcBook(items: readonly unknown[], header: string[] = []): string {
  return writeAbcBook(items.map((x) => {
    const item = isLineItem(x) ? x : null;
    return lineTuneOptions(readLine(x), item?.facets?.key === 1 ? { minor: true } : {});
  }), header);
}
