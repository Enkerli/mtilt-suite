#!/usr/bin/env node
// SPDX-License-Identifier: CC0-1.0
/**
 * menagerie: the command line for modelling, morphing and evolving presets.
 *
 *   menagerie engines
 *   menagerie render <engine> [--preset NAME | --file P.json] [--notes 60,64,67] [--out x.wav]
 *   menagerie match <a.wav …> [--note N] [--engines fm,modal] [--budget 160] [--keep 4]
 *   menagerie match --fieldwork <words…>          (recordings from Fieldwork's catalogues, with their licences)
 *   menagerie match --study S.study.json          (a sound Fieldwork learned, played at a few notes)
 *   menagerie match --like P.json                 (another preset, heard on every other engine)
 *   menagerie morph <a.json> <b.json> [--steps 5] [--demo x.wav]
 *   menagerie evolve <p.json …> [--stars a.json=5,b.json=2] [--size 8] [--demo x.wav]
 *   menagerie drift <p.json> [--seconds 16] [--width 0.1] [--rate 0.3] [--out x.wav]
 *   menagerie sampler <files…> [--name N]          (a PCM preset from recordings, one per note)
 *   menagerie check [engines…]                    (does the measure point the right way for each engine?)
 *
 * Presets go to ~/Music/MTILT/Menagerie/presets/<route>/ unless --out-dir says otherwise.
 * Licence flags for recordings given by path: --licence CC0-1.0 --source "VSCO 2 CE" --url … --evidence "LICENSE read …".
 * Without them a recording is private.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { ENGINES, SYNTH_ENGINES, engineById, getEngine } from "./engines/index.js";
import { renderNotes } from "./engine.js";
import { concordance, guessNote, matchSound, targetFromAudio, targetsFromPreset } from "./match.js";
import { inherit, isPreset, levelFor, levelGain, makePreset } from "./preset.js";
import { MorphPlayer, morphSeries, planMorph } from "./morph.js";
import { Drift, nextGeneration } from "./evolve.js";
import { describe } from "./words.js";
import { readAudio } from "../../fieldwork/src/node.js";
import { writeWav } from "../../fieldwork/src/wav.js";
import { guessAbout, openCheck } from "../../fieldwork/src/catalogue.js";

const args = process.argv.slice(2), flags = {}, pos = [];
for (let i = 0; i < args.length; i++) {
  if (args[i].startsWith("--")) { const k = args[i].slice(2); const v = args[i + 1] && !args[i + 1].startsWith("--") ? args[++i] : true; flags[k] = v; }
  else pos.push(args[i]);
}
const say = (...x) => console.log(...x);
const tilde = (p) => String(p).replace(/^~/, homedir());
const home = join(homedir(), "Music", "MTILT", "Menagerie");
const outDir = (route) => { const d = flags["out-dir"] ? resolve(tilde(flags["out-dir"])) : join(home, "presets", route); mkdirSync(d, { recursive: true }); return d; };
const slug = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "preset";
const num = (v, d) => (v === undefined || v === true ? d : Number(v));

function save(preset) {
  let f = join(outDir(preset.route), `${slug(preset.name)}.preset.json`);
  // never write over a different preset of the same name
  if (existsSync(f)) { try { if (JSON.parse(readFileSync(f, "utf8")).id !== preset.id) f = f.replace(/\.preset\.json$/, `-${String(preset.id).slice(0, 6)}.preset.json`); } catch { /* keep f */ } }
  // recordings stay where they are: a preset keeps their paths, not their samples
  const assets = preset.assets?.samples ? { ...preset.assets, samples: preset.assets.samples.map(({ data, ...z }) => z) } : preset.assets;
  writeFileSync(f, JSON.stringify({ ...preset, assets }, null, 2) + "\n");
  return f;
}
function readPreset(path) {
  const x = JSON.parse(readFileSync(resolve(tilde(path)), "utf8"));
  const p = isPreset(x) ? x : isPreset(x.payload) ? x.payload : null;
  if (!p) throw new Error(`${path} isn't a Menagerie preset`);
  const assets = loadAssets(p.assets, dirname(resolve(tilde(path))));
  return { ...p, assets, level: p.level ?? levelFor(getEngine(p.engine), p.params, assets) };
}
/** Sample paths in a preset's assets, read into memory (relative paths from the preset's folder). */
function loadAssets(assets, base) {
  if (!assets?.samples) return assets;
  return { ...assets, samples: assets.samples.map((z) => (z.data ? z : (() => { const a = readAudio(resolve(base, tilde(z.path))); return { ...z, data: a.samples, sampleRate: a.sampleRate }; })())) };
}
function wav(path, samples, sr) {
  let peak = 0; for (const v of samples) peak = Math.max(peak, Math.abs(v));
  const g = peak > 0.95 ? 0.95 / peak : 1;
  const out = g === 1 ? samples : samples.map((v) => v * g);
  mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, writeWav(out, sr));
  return path;
}
const phrase = (base = 60) => [0, 4, 7, 12, 7, 4].map((d, i) => ({ t: i * 0.35, dur: 0.3, n: base + d, vel: 0.55 + 0.07 * i })).concat([{ t: 2.2, dur: 1.4, n: base, vel: 0.8 }, { t: 2.2, dur: 1.4, n: base + 7, vel: 0.7 }]);
const progress = () => { let last = 0; return (s) => { const now = Date.now(); if (now - last > 1500) { last = now; process.stderr.write(`  ${s.engine}: ${s.evals} tried, best ${s.best.toFixed(1)}\n`); } }; };

function sourcesFromFlags(label) {
  if (!flags.licence) return [{ name: label, licence: "NOASSERTION", route: "private" }];
  const s = { name: flags.source ?? label, licence: flags.licence, url: flags.url ?? null, evidence: flags.evidence ?? null };
  const check = openCheck({ route: "open", licence: s.licence, source: { name: s.name, url: s.url, evidence: s.evidence }, about: { description: label }, kind: "audio" });
  return [{ ...s, route: check.ok ? "open" : "private", ...(check.ok ? {} : { privateBecause: check.reasons }) }];
}

async function targetsFromFiles(files) {
  const targets = [], sources = [];
  for (const f of files) {
    const a = readAudio(resolve(tilde(f)));
    const about = guessAbout(f);
    const note = flags.note ? Number(flags.note) : about.note ?? (await guessNote(a.samples, a.sampleRate));
    if (note == null) { say(`  ${basename(f)}: no pitch found, left out`); continue; }
    targets.push(targetFromAudio(a.samples, a.sampleRate, { note, velocity: num(flags.velocity, 0.8), hold: flags.hold ? Number(flags.hold) : undefined, label: basename(f) }));
    sources.push(...sourcesFromFlags(basename(f)));
  }
  return { targets, sources };
}

/** Recordings from Fieldwork's catalogues, chosen by words, with their own licences and routes. */
function targetsFromFieldwork(words) {
  const root = resolve(tilde(flags["fieldwork-root"] ?? join(homedir(), "Music", "MTILT", "Fieldwork")));
  const read = (route) => { const f = join(root, route, "catalogue.jsonl"); return existsSync(f) ? readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []; };
  const all = [...read("open"), ...read("private")].filter((x) => (x.kind === "audio" || x.kind === "probe") && x.path && x.about?.articulation !== "release");
  const q = words.map((w) => w.toLowerCase());
  const text = (x) => [x.title, x.about?.instrument, x.about?.articulation, x.source?.name, ...(x.tags ?? [])].filter(Boolean).join(" ").toLowerCase();
  let found = all.filter((x) => q.every((w) => text(x).includes(w)));
  const limit = num(flags.limit, 6);
  // spread the notes: every so many, so a few recordings cover the range
  if (found.length > limit) { found.sort((a, b) => (a.about?.note ?? 0) - (b.about?.note ?? 0)); const step = found.length / limit; found = Array.from({ length: limit }, (_, i) => found[Math.floor(i * step)]); }
  const targets = [], sources = [];
  for (const x of found) {
    if (!existsSync(x.path)) { say(`  ${x.title}: file not found at ${x.path}`); continue; }
    const a = readAudio(x.path);
    const note = x.about?.note ?? guessAbout(x.path).note;
    if (note == null) continue;
    const vel = x.about?.velocity ? x.about.velocity / 127 : 0.8;
    targets.push(targetFromAudio(a.samples, a.sampleRate, { note, velocity: vel, label: x.title }));
    const ok = openCheck(x).ok;
    sources.push({ name: x.title, licence: x.licence, url: x.source?.url ?? null, evidence: x.source?.evidence ?? `Fieldwork catalogue entry ${x.id}`, route: ok ? "open" : "private", fieldwork: x.id });
  }
  return { targets, sources };
}

async function main() {
  const [cmd, ...rest] = pos;
  if (!cmd || cmd === "help") { say(readFileSync(new URL(import.meta.url), "utf8").split("\n").filter((l) => l.startsWith(" *")).slice(0, 22).map((l) => l.slice(3)).join("\n")); return; }

  if (cmd === "engines") {
    for (const e of ENGINES) say(`${e.id.padEnd(13)} ${String(e.params.length).padStart(2)} settings  ${Object.keys(e.presets).join(", ")}\n${" ".repeat(14)}${e.summary}`);
    return;
  }

  if (cmd === "render") {
    const e = getEngine(rest[0] ?? "fm");
    const preset = flags.file ? readPreset(flags.file) : { engine: e.id, params: e.presets[flags.preset] ?? {} };
    const notes = flags.notes ? String(flags.notes).split(",").map((n, i) => ({ t: i * 0.6, dur: 0.5, n: Number(n), vel: 0.8 })) : phrase();
    const x = renderNotes(getEngine(preset.engine), preset.params, notes, { sampleRate: 44100, tail: 1.5, assets: preset.assets, gain: 0.5 * levelGain(preset) });
    say(`Wrote ${wav(resolve(tilde(flags.out ?? `${slug(flags.preset ?? e.id)}.wav`)), x, 44100)}`);
    return;
  }

  if (cmd === "match") {
    let targets, sources, label;
    if (flags.study) {
      const s = JSON.parse(readFileSync(resolve(tilde(flags.study)), "utf8")), study = s.payload ?? s;
      const lo = study.range?.low ?? 48, hi = study.range?.high ?? 72;
      targets = targetsFromPreset(engineById.study, {}, { notes: [lo + 4, Math.round((lo + hi) / 2), hi - 4], assets: { study } });
      sources = [{ name: `Fieldwork study: ${study.name}`, licence: study.licence ?? "NOASSERTION", route: study.route === "open" ? "open" : "private", evidence: study.route === "open" ? "a Fieldwork study on the open route" : null }];
      label = study.name;
    } else if (flags.like) {
      const p = readPreset(flags.like);
      targets = targetsFromPreset(getEngine(p.engine), p.params, { assets: p.assets });
      ({ sources } = inherit([p])); label = p.name;
    } else if (flags.fieldwork) {
      ({ targets, sources } = targetsFromFieldwork([flags.fieldwork, ...rest].filter((x) => x !== true)));
      label = [flags.fieldwork, ...rest].join(" ");
    } else {
      if (!rest.length) throw new Error("which recordings? (or --fieldwork words, --study file, --like preset)");
      ({ targets, sources } = await targetsFromFiles(rest));
      label = flags.name ?? basename(rest[0]).replace(/\.[^.]+$/, "");
    }
    if (!targets.length) throw new Error("no notes to match");
    say(`Matching ${targets.length} note${targets.length > 1 ? "s" : ""} of "${label}"…`);
    const engines = flags.engines ? String(flags.engines).split(",").map(getEngine) : SYNTH_ENGINES.filter((e) => !flags.like || e.id !== readPreset(flags.like).engine);
    const res = matchSound(targets, { engines, budget: num(flags.budget, 160), keep: num(flags.keep, 4), onStep: progress() });
    say(`\nClosest engines (lower is closer; about 3 sounds alike, 10 is the same family):`);
    const saved = [];
    for (const r of res.ranked) {
      const preset = makePreset({ engine: r.engine, params: r.params, name: `${label} (${getEngine(r.engine).name})`, sources, lineage: { op: "matched", parents: [], note: `to ${targets.length} note(s) of ${label}` }, fit: { distance: r.distance, parts: r.parts, measure: "menagerie-features/1", evals: r.evals } });
      const f = save(preset); saved.push({ preset, f });
      const d = describe(preset);
      say(`  ${r.distance.toFixed(1).padStart(5)}  ${getEngine(r.engine).name.padEnd(18)} ${d.fit}\n         ${d.standouts.join("; ")}\n         → ${f}`);
    }
    if (res.glimpsed.length) say(`  Only glimpsed: ${res.glimpsed.map((g) => `${g.engine} ${g.distance.toFixed(1)}`).join(", ")}`);
    say(`Route: ${saved[0]?.preset.route ?? "?"} (${saved[0]?.preset.route === "open" ? "CC0, every source open" : "private, stays on this computer"})`);
    if (flags.demo) {
      // each match playing the target's notes in turn
      const sr = 44100, parts = [];
      for (const { preset } of saved) parts.push(renderNotes(getEngine(preset.engine), preset.params, targets.map((t, i) => ({ t: i * 1.1, dur: Math.min(0.9, t.hold), n: t.note, vel: t.velocity })), { sampleRate: sr, tail: 0.8, gain: 0.5 * levelGain(preset) }));
      const len = parts.reduce((s, p) => s + p.length + sr / 2, 0), out = new Float32Array(len);
      let at = 0; for (const p of parts) { out.set(p, at); at += p.length + sr / 2; }
      say(`Demo: ${wav(resolve(tilde(flags.demo)), out, sr)} (the matches in the order above)`);
    }
    return;
  }

  if (cmd === "morph") {
    const [a, b] = [readPreset(rest[0]), readPreset(rest[1])];
    if (a.engine !== b.engine) say(`Building a bridge: ${a.name} heard on ${getEngine(b.engine).name}…`);
    const plan = planMorph(a, b, { budget: num(flags.budget, 80), onStep: progress() });
    if (plan.bridge) say(`  Bridge: ${save(plan.bridge)} (${describe(plan.bridge).fit})`);
    const steps = num(flags.steps, 5);
    for (const p of morphSeries(plan, steps)) say(`  ${save(p)}`);
    if (flags.demo) {
      // a held chord while the morph sweeps from a to b, then the phrase at five points
      const sr = 44100, secs = 8, n = sr * (secs + 1.5), out = new Float32Array(n);
      const player = new MorphPlayer(plan, sr);
      for (const note of [55, 60, 64]) player.noteOn(note, 0.75);
      for (let at = 0; at < n; at += 256) {
        player.setT(Math.min(1, at / (secs * sr)));
        if (at >= secs * sr && at < secs * sr + 256) for (const note of [55, 60, 64]) player.noteOff(note);
        player.render(out, at, Math.min(n, at + 256));
      }
      say(`Demo: ${wav(resolve(tilde(flags.demo)), out, sr)} (a chord held while ${a.name} becomes ${b.name})`);
    }
    return;
  }

  if (cmd === "evolve") {
    const stars = Object.fromEntries(String(flags.stars ?? "").split(",").filter(Boolean).map((x) => { const [f, s] = x.split("="); return [resolve(tilde(f)), Number(s)]; }));
    const rated = rest.map((f) => ({ preset: readPreset(f), stars: stars[resolve(tilde(f))] }));
    const { bridgeFor } = await import("./morph.js");
    const gen = nextGeneration(rated, { size: num(flags.size, 8), keep: num(flags.keep, 2), amount: num(flags.amount, 0.08), seed: num(flags.seed, Date.now() & 0xffff), bridge: (p, id) => bridgeFor(p, id, { budget: 40 }) });
    say(`Next generation (${gen.length}):`);
    for (const p of gen) say(`  ${p.lineage.op.padEnd(8)} ${save(p)}`);
    if (flags.demo) {
      const sr = 44100, parts = gen.map((p) => renderNotes(getEngine(p.engine), p.params, phrase(), { sampleRate: sr, tail: 0.6, assets: p.assets, gain: 0.5 * levelGain(p) }));
      const out = new Float32Array(parts.reduce((s, p) => s + p.length + sr / 3, 0)); let at = 0;
      for (const p of parts) { out.set(p, at); at += p.length + sr / 3; }
      say(`Demo: ${wav(resolve(tilde(flags.demo)), out, sr)} (each child in the order above)`);
    }
    return;
  }

  if (cmd === "drift") {
    const p = readPreset(rest[0]), e = getEngine(p.engine), sr = 44100, secs = num(flags.seconds, 16);
    const { Host } = await import("./engine.js");
    const host = new Host(e, sr, { voices: 6 }); if (p.assets) host.setAssets(p.assets);
    const drift = new Drift(p, { width: num(flags.width, 0.1), rate: num(flags.rate, 0.3) });
    const n = Math.round(sr * (secs + 2)), out = new Float32Array(n);
    host.setParams(p.params);
    const chords = [[48, 55, 64], [45, 52, 60], [41, 48, 57], [43, 50, 59]];
    for (let at = 0, k = -1; at < n; at += 512) {
      const which = Math.floor(at / (sr * (secs / 4)));
      if (which !== k && which < 4) { if (k >= 0) for (const m of chords[k]) host.noteOff(m); k = which; for (const m of chords[k]) host.noteOn(m, 0.7); }
      if (which >= 4 && k === 3) { for (const m of chords[3]) host.noteOff(m); k = 4; }
      host.setParams(drift.step(512 / sr));
      host.render(out, at, Math.min(n, at + 512));
    }
    const g = 0.5 * levelGain(p); for (let i = 0; i < n; i++) out[i] *= g;
    say(`Wrote ${wav(resolve(tilde(flags.out ?? `${slug(p.name)}-drift.wav`)), out, sr)} (${secs} s of ${p.name} wandering)`);
    if (flags.keep) { const kept = makePreset({ engine: e.id, params: drift.settle(), name: `${p.name} (drifted)`, ...inherit([p]), lineage: { op: "drifted", parents: [p.id] } }); say(`Kept where it wandered: ${save(kept)}`); }
    return;
  }

  if (cmd === "sampler") {
    const files = rest.flatMap((f) => { const p = resolve(tilde(f)); try { return readdirSync(p).filter((x) => /\.(wav|aif|aiff|flac)$/i.test(x)).map((x) => join(p, x)); } catch { return [p]; } });
    const zones = [];
    for (const f of files) { const about = guessAbout(f); let root = about.note; if (root == null) { const a = readAudio(f); root = await guessNote(a.samples, a.sampleRate); } if (root != null) zones.push({ path: f, root: Math.round(root) }); }
    zones.sort((a, b) => a.root - b.root);
    zones.forEach((z, i) => { z.lo = i ? Math.floor((zones[i - 1].root + z.root) / 2) + 1 : 0; z.hi = i < zones.length - 1 ? Math.floor((z.root + zones[i + 1].root) / 2) : 127; });
    const preset = makePreset({ engine: "pcm", params: {}, name: flags.name ?? `${basename(rest[0])} sampler`, sources: sourcesFromFlags(flags.name ?? basename(rest[0])), assets: { samples: zones }, lineage: { op: "sampled", parents: [] } });
    say(`${zones.length} zones → ${save(preset)}`);
    return;
  }

  if (cmd === "check") {
    const list = rest.length ? rest.map(getEngine) : SYNTH_ENGINES;
    say("Does the measure rank settings in the right order? (1 = always, 0 = no better than chance)");
    for (const e of list) { const c = concordance(e, { trials: num(flags.trials, 4) }); say(`  ${e.id.padEnd(13)} ${c.spearman.toFixed(2)}`); }
    return;
  }
  throw new Error(`unknown command: ${cmd} (try: menagerie help)`);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
