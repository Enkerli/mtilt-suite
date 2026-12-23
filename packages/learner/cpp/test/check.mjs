// SPDX-License-Identifier: CC0-1.0
//
// The C++ learner against the TypeScript one: the same cases through both,
// every chord, frame and note compared.
//
//   node check.mjs <learner_check binary> [learner dist/index.js] [theory dist/index.js]
//
// The dists default to this package's and the theory package's builds
// (npm run build at the repo root makes them).

import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

/** Run every case through `bin` and the modules L (@enkerli/learner) and T (@enkerli/theory). */
export function runCheck(bin, L, T) {

function mulberry(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry(20261223);
const pick = (xs) => xs[Math.floor(rnd() * xs.length)];
const int = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));

const lines = [];   // input to the C++ side
const expect = [];  // what the TypeScript says, one entry per output line

// ── 1. Chord symbols ────────────────────────────────────────────────────
const header = readFileSync(resolve(here, "../LearnerChordTables.hpp"), "utf8");
const suffixes = [...header.matchAll(/\{ "((?:[^"\\]|\\.)*)", \d+ \},/g)].map((m) => m[1]).filter((s) => !/\s/.test(s));
const extra = ["m7b5", "m7♭5", "mi7", "min6", "mi", "min", "Δ7", "Δ", "M7", "Maj7", "7(b9,#11)", "7(♭9,♯11)", "maj7#11",
  "7alt", "13sus4", "7#9", "7♯9", "7b13", "6/9", "69", "add9", "°7", "ø7", "ø", "h7", "+", "+7", "aug7", "sus", "sus2",
  "foo", "7foo", "(add9)", "m(maj7)", "mM7", "-7", "-", "M", "MAJ7", "MIN7", "7(13)", "9(#11)", "13(b9)"];
const roots = ["C", "B♭", "Bb", "F#", "F♯", "E𝄫", "Cbb", "D##", "g", "a♭", "B", "Cb", "E#"];
const tokens = new Set();
for (const s of suffixes) tokens.add(pick(roots) + s);
for (const s of extra) for (const r of ["C", "Eb", "F#"]) tokens.add(r + s);
for (const t of ["Dm7/G", "C/E", "C/Eb", "B♭7/A♭", "Am/G#", "C/X", "C/", "Fmaj7/C/E", "IIm7", "V7", "bVII", "♭VII7", "vi", "iv7",
  "ii7♭5", "Imaj7", "IV/V", "#iv°", "N.C.", "NC", "X", "nc", "H7", "x", "7", "/G", "Iv", "IIII", "VIm", "b", "bb", "bVIIb5"]) tokens.add(t);
for (const t of tokens) {
  lines.push(`chord ${t}`);
  let c = null;
  try { c = L.chordFromSymbol(t); } catch { c = null; }
  expect.push({ kind: "chord", token: t, value: c ? `${c.symbol}|${c.rootPc}|${c.pcs.join(",")}` : "null" });
}

// ── 2. Frames from bar notation ─────────────────────────────────────────
const progChords = ["Dm7", "G7", "Cmaj7", "A7♭9", "B♭7", "E♭9", "F#m7b5", "B7alt", "Em", "C6/9", "Gsus4", "Abmaj7", "D7#11", "Fm6", "C"];
const progression = () => {
  const bars = [];
  const n = int(1, 6);
  for (let b = 0; b < n; b++) {
    if (b > 0 && rnd() < 0.15) { bars.push(pick(["%", "-"])); continue; }
    const k = rnd() < 0.7 ? 1 : int(2, rnd() < 0.2 ? 7 : 3);
    bars.push(Array.from({ length: k }, () => pick(progChords)).join(" "));
  }
  return bars.join(" | ");
};
for (let i = 0; i < 60; i++) {
  const text = progression();
  const bars = rnd() < 0.5 ? 0 : int(1, 9);
  lines.push(`frames 4 ${bars} ${text}`);
  const f = T.framesFromLeadsheet(text, { ticksPerBeat: 480, beatsPerBar: 4, ...(bars ? { bars } : {}) });
  expect.push({ kind: "frames", token: text, value: f.map((x) => [x.start, x.end, x.chord.symbol, x.chord.pcs.join(",")]) });
}

// ── 3. Live sessions: learn bars, generate takes ────────────────────────
const MODES = ["comping", "bass", "drums", "melody"];
const learnChords = ["Dm7", "G7", "Cmaj7", "B♭7", "E♭7♯9", "Am7", "F", "C7", "Gm7 C7", "Dm7 G7", "Fmaj7", "E7♭9", "Bm7b5 E7"];

function barNotes(mode, chordText) {
  const c = L.chordFromSymbol(chordText.split(" ")[0]);
  const triplet = rnd() < 0.2;
  const grid = triplet ? 3 : 4;
  const notes = [];
  const jitter = () => (rnd() < 0.5 ? 0 : (int(-20, 20) / 480));
  const tone = (lo, hi) => {
    const pcs = rnd() < 0.8 ? c.pcs : [c.rootPc + 1, c.rootPc + 2, c.rootPc + 6, c.rootPc + 11];
    const pc = pick(pcs);
    let p = lo + ((((pc - lo) % 12) + 12) % 12);
    if (p > hi) p -= 12;
    return Math.max(0, p);
  };
  const hits = mode === "comping" ? int(1, 6) : mode === "drums" ? int(2, 10) : int(1, 8);
  for (let h = 0; h < hits; h++) {
    const step = int(0, 4 * grid - 1);
    const start = Math.max(0, step / grid + jitter());
    const len = pick([0.25, 0.25, 0.5, 1, 0.125, 2, 0.75, 1 / 3]);
    const vel = int(30, 127);
    if (mode === "drums") { notes.push({ start, len, pitch: pick([36, 38, 42, 46, 49]), vel, ch: 10 }); continue; }
    if (mode === "comping") {
      const k = int(1, 4);
      for (let j = 0; j < k; j++) notes.push({ start: start + (rnd() < 0.2 ? 0.02 * j : 0), len, pitch: tone(52, 76) + 0 * j, vel, ch: 1 });
    } else if (mode === "bass") {
      notes.push({ start, len, pitch: tone(33, 55), vel, ch: 1 });
    } else {
      notes.push({ start, len, pitch: tone(60, 84), vel, ch: 1 });
    }
  }
  return notes;
}

const fmtNotes = (ns) => ns.map((n) => `${n.start} ${n.len} ${n.pitch} ${n.vel} ${n.ch}`).join(" ");

for (let cs = 0; cs < 120; cs++) {
  const mode = MODES[cs % 4];
  const session = new L.LiveSession();
  session.mode = mode;
  lines.push(`live ${mode}`);
  let index = int(0, 3);
  const nBars = int(1, 12);
  for (let b = 0; b < nBars; b++) {
    const learnOver = pick(learnChords);
    const notes = rnd() < 0.08 ? [] : barNotes(mode, learnOver);
    const bar = { index, num: 4, den: 4, notes, chordNotes: [] };
    lines.push(`bar ${index} 4 4 ${notes.length} ${fmtNotes(notes)} ${learnOver}`.replace(/  +/g, " "));
    expect.push({ kind: "bar", token: `case ${cs} bar ${b}`, value: session.learnBar(bar, { learnOver }) ? 1 : 0 });
    index += rnd() < 0.15 ? 2 : 1;
  }
  for (let t = 0; t < 3; t++) {
    const opts = {
      seed: int(0, 2 ** 31), pass: int(0, 5), variation: pick([0, 0.25, 0.5, 1, rnd()]), morph: pick([0, 0.3, 1, rnd()]),
      wander: pick([0, 0.25, 1, rnd()]), rounds: int(1, 4), bars: rnd() < 0.7 ? 0 : int(1, 8), channel: rnd() < 0.8 ? 0 : int(1, 16),
    };
    const prog = progression();
    lines.push(`take ${opts.seed} ${opts.pass} ${opts.variation} ${opts.morph} ${opts.wander} ${opts.rounds} ${opts.bars} ${opts.channel} ${prog}`);
    let r = null;
    try {
      r = session.take({
        progression: prog, seed: opts.seed, pass: opts.pass, variation: opts.variation, morph: opts.morph,
        wander: opts.wander, rounds: opts.rounds, ...(opts.bars ? { bars: opts.bars } : {}), ...(opts.channel ? { channel: opts.channel } : {}),
      });
    } catch { r = null; }
    expect.push({ kind: "take", token: `case ${cs} take ${t} (${mode})`, value: r ? [r.loop.lengthQ, r.loop.notes.map((n) => [n.start, n.len, n.pitch, n.vel, n.ch])] : null });
  }
}

// ── Run the C++ side and compare ────────────────────────────────────────
const run = spawnSync(bin, [], { input: lines.join("\n") + "\n", encoding: "utf8", maxBuffer: 1 << 28 });
if (run.status !== 0) return { bad: 1, summary: run.stderr || `exit ${run.status}`, report: [] };
const got = run.stdout.split("\n").filter(Boolean);
if (got.length !== expect.length) return { bad: 1, summary: `expected ${expect.length} lines, got ${got.length}`, report: [] };
const report = [];

const close = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a));
let bad = 0;
const counts = { chord: 0, frames: 0, bar: 0, take: 0, notes: 0 };
expect.forEach((e, i) => {
  const line = got[i];
  let ok = true;
  counts[e.kind]++;
  if (e.kind === "chord") ok = line === `chord ${e.value}`;
  else if (e.kind === "bar") ok = line === `bar ${e.value}`;
  else if (e.kind === "frames") {
    const v = JSON.parse(line.slice(7));
    ok = v.length === e.value.length && v.every((f, j) =>
      close(f[0], e.value[j][0]) && close(f[1], e.value[j][1]) && f[2] === e.value[j][2] && f[3] === e.value[j][3]);
  } else {
    const v = JSON.parse(line.slice(5));
    if (e.value === null || v === null) ok = e.value === v;
    else {
      counts.notes += e.value[1].length;
      ok = close(v[0], e.value[0]) && v[1].length === e.value[1].length && v[1].every((n, j) => n.every((x, k) => close(x, e.value[1][j][k])));
    }
  }
  if (!ok) {
    bad++;
    if (bad <= 8) report.push(`MISMATCH ${e.kind} ${e.token}\n  ts:  ${JSON.stringify(e.value).slice(0, 600)}\n  c++: ${line.slice(0, 600)}`);
  }
});
const summary = `${counts.chord} chords, ${counts.frames} progressions, ${counts.bar} bars learned, ${counts.take} takes (${counts.notes} notes): ${bad ? `${bad} MISMATCHES` : "all match"}`;
return { bad, summary, report };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [bin, learnerDist = resolve(here, "../../dist/index.js"), theoryDist = resolve(here, "../../../theory/dist/index.js")] =
    process.argv.slice(2);
  if (!bin) { console.error("usage: node check.mjs <learner_check binary> [learner dist] [theory dist]"); process.exit(2); }
  const L = await import(pathToFileURL(resolve(learnerDist)).href);
  const T = await import(pathToFileURL(resolve(theoryDist)).href);
  const r = runCheck(bin, L, T);
  for (const line of r.report) console.log(line);
  console.log(r.summary);
  process.exit(r.bad ? 1 : 0);
}
