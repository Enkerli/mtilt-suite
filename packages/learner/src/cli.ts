#!/usr/bin/env node
/**
 * msuite-learner — the learner from a terminal.
 *
 *   learn    <files-or-dirs…> --mode comping|bass|drums|melody -o model.json
 *            [--chord "B♭7" | --chord "B♭7 | E♭9"] [--manifest corpus.json]
 *            [--grid 2|3|4|6] [--meter 4/4] [--id name]
 *   generate <model.json> --progression "Dm7 | G7 | Cmaj7 | A7" -o take.mid
 *            [--bars N] [--seed N] [--pass N] [--morph 0..1] [--variation 0..1]
 *            [--wander 0..1] [--no-anticipate] [--bpm N] [--trace]
 *   inspect  <model.json> [--cells N]
 *   gloriarp <model.json> -o style-model.json [--chord "C7"] [--id name]
 *            a GloriArp style model, for MIDIcurator or `msuite accompany`
 *   morph    <a.mid> <b.mid> -o out-folder [--part drums|bass|lead|keys|band]
 *            [--steps 5] [--channel N]   a morph from a to b, side by side
 *            (band: every channel as its part, drums 10, bass 2, keys 3, lead 1)
 *   evolve   <a.mid> <b.mid> … -o out-folder [--stars a.mid=5,b.mid=2]
 *            [--part …] [--size 6] [--seed N]   the next generation
 *   map      <a.mid> <b.mid> <c.mid> <d.mid> --x 0..1 --y 0..1 -o out.mid [--part …]
 *            four patterns at the corners of a square, blended
 *   corners  <files-or-dirs…> --part drums|bass|lead|keys [--k 4]
 *            the archetypes in a corpus: the patterns a map can start from
 *
 * Licence for morph/evolve/map inputs: --licence CC0-1.0 --source "name" --evidence "…";
 * without them a pattern is private, and anything made from it stays private.
 *
 * A model file is what `learn` writes or what the plugin saves (a suite
 * library item holding the model); either works everywhere.
 *
 * A corpus is just a folder of .mid files. A manifest (JSON) can name the
 * chord each file was played against, which beats detection every time:
 *
 *   { "default": "B♭7", "files": { "clav-03.mid": "E♭9", "turn.mid": "Cm7 | F7" } }
 */

import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, mkdirSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import { clipFromSmf } from "./ingest.js";
import { Learner, serializeModel } from "./model.js";
import { readModelText, slugify } from "./library.js";
import { toStyleModel } from "./gloriarp.js";
import { serializeModel as serializeStyleModel } from "@enkerli/accompaniment";
import { detectGrid, type Grid } from "./cells.js";
import { generate } from "./generate.js";
import { takeToSmf } from "./smf.js";
import { describeModel } from "./describe.js";
import { MODES, type Clip, type Meter, type Mode } from "./types.js";
import { createSMF, readSmfNotes } from "@enkerli/midi";
import {
  analyzePattern, archetypes, arrangementFromNotes, describePattern, morphArrangement, morphSteps, nextPatterns, notesFromPattern,
  patternFromNotes, patternMap, PART_CHANNELS, type Arrangement, type PartKind, type Pattern,
} from "./patternmorph.js";

const USAGE = readFileSync(new URL(import.meta.url), "utf8").split("*/")[0]!
  .split("\n").slice(2).map((l) => l.replace(/^ \* ?/, "")).join("\n").trim();

interface Args { _: string[]; [k: string]: string | boolean | string[] }

function parseArgs(argv: string[]): Args {
  const a: Args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const t = argv[i]!;
    if (t === "-o") { a.o = argv[++i] ?? ""; continue; }
    if (t.startsWith("--no-")) { a[t.slice(5)] = false; continue; }
    if (t.startsWith("--")) {
      const k = t.slice(2), v = argv[i + 1];
      if (v === undefined || v.startsWith("--") || v === "-o") a[k] = true; else { a[k] = v; i++; }
      continue;
    }
    a._.push(t);
  }
  return a;
}

const str = (a: Args, k: string): string | undefined => (typeof a[k] === "string" ? (a[k] as string) : undefined);
const num = (a: Args, k: string): number | undefined => {
  const s = str(a, k);
  if (s === undefined) return undefined;
  const n = Number(s);
  if (!Number.isFinite(n)) throw new Error(`--${k} wants a number, got "${s}"`);
  return n;
};

/** Every .mid/.midi under the given paths, in a stable order. */
function midiFiles(paths: string[]): string[] {
  const out: string[] = [];
  const walk = (p: string) => {
    const s = statSync(p);
    if (s.isDirectory()) for (const e of readdirSync(p).sort()) walk(join(p, e));
    else if (/\.midi?$/i.test(p)) out.push(p);
  };
  for (const p of paths) {
    if (!existsSync(p)) throw new Error(`no such file or folder: ${p}`);
    walk(p);
  }
  return out;
}

function cmdLearn(a: Args): void {
  const mode = (str(a, "mode") ?? "comping") as Mode;
  if (!MODES.includes(mode)) throw new Error(`--mode is one of ${MODES.join(", ")}`);
  if (mode === "melody") console.warn("melody mode is provisional: it learns rhythm and chord functions, not yet phrase shape or key-relative motion");
  const out = str(a, "o");
  if (!out) throw new Error("learn: -o model.json is required");
  const files = midiFiles(a._);
  if (!files.length) throw new Error("learn: no .mid files found");
  const meterArg = str(a, "meter");
  let meter: Meter | undefined;
  if (meterArg) {
    const [n, d] = meterArg.split("/").map(Number);
    if (!n || !d) throw new Error(`--meter wants e.g. 4/4, got "${meterArg}"`);
    meter = { numerator: n, denominator: d };
  }
  const manifestPath = str(a, "manifest");
  const manifest = manifestPath ? JSON.parse(readFileSync(manifestPath, "utf8")) as { default?: string; files?: Record<string, string> } : null;
  const given = str(a, "chord");

  const clips: Clip[] = files.map((f) => {
    const rel = manifestPath ? relative(dirname(manifestPath), f) : basename(f);
    const chords = manifest?.files?.[rel] ?? manifest?.files?.[basename(f)] ?? given ?? manifest?.default;
    const clip = clipFromSmf(new Uint8Array(readFileSync(f)), basename(f), {
      mode, ...(chords ? { chords } : {}), ...(meter ? { meter } : {}),
    });
    if (manifest && chords && chords !== given) clip.context.chordSource = "manifest";
    return clip;
  });

  const gridArg = num(a, "grid");
  if (gridArg !== undefined && ![2, 3, 4, 6].includes(gridArg)) throw new Error("--grid is 2, 3, 4 or 6 steps a beat");
  const grid = (gridArg as Grid | undefined) ?? detectGrid(clips);
  const id = str(a, "id") ?? basename(out).replace(/\.json$/i, "");
  const learner = new Learner({ id, mode, grid });
  for (const c of clips) {
    learner.observe(c);
    const chords = c.context.chords ? [...new Set(c.context.chords.map((s) => s.chord.symbol))].join(" ") : "—";
    console.log(`  ${c.source}: ${c.notes.length} notes, chords ${chords} (${c.context.chordSource})`);
  }
  const model = learner.model();
  writeFileSync(out, serializeModel(model));
  console.log(`\n${describeModel(model, { cells: 4 })}\n\nwrote ${out}. It holds your clips' gestures: keep it with the corpus.`);
  console.log(`next: msuite-learner generate ${out} ${mode === "drums" ? "--bars 4" : '--progression "Dm7 | G7 | Cmaj7 | A7"'} -o take.mid`);
}

function cmdGenerate(a: Args): void {
  const path = a._[0];
  if (!path) throw new Error("generate: which model? msuite-learner generate model.json …");
  const model = readModelText(readFileSync(path, "utf8")).model;
  const out = str(a, "o") ?? "take.mid";
  const seed = num(a, "seed") ?? 1, pass = num(a, "pass") ?? 0;
  const take = generate(model, {
    ...(str(a, "progression") ? { progression: str(a, "progression")! } : {}),
    ...(num(a, "bars") !== undefined ? { bars: num(a, "bars")! } : {}),
    seed, pass,
    ...(num(a, "morph") !== undefined ? { morph: num(a, "morph")! } : {}),
    ...(num(a, "variation") !== undefined ? { variation: num(a, "variation")! } : {}),
    ...(num(a, "wander") !== undefined ? { wander: num(a, "wander")! } : {}),
    anticipate: a.anticipate !== false,
  });
  const provenance = `enkerli.learner take: model ${model.id} (${model.mode}) seed ${seed} pass ${pass}`
    + (str(a, "progression") ? ` over "${str(a, "progression")}"` : "");
  writeFileSync(out, takeToSmf(take, { bpm: num(a, "bpm") ?? 100, trackName: `${model.id} s${seed}p${pass}`, provenance }));
  if (a.trace) console.log(take.trace.join("\n"));
  console.log(`wrote ${out}: ${take.notes.length} notes over ${take.bars} bar(s) — ${provenance}`);
}

function cmdInspect(a: Args): void {
  const path = a._[0];
  if (!path) throw new Error("inspect: which model?");
  console.log(describeModel(readModelText(readFileSync(path, "utf8")).model, { cells: num(a, "cells") ?? 8 }));
}

function cmdGloriarp(a: Args): void {
  const path = a._[0];
  if (!path) throw new Error("gloriarp: which model? msuite-learner gloriarp model.json -o style-model.json");
  const { model, name } = readModelText(readFileSync(path, "utf8"));
  const id = str(a, "id") ?? slugify(name);
  const out = str(a, "o") ?? `${id}.style-model.json`;
  const style = toStyleModel(model, { id, note: `Learner model "${name}"`, ...(str(a, "chord") ? { chord: str(a, "chord")! } : {}) });
  writeFileSync(out, serializeStyleModel(style));
  console.log(`wrote ${out}: ${style.takes} bar(s) heard over ${style.frame.symbol}, ${style.slots.length} slots, role ${style.role}`);
  console.log(`next: msuite accompany --source ${out} --progression "Dm7 | G7 | Cmaj7 | A7" --pass 0`);
}

// ── Patterns: morph, evolve, map, corners ───────────────────────────────────

const PARTS: Array<PartKind | "band"> = ["drums", "bass", "lead", "keys", "band"];
function partOf(a: Args): PartKind | "band" {
  const p = (str(a, "part") ?? "lead") as PartKind | "band";
  if (!PARTS.includes(p)) throw new Error(`--part is one of ${PARTS.join(", ")}`);
  return p;
}
function sourcesOf(a: Args, file: string) {
  const licence = str(a, "licence"), evidence = str(a, "evidence");
  return [{ name: str(a, "source") ?? basename(file), ...(licence ? { licence } : {}), ...(evidence ? { evidence } : {}) }];
}
function readPattern(file: string, a: Args, part: PartKind): Pattern {
  const { ticksPerBeat, notes } = readSmfNotes(readFileSync(file));
  const ch = num(a, "channel");
  // readSmfNotes counts channels from 1, as --channel does
  const ns = notes.filter((n) => ch === undefined || n.channel === ch).map((n) => ({ pitch: n.pitch, start: n.startTick, dur: Math.max(1, n.durationTicks), vel: n.velocity ?? 96, channel: n.channel - 1 }));
  return patternFromNotes(ns, { tpq: ticksPerBeat, kind: part, name: basename(file).replace(/\.midi?$/i, ""), sources: sourcesOf(a, file) });
}
function readArrangement(file: string, a: Args): Arrangement {
  const { ticksPerBeat, notes } = readSmfNotes(readFileSync(file));
  return arrangementFromNotes(notes.map((n) => ({ pitch: n.pitch, start: n.startTick, dur: Math.max(1, n.durationTicks), vel: n.velocity ?? 96, channel: n.channel - 1 })), { tpq: ticksPerBeat, name: basename(file).replace(/\.midi?$/i, ""), sources: sourcesOf(a, file) });
}
function writePattern(file: string, parts: Pattern[], text: string): void {
  const notes = parts.flatMap((p) => notesFromPattern(p, { tpq: 480, channel: PART_CHANNELS[p.kind] - 1 })).map((n) => ({ pitch: n.pitch, startTick: n.start, durationTicks: n.dur, velocity: n.vel, channel: n.channel ?? 0 }));
  writeFileSync(file, createSMF(notes, { ticksPerBeat: 480, bpm: 100, textEvents: [{ tick: 0, text }] }));
}
function routeLine(parts: Pattern[]): string {
  return parts.every((p) => p.route === "open") ? "open (CC0: every source is public domain or CC0 with evidence)" : "private (stays yours)";
}

function cmdMorph(a: Args): void {
  const [fa, fb] = a._; if (!fa || !fb) throw new Error("morph: two MIDI files, a and b");
  const out = str(a, "o") ?? "morph"; mkdirSync(out, { recursive: true });
  const part = partOf(a), steps = num(a, "steps") ?? 5;
  if (part === "band") {
    const A = readArrangement(fa, a), B = readArrangement(fb, a);
    for (let i = 0; i < steps; i++) {
      const t = steps === 1 ? 0.5 : i / (steps - 1), m = morphArrangement(A, B, t);
      const f = join(out, `band-${String(Math.round(t * 100)).padStart(3, "0")}.mid`);
      writePattern(f, m.parts, `morph ${A.name} -> ${B.name} ${Math.round(t * 100)}%`);
      console.log(`${f}  ${m.parts.map((p) => `${p.kind}: ${describePattern(analyzePattern(p))}`).join(" | ")}`);
    }
    console.log(`route: ${routeLine([...A.parts, ...B.parts])}`);
    return;
  }
  const A = readPattern(fa, a, part), B = readPattern(fb, a, part);
  for (const s of morphSteps(A, B, steps)) {
    const f = join(out, `${part}-${String(Math.round(s.t * 100)).padStart(3, "0")}.mid`);
    writePattern(f, [s.pattern], s.pattern.name ?? "morph");
    console.log(`${f}  ${describePattern(s.analysis)}`);
  }
  console.log(`route: ${routeLine([A, B])}`);
}

function cmdEvolve(a: Args): void {
  if (a._.length < 1) throw new Error("evolve: one or more MIDI files");
  const part = partOf(a); if (part === "band") throw new Error("evolve: one part at a time for now (--part drums|bass|lead|keys)");
  const stars = new Map((str(a, "stars") ?? "").split(",").filter(Boolean).map((x) => { const [f, s] = x.split("="); return [basename(f!), Number(s)] as const; }));
  const rated = a._.map((f) => ({ pattern: readPattern(f, a, part), ...(stars.has(basename(f)) ? { stars: stars.get(basename(f))! } : {}) }));
  const out = str(a, "o") ?? "generation"; mkdirSync(out, { recursive: true });
  const gen = nextPatterns(rated, { size: num(a, "size") ?? 6, seed: num(a, "seed") ?? Date.now() % 100000 });
  gen.forEach((p, i) => {
    const f = join(out, `${part}-${i + 1}-${p.lineage?.op ?? "kept"}.mid`);
    writePattern(f, [p], p.name ?? "child");
    console.log(`${f}  ${describePattern(analyzePattern(p))}`);
  });
  console.log(`route: ${routeLine(gen)}`);
}

function cmdMap(a: Args): void {
  if (a._.length !== 4) throw new Error("map: four MIDI files, the corners (top left, top right, bottom left, bottom right)");
  const part = partOf(a); if (part === "band") throw new Error("map: one part (--part drums|bass|lead|keys)");
  const c = a._.map((f) => readPattern(f, a, part)) as [Pattern, Pattern, Pattern, Pattern];
  const m = patternMap(c, num(a, "x") ?? 0.5, num(a, "y") ?? 0.5), f = str(a, "o") ?? "map.mid";
  writePattern(f, [m], m.name ?? "map");
  console.log(`${f}  ${describePattern(analyzePattern(m))}\nroute: ${routeLine([m])}`);
}

function cmdCorners(a: Args): void {
  const part = partOf(a); if (part === "band") throw new Error("corners: one part (--part drums|bass|lead|keys)");
  const files = midiFiles(a._);
  const arch = archetypes(files.map((f) => readPattern(f, a, part)), num(a, "k") ?? 4);
  for (const x of arch) console.log(`${x.pattern.name}  (${x.members} alike)  ${describePattern(analyzePattern(x.pattern))}`);
}

function main(argv: string[]): void {
  const [cmd, ...rest] = argv;
  const a = parseArgs(rest);
  switch (cmd) {
    case "learn": return cmdLearn(a);
    case "generate": return cmdGenerate(a);
    case "inspect": return cmdInspect(a);
    case "gloriarp": return cmdGloriarp(a);
    case "morph": return cmdMorph(a);
    case "evolve": return cmdEvolve(a);
    case "map": return cmdMap(a);
    case "corners": return cmdCorners(a);
    default: console.log(USAGE);
  }
}

try { main(process.argv.slice(2)); }
catch (e) { console.error(`msuite-learner: ${(e as Error).message}`); process.exit(1); }
