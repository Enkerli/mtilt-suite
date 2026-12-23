// SPDX-License-Identifier: CC0-1.0
/**
 * Stress tests on real public-domain music: every MIDI file of a folder of CC0 scores (the test corpus's
 * own, or the Mutopia harvest from tools/scores/mutopia.py) through the suite's MIDI pieces:
 *
 *   Consort    the arranging engine (packages/consort-engine) on the score's melody and the chords read from
 *              all its notes, in each of the engine's four textures (SATB, barbershop, sax soli, two counter-lines)
 *   Practise   Take Player's replies and gap fills (plugins/takeplayer-dpf/page/practice-model.mjs) to each
 *              four-bar phrase of the melody, as lead and as bass, from a score-line model
 *   GloriArp   its line analysis (packages/learner lineanalysis) on the melody and bass, and lines from the
 *              score-line model (playScoreLines, GloriArp's "Lines from public-domain scores") over the chords
 *
 * Each check records what failed (an error, a version the engine says is invalid, a note out of range or
 * time) and how long it took. With the small model in packages/learner/src/fixtures it tests the plumbing;
 * with a trained model (model=…), the lines themselves.
 *
 * Run through vitest, which reads the TypeScript sources:
 *   CORPUS_MIDI=build/mutopia/mid npx vitest run tools/corpus-midi-stress.test.mjs
 * (CORPUS_MODEL=path/to/score-lines.json for a trained model; CORPUS_LIMIT=200 for fewer files).
 */
import { readFileSync } from "node:fs";
import { readScoreMidi, lines } from "../packages/trace/src/scores.js";
import { nameChord } from "../packages/trace/src/chords.js";
import { generate, validateVersion } from "../packages/consort-engine/src/index.ts";
import { analyzeLine, describeAnalysis } from "../packages/learner/src/lineanalysis.ts";
import { readScoreModel, playScoreLines } from "../packages/learner/src/scoremodel.ts";
import { practiceModel } from "../plugins/takeplayer-dpf/page/practice-model.mjs";

const ASCII = ["C", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
const TPB = 480, TQ = 12; // Consort's ticks a beat; the learner's twelfths of a quarter

/** A chord symbol the arranger and the score-line model both read, from Trace's richer name. */
export function plainChord(pcs, bassPc) {
  const n = nameChord(pcs, bassPc);
  if (!n) return null;
  const s = n.suffix;
  const suffix = ["", "m", "dim", "aug", "7", "maj7", "m7", "dim7", "sus4", "6", "m6"].includes(s) ? s
    : s === "m7♭5" ? "m7b5" : /^maj/.test(s) ? "maj7" : /^m/.test(s) ? "m7" : /^(sus|7sus)/.test(s) ? "sus4" : /^add|^6/.test(s) ? "" : "7";
  return ASCII[n.root] + suffix;
}

/** A score as the pieces read it: melody and bass (beats), chords per half bar (4/4 assumed), key. */
export function readPiece(bytes, { bars = 8 } = {}) {
  const tracks = readScoreMidi(bytes);
  const ls = lines(tracks);
  if (!ls.length) return null;
  const all = tracks.flatMap((t) => t.notes);
  const end = Math.min(bars * 4, Math.max(...all.map((n) => n.b1)));
  const chords = [];
  let last = { name: "C", root: 0, mask: 0b10010001 };
  for (let b = 0; b < end - 1e-9; b += 2) {
    const sounding = all.filter((n) => n.b0 < b + 2 - 1e-6 && n.b1 > b + 1e-6);
    const pcs = [...new Set(sounding.map((n) => n.midi % 12))];
    const bass = sounding.length ? Math.min(...sounding.map((n) => n.midi)) % 12 : undefined;
    const name = (pcs.length >= 2 && plainChord(pcs, bass)) || last.name;
    const c = name === last.name && !(pcs.length >= 2) ? { ...last, start: b } : { start: b, name, root: ASCII.indexOf(name.match(/^[A-G][b#]?/)[0]), mask: pcs.reduce((m, pc) => m | (1 << pc), 0) };
    chords.push(c);
    last = c;
  }
  const within = (l) => l.notes.filter((n) => n.b0 < end - 1e-6).map((n) => ({ start: n.b0, len: Math.max(0.05, Math.min(n.b1, end) - n.b0), pitch: n.midi, vel: 90 }));
  const melody = within(ls.at(-1)), bass = ls.length > 1 ? within(ls[0]) : [];
  const lastName = chords.at(-1)?.name ?? "C";
  const tonic = lastName.match(/^[A-G][b#]?/)[0], mode = /^[A-G][b#]?m(?!aj)/.test(lastName) ? "minor" : "major";
  return { melody, bass, chords, beats: end, tonic, mode, parts: ls.length };
}

/** "C | G7 Am" in bars of 4 beats from half-bar chords. */
export const leadsheet = (chords, beats) => Array.from({ length: Math.ceil(beats / 4) }, (_, bar) => {
  const names = chords.filter((c) => c.start >= bar * 4 && c.start < bar * 4 + 4).map((c) => c.name);
  return (names.length === 2 && names[0] === names[1] ? [names[0]] : names).join(" ") || chords.at(-1).name;
}).join(" | ");

const okNotes = (notes, beats) => notes.every((n) => Number.isFinite(n.start) && n.start >= -1e-9 && n.start < beats + 1e-6 && n.pitch >= 0 && n.pitch <= 127 && n.len > 0);

/** Every check on one file: { file, parts, results: [{ piece, check, ok, ms, note }] }. */
export function stressFile(bytes, { file = "", consortFixtures = {}, model = null, bars = 8 } = {}) {
  const results = [];
  const run = (piece, check, fn) => {
    const t = performance.now();
    try { const note = fn(); results.push({ piece, check, ok: !note || note === true, ms: performance.now() - t, note: note === true ? "" : note || "" }); }
    catch (e) { results.push({ piece, check, ok: false, ms: performance.now() - t, note: `error: ${String(e.message).slice(0, 160)}` }); }
  };
  let p;
  try { p = readPiece(bytes, { bars }); } catch (e) { return { file, parts: 0, results: [{ piece: "read", check: "MIDI", ok: false, ms: 0, note: e.message }] }; }
  if (!p || p.melody.length < 4) return { file, parts: p?.parts ?? 0, results: [] };
  const sheet = leadsheet(p.chords, p.beats);

  // Consort: the melody arranged in each texture
  const melody = p.melody.map((n) => ({ startTick: Math.round(n.start * TPB), durationTicks: Math.max(1, Math.round(n.len * TPB)), pitch: n.pitch, velocity: 96 }));
  for (const [name, fx] of Object.entries(consortFixtures)) {
    // As given, then moved by whole octaves into the lead part's comfortable range (a singer or player would)
    const lead = fx.texture?.parts?.find((q) => q.lead);
    const pitches = melody.map((n) => n.pitch).sort((a, b) => a - b), mid = pitches[pitches.length >> 1];
    const shift = lead ? 12 * Math.round(((lead.comfortable[0] + lead.comfortable[1]) / 2 - mid) / 12) : 0;
    for (const [label, mel] of shift ? [[name, melody], [`${name}, moved ${shift > 0 ? "up" : "down"} into range`, melody.map((n) => ({ ...n, pitch: n.pitch + shift }))]] : [[name, melody]]) run("Consort", label.replace(/, moved (up|down)/, ", moved"), () => {
      const req = { ...fx, material: { ticksPerBeat: TPB, melody: mel, harmony: { kind: "leadsheet", text: sheet, tonic: p.tonic, mode: p.mode } } };
      const r = generate(req);
      if (r.status !== "ok") return `${r.status}: ${(r.diagnostics ?? []).map((d) => d.code).slice(0, 3).join(", ")}`;
      const bad = r.versions.flatMap((v) => validateVersion(req, v)).filter((d) => d.severity === "error");
      return bad.length ? `invalid version: ${bad.slice(0, 3).map((d) => d.code).join(", ")}` : true;
    });
  }

  if (model) {
    const read = readScoreModel(typeof model === "string" ? JSON.parse(model) : model);
    // Practise: replies to each four-bar phrase, as lead and bass, and gap fills
    const pm = practiceModel(model, "stress");
    for (let at = 0; at + 16 <= p.beats + 1e-9; at += 16) {
      const take = p.melody.filter((n) => n.start >= at && n.start < at + 16).map((n) => ({ ...n, start: n.start - at }));
      const call = p.melody.filter((n) => n.start >= at + 16 && n.start < at + 32).map((n) => ({ ...n, start: n.start - at - 16 }));
      const chords = p.chords.filter((c) => c.start >= at && c.start < at + 16).map((c) => ({ ...c, start: c.start - at }));
      if (!take.length || !chords.length) continue;
      for (const role of ["lead", "bass"]) run("Practise", `reply as ${role}`, () => {
        const r = pm.reply({ take, call, chords, beats: 16, role, lean: 0.5, seed: 3 });
        if (!r || !r.length) return "no reply";
        return okNotes(r, 16) || "a note out of range or time";
      });
      run("Practise", "fill gaps", () => {
        const r = pm.fill({ chords, onsets: take.map((n) => n.start), beats: 16, seed: 5, most: 3 });
        return okNotes(r, 16) || "a note out of range or time";
      });
    }
    // GloriArp: lines from the score-line model over the piece's chords
    for (const mode of ["melody", "bass"]) run("GloriArp", `score lines (${mode})`, () => {
      const r = playScoreLines(read, { progression: sheet, bars: Math.ceil(p.beats / 4), mode, seed: 7 });
      const ns = r.loop.notes;
      if (!ns.length) return "no notes";
      return okNotes(ns, p.beats + 4) || "a note out of range or time";
    });
  }

  // GloriArp: its analysis of the melody and the bass
  const chordAt = (beat) => [...p.chords].reverse().find((x) => x.start <= beat + 1e-9) ?? p.chords[0];
  for (const [part, notes] of [["melody", p.melody], ["bass", p.bass]]) {
    if (notes.length < 4) continue;
    run("GloriArp", `analysis (${part})`, () => {
      const ln = notes.map((n) => { const c = chordAt(n.start); return { on: Math.round(n.start * TQ), dur: Math.max(1, Math.round(n.len * TQ)), pitch: n.pitch, root: c.root, mask: c.mask }; });
      const a = analyzeLine(ln);
      const words = describeAnalysis(a);
      if (a.notes !== ln.length) return `counted ${a.notes} of ${ln.length} notes`;
      if (!words.length || words.some((w) => /NaN|undefined/.test(w))) return "a description with NaN or undefined";
      return true;
    });
  }
  return { file, parts: p.parts, results };
}

/** Totals per piece and check: { "Consort satb": { runs, failed, ms, examples } }. */
export function summarise(reports) {
  const out = {};
  for (const r of reports) for (const x of r.results) {
    const k = `${x.piece} · ${x.check}`;
    const s = (out[k] ??= { runs: 0, failed: 0, ms: 0, slowest: 0, examples: [] });
    s.runs++; s.ms += x.ms; s.slowest = Math.max(s.slowest, x.ms);
    if (!x.ok) { s.failed++; if (s.examples.length < 4) s.examples.push(`${r.file}: ${x.note}`); }
  }
  return out;
}

/** A score-line model's JSON (Practise and GloriArp each read it themselves). */
export const loadModel = (path) => JSON.parse(readFileSync(path, "utf8"));
