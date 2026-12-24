#!/usr/bin/env node
// SPDX-License-Identifier: CC0-1.0
/**
 * The ensemble tracker on real part-writing: CC0 scores from the suite's test corpus
 * (packages/fieldwork/sources/test-corpus.json), each voice sung (or played as reeds) with a known
 * pitch curve, traced, and scored voice by voice; then the chords Trace names against the score's.
 *
 *   node packages/trace/tools/score-bench.mjs [file.mid …] [--seconds 12] [--from 0] [--kind voices|sax]
 *                                            [--drums 0.6] [--room 0.25] [--md]
 *
 * With no files it takes every score item of the corpus that has a file. A score with a melody named in
 * the corpus (a song over a keyboard part) is a different test: the sung line is traced alone, as the
 * mono tracker would, over its accompaniment.
 *
 * Voices: within 50 · within 10 cents, share of each voice's sounding frames, lowest first.
 * Chords: the share of time Trace's chord name matches the score's, and its voicing (every pitch, to the
 * nearest semitone) matches the score's.
 */
import { readFileSync } from "node:fs";
import { join, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { readScoreMidi, lines, excerpt, scoreChords } from "../src/scores.js";
import { fromScore, score } from "../src/bench.js";
import { trackEnsemble } from "../src/ensemble.js";
import { track } from "../src/track.js";
import { chordsOf, nameChord } from "../src/chords.js";

const here = dirname(fileURLToPath(import.meta.url));
const corpusDir = join(here, "../../fieldwork/sources");

/** Chord agreement over time: { names, voicings } as shares of the traced chords' time. */
export function chordAgreement(traced, truthChords) {
  let total = 0, names = 0, voicings = 0;
  for (const c of traced) {
    const mid = (c.t0 + c.t1) / 2, d = c.t1 - c.t0;
    const s = truthChords.find((x) => x.t0 <= mid && x.t1 > mid);
    total += d;
    if (!s) continue;
    const pcs = s.midis.map((m) => m % 12), want = nameChord(pcs, pcs[0])?.name ?? null;
    if (want && c.name === want) names += d;
    const got = c.voicing.map((p) => Math.round(p.midi)).sort((a, b) => a - b);
    if (got.length === s.midis.length && got.every((m, i) => m === s.midis[i])) voicings += d;
  }
  return { names: total ? names / total : 0, voicings: total ? voicings / total : 0 };
}

/** One score through the ensemble tracker. */
export function benchScore(bytes, { seconds = 12, from = 0, kind = "voices", drums = 0, room = 0 } = {}) {
  const ls = excerpt(lines(readScoreMidi(bytes)), from, seconds).filter((l) => l.notes.length);
  const e = fromScore(ls, { kind, drumsLevel: drums, room });
  const { voices } = trackEnsemble(e.x, e.sampleRate, { voices: ls.length });
  const perVoice = voices.map((v, i) => { const s = score(v, e.truths[i]); return { name: ls[i].name, in50: s.rpa50, in10: s.rpa10, median: s.medianCents }; });
  const chords = chordAgreement(chordsOf(voices), scoreChords(ls));
  return { voices: perVoice, chords, parts: ls.length };
}

/** A sung line over its accompaniment (the other lines, plucked), traced by the mono tracker. */
export function benchMelody(bytes, melodyName, { seconds = 12, from = 0, accompaniment = 0.8 } = {}) {
  const all = excerpt(lines(readScoreMidi(bytes)), from, seconds).filter((l) => l.notes.length);
  const mel = all.find((l) => l.name.toLowerCase().includes(melodyName.toLowerCase()));
  if (!mel) throw new Error(`no line called ${melodyName}`);
  const sung = fromScore([mel], { kind: "voices" });
  const acc = fromScore(all.filter((l) => l !== mel), { kind: "pluck" });
  const x = Float32Array.from(sung.x, (v, i) => v + (i < acc.x.length ? accompaniment * acc.x[i] : 0));
  const alone = score(track(sung.x, sung.sampleRate, { preset: "voice" }), sung.truths[0]);
  const over = score(track(x, sung.sampleRate, { preset: "voice" }), sung.truths[0]);
  return { alone: { in50: alone.rpa50, in10: alone.rpa10, median: alone.medianCents }, over: { in50: over.rpa50, in10: over.rpa10, median: over.medianCents, falseAlarm: over.falseAlarm } };
}

function main() {
  const args = process.argv.slice(2);
  const opt = (n, d) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : d);
  const files = args.filter((a, i) => a.endsWith(".mid") && !["--seconds", "--from", "--kind", "--drums", "--room"].includes(args[i - 1]));
  const reg = JSON.parse(readFileSync(join(corpusDir, "test-corpus.json"), "utf8"));
  const items = files.length ? files.map((f) => ({ id: basename(f), path: f })) : reg.items.filter((x) => x.kind === "score" && x.file?.endsWith(".mid")).map((x) => ({ ...x, path: join(corpusDir, x.file) }));
  const o = { seconds: Number(opt("seconds", 12)), from: Number(opt("from", 0)), kind: opt("kind", "voices"), drums: Number(opt("drums", 0)), room: Number(opt("room", 0)) };
  const pct = (v) => (100 * v).toFixed(0);
  const md = args.includes("--md");
  if (md) console.log("| Score | Parts | Voices, lowest first (within 50 · 10 cents) | Chord names | Voicings |\n|---|---|---|---|---|");
  for (const it of items) {
    const bytes = readFileSync(it.path);
    if (it.melody) {
      const r = benchMelody(bytes, it.melody, o);
      const line = `sung line alone ${pct(r.alone.in50)} · ${pct(r.alone.in10)}, over its accompaniment ${pct(r.over.in50)} · ${pct(r.over.in10)} (false alarm ${pct(r.over.falseAlarm)})`;
      console.log(md ? `| ${it.title ?? it.id} | 1 + accompaniment | ${line} | | |` : `${it.id}\n  ${line}`);
      continue;
    }
    const t0 = Date.now();
    const r = benchScore(bytes, o);
    const vs = r.voices.map((v) => `${pct(v.in50)} · ${pct(v.in10)}`).join(" | ");
    if (md) console.log(`| ${it.title ?? it.id} | ${r.parts} | ${vs} | ${pct(r.chords.names)}% | ${pct(r.chords.voicings)}% |`);
    else console.log(`${it.id} (${r.parts} parts, ${((Date.now() - t0) / 1000).toFixed(1)} s)\n  voices ${vs}\n  chord names ${pct(r.chords.names)}%, voicings ${pct(r.chords.voicings)}%`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main();
