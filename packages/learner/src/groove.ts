/**
 * Full beats (docs/ECOSYSTEM.md, direction B): Serpe holds one or more voices
 * of the kit with its UPI patterns, and the drum groove model fills the rest
 * around them, a sixteenth at a time. Kept as a **groove**: a `pattern` item
 * of format `mtilt-groove`, one lane per kit piece, which GloriArp plays again
 * and Serpe opens as UPI lanes.
 *
 * Holding a voice needs no retraining: the model reads its own previous step
 * (hits, loudness, timing) as input, so a held voice is simply fed in as if
 * the model had played it, and the other voices answer it. The loop below is
 * `drummodel.ts`'s `playDrums` with that one change, written beside it so the
 * model's own file stays as its task left it.
 *
 * A held pattern's steps are sixteenths, cycling: `x..x..x.` (8 steps) comes
 * round twice a bar, `E(5,16)` once.
 */
import { rng } from "@enkerli/upi";
import { newId, nowIso, type LibraryItem } from "@enkerli/library";
import { MODEL_TPB } from "./cells.js";
import { drumStep, stepVec, type DrumModel, type DrumOptions, type DrumResult, type DrumHit } from "./drummodel.js";
import { loopRhythm } from "./loop.js";
import type { ShapedNote } from "./replay.js";

/** The groove format: a `pattern` item, a lane per kit piece. */
export const GROOVE_FORMAT = "mtilt-groove";
export const GROOVE_V = 1;

/** One kit piece held to a pattern: its name as the model says it ("kick", "snare"…), and the pattern in UPI. */
export interface HeldVoice { voice: string; upi: string; /** Loudness of the held hits, 0–1; the model's own when left out. */ vel?: number }

export interface HoldResult extends DrumResult {
  /** The voices actually held, with their onsets (sixteenths in one cycle) and the cycle's length. */
  held: Array<{ voice: string; index: number; upi: string; onsets: number[]; cycle: number }>;
  /** Patterns that couldn't be read or name no piece of this kit, in words. */
  notices: string[];
}

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));

/** A kit piece's index in the model, by name, forgiving case and a few usual words. */
export function voiceIndex(m: DrumModel, name: string): number {
  const want = name.trim().toLowerCase();
  const alias: Record<string, string> = { bd: "kick", "bass drum": "kick", sd: "snare", hh: "closed hat", hat: "closed hat", "hi-hat": "closed hat", hihat: "closed hat", oh: "open hat", rd: "ride", cr: "crash" };
  return m.spec.voices.indexOf(alias[want] ?? want);
}

/** Beats with some voices held to patterns and the rest from the model. */
export function playDrumsHolding(m: DrumModel, holds: readonly HeldVoice[], opts: DrumOptions = {}): HoldResult {
  const s = m.spec;
  const nv = s.voices.length;
  const notices: string[] = [];
  const held: HoldResult["held"] = [];
  for (const h of holds) {
    const index = voiceIndex(m, h.voice);
    if (index < 0) { notices.push(`“${h.voice}” is no piece of this kit (${s.voices.join(", ")}).`); continue; }
    const r = loopRhythm(h.upi);
    if (r.fellBack) { notices.push(`“${h.upi}” couldn't be read as a pattern, so ${s.voices[index]} isn't held.`); continue; }
    held.push({ voice: s.voices[index]!, index, upi: r.rhythm, onsets: r.onsets, cycle: r.grid });
  }
  const heldVel = new Map(holds.map((h) => [voiceIndex(m, h.voice), h.vel]));

  const bars = clamp(Math.round(opts.bars ?? 4), 1, 16);
  const rounds = clamp(Math.round(opts.rounds ?? 1), 1, 16);
  const styleK = typeof opts.style === "number" ? clamp(Math.round(opts.style), 0, s.styles.length - 1) : Math.max(0, s.styles.indexOf(opts.style ?? s.styles[0]!));
  const busy = clamp(Math.round(opts.busy ?? 1), 0, s.buckets - 1);
  const nudge = clamp(opts.nudge ?? 0, -1, 1);
  const fillEvery = clamp(Math.round(opts.fillEvery ?? 4), 0, 16);
  const feel = clamp(opts.feel ?? 1, 0, 1);
  const temperature = clamp(opts.temperature ?? 1, 0.3, 1.8);
  const seed = Math.round(opts.seed ?? 1);
  const hits: DrumHit[] = [];
  const isHeld = new Map(held.map((h) => [h.index, h]));
  for (let k = 0; k < rounds; k++) {
    const r = rng(seed, k);
    let hs: Float64Array = new Float64Array(m.hidden);
    let ph = new Array<number>(nv).fill(0), pv = ph.slice(), po = ph.slice();
    for (let t = 0; t < bars * s.steps; t++) {
      const bar = Math.floor(t / s.steps);
      const fill = fillEvery > 0 && bar % fillEvery === fillEvery - 1;
      const out = drumStep(m, stepVec(s, ph, pv, po, t, styleK, fill, busy), hs);
      hs = out.h;
      const p = Array.from(out.hit, (l) => 1 / (1 + Math.exp(-(l + 1.5 * nudge) / temperature)));
      const on = p.map((q) => (r() < q ? 1 : 0));
      for (const [v, h] of isHeld) on[v] = h.onsets.includes(t % h.cycle) ? 1 : 0;
      // A hat is open or closed, not both: a held hat wins, else the likelier one.
      if (on[2] && on[3]) on[isHeld.has(2) ? 3 : isHeld.has(3) ? 2 : p[3]! > p[2]! ? 2 : 3] = 0;
      ph = on;
      pv = on.map((x, v) => x * (isHeld.has(v) && heldVel.get(v) !== undefined ? clamp(heldVel.get(v)!, 0, 1) : out.vel[v]!));
      po = on.map((x, v) => x * out.off[v]!);
      for (let v = 0; v < nv; v++) if (on[v]) hits.push({ step: k * bars * s.steps + t, voice: v, vel: pv[v]!, off: po[v]! });
    }
  }
  const ch = opts.channel ?? 10;
  const q = 0.25;
  const notes: ShapedNote[] = hits.map((x) => {
    const at = Math.max(0, (x.step + feel * x.off) * q);
    const vel = clamp(Math.round(127 * (feel * x.vel + (1 - feel) * 0.7)), 1, 127);
    return { pitch: s.gm[x.voice]!, start: Math.round(at * MODEL_TPB), dur: Math.round(MODEL_TPB / 8), vel } as ShapedNote;
  });
  return {
    loop: { lengthQ: bars * rounds * 4, notes: notes.map((n) => ({ start: n.start / MODEL_TPB, len: 1 / 8, pitch: n.pitch, vel: n.vel, ch })) },
    notes, hits, bars: bars * rounds, meter: { numerator: 4, denominator: 4 }, ticksPerBeat: MODEL_TPB,
    settings: { style: s.styles[styleK]!, busy, nudge, fillEvery, feel, temperature, seed },
    held, notices,
  };
}

// ── Grooves in the library ──────────────────────────────────────────────────

/** One lane of a groove: a kit piece, its General MIDI note, its hits, and the same onsets as UPI. */
export interface GrooveLane {
  name: string;
  gm: number;
  /** Sixteenths from the start, loudness 0–1, timing −0.5…0.5 of a sixteenth. */
  hits: Array<{ step: number; vel: number; off: number }>;
  /** The lane's onsets as a binary UPI string, one character a sixteenth, over the whole groove. */
  upi: string;
  /** Held to a pattern (from Serpe, or typed), not drawn by the model. */
  held?: boolean;
  /** The pattern it was held to, as written. */
  heldUpi?: string;
}

/** A groove: sixteenths over 4/4 bars, a lane per kit piece that plays. */
export interface Groove {
  v: number;
  stepsPerBar: number;
  bars: number;
  meter: { numerator: number; denominator: number };
  bpm?: number;
  lanes: GrooveLane[];
  /** What made it: the model, its style and settings. */
  made?: Record<string, string | number>;
}

/** A groove from beats the model played (held voices marked). */
export function grooveOf(r: DrumResult | HoldResult, m: DrumModel, bpm?: number): Groove {
  const s = m.spec;
  const total = r.bars * s.steps;
  const heldAt = new Map(("held" in r ? r.held : []).map((h) => [h.index, h]));
  const lanes: GrooveLane[] = [];
  s.voices.forEach((name, v) => {
    const hits = r.hits.filter((h) => h.voice === v).map((h) => ({ step: h.step, vel: Math.round(h.vel * 1000) / 1000, off: Math.round(h.off * 1000) / 1000 }));
    if (!hits.length) return;
    const on = new Set(hits.map((h) => h.step));
    const upi = Array.from({ length: total }, (_, i) => (on.has(i) ? "1" : "0")).join("");
    const h = heldAt.get(v);
    lanes.push({ name, gm: s.gm[v]!, hits, upi, ...(h ? { held: true, heldUpi: h.upi } : {}) });
  });
  return {
    v: GROOVE_V, stepsPerBar: s.steps, bars: r.bars, meter: r.meter, ...(bpm ? { bpm } : {}), lanes,
    made: { model: m.name, style: r.settings.style, busy: r.settings.busy, fillEvery: r.settings.fillEvery, feel: r.settings.feel, seed: r.settings.seed },
  };
}

export interface WrapGrooveOptions {
  name: string;
  id?: string;
  savedAt?: string;
  derivedFrom?: Array<{ id: string; role: string }>;
  localOnly?: boolean;
}

/** A groove as a `pattern` library item. The Groove MIDI Dataset's model may be shared with its credit, so a groove isn't private unless asked. */
export function wrapGroove(g: Groove, opts: WrapGrooveOptions): LibraryItem {
  const name = opts.name.trim() || "Groove";
  const localOnly = opts.localOnly ?? true;
  const held = g.lanes.filter((l) => l.held).map((l) => l.name);
  return {
    envelope: "enkerli-library-item",
    envelopeVersion: 1,
    id: opts.id ?? newId(),
    kind: "pattern",
    format: GROOVE_FORMAT,
    formatVersion: GROOVE_V,
    title: name,
    app: "gloriarp",
    savedAt: opts.savedAt ?? nowIso(),
    provenance: {
      license: localOnly ? "NOASSERTION" : "CC0-1.0",
      generator: { app: "gloriarp" },
      ...(opts.derivedFrom?.length ? { derivedFrom: opts.derivedFrom } : {}),
    },
    facets: {
      groove: true,
      bars: g.bars,
      meter: `${g.meter.numerator}/${g.meter.denominator}`,
      ...(g.bpm ? { bpm: g.bpm } : {}),
      lanes: g.lanes.map((l) => l.name).join(", "),
      ...(held.length ? { held: held.join(", ") } : {}),
      ...(g.made?.style ? { style: String(g.made.style) } : {}),
      ...(g.made?.model ? { drumModel: String(g.made.model) } : {}),
      hits: g.lanes.reduce((n, l) => n + l.hits.length, 0),
      ...(localOnly ? { localOnly: true } : {}),
    },
    tags: ["groove", "drums", ...(held.length ? ["held"] : []), ...(localOnly ? ["local-only"] : [])],
    payload: g as unknown as Record<string, unknown>,
  };
}

/** Whether a library item is a groove. */
export function isGrooveItem(x: unknown): x is LibraryItem {
  const i = x as Partial<LibraryItem> | null;
  return !!i && i.kind === "pattern" && i.format === GROOVE_FORMAT && !!i.payload;
}

/** A groove read back (an item or a bare groove), checked; throws when it isn't one. */
export function readGroove(x: unknown): Groove {
  const g = (isGrooveItem(x) ? x.payload : x) as Groove;
  if (!g || typeof g !== "object" || !Array.isArray(g.lanes) || !(g.stepsPerBar > 0) || !(g.bars > 0)) throw new Error("not a groove");
  for (const l of g.lanes) {
    if (typeof l.name !== "string" || !Number.isInteger(l.gm) || !Array.isArray(l.hits)) throw new Error("not a groove: a lane is unreadable");
  }
  return g;
}

/** A groove's notes, to play: ticks at `tpb` a quarter, sixteenths moved by their timing as much as `feel` says. */
export function grooveNotes(g: Groove, { tpb = MODEL_TPB, feel = 1 }: { tpb?: number; feel?: number } = {}): Array<{ pitch: number; start: number; dur: number; vel: number }> {
  const stepQ = (4 * g.meter.numerator) / g.meter.denominator / g.stepsPerBar;
  const out: Array<{ pitch: number; start: number; dur: number; vel: number }> = [];
  for (const l of g.lanes) for (const h of l.hits) {
    out.push({
      pitch: l.gm,
      start: Math.max(0, Math.round((h.step + feel * h.off) * stepQ * tpb)),
      dur: Math.max(1, Math.round(tpb / 8)),
      vel: clamp(Math.round(127 * (feel * h.vel + (1 - feel) * 0.7)), 1, 127),
    });
  }
  return out.sort((a, b) => a.start - b.start || a.pitch - b.pitch);
}

/** A Serpe pattern item (kind `pattern`, format `upi`) as the pattern to hold; null for anything else. */
export function heldFromPatternItem(x: unknown, voice: string): HeldVoice | null {
  const i = x as Partial<LibraryItem> | null;
  if (!i || i.kind !== "pattern" || i.format !== "upi") return null;
  const upi = (i.payload as { upi?: unknown } | undefined)?.upi;
  return typeof upi === "string" && upi.trim() ? { voice, upi: upi.trim() } : null;
}
