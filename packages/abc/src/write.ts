/**
 * ABC notation out: one line (a melody or a bass line) with its chord
 * symbols, as a tune Twirl's Music box, Consort and any ABC reader can open
 * (docs/ECOSYSTEM.md §6, "tune").
 *
 * The writer works on a grid of twelfths of a quarter note, so eighths,
 * sixteenths and triplets all land exactly; anything finer is rounded to it.
 * Bar lines, chord changes and note edges split the time into segments: a
 * note held over a bar line or a chord change is written as tied notes, and
 * a chord symbol goes before whatever note or rest starts with it.
 *
 * The key signature is the major (or relative minor) key that leaves the
 * fewest notes outside it. An accidental is written on any note that leaves
 * the signature, and again on any later note of that letter in the bar, in
 * whatever octave, so readers that carry accidentals across octaves and
 * readers that don't both hear the same pitches.
 */

/** A note in ticks (`@enkerli/abc`'s `LeadsheetNote`, and `@enkerli/midi`'s notes). */
export interface AbcOutNote { pitch: number; startTick: number; durationTicks: number }
/** A chord symbol from `tick` on; `null` for no chord. */
export interface AbcOutHarmony { tick: number; symbol: string | null }

export interface WriteAbcOptions {
  title: string;
  notes: readonly AbcOutNote[];
  harmonies?: readonly AbcOutHarmony[];
  ticksPerBeat: number;
  meter?: { numerator: number; denominator: number };
  /** Bars to write; by default, enough for the last note. */
  bars?: number;
  /** Quarter notes per minute. */
  bpm?: number;
  /** Write the key as the relative minor of the signature found. */
  minor?: boolean;
  /** The tune's number in a book (`X:`); 1 by default. */
  number?: number;
  composer?: string;
  /** `R:` (reel, jig, air…). */
  rhythm?: string;
  /** Free notes: each becomes an `N:` line. */
  notesText?: string[];
  /** `S:`, where the tune came from. */
  source?: string;
}

const GRID = 12; // steps per quarter note
const UNIT = 6;  // L:1/8 is six steps

const MAJOR_NAMES: Record<number, string> = { [-6]: "Gb", [-5]: "Db", [-4]: "Ab", [-3]: "Eb", [-2]: "Bb", [-1]: "F", 0: "C", 1: "G", 2: "D", 3: "A", 4: "E", 5: "B", 6: "F#" };
const MINOR_NAMES: Record<number, string> = { [-6]: "Ebm", [-5]: "Bbm", [-4]: "Fm", [-3]: "Cm", [-2]: "Gm", [-1]: "Dm", 0: "Am", 1: "Em", 2: "Bm", 3: "F#m", 4: "C#m", 5: "G#m", 6: "D#m" };
const LETTERS = ["C", "D", "E", "F", "G", "A", "B"] as const;
const LETTER_PC = [0, 2, 4, 5, 7, 9, 11];
const SHARP_ORDER = "FCGDAEB";

const mod = (n: number, m: number) => ((n % m) + m) % m;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

/** How each letter is altered in a key signature of `fifths` (sharps > 0). */
export function signatureOf(fifths: number): number[] {
  const acc = [0, 0, 0, 0, 0, 0, 0];
  for (let i = 0; i < Math.abs(fifths); i++) {
    const letter = fifths > 0 ? SHARP_ORDER[i]! : SHARP_ORDER[6 - i]!;
    acc[LETTERS.indexOf(letter as (typeof LETTERS)[number])] = fifths > 0 ? 1 : -1;
  }
  return acc;
}

/** The signature (-6..6 fifths) that leaves the fewest of these pitch classes outside it; ties go to fewer accidentals. */
export function bestFifths(pcs: readonly number[]): number {
  let best = 0, bestOut = Infinity;
  for (const f of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6]) {
    const sig = signatureOf(f);
    const scale = new Set(LETTER_PC.map((pc, i) => mod(pc + sig[i]!, 12)));
    const out = pcs.filter((pc) => !scale.has(mod(pc, 12))).length;
    if (out < bestOut) { best = f; bestOut = out; }
  }
  return best;
}

/** A letter (0..6) and alteration (-1, 0, 1) for a pitch class, in a signature. */
function spell(pc: number, sig: number[], fifths: number): { letter: number; alt: number } {
  for (let i = 0; i < 7; i++) if (mod(LETTER_PC[i]! + sig[i]!, 12) === pc) return { letter: i, alt: sig[i]! };
  // Outside the signature: sharps in sharp keys and C, flats in flat keys.
  if (fifths >= 0) {
    for (let i = 0; i < 7; i++) if (mod(LETTER_PC[i]! + 1, 12) === pc) return { letter: i, alt: 1 };
  }
  for (let i = 0; i < 7; i++) if (mod(LETTER_PC[i]! - 1, 12) === pc) return { letter: i, alt: -1 };
  for (let i = 0; i < 7; i++) if (LETTER_PC[i] === pc) return { letter: i, alt: 0 };
  return { letter: 0, alt: 0 };
}

/** A length in grid steps, written as a multiple of the unit (L:1/8): "", "2", "3/2", "/2", "/3". */
export function lengthText(steps: number): string {
  const g = gcd(steps, UNIT);
  const num = steps / g, den = UNIT / g;
  if (den === 1) return num === 1 ? "" : String(num);
  return `${num === 1 ? "" : num}/${den}`;
}

/** A pitch's ABC letter and octave marks: 60 is C, 72 c, 84 c', 48 C,. */
function pitchText(letter: number, midi: number, alt: number): string {
  const octave = Math.floor((midi - alt) / 12) - 5; // 0 for the octave from middle C
  const name = LETTERS[letter]!;
  if (octave >= 1) return name.toLowerCase() + "'".repeat(octave - 1);
  return name + ",".repeat(-octave);
}

const ACC_TEXT: Record<number, string> = { [-2]: "__", [-1]: "_", 0: "=", 1: "^", 2: "^^" };

/** One tune as ABC text, from `X:` to the last bar line, ending with a newline. */
export function writeAbcTune(opts: WriteAbcOptions): string {
  const meter = opts.meter ?? { numerator: 4, denominator: 4 };
  const tpb = opts.ticksPerBeat;
  const toStep = (t: number) => Math.round((t * GRID) / tpb);
  const barSteps = Math.round((GRID * 4 * meter.numerator) / meter.denominator);

  const notes = opts.notes
    .map((n) => ({ pitch: n.pitch, on: toStep(n.startTick), off: toStep(n.startTick + n.durationTicks) }))
    .filter((n) => n.off > n.on && n.on >= 0)
    .sort((a, b) => a.on - b.on || b.pitch - a.pitch);
  // One line: a later note cuts the one before it; of notes starting together, the highest stays.
  const line: typeof notes = [];
  for (const n of notes) {
    const prev = line[line.length - 1];
    if (prev && prev.on === n.on) continue;
    if (prev && prev.off > n.on) prev.off = n.on;
    line.push(n);
  }
  const lastStep = line.reduce((m, n) => Math.max(m, n.off), 0);
  const bars = Math.max(1, opts.bars ?? Math.ceil(lastStep / barSteps));
  const total = bars * barSteps;

  const harmonies = (opts.harmonies ?? [])
    .map((h) => ({ step: toStep(h.tick), symbol: h.symbol }))
    .filter((h) => h.step >= 0 && h.step < total)
    .sort((a, b) => a.step - b.step);
  const chordAt = new Map<number, string>();
  let lastSymbol: string | null | undefined;
  for (const h of harmonies) {
    const sym = h.symbol ?? "N.C.";
    if (sym === lastSymbol) continue;
    chordAt.set(h.step, sym);
    lastSymbol = sym;
  }

  const fifths = bestFifths(line.map((n) => n.pitch));
  const sig = signatureOf(fifths);

  // Segment boundaries: bars, chord changes, note edges.
  const cuts = new Set<number>([0, total]);
  for (let b = 1; b < bars; b++) cuts.add(b * barSteps);
  for (const s of chordAt.keys()) cuts.add(s);
  for (const n of line) { if (n.on < total) cuts.add(n.on); if (n.off < total) cuts.add(n.off); }
  const edges = [...cuts].filter((s) => s >= 0 && s <= total).sort((a, b) => a - b);

  const noteAt = (step: number) => line.find((n) => n.on <= step && step < n.off);
  const barTexts: string[] = [];
  let tokens: string[] = [];
  let barAcc = new Map<number, number>(); // letter → alteration last written in this bar
  let pendingRest = 0;
  let restChord: string | null = null;
  const flushRest = () => {
    if (pendingRest > 0) tokens.push(`${restChord ? `"${restChord}"` : ""}z${lengthText(pendingRest)}`);
    pendingRest = 0; restChord = null;
  };

  for (let k = 0; k < edges.length - 1; k++) {
    const a = edges[k]!, b = edges[k + 1]!;
    if (a % barSteps === 0 && a > 0) {
      flushRest();
      barTexts.push(tokens.join(" "));
      tokens = []; barAcc = new Map();
    }
    const chord = chordAt.get(a) ?? null;
    const n = noteAt(a);
    if (!n) {
      if (chord) flushRest();
      if (pendingRest === 0) restChord = chord;
      pendingRest += b - a;
      continue;
    }
    flushRest();
    const { letter, alt } = spell(mod(n.pitch, 12), sig, fifths);
    const shown = barAcc.has(letter) ? barAcc.get(letter)! : sig[letter]!;
    const needAcc = alt !== shown || barAcc.has(letter);
    if (needAcc) barAcc.set(letter, alt);
    const tie = b < n.off ? "-" : "";
    tokens.push(`${chord ? `"${chord}"` : ""}${needAcc ? ACC_TEXT[alt] : ""}${pitchText(letter, n.pitch, alt)}${lengthText(b - a)}${tie}`);
  }
  flushRest();
  barTexts.push(tokens.join(" "));

  const head = [
    `X:${opts.number ?? 1}`,
    `T:${opts.title.replace(/\s+/g, " ").trim() || "Untitled"}`,
    ...(opts.composer ? [`C:${opts.composer}`] : []),
    ...(opts.source ? [`S:${opts.source}`] : []),
    ...(opts.rhythm ? [`R:${opts.rhythm}`] : []),
    ...(opts.notesText ?? []).map((t) => `N:${t.replace(/\s+/g, " ").trim()}`),
    `M:${meter.numerator}/${meter.denominator}`,
    "L:1/8",
    ...(opts.bpm ? [`Q:1/4=${Math.round(opts.bpm)}`] : []),
    `K:${(opts.minor ? MINOR_NAMES : MAJOR_NAMES)[fifths]}`,
  ];
  const body: string[] = [];
  for (let i = 0; i < barTexts.length; i += 4) {
    const row = barTexts.slice(i, i + 4).join(" | ");
    body.push(i + 4 >= barTexts.length ? `${row} |]` : `${row} |`);
  }
  return [...head, ...body].join("\n") + "\n";
}

/** Several tunes as one tune book: numbered from 1, a blank line between them. */
export function writeAbcBook(tunes: readonly WriteAbcOptions[], header: string[] = []): string {
  const parts = tunes.map((t, i) => writeAbcTune({ ...t, number: i + 1 }));
  return [...header.map((h) => `${h}\n`), ...(header.length ? ["\n"] : []), parts.join("\n")].join("");
}

/**
 * A line kept in the suite library (a `phrase` item of format
 * `accompaniment-phrase`, as `@enkerli/learner` writes it: notes, the chords
 * they were made over, the tempo) as one ABC tune; null for anything else.
 * Read by shape, so the readers that bundle only this package (Twirl, Consort)
 * open lines without the learner.
 */
export function abcOfLineItem(item: unknown): string | null {
  const o = item as {
    envelope?: string; kind?: string; format?: string; title?: string; facets?: Record<string, unknown>;
    payload?: {
      id?: string; events?: Array<{ onset: number; duration: number; note?: number }>; ticksPerBeat?: number; lengthTicks?: number;
      meter?: { numerator: number; denominator: number }; harmonicFrames?: Array<{ start: number; chord?: { symbol?: string } }>;
      annotations?: Record<string, string>;
    };
  } | null;
  if (!o || o.envelope !== "enkerli-library-item" || o.kind !== "phrase" || o.format !== "accompaniment-phrase") return null;
  const p = o.payload;
  if (!p || !Array.isArray(p.events) || !(Number(p.ticksPerBeat) > 0)) return null;
  const meter = p.meter && p.meter.numerator > 0 && p.meter.denominator > 0 ? p.meter : { numerator: 4, denominator: 4 };
  const notes = p.events.filter((e) => e && typeof e.note === "number" && e.duration > 0)
    .map((e) => ({ pitch: e.note!, startTick: e.onset, durationTicks: e.duration }));
  if (!notes.length) return null;
  const tpb = Number(p.ticksPerBeat);
  const bar = Math.round((tpb * 4 * meter.numerator) / meter.denominator);
  const ann = p.annotations ?? {};
  try {
    return writeAbcTune({
      title: o.title || p.id || "Line", notes, ticksPerBeat: tpb, meter,
      harmonies: (p.harmonicFrames ?? []).map((f) => ({ tick: f.start, symbol: f.chord?.symbol ?? null })),
      bars: Math.max(1, Math.round(Number(p.lengthTicks) / bar) || 1),
      ...(Number(ann.bpm) > 0 ? { bpm: Number(ann.bpm) } : {}),
      ...(o.facets?.key === 1 ? { minor: true } : {}),
      ...(ann.scoreModel ? { source: `MTILT model: ${ann.scoreModel}` } : {}),
    });
  } catch {
    return null;
  }
}
