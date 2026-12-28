#!/usr/bin/env node
// SPDX-License-Identifier: CC0-1.0
// learn-once: fit once, play locally. Every command writes into one study folder (--out, default "study").
//
//   learn-once demo [--out practice]             the kit's own fixtures: an authored drum take and a synthetic reed
//   learn-once probe [--out my-study]            WindCore-probe.mid, the controlled input to record one sound
//   learn-once band my-loop.mid [--channel 10] [--cells 5] [--out my-study]
//   learn-once wind dry.wav [--offset-ms 0] [--out my-study]
//   learn-once rank target.wav --candidates renders [--out comparison]
//   learn-once build [--out my-study]            Pocket.pd, Breath.pd and Together.html from the JSON in the folder
//
// A study folder missing groove.json or voice.json takes the kit's example for that part.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { drumTake, probe } from "./midi.js";
import { grooveFromMidi } from "./groove.js";
import { fitVoice, rank, readWav } from "./voice.js";
import { breathPd, pocketPd } from "./pd.js";
import { playerHtml } from "./player.js";

const EXAMPLES = new URL("../examples/", import.meta.url);
const args = process.argv.slice(2);
const flag = (name, fallback) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : fallback; };
const mode = args[0];
const file = args[1] && !args[1].startsWith("--") ? args[1] : null;
const out = flag("--out", "study");
const channel = Number(flag("--channel", 10)), cells = Number(flag("--cells", 5)), offsetMs = Number(flag("--offset-ms", 0));
const say = (s) => process.stdout.write(`${s}\n`);
const save = (name, obj) => writeFileSync(join(out, name), `${JSON.stringify(obj)}\n`);

function build() {
  for (const name of ["voice.json", "groove.json"]) {
    if (!existsSync(join(out, name))) { writeFileSync(join(out, name), readFileSync(new URL(name, EXAMPLES))); say(`  ${name}: the kit's example (fit your own with band or wind)`); }
  }
  const g = JSON.parse(readFileSync(join(out, "groove.json"), "utf8")), v = JSON.parse(readFileSync(join(out, "voice.json"), "utf8"));
  writeFileSync(join(out, "Breath.pd"), breathPd(v));
  writeFileSync(join(out, "Pocket.pd"), pocketPd(g));
  writeFileSync(join(out, "Together.html"), playerHtml(g, v));
  say(`Wrote Pocket.pd, Breath.pd and Together.html in ${out}.`);
}

function main() {
  const modes = ["demo", "probe", "band", "wind", "rank", "build"];
  if (!modes.includes(mode)) { say(readFileSync(new URL(import.meta.url), "utf8").split("\n").filter((l) => l.startsWith("//")).slice(1).map((l) => l.slice(3)).join("\n")); process.exit(mode ? 1 : 0); }
  if (!(channel >= 1 && channel <= 16 && cells >= 1 && cells <= 16)) throw new Error("Use a channel and a number of cells from 1 through 16.");
  if ((mode === "band" || mode === "wind" || mode === "rank") && !file) throw new Error(`${mode} needs an input file.`);
  mkdirSync(out, { recursive: true });
  if (mode === "rank") {
    const folder = flag("--candidates");
    if (!folder) throw new Error("Give the folder of candidate renders with --candidates.");
    const target = readWav(readFileSync(file));
    const candidates = readdirSync(folder).filter((f) => f.toLowerCase().endsWith(".wav") && f !== basename(file)).sort()
      .map((f) => ({ name: f, audio: readWav(readFileSync(join(folder, f))) }));
    const result = { target: basename(file), ...rank(target, candidates, { offsetMs }) };
    save("ranking.json", result);
    say(JSON.stringify(result, null, 2));
    return;
  }
  if (mode === "demo" || mode === "probe") { writeFileSync(join(out, "WindCore-probe.mid"), probe()); say("Wrote WindCore-probe.mid."); }
  if (mode === "probe") return;
  if (mode === "demo" || mode === "band") {
    const take = mode === "demo" ? drumTake() : readFileSync(file);
    if (mode === "demo") writeFileSync(join(out, "Authored-drums.mid"), take);
    const g = grooveFromMidi(take, { channel, cells, source: mode === "demo" ? "Authored-drums.mid" : basename(file) });
    save("groove.json", g);
    say(`groove.json: ${g.cells.length} cells from ${g.sourceBars} bars (bars ${g.representativeBars.join(", ")}).`);
  }
  if (mode === "demo" || mode === "wind") {
    const audio = mode === "demo" ? null : readWav(readFileSync(file));
    if (audio?.clipping) say("Check the bounce for clipping.");
    const { voice, report } = fitVoice(audio, { offsetMs, ...(audio ? { source: basename(file) } : {}) });
    save("voice.json", voice);
    save("validation.json", report);
    say(`voice.json: error on the held-out breath levels ${report.interpolation.join("% and ")}% (attack and steady), against ${report.fixedCC70.join("% and ")}% from CC2 70 alone.`);
  }
  build();
}

try { main(); } catch (e) { process.stderr.write(`learn-once: ${e.message}\n`); process.exit(1); }
