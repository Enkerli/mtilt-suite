#!/usr/bin/env node
// SPDX-License-Identifier: CC0-1.0
/**
 * Roundtrip: trace a line, write it as the MPE file Trace saves, play that
 * file on suite synths (Menagerie's engines and Clair, offline, the same code
 * the plugins run), trace what they play, and compare the two curves.
 *
 *   node packages/trace/tools/roundtrip.mjs [file.wav …] [--engines subtractive,fm,…] [--md]
 *
 * With no files it uses the benchmark's lines (voice, bass, sax, synth lead).
 * Each cell: within 10 cents · within 50 cents · median cents, frames where
 * both curves sound; "missed" is the share of the first curve's sounding
 * frames where the synth's trace found nothing.
 *
 * Vane (JUCE, C++) isn't in here; its MPE playback is a step to try in a host.
 */
import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { track } from "../src/track.js";
import { toMpe } from "../src/export.js";
import { readSmf } from "../src/smf.js";
import { scenes, render } from "../src/bench.js";
import { readWav } from "../src/wav.js";
import { hzToMidi } from "../src/dsp.js";
import { getEngine } from "../../menagerie/src/engines/index.js";
import { fill, renderMidi } from "../../menagerie/src/engine.js";
import { Clair, bank, patch } from "../../clair/clair.mjs";

/** MIDI events through one Clair (it reads MPE itself), mono. */
export function renderClairEvents(events, { sampleRate = 44100, tail = 1, sound = "Clearwater" } = {}) {
  const synth = new Clair(sampleRate, 32); synth.p = patch(bank[sound], synth.p);
  const end = (events.length ? events[events.length - 1].t : 0) + tail;
  const n = Math.ceil(end * sampleRate), out = new Float32Array(n);
  const q = events.map((e) => ({ f: Math.round(e.t * sampleRate), data: e.data }));
  const l = new Float32Array(128), r = new Float32Array(128);
  let k = 0;
  for (let at = 0; at < n; at += 128) {
    const len = Math.min(128, n - at), stop = at + len;
    l.fill(0); r.fill(0);
    let pos = 0;
    while (k < q.length && q[k].f < stop) { const e = q[k++], next = Math.max(0, e.f - at); if (next > pos) synth.render(l, r, pos, next); synth.midi(e.data); pos = next; }
    if (pos < len) synth.render(l, r, pos, len);
    for (let i = 0; i < len; i++) out[at + i] = 0.5 * (l[i] + r[i]);
  }
  return out;
}

/** Where both curves sound: within 10 and 50 cents, median cents, and the share the second missed. */
export function compareCurves(a, b) {
  const errs = []; let sounding = 0, missed = 0;
  const hopB = b.hop / b.sampleRate;
  for (let k = 0; k < a.hz.length; k++) {
    if (!(a.hz[k] > 0)) continue;
    sounding++;
    const j = Math.round(a.t[k] / hopB);
    const f = j < b.hz.length ? b.hz[j] : 0;
    if (!(f > 0)) { missed++; continue; }
    errs.push(Math.abs(hzToMidi(f) - hzToMidi(a.hz[k])) * 100);
  }
  errs.sort((x, y) => x - y);
  const share = (c) => (errs.length ? errs.filter((e) => e <= c).length / errs.length : 0);
  return { in10: share(10), in50: share(50), median: errs.length ? errs[errs.length >> 1] : NaN, missed: sounding ? missed / sounding : 1 };
}

/** Engine defaults, except where the default adds a lower octave (the trace would rightly follow it). */
const SETTINGS = { subtractive: { sub: 0 } };

/** One line through every synth: { synth: compareCurves } and the first curve. */
export function roundtrip(x, sampleRate, { preset = "any", engines = ["subtractive", "fm", "waveguide", "formant", "clair"], clair = true } = {}) {
  const first = track(x, sampleRate, { preset });
  const events = readSmf(toMpe(first));
  const out = {};
  const rate = 44100;
  for (const id of engines) {
    const e = getEngine(id);
    const y = renderMidi(e, fill(e, SETTINGS[id] ?? {}), events, { sampleRate: rate, tail: 0.5, voices: 8, gain: 0.5 });
    out[`Menagerie ${e.name}`] = compareCurves(first, track(y, rate, { preset }));
  }
  if (clair) out["Clair (MPE)"] = compareCurves(first, track(renderClairEvents(events, { sampleRate: rate, tail: 0.5 }), rate, { preset }));
  return { first, out };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
  const engines = (opt("--engines", "subtractive,fm,waveguide,formant,clair")).split(",");
  const files = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--engines" && args[i - 1] !== "--preset");
  const lines = files.length
    ? files.map((f) => { const w = readWav(readFileSync(f)); const ch = w.channels ?? [w.data ?? w.x]; const x = ch.length > 1 ? ch[0].map((v, i) => (v + ch[1][i]) / 2) : ch[0]; return { name: basename(f), x, sampleRate: w.sampleRate, preset: opt("--preset", "any") }; })
    : scenes().map((s) => { const r = render(s.ph, s.timbre, s.opts); return { name: s.id, x: r.x, sampleRate: r.sampleRate, preset: s.preset }; });
  const rows = [];
  for (const l of lines) {
    const { out } = roundtrip(l.x, l.sampleRate, { preset: l.preset, engines });
    for (const [synth, r] of Object.entries(out)) rows.push([l.name, synth, `${(100 * r.in10).toFixed(1)} · ${(100 * r.in50).toFixed(1)} · ${r.median.toFixed(1)}`, `${(100 * r.missed).toFixed(1)}%`]);
  }
  if (args.includes("--md")) { console.log("| Line | Synth | within 10 · within 50 · median cents | missed |\n|---|---|---|---|"); for (const r of rows) console.log(`| ${r.join(" | ")} |`); }
  else for (const r of rows) console.log(r.join("  "));
}
