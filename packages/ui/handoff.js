// SPDX-License-Identifier: CC0-1.0
/**
 * Handoffs: "Continue with…" between suite pieces (docs/UX_MODEL.md, "Carrying a thing to another piece").
 *
 * A piece offers a COPY of something (a MIDI line, a preset, a study) to another piece. The source stays as it is.
 * On the site, the copy waits in this browser's storage and the other piece opens in a new tab with
 * `#handoff=<id>`; that piece takes it once, on load, and shows where it came from. Inside a plugin or a
 * standalone app there is no other page to open, so the copy goes into the suite library (Alex's answer to
 * decision 16, 2026-12-27): an item of format `mtilt-handoff` addressed to the other piece, which offers it the
 * next time it opens (`arrivals`) and marks it taken once opened. The item stays in the library like anything
 * kept. A page with no library to reach (an older shell) still saves a file through its own `saveFile`.
 *
 * What travels is small by design (MIDI, presets, studies, text): recordings stay where they are and are opened
 * by the receiving piece from their file. The receiving piece decides whether it can read what arrives; if it
 * can't, it says so and changes nothing (the audit's rule: never fall through silently).
 */

const PREFIX = "mtilt:handoff:";
/** The library format of a copy left for another piece in a plugin or an app (docs/LIBRARY_SPEC.md §4). */
export const HANDOFF_FORMAT = "mtilt-handoff";
/** The library kind a copy is filed under, by what it carries. */
const LIBRARY_KIND = { midi: "clip", "menagerie-preset": "preset", "fieldwork-study": "preset", audio: "clip" };
const MAX_AGE_MS = 60 * 60 * 1000; // an hour: long enough to switch tabs, short enough not to pile up

/** Where each piece lives on the site, its name, and what it can read. The one table the pieces share. */
export const PIECES = Object.freeze({
  trace: { slug: "trace", name: "Trace", reads: ["audio"] },
  fieldwork: { slug: "fieldwork", name: "Fieldwork", reads: ["audio", "fieldwork-study"] },
  lab: { slug: "lab", name: "Lab", reads: ["audio", "fieldwork-study", "menagerie-preset"] },
  menagerie: { slug: "menagerie", name: "Menagerie", reads: ["midi", "menagerie-preset", "fieldwork-study"] },
  practice: { slug: "practice", name: "Practice", reads: ["midi"] },
  // Swoop reads the chord markers of a MIDI file (ProgGenie's, GloriArp's) as its pads
  swoop: { slug: "swoop", name: "Swoop", reads: ["midi"] },
});

/** True inside a plugin or a standalone app (the DPF shells give the page a bridge object). */
export function inShell(g = globalThis) {
  return !!(g.__ENKERLI__ && typeof g.__ENKERLI__ === "object" && Object.keys(g.__ENKERLI__).length) || !!g.__ENKERLI_SHELL__;
}

function storage(g = globalThis) {
  try { return g.localStorage ?? null; } catch { return null; }
}

function toB64(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
function fromB64(b64) {
  const s = atob(b64), out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

/** Drop offers nobody took within the hour. */
export function prune(store = storage(), now = Date.now()) {
  if (!store) return;
  for (let i = store.length - 1; i >= 0; i--) {
    const k = store.key(i);
    if (!k || !k.startsWith(PREFIX)) continue;
    try { if (now - (JSON.parse(store.getItem(k)).at ?? 0) > MAX_AGE_MS) store.removeItem(k); }
    catch { store.removeItem(k); }
  }
}

/**
 * Put a copy where another piece will find it.
 * @param {string} to piece id (a key of PIECES)
 * @param {{from:string, kind:string, name:string, detail?:string, filename:string, mime?:string,
 *          text?:string, bytes?:Uint8Array}} item
 * @returns {{ok:true, id:string, url:string} | {ok:false, reason:string}}
 */
export function stash(to, item, { store = storage(), now = Date.now(), base = globalThis.location?.href } = {}) {
  const dest = PIECES[to];
  if (!dest) return { ok: false, reason: `There is no piece called ${to}.` };
  if (!dest.reads.includes(item.kind)) return { ok: false, reason: `${dest.name} can't read ${item.kind} yet.` };
  if (!store) return { ok: false, reason: "This browser keeps nothing between pages here." };
  prune(store, now);
  const id = now.toString(36) + Math.random().toString(36).slice(2, 7);
  const record = { v: 1, id, to, at: now, from: item.from, kind: item.kind, name: item.name, detail: item.detail ?? "",
    filename: item.filename, mime: item.mime ?? "application/octet-stream" };
  if (item.bytes) record.b64 = toB64(item.bytes); else record.text = item.text ?? "";
  try { store.setItem(PREFIX + id, JSON.stringify(record)); }
  catch { return { ok: false, reason: "It is too large to carry between pages: save it as a file instead." }; }
  const url = base ? new URL(`../${dest.slug}/#handoff=${id}`, base).href : `../${dest.slug}/#handoff=${id}`;
  return { ok: true, id, url };
}

/**
 * Offer a copy to another piece: on the site, open that piece in a new tab with the copy waiting; in a shell, keep
 * it in the suite library for that piece (given `library`, see shellLibrary; the answer is then a Promise), or,
 * with no library, save it as a file through the page's own saveFile. Returns what happened, in words a
 * confirmation can show.
 */
export function offer(to, item, { saveFile, library = null, open = (url) => globalThis.open?.(url, "_blank"), shell = inShell() } = {}) {
  const dest = PIECES[to];
  if (!dest) return { ok: false, text: `There is no piece called ${to}.` };
  if (shell && library) return keepFor(to, item, library); // a Promise: the frame's Continue with… awaits it
  if (shell) {
    if (!saveFile) return { ok: false, text: `Export it as a file, then open the file in ${dest.name}.` };
    saveFile(item.filename, item.mime ?? "application/octet-stream", item.bytes ?? item.text ?? "");
    return { ok: true, saved: true, text: `Exported ${item.name} as ${item.filename} · open it in ${dest.name}` };
  }
  const r = stash(to, item);
  if (!r.ok) return { ok: false, text: r.reason };
  const w = open(r.url);
  if (!w && globalThis.location) globalThis.location.href = r.url; // a blocked pop-up: go there in this tab
  return { ok: true, id: r.id, url: r.url, text: `Opened a copy of ${item.name} in ${dest.name} · the original stays here` };
}

/**
 * Take what another piece left for this one, once. Clears the address's #handoff so a reload doesn't take it again.
 * @returns {null | {from, fromName, kind, name, detail, filename, mime, file: {name, type, size, text(), arrayBuffer()}}}
 */
export function receive(app, { store = storage(), loc = globalThis.location, history = globalThis.history } = {}) {
  const m = /(?:^#|&)handoff=([a-z0-9]+)/i.exec(loc?.hash ?? "");
  if (!m || !store) return null;
  const key = PREFIX + m[1];
  let rec = null;
  try { rec = JSON.parse(store.getItem(key)); } catch { rec = null; }
  store.removeItem(key);
  try { history?.replaceState?.(null, "", (loc.pathname ?? "") + (loc.search ?? "")); } catch { /* fine: the copy is gone anyway */ }
  if (!rec || rec.to !== app) return null;
  return received(rec);
}

/** A carried record as the receiving piece sees it, with its file. */
function received(rec) {
  const bytes = rec.b64 != null ? fromB64(rec.b64) : new TextEncoder().encode(rec.text ?? "");
  const file = {
    name: rec.filename, type: rec.mime, size: bytes.length,
    text: async () => new TextDecoder().decode(bytes),
    arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
  };
  return { from: rec.from, fromName: PIECES[rec.from]?.name ?? rec.from, kind: rec.kind, name: rec.name,
    detail: rec.detail ?? "", filename: rec.filename, mime: rec.mime, file };
}

// ── In a plugin or an app: the suite library carries the copy ────────────────────────────────────────────────

/**
 * The suite library through a page's shell (docs/LIBRARY_SPEC.md §7): `ask(id, payload, answerId, match)` is the
 * shell's own (each plugin's page/shell.mjs has one). Every DPF shell answers these messages
 * (plugins/consort-dpf/core/LibraryMessages.hpp).
 */
export function shellLibrary(ask) {
  return {
    save: (file, text) => ask("enkerliLibrarySave", { file, text }, "enkerliLibrarySaved", (p) => p.file === file),
    list: (query = {}) => ask("enkerliLibraryList", query, "enkerliLibrary"),
    load: (file) => ask("enkerliLibraryLoad", { file }, "enkerliLibraryItem", (p) => p.file === file),
    change: (c) => ask("enkerliLibraryChange", c, "enkerliLibraryChanged"),
  };
}

function newId() {
  try { if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID(); } catch { /* below */ }
  const h = () => Math.floor(Math.random() * 0x10000).toString(16).padStart(4, "0");
  return `${h()}${h()}-${h()}-4${h().slice(1)}-${h()}-${h()}${h()}${h()}`;
}

/** The library item that carries a copy to another piece: format mtilt-handoff, private to this computer. */
export function handoffItem(to, item, { now = new Date(), id = newId() } = {}) {
  const payload = { to, from: item.from, kind: item.kind, name: item.name, detail: item.detail ?? "",
    filename: item.filename, mime: item.mime ?? "application/octet-stream" };
  if (item.bytes) payload.b64 = toB64(item.bytes); else payload.text = item.text ?? "";
  return {
    envelope: "enkerli-library-item", envelopeVersion: 1, id, kind: LIBRARY_KIND[item.kind] ?? "clip",
    format: HANDOFF_FORMAT, formatVersion: 1, title: item.name || item.filename, creator: "user", app: item.from,
    savedAt: now.toISOString(), provenance: { license: "NOASSERTION", generator: { app: item.from } },
    facets: { handoffTo: to, handoffFrom: item.from, carries: item.kind, localOnly: true },
    tags: ["handoff", `for ${PIECES[to]?.name ?? to}`], payload,
  };
}

/** The item's file in the library's items/ folder: its name, then the start of its id (the library's file-name rule). */
export function handoffFileName(env) {
  const slug = String(env.title ?? "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "handoff";
  return `${slug}-${String(env.id).replace(/[^A-Za-z0-9]/g, "").slice(0, 8)}.json`;
}

/** Keep a copy in the library for another piece. Resolves to what happened, in words a confirmation can show. */
export async function keepFor(to, item, library, opts = {}) {
  const dest = PIECES[to];
  if (!dest) return { ok: false, text: `There is no piece called ${to}.` };
  if (!dest.reads.includes(item.kind)) return { ok: false, text: `${dest.name} can't read ${item.kind} yet.` };
  const env = handoffItem(to, item, opts), file = handoffFileName(env);
  let r;
  try { r = await library.save(file, JSON.stringify(env, null, 1)); } catch (e) { r = { ok: false, error: e.message }; }
  if (!r?.ok) return { ok: false, text: `Couldn't keep ${item.name} in the library: ${r?.error ?? "no answer"}` };
  return { ok: true, kept: true, id: env.id, file, text: `Kept ${item.name} in the library for ${dest.name} · ${dest.name} offers it when it next opens` };
}

/** The copies waiting in the library for this piece, newest first (those not yet opened). */
export async function waitingFor(app, library) {
  const got = await library.list({ formats: [HANDOFF_FORMAT] });
  return (got?.items ?? []).filter((i) => i.format === HANDOFF_FORMAT && i.facets?.handoffTo === app && !i.facets?.handoffTaken);
}

/** Open a waiting copy: read it from the library and mark it taken, so it isn't offered again. */
export async function takeWaiting(summary, library) {
  const got = await library.load(summary.file);
  if (!got || got.error || !got.text) throw new Error(got?.error || "it is no longer in the library");
  const env = JSON.parse(got.text);
  if (env.format !== HANDOFF_FORMAT || !env.payload) throw new Error("it isn't a copy left for a piece");
  try { await library.change({ items: [env.id], facets: { handoffTaken: true } }); } catch { /* it opens all the same */ }
  return received(env.payload);
}

/**
 * When a piece opens in a plugin or an app: offer the newest copy another piece left for it in the library, in the
 * frame's foot, "Open it" or "Not now" (it stays waiting). `take(got)` gets what receive() would give on the site.
 * Resolves to the waiting copies (an empty list when none, or when the library can't be reached).
 */
export async function arrivals(app, { library, frame, take }) {
  if (!library || !frame) return [];
  let list;
  try { list = await waitingFor(app, library); } catch { return []; }
  if (!list.length) return list;
  const s = list[0], more = list.length - 1;
  const fromName = PIECES[s.facets?.handoffFrom]?.name ?? s.facets?.handoffFrom ?? "Another piece";
  const destName = PIECES[app]?.name ?? app;
  frame.confirm(`${fromName} left ${s.title} for ${destName} in the library${more ? ` · ${more} more waiting` : ""}`, [
    { label: "Open it", run: async () => {
      try { take(await takeWaiting(s, library)); } catch (e) { frame.say(`Couldn't open ${s.title}: ${e.message}`); }
    } },
    { label: "Not now", run: () => {} },
  ]);
  return list;
}

/** What a file is, from its contents, so a piece can say "this is a Fieldwork study" instead of failing silently. */
export function sniffKind(text) {
  if (typeof text !== "string") return "unknown";
  const t = text.trimStart();
  if (!t.startsWith("{")) return "unknown";
  try {
    const j = JSON.parse(t);
    if (j?.format === "fieldwork-study" || j?.kind === "fieldwork-study" || (j?.study && j?.notes)) return "fieldwork-study";
    if (j?.format === "menagerie-preset" || (j?.engine && j?.params)) return "menagerie-preset";
    if (j?.format) return String(j.format);
    return "json";
  } catch { return "unknown"; }
}
