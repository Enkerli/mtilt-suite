/**
 * Measures for the lexicon's technical terms (docs/LEXICON.md, "Next"): the
 * terms the suite can compute from what it plays, so a musicker can check how
 * they use a word against a measure, and see where the two part ways. Alex,
 * 2026-12-21: "Measure them next."
 *
 * A measure gives 0 to 1 (how much of the term) and a few words of what it
 * counted. It is a definition put to work, one of several possible: where the
 * musicker's answers disagree with it, the answers say something about the word,
 * not that they are wrong.
 *
 * Lines are LineNote[] (onsets in twelfths of a quarter, each note with its
 * chord); grooves are drum hits on sixteenths (GM kit order of the drum model);
 * progressions are chords with a key.
 */
import { analyzeLine, type LineNote } from "./lineanalysis.js";
import type { DrumHit } from "./drummodel.js";
import { playedOff, ratioWords } from "./pocket.js";

export type MeasureOf = "line" | "groove" | "chords";

export interface Key { tonic: number; minor: boolean }

export interface ChordLite { rootPc: number; pcs: number[] }

export interface Measured { value: number; says: string }

const mod12 = (n: number) => ((n % 12) + 12) % 12;
const clamp01 = (x: number) => Math.max(0, Math.min(1, Number.isFinite(x) ? x : 0));
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const sd = (xs: number[]) => { const m = mean(xs); return Math.sqrt(mean(xs.map((x) => (x - m) ** 2))); };
const pct = (x: number) => `${Math.round(x * 100)}%`;

const MAJOR = [0, 2, 4, 5, 7, 9, 11], MINOR = [0, 2, 3, 5, 7, 8, 10];
/** The key's scale as pitch classes (natural minor for minor keys, with the raised 7th allowed, as harmonic practice has it). */
export function scaleOf(k: Key): Set<number> {
  const s = new Set((k.minor ? MINOR : MAJOR).map((d) => mod12(k.tonic + d)));
  if (k.minor) s.add(mod12(k.tonic + 11));
  return s;
}
const parallel = (k: Key): Key => ({ tonic: k.tonic, minor: !k.minor });

/** The chords a line plays over, in order, one per change (from each note's chord). */
export function chordsOfLine(line: readonly LineNote[]): ChordLite[] {
  const out: ChordLite[] = [];
  let lastKey = "";
  for (const n of line) {
    const key = `${n.root}:${n.mask}`;
    if (key === lastKey) continue;
    lastKey = key;
    const pcs = [...Array(12).keys()].filter((p) => (n.mask >> p) & 1);
    out.push({ rootPc: mod12(n.root), pcs: [mod12(n.root), ...pcs.filter((p) => p !== mod12(n.root))] });
  }
  return out;
}

/** A first guess at the key: the first chord's root, minor when that chord has a minor third and no major one. */
export function guessKey(chords: readonly ChordLite[], choice: "auto" | "major" | "minor" = "auto"): Key {
  const c = chords[0];
  if (!c) return { tonic: 0, minor: choice === "minor" };
  const has = (i: number) => c.pcs.map(mod12).includes(mod12(c.rootPc + i));
  return { tonic: c.rootPc, minor: choice === "auto" ? has(3) && !has(4) : choice === "minor" };
}

// ── Lines ───────────────────────────────────────────────────────────────────

function lineMeasure(id: string, line: readonly LineNote[], key: Key): Measured | null {
  if (line.length < 3) return null;
  const a = analyzeLine([...line]);
  const sc = scaleOf(key);
  const out = line.filter((n) => !sc.has(mod12(n.pitch))).length / line.length;
  const eighthsOff = line.filter((n) => n.on % 12 === 6).length, swungOff = line.filter((n) => n.on % 12 === 8).length;
  const swing = eighthsOff + swungOff ? swungOff / (eighthsOff + swungOff) : 0;
  switch (id) {
    case "stepwise": return { value: a.steps, says: `${pct(a.steps)} of moves by step` };
    case "leapy": return { value: a.leaps, says: `${pct(a.leaps)} of moves by leap (3 semitones or more)` };
    case "chromatic": return { value: clamp01(out * 3), says: `${pct(out)} of notes outside the key` };
    case "diatonic": return { value: 1 - clamp01(out * 3), says: `${pct(1 - out)} of notes in the key` };
    case "syncopated": return { value: a.syncopation, says: `${pct(a.syncopation)} of notes start off the beat and carry over` };
    case "swung": return { value: swing, says: eighthsOff + swungOff ? `${pct(swing)} of off-beat eighths land late, as in swing` : "no off-beat eighths to swing" };
    case "straight": return { value: eighthsOff + swungOff ? 1 - swing : 1, says: eighthsOff + swungOff ? `${pct(1 - swing)} of off-beat eighths land halfway` : "no off-beat eighths" };
    case "resolved": return { value: a.endsStable ? 1 : 0, says: a.endsStable ? "ends on the root, 3rd or 5th of its chord" : "ends off its chord's root, 3rd and 5th" };
    case "unresolved": return { value: a.endsStable ? 0 : 1, says: a.endsStable ? "ends on a chord tone" : "ends off the chord" };
    case "circling": return { value: a.repeats * 0.4 + a.motifs * 0.6, says: `${pct(a.motifs)} of four-note figures heard again, ${pct(a.repeats)} repeated notes` };
    case "busy": return { value: clamp01(a.density / 4), says: `${a.density.toFixed(1)} notes a beat` };
    case "sparse": return { value: 1 - clamp01(a.density / 4), says: `${a.density.toFixed(1)} notes a beat` };
    default: return null;
  }
}

// ── Grooves ─────────────────────────────────────────────────────────────────

/**
 * A groove's swing as a long-short ratio, the one part of swing measured without
 * dispute (the MPI swing study's summary): at the level it swings (eighths when the
 * off-eighths lean later than the off-sixteenths, else sixteenths), how far into each
 * pair its off-beats land against its downbeats, as the first part's length over the
 * second's. 1 is straight, 2 the triplet shuffle. Null with no off-beats to read.
 */
export function measureSwing(g: { hits: readonly DrumHit[]; settings?: { feel: number } }): { ratio: number; level: 8 | 16; says: string } | null {
  const feel = g.settings?.feel ?? 1;
  // Each piece of the kit against itself: its off-beats against its own beats, so a lean
  // (a laid-back snare, a ride ahead) doesn't read as swing. Pieces weighted by their off-beats.
  const lateness = (isOff: (step: number) => boolean): number => {
    let sum = 0, n = 0;
    for (let v = 0; v < 16; v++) {
      const mine = g.hits.filter((x) => x.voice === v);
      const on = mine.filter((x) => x.step % 4 === 0), off = mine.filter((x) => isOff(x.step));
      if (!off.length) continue;
      const base = on.length ? mean(on.map((x) => playedOff(x, feel))) : 0;
      sum += off.reduce((a, x) => a + playedOff(x, feel) - base, 0);
      n += off.length;
    }
    return n ? sum / n : -Infinity;
  };
  const late8 = lateness((s) => s % 4 === 2), late16 = lateness((s) => s % 2 === 1);
  if (late8 === -Infinity && late16 === -Infinity) return null;
  const level: 8 | 16 = late8 > late16 + 0.02 ? 8 : 16;
  const span = level === 8 ? 4 : 2;
  const first = span / 2 + (level === 8 ? late8 : late16);
  const ratio = Math.max(0.5, Math.min(4, first / Math.max(0.05, span - first)));
  const r = Math.round(ratio * 100) / 100;
  return { ratio: r, level, says: `${ratioWords(r)} on the ${level === 8 ? "eighths" : "sixteenths"}` };
}

function grooveMeasure(id: string, g: { hits: readonly DrumHit[]; bars: number; settings?: { feel: number } }): Measured | null {
  const hits = g.hits;
  const feel = g.settings?.feel ?? 1;
  const played = (x: DrumHit) => playedOff(x, feel);
  if (hits.length < 4) return null;
  const offStep = hits.filter((x) => x.step % 2 === 1);
  const swing = measureSwing(g);
  // Laid back or pushing: the snare against the kick and hats, read on the beats and the steps that don't swing,
  // so swing doesn't read as a lean; plus the whole kit late or early on the beats (late downbeats, or a kit behind the line).
  const still = (x: DrumHit) => (swing?.level === 8 ? x.step % 4 === 0 : x.step % 2 === 0);
  const snare = hits.filter((x) => x.voice === 1 && still(x)), steady = hits.filter((x) => (x.voice === 0 || x.voice === 2 || x.voice === 3) && still(x));
  const onBeat = hits.filter((x) => x.step % 4 === 0 && (x.voice === 0 || x.voice >= 7 || x.voice === 2 || x.voice === 3));   // kick and cymbals
  const lagOn = onBeat.length ? mean(onBeat.map(played)) : 0;
  const spread = sd(hits.map(played));
  const push = snare.length && steady.length ? mean(steady.map(played)) - mean(snare.map(played)) : 0;
  const behind = lagOn - push;     // sixteenths: the snare behind the rest, and the beats behind the grid
  const swung = swing ? clamp01((swing.ratio - 1) / 1.5) : 0;
  const perBar = hits.length / Math.max(1, g.bars);
  const accentsOff = offStep.filter((x) => x.vel > 0.75).length / Math.max(1, hits.filter((x) => x.vel > 0.75).length);
  switch (id) {
    case "syncopated": { const v = clamp01(0.6 * offStep.length / hits.length * 2 + 0.4 * accentsOff); return { value: v, says: `${pct(offStep.length / hits.length)} of hits on off-sixteenths, ${pct(accentsOff)} of accents there` }; }
    case "swung": return { value: swung, says: swing ? `swing ${swing.says}` : "no off-beats to swing" };
    case "straight": return { value: 1 - swung, says: swing ? `swing ${swing.says}` : "no off-beats to swing" };
    case "tight": return { value: 1 - clamp01(spread * 5), says: `timing spread ${pct(spread)} of a sixteenth` };
    case "loose": return { value: clamp01(spread * 5), says: `timing spread ${pct(spread)} of a sixteenth` };
    case "laid back": return { value: clamp01(0.5 + behind * 2), says: leanSays(push, lagOn) };
    case "pushing": return { value: clamp01(0.5 - behind * 2), says: leanSays(push, lagOn) };
    case "busy": return { value: clamp01(perBar / 32), says: `${Math.round(perBar)} hits a bar` };
    case "sparse": return { value: 1 - clamp01(perBar / 32), says: `${Math.round(perBar)} hits a bar` };
    default: return null;
  }
}

/** The lean in words: the snare against the kick and hats, and the kick and cymbals against the beat when they're off it. */
function leanSays(push: number, lagOn: number): string {
  const snare = Math.abs(push) < 0.005 ? "the snare with the kick and hats" : `the snare ${push < 0 ? "behind" : "ahead of"} the kick and hats by ${pct(Math.abs(push))} of a sixteenth`;
  return Math.abs(lagOn) < 0.02 ? snare : `${snare}, the kick and cymbals ${pct(Math.abs(lagOn))} of a sixteenth ${lagOn > 0 ? "behind" : "ahead of"} the beat`;
}

// ── Progressions ────────────────────────────────────────────────────────────

const has = (c: ChordLite, i: number) => c.pcs.map(mod12).includes(mod12(c.rootPc + i));
const isMajorTriad = (c: ChordLite) => has(c, 4) && has(c, 7);
const isMinorTriad = (c: ChordLite) => has(c, 3) && has(c, 7) && !has(c, 4);
const isDominant = (c: ChordLite) => has(c, 4) && has(c, 10);

function chordMeasure(id: string, chords: readonly ChordLite[], key: Key): Measured | null {
  if (!chords.length) return null;
  const sc = scaleOf(key), par = scaleOf(parallel(key));
  const outside = chords.filter((c) => c.pcs.some((p) => !sc.has(mod12(p))));
  const borrowed = outside.filter((c) => c.pcs.every((p) => par.has(mod12(p))));
  const name = key.minor ? "minor" : "major";
  switch (id) {
    case "modal interchange": return { value: clamp01(borrowed.length / chords.length * 2), says: `${borrowed.length} of ${chords.length} chords borrowed from the parallel ${key.minor ? "major" : "minor"}` };
    case "chromatic": { const pcs = chords.flatMap((c) => c.pcs); const o = pcs.filter((p) => !sc.has(mod12(p))).length / pcs.length; return { value: clamp01(o * 3), says: `${pct(o)} of chord notes outside the ${name} key` }; }
    case "diatonic": return { value: 1 - outside.length / chords.length, says: `${chords.length - outside.length} of ${chords.length} chords in the key` };
    case "Neapolitan": { const n = chords.filter((c) => mod12(c.rootPc - key.tonic) === 1 && isMajorTriad(c)).length; return { value: n ? 1 : 0, says: n ? "a major chord on the lowered second degree" : "no Neapolitan chord" }; }
    case "augmented sixth": { const n = chords.filter((c) => { const rel = c.pcs.map((p) => mod12(p - key.tonic)); return rel.includes(8) && rel.includes(6); }).length; return { value: n ? 1 : 0, says: n ? "a chord with the lowered 6th and raised 4th together" : "no augmented sixth chord" }; }
    case "chromatic mediant": {
      let n = 0;
      for (let i = 1; i < chords.length; i++) {
        const a = chords[i - 1]!, b = chords[i]!, d = mod12(b.rootPc - a.rootPc);
        const triads = (isMajorTriad(a) || isMinorTriad(a)) && (isMajorTriad(b) || isMinorTriad(b));
        const shared = a.pcs.filter((p) => b.pcs.map(mod12).includes(mod12(p))).length;
        if (triads && [3, 4, 8, 9].includes(d) && shared <= 1) n++;
      }
      return { value: clamp01(n / Math.max(1, chords.length - 1) * 3), says: `${n} move${n === 1 ? "" : "s"} by a third to a chord sharing at most one note` };
    }
    case "altered dominant": { const n = chords.filter((c) => isDominant(c) && (has(c, 6) || has(c, 8) || has(c, 1) || has(c, 3))).length; return { value: clamp01(n / chords.length * 3), says: `${n} dominant chord${n === 1 ? "" : "s"} with a raised or lowered 5th or 9th` }; }
    case "equal division of the octave": {
      const moves = chords.slice(1).map((c, i) => mod12(c.rootPc - chords[i]!.rootPc)).filter((d) => d);
      const even = moves.filter((d) => d === 3 || d === 4 || d === 8 || d === 9).length;
      return { value: moves.length >= 2 ? clamp01(even / moves.length) : 0, says: `${even} of ${moves.length} root moves by thirds` };
    }
    case "resolved": { const last = chords[chords.length - 1]!; const home = last.rootPc === key.tonic; return { value: home ? 1 : 0, says: home ? "ends on the home chord" : "ends away from home" }; }
    case "unresolved": { const last = chords[chords.length - 1]!; const home = last.rootPc === key.tonic; return { value: home ? 0 : 1, says: home ? "ends home" : "ends away from the home chord" }; }
    default: return null;
  }
}

/** The terms each kind of material can be measured for. */
export const MEASURED_TERMS: Readonly<Record<MeasureOf, readonly string[]>> = {
  line: ["stepwise", "leapy", "chromatic", "diatonic", "syncopated", "swung", "straight", "resolved", "unresolved", "circling", "busy", "sparse"],
  groove: ["syncopated", "swung", "straight", "tight", "loose", "laid back", "pushing", "busy", "sparse"],
  chords: ["modal interchange", "chromatic", "diatonic", "Neapolitan", "augmented sixth", "chromatic mediant", "altered dominant", "equal division of the octave", "resolved", "unresolved"],
};

/** Whether a term can be measured on a kind of material. */
export const measurable = (id: string, of: MeasureOf): boolean => MEASURED_TERMS[of].includes(id);

export function measureLine(id: string, line: readonly LineNote[], key: Key): Measured | null { return lineMeasure(id, line, key); }
export function measureGroove(id: string, g: { hits: readonly DrumHit[]; bars: number; settings?: { feel: number } }): Measured | null { return grooveMeasure(id, g); }
export function measureChords(id: string, chords: readonly ChordLite[], key: Key): Measured | null { return chordMeasure(id, chords, key); }

/**
 * How far a musicker's use of a word agrees with its measure: Spearman's rank
 * correlation between each item's standing for the word (from answers) and
 * its measure, over the items said of. Null with fewer than four.
 */
export function agreement(standings: ReadonlyArray<{ id: string; score: number }>, measureOf: (id: string) => number | null): { r: number; n: number } | null {
  const rows = standings.map((s) => [s.score, measureOf(s.id)] as const).filter((x): x is readonly [number, number] => x[1] !== null);
  if (rows.length < 4) return null;
  const rank = (xs: number[]) => { const o = xs.map((x, i) => [x, i] as const).sort((a, b) => a[0] - b[0]); const r = new Array<number>(xs.length); for (let i = 0; i < o.length;) { let j = i; while (j + 1 < o.length && o[j + 1]![0] === o[i]![0]) j++; for (let k = i; k <= j; k++) r[o[k]![1]] = (i + j) / 2; i = j + 1; } return r; };
  const a = rank(rows.map((x) => x[0])), b = rank(rows.map((x) => x[1]));
  const ma = mean(a), mb = mean(b);
  let c = 0, va = 0, vb = 0;
  for (let i = 0; i < a.length; i++) { c += (a[i]! - ma) * (b[i]! - mb); va += (a[i]! - ma) ** 2; vb += (b[i]! - mb) ** 2; }
  return { r: va > 0 && vb > 0 ? Math.round((c / Math.sqrt(va * vb)) * 100) / 100 : 0, n: rows.length };
}
