// SPDX-License-Identifier: CC0-1.0
/**
 * Harmonizing the public-domain corpus's single lines: each line gets chords from the suite's
 * harmonizer (packages/harmonize), is arranged by Consort in each of its textures
 * (packages/consort-engine fixtures: SATB, barbershop, sax soli, two counterlines), and the
 * arrangement is played on WindCore, Vane's physical saxophone model (tools/windcore/play.cpp),
 * part by part, then mixed. Trace's ensemble tracker then listens to the sax soli and says how many
 * of its five parts it can follow.
 *
 * Two kinds of line:
 *   - single lines: pieces that never sound two notes at once (folk tunes, études, solo suites);
 *   - sung melodies of harmonized pieces (--tops): the top line alone, so the harmonizer's chords can
 *     be held against the composer's.
 *
 * Steps, each its own function, so the test file and the CLI share them:
 *   readLine        a score's line, excerpt, meter, key and tempo
 *   harmonizeLine   chord versions for it (harmonize's chordVersions)
 *   fitToLead       the line moved by octaves into a texture's lead range (notes still outside are folded)
 *   arrangeLine     Consort's arrangement of the line over the chords
 *   composerChords  the score's own chords, slot by slot, and agreementWith(a suggestion)
 *   windcoreNotes   one part as the WindCore player's note file
 *   renderParts     every part through the player, mixed (needs the compiled player)
 *   traceParts      the ensemble tracker on the mix, voice by voice against the parts
 *   arrangementSmf  the arrangement as a MIDI file: a track a part, chords as markers, CC2 breath
 *
 * The test (tools/harmonize-corpus.test.mjs) runs it: on the corpus's CC0 scores by default, or on a
 * folder of MIDI files with CORPUS_MIDI (the Mutopia set: node tools/test-corpus.mjs fetch mutopia-cc0).
 * HARMONIZE_OUT=build/harmonized keeps the WAV and MIDI files; docs/STRESS_TESTS.md has the results.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { readScoreMidi, lines, maxPolyphony } from "../packages/trace/src/scores.js";
import { readWav, writeWav } from "../packages/trace/src/wav.js";
import { trackEnsemble } from "../packages/trace/src/ensemble.js";
import { score } from "../packages/trace/src/bench.js";
import { nameChord } from "../packages/trace/src/chords.js";
import { midiToHz } from "../packages/trace/src/dsp.js";
import { chordVersions } from "../packages/harmonize/src/index.ts";
import { generate, validateVersion } from "../packages/consort-engine/src/index.ts";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
export const TPB = 480;
export const TEXTURES = ["satb", "barbershop", "sax-soli", "counter-two-lines"];

/** The harmonizer's corpus of moves (proggen's transition table). */
export const loadTable = () => JSON.parse(readFileSync(join(root, "packages/proggen/src/data/transitions.json"), "utf8"));
/** A Consort fixture by name, without its material. */
export const loadFixture = (name) => JSON.parse(readFileSync(join(root, `packages/consort-engine/fixtures/${name}.request.json`), "utf8"));

// ---------------------------------------------------------------------------------------------
// The line

const MAJOR = ["Cb", "Gb", "Db", "Ab", "Eb", "Bb", "F", "C", "G", "D", "A", "E", "B", "F#", "C#"];
const MINOR = ["Ab", "Eb", "Bb", "F", "C", "G", "D", "A", "E", "B", "F#", "C#", "G#", "D#", "A#"];

/** The key a score's key signature names, as the harmonizer spells it; null without one. */
export function keyOf(tracks) {
  const k = tracks.key;
  if (!k || k.sharps < -7 || k.sharps > 7) return null;
  return { tonic: (k.minor ? MINOR : MAJOR)[k.sharps + 7], mode: k.minor ? "minor" : "major" };
}

/**
 * A score's line, ready to harmonize: { melody (Consort notes), quarters (a bar), bars, key, secondsPerQuarter,
 * single (no two notes at once anywhere), parts (lines in the score), tracks }. The excerpt is the first
 * `bars` bars. `top` takes the top line of a score with several; without it, only single lines are read.
 */
export function readLine(bytes, { bars = 8, top = false } = {}) {
  const tracks = readScoreMidi(bytes);
  const all = tracks.flatMap((t) => t.notes);
  if (!all.length) return null;
  const single = maxPolyphony(all) <= 1;
  if (!single && !top) return null;
  const ls = lines(tracks);
  const line = single ? { notes: all } : ls.at(-1);
  const quarters = tracks.meter?.quarters ?? 4;
  const end = bars * quarters;
  const notes = line.notes.filter((n) => n.b0 < end - 1e-6);
  if (notes.length < 4) return null;
  // tempo as the file plays it: seconds per quarter note, the median over the excerpt's notes
  const rates = notes.filter((n) => n.b1 > n.b0).map((n) => (n.t1 - n.t0) / (n.b1 - n.b0)).sort((a, b) => a - b);
  const secondsPerQuarter = Math.min(1.5, Math.max(0.2, rates[rates.length >> 1] ?? 0.5));
  const melody = notes.map((n) => ({ startTick: Math.round(n.b0 * TPB), durationTicks: Math.max(1, Math.round((Math.min(n.b1, end) - n.b0) * TPB)), pitch: n.midi, velocity: 90 }));
  return { melody, quarters, bars: Math.min(bars, Math.ceil(Math.max(...notes.map((n) => n.b1)) / quarters)), key: keyOf(tracks), secondsPerQuarter, single, parts: single ? 1 : ls.length, tracks };
}

// ---------------------------------------------------------------------------------------------
// Chords

/** Chord versions for a line: harmonize's chordVersions, in the line's meter and written key. */
export function harmonizeLine(line, { table, style = "functional", count = 3, seed = 1 } = {}) {
  return chordVersions(line.melody, { table, key: line.key ?? undefined, ticksPerBeat: TPB, beatsPerBar: line.quarters, style, count, seed });
}

const sounding = (tracks, b0, b1) => tracks.flatMap((t) => t.notes).filter((n) => n.b0 < b1 - 1e-6 && n.b1 > b0 + 1e-6);

/** The score's own chords over each span of a suggestion: [{ start, end, pcs, root, name }] (ticks), null where fewer than 3 pitch classes sound. */
export function composerChords(tracks, suggestion) {
  return suggestion.chords.map((c) => {
    const ns = sounding(tracks, c.start / TPB, c.end / TPB);
    // weigh by time sounding, so passing notes count less than the chord they pass through
    const w = new Array(12).fill(0);
    for (const n of ns) w[n.midi % 12] += Math.min(n.b1, c.end / TPB) - Math.max(n.b0, c.start / TPB);
    const total = w.reduce((a, b) => a + b, 0);
    const pcs = w.map((v, pc) => [v, pc]).filter(([v]) => v >= 0.12 * total).map(([, pc]) => pc);
    if (pcs.length < 3) return { start: c.start, end: c.end, pcs, root: null, name: null };
    const bass = ns.length ? ns.reduce((a, b) => (b.midi < a.midi ? b : a)).midi % 12 : undefined;
    const named = nameChord(pcs, bass);
    return { start: c.start, end: c.end, pcs, root: named?.root ?? null, name: named?.name ?? null };
  });
}

/**
 * How a suggestion sits against the composer's chords, time-weighted over the spans where the score has a chord:
 * { roots (same root), shared (pitch classes in common, Jaccard), covered (share of time with a composer chord) }.
 */
export function agreementWith(suggestion, composer) {
  let time = 0, roots = 0, shared = 0, all = 0;
  suggestion.chords.forEach((c, i) => {
    const d = c.end - c.start, s = composer[i];
    all += d;
    if (s.root === null) return;
    time += d;
    if (c.rootPc === s.root) roots += d;
    const a = new Set(c.pcs), b = new Set(s.pcs), inter = [...a].filter((x) => b.has(x)).length;
    shared += d * (inter / new Set([...a, ...b]).size);
  });
  return { roots: time ? roots / time : 0, shared: time ? shared / time : 0, covered: all ? time / all : 0 };
}

// ---------------------------------------------------------------------------------------------
// Consort

/** The part that carries the melody: the one marked lead, else the highest. */
export function leadPart(texture) {
  if (texture.kind !== "block") return null;
  return texture.parts.find((p) => p.lead) ?? [...texture.parts].sort((a, b) => b.range[1] - a.range[1])[0];
}

/**
 * The line moved by whole octaves so its middle sits in the middle of the lead's comfortable range, as a player
 * or singer would take it; notes still outside the lead's full range are folded in by octaves (counted).
 * For counterlines, the melody stays where it is. { melody, shift, folded }
 */
export function fitToLead(melody, texture) {
  const lead = leadPart(texture);
  if (!lead) return { melody, shift: 0, folded: 0 };
  const ps = melody.map((n) => n.pitch).sort((a, b) => a - b), mid = (ps[0] + ps.at(-1)) / 2;
  const shift = 12 * Math.round(((lead.comfortable[0] + lead.comfortable[1]) / 2 - mid) / 12);
  let folded = 0;
  const out = melody.map((n) => {
    let p = n.pitch + shift;
    const was = p;
    while (p > lead.range[1]) p -= 12;
    while (p < lead.range[0]) p += 12;
    if (p > lead.range[1]) p -= 12; // a range under an octave: keep it below the top
    if (p !== was) folded++;
    return { ...n, pitch: p };
  });
  return { melody: out, shift, folded };
}

/** Consort's arrangement of the line over a suggestion's chords in one texture. { status, version, diagnostics, ms, shift, folded, request } */
export function arrangeLine(line, suggestion, fixture, { versions = 1 } = {}) {
  const fit = fitToLead(line.melody, fixture.texture);
  const request = {
    ...fixture, versions,
    material: { ticksPerBeat: TPB, melody: fit.melody, harmony: { kind: "leadsheet", text: suggestion.leadsheet, tonic: suggestion.key.tonic, mode: suggestion.key.mode, beatsPerBar: line.quarters } },
  };
  const t = performance.now();
  const r = generate(request);
  const ms = performance.now() - t;
  const errors = r.status === "ok" ? r.versions.flatMap((v) => validateVersion(request, v)).filter((d) => d.severity === "error") : [];
  return { status: errors.length ? "invalidVersion" : r.status, version: r.versions[0] ?? null, diagnostics: [...r.diagnostics, ...errors], ms, shift: fit.shift, folded: fit.folded, request };
}

// ---------------------------------------------------------------------------------------------
// WindCore

/**
 * How each part's horn is set, top part first: a little brighter and smaller up top, darker and larger below,
 * so a section doesn't sound like one horn copied. Values are WindCore control positions (0..1).
 */
export const CHARACTERS = [
  { bell: 0.62, bodySize: 0.6, bite: 0.55 },
  { bell: 0.55, bodySize: 0.55 },
  { bell: 0.5 },
  { bell: 0.44, bodySize: 0.42 },
  { bell: 0.38, bodySize: 0.32, chamber: 0.45 },
];

/** One part as the player's note file (seconds at the line's tempo). `place` 0 is the top part. */
export function windcoreNotes(part, { secondsPerQuarter, place = 0, parts = 1 } = {}) {
  const ch = CHARACTERS[Math.round((place / Math.max(1, parts - 1)) * (CHARACTERS.length - 1))] ?? {};
  const s = (tick) => (tick / TPB) * secondsPerQuarter;
  const out = ["# " + part.name, "rate 44100", ...Object.entries(ch).map(([k, v]) => `control ${k} ${v}`)];
  const notes = [...part.notes].sort((a, b) => a.startTick - b.startTick);
  for (let i = 0; i < notes.length; i++) {
    const n = notes[i], next = notes[i + 1];
    // a breath between notes that touch, unless the next one is a step away (then it is slurred)
    let len = s(n.durationTicks);
    if (next && Math.abs(s(next.startTick) - s(n.startTick + n.durationTicks)) < 0.01 && Math.abs(next.pitch - n.pitch) > 2) len = Math.max(0.05, len - 0.04);
    out.push(`note ${s(n.startTick).toFixed(4)} ${len.toFixed(4)} ${n.pitch} ${n.velocity ?? 90}`);
  }
  return out.join("\n") + "\n";
}

/** The compiled player: build/windcore-play, built from tools/windcore/play.cpp with the system's c++ when missing or older. */
export function windcorePlayer({ out = join(root, "build/windcore-play") } = {}) {
  const src = join(root, "tools/windcore/play.cpp");
  if (existsSync(out) && statSync(out).mtimeMs >= statSync(src).mtimeMs) return out;
  mkdirSync(dirname(out), { recursive: true });
  try {
    execFileSync("c++", ["-O2", "-std=c++17", "-I", join(root, "firmware/cardenza-vane/components/windcore"), src, "-o", out], { stdio: "pipe" });
    return out;
  } catch { return null; }
}

/** Every part through WindCore, then mixed: { mix, sampleRate, stems } (Float32Arrays). `dir` keeps the note files, and the stems' WAVs with keepStems. */
export function renderParts(parts, { player, secondsPerQuarter, dir, keepStems = false }) {
  mkdirSync(dir, { recursive: true });
  const stems = parts.map((part, place) => {
    const txt = join(dir, `${place}-${part.id}.txt`), wav = join(dir, `${place}-${part.id}.wav`);
    writeFileSync(txt, windcoreNotes(part, { secondsPerQuarter, place, parts: parts.length }));
    execFileSync(player, [txt, wav], { stdio: "pipe" });
    const x = readWav(readFileSync(wav)).channels[0];
    if (!keepStems) rmSync(wav);
    return x;
  });
  const n = Math.max(...stems.map((x) => x.length)), mix = new Float32Array(n);
  for (const x of stems) for (let i = 0; i < x.length; i++) mix[i] += x[i];
  let peak = 1e-9; for (const v of mix) peak = Math.max(peak, Math.abs(v));
  for (let i = 0; i < n; i++) mix[i] *= 0.9 / peak;
  return { mix, sampleRate: 44100, stems };
}

/** A part as a pitch curve for the bench's score(): its pitch while a note sounds, past the attack; 0 between notes. */
export function truthOf(part, secondsPerQuarter, { attack = 0.05 } = {}) {
  const spans = part.notes.map((n) => [(n.startTick / TPB) * secondsPerQuarter, ((n.startTick + n.durationTicks) / TPB) * secondsPerQuarter, midiToHz(n.pitch)]);
  return (t) => { for (const [a, b, f] of spans) if (t >= a + attack && t < b - 0.02) return f; return 0; };
}

/** The ensemble tracker on the mix, voice by voice (lowest first) against the parts: [{ name, in50, in10, median }]. */
export function traceParts(mix, sampleRate, parts, secondsPerQuarter) {
  const mean = (p) => p.notes.reduce((s, n) => s + n.pitch, 0) / Math.max(1, p.notes.length);
  const low = [...parts].sort((a, b) => mean(a) - mean(b));
  const { voices } = trackEnsemble(mix, sampleRate, { voices: low.length });
  return voices.map((v, i) => { const s = score(v, truthOf(low[i], secondsPerQuarter)); return { name: low[i].name, in50: s.rpa50, in10: s.rpa10, median: s.medianCents }; });
}

/**
 * The arrangement as a format-1 MIDI file: a named track a part (its own channel), the chords as markers, the
 * meter, and CC2 breath before each note, so Vane or Frankensax plays it as a section.
 */
export function arrangementSmf(parts, suggestion, { secondsPerQuarter, quarters = 4, title = "" } = {}) {
  const tracks = parts.map((p, ch) => {
    const ns = [...p.notes].sort((a, b) => a.startTick - b.startTick), controllers = [];
    ns.forEach((n, i) => {
      controllers.push({ tick: n.startTick, controller: 2, value: Math.min(127, Math.round(40 + 0.6 * (n.velocity ?? 90))), channel: ch });
      // breath stops only where the part rests
      const end = n.startTick + n.durationTicks;
      if (!ns[i + 1] || ns[i + 1].startTick > end) controllers.push({ tick: end, controller: 2, value: 0, channel: ch });
    });
    return { name: p.name, notes: ns.map((n) => ({ pitch: n.pitch, startTick: n.startTick, durationTicks: n.durationTicks, velocity: n.velocity ?? 90, channel: ch })), controllers };
  });
  const meter = Number.isInteger(quarters) ? { beats: quarters, beatType: 4 } : { beats: Math.round(quarters * 2), beatType: 8 };
  const markers = [...(title ? [{ tick: 0, text: title }] : []), ...suggestion.chords.map((c) => ({ tick: c.start, text: c.symbol }))];
  return format1(tracks, { bpm: Math.round(60 / secondsPerQuarter), markers, meter });
}

/**
 * A format-1 SMF: a conductor track (tempo, meter, markers), then a named track each with its notes and control
 * changes. At one tick: note-offs, then control changes, then note-ons (breath before the note it fuels).
 * (packages/midi's createMultiTrackSMF writes no control changes; kept here so the plugin pages built from it don't change.)
 */
export function format1(tracks, { bpm = 120, markers = [], meter = null } = {}) {
  const vlq = (v) => { const out = [v & 0x7f]; while ((v >>= 7)) out.unshift((v & 0x7f) | 0x80); return out; };
  const text = (type, str) => { const b = [...new TextEncoder().encode(str)]; return [0xff, type, ...vlq(b.length), ...b]; };
  const chunk = (events) => {
    events.sort((a, b) => a.tick - b.tick || a.order - b.order);
    const data = []; let t = 0;
    for (const e of events) { data.push(...vlq(Math.max(0, Math.round(e.tick) - t)), ...e.data); t = Math.max(t, Math.round(e.tick)); }
    data.push(0, 0xff, 0x2f, 0);
    const n = data.length;
    return [0x4d, 0x54, 0x72, 0x6b, (n >>> 24) & 255, (n >> 16) & 255, (n >> 8) & 255, n & 255, ...data];
  };
  const us = Math.round(60000000 / bpm);
  const conductor = [{ tick: 0, order: 0, data: [0xff, 0x51, 3, (us >> 16) & 255, (us >> 8) & 255, us & 255] }];
  if (meter) conductor.push({ tick: 0, order: 0, data: [0xff, 0x58, 4, meter.beats, Math.log2(meter.beatType), 24, 8] });
  for (const m of markers) conductor.push({ tick: m.tick, order: 1, data: text(0x06, m.text) });
  const chunks = [chunk(conductor)];
  for (const tr of tracks) {
    const ev = [{ tick: 0, order: 0, data: text(0x03, tr.name) }];
    for (const n of tr.notes) {
      const ch = (n.channel ?? 0) & 15;
      ev.push({ tick: n.startTick, order: 4, data: [0x90 | ch, n.pitch & 127, (n.velocity ?? 90) & 127] });
      ev.push({ tick: n.startTick + n.durationTicks, order: 2, data: [0x80 | ch, n.pitch & 127, 0] });
    }
    for (const c of tr.controllers ?? []) ev.push({ tick: c.tick, order: 3, data: [0xb0 | ((c.channel ?? 0) & 15), c.controller & 127, c.value & 127] });
    chunks.push(chunk(ev));
  }
  const count = chunks.length;
  return new Uint8Array([0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 1, (count >> 8) & 255, count & 255, (TPB >> 8) & 255, TPB & 255, ...chunks.flat()]);
}
