#!/usr/bin/env node
// SPDX-License-Identifier: CC0-1.0
/**
 * The suite's public-domain and CC0 test material (packages/fieldwork/sources/test-corpus.json):
 * list it, and fetch it to build/corpus (never committed). Score files small enough to keep are in
 * packages/fieldwork/sources/test-corpus/ already; notes come through Fieldwork's open sources; old
 * recordings come from Wikimedia Commons, which only a Mac (or any machine with open internet) reaches.
 *
 *   node tools/test-corpus.mjs list
 *   node tools/test-corpus.mjs fetch <id> [<id>…]        one or more items
 *   node tools/test-corpus.mjs fetch --cloud             everything a cloud runner can reach (GitHub)
 *   node tools/test-corpus.mjs fetch --mac               the Commons recordings (needs open internet)
 *   node tools/test-corpus.mjs path <id>                 where an item's files are once fetched
 *
 * --dir <folder> (default build/corpus). Notes go to Fieldwork's library (--root as for `fieldwork`).
 * Commons recordings are fetched as the MP3 Commons makes of each file (afconvert on a Mac reads MP3;
 * it doesn't read Ogg), then written as WAV next to it, which is what Trace reads.
 */
import { readFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { platform } from "node:os";

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, "..");
const registryPath = join(repo, "packages/fieldwork/sources/test-corpus.json");
export const registry = () => JSON.parse(readFileSync(registryPath, "utf8"));

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const opt = (name, dflt) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : dflt);
const dir = resolve(opt("dir", join(repo, "build/corpus")));

/** Commons serves an MP3 of every audio file at a path made from the md5 of its name. */
export function commonsUrls(file) {
  const name = file.replace(/ /g, "_");
  const h = createHash("md5").update(name, "utf8").digest("hex");
  const q = encodeURIComponent(name).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
  return {
    mp3: `https://upload.wikimedia.org/wikipedia/commons/transcoded/${h[0]}/${h.slice(0, 2)}/${q}/${q}.mp3`,
    original: `https://upload.wikimedia.org/wikipedia/commons/${h[0]}/${h.slice(0, 2)}/${q}`,
  };
}

/** Where an item's files are (or will be). */
export function itemPath(it) {
  if (it.fetch?.how === "archive") return resolve(repo, it.fetch.to);
  if (it.file) return join(repo, "packages/fieldwork/sources", it.file);
  if (it.fetch?.how === "commons") return join(dir, it.id, `${it.id}.wav`);
  if (it.fetch?.how === "git") return join(dir, it.id);
  if (it.fetch?.how === "fieldwork") return `Fieldwork library (fieldwork fetch ${it.fetch.source} …); the files themselves under its incoming/${it.fetch.source}/`;
  return null;
}

function toWav(src, out) {
  if (platform() === "darwin") execFileSync("afconvert", ["-f", "WAVE", "-d", "LEI16", src, out], { stdio: "inherit" });
  else execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", src, out], { stdio: "inherit" });
}

async function fetchItem(it) {
  const f = it.fetch;
  if (it.file && f?.how !== "archive") { console.log(`${it.id}: already here, ${itemPath(it)}`); return; }
  if (!f) { console.log(`${it.id}: nothing to fetch`); return; }
  if (f.how === "fieldwork") {
    const extra = opt("root") ? ["--root", opt("root")] : [];
    console.log(`${it.id}: fieldwork fetch ${f.source} ${f.folders.join(" ")}`);
    execFileSync(process.execPath, [join(repo, "packages/fieldwork/src/cli.js"), "fetch", f.source, ...f.folders, ...extra], { stdio: "inherit" });
    return;
  }
  if (f.how === "archive") {
    const to = resolve(repo, f.to);
    mkdirSync(to, { recursive: true });
    execFileSync("tar", ["-xzf", join(repo, "packages/fieldwork/sources", f.file), "-C", to], { stdio: "inherit" });
    console.log(`${it.id}: ${to}`);
    return;
  }
  if (f.how === "git") {
    const to = join(dir, it.id);
    if (!existsSync(to)) {
      mkdirSync(dir, { recursive: true });
      execFileSync("git", ["clone", "-q", "--depth", "1", "--filter=blob:none", "--sparse", f.repo, to], { stdio: "inherit" });
    }
    execFileSync("git", ["-C", to, "sparse-checkout", "set", "--no-cone", ...f.paths.map((p) => `/${p}`)], { stdio: "inherit" });
    console.log(`${it.id}: ${to}`);
    return;
  }
  if (f.how === "commons") {
    const to = join(dir, it.id);
    mkdirSync(to, { recursive: true });
    const { mp3, original } = commonsUrls(f.file);
    let got = null;
    for (const [url, ext] of [[mp3, "mp3"], [original, f.file.split(".").pop()]]) {
      const res = await fetch(url, { headers: { "User-Agent": "mtilt-test-corpus/1 (open test material)" } });
      if (res.ok) { got = join(to, `${it.id}.${ext}`); writeFileSync(got, Buffer.from(await res.arrayBuffer())); break; }
    }
    if (!got) throw new Error(`${it.id}: Commons didn't answer for ${f.file}`);
    toWav(got, join(to, `${it.id}.wav`));
    writeFileSync(join(to, "LICENCE.txt"), `${it.title}\n${it.licence}\n${it.evidence}\n${it.page ?? ""}\n`);
    console.log(`${it.id}: ${join(to, `${it.id}.wav`)}`);
  }
}

async function main() {
  const [cmd, ...rest] = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && ["--dir", "--root"].includes(args[i - 1])));
  const reg = registry();
  if (!cmd || cmd === "list") {
    for (const it of reg.items) console.log(`${it.id.padEnd(32)} ${it.kind.padEnd(9)} ${(it.where ?? "here").padEnd(5)} ${it.licence.padEnd(13)} ${it.for.join(", ")}\n${" ".repeat(33)}${it.title}${it.status ? `\n${" ".repeat(33)}(${it.status})` : ""}`);
    console.log("\nLeft out:");
    for (const l of reg.leftOut) console.log(`  ${l.name}: ${l.why}`);
    return;
  }
  if (cmd === "path") { for (const id of rest) console.log(itemPath(reg.items.find((x) => x.id === id))); return; }
  if (cmd === "fetch") {
    let items = reg.items.filter((x) => rest.includes(x.id));
    if (flag("cloud")) items = reg.items.filter((x) => x.where === "cloud");
    if (flag("mac")) items = reg.items.filter((x) => x.where === "mac");
    if (!items.length) throw new Error("which items? (list shows them; or --cloud, --mac)");
    for (const it of items) await fetchItem(it);
    return;
  }
  throw new Error(`unknown command ${cmd}`);
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch((e) => { console.error(e.message); process.exit(1); });
