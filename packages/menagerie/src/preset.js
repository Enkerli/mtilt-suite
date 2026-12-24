// SPDX-License-Identifier: CC0-1.0
/**
 * A Menagerie preset: an engine, its settings, and where they came from.
 *
 * "Preset" is the suite's word for any sound setting (a "patch" is a
 * connection, as on a modular). A preset carries its provenance the way a
 * Fieldwork catalogue entry does, because a preset learned from a sound is
 * as open as that sound and no more:
 *
 * - route "open": every source is CC0 or public domain, with its evidence.
 *   The preset is CC0 and may teach the open model.
 * - route "private": anything else (your takes, your plugins' sound, unclear
 *   licences). The preset is NOASSERTION and local only.
 *
 * A private finding never loosens: a preset bred or morphed from an open and
 * a private parent is private. Its lineage says which presets it came from
 * and how (matched, morphed, bred, mutated, drifted), so a family of sounds
 * can be traced back to the recordings that started it.
 */
import { normalizePlay } from "./play.js";
import { fill, renderNotes } from "./engine.js";
import { getEngine } from "./engines/index.js";

export const PRESET_FORMAT = "menagerie-preset";
export const PRESET_V = 1;
export const OPEN_LICENCES = new Set(["CC0-1.0", "PDM-1.0", "public-domain"]);

const newId = () => globalThis.crypto?.randomUUID?.() ?? `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

/**
 * @param {{ engine: string, params: object, name?: string, sources?: Array<{ name: string, licence?: string, route?: string, url?: string, evidence?: string }>,
 *   lineage?: { op: string, parents?: string[], amount?: number, note?: string }, fit?: object, assets?: object, rating?: object }} x
 */
export function makePreset(x) {
  const engine = getEngine(x.engine);
  const sources = (x.sources ?? []).map((s) => ({ ...s, route: s.route ?? (OPEN_LICENCES.has(s.licence) && s.evidence ? "open" : "private") }));
  const open = sources.length > 0 ? sources.every((s) => s.route === "open") : x.route === "open";
  return {
    format: PRESET_FORMAT, v: PRESET_V, id: x.id ?? newId(),
    name: x.name ?? `${engine.name} preset`,
    engine: engine.id, params: fill(engine, x.params),
    route: open ? "open" : "private", licence: open ? "CC0-1.0" : "NOASSERTION", localOnly: !open,
    sources, lineage: x.lineage ?? { op: "made", parents: [] },
    level: x.level ?? levelFor(engine, fill(engine, x.params), x.assets),
    fit: x.fit ?? null, assets: x.assets ?? null, rating: x.rating ?? {},
    // how it plays (play.js), when it says: voices, mode, glide, what pressure and breath do
    ...(x.play ? { play: normalizePlay(x.play) } : {}),
    createdAt: x.createdAt ?? new Date().toISOString(),
  };
}

/**
 * The trim, in dB, that brings a preset to the same loudness as every other:
 * middle C at a firm touch, its first half second at -20 dB RMS. A matched
 * preset only has to sound *like* its target, not as loud, so without this
 * one engine's match can be 40 dB quieter than another's.
 */
export function levelFor(engine, params, assets = null) {
  if (engine.needsStudy && !assets?.study) return 0;
  const sr = 22050, x = renderNotes(engine, params, [{ t: 0, dur: 0.5, n: 60, vel: 0.8 }], { sampleRate: sr, tail: 0, voices: 1, assets, gain: 1 });
  let s = 0; for (let i = 0; i < x.length; i++) s += x[i] * x[i];
  const rms = Math.sqrt(s / Math.max(1, x.length));
  if (!(rms > 1e-6)) return 0;
  return Math.max(-24, Math.min(48, -20 - 20 * Math.log10(rms)));
}

/** A preset's trim as a gain. */
export const levelGain = (preset) => 10 ** ((preset.level ?? 0) / 20);

/** The route and sources a child gets from its parents: private wins; sources are pooled. */
export function inherit(parents) {
  const sources = []; const seen = new Set();
  for (const p of parents) for (const s of p.sources ?? []) { const k = `${s.name}|${s.url ?? ""}`; if (!seen.has(k)) { seen.add(k); sources.push(s); } }
  const route = parents.every((p) => p.route === "open") ? "open" : "private";
  // parents made from nothing but settings (no sources) keep their own route
  if (!sources.length) return { sources, route };
  return { sources: route === "private" ? sources.map((s) => ({ ...s, route: s.route })) : sources, route };
}

/**
 * A preset as a suite library item (LIBRARY_SPEC §13: a `preset` item, format
 * menagerie-preset, app menagerie). Items written before 2026-12-24 say
 * `patch`; @enkerli/library's isPresetItem and unwrapPreset here still read them as presets.
 * extra: { tags, facets } added to the item's own (a bred family's members share a `family` facet).
 */
export function wrapPreset(preset, { savedAt = new Date().toISOString(), tags = [], facets = {} } = {}) {
  const open = preset.route === "open";
  const voices = preset.play?.voices;
  return {
    envelope: "enkerli-library-item", envelopeVersion: 1, id: preset.id,
    kind: "preset", format: PRESET_FORMAT, formatVersion: PRESET_V,
    title: preset.name, creator: "menagerie", app: "menagerie", savedAt,
    provenance: {
      generator: { app: "menagerie", version: "0.1" },
      sources: preset.sources.map((s) => ({ name: s.name, licenseClaim: s.licence ?? "NOASSERTION", licenseStatus: s.route === "open" ? "verified" : "unverified", ...(s.evidence ? { licenseEvidence: s.evidence } : {}) })),
      license: open ? "CC0-1.0" : "NOASSERTION",
    },
    facets: { piece: "menagerie", presetId: preset.id, engine: preset.engine, made: madeFacet(preset.lineage?.op), route: preset.route,
      ...(voices ? { voices: voices > 1 ? "poly" : "mono" } : {}), ...(preset.fit ? { fit: Math.round(preset.fit.distance * 10) / 10 } : {}), ...(open ? {} : { localOnly: true }), ...facets },
    tags: [...new Set(["menagerie", preset.engine, preset.route, ...tags])],
    payload: preset,
  };
}

/** The library's word for how a preset came to be (MADE in @enkerli/library): Menagerie's "made" is "saved". */
function madeFacet(op) {
  return !op || op === "made" ? "saved" : op;
}

/** The preset inside a library item (either kind) or a preset file as it is; null when it is neither. */
export function unwrapPreset(x) {
  if (!x || typeof x !== "object") return null;
  if (x.envelope === "enkerli-library-item") return x.format === PRESET_FORMAT && (x.kind === "preset" || x.kind === "patch") && isPreset(x.payload) ? x.payload : null;
  return isPreset(x) ? x : null;
}

export const isPreset = (x) => x && x.format === PRESET_FORMAT && typeof x.engine === "string" && x.params;
