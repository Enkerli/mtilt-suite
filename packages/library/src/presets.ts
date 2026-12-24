/**
 * Presets in the suite library (docs/LIBRARY_SPEC.md §13, 2026-12-24).
 *
 * A preset is a saved sound: everything an instrument or effect needs to
 * sound that way. Every piece's preset becomes one library item of kind
 * `preset`, its own file carried verbatim as the payload (wrapped, never
 * rewritten): `{ text }` for a file that is text (Vane's .vanepreset XML,
 * Cushion's .cushionpreset), the JSON object as it is (menagerie-preset).
 *
 * Three layers describe an item, each owned by someone different:
 *   - the record (envelope): written once by the piece that saved it;
 *   - the facts (facets): read by the piece from what the preset is, on the
 *     lists below;
 *   - the musicker's words and judgements: tags, rating, favourite, a new
 *     title, written later as change records (changes.ts), from any piece.
 *
 * Saving a preset again writes a NEW item (the library never replaces a
 * file) with the same `presetId` facet and the earlier item in
 * `provenance.derivedFrom`; `latestVersions` shows the newest of each.
 *
 * This module is zero-dependency and browser/node neutral, like the rest of
 * @enkerli/library, so a page, a plugin's page and the CLI read presets the
 * same way.
 */
import { newId, nowIso } from "./index.js";
import type { AppId, FacetValue, LibraryItem, ProvenanceSource } from "./index.js";
import { foldTag } from "./changes.js";
import type { CurrentItem } from "./changes.js";

// ── Controlled lists for preset facets (the authorities) ─────────────────────

/** What plays the preset, as Vane's Sounds list groups them. */
export const PLAYED_BY = ["breath", "touch", "keys", "voice", "audio"] as const;
export type PlayedBy = (typeof PLAYED_BY)[number];

export const VOICES = ["mono", "poly"] as const;
export type Voices = (typeof VOICES)[number];

/** What a sound does in the music, whatever it sounds like (the lexicon's functional terms). */
export const ROLES = ["bass", "lead", "pad", "keys", "texture", "percussion", "effect"] as const;
export type Role = (typeof ROLES)[number];

/** How an item came to be. One list for every kind, so one facet works across the library. */
export const MADE = ["saved", "kept", "matched", "morphed", "bridged", "bred", "mutated", "drifted", "sampled", "learned", "imported", "factory"] as const;
export type Made = (typeof MADE)[number];

/** Open: every source CC0 or public domain, with evidence. Private: anything else. Never loosened. */
export const ROUTES = ["open", "private"] as const;
export type Route = (typeof ROUTES)[number];

/** The reserved tag for "keep it close at hand". A favourite is not a rating. */
export const FAVOURITE_TAG = "favourite";

/** Ratings are 1 to 5 stars everywhere (0 = none), as in the change records. */
export const RATING_MAX = 5;

/**
 * How much a rating weighs when a piece learns or breeds from it: about 0.2
 * at one star, 1 at three, 2.2 at five; no rating weighs 1. Menagerie's
 * breeding and Fieldwork's weighting both use this curve.
 */
export function starWeight(stars: number | null | undefined): number {
  if (stars == null || !Number.isFinite(stars) || stars <= 0) return 1;
  return (Math.max(1, Math.min(RATING_MAX, stars)) / 3) ** 1.5;
}

/** A facet a browser can offer, with its label in plain words and, for a controlled one, its values. */
export interface FacetSpec {
  key: string;
  label: string;
  values?: readonly string[];
}

/**
 * The facets of a preset, in the order a browser offers them. A piece fills
 * the ones it knows; the others are simply absent.
 */
export const PRESET_FACETS: readonly FacetSpec[] = [
  { key: "piece", label: "Piece" },
  { key: "playedBy", label: "Played by", values: PLAYED_BY },
  { key: "voices", label: "Voices", values: VOICES },
  { key: "engine", label: "Engine" },
  { key: "role", label: "Role", values: ROLES },
  { key: "controller", label: "Controller" },
  { key: "tuning", label: "Tuning" },
  { key: "route", label: "Route", values: ROUTES },
  { key: "made", label: "Made by", values: MADE },
];

/** Formats filed as `patch` before presets had their kind (2026-12-24), still read as presets. */
export const LEGACY_PRESET_FORMATS: ReadonlySet<string> = new Set(["menagerie-preset"]);

/** Whether a library item is a preset, old `patch` filings of a known preset format included. */
export function isPresetItem(item: Pick<LibraryItem, "kind" | "format"> | null | undefined): boolean {
  if (!item) return false;
  return item.kind === "preset" || (item.kind === "patch" && LEGACY_PRESET_FORMATS.has(item.format));
}

// ── Writing a preset item ────────────────────────────────────────────────────

export interface PresetInput {
  /** The piece that saved it (an app id). */
  piece: AppId;
  /** The piece's own format name, e.g. "vane-preset", "cushion-preset", "menagerie-preset". */
  format: string;
  formatVersion?: number;
  title: string;
  /** The piece's own file, when it is text (XML, YAML…): carried verbatim as `{ text }`. */
  text?: string;
  /** The file's media type, kept beside `text`. */
  mediaType?: string;
  /** The piece's own preset, when it is a JSON object: carried as it is. */
  payload?: Record<string, unknown>;
  /** Facts the piece reads from the preset (see PRESET_FACETS); anything else on the piece's own terms. */
  facets?: Record<string, FacetValue | null | undefined>;
  /** Tags the piece itself gives (a factory preset's categories). The musicker's own come as change records. */
  tags?: string[];
  /** The stable id of the preset across its versions; a new preset gets this item's id. */
  presetId?: string;
  /** The version this one was saved over, when there was one. */
  previous?: string;
  /** Items it was made from (a matched recording's take, a bred preset's parents), with their role. */
  derivedFrom?: Array<{ id: string; role?: string }>;
  /** Where the sound came from, for a preset modelled on recordings. */
  sources?: ProvenanceSource[];
  /** SPDX licence of this preset. A musicker's own default to CC0-1.0; anything private is NOASSERTION. */
  license?: string;
  /** Private: synced between the musicker's own devices, never sent anywhere else without asking. */
  localOnly?: boolean;
  id?: string;
  savedAt?: string;
  creator?: string;
  generatorVersion?: string;
}

/**
 * A preset as a library item: kind `preset`, the piece's file as the payload,
 * the facts as facets. A private route always means `localOnly: true` and a
 * NOASSERTION licence, whatever else was asked.
 */
export function wrapPresetItem(input: PresetInput): LibraryItem {
  if ((input.text === undefined) === (input.payload === undefined))
    throw new Error("a preset item carries exactly one of text or payload");
  const id = input.id ?? newId();
  const route = input.facets?.route;
  const localOnly = input.localOnly === true || route === "private";
  const facets: Record<string, FacetValue> = { piece: input.piece, presetId: input.presetId ?? id };
  for (const [k, v] of Object.entries(input.facets ?? {})) if (v !== undefined && v !== null && v !== "") facets[k] = v;
  if (localOnly) facets.localOnly = true;
  const payload = input.text !== undefined
    ? { text: input.text, ...(input.mediaType ? { mediaType: input.mediaType } : {}) }
    : input.payload!;
  const derivedFrom = [
    ...(input.previous ? [{ id: input.previous, role: "earlier-version" }] : []),
    ...(input.derivedFrom ?? []),
  ];
  return {
    envelope: "enkerli-library-item",
    envelopeVersion: 1,
    id,
    kind: "preset",
    format: input.format,
    formatVersion: input.formatVersion ?? 1,
    title: input.title.trim() || "Untitled preset",
    creator: input.creator ?? "user",
    app: input.piece,
    savedAt: input.savedAt ?? nowIso(),
    provenance: {
      generator: { app: input.piece, ...(input.generatorVersion ? { version: input.generatorVersion } : {}) },
      ...(derivedFrom.length ? { derivedFrom } : {}),
      ...(input.sources?.length ? { sources: input.sources } : {}),
      license: localOnly ? "NOASSERTION" : (input.license ?? "CC0-1.0"),
    },
    facets,
    ...(input.tags?.length ? { tags: input.tags } : {}),
    payload,
  };
}

/** The piece's own file back out of a preset item: its text, or its JSON object. */
export function presetPayload(item: LibraryItem): { text?: string; json?: Record<string, unknown> } {
  const p = item.payload;
  if (!p) return {};
  if (typeof p.text === "string") return { text: p.text };
  return { json: p };
}

// ── Reading presets for a browser ────────────────────────────────────────────

/** A preset as a browser shows it: flat, with the musicker's judgements applied. */
export interface PresetView {
  id: string;
  presetId: string;
  title: string;
  piece: string;
  savedAt: string;
  tags: string[];
  rating: number;
  favourite: boolean;
  /** How many saved versions there are (latestVersions); 1 when not grouped. */
  versions: number;
  /** The facets as they are, for any facet a browser is configured with. */
  facets: Record<string, FacetValue>;
  item: CurrentItem | LibraryItem;
}

const hasTag = (tags: readonly string[] | undefined, tag: string) =>
  (tags ?? []).some((t) => foldTag(t) === foldTag(tag));

/** Whether an item (with its change records applied) is a favourite. */
export const isFavourite = (item: Pick<LibraryItem, "tags">): boolean => hasTag(item.tags, FAVOURITE_TAG);

/** A preset item as a view; the favourite tag becomes the `favourite` flag and leaves the tag list. */
export function presetView(item: CurrentItem | LibraryItem): PresetView {
  const facets = { ...(item.facets ?? {}) };
  const tags = (item.tags ?? []).filter((t) => foldTag(t) !== foldTag(FAVOURITE_TAG));
  const rating = Number((item as CurrentItem).rating ?? 0) || 0;
  return {
    id: item.id,
    presetId: String(facets.presetId ?? item.id),
    title: item.title,
    piece: String(facets.piece ?? item.app),
    savedAt: item.savedAt,
    tags,
    rating: Math.max(0, Math.min(RATING_MAX, Math.round(rating))),
    favourite: isFavourite(item),
    versions: 1,
    facets,
    item,
  };
}

/**
 * The newest saved version of each preset (same `presetId`), newest first,
 * each with how many versions there are. A title, rating, tags or favourite
 * given to an earlier version carry over to the newest when the newest has
 * none of its own, so a musicker's judgement isn't lost by saving again.
 */
export function latestVersions(views: readonly PresetView[]): PresetView[] {
  const groups = new Map<string, PresetView[]>();
  for (const v of views) {
    const g = groups.get(v.presetId);
    if (g) g.push(v); else groups.set(v.presetId, [v]);
  }
  const out: PresetView[] = [];
  for (const g of groups.values()) {
    g.sort((a, b) => (a.savedAt < b.savedAt ? 1 : a.savedAt > b.savedAt ? -1 : 0));
    const newest = g[0];
    if (!newest) continue;
    const top: PresetView = { ...newest, versions: g.length };
    if (!top.rating) top.rating = g.find((v) => v.rating)?.rating ?? 0;
    if (!top.favourite) top.favourite = g.some((v) => v.favourite);
    if (!top.tags.length) top.tags = g.find((v) => v.tags.length)?.tags ?? [];
    out.push(top);
  }
  return out.sort((a, b) => (a.savedAt < b.savedAt ? 1 : a.savedAt > b.savedAt ? -1 : 0));
}

/** Presets from a list of library items: only presets, as views, newest version of each. */
export function presetViews(items: readonly (CurrentItem | LibraryItem)[], opts: { allVersions?: boolean } = {}): PresetView[] {
  const views = items.filter(isPresetItem).map(presetView);
  return opts.allVersions ? views : latestVersions(views);
}

/** A one-line description of a preset from its facts, in plain words: "WindCore · breath · mono · 12-TET". */
export function presetFactsLine(view: Pick<PresetView, "facets">, keys: readonly string[] = ["engine", "playedBy", "voices", "tuning", "controller"]): string {
  return keys.map((k) => view.facets[k]).filter((v) => v !== undefined && v !== "" && v !== false).map(String).join(" · ");
}

// ── Sets: ordered groups of presets to step through ─────────────────────────

export const PRESET_SET_FORMAT = "mtilt-preset-set";

/** A set as a library item (kind `collection`): an ordered list of preset ids. */
export function wrapPresetSet(input: { title: string; presetIds: string[]; piece: AppId; id?: string; savedAt?: string; previous?: string }): LibraryItem {
  const id = input.id ?? newId();
  return {
    envelope: "enkerli-library-item",
    envelopeVersion: 1,
    id,
    kind: "collection",
    format: PRESET_SET_FORMAT,
    formatVersion: 1,
    title: input.title.trim() || "Set",
    creator: "user",
    app: input.piece,
    savedAt: input.savedAt ?? nowIso(),
    provenance: {
      generator: { app: input.piece },
      ...(input.previous ? { derivedFrom: [{ id: input.previous, role: "earlier-version" }] } : {}),
      license: "CC0-1.0",
    },
    facets: { presets: input.presetIds.length, set: true },
    tags: ["set"],
    payload: { members: input.presetIds.map((pid) => ({ id: pid })) },
  };
}

/** Whether an item is a preset set. */
export const isPresetSet = (item: Pick<LibraryItem, "kind" | "format">): boolean =>
  item.kind === "collection" && item.format === PRESET_SET_FORMAT;

/** A set's preset ids, in order. */
export function presetSetMembers(item: LibraryItem): string[] {
  const m = (item.payload as { members?: unknown } | undefined)?.members;
  return Array.isArray(m) ? m.map((x) => (x && typeof x === "object" ? String((x as { id?: unknown }).id ?? "") : "")).filter(Boolean) : [];
}
