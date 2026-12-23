/**
 * A musicker's rhythm profile for the band (band.ts): what they taught each
 * part, feel by feel, from MIDI clips they are free to learn from.
 *
 * Ported from Motifs Band 0.3 (CC0). Bass and keys use @enkerli/accompaniment's
 * StyleModel accumulator (the one GloriArp styles use) on rhythm alone: each
 * one-bar grid learns where onsets fall, how loud, how long and how early or
 * late. Middle C stands in for every note (pitches come from the band's own
 * rules), and the strongest strike stands for a chord. Drums learn a beat
 * vocabulary (band.ts's KitVocabulary): the kit patterns seen on each beat,
 * with loudness and timing per step and piece.
 *
 * Learning is incremental: each new active bar is one observation, so a file
 * added twice counts twice. Silent bars are left out; a partial bar with
 * notes counts. Clips must start on a downbeat, in 4/4.
 *
 * A profile is personal: it can reveal a distinctive way of playing,
 * especially from few examples. It is saved to the suite library as a
 * local-only `style-model` item (format `band-rhythm-profile`), never shared
 * unless the musicker says so. Motifs Band's own profiles (`motifs-band/1`)
 * open here too.
 */

import { readSmfNotes } from "@enkerli/midi";
import { createStyleModel, addTake, type StyleModel } from "@enkerli/accompaniment";
import { newId, nowIso, type LibraryItem } from "@enkerli/library";
import { readTimeSignature } from "./ingest.js";
import {
  BAND_STYLES, BAND_BAR, BAND_TPQ, KIT_NOTES, bandSteps,
  type BandProfile, type BandRole, type BandStyle, type BandStyleModels, type KitVocabulary,
} from "./band.js";

export const BAND_PROFILE_FORMAT = "band-rhythm-profile";
export const BAND_PROFILE_V = 1;

/** GM drum notes folded onto the band's small kit (Motifs Band's map). */
const KIT_MAP: Readonly<Record<number, number>> = {
  35: 36, 36: 36, 37: 38, 38: 38, 40: 38, 41: 43, 43: 43, 45: 47, 47: 47, 48: 50, 50: 50,
  46: 46, 42: 42, 44: 44, 49: 49, 55: 49, 57: 49, 52: 49, 51: 51, 59: 51, 53: 51,
};
/** Roland TD kits add a few keys of their own (as the Groove MIDI Dataset's drummers played them). */
const ROLAND_MAP: Readonly<Record<number, number>> = { ...KIT_MAP, 22: 42, 26: 46, 58: 43 };

/** A profile with nothing learned yet. */
export function emptyBandProfile(): BandProfile {
  return { format: "mtilt-band-profile", v: 1, styles: {} };
}

function check(ok: unknown, why: string): asserts ok {
  if (!ok) throw new Error(why);
}

export interface TrainOptions {
  /** Only notes on this channel (1–16); 0 or left out: every channel. For GM drums, 10. */
  channel?: number;
  /** Fold Roland TD keys too (a drum clip recorded on a TD kit). */
  roland?: boolean;
}

/** What one batch of training added. */
export interface TrainResult { hits: number; bars: number }

/**
 * Teach one part from one MIDI file. Throws, changing nothing, when the file
 * isn't 4/4, is too large, or has no usable notes for that part and channel.
 */
export function trainBandProfile(profile: BandProfile, style: BandStyle, role: BandRole, bytes: Uint8Array, opts: TrainOptions = {}): TrainResult {
  check((BAND_STYLES as readonly string[]).includes(style), `“${style}” isn't one of the band's feels (${BAND_STYLES.join(", ")}).`);
  check(role === "kit" || role === "bass" || role === "keys", `“${role}” isn't a part of the band.`);
  check(bytes.byteLength >= 22 && bytes.byteLength <= 4e6, "Use a MIDI file under 4 MB.");
  check(String.fromCharCode(...bytes.slice(0, 4)) === "MThd", "That isn't a MIDI file.");
  const meter = readTimeSignature(bytes);
  check(!meter || (meter.numerator === 4 && meter.denominator === 4), "The band learns from 4/4 clips.");
  const { ticksPerBeat, notes } = readSmfNotes(bytes);
  check(notes.length <= 150000, "That clip is too large.");
  const scale = BAND_TPQ / ticksPerBeat;
  const N = bandSteps(style), step = BAND_BAR / N, kit = role === "kit", map = opts.roland ? ROLAND_MAP : KIT_MAP;
  const channel = opts.channel ?? 0;

  // Each bar's grid: per step, the strongest strike of each note [velocity, offset, duration].
  const bars = new Map<number, Array<Record<number, [number, number, number]>>>();
  let hits = 0;
  for (const o of notes) {
    if (channel && o.channel !== channel) continue;
    const note = kit ? map[o.pitch] : 60;
    if (!note) continue;
    const t = Math.round(o.startTick * scale);
    const z = Math.round(t / step), b = Math.floor(z / N), k = z % N;
    if (!bars.has(b)) bars.set(b, Array.from({ length: N }, () => ({})));
    const cell = bars.get(b)![k]!;
    const v = o.velocity ?? 96;
    if (!cell[note] || v > cell[note]![0]) cell[note] = [v, t - z * step, Math.min(Math.round(o.durationTicks * scale), BAND_BAR)];
    hits++;
  }
  check(hits, "No usable notes. Check the part, the channel and the kit mapping.");

  const pool: BandStyleModels = (profile.styles[style] ??= {});
  if (kit) {
    const data: KitVocabulary = (pool.kit ??= { bars: 0, beats: [{}, {}, {}, {}], stats: {} });
    for (const cells of bars.values()) {
      data.bars++;
      for (let q = 0; q < 4; q++) {
        const key = cells.slice((q * N) / 4, ((q + 1) * N) / 4).map((c) => Object.keys(c).join(".")).join("/");
        data.beats[q]![key] = (data.beats[q]![key] ?? 0) + 1;
      }
      cells.forEach((c, i) => {
        for (const [p, [v, d]] of Object.entries(c)) {
          const a = (data.stats[`${i}-${p}`] ??= [0, 0, 0]);
          a[0]++; a[1] += v; a[2] += d;
        }
      });
    }
  } else {
    const data: StyleModel = (pool[role] ??= createStyleModel({ symbol: "C", rootPc: 0, pcs: [0, 4, 7] }, {
      id: `${style}-${role}`, role: role === "bass" ? "bass" : "comping",
      meter: { numerator: 4, denominator: 4 }, ticksPerBeat: BAND_TPQ, bars: 1, grid: N / 4,
    }));
    for (const cells of bars.values()) {
      const events = cells.flatMap((c, i) => c[60] ? [{ note: 60, onset: i * step + c[60][1], duration: c[60][2], velocity: c[60][0] }] : []);
      addTake(data, { v: 1, id: "rhythm", lengthTicks: BAND_BAR, events, meter: data.meter, ticksPerBeat: BAND_TPQ, role: data.role });
    }
  }
  return { hits, bars: bars.size };
}

/** How many bars each part has learned for a feel. */
export function profileCounts(profile: BandProfile, style: BandStyle): Record<BandRole, number> {
  const p = profile.styles[style] ?? {};
  return { kit: p.kit?.bars ?? 0, bass: p.bass?.takes ?? 0, keys: p.keys?.takes ?? 0 };
}

/**
 * Read a profile and check every part of it: this suite's own, a library item
 * holding one, or Motifs Band's `motifs-band/1` (its "comp" is our "keys").
 * Throws, saying what is wrong, on anything else.
 */
export function readBandProfile(x: unknown): BandProfile {
  const o = x as Record<string, any> | null;
  const raw = o?.format === BAND_PROFILE_FORMAT && o?.payload ? o.payload : o;
  const motifs = raw?.schema === "motifs-band/1";
  check(raw && (motifs || raw.format === "mtilt-band-profile") && raw.styles && typeof raw.styles === "object" && !Array.isArray(raw.styles),
    "This isn't a band profile.");
  check(motifs || raw.v === 1, `Band profile version ${raw.v} isn't one this suite reads.`);
  const out = emptyBandProfile();
  for (const [g, parts] of Object.entries(raw.styles as Record<string, Record<string, any>>)) {
    check((BAND_STYLES as readonly string[]).includes(g) && parts && typeof parts === "object", `Unknown feel “${g}”.`);
    const style = g as BandStyle, N = bandSteps(style);
    const pool: BandStyleModels = (out.styles[style] = {});
    for (const [r0, d] of Object.entries(parts)) {
      const r = r0 === "comp" ? "keys" : r0;
      if (r === "kit") {
        check(Number.isSafeInteger(d?.bars) && d.bars > 0 && Array.isArray(d.beats) && d.beats.length === 4, "A drum part in the profile is unreadable.");
        for (const b of d.beats as Array<Record<string, number>>) {
          let n = 0;
          for (const [key, k] of Object.entries(b)) {
            const cells = key.split("/");
            check(cells.length === N / 4 && cells.every((s) => !s || s.split(".").every((p) => (KIT_NOTES as readonly number[]).includes(+p))) && Number.isSafeInteger(k) && k > 0,
              "A drum beat in the profile is unreadable.");
            n += k;
          }
          check(n === d.bars, "A drum part's beat counts don't add up.");
        }
        for (const a of Object.values(d.stats ?? {}) as unknown[])
          check(Array.isArray(a) && a.length === 3 && a.every(Number.isFinite) && a[0] > 0, "A drum part's timing is unreadable.");
        pool.kit = { bars: d.bars, beats: d.beats, stats: d.stats ?? {} };
      } else {
        check(r === "bass" || r === "keys", `Unknown part “${r0}”.`);
        check(Number.isSafeInteger(d?.takes) && d.takes > 0 && Array.isArray(d.slots) && d.slots.length === N, `The ${r} part in the profile is unreadable.`);
        for (const s of d.slots)
          check(["count", "covered", "velSum", "devSum", "durSum"].every((k) => Number.isFinite(s?.[k])) && s.count >= 0 && s.count <= d.takes && s.covered === d.takes,
            `A step of the ${r} part is unreadable.`);
        pool[r] = d as StyleModel;
      }
    }
  }
  return out;
}

/** A profile as a suite library item: a local-only `style-model`, since it describes how someone plays. */
export function wrapBandProfile(p: BandProfile, opts: { name: string; id?: string; savedAt?: string }): LibraryItem {
  const styles = Object.keys(p.styles);
  const counts = Object.fromEntries(styles.map((s) => [s, profileCounts(p, s as BandStyle)]));
  return {
    envelope: "enkerli-library-item",
    envelopeVersion: 1,
    id: opts.id ?? newId(),
    kind: "style-model",
    format: BAND_PROFILE_FORMAT,
    formatVersion: BAND_PROFILE_V,
    title: opts.name.trim() || "My band profile",
    app: "gloriarp",
    savedAt: opts.savedAt ?? nowIso(),
    provenance: { license: "NOASSERTION", generator: { app: "gloriarp" } },
    facets: {
      band: true, localOnly: true, styles: styles.join(", "),
      bars: Object.values(counts).reduce((n, c) => n + c.kit + c.bass + c.keys, 0),
    },
    tags: ["band", "rhythm-profile", "local-only"],
    payload: p as unknown as Record<string, unknown>,
  };
}

/** Whether a library item holds a band profile. */
export function isBandProfileItem(x: unknown): boolean {
  const i = x as Partial<LibraryItem> | null;
  return !!i && i.kind === "style-model" && i.format === BAND_PROFILE_FORMAT;
}
