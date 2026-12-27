// core/TakeFile.hpp against the pages' own readers: MIDI files (the sample takes' and 400 seeded random ones,
// broken ones too) parsed by player.js's parseMIDI and by C++, every note, controller, marker and tempo compared;
// the sample take folders read by take-library.mjs (takeFiles, addonSounds) and by C++; curation.json read and
// written by both. Needs a C++ compiler (c++); skipped without.
// @vitest-environment node
import { describe, it, expect } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { takeEntry, takeFiles, addonSounds, readCuration, curationText } from "../../../docs/excerpts/take-library.mjs";

const here = fileURLToPath(new URL(".", import.meta.url));
const root = join(here, "../../..");
const samples = join(root, "docs/excerpts/samples");
const hasCompiler = spawnSync("c++", ["--version"]).status === 0;

/** player.js's parseMIDI, taken out of the page's closure. */
function loadParseMidi() {
  const src = readFileSync(join(root, "docs/excerpts/player.js"), "utf8");
  const start = src.indexOf("function parseMIDI(buffer) {");
  let depth = 0, i = src.indexOf("{", start);
  for (; i < src.length; i++) { if (src[i] === "{") depth++; else if (src[i] === "}" && --depth === 0) break; }
  return new Function(src.slice(start, i + 1) + "; return parseMIDI;")();
}

function mulberry32(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const vlq = (v) => { const out = [v & 127]; while ((v >>= 7)) out.unshift((v & 127) | 128); return out; };
const u32 = (v) => [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255];
const text = (s) => [...Buffer.from(s, "utf8")];

/** A random SMF: tracks of notes (overlaps, note-offs as velocity 0), controllers, bends, programs, tempo and metre,
 *  names, markers, sysex, running status; now and then cut short or broken. */
function randomSmf(rand) {
  const R = (n) => Math.floor(rand() * n);
  const tracks = 1 + R(4), ppq = [96, 120, 480, 960][R(4)], format = tracks > 1 ? 1 : R(2);
  const out = [...text("MThd"), ...u32(6), 0, format, 0, tracks, ppq >> 8, ppq & 255];
  for (let tr = 0; tr < tracks; tr++) {
    const ev = [];
    let running = 0;
    const put = (delta, bytes, canRun = true) => {
      ev.push(...vlq(delta));
      if (canRun && bytes[0] < 0xf0 && bytes[0] === running && rand() < 0.6) ev.push(...bytes.slice(1));
      else { ev.push(...bytes); running = bytes[0] < 0xf0 ? bytes[0] : 0; }
    };
    if (rand() < 0.7) put(0, [0xff, 0x03, ...vlq(text(` Track ${tr} `).length), ...text(` Track ${tr} `)], false);
    if (tr === 0 && rand() < 0.5) put(0, [0xff, 0x58, 4, 3 + R(4), R(4), 24, 8], false);
    const n = R(60);
    for (let k = 0; k < n; k++) {
      const delta = R(4) === 0 ? 0 : R(ppq), ch = R(3), kind = R(14);
      if (kind < 5) put(delta, [0x90 | ch, 48 + R(24), 1 + R(126)]);
      else if (kind < 8) put(delta, [rand() < 0.5 ? 0x80 | ch : 0x90 | ch, 48 + R(24), rand() < 0.5 ? 0 : R(127)]);
      else if (kind === 8) put(delta, [0xb0 | ch, [2, 11, 74, 1][R(4)], R(128)]);
      else if (kind === 9) put(delta, [0xe0 | ch, R(128), R(128)]);
      else if (kind === 10) put(delta, [0xc0 | ch, R(128)]);
      else if (kind === 11) { const t = 300000 + R(700000); put(delta, [0xff, 0x51, 3, t >> 16, (t >> 8) & 255, t & 255], false); }
      else if (kind === 12) { const s = `Am${R(9)}`; put(delta, [0xff, 0x06, s.length, ...text(s)], false); }
      else put(delta, [0xf0, 3, 0x7e, 0x7f, 0xf7], false);
    }
    put(R(ppq), [0xff, 0x2f, 0], false);
    out.push(...text("MTrk"), ...u32(ev.length), ...ev);
  }
  const bytes = Uint8Array.from(out);
  const fate = R(20);
  if (fate === 0) return bytes.slice(0, Math.max(10, R(bytes.length)));   // cut short
  if (fate === 1) { const b = bytes.slice(); b[14 + R(Math.max(1, b.length - 14))] = R(256); return b; }   // a byte broken
  return bytes;
}

const listFolder = (dir) => {
  const names = [];
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) { if (n === "lanes" || n === "state") for (const m of readdirSync(p)) if (!statSync(join(p, m)).isDirectory()) names.push(`${n}/${m}`); }
    else names.push(n);
  }
  return names.sort();
};

describe.skipIf(!hasCompiler)("TakeFile.hpp", () => {
  it("reads takes as the pages do", () => {
    const dir = mkdtempSync(join(tmpdir(), "takefile-"));
    try {
      const bin = join(dir, "takefile_check");
      execFileSync("c++", ["-O2", "-std=c++17", "-Wall", "-Wextra", "-Werror", "-o", bin, join(here, "takefile_check.cpp")]);
      const parseMIDI = loadParseMidi();
      const requests = [], expected = [];

      // MIDI: the samples' files, then random ones
      const mids = [];
      for (const piece of readdirSync(join(samples, "Takes")))
        for (const take of readdirSync(join(samples, "Takes", piece)))
          for (const n of readdirSync(join(samples, "Takes", piece, take))) if (n.endsWith(".mid")) mids.push(join(samples, "Takes", piece, take, n));
      const rand = mulberry32(203);
      for (let i = 0; i < 400; i++) { const p = join(dir, `r${i}.mid`); writeFileSync(p, randomSmf(rand)); mids.push(p); }
      let broken = 0, notes = 0;
      for (const p of mids) {
        const b = readFileSync(p);
        let want;
        try {
          const m = parseMIDI(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
          notes += m.notes.length;
          want = {
            notes: m.notes.map((n) => [n.t, n.end, n.n, n.vel, n.ch, n.part]), cc: m.cc.map((c) => [c.t, c.v, c.part]),
            expr: m.expr.map((c) => [c.t, c.v, c.part]), markers: m.markers.map((x) => [x.t, x.text]), parts: m.parts.map((x) => x.name),
            tempoMap: m.tempoMap.map((x) => [x.sec, x.beat, x.bpm]), names: m.raw.tracks.map((t) => t.name), duration: m.duration, last: m.last,
            bpm: m.bpm, meter: m.meter,
          };
        } catch (e) { want = { error: e instanceof RangeError ? "Truncated MIDI file" : e.message }; broken++; }
        requests.push(`midi ${p}`);
        expected.push(want);
      }

      // Take folders
      const items = readdirSync(join(samples, "Library/items")).map((n) => takeEntry(n, readFileSync(join(samples, "Library/items", n), "utf8"))).filter(Boolean);
      const takeChecks = [];
      for (const piece of readdirSync(join(samples, "Takes")))
        for (const take of readdirSync(join(samples, "Takes", piece))) {
          const folder = join(samples, "Takes", piece, take), names = listFolder(folder);
          const t = items.find((x) => x.folderName === take);
          if (!t) continue;
          const files = takeFiles(t, new Map([[take, names]]));
          const addons = files.addons.flatMap((a) => addonSounds(readFileSync(join(folder, a), "utf8"), names));
          requests.push(`take ${folder}`);
          expected.push(null);
          takeChecks.push({ index: requests.length - 1, take, files, addons });
        }

      // curation.json
      const curations = [
        { format: "mtilt-take-curation", formatVersion: 1, rating: 4, tags: ["walking", "jazz"], updatedAt: "2026-12-13T21:40:00Z" },
        { format: "mtilt-take-curation", rating: 3.6, tags: [], updatedAt: "" },
        { format: "mtilt-take-curation", rating: 7, tags: ["x"] },
        { format: "mtilt-take-curation", rating: 6 },
        { format: "mtilt-take-curation", rating: 0.5, tags: ["y"] },
        { format: "mtilt-take-curation", rating: "5", tags: ["é", "a \"quoted\" tag"], updatedAt: "2026-12-23T10:00:00Z" },
        { format: "something-else", rating: 2 },
      ];
      curations.forEach((c, i) => {
        const p = join(dir, `c${i}.json`);
        writeFileSync(p, JSON.stringify(c));
        const r = readCuration(JSON.stringify(c));
        requests.push(`curation ${p}`);
        expected.push(r ? curationText(r) : null);
      });

      const lines = execFileSync(bin, { input: requests.join("\n") + "\n", maxBuffer: 1 << 28 }).toString().trim().split("\n").map((l) => JSON.parse(l));
      const bad = [];
      requests.forEach((r, i) => {
        if (expected[i] === null && r.startsWith("take ")) return;
        if (JSON.stringify(lines[i]) !== JSON.stringify(expected[i]) && !(lines[i] && expected[i] && lines[i].notes && JSON.stringify({ ...lines[i], events: undefined }) === JSON.stringify(expected[i])))
          bad.push(`${r}\n  js  ${JSON.stringify(expected[i]).slice(0, 400)}\n  c++ ${JSON.stringify(lines[i]).slice(0, 400)}`);
      });
      for (const c of takeChecks) {
        const got = lines[c.index];
        const tail = got.sounds.slice(got.sounds.length - c.addons.length).map(({ name, file, role, start, piece }) => ({ name, file, role, start, piece }));
        if (got.midi !== c.files.midi || (c.files.audio ?? null) !== (got.sounds.slice(0, got.sounds.length - c.addons.length)[0]?.file ?? null) || JSON.stringify(tail) !== JSON.stringify(c.addons))
          bad.push(`take ${c.take}\n  js  ${JSON.stringify({ midi: c.files.midi, audio: c.files.audio, addons: c.addons })}\n  c++ ${JSON.stringify(got)}`);
      }
      const summary = `${mids.length} MIDI files (${broken} broken, ${notes} notes), ${takeChecks.length} take folders, ${curations.length} curations: ${bad.length} mismatched`;
      expect(bad.length, [...bad.slice(0, 6), summary].join("\n")).toBe(0);
      console.log(summary);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }, 120000);
});
