// SPDX-License-Identifier: CC0-1.0
/**
 * The catalogue: one entry per thing Fieldwork gathered, with where it came
 * from, what it is, who may learn from it, and what musickers thought of it.
 *
 * Two routes, kept apart from the moment something is gathered:
 *
 * - **open**: material anyone may learn from and share what was learned,
 *   because it is in the public domain or dedicated to it (CC0), and it says
 *   enough about itself to be useful (an instrument, a note, a piece, a
 *   description). An open model learns only from this route, so it can be
 *   shared under an open licence with its whole provenance attached.
 * - **private**: everything else worth learning from: your takes, your
 *   ratings, what your plugins play, anything whose licence is unclear or
 *   copyleft. It stays on your machine; nothing in it is ever copied into the
 *   open route, and a private model says so (localOnly).
 *
 * The open check runs again at every export, so an entry whose licence turns
 * out wrong can be fixed in one place and the next export leaves it out.
 */

export const ITEM_FORMAT = "fieldwork-item";
export const ITEM_V = 1;

/** Licences the open route accepts: public domain, dedicated or marked. */
export const OPEN_LICENCES = new Set(["CC0-1.0", "PDM-1.0", "public-domain"]);

/** Spellings found in the wild, folded to the identifiers above (everything else is kept as written). */
export function normaliseLicence(s) {
  if (!s) return "NOASSERTION";
  const t = String(s).trim();
  const l = t.toLowerCase().replace(/[\s_]+/g, " ");
  if (/^cc0\b|cc zero|creative commons zero/.test(l)) return "CC0-1.0";
  if (/public domain mark|^pdm\b/.test(l)) return "PDM-1.0";
  if (/^(pd|public domain)\b|^pd-/.test(l)) return "public-domain";
  return t;
}

export const KINDS = ["audio", "midi", "score", "patch", "take", "probe", "study"];
/** What a rating can be about. Ratings on different things stay apart. */
export const RATED = ["overall", "sound", "playing", "fit", "labels"];

const DESCRIPTIVE = ["instrument", "family", "note", "piece", "composer", "description", "patch", "synth", "articulation"];

/**
 * A new entry. Required: kind, title, route. Everything else as known.
 * @param {object} x
 */
export function makeItem(x) {
  if (!KINDS.includes(x.kind)) throw new Error(`unknown kind: ${x.kind}`);
  if (x.route !== "open" && x.route !== "private") throw new Error("route must be open or private");
  return {
    format: ITEM_FORMAT, formatVersion: ITEM_V,
    id: x.id ?? (x.sha256 ? `sha256:${x.sha256.slice(0, 32)}` : randomId()),
    kind: x.kind, title: x.title, route: x.route,
    path: x.path ?? null, sha256: x.sha256 ?? null, bytes: x.bytes ?? null, mediaType: x.mediaType ?? null,
    licence: normaliseLicence(x.licence),
    source: { name: null, url: null, author: null, evidence: null, ...(x.source ?? {}) },
    gathered: { at: x.gathered?.at ?? new Date().toISOString(), by: x.gathered?.by ?? "fieldwork" },
    about: { ...(x.about ?? {}) },
    ratings: [...(x.ratings ?? [])],
    tags: [...(x.tags ?? [])],
    ...(x.consent ? { consent: x.consent } : {}),
    localOnly: x.route === "private" ? true : Boolean(x.localOnly),
  };
}

function randomId() {
  const c = globalThis.crypto;
  return c?.randomUUID ? c.randomUUID() : `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * May this entry teach the open model? { ok, reasons } — every reason it may not, in plain words.
 */
export function openCheck(item) {
  const reasons = [];
  if (item.route !== "open") reasons.push("it was gathered on the private route");
  if (item.localOnly) reasons.push("it is marked local only");
  if (!OPEN_LICENCES.has(normaliseLicence(item.licence))) reasons.push(`its licence (${item.licence || "none"}) is not public domain or CC0`);
  if (!item.source?.name) reasons.push("it does not say where it came from");
  if (!item.source?.url && !item.source?.evidence) reasons.push("nothing records why its licence is believed (a page or a note)");
  if (!DESCRIPTIVE.some((k) => item.about?.[k] !== undefined && item.about[k] !== null && item.about[k] !== "")) reasons.push("it says too little about itself (no instrument, note, piece, patch or description)");
  if (item.kind === "take" && item.consent?.open !== true) reasons.push("it is a take, and its musicker hasn't opened it to the open model");
  return { ok: reasons.length === 0, reasons };
}

/** Choose the route for something newly found: open when it passes, private otherwise, with the reasons. */
export function routeFor(fields) {
  const probe = makeItem({ ...fields, route: "open" });
  const check = openCheck(probe);
  return check.ok ? { route: "open", reasons: [] } : { route: "private", reasons: check.reasons };
}

/** Add a rating on one thing (sound, playing, fit, labels, overall), 1 to 5. Returns a new entry. */
export function rate(item, on, value, by = "you") {
  if (!RATED.includes(on)) throw new Error(`a rating is on one of: ${RATED.join(", ")}`);
  const v = Math.max(1, Math.min(5, Math.round(value)));
  const ratings = item.ratings.filter((r) => !(r.on === on && r.by === by));
  ratings.push({ on, value: v, by, at: new Date().toISOString() });
  return { ...item, ratings };
}

/**
 * How much an entry counts when a model learns from it: 1 for an unrated entry, more for well rated,
 * less for poorly rated, on the things rated (a sound rated 5 for its sound but 2 for its labels still
 * teaches sound well).
 */
export function weightOf(item, on = ["overall", "sound"]) {
  const rs = item.ratings.filter((r) => on.includes(r.on));
  if (!rs.length) return 1;
  const m = rs.reduce((s, r) => s + r.value, 0) / rs.length;
  return Math.round((m / 3) ** 1.5 * 100) / 100;   // 1★ ≈ 0.19, 3★ = 1, 5★ ≈ 2.15
}

// ── The catalogue as a file: one JSON entry per line ──────────────────────────

export function parseCatalogue(text) {
  const items = [], problems = [];
  text.split(/\r?\n/).forEach((line, i) => {
    if (!line.trim()) return;
    try { const x = JSON.parse(line); if (x.format === ITEM_FORMAT) items.push(x); else problems.push(`line ${i + 1}: not a fieldwork item`); }
    catch { problems.push(`line ${i + 1}: not JSON`); }
  });
  return { items, problems };
}
export const serializeCatalogue = (items) => items.map((x) => JSON.stringify(x)).join("\n") + (items.length ? "\n" : "");

/** Merge newly gathered entries into a catalogue: same id or same content keeps one entry, ratings and tags joined. */
export function mergeItems(old, fresh) {
  const out = [...old];
  const at = new Map(out.map((x, i) => [x.id, i]));
  const bySha = new Map(out.filter((x) => x.sha256).map((x, i) => [x.sha256, i]));
  for (const f of fresh) {
    const i = at.get(f.id) ?? (f.sha256 ? bySha.get(f.sha256) : undefined);
    if (i === undefined) { at.set(f.id, out.length); if (f.sha256) bySha.set(f.sha256, out.length); out.push(f); continue; }
    const o = out[i];
    const ratings = [...o.ratings];
    for (const r of f.ratings) if (!ratings.some((q) => q.on === r.on && q.by === r.by && q.at === r.at)) ratings.push(r);
    // a private finding never loosens an open entry's route, and an open finding never opens a private one
    const route = o.route === "private" || f.route === "private" ? "private" : "open";
    out[i] = { ...o, ...f, route, localOnly: route === "private" || o.localOnly || f.localOnly, ratings, tags: [...new Set([...o.tags, ...f.tags])], about: { ...o.about, ...f.about } };
  }
  return out;
}

/**
 * A data card: what a model learned from, in plain words, to travel with it.
 * @param {object[]} items @param {{ route: "open"|"private", name?: string }} opts
 */
export function dataCard(items, { route, name = route === "open" ? "Fieldwork open set" : "Fieldwork private set" }) {
  const used = route === "open" ? items.filter((x) => openCheck(x).ok) : items.filter((x) => x.route === "private");
  const left = route === "open" ? items.filter((x) => x.route === "open" && !openCheck(x).ok) : [];
  const count = (f) => { const m = new Map(); for (const x of used) { const k = f(x) ?? "unknown"; m.set(k, (m.get(k) ?? 0) + 1); } return [...m.entries()].sort((a, b) => b[1] - a[1]); };
  const lines = [
    `# ${name}`, "",
    `${used.length} ${used.length === 1 ? "entry" : "entries"}, gathered by Fieldwork (MTILT Suite). Card written ${new Date().toISOString().slice(0, 10)}.`, "",
    route === "open"
      ? "Every entry here is in the public domain or dedicated to it (CC0), names its source and says why its licence is believed. Whatever is learned from this set may be shared under CC0, with this card beside it."
      : "This set stays on the musicker's own machine. It holds their takes, their ratings and their plugins' sound, and anything whose licence is unclear. Nothing learned from it is shared.",
    "", "## By kind", "", ...count((x) => x.kind).map(([k, n]) => `- ${k}: ${n}`),
    "", "## By licence", "", ...count((x) => x.licence).map(([k, n]) => `- ${k}: ${n}`),
    "", "## By source", "", ...count((x) => x.source?.name).map(([k, n]) => `- ${k}: ${n}`),
    "", "## Ratings", "",
    `${used.filter((x) => x.ratings.length).length} entries carry ratings (${RATED.map((r) => `${r}: ${used.filter((x) => x.ratings.some((q) => q.on === r)).length}`).join(", ")}).`,
  ];
  if (left.length) {
    lines.push("", "## Left out of the open set", "");
    for (const x of left.slice(0, 50)) lines.push(`- ${x.title}: ${openCheck(x).reasons.join("; ")}`);
    if (left.length > 50) lines.push(`- and ${left.length - 50} more`);
  }
  return lines.join("\n") + "\n";
}

/** What a sample's file name usually says: a note name (C4, Fs3, Bb2), a dynamic (pp … ff), an instrument word. */
export function guessAbout(file) {
  const name = String(file).split(/[\\/]/).pop().replace(/\.[^.]+$/, "");
  const about = {};
  const m = name.match(/(?:^|[^A-Za-z])([A-Ga-g])(#|s|b)?(-?\d)(?![0-9])/);
  if (m) {
    const pc = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }[m[1].toLowerCase()];
    const acc = m[2] === "#" || m[2] === "s" ? 1 : m[2] === "b" ? -1 : 0;
    about.note = 12 * (Number(m[3]) + 1) + pc + acc;
  }
  const d = name.match(/(?:^|[^a-z])(ppp|pp|p|mp|mf|f|ff|fff)(?:[^a-z]|$)/i);
  if (d) about.dynamic = d[1].toLowerCase();
  return about;
}

