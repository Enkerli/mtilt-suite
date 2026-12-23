/**
 * Patterns that morph and evolve: drum grooves, basslines, lead lines, keys
 * parts and whole arrangements, the same way Menagerie (packages/menagerie)
 * morphs and breeds sounds.
 *
 * A pattern is a part's notes on a grid of sixteenths (fractional, so the
 * push and pull of a played groove survives), with where it came from. The
 * same rule as sounds and Fieldwork: a pattern made only from public-domain
 * or CC0 material with its evidence is open; anything else is private, and a
 * private parent makes a private child.
 *
 * Morphing, part by part:
 * - **Drums** (after Mutable Instruments' Grids and Vogl and Knees's drum
 *   pattern interpolation): each kit piece's hits are strengths on the grid;
 *   the morph blends the strengths and keeps as many hits as the blend of the
 *   two densities, the strongest first, so a sparse groove thickens into a
 *   busy one without a jump.
 * - **Lines** (bass, lead): the two lines are aligned note to note (an edit
 *   alignment on onset and pitch); paired notes glide in time and pitch and
 *   land on the pitches the two lines use; a note only one line has leaves
 *   (or arrives) by its weight in the bar: weak notes leave first and strong
 *   ones arrive first, so the skeleton holds while the ornaments change.
 * - **Keys**: chords aligned by onset, voices moved by rank.
 * - **Arrangements**: every part morphs, each at its own amount if wanted,
 *   and the band's bar plan (accent masks for kick, snare, bass and keys)
 *   comes out of the result, so the band (band.ts) can follow a morph.
 *
 * Evolving: mutations a musicker would make (move a note to its neighbour in
 * the scale, push a note a sixteenth, split or join notes, an octave jump,
 * repeat a motif, add or drop a ghost note), crossover bar by bar (lines) or
 * kit piece by kit piece (drums), and a next generation from star ratings
 * weighed as Fieldwork's are. A pattern map blends four patterns at the
 * corners of a square, as vector synthesis blends four sounds.
 *
 * Analysis sits beside every result (density, syncopation, leaps, range,
 * repeats) so morphs can be compared side by side, as Alex asked.
 */

export type PartKind = "drums" | "bass" | "lead" | "keys";
export interface PEvent { on: number; dur: number; vel: number; pitch: number }
export interface PSource { name: string; licence?: string; route: "open" | "private"; evidence?: string }
export interface Pattern {
  kind: PartKind;
  /** Sixteenths a bar (16 in 4/4, 12 in 6/8 or 12/8 as sixteenths of three eighths… left to the caller). */
  steps: number;
  bars: number;
  events: PEvent[];
  name?: string;
  route?: "open" | "private";
  sources?: PSource[];
  lineage?: { op: string; parents: string[]; amount?: number };
}

export interface TickNote { pitch: number; start: number; dur: number; vel: number; channel?: number }

const OPEN = new Set(["CC0-1.0", "PDM-1.0", "public-domain"]);
const clamp = (x: number, lo: number, hi: number) => (x < lo ? lo : x > hi ? hi : x);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mod = (n: number, m: number) => ((n % m) + m) % m;

/** A seeded random source (xorshift32), 0 to 1. */
export function rngOf(seed = 1): () => number {
  let s = (seed >>> 0) || 0x9e3779b9;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

// ── In and out ──────────────────────────────────────────────────────────────

export function sourceRoute(s: Omit<PSource, "route"> & { route?: PSource["route"] }): PSource["route"] {
  return s.route ?? (s.licence && OPEN.has(s.licence) && s.evidence ? "open" : "private");
}
export function inheritRoute(parents: readonly Pattern[]): Pick<Pattern, "route" | "sources"> {
  const seen = new Set<string>(), sources: PSource[] = [];
  for (const p of parents) for (const s of p.sources ?? []) if (!seen.has(s.name)) { seen.add(s.name); sources.push(s); }
  return { route: parents.every((p) => (p.route ?? "private") === "open") ? "open" : "private", sources };
}

/** A part from notes in ticks (tpq to a quarter). */
export function patternFromNotes(notes: readonly TickNote[], { tpq, kind, steps = 16, bars, name, sources = [] }: { tpq: number; kind: PartKind; steps?: number; bars?: number; name?: string; sources?: Array<Omit<PSource, "route"> & { route?: PSource["route"] }> }): Pattern {
  const sixteenth = tpq / 4;
  const events = notes.map((n) => ({ on: n.start / sixteenth, dur: Math.max(0.25, n.dur / sixteenth), vel: clamp(n.vel / 127, 0, 1), pitch: n.pitch })).sort((a, b) => a.on - b.on || a.pitch - b.pitch);
  const last = events.reduce((m, e) => Math.max(m, e.on), 0);
  const srcs = sources.map((s) => ({ ...s, route: sourceRoute(s) }));
  return { kind, steps, bars: bars ?? Math.max(1, Math.ceil((last + 0.5) / steps)), events, ...(name ? { name } : {}), route: srcs.length && srcs.every((s) => s.route === "open") ? "open" : "private", sources: srcs };
}

export function notesFromPattern(p: Pattern, { tpq = 480, channel }: { tpq?: number; channel?: number } = {}): TickNote[] {
  const s = tpq / 4;
  return p.events.map((e) => ({ pitch: e.pitch, start: Math.max(0, Math.round(e.on * s)), dur: Math.max(1, Math.round(e.dur * s)), vel: clamp(Math.round(e.vel * 127), 1, 127), ...(channel !== undefined ? { channel } : {}) }));
}

/** How strong a place in the bar is: 1 on the downbeat, then beats, eighths, sixteenths (4/4 on sixteenths). */
export function weightAt(on: number, steps = 16): number {
  const s = mod(Math.round(on), steps);
  if (s === 0) return 1;
  if (steps % 4 === 0 && s % (steps / 2) === 0) return 0.85;
  if (s % 4 === 0) return 0.7;
  if (s % 2 === 0) return 0.45;
  return 0.25;
}

// ── Analysis ────────────────────────────────────────────────────────────────

export interface PatternAnalysis {
  notes: number;
  /** Notes (hits) per beat. */
  density: number;
  /** Share of onsets off the beat that hold over the next beat or have nothing on it. */
  syncopation: number;
  /** Average move between notes in semitones (lines), and the share of moves of 5 or more. */
  meanMove: number;
  bigLeaps: number;
  range: number;
  /** Share of moves that repeat the note before. */
  repeats: number;
  /** Mean distance from the grid, in sixteenths: the push and pull. */
  push: number;
}

export function analyzePattern(p: Pattern): PatternAnalysis {
  const ev = p.events, n = ev.length, beats = Math.max(1, (p.bars * p.steps) / 4);
  if (!n) return { notes: 0, density: 0, syncopation: 0, meanMove: 0, bigLeaps: 0, range: 0, repeats: 0, push: 0 };
  const onsets = new Set(ev.map((e) => Math.round(e.on)));
  let sync = 0;
  for (const e of ev) {
    const s = Math.round(e.on);
    if (mod(s, 4) === 0) continue;
    const nextBeat = s + (4 - mod(s, 4));
    if (e.on + e.dur > nextBeat || !onsets.has(nextBeat)) sync++;
  }
  let move = 0, big = 0, rep = 0, moves = 0;
  if (p.kind !== "drums") {
    const line = topLine(ev);
    for (let i = 1; i < line.length; i++) { const d = Math.abs(line[i]!.pitch - line[i - 1]!.pitch); move += d; if (d >= 5) big++; if (d === 0) rep++; moves++; }
  }
  const ps = ev.map((e) => e.pitch);
  return {
    notes: n, density: n / beats, syncopation: sync / n,
    meanMove: moves ? move / moves : 0, bigLeaps: moves ? big / moves : 0,
    range: p.kind === "drums" ? 0 : Math.max(...ps) - Math.min(...ps), repeats: moves ? rep / moves : 0,
    push: ev.reduce((s, e) => s + Math.abs(e.on - Math.round(e.on)), 0) / n,
  };
}

/** The highest note at each onset: a keys part read as its top line. */
function topLine(ev: readonly PEvent[]): PEvent[] {
  const by = new Map<number, PEvent>();
  for (const e of ev) { const k = Math.round(e.on * 4); const x = by.get(k); if (!x || e.pitch > x.pitch) by.set(k, e); }
  return [...by.values()].sort((a, b) => a.on - b.on);
}

export function describePattern(a: PatternAnalysis): string {
  return `${a.notes} notes, ${a.density.toFixed(1)} a beat, ${Math.round(a.syncopation * 100)}% syncopated` +
    (a.range ? `, moves ${a.meanMove.toFixed(1)} semitones on average (${Math.round(a.bigLeaps * 100)}% leaps), range ${a.range}` : "") +
    (a.push > 0.02 ? `, ${(a.push * 100).toFixed(0)}% of a sixteenth off the grid` : "");
}

// ── Morphing ────────────────────────────────────────────────────────────────

const total = (p: Pattern) => p.bars * p.steps;

/** Drums: strengths blended per kit piece and step, as many hits kept as the blended density, strongest first. */
export function morphDrums(a: Pattern, b: Pattern, t: number): Pattern {
  const len = Math.max(total(a), total(b));
  type Cell = { pitch: number; step: number; va: number; vb: number; offA: number | null; offB: number | null; durA: number; durB: number };
  const cells = new Map<string, Cell>();
  const add = (p: Pattern, side: "a" | "b") => {
    for (const e of p.events) {
      const step = mod(Math.round(e.on), len), key = `${e.pitch}:${step}`;
      const c = cells.get(key) ?? { pitch: e.pitch, step, va: 0, vb: 0, offA: null, offB: null, durA: 1, durB: 1 };
      if (side === "a") { c.va = Math.max(c.va, e.vel); c.offA = e.on - Math.round(e.on); c.durA = e.dur; }
      else { c.vb = Math.max(c.vb, e.vel); c.offB = e.on - Math.round(e.on); c.durB = e.dur; }
      cells.set(key, c);
    }
  };
  // a shorter pattern repeats to the longer one's length
  const tile = (p: Pattern): Pattern => total(p) >= len ? p : { ...p, events: Array.from({ length: Math.ceil(len / total(p)) }, (_, k) => p.events.map((e) => ({ ...e, on: e.on + k * total(p) }))).flat().filter((e) => e.on < len) };
  add(tile(a), "a"); add(tile(b), "b");
  const count = Math.round(lerp(tile(a).events.length, tile(b).events.length, t));
  const ranked = [...cells.values()].map((c) => ({ c, s: lerp(c.va, c.vb, t) + 0.001 * weightAt(c.step, a.steps) })).filter((x) => x.s > 0.001).sort((x, y) => y.s - x.s).slice(0, count);
  const events = ranked.map(({ c }) => {
    const vel = c.va && c.vb ? lerp(c.va, c.vb, t) : (c.va || c.vb) * (0.75 + 0.25 * (c.va ? 1 - t : t));
    const off = lerp(c.offA ?? c.offB ?? 0, c.offB ?? c.offA ?? 0, t);
    return { on: c.step + off, dur: lerp(c.durA, c.durB, t), vel: clamp(vel, 0.05, 1), pitch: c.pitch };
  }).sort((x, y) => x.on - y.on || x.pitch - y.pitch);
  return { kind: "drums", steps: a.steps, bars: Math.round(len / a.steps), events };
}

/** The pitch classes two lines use, most used first. */
function pitchSet(...ps: Pattern[]): number[] {
  const count = new Array(12).fill(0) as number[];
  for (const p of ps) for (const e of p.events) count[mod(e.pitch, 12)]! += e.dur;
  return count.map((c, pc) => [c, pc] as const).filter(([c]) => c > 0).sort((x, y) => y[0] - x[0]).map(([, pc]) => pc);
}
/** The nearest pitch whose class is in the set (ties go up when rising, down when falling). */
export function snapPitch(x: number, pcs: readonly number[], dir = 0): number {
  if (!pcs.length) return Math.round(x);
  let best = Math.round(x), bd = Infinity;
  for (let p = Math.floor(x) - 6; p <= Math.ceil(x) + 6; p++) {
    if (!pcs.includes(mod(p, 12))) continue;
    const d = Math.abs(p - x) + (dir && Math.sign(p - x) !== Math.sign(dir) ? 0.01 : 0);
    if (d < bd) { bd = d; best = p; }
  }
  return best;
}

/** An edit alignment of two lines on onset and pitch: pairs, and notes only one line has. */
export function alignLines(a: readonly PEvent[], b: readonly PEvent[], len: number): Array<[number | null, number | null]> {
  const n = a.length, m = b.length, skip = 2.2;
  const cost = (i: number, j: number) => {
    const d = Math.abs(a[i]!.on - b[j]!.on), wrap = Math.min(d, len - d);
    return wrap * 0.6 + Math.abs(a[i]!.pitch - b[j]!.pitch) * 0.12;
  };
  const D = Array.from({ length: n + 1 }, () => new Float64Array(m + 1));
  for (let i = 1; i <= n; i++) D[i]![0] = i * skip;
  for (let j = 1; j <= m; j++) D[0]![j] = j * skip;
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) D[i]![j] = Math.min(D[i - 1]![j - 1]! + cost(i - 1, j - 1), D[i - 1]![j]! + skip, D[i]![j - 1]! + skip);
  const out: Array<[number | null, number | null]> = [];
  let i = n, j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && Math.abs(D[i]![j]! - (D[i - 1]![j - 1]! + cost(i - 1, j - 1))) < 1e-9) { out.push([i - 1, j - 1]); i--; j--; }
    else if (i > 0 && Math.abs(D[i]![j]! - (D[i - 1]![j]! + skip)) < 1e-9) { out.push([i - 1, null]); i--; }
    else { out.push([null, j - 1]); j--; }
  }
  return out.reverse();
}

/** Lines (bass, lead): paired notes glide in time and pitch; unpaired ones leave or arrive by their weight in the bar. */
export function morphLines(a: Pattern, b: Pattern, t: number): Pattern {
  const len = Math.max(total(a), total(b));
  const la = topLine(a.events), lb = topLine(b.events), pcs = pitchSet(a, b);
  const events: PEvent[] = [];
  for (const [i, j] of alignLines(la, lb, len)) {
    if (i !== null && j !== null) {
      const x = la[i]!, y = lb[j]!, raw = lerp(x.pitch, y.pitch, t);
      events.push({ on: lerp(x.on, y.on, t), dur: lerp(x.dur, y.dur, t), vel: lerp(x.vel, y.vel, t), pitch: t <= 0 ? x.pitch : t >= 1 ? y.pitch : snapPitch(raw, pcs, y.pitch - x.pitch) });
    } else if (i !== null) {
      const x = la[i]!, stays = 0.2 + 0.6 * weightAt(x.on, a.steps);
      if (t < stays) events.push({ ...x });
    } else if (j !== null) {
      const y = lb[j]!, arrives = 1 - (0.2 + 0.6 * weightAt(y.on, b.steps));
      if (t >= arrives) events.push({ ...y });
    }
  }
  events.sort((x, y) => x.on - y.on);
  // one line at a time: a note ends where the next begins
  for (let k = 0; k + 1 < events.length; k++) events[k]!.dur = Math.max(0.25, Math.min(events[k]!.dur, events[k + 1]!.on - events[k]!.on));
  return { kind: a.kind, steps: a.steps, bars: Math.round(len / a.steps), events };
}

/** Keys: chords aligned by onset; voices moved by rank, extra voices leave or arrive. */
export function morphChords(a: Pattern, b: Pattern, t: number): Pattern {
  const len = Math.max(total(a), total(b)), pcs = pitchSet(a, b);
  const group = (p: Pattern) => { const m = new Map<number, PEvent[]>(); for (const e of p.events) { const k = Math.round(e.on * 2) / 2; m.set(k, [...(m.get(k) ?? []), e]); } return [...m.entries()].sort((x, y) => x[0] - y[0]).map(([on, es]) => ({ on, es: es.sort((x, y) => x.pitch - y.pitch), top: Math.max(...es.map((e) => e.pitch)) })); };
  const ga = group(a), gb = group(b);
  const asLine = (g: typeof ga): PEvent[] => g.map((c) => ({ on: c.on, dur: 1, vel: 1, pitch: c.top }));
  const events: PEvent[] = [];
  for (const [i, j] of alignLines(asLine(ga), asLine(gb), len)) {
    if (i !== null && j !== null) {
      const x = ga[i]!, y = gb[j]!, n = Math.max(x.es.length, y.es.length), on = lerp(x.on, y.on, t);
      for (let v = 0; v < n; v++) {
        const ex = x.es[Math.round((v * (x.es.length - 1)) / Math.max(1, n - 1))]!, ey = y.es[Math.round((v * (y.es.length - 1)) / Math.max(1, n - 1))]!;
        events.push({ on, dur: lerp(ex.dur, ey.dur, t), vel: lerp(ex.vel, ey.vel, t), pitch: t <= 0 ? ex.pitch : t >= 1 ? ey.pitch : snapPitch(lerp(ex.pitch, ey.pitch, t), pcs) });
      }
    } else if (i !== null) { if (t < 0.2 + 0.6 * weightAt(ga[i]!.on, a.steps)) events.push(...ga[i]!.es.map((e) => ({ ...e }))); }
    else if (j !== null) { if (t >= 0.8 - 0.6 * weightAt(gb[j]!.on, b.steps)) events.push(...gb[j]!.es.map((e) => ({ ...e }))); }
  }
  // the same pitch twice at one onset counts once
  const seen = new Set<string>();
  const uniq = events.filter((e) => { const k = `${Math.round(e.on * 8)}:${e.pitch}`; if (seen.has(k)) return false; seen.add(k); return true; });
  return { kind: "keys", steps: a.steps, bars: Math.round(len / a.steps), events: uniq.sort((x, y) => x.on - y.on || x.pitch - y.pitch) };
}

/** Any part partway (t from 0 to 1) from a to b, with its provenance and analysis. */
export function morphPattern(a: Pattern, b: Pattern, t: number): Pattern {
  t = clamp(t, 0, 1);
  const m = a.kind === "drums" ? morphDrums(a, b, t) : a.kind === "keys" ? morphChords(a, b, t) : morphLines(a, b, t);
  return { ...m, name: `${a.name ?? "a"} → ${b.name ?? "b"} ${Math.round(t * 100)}%`, ...inheritRoute([a, b]), lineage: { op: "morphed", parents: [a.name ?? "a", b.name ?? "b"], amount: t } };
}

/** Side by side: the morph at evenly spaced steps, each with its analysis. */
export function morphSteps(a: Pattern, b: Pattern, steps = 5): Array<{ t: number; pattern: Pattern; analysis: PatternAnalysis }> {
  return Array.from({ length: steps }, (_, i) => {
    const t = steps === 1 ? 0.5 : i / (steps - 1), pattern = morphPattern(a, b, t);
    return { t, pattern, analysis: analyzePattern(pattern) };
  });
}

/** Four patterns at the corners of a square, blended at (x, y): a vector synth for patterns. */
export function patternMap(corners: [Pattern, Pattern, Pattern, Pattern], x: number, y: number): Pattern {
  const top = morphPattern(corners[0], corners[1], x), bottom = morphPattern(corners[2], corners[3], x);
  return { ...morphPattern(top, bottom, y), name: `map (${x.toFixed(2)}, ${y.toFixed(2)})`, ...inheritRoute(corners) };
}

// ── Arrangements ────────────────────────────────────────────────────────────

export interface Arrangement { parts: Pattern[]; name?: string }
/** Channels as the band and GloriArp use them (1-based): drums 10, bass 2, keys 3, lead 1. */
export const PART_CHANNELS: Record<PartKind, number> = { drums: 10, bass: 2, keys: 3, lead: 1 };

export function arrangementFromNotes(notes: readonly TickNote[], { tpq, name, sources = [], kinds = { 10: "drums", 2: "bass", 3: "keys", 1: "lead" } }: { tpq: number; name?: string; sources?: Array<Omit<PSource, "route"> & { route?: PSource["route"] }>; kinds?: Record<number, PartKind> }): Arrangement {
  const by = new Map<number, TickNote[]>();
  for (const n of notes) { const ch = (n.channel ?? 0) + 1; by.set(ch, [...(by.get(ch) ?? []), n]); }
  const last = notes.reduce((m, n) => Math.max(m, n.start), 0), bars = Math.max(1, Math.ceil((last + 1) / (tpq * 4)));
  const parts = [...by.entries()].map(([ch, ns]) => patternFromNotes(ns, { tpq, kind: kinds[ch] ?? "lead", bars, name: `${name ?? "part"} ch${ch}`, sources }));
  return { parts, ...(name ? { name } : {}) };
}

/** Every part morphed, each at its own amount if `amounts` names it. Parts only one side has fade by the same rule as notes. */
export function morphArrangement(a: Arrangement, b: Arrangement, t: number, amounts: Partial<Record<PartKind, number>> = {}): Arrangement {
  const parts: Pattern[] = [];
  const kinds = new Set([...a.parts, ...b.parts].map((p) => p.kind));
  for (const k of kinds) {
    const pa = a.parts.find((p) => p.kind === k), pb = b.parts.find((p) => p.kind === k), u = amounts[k] ?? t;
    if (pa && pb) parts.push(morphPattern(pa, pb, u));
    else if (pa && u < 0.5) parts.push(pa);
    else if (pb && u >= 0.5) parts.push(pb);
  }
  return { parts, name: `${a.name ?? "a"} → ${b.name ?? "b"} ${Math.round(t * 100)}%` };
}

/** The band's accent masks for one bar of an arrangement (bit i = step i), so a bar plan can follow it. */
export function accentMasks(arr: Arrangement, bar: number): { kick: number; snare: number; bass: number; keys: number } {
  const mask = (p: Pattern | undefined, keep: (e: PEvent) => boolean) => {
    if (!p) return 0;
    let m = 0; const seen = new Set<number>();
    for (const e of p.events) { const s = Math.round(e.on) - bar * p.steps; if (s < 0 || s >= p.steps || !keep(e) || seen.has(s)) continue; seen.add(s); m += 2 ** s; }
    return m;
  };
  const drums = arr.parts.find((p) => p.kind === "drums");
  return {
    kick: mask(drums, (e) => e.pitch === 35 || e.pitch === 36), snare: mask(drums, (e) => e.pitch === 38 || e.pitch === 40 || e.pitch === 37),
    bass: mask(arr.parts.find((p) => p.kind === "bass"), () => true), keys: mask(arr.parts.find((p) => p.kind === "keys"), () => true),
  };
}

// ── Evolving ────────────────────────────────────────────────────────────────

/** A mutation a musicker might make, chosen at random. Returns a new pattern. */
export function mutatePattern(p: Pattern, { amount = 0.15, rng = rngOf(1) }: { amount?: number; rng?: () => number } = {}): Pattern {
  const ev = p.events.map((e) => ({ ...e })), len = total(p), pcs = pitchSet(p);
  const changes = Math.max(1, Math.round(amount * Math.max(4, ev.length)));
  const pick = () => Math.floor(rng() * ev.length);
  for (let c = 0; c < changes; c++) {
    const r = rng();
    if (p.kind === "drums") {
      if (r < 0.3 && ev.length) { // move a hit a sixteenth
        const e = ev[pick()]!; e.on = mod(Math.round(e.on) + (rng() < 0.5 ? -1 : 1), len) + (e.on - Math.round(e.on));
      } else if (r < 0.55) { // a ghost note on a weak step, on a piece that plays
        const pieces = [...new Set(ev.map((e) => e.pitch))]; if (!pieces.length) continue;
        const step = Math.floor(rng() * len); if (weightAt(step, p.steps) > 0.5) continue;
        ev.push({ on: step, dur: 1, vel: 0.2 + 0.2 * rng(), pitch: pieces[Math.floor(rng() * pieces.length)]! });
      } else if (r < 0.75 && ev.length > 2) { // drop a weak hit
        const weak = ev.map((e, i) => [weightAt(e.on, p.steps) + rng() * 0.3, i] as const).sort((x, y) => x[0] - y[0])[0]!;
        ev.splice(weak[1], 1);
      } else if (ev.length) { // accent or soften
        const e = ev[pick()]!; e.vel = clamp(e.vel + (rng() - 0.5) * 0.5, 0.1, 1);
      }
      continue;
    }
    if (!ev.length) break;
    if (r < 0.3) { // a neighbour in the scale
      const e = ev[pick()]!, i = pcs.length ? pcs.slice().sort((x, y) => x - y) : [mod(e.pitch, 12)];
      const step = rng() < 0.5 ? -1 : 1; let q = e.pitch + step;
      while (!i.includes(mod(q, 12)) && Math.abs(q - e.pitch) < 4) q += step;
      e.pitch = q;
    } else if (r < 0.5) { // push or pull a note a sixteenth
      const k = pick(), e = ev[k]!, d = rng() < 0.5 ? -1 : 1, to = e.on + d;
      if (to >= 0 && to < len && !ev.some((x, j) => j !== k && Math.abs(x.on - to) < 0.5)) e.on = to;
    } else if (r < 0.62) { // split a long note
      const e = ev[pick()]!;
      if (e.dur >= 2) { const half = Math.round(e.dur / 2); ev.push({ ...e, on: e.on + half, dur: e.dur - half, vel: e.vel * 0.85, pitch: snapPitch(e.pitch + (rng() < 0.5 ? -2 : 2), pcs) }); e.dur = half; }
    } else if (r < 0.72 && ev.length > 3) { // join two notes
      const k = Math.floor(rng() * (ev.length - 1)); ev.sort((x, y) => x.on - y.on); const a = ev[k]!, b = ev[k + 1]!; a.dur = b.on + b.dur - a.on; ev.splice(k + 1, 1);
    } else if (r < 0.8) { // an octave jump
      const e = ev[pick()]!; e.pitch += rng() < 0.5 ? -12 : 12;
    } else { // repeat a motif: copy one beat's notes onto another beat (a sequence when moved in pitch)
      const from = Math.floor(rng() * (len / 4)) * 4, to = Math.floor(rng() * (len / 4)) * 4; if (from === to) continue;
      const shift = rng() < 0.5 ? 0 : rng() < 0.5 ? -2 : 2;
      const motif = ev.filter((e) => e.on >= from && e.on < from + 4);
      for (let k = ev.length - 1; k >= 0; k--) if (ev[k]!.on >= to && ev[k]!.on < to + 4) ev.splice(k, 1);
      for (const e of motif) ev.push({ ...e, on: e.on - from + to, pitch: snapPitch(e.pitch + shift, pcs) });
    }
  }
  ev.sort((x, y) => x.on - y.on || x.pitch - y.pitch);
  return { ...p, events: ev, name: `${(p.name ?? "pattern").replace(/ \(varied\)$/, "")} (varied)`, ...inheritRoute([p]), lineage: { op: "mutated", parents: [p.name ?? "pattern"], amount } };
}

/** A child of two parts of one kind: drums kit piece by kit piece, lines and keys bar by bar (half-bar for one-bar patterns). */
export function crossPatterns(a: Pattern, b: Pattern, { rng = rngOf(2) }: { rng?: () => number } = {}): Pattern {
  if (a.kind !== b.kind) throw new Error("cross two parts of one kind");
  let events: PEvent[];
  if (a.kind === "drums") {
    const pieces = new Set([...a.events, ...b.events].map((e) => e.pitch));
    events = [];
    for (const pc of pieces) events.push(...(rng() < 0.5 ? a : b).events.filter((e) => e.pitch === pc).map((e) => ({ ...e })));
  } else {
    const len = Math.max(total(a), total(b)), seg = a.bars > 1 ? a.steps : a.steps / 2;
    events = [];
    for (let s = 0; s < len; s += seg) events.push(...(rng() < 0.5 ? a : b).events.filter((e) => e.on >= s && e.on < s + seg).map((e) => ({ ...e })));
  }
  events.sort((x, y) => x.on - y.on || x.pitch - y.pitch);
  return { kind: a.kind, steps: a.steps, bars: Math.max(a.bars, b.bars), events, name: `${a.name ?? "a"} × ${b.name ?? "b"}`, ...inheritRoute([a, b]), lineage: { op: "bred", parents: [a.name ?? "a", b.name ?? "b"] } };
}

/** Stars weighed as Fieldwork's ratings are: 1★ ≈ 0.19, 3★ = 1, 5★ ≈ 2.15. */
export const starWeight = (stars?: number) => (stars === undefined ? 1 : (clamp(stars, 1, 5) / 3) ** 1.5);

/** The next generation of patterns from rated ones: favourites kept, children bred from the liked, a few mutations. */
export function nextPatterns(rated: ReadonlyArray<{ pattern: Pattern; stars?: number }>, { size = 6, keep = 1, amount = 0.15, seed = 3 }: { size?: number; keep?: number; amount?: number; seed?: number } = {}): Pattern[] {
  const rng = rngOf(seed), pool = rated.map((r) => ({ ...r, w: starWeight(r.stars) })).sort((x, y) => y.w - x.w);
  const sum = pool.reduce((s, r) => s + r.w, 0);
  const pick = () => { let x = rng() * sum; for (const r of pool) { x -= r.w; if (x <= 0) return r; } return pool[0]!; };
  const out = pool.slice(0, keep).map((r) => r.pattern);
  let guard = 0;
  while (out.length < size && guard++ < size * 10) {
    const a = pick(), b = pick();
    const child = a === b || a.pattern.kind !== b.pattern.kind || rng() < 0.3 ? mutatePattern(a.pattern, { amount, rng }) : mutatePattern(crossPatterns(a.pattern, b.pattern, { rng }), { amount: amount / 2, rng });
    if (!out.some((p) => patternDistance(p, child) < 0.02)) out.push(child);
  }
  return out;
}

// ── Distance and archetypes ─────────────────────────────────────────────────

/** How different two parts are, 0 (same) to about 1: rhythm on the grid, and for lines the pitch shape too. */
export function patternDistance(a: Pattern, b: Pattern): number {
  const len = Math.max(total(a), total(b));
  const grid = (p: Pattern) => { const g = new Map<string, number>(); for (const e of p.events) { const k = p.kind === "drums" ? `${e.pitch}:${mod(Math.round(e.on), len)}` : `${mod(Math.round(e.on), len)}`; g.set(k, Math.max(g.get(k) ?? 0, e.vel)); } return g; };
  const ga = grid(a), gb = grid(b), keys = new Set([...ga.keys(), ...gb.keys()]);
  let diff = 0, sum = 0;
  for (const k of keys) { const x = ga.get(k) ?? 0, y = gb.get(k) ?? 0; diff += Math.abs(x - y); sum += Math.max(x, y); }
  const rhythm = sum ? diff / sum : 0;
  if (a.kind === "drums") return rhythm;
  const contour = (p: Pattern) => { const l = topLine(p.events); return l.slice(1).map((e, i) => Math.sign(e.pitch - l[i]!.pitch)); };
  const ca = contour(a), cb = contour(b), n = Math.max(ca.length, cb.length);
  let cd = 0; for (let i = 0; i < n; i++) cd += (ca[i] ?? 0) === (cb[i] ?? 0) ? 0 : 1;
  return 0.6 * rhythm + 0.4 * (n ? cd / n : 0);
}

/**
 * A corpus of parts gathered into k archetypes (k-medoids on patternDistance):
 * the corners a pattern map can start from, each a real pattern from the
 * corpus with its own source and licence.
 */
export function archetypes(parts: readonly Pattern[], k = 4, { seed = 5, rounds = 8 }: { seed?: number; rounds?: number } = {}): Array<{ pattern: Pattern; members: number }> {
  const n = parts.length; if (!n) return [];
  k = Math.min(k, n);
  const rng = rngOf(seed), D = parts.map((p) => parts.map((q) => patternDistance(p, q)));
  // farthest-first start, then swap each medoid for the member that sits most centrally
  const med = [Math.floor(rng() * n)];
  while (med.length < k) { let far = 0, fd = -1; for (let i = 0; i < n; i++) { const d = Math.min(...med.map((m) => D[i]![m]!)); if (d > fd) { fd = d; far = i; } } med.push(far); }
  let assign: number[] = [];
  for (let r = 0; r < rounds; r++) {
    assign = parts.map((_, i) => med.reduce((b, m, j) => (D[i]![m]! < D[i]![med[b]!]! ? j : b), 0));
    for (let j = 0; j < k; j++) {
      const members = assign.map((a, i) => (a === j ? i : -1)).filter((i) => i >= 0);
      if (!members.length) continue;
      med[j] = members.reduce((b, i) => (members.reduce((s, x) => s + D[i]![x]!, 0) < members.reduce((s, x) => s + D[b]![x]!, 0) ? i : b), members[0]!);
    }
  }
  return med.map((m, j) => ({ pattern: parts[m]!, members: assign.filter((a) => a === j).length }));
}
