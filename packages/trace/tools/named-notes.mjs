// SPDX-License-Identifier: CC0-1.0
/**
 * Trace on a folder of single-note samples whose names carry their note
 * (VCSL and VSCO style: "…_D4_…"). For each file: the median pitch against
 * the named note, the share of voiced frames within a quarter tone of it
 * (an octave or note error shows here), and any vibrato found.
 *
 *   node packages/trace/tools/named-notes.mjs <folder> [--preset sax] [--middle-c C3] [--pyin]
 *                                             [--any-case] [--only <text>]
 *
 * --any-case reads lower-case names too ("db2_f_rr1.wav", the Karoryfer basses' way: d♭2);
 * --only keeps the files whose names contain <text> (one layer or round robin, say "_f_rr1").
 */
import { readdirSync, readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { readWav, mixDown, writeWav } from "../src/wav.js";
import { track, PRESETS } from "../src/track.js";
import { hzToMidi, median } from "../src/dsp.js";
import { vibrato } from "../src/describe.js";

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const folder = args[0];
const preset = args.includes("--preset") ? args[args.indexOf("--preset") + 1] : "any";
const middleC = args.includes("--middle-c") ? args[args.indexOf("--middle-c") + 1] : "C4";
const usePyin = args.includes("--pyin");
const anyCase = args.includes("--any-case");
const only = args.includes("--only") ? args[args.indexOf("--only") + 1] : "";
const shift = 4 - Number(middleC.slice(1)); // names with middle C = C3 are an octave low
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const tmp = mkdtempSync(join(tmpdir(), "trace-named-"));

const rows = [];
const NAMED = anyCase ? /(?:^|[_\s-])([A-Ga-g])(#|b)?(-?\d)(?=[_\s.-])/ : /(?:^|[_\s-])([A-G])(#|b)?(-?\d)(?=[_\s.-])/;
for (const name of readdirSync(folder).filter((f) => /\.wav$/i.test(f) && f.includes(only)).sort()) {
  const m = name.match(NAMED);
  if (!m) continue;
  const named = 12 * (Number(m[3]) + shift + 1) + NOTE[m[1].toUpperCase()] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
  const { sampleRate, channels } = readWav(new Uint8Array(readFileSync(join(folder, name))));
  const x = mixDown(channels);
  const c = track(x, sampleRate, { preset });
  const ms = [];
  for (let k = 0; k < c.hz.length; k++) if (c.hz[k] > 0) ms.push(hzToMidi(c.hz[k]));
  if (!ms.length) { rows.push({ name, named, voiced: 0 }); continue; }
  const med = median(ms);
  const near = ms.filter((v) => Math.abs(v - named) < 0.5).length / ms.length;
  const vib = vibrato(c);
  const row = { name, named, voiced: ms.length, offsetCents: (med - named) * 100, near, vib };
  if (usePyin) {
    const wav = join(tmp, "x.wav"), csv = join(tmp, "x.csv");
    writeFileSync(wav, writeWav(x, sampleRate, { float: true }));
    const r = PRESETS[preset];
    execFileSync("python3", ["-I", join(here, "pyin.py"), wav, String(r.fMin), String(r.fMax), String(c.hop / sampleRate), csv]);
    const p = readFileSync(csv, "utf8").trim().split("\n").map((l) => Number(l.split(",")[1]));
    const diffs = [];
    for (let k = 0; k < Math.min(p.length, c.hz.length); k++) if (p[k] > 0 && c.hz[k] > 0) diffs.push(Math.abs(1200 * Math.log2(c.hz[k] / p[k])));
    const pm = p.filter((v) => v > 0).map(hzToMidi);
    row.pyinNear = pm.filter((v) => Math.abs(v - named) < 0.5).length / Math.max(1, pm.length);
    row.agreeCents = median(diffs);
  }
  rows.push(row);
}
for (const r of rows) {
  console.log([r.name.padEnd(42), String(r.named).padStart(3), r.voiced ? `${r.offsetCents.toFixed(1).padStart(7)}¢` : "  silent", r.voiced ? `${(100 * r.near).toFixed(0)}% near` : "",
    r.vib ? `vib ${r.vib.rate.toFixed(1)} Hz ±${r.vib.depth.toFixed(0)}¢` : "", r.pyinNear != null ? `pyin ${(100 * r.pyinNear).toFixed(0)}% near, agree ${r.agreeCents.toFixed(1)}¢` : ""].join("  "));
}
const ok = rows.filter((r) => r.voiced);
console.log(`\n${ok.length} files; median offset ${median(ok.map((r) => r.offsetCents)).toFixed(1)} cents; mean share near the named note ${(100 * ok.reduce((s, r) => s + r.near, 0) / ok.length).toFixed(1)}%`);
