#!/usr/bin/env node
// SPDX-License-Identifier: CC0-1.0
/**
 * trace: pitch curves from recordings, from the command line.
 *
 *   trace <file.wav> [--preset any|voice|bass|sax|lead] [--fmin Hz] [--fmax Hz]
 *         [--out <base>] [--csv] [--json] [--mid] [--svg] [--one-channel [--bend 12]]
 *   trace voices <file.wav> --voices 2…6 [--sung] [--fmin Hz] [--fmax Hz] [--out <base>] [--frames]
 *                            every voice of an ensemble, lowest first, and its chords with
 *                            their voicings (docs/TRACE.md); --sung: singers (finds a voice an
 *                            octave or twelfth above another); --frames: the older frame-by-frame way
 *   trace train [folder…] [--bench] [--noisy] [--preset sax] [--middle-c C3] [--name "…"] [--out p.json]
 *                            learn a profile from material whose answer is known: folders of single
 *                            notes named by pitch (VCSL, VSCO), the benchmark's lines, the noisier ones
 *   trace learn <file.wav> --hints fixes.json [--profile p.json] [--out p.json]
 *                            learn from corrections to a trace (hints.js), into a profile
 *   trace bench              the synthetic benchmark (tools/compare.mjs)
 *   trace demo <folder>      renders the benchmark's lines as WAVs, with their true curves
 *
 * With no format flags it writes all four beside the input (<base>.trace.csv,
 * .trace.json, .trace.mid, .trace.svg) and prints a short description.
 *
 * --profile p.json traces with a learned profile; --hints fixes.json with corrections
 * ([{ t0, t1, midi | octave | silent | sound }], hints.js).
 *
 * The MIDI file is MPE: a member channel per note, bending ±48 semitones, the
 * form Vane, Clair and Menagerie play (any MPE synth does). --one-channel
 * writes the older form instead: one channel, the bend range from --bend.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { basename, join, dirname, resolve } from "node:path";
import { readWav, mixDown, writeWav } from "./wav.js";
import { track, runs, PRESETS } from "./track.js";
import { vibrato, range } from "./describe.js";
import { toCsv, toJson, toMidi, toMpe, toSvg, toMidiVoices, toCsvVoices } from "./export.js";
import { toNotes } from "./notes.js";
import { trackPoly } from "./poly.js";
import { trackEnsemble } from "./ensemble.js";
import { chordsOf, chordLine, chordsCsv } from "./chords.js";
import { trainProfile, learnFromCorrections, newProfile, namedNoteMidi } from "./learn.js";
import { readdirSync, statSync } from "node:fs";
import { scenes, render, choir, ensemble, noisyScenes } from "./bench.js";

const NAMES = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
const name = (m) => { const n = Math.round(m); const c = Math.round((m - n) * 100); return `${NAMES[((n % 12) + 12) % 12]}${Math.floor(n / 12) - 1}${c ? (c > 0 ? ` +${c}¢` : ` ${c}¢`) : ""}`; };

const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const opt = (f, d) => (args.includes(f) ? args[args.indexOf(f) + 1] : d);

if (!args.length || flag("--help") || flag("-h")) {
  const own = readFileSync(new URL(import.meta.url), "utf8").split("\n");
  console.log(own.slice(3, own.findIndex((l) => l.trim() === "*/")).map((l) => l.replace(/^ \* ?/, "")).join("\n"));
  process.exit(0);
}

if (args[0] === "bench") {
  await import("../tools/compare.mjs");
} else if (args[0] === "voices") {
  const file = args[1];
  const { sampleRate, channels } = readWav(new Uint8Array(readFileSync(file)));
  const x = mixDown(channels);
  const o = { voices: Number(opt("--voices", 4)) };
  if (flag("--sung")) o.preset = "sung";
  if (opt("--fmin")) o.fMin = Number(opt("--fmin"));
  if (opt("--fmax")) o.fMax = Number(opt("--fmax"));
  const t0 = Date.now();
  const { voices } = (flag("--frames") ? trackPoly : trackEnsemble)(x, sampleRate, o);
  const base = opt("--out", join(dirname(resolve(file)), basename(file).replace(/\.wav$/i, "")));
  writeFileSync(`${base}.voices.csv`, toCsvVoices(voices));
  writeFileSync(`${base}.voices.mid`, flag("--one-channel") ? toMidiVoices(voices, { bendRange: Number(opt("--bend", 12)) }) : toMpe(voices));
  console.log(`${basename(file)}: ${o.voices} voices traced in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  voices.forEach((v, i) => { const rg = range(v); console.log(`  voice ${i + 1}: ${rg ? `${name(rg.low)} to ${name(rg.high)}` : "not found"}`); });
  const chords = chordsOf(voices);
  writeFileSync(`${base}.chords.csv`, chordsCsv(chords));
  if (chords.length) { console.log("  chords (each voice's pitch, cents from equal temperament; a simple ratio above the root where it's within 12 cents):"); for (const c of chords) console.log("    " + chordLine(c)); }
  console.log(`  wrote ${base}.voices.csv, ${base}.voices.mid (${flag("--one-channel") ? "a channel per voice, lowest first" : "MPE, a channel per note"}) and ${base}.chords.csv`);
} else if (args[0] === "train") {
  const preset = opt("--preset", "any"), middleC = opt("--middle-c", "C4");
  const folders = args.slice(1).filter((a, i, all) => !a.startsWith("--") && !["--preset", "--middle-c", "--name", "--out", "--rounds"].includes(all[i - 1]));
  const ex = [];
  for (const dir of folders) for (const f of readdirSync(dir).filter((n) => /\.wav$/i.test(n)).sort()) {
    const midi = namedNoteMidi(f, middleC); if (midi === null) continue;
    const w = readWav(new Uint8Array(readFileSync(join(dir, f))));
    ex.push({ name: f, x: mixDown(w.channels), sampleRate: w.sampleRate, midi });
  }
  if (flag("--bench")) for (const s of scenes()) { const r = render(s.ph, s.timbre, s.opts); ex.push({ name: s.id, x: r.x, sampleRate: r.sampleRate, truth: r.truth, preset: s.preset }); }
  if (flag("--noisy")) for (const s of noisyScenes()) ex.push({ name: s.id, x: s.x, sampleRate: s.sampleRate, truth: s.truth, preset: s.preset });
  if (!ex.length) { console.error("trace train: nothing to learn from (give folders of named notes, or --bench / --noisy)"); process.exit(1); }
  console.log(`learning from ${ex.length} example${ex.length === 1 ? "" : "s"}…`);
  const { profile, before, after } = trainProfile(ex, { profile: newProfile(opt("--name", "My source"), preset), rounds: Number(opt("--rounds", 2)), onStep: (t) => console.log("  " + t) });
  const out = opt("--out", "trace-profile.json");
  writeFileSync(out, JSON.stringify(profile, null, 2) + "\n");
  console.log(`  score ${before.toFixed(3)} → ${after.toFixed(3)}; wrote ${out} (use it with --profile ${out})`);
} else if (args[0] === "learn") {
  const file = args[1];
  const { sampleRate, channels } = readWav(new Uint8Array(readFileSync(file)));
  const x = mixDown(channels);
  const profile = opt("--profile") ? JSON.parse(readFileSync(opt("--profile"), "utf8")) : newProfile(basename(file), opt("--preset", "any"));
  const hints = JSON.parse(readFileSync(opt("--hints"), "utf8"));
  const before = track(x, sampleRate, { profile });
  const { profile: next, lessons } = learnFromCorrections(profile, before, hints);
  const out = opt("--out", opt("--profile", "trace-profile.json"));
  writeFileSync(out, JSON.stringify(next, null, 2) + "\n");
  for (const l of lessons) console.log("  " + l);
  console.log(lessons.length ? `  wrote ${out}` : "  nothing to learn from these corrections (the trace already agreed)");
} else if (args[0] === "demo") {
  const folder = args[1] ?? "trace-demo";
  mkdirSync(folder, { recursive: true });
  for (const sc of scenes()) {
    const r = render(sc.ph, sc.timbre, sc.opts);
    writeFileSync(join(folder, `${sc.id}.wav`), writeWav(r.x, r.sampleRate));
    const hop = 0.004, rows = ["t,hz"];
    for (let t = 0; t < r.x.length / r.sampleRate; t += hop) rows.push(`${t.toFixed(4)},${r.truth(t).toFixed(4)}`);
    writeFileSync(join(folder, `${sc.id}.truth.csv`), rows.join("\n") + "\n");
    console.log(`${sc.id}.wav  ${sc.label}  (try: --preset ${sc.preset})`);
  }
  for (const parts of [2, 3, 4]) {
    const c = choir({ parts });
    writeFileSync(join(folder, `choir-${parts}.wav`), writeWav(c.x, c.sampleRate));
    console.log(`choir-${parts}.wav  ${parts} sung voices  (try: trace voices … --voices ${parts})`);
  }
  for (const [kind, label] of [["quartet", "a vocal quartet in close harmony (Cmaj7 Am9 Dm7 G13 Cmaj9 A♭7♯11 C6/9)"], ["sax", "a five-part sax section (Dm9 G13 Cmaj9 A7♭9 Dm9 D♭9♯11 C6/9)"]]) {
    const e = ensemble({ kind });
    writeFileSync(join(folder, `${kind}.wav`), writeWav(e.x, e.sampleRate));
    console.log(`${kind}.wav  ${label}  (try: trace voices … --voices ${e.parts})`);
  }
  for (const s of noisyScenes()) {
    writeFileSync(join(folder, `${s.id}.wav`), writeWav(s.x, s.sampleRate));
    console.log(`${s.id}.wav  ${s.label}  (try: --preset ${s.preset})`);
  }
} else {
  const file = args[0];
  const preset = opt("--preset", "any");
  if (!PRESETS[preset]) { console.error(`unknown preset ${preset}: ${Object.keys(PRESETS).join(", ")}`); process.exit(1); }
  const o = { preset };
  if (opt("--profile")) { o.profile = JSON.parse(readFileSync(opt("--profile"), "utf8")); if (!args.includes("--preset")) delete o.preset; }
  if (opt("--hints")) o.hints = JSON.parse(readFileSync(opt("--hints"), "utf8"));
  if (opt("--fmin")) o.fMin = Number(opt("--fmin"));
  if (opt("--fmax")) o.fMax = Number(opt("--fmax"));
  const { sampleRate, channels } = readWav(new Uint8Array(readFileSync(file)));
  const x = mixDown(channels);
  const t0 = Date.now();
  const curve = track(x, sampleRate, o);
  const base = opt("--out", join(dirname(resolve(file)), basename(file).replace(/\.wav$/i, "")));
  const any = ["--csv", "--json", "--mid", "--svg"].some(flag);
  const want = (f) => !any || flag(f);
  const wrote = [];
  if (want("--csv")) { writeFileSync(`${base}.trace.csv`, toCsv(curve)); wrote.push(`${base}.trace.csv`); }
  if (want("--json")) { writeFileSync(`${base}.trace.json`, toJson(curve, { source: basename(file), preset })); wrote.push(`${base}.trace.json`); }
  if (want("--mid")) { writeFileSync(`${base}.trace.mid`, flag("--one-channel") ? toMidi(curve, { bendRange: Number(opt("--bend", 12)) }) : toMpe(curve)); wrote.push(`${base}.trace.mid`); }
  if (want("--svg")) { writeFileSync(`${base}.trace.svg`, toSvg(curve, { title: basename(file) })); wrote.push(`${base}.trace.svg`); }
  const rg = range(curve), vib = vibrato(curve), rs = runs(curve);
  console.log(`${basename(file)}: ${(x.length / sampleRate).toFixed(1)} s traced in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  if (rg) console.log(`  ${rs.length} phrase${rs.length === 1 ? "" : "s"}, from ${name(rg.low)} to ${name(rg.high)}, centred on ${name(rg.middle)}`);
  else console.log("  nothing pitched found (try another --preset, or --fmin/--fmax)");
  if (vib) console.log(`  clearest vibrato: ${vib.rate.toFixed(1)} Hz, about ±${vib.depth.toFixed(0)} cents`);
  if (rg) console.log(`  ${toNotes(curve).length} notes for a synth (where it steps or re-attacks; the bends keep every cent)`);
  for (const w of wrote) console.log(`  wrote ${w}`);
}
