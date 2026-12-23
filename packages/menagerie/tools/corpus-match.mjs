#!/usr/bin/env node
// SPDX-License-Identifier: CC0-1.0
/**
 * Menagerie's matcher on the suite's CC0 instrument notes (packages/fieldwork/sources/test-corpus.json):
 * for each instrument, a few notes across its range from Fieldwork's catalogue, every engine, and the
 * closest engines with their distance (about 3 sounds alike, about 10 is the same family).
 *
 *   node packages/menagerie/tools/corpus-match.mjs [--fieldwork-root F] [--limit 4] [--out-dir D] [--md]
 *
 * Fetch the notes first (node tools/test-corpus.mjs fetch growlybass swagbass vcsl-tenor-sax vsco-orchestra-notes).
 * Each instrument takes a minute or two.
 */
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";

const here = dirname(fileURLToPath(import.meta.url));
const cli = join(here, "../src/cli.js");
const args = process.argv.slice(2);
const opt = (n, d) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : d);

export const INSTRUMENTS = [
  { label: "Electric bass, roundwounds (Growlybass)", words: ["growlybass"] },
  { label: "Electric bass, flatwounds (Swagbass)", words: ["swagbass"] },
  { label: "Tenor saxophone, non-vibrato (VCSL)", words: ["tenor saxophone", "sustain"] },
  { label: "Flute, sustained (VSCO 2 CE)", words: ["flute", "sustain"] },
  { label: "Trumpet, sustained (VSCO 2 CE)", words: ["trumpet", "sustain"] },
  { label: "Solo violin, arco with vibrato (VSCO 2 CE)", words: ["violin", "vibrato"] },
];

/** The "Closest engines" lines of a match run: [{ engine, distance, furthest }], and the glimpsed ones. */
export function parseMatch(text) {
  const out = [], lines = text.split("\n");
  const at = lines.findIndex((l) => l.startsWith("Closest engines"));
  for (const l of lines.slice(at + 1)) {
    const m = l.match(/^\s+(\d+(?:\.\d+)?)\s{2}(\S.*?)\s{2,}.*furthest on ([a-z ]+)/);
    if (m) out.push({ engine: m[2].trim(), distance: Number(m[1]), furthest: m[3].trim() });
  }
  const g = text.match(/Only glimpsed: (.*)/);
  return { closest: out, glimpsed: g ? g[1] : "", route: (text.match(/Route: (.*)/) ?? [])[1] ?? "" };
}

function main() {
  const root = opt("fieldwork-root", null), limit = opt("limit", "4"), outDir = opt("out-dir", join(tmpdir(), "menagerie-corpus"));
  const md = args.includes("--md");
  if (md) console.log("| Recordings | Notes | Closest engines (distance, furthest on) | Route |\n|---|---|---|---|");
  for (const ins of INSTRUMENTS) {
    const a = ["match", "--fieldwork", ...ins.words, "--limit", limit, "--out-dir", outDir, ...(root ? ["--fieldwork-root", root] : [])];
    let text;
    try { text = execFileSync(process.execPath, [cli, ...a], { encoding: "utf8", maxBuffer: 1 << 26 }); }
    catch (e) { console.log(`${ins.label}: ${e.message.split("\n")[0]}`); continue; }
    const r = parseMatch(text);
    if (!r.closest.length) { console.log(`${ins.label}: no notes found (fetch them first)`); continue; }
    const best = r.closest.slice(0, 3).map((c) => `${c.engine} ${c.distance} (${c.furthest})`).join(", ");
    if (md) console.log(`| ${ins.label} | ${limit} | ${best} | ${r.route.split(" ")[0]} |`);
    else console.log(`${ins.label}\n  ${best}\n  glimpsed: ${r.glimpsed}\n  ${r.route}`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main();
