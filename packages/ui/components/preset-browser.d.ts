/** The suite's one way to choose a sound (LIBRARY_SPEC §13). See preset-browser.js. */

/** A preset as @enkerli/library's presetView makes it. */
export interface PresetBrowserPreset {
  id: string;
  presetId?: string;
  title: string;
  piece?: string;
  tags?: string[];
  /** 0 to 5 stars. */
  rating?: number;
  favourite?: boolean;
  facets?: Record<string, string | number | boolean>;
  savedAt?: string;
  versions?: number;
}

export interface PresetBrowserFacet {
  key: string;
  label: string;
  /** The facet's controlled values, in the order they are offered. */
  values?: readonly string[];
  /** Plain words for values ("touch" → "touch (MPE)"). */
  labels?: Record<string, string>;
}

/** A lexicon term for a word, as the browser shows it (@enkerli/learner findTerm). */
export interface PresetBrowserTerm { label?: string; fr?: string; gloss?: string; url?: string; near?: string[] }

/** A set: an ordered list of preset ids (presetId when there is one). */
export interface PresetBrowserSet { id: string; title: string; members: string[] }

export type ChooseHow = "move" | "click" | "enter" | "quick" | "step" | "compare" | "compare-end";

export interface PresetBrowserOptions<P extends PresetBrowserPreset = PresetBrowserPreset> {
  presets: P[];
  /** "Presets" unless the piece names it otherwise. */
  title?: string;
  facets?: PresetBrowserFacet[];
  /** Facet keys shown as each preset's facts. */
  factKeys?: string[];
  current?: string | null;
  edited?: boolean;
  sets?: PresetBrowserSet[];
  setId?: string | null;
  recent?: string[];
  sort?: "name" | "recent" | "rating";
  /** Play each preset as the arrows reach it (default true). */
  loadOnMove?: boolean;
  compact?: boolean;
  emptyHint?: string;
  /** Show the list under headings: each preset under its first value of `key`, groups in `order` then by name. */
  groupBy?: { key: string; order?: string[]; labels?: Record<string, string>; other?: string };
  /** More words to offer while adding one (lexicon terms). */
  suggestWords?: string[];
  describeTerm?: (word: string) => PresetBrowserTerm | null;
  onChoose?: (preset: P, info: { how: ChooseHow }) => void;
  onDone?: (preset: P) => void;
  onRate?: (preset: P, stars: number) => void;
  onFavourite?: (preset: P, on: boolean) => void;
  onTags?: (preset: P, change: { add: string[]; remove: string[] }) => void;
  onRecent?: (ids: string[]) => void;
  onSetChoose?: (setId: string | null) => void;
  onNewSet?: (title: string, presetIds: string[]) => void;
  onSetMembers?: (set: PresetBrowserSet, presetIds: string[]) => void;
}

export interface PresetBrowserHandle<P extends PresetBrowserPreset = PresetBrowserPreset> {
  setPresets(presets: P[]): void;
  getPresets(): P[];
  setCurrent(id: string | null, opts?: { edited?: boolean }): void;
  setEdited(on: boolean): void;
  setSets(sets: PresetBrowserSet[], setId?: string | null): void;
  setRecent(ids: string[]): void;
  /** The next (1) or previous (-1) preset, in the chosen set or the list as filtered; it is chosen. */
  step(delta?: number): P | null;
  position(): { index: number; count: number; set: string | null };
  focus(): void;
  focusSearch(): void;
  getState(): { q: string; sel: Record<string, string[]>; favOnly: boolean; minRating: number; sort: string; setId: string | null; current: string | null; edited: boolean };
  destroy(): void;
}

export const DEFAULT_PRESET_FACETS: PresetBrowserFacet[];
export function fold(s: string): string;
export function createPresetBrowser<P extends PresetBrowserPreset = PresetBrowserPreset>(
  host: HTMLElement,
  options: PresetBrowserOptions<P>,
): PresetBrowserHandle<P>;
