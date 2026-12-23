#!/usr/bin/env node
// SPDX-License-Identifier: CC0-1.0
/**
 * fieldwork: gather material for the suite's open and private models, and learn sound studies.
 *
 *   fieldwork gather takes [folder]           your takes (private), with their ratings and tags
 *   fieldwork gather library [folder]         the suite library's patches and clips
 *   fieldwork gather folder <folder> [--licence CC0-1.0 --source-name … --source-url … --instrument …]
 *   fieldwork gather commons <Category>       Wikimedia Commons audio marked public domain or CC0
 *   fieldwork sources                         open sources we know, with their licence evidence
 *   fieldwork fetch <source> [folder…] [--list]   bring down folders of an open source and gather them
 *   fieldwork probe clair [--sounds "Clearwater,Ice Lantern"]
 *   fieldwork list [open|private]             what's gathered, and why anything isn't open
 *   fieldwork rate <id> <overall|sound|playing|fit|labels> <1-5>
 *   fieldwork study <audio…> [--name … --note 60 --velocity 100 --out x.study.json --demo x.wav]
 *   fieldwork learn <id|title words…> [--name … --library --no-model --check]   a study from catalogue entries
 *       (--library: also into the suite library; --no-model: no shape model; --check: test the shape model on hidden notes)
 *   fieldwork play <x.study.json> [--out demo.wav --zones --brightness 0.5 --breath -0.3 …]   (--zones: colour from the study's zones, not its shape model)
 *   fieldwork export <open|private>           training sets and a data card
 *
 * --root <folder> (default ~/Music/MTILT/Fieldwork) for all of them.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import * as N from "./node.js";
import { openCheck, rate, weightOf } from "./catalogue.js";
import { listen, learnStudy } from "./study.js";
import { renderStudy, articulationDemo, CONTROLS } from "./voice.js";
import { studyText, toClair, explainStudy } from "./words.js";
import { writeWav } from "./wav.js";
import { closeness } from "./compare.js";
import { withShapeModel } from "./articulate.js";
import { findSource } from "./sources.js";

const args = process.argv.slice(2);
const flags = {};
const pos = [];
for (let i = 0; i < args.length; i++) {
  if (args[i].startsWith("--")) { const k = args[i].slice(2); const v = args[i + 1] && !args[i + 1].startsWith("--") ? args[++i] : true; flags[k] = v; }
  else pos.push(args[i]);
}
const root = resolve(String(flags.root ?? N.defaultRoot()).replace(/^~/, N.home()));
const say = (...x) => console.log(...x);
const tilde = (p) => String(p).replace(/^~/, N.home());

function report(items, what) {
  const counts = N.addToCatalogues(root, items);
  say(`${what}: ${items.length} found; ${counts.open} new on the open route, ${counts.private} new on the private route.`);
  const reasons = items.filter((x) => x.about?.privateBecause).slice(0, 5);
  for (const x of reasons) say(`  private: ${x.title}: ${x.about.privateBecause.join("; ")}`);
  say(`Catalogues in ${root}`);
}

function findItems(words) {
  const all = [...N.readCatalogue(root, "open"), ...N.readCatalogue(root, "private")];
  const q = words.join(" ").toLowerCase();
  const words2 = q.split(/\s+/).filter(Boolean);
  const text = (x) => [x.title, x.about?.instrument, x.about?.articulation, x.about?.style, x.source?.name, ...(x.tags ?? [])].filter(Boolean).join(" ").toLowerCase();
  const found = all.filter((x) => x.id === q || x.id.startsWith(q) || x.title.toLowerCase().includes(q) || words2.every((w) => text(x).includes(w)));
  // release samples are the end of a note, not a note: leave them out unless asked for by name
  return words2.includes("release") ? found : found.filter((x) => x.about?.articulation !== "release");
}

async function main() {
  const [cmd, sub, ...rest] = pos;
  if (cmd === "gather" && sub === "takes") return report(N.gatherTakes(rest[0] ? tilde(rest[0]) : N.defaultTakes()), "Takes");
  if (cmd === "gather" && sub === "library") return report(N.gatherLibrary(rest[0] ? tilde(rest[0]) : N.defaultLibrary()), "Library");
  if (cmd === "gather" && sub === "folder") {
    if (!rest[0]) throw new Error("which folder?");
    const defaults = {};
    if (flags.licence) defaults.licence = flags.licence;
    if (flags["source-name"] || flags["source-url"]) defaults.source = { name: flags["source-name"] ?? null, url: flags["source-url"] ?? null, evidence: flags.evidence ?? null };
    if (flags.instrument) defaults.about = { instrument: flags.instrument };
    return report(N.gatherFolder(resolve(tilde(rest[0])), { root, defaults }), "Folder");
  }
  if (cmd === "gather" && sub === "commons") {
    const { items, skipped } = await N.gatherCommons(rest.join(" "), { root, limit: Number(flags.limit ?? 50), about: flags.instrument ? { instrument: flags.instrument } : {} });
    for (const s of skipped.slice(0, 10)) say(`  left out: ${s.title}: ${s.reasons.join("; ")}`);
    return report(items, "Wikimedia Commons");
  }
  if (cmd === "sources") {
    const reg = N.readSources();
    for (const s of reg.sources) say(`${s.id}: ${s.name}\n  ${s.url}\n  ${s.licence}. ${s.evidence}${s.courtesy ? `\n  Asked, not required: ${s.courtesy}` : ""}\n  Suggested: ${(s.suggested ?? []).join("; ")}`);
    say("\nElsewhere (by hand or from a Mac):");
    for (const e of reg.elsewhere) say(`  ${e.name}: ${e.how}`);
    say("\nNot open:");
    for (const e of reg.notOpen) say(`  ${e.name}: ${e.why}`);
    return;
  }
  if (cmd === "fetch") {
    if (!sub) throw new Error("which source? (fieldwork sources lists them)");
    const source = findSource(N.readSources(), sub);
    if (flags.list) {
      for (const { folder, files } of N.sourceFolders(source, { root })) say(`${String(files).padStart(4)}  ${folder}`);
      return;
    }
    return report(N.fetchSource(source, rest, { root }), source.name);
  }
  if (cmd === "probe" && sub === "clair") {
    const sounds = flags.sounds ? String(flags.sounds).split(",").map((s) => s.trim()) : undefined;
    return report(N.gatherClairProbe({ root, ...(sounds ? { sounds } : {}) }), "Clair probes");
  }
  if (cmd === "list") {
    for (const route of sub ? [sub] : ["open", "private"]) {
      const items = N.readCatalogue(root, route);
      say(`\n${route} (${items.length})`);
      for (const x of items) {
        const chk = route === "open" ? openCheck(x) : { ok: true };
        const stars = x.ratings.length ? ` ${x.ratings.map((r) => `${r.on} ${r.value}★`).join(", ")}` : "";
        say(`  ${x.id.slice(0, 14)}  ${x.kind.padEnd(6)} ${x.title}${stars}${chk.ok ? "" : `  (not open: ${chk.reasons.join("; ")})`}`);
      }
    }
    return;
  }
  if (cmd === "rate") {
    const [id, on, value] = [sub, rest[0], rest[1]];
    for (const route of ["open", "private"]) {
      const items = N.readCatalogue(root, route);
      const i = items.findIndex((x) => x.id === id || x.id.startsWith(id));
      if (i >= 0) { items[i] = rate(items[i], on, Number(value), flags.by ?? "you"); N.writeCatalogue(root, route, items); say(`Rated ${items[i].title}: ${on} ${value}★ (counts ${weightOf(items[i])}× when learning).`); return; }
    }
    throw new Error(`no entry ${id}`);
  }
  if (cmd === "study") {
    const files = [sub, ...rest].filter(Boolean);
    if (!files.length) throw new Error("which audio files?");
    const sources = files.map((f) => {
      const { samples, sampleRate } = N.readAudio(resolve(tilde(f)));
      const g = N.guessAbout(f);
      return { src: listen(samples, sampleRate, { title: basename(f), ...g, ...(flags.note ? { note: Number(flags.note) } : {}), ...(flags.velocity ? { velocity: Number(flags.velocity) } : {}) }), samples, sampleRate };
    });
    const study = learnStudy(sources.map((s) => s.src), { name: flags.name ?? basename(files[0]).replace(/\.[^.]+$/, "") });
    study.clair = toClair(study); study.words = explainStudy(study);
    if (!flags["no-model"]) { try { withShapeModel(study, sources.map((s) => s.src)); } catch (e) { say(`(No shape model: ${e.message})`); } }
    const first = sources[0];
    const notes = first.src.notes.filter((n) => n.pitch !== null).map((n) => ({ t: n.t0, end: n.t1, n: n.pitch, vel: first.src.meta.velocity ?? 100 }));
    if (notes.length) study.check = closeness(first.samples, renderStudy(study, notes, { sampleRate: first.sampleRate, tail: 0.5 }), first.sampleRate);
    const out = resolve(tilde(flags.out ?? `${study.name}.study.json`));
    writeFileSync(out, JSON.stringify(study, null, 1));
    say(studyText(study));
    if (study.check) say(`Listening check: ${study.check.score}/100 (colour off by ${study.check.colour} dB, envelope by ${study.check.envelope} dB).`);
    say(`Study: ${out}`);
    if (flags.demo) { const sr = first.sampleRate; writeFileSync(resolve(tilde(flags.demo)), writeWav(renderStudy(study, articulationDemo(study), { sampleRate: sr }), sr)); say(`Articulation demo: ${resolve(tilde(flags.demo))}`); }
    return;
  }
  if (cmd === "learn") {
    const items = findItems([sub, ...rest].filter(Boolean));
    if (!items.length) throw new Error("no catalogue entries match");
    const library = flags.library ? (flags.library === true ? N.defaultLibrary() : resolve(tilde(flags.library))) : null;
    const { study, file, item } = N.learnAndSave(items, { root, name: flags.name, library, shape: !flags["no-model"], check: Boolean(flags.check) });
    say(studyText(study));
    if (study.check) say(`Listening check: ${study.check.score}/100 (colour off by ${study.check.colour} dB, envelope by ${study.check.envelope} dB).`);
    say(`Learned from ${items.length} entr${items.length === 1 ? "y" : "ies"} (${study.route} route). Study: ${file}`);
    if (study.shape) say(`Shape model: ${study.shape.trainedOn.parameters} numbers, learned from ${study.shape.trainedOn.frames} moments of ${study.shape.trainedOn.notes} notes (error ${Math.round(Math.sqrt(study.shape.loss.last) * 10) / 10} dB).`);
    const fi = study.shape?.fillIn;
    if (fi?.rows.length) say(`On notes it never heard, the shape model's colour was ${fi.model} dB off on average; blending the study's nearest notes was ${fi.study} dB off.`);
    if (item) say(`In the suite library as ${item.title} (${library}).`);
    return;
  }
  if (cmd === "play") {
    const study = JSON.parse(readFileSync(resolve(tilde(sub)), "utf8"));
    const controls = {};
    for (const k of Object.keys(CONTROLS)) if (flags[k] !== undefined) controls[k] = Number(flags[k]);
    const sr = Number(flags.rate ?? 44100);
    const out = resolve(tilde(flags.out ?? sub.replace(/\.study\.json$|\.json$/, "") + ".demo.wav"));
    writeFileSync(out, writeWav(renderStudy(study, articulationDemo(study), { sampleRate: sr, controls, useShape: !flags.zones }), sr));
    say(`Played ${study.name}'s articulations (attacks soft to loud, legato, staccato, swell, vibrato) into ${out}`);
    return;
  }
  if (cmd === "export") {
    if (sub !== "open" && sub !== "private") throw new Error("export open or export private");
    const r = N.exportRoute(sub, { root, log: flags.quiet ? () => {} : (m) => say(`  ${m}`) });
    say(`Exported the ${sub} set: ${r.notes} notes for the synth model, ${r.symbolic} MIDI files, scores and takes for the lines model, from ${r.entries} entries (${r.leftOut} left out). In ${r.out}, with DATACARD.md.`);
    return;
  }
  say(readFileSync(new URL(import.meta.url), "utf8").split("\n").filter((l) => l.startsWith(" *")).slice(1, 19).map((l) => l.slice(3)).join("\n"));
}

main().catch((e) => { console.error(`fieldwork: ${e.message}`); process.exit(1); });
