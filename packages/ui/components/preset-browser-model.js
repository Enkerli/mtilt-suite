/**
 * The preset browser's model: what passes the filters, what each facet value
 * would leave, what to suggest while typing, and which preset comes next.
 * No DOM here, so the rules are tested on their own and any view (the web
 * component in preset-browser.js, a piece's own panel, a CLI) can share them.
 *
 * A preset here is a view as @enkerli/library's presetView makes it:
 *   { id, presetId?, title, piece, tags: string[], rating: 0..5,
 *     favourite: boolean, facets: { [key]: string | number | boolean },
 *     savedAt?: string, versions?: number }
 *
 * Text is compared with case and accents folded, and ♭ and ♯ read as b and #,
 * the library's own rule (foldTag), so "Été", "ete" and "ÉTÉ" are one word.
 */

/** Fold text the library's way: case, accents, ♭ and ♯. */
export function fold(s) {
  return String(s ?? "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/♭/g, "b").replace(/♯/g, "#").trim();
}

/** A facet's values on one preset, as a list ("tags" reads the tags). */
export function valuesOf(preset, key) {
  if (key === "tags") return preset.tags ?? [];
  const v = preset.facets?.[key];
  if (v === undefined || v === null || v === "") return [];
  return Array.isArray(v) ? v.map(String) : [String(v)];
}

/**
 * The words a preset can be found by: its title, tags, facet values, and for
 * each tag the lexicon's labels for it (English and French), so a search in
 * either language finds a preset tagged in the other.
 */
export function wordsOf(preset, facets, describeTerm) {
  const out = [preset.title];
  for (const t of preset.tags ?? []) {
    out.push(t);
    const term = describeTerm ? describeTerm(t) : null;
    if (term) out.push(term.label ?? "", term.fr ?? "", ...(term.near ?? []));
  }
  for (const f of facets) if (f.key !== "tags") out.push(...valuesOf(preset, f.key).map((v) => labelOf(f, v)));
  return out.filter(Boolean).map(fold).join(" ");
}

/** A facet value's label: the facet's own words for it when it has some. */
export function labelOf(facet, value) {
  const l = facet?.labels?.[value];
  return l ?? String(value);
}

/**
 * The state a browser filters by:
 *   { q: string, sel: { [facetKey]: Set<string> }, favOnly: boolean,
 *     minRating: 0..5, setMembers: string[] | null }
 * Within one facet the chosen values are alternatives (any); across facets
 * all must hold; tags are the exception, where every chosen tag must be there.
 */
export function passes(preset, state, facets, describeTerm, skipKey) {
  if (state.setMembers && !inSet(preset, state.setMembers)) return false;
  if (state.favOnly && skipKey !== "favourite" && !preset.favourite) return false;
  if (state.minRating && skipKey !== "rating" && (preset.rating ?? 0) < state.minRating) return false;
  for (const f of facets) {
    if (f.key === skipKey) continue;
    const chosen = state.sel?.[f.key];
    if (!chosen || !chosen.size) continue;
    const have = valuesOf(preset, f.key).map(fold);
    const want = [...chosen].map(fold);
    if (f.key === "tags" ? !want.every((w) => have.includes(w)) : !want.some((w) => have.includes(w))) return false;
  }
  const q = fold(state.q);
  if (q) {
    const hay = wordsOf(preset, facets, describeTerm);
    // Every word typed must be found, in any order: "warm pad" finds "Pad, warm".
    if (!q.split(/\s+/).every((w) => hay.includes(w))) return false;
  }
  return true;
}

const inSet = (preset, members) => members.includes(preset.presetId ?? preset.id) || members.includes(preset.id);

/** Presets that pass, in order: a set's own order when a set is chosen, else the sort asked for. */
export function filtered(presets, state, facets, describeTerm) {
  const out = presets.filter((p) => passes(p, state, facets, describeTerm));
  if (state.setMembers) {
    const pos = (p) => {
      const i = state.setMembers.indexOf(p.presetId ?? p.id);
      return i >= 0 ? i : state.setMembers.indexOf(p.id);
    };
    return out.sort((a, b) => pos(a) - pos(b));
  }
  const by = {
    name: (a, b) => a.title.localeCompare(b.title),
    recent: (a, b) => String(b.savedAt ?? "").localeCompare(String(a.savedAt ?? "")) || a.title.localeCompare(b.title),
    rating: (a, b) => (b.rating ?? 0) - (a.rating ?? 0) || a.title.localeCompare(b.title),
  }[state.sort ?? "name"] ?? ((a, b) => a.title.localeCompare(b.title));
  return out.sort(by);
}

/**
 * A facet's values with what each would leave, counted against the other
 * active filters. Values the facet lists come first in its order; values
 * found only on presets follow, most used first. A value with no preset
 * left is still listed (count 0), so the rail doesn't jump.
 */
export function facetCounts(presets, state, facet, describeTerm, facets) {
  const base = presets.filter((p) => passes(p, state, facets, describeTerm, facet.key));
  const counts = new Map();
  for (const p of base) for (const v of valuesOf(p, facet.key)) counts.set(v, (counts.get(v) ?? 0) + 1);
  const seen = new Set(presets.flatMap((p) => valuesOf(p, facet.key)));
  const listed = (facet.values ?? []).filter((v) => seen.has(v));
  const rest = [...seen].filter((v) => !listed.includes(v)).sort((a, b) => (counts.get(b) ?? 0) - (counts.get(a) ?? 0) || a.localeCompare(b));
  return [...listed, ...rest].map((value) => ({ value, label: labelOf(facet, value), count: counts.get(value) ?? 0 }));
}

/**
 * Suggestions while typing: facet values and tags that start with or contain
 * what was typed, then lexicon terms that match a tag in use, each with how
 * many presets it would leave. A suggestion turns into a filter when chosen.
 */
export function suggestions(presets, state, facets, describeTerm, limit = 8) {
  const q = fold(state.q);
  if (!q) return [];
  const out = [];
  const seen = new Set();
  for (const f of facets) {
    for (const { value, label, count } of facetCounts(presets, { ...state, q: "" }, f, describeTerm, facets)) {
      const hit = fold(label).includes(q) || fold(value).includes(q);
      const term = f.key === "tags" && describeTerm ? describeTerm(value) : null;
      const termHit = term && [term.label, term.fr].some((x) => x && fold(x).includes(q));
      const key = f.key + ":" + fold(value);
      if ((hit || termHit) && count > 0 && !seen.has(key) && !state.sel?.[f.key]?.has(value)) {
        seen.add(key);
        out.push({ facet: f.key, facetLabel: f.label, value, label, count, starts: fold(label).startsWith(q), term });
      }
    }
  }
  out.sort((a, b) => Number(b.starts) - Number(a.starts) || b.count - a.count || a.label.localeCompare(b.label));
  return out.slice(0, limit);
}

/** The preset `delta` steps from `currentId` in `list`, wrapping at the ends; the first (or last) when nothing is current. */
export function stepFrom(list, currentId, delta) {
  if (!list.length) return null;
  const i = list.findIndex((p) => p.id === currentId || p.presetId === currentId);
  const n = list.length;
  if (i < 0) return delta >= 0 ? list[0] : list[n - 1];
  return list[(((i + delta) % n) + n) % n];
}

/** Whether any filter is on (a set is a place, not a filter). */
export const isFiltering = (state) =>
  !!fold(state.q) || !!state.favOnly || !!state.minRating || Object.values(state.sel ?? {}).some((s) => s && s.size);

/**
 * Presets in groups, for a browser that shows them under headings (a piece's families, say): each preset goes under
 * its first value of `key` ("Other" when it has none); groups come in `order`, then any others by name; the list's
 * own order is kept inside each group. Returns [{ value, label, presets }].
 */
export function groupsOf(list, { key, order = [], labels = {}, other = "Other" } = {}) {
  const map = new Map();
  for (const p of list) {
    const v = valuesOf(p, key)[0] ?? other;
    if (!map.has(v)) map.set(v, []);
    map.get(v).push(p);
  }
  const rank = (v) => { const i = order.indexOf(v); return i < 0 ? order.length : i; };
  return [...map.keys()].sort((a, b) => rank(a) - rank(b) || String(a).localeCompare(String(b)))
    .map((value) => ({ value, label: labels[value] ?? String(value), presets: map.get(value) }));
}
