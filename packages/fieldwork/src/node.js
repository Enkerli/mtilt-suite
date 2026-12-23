// SPDX-License-Identifier: CC0-1.0
/**
 * Gathering on a computer: Fieldwork's side that reads folders, files and the
 * web. Node only (the page has its own way in, through the files you drop).
 *
 * Where things go, by default:
 *
 *   ~/Music/MTILT/Fieldwork/
 *     open/catalogue.jsonl      what may teach the open model
 *     open/files/…              copies of open material (it is public domain, so a copy is fine)
 *     private/catalogue.jsonl   what may teach only your own model
 *     private/files/…           probes of your plugins; takes are never copied, only pointed at
 *     studies/…                 sound studies learned, one JSON file each
 *     exports/<route>/…         training sets and their data cards
 *
 * Takes are read where they are (~/Music/MTILT/Takes), and the suite library
 * where it is (~/Library/Application Support/MTILT/Library on a Mac).
 */
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync, copyFileSync, mkdtempSync, rmSync } from "node:fs";
import { homedir, platform, tmpdir } from "node:os";
import { basename, dirname, extname, join, relative, resolve } from "node:path";
import { makeItem, mergeItems, normaliseLicence, parseCatalogue, routeFor, serializeCatalogue, guessAbout } from "./catalogue.js";
export { guessAbout };
import { mixDown, readWav, writeWav } from "./wav.js";
import { probePlan, renderClairOffline, clairBank } from "./probe.js";
import { describePath, velocityFromLayer, sourceFields, included, octaveFromPitches } from "./sources.js";
import { analyzeAudio } from "./analyze.js";
import { hzToMidi } from "./dsp.js";
import { fileURLToPath } from "node:url";

export const home = () => homedir();
export const defaultRoot = () => join(homedir(), "Music", "MTILT", "Fieldwork");
export const defaultTakes = () => join(homedir(), "Music", "MTILT", "Takes");
export function defaultLibrary() {
  if (platform() === "darwin") return join(homedir(), "Library", "Application Support", "MTILT", "Library");
  if (platform() === "win32") return join(process.env.APPDATA ?? homedir(), "MTILT", "Library");
  return join(process.env.XDG_DATA_HOME ?? join(homedir(), ".local", "share"), "mtilt", "library");
}

export const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const AUDIO = new Set([".wav", ".aif", ".aiff", ".flac", ".ogg", ".oga", ".mp3", ".m4a", ".caf"]);
const MIDI = new Set([".mid", ".midi", ".smf"]);
const SCORE = new Set([".musicxml", ".mxl", ".xml", ".abc", ".krn"]);
const media = { ".wav": "audio/wav", ".mid": "audio/midi", ".midi": "audio/midi", ".flac": "audio/flac", ".ogg": "audio/ogg", ".mp3": "audio/mpeg", ".aif": "audio/aiff", ".aiff": "audio/aiff", ".musicxml": "application/vnd.recordare.musicxml+xml", ".mxl": "application/vnd.recordare.musicxml", ".abc": "text/vnd.abc" };

// ── Reading and writing the two catalogues ────────────────────────────────────

export function catalogueFile(root, route) { return join(root, route, "catalogue.jsonl"); }
export function readCatalogue(root, route) {
  const f = catalogueFile(root, route);
  return existsSync(f) ? parseCatalogue(readFileSync(f, "utf8")).items : [];
}
export function writeCatalogue(root, route, items) {
  mkdirSync(join(root, route), { recursive: true });
  writeFileSync(catalogueFile(root, route), serializeCatalogue(items));
}
/** Add entries to whichever catalogue each belongs to. Returns the counts added per route. */
export function addToCatalogues(root, items) {
  const counts = { open: 0, private: 0 };
  for (const route of ["open", "private"]) {
    const fresh = items.filter((x) => x.route === route);
    if (!fresh.length) continue;
    const old = readCatalogue(root, route);
    const merged = mergeItems(old, fresh);
    counts[route] = merged.length - old.length;
    writeCatalogue(root, route, merged);
  }
  return counts;
}

// ── Audio in: WAV natively, anything else through the computer's own converter ──

/** Mono samples and their rate from any audio file (WAV directly; others via afconvert on a Mac, else ffmpeg). */
export function readAudio(path) {
  const ext = extname(path).toLowerCase();
  if (ext === ".wav") { const w = readWav(readFileSync(path)); return { sampleRate: w.sampleRate, samples: mixDown(w.channels) }; }
  const dir = mkdtempSync(join(tmpdir(), "fieldwork-")), out = join(dir, "x.wav");
  try {
    if (platform() === "darwin") execFileSync("afconvert", ["-f", "WAVE", "-d", "LEI16", path, out], { stdio: "ignore" });
    else execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", path, "-ac", "1", out], { stdio: "ignore" });
    const w = readWav(readFileSync(out));
    return { sampleRate: w.sampleRate, samples: mixDown(w.channels) };
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

function walk(dir, depth = 6) {
  const out = [];
  if (!existsSync(dir) || depth < 0) return out;
  for (const name of readdirSync(dir)) {
    if (name.startsWith(".")) continue;
    const p = join(dir, name);
    let s; try { s = statSync(p); } catch { continue; }
    if (s.isDirectory()) out.push(...walk(p, depth - 1));
    else out.push(p);
  }
  return out;
}
const readJson = (p) => { try { return JSON.parse(readFileSync(p, "utf8")); } catch { return null; } };

// ── Takes: private, pointed at, never copied ──────────────────────────────────

/**
 * Every take folder under the takes folder: its manifest, its rating and tags from the Take Player
 * (curation.json), its audio lanes and its MIDI, as private entries.
 */
export function gatherTakes(takesDir = defaultTakes()) {
  const items = [];
  for (const file of walk(takesDir, 4)) {
    const name = basename(file);
    if (name !== "take.json" && !(name.endsWith(".json") && basename(dirname(file)) + ".json" === name)) continue;
    const take = readJson(file);
    if (!take || (take.format !== "mtilt-take" && take.format !== "vane-take")) continue;
    const folder = dirname(file);
    const cur = readJson(join(folder, "curation.json"));
    const ratings = cur?.rating ? [{ on: "overall", value: cur.rating, by: "take-player", at: cur.updatedAt ?? null }] : [];
    const tags = ["take", ...(cur?.tags ?? [])];
    const about = { piece: take.piece ?? take.product ?? null, take: folder, seconds: take.seconds ?? null, bpm: take.clock?.bpm ?? null, meter: take.clock?.meter ?? null, title: cur?.title ?? take.title ?? null, description: `a take from ${take.piece ?? "a piece"}` };
    const base = { route: "private", licence: "NOASSERTION", source: { name: "your takes", evidence: "kept by a suite piece on this machine" }, gathered: { by: "fieldwork gather takes" }, ratings, tags, consent: { musicker: "self", open: false } };
    const manifestBytes = readFileSync(file);
    items.push(makeItem({ ...base, kind: "take", title: about.title ?? basename(folder), path: file, sha256: sha256(manifestBytes), bytes: manifestBytes.length, mediaType: "application/json", about }));
    for (const lane of take.lanes ?? []) {
      if (lane.kind !== "audio" || !lane.file) continue;
      const p = join(folder, lane.file);
      if (!existsSync(p)) continue;
      const st = statSync(p);
      items.push(makeItem({ ...base, kind: "audio", title: `${about.title ?? basename(folder)}: ${lane.name ?? lane.file}`, path: p, sha256: quickHash(p, st.size), bytes: st.size, mediaType: "audio/wav", about: { ...about, lane: lane.id, role: lane.role ?? null } }));
    }
    const mid = take.files?.midi ? join(folder, take.files.midi) : null;
    if (mid && existsSync(mid)) { const b = readFileSync(mid); items.push(makeItem({ ...base, kind: "midi", title: `${about.title ?? basename(folder)}: notes`, path: mid, sha256: sha256(b), bytes: b.length, mediaType: "audio/midi", about })); }
  }
  return items;
}

/** A hash of a big file's size and its first and last megabyte: enough to tell takes apart without reading every byte. */
function quickHash(p, size) {
  const b = readFileSync(p);
  if (size <= 2 << 20) return sha256(b);
  return sha256(Buffer.concat([Buffer.from(String(size)), b.subarray(0, 1 << 20), b.subarray(size - (1 << 20))]));
}

// ── The suite library: patches, presets, clips; private unless they prove otherwise ──

export function gatherLibrary(libDir = defaultLibrary()) {
  const items = [];
  const dir = existsSync(join(libDir, "items")) ? join(libDir, "items") : libDir;
  for (const file of walk(dir, 1)) {
    if (!file.endsWith(".json")) continue;
    const env = readJson(file);
    if (!env || env.envelope !== "enkerli-library-item") continue;
    if (env.format === "mtilt-take") continue;  // the take itself is gathered from its folder
    const kind = env.kind === "patch" || env.kind === "preset" || env.kind === "wavetable" ? "patch" : env.kind === "clip" || env.kind === "pattern" || env.kind === "phrase" ? "midi" : null;
    if (!kind) continue;
    const verified = (env.provenance?.sources ?? []).every((s) => s.licenseStatus === "verified");
    const fields = {
      kind, title: env.title ?? env.id, path: file, sha256: sha256(readFileSync(file)), mediaType: "application/json",
      licence: env.provenance?.license, localOnly: env.facets?.localOnly === true,
      source: { name: `suite library (${env.app})`, evidence: verified && env.provenance?.sources?.length ? env.provenance.sources.map((s) => `${s.name}: ${s.licenseClaim} (${s.licenseEvidence ?? s.url ?? "verified"})`).join("; ") : null },
      about: { piece: env.app, format: env.format, ...(env.kind === "patch" || env.kind === "preset" ? { patch: env.title } : {}), description: env.title, ...(env.facets ?? {}) },
      tags: env.tags ?? [],
      ratings: typeof env.facets?.rating === "number" ? [{ on: "overall", value: env.facets.rating, by: env.app, at: env.savedAt }] : [],
      gathered: { by: "fieldwork gather library" },
    };
    const { route } = env.facets?.localOnly ? { route: "private" } : routeFor(fields);
    items.push(makeItem({ ...fields, route }));
  }
  return items;
}

// ── A folder of material you bring: open only when it says so, with evidence ──

/**
 * Audio, MIDI and scores in a folder. Licence and source come from a sidecar beside each file
 * (`<file>.json`) or one `fieldwork.json` for the folder:
 *   { "licence": "CC0-1.0", "source": { "name": "…", "url": "…", "author": "…", "evidence": "…" },
 *     "about": { "instrument": "flute", "note": 60, "dynamic": "mf", "articulation": "legato" } }
 * Without one, or without a public-domain licence, an entry goes to the private route.
 * Open files are copied into the open folder so the set travels whole.
 */
export function gatherFolder(dir, { root = defaultRoot(), defaults = {}, describe = null } = {}) {
  const items = [];
  const folderMeta = readJson(join(dir, "fieldwork.json")) ?? {};
  for (const file of walk(dir, 6)) {
    const ext = extname(file).toLowerCase();
    if (file.endsWith(".plan.json")) continue;
    const planFile = file.replace(/\.[^.]+$/, ".plan.json");
    const kind = AUDIO.has(ext) ? (existsSync(planFile) ? "probe" : "audio") : MIDI.has(ext) ? "midi" : SCORE.has(ext) ? "score" : null;
    if (!kind) continue;
    const side = readJson(file + ".json") ?? (kind === "probe" ? null : readJson(file.replace(/\.[^.]+$/, ".json"))) ?? {};
    const told = describe?.(file) ?? null;
    if (describe && !told) continue; // the source says this file isn't one of its own
    const extra = told ?? {};
    const meta = { ...defaults, ...extra, ...folderMeta, ...side, source: { ...(defaults.source ?? {}), ...(extra.source ?? {}), ...(folderMeta.source ?? {}), ...(side.source ?? {}) }, about: { ...(defaults.about ?? {}), ...(folderMeta.about ?? {}), ...guessAbout(file), ...(extra.about ?? {}), ...(side.about ?? {}) } };
    const bytes = readFileSync(file), hash = sha256(bytes);
    const fields = { kind, title: side.title ?? basename(file), path: file, sha256: hash, bytes: bytes.length, mediaType: media[ext] ?? null, licence: meta.licence, source: meta.source, about: meta.about, tags: meta.tags ?? [], ratings: meta.ratings ?? [], gathered: { by: "fieldwork gather folder" } };
    const { route, reasons } = routeFor(fields);
    let path = file;
    if (route === "open") {
      const dest = join(root, "open", "files", hash.slice(0, 2), `${hash.slice(0, 16)}${ext}`);
      mkdirSync(dirname(dest), { recursive: true });
      if (!existsSync(dest)) copyFileSync(file, dest);
      path = dest;
    }
    if (kind === "probe") {
      // the plan travels with the recording, under the same name
      const dest = path.replace(/\.[^.]+$/, ".plan.json");
      if (dest !== planFile && !existsSync(dest)) copyFileSync(planFile, dest);
      fields.about.plan = basename(dest);
    }
    const item = makeItem({ ...fields, path, route });
    if (reasons.length) item.about.privateBecause = reasons;
    if (route === "open") item.about.originalPath = file;
    items.push(item);
  }
  return items;
}

// ── Open sources from the registry (sources/open-sources.json) ───────────────

export function readSources(file = fileURLToPath(new URL("../sources/open-sources.json", import.meta.url))) {
  return JSON.parse(readFileSync(file, "utf8"));
}

const git = (args, cwd) => execFileSync("git", args, { cwd, stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 26 }).toString();

/** Where a source is kept on this computer before gathering: <root>/incoming/<id>. */
export const incomingDir = (root, id) => join(root, "incoming", id);

/**
 * The folders a source offers (from its git tree, without downloading the sounds), with how many
 * sound files each holds. Clones the tree only, the first time.
 */
export function sourceFolders(source, { root = defaultRoot() } = {}) {
  const dir = ensureClone(source, root);
  const counts = new Map();
  for (const f of git(["ls-tree", "-r", "--name-only", "HEAD"], dir).split("\n")) {
    if (!AUDIO.has(extname(f).toLowerCase()) || !included(source, f)) continue;
    const folder = f.slice(0, f.lastIndexOf("/"));
    counts.set(folder, (counts.get(folder) ?? 0) + 1);
  }
  return [...counts].map(([folder, files]) => ({ folder, files })).sort((a, b) => a.folder.localeCompare(b.folder));
}

function ensureClone(source, root) {
  if (!source.git) throw new Error(`${source.id} has no git address; fetch it by hand and use gather folder`);
  const dir = incomingDir(root, source.id);
  if (!existsSync(join(dir, ".git"))) {
    mkdirSync(dirname(dir), { recursive: true });
    // the tree only: sounds come down when a folder is asked for
    execFileSync("git", ["clone", "-q", "--depth", "1", "--filter=blob:none", "--no-checkout", source.git, dir], { stdio: "inherit" });
    git(["sparse-checkout", "set", "--no-cone", "/LICENSE*", "/README*", "/Readme*"], dir);
    git(["checkout", "-q"], dir);
  }
  return dir;
}

/**
 * Bring down some folders of a source and gather them into the open catalogue (or private, if a
 * file fails the open check). Each item carries the source's licence, its evidence, its credit,
 * and what the file's place says: instrument, playing style, loudness layer, round robin.
 * @param {object} source an entry of the registry
 * @param {string[]} folders paths inside the source, e.g. "Woodwinds/Flute/susNV"; none: its suggested ones
 */
export function fetchSource(source, folders = [], { root = defaultRoot() } = {}) {
  const dir = ensureClone(source, root);
  const want = (folders.length ? folders : source.suggested ?? []).map((f) => f.replace(/\/+$/, ""));
  if (!want.length) throw new Error("which folders? (fieldwork fetch <source> --list shows them)");
  for (const f of want) if (!included(source, f + "/")) throw new Error(`${f} isn't among the folders ${source.id} is taken for (${(source.include ?? []).join(", ")})`);
  const current = git(["sparse-checkout", "list"], dir).split("\n").filter(Boolean);
  git(["sparse-checkout", "set", "--no-cone", ...new Set([...current, ...want.map((f) => `/${f}/`)])], dir);
  git(["checkout", "-q"], dir);
  const items = [];
  for (const f of want) {
    const folder = join(dir, ...f.split("/"));
    // loudness layers are read per folder, so "the softest here" means something
    const files = walk(folder, 4).filter((p) => AUDIO.has(extname(p).toLowerCase()));
    const rels = new Map(files.map((p) => [p, relative(dir, p).split(/[\\/]/).join("/")]));
    const layers = [...new Set(files.map((p) => describePath(source, rels.get(p)).layer).filter((x) => x !== null))];
    // Libraries disagree on which C is middle C, even between instruments of one library, so
    // listen to a few files and move the names by whole octaves until they match what sounds.
    const octave = source.singleCycle ? { offset: 0, checked: 0 } : noteOffsetByEar(files.map((p) => ({ path: p, named: describePath(source, rels.get(p)).note })));
    const describe = (p) => {
      const rel = rels.get(p);
      if (!rel || !included(source, rel)) return null;
      const d = describePath(source, rel);
      const velocity = velocityFromLayer(d.layer, layers);
      const about = {
        ...(d.note !== undefined ? { note: d.note + octave.offset } : {}),
        ...(d.note !== undefined && octave.offset ? { noteNamedAs: d.note, noteCheck: `named ${octave.offset > 0 ? "an octave or more low" : "an octave or more high"}; moved ${octave.offset} semitones, by pitch on ${octave.checked} files of the folder` } : {}),
        ...(d.instrument ? { instrument: d.instrument } : {}), ...(d.articulation ? { articulation: d.articulation } : {}), ...(d.style ? { style: d.style } : {}),
        ...(d.layer !== null ? { layer: d.layer, layers: layers.length } : {}), ...(d.roundRobin !== null ? { roundRobin: d.roundRobin } : {}),
        ...(velocity !== null ? { velocity, velocityGuess: `from loudness layer ${d.layer} of ${layers.length} in its folder` } : {}),
        ...(source.singleCycle ? { singleCycle: source.singleCycle } : {}),
      };
      return { ...sourceFields(source, rel), about, tags: [source.id] };
    };
    items.push(...gatherFolder(folder, { root, describe }).map((x) => ({ ...x, gathered: { by: `fieldwork fetch ${source.id}`, folder: f } })));
  }
  return items;
}

/** A single cycle repeated to `length` samples, with short fades so it starts and stops cleanly. */
export function loopCycle(cycle, length) {
  const out = new Float32Array(length), fade = Math.min(441, length >> 3);
  for (let i = 0; i < length; i++) out[i] = cycle[i % cycle.length] * Math.min(1, i / fade, (length - 1 - i) / fade);
  return out;
}

/** The whole-octave move that makes file names match the pitch heard, from up to three files. */
export function noteOffsetByEar(files, { tries = 3 } = {}) {
  const named = files.filter((f) => f.named !== undefined && f.named !== null);
  const step = Math.max(1, Math.floor(named.length / tries));
  const pairs = [];
  for (let i = 0; i < named.length && pairs.length < tries; i += step) {
    try {
      const { samples, sampleRate } = readAudio(named[i].path);
      const part = samples.subarray(Math.floor(0.2 * sampleRate), Math.floor(3.2 * sampleRate));
      const voiced = analyzeAudio(part, sampleRate).frames.filter((f) => f.voiced).map((f) => hzToMidi(f.f0));
      if (voiced.length >= 10) pairs.push({ named: named[i].named, heard: voiced });
    } catch { /* an unreadable file says nothing about the names */ }
  }
  return { offset: octaveFromPitches(pairs), checked: pairs.length };
}

// ── Wikimedia Commons: files whose page says public domain or CC0 ─────────────

/**
 * Entries from a Commons API answer (prop=imageinfo with extmetadata). Pure, so it can be checked
 * without the network; `gatherCommons` fetches and downloads.
 */
export function commonsEntries(apiAnswer) {
  const pages = Object.values(apiAnswer?.query?.pages ?? {});
  const out = [];
  for (const p of pages) {
    const ii = p.imageinfo?.[0];
    if (!ii) continue;
    const md = ii.extmetadata ?? {};
    const val = (k) => (md[k]?.value ?? "").replace(/<[^>]+>/g, "").trim();
    const licence = normaliseLicence(val("LicenseShortName") || val("License"));
    out.push({
      title: p.title.replace(/^File:/, ""),
      url: ii.url, mime: ii.mime, size: ii.size,
      licence,
      source: { name: "Wikimedia Commons", url: ii.descriptionurl ?? `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title)}`, author: val("Artist") || null, evidence: `Commons page licence: ${val("LicenseShortName") || val("License") || "none"} (read ${new Date().toISOString().slice(0, 10)})` },
      about: { description: val("ImageDescription") || null, ...guessAbout(p.title) },
    });
  }
  return out;
}

/** Fetch a Commons category's audio files, keeping only those whose page says public domain or CC0. */
export async function gatherCommons(category, { root = defaultRoot(), limit = 50, about = {} } = {}) {
  const api = "https://commons.wikimedia.org/w/api.php";
  const qs = new URLSearchParams({ action: "query", format: "json", generator: "categorymembers", gcmtitle: category.startsWith("Category:") ? category : `Category:${category}`, gcmtype: "file", gcmlimit: String(Math.min(limit, 500)), prop: "imageinfo", iiprop: "url|size|mime|extmetadata", iiextmetadatafilter: "LicenseShortName|License|Artist|ImageDescription" });
  const res = await fetch(`${api}?${qs}`, { headers: { "User-Agent": "MTILT-Suite-Fieldwork/0.1 (gathering public-domain sound samples)" } });
  if (!res.ok) throw new Error(`Commons answered ${res.status}`);
  const entries = commonsEntries(await res.json()).filter((e) => (e.mime ?? "").startsWith("audio/") || /\.(wav|flac|ogg|oga|mp3)$/i.test(e.title));
  const items = [], skipped = [];
  for (const e of entries) {
    const fields = { kind: "audio", title: e.title, licence: e.licence, source: e.source, about: { ...about, ...e.about }, mediaType: e.mime, gathered: { by: `fieldwork gather commons ${category}` } };
    const { route, reasons } = routeFor(fields);
    if (route !== "open") { skipped.push({ title: e.title, reasons }); continue; }
    const r = await fetch(e.url, { headers: { "User-Agent": "MTILT-Suite-Fieldwork/0.1" } });
    if (!r.ok) { skipped.push({ title: e.title, reasons: [`download answered ${r.status}`] }); continue; }
    const bytes = new Uint8Array(await r.arrayBuffer()), hash = sha256(bytes), ext = extname(e.title).toLowerCase() || ".bin";
    const dest = join(root, "open", "files", hash.slice(0, 2), `${hash.slice(0, 16)}${ext}`);
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(dest, bytes);
    items.push(makeItem({ ...fields, route: "open", path: dest, sha256: hash, bytes: bytes.length }));
  }
  return { items, skipped };
}

// ── Probing Clair, offline ─────────────────────────────────────────────────────

/**
 * Play the probe plan through Clair's sounds and keep each recording with its plan. Clair is CC0,
 * so these may teach the open model.
 */
export function gatherClairProbe({ root = defaultRoot(), sounds = Object.keys(clairBank), sampleRate = 44100, plan = probePlan() } = {}) {
  const items = [];
  for (const sound of sounds) {
    const samples = renderClairOffline(plan.notes, { patch: clairBank[sound], sampleRate, tail: 1 });
    const bytes = writeWav(samples, sampleRate), hash = sha256(bytes);
    const dir = join(root, "open", "files", "probes", "clair");
    mkdirSync(dir, { recursive: true });
    const wav = join(dir, `${sound.replace(/\W+/g, "-").toLowerCase()}.wav`);
    writeFileSync(wav, bytes);
    writeFileSync(wav.replace(/\.wav$/, ".plan.json"), JSON.stringify(plan, null, 1));
    items.push(makeItem({
      kind: "probe", route: "open", title: `Clair, ${sound}: probe`, path: wav, sha256: hash, bytes: bytes.length, mediaType: "audio/wav",
      licence: "CC0-1.0",
      source: { name: "Clair EP 0.1 (MTILT Suite)", url: "https://github.com/Enkerli/mtilt-suite/tree/main/packages/clair", author: "Clair EP kit", evidence: "packages/clair/LICENSE: CC0 1.0; rendered offline by Fieldwork" },
      about: { synth: "Clair", patch: sound, family: "electric piano", plan: relative(dirname(wav), wav.replace(/\.wav$/, ".plan.json")), sampleRate },
      gathered: { by: "fieldwork probe clair" },
    }));
  }
  return items;
}

export { resolve, join };

// ── Learning and exporting from the catalogues ─────────────────────────────────

import { openCheck, weightOf, dataCard } from "./catalogue.js";
import { listen, learnStudy, STUDY_FORMAT, STUDY_V } from "./study.js";
import { studyFromProbe, noteFeatures, wrapStudy } from "./learn.js";
import { explainStudy, toClair } from "./words.js";
import { renderStudy } from "./voice.js";
import { closeness } from "./compare.js";
import { withShapeModel, fillInCheck } from "./articulate.js";

/** Listen to one catalogue entry (audio or probe): [{ analysis, notes, meta }]. */
export function listenToItem(item) {
  if (!item.path || !existsSync(item.path)) return [];
  let { samples, sampleRate } = readAudio(item.path);
  const meta = { id: item.id, title: item.title, licence: item.licence, route: item.route, ratings: item.ratings, weight: weightOf(item), ...item.about, ...(item.source?.name ? { sourceName: item.source.name } : {}), ...(item.source?.credit ? { credit: item.source.credit } : {}) };
  if (item.about?.singleCycle) {
    // one cycle of a wave: repeat it for a second and a half, a held note at the cycle's own pitch
    meta.note = hzToMidi(sampleRate / samples.length);
    samples = loopCycle(samples, Math.round(1.5 * sampleRate));
    meta.velocity ??= 100;
  }
  if (item.kind === "probe") {
    const plan = readJson(join(dirname(item.path), item.about.plan ?? basename(item.path).replace(/\.wav$/, ".plan.json")));
    if (plan) return studyFromProbe(samples, sampleRate, plan, meta).sources;
  }
  return [listen(samples, sampleRate, meta)];
}

/**
 * Learn a study from catalogue entries, save it (and its Clair sketch and its words) under studies/,
 * and say how close it came. Open only when every entry passes the open check.
 */
export function learnAndSave(items, { root = defaultRoot(), name, library = null, shape = true, check = false } = {}) {
  const sources = items.flatMap((x) => listenToItem(x));
  const study = learnStudy(sources, { name: name ?? items[0]?.title ?? "Study" });
  const open = items.every((x) => openCheck(x).ok);
  study.licence = open ? "CC0-1.0" : "NOASSERTION";
  study.route = open ? "open" : "private";
  study.localOnly = !open;
  study.clair = toClair(study);
  study.words = explainStudy(study);
  // the shape model, which fills in the colour between the notes heard
  if (shape) {
    try { withShapeModel(study, sources); } catch (e) { study.shapeSkipped = e.message; }
    if (study.shape && check) study.shape.fillIn = fillInCheck(sources);
  }
  // listening check: the first plain source's notes, played through the study, against the same stretch of sound
  const first = sources.find((s) => !s.meta.articulation || s.meta.articulation === "note") ?? sources[0];
  if (first) {
    const notes = first.notes.filter((n) => n.pitch !== null).map((n) => ({ t: n.t0, end: n.t1, n: n.pitch, vel: first.meta.velocity ?? 100 }));
    if (notes.length) study.check = closeness(first.samples, renderStudy(study, notes, { sampleRate: first.sampleRate, tail: 0.5 }), first.sampleRate);
  }
  const dir = join(root, "studies", study.route);
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `${study.name.replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-").toLowerCase() || "study"}.study.json`);
  writeFileSync(file, JSON.stringify(study, null, 1));
  let item = null;
  if (library) {
    // into the suite library, so the pieces that read it can find the study
    item = wrapStudy(study);
    const dir = existsSync(join(library, "items")) || !existsSync(library) ? join(library, "items") : library;
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, `fieldwork-study-${item.id}.json`), JSON.stringify(item, null, 1));
  }
  return { study, file, item };
}

/**
 * Write a route's training sets: note features for a synth model, an index of MIDI and scores for the
 * lines model, and a data card. The open export re-checks every entry; nothing private is ever written
 * into an open export.
 */
export function exportRoute(route, { root = defaultRoot(), out = join(root, "exports", route), log = () => {} } = {}) {
  const items = readCatalogue(root, route);
  const usable = route === "open" ? items.filter((x) => openCheck(x).ok) : items;
  mkdirSync(out, { recursive: true });
  const features = [], symbolic = [];
  for (const item of usable) {
    if (item.kind === "audio" || item.kind === "probe") {
      try {
        for (const src of listenToItem(item)) features.push(...noteFeatures(src, { item }));
        log(`listened: ${item.title}`);
      } catch (e) { log(`skipped ${item.title}: ${e.message}`); }
    } else if (item.kind === "midi" || item.kind === "score" || item.kind === "take") {
      symbolic.push({ id: item.id, kind: item.kind, title: item.title, path: item.path, licence: item.licence, route: item.route, weight: weightOf(item, ["overall", "playing"]), about: item.about, tags: item.tags });
    }
  }
  writeFileSync(join(out, "synth-notes.jsonl"), features.map((f) => JSON.stringify(f)).join("\n") + (features.length ? "\n" : ""));
  writeFileSync(join(out, "symbolic.jsonl"), symbolic.map((f) => JSON.stringify(f)).join("\n") + (symbolic.length ? "\n" : ""));
  writeFileSync(join(out, "DATACARD.md"), dataCard(items, { route }));
  return { out, notes: features.length, symbolic: symbolic.length, entries: usable.length, leftOut: items.length - usable.length };
}
