#!/usr/bin/env node
// SPDX-License-Identifier: CC0-1.0
// Writes main/charts.h and main/charts.cpp: Swoop's charts for the Cardenza, worked out by Swoop's own model (packages/swoop, on the
// suite's chord dictionary), so the firmware carries no music theory of its own and plays exactly the page's ribbons.
// Each pad: its symbol, root, bass, every ribbon's set (the suite's mask, C = 1) and each key row's targets (MIDI
// notes, rising from left to right) with their names and degrees over the pad, in the 5×7 font's letters.
//
//   node firmware/cardenza-swoop/tools/make-charts.mjs           # write it
//   node firmware/cardenza-swoop/tools/make-charts.mjs --check   # exit 1 if either is out of date
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import * as S from "../../../packages/swoop/src/index.js";

export const CHARTS = {
  ...S.STARTERS,
  "Blues in F": "F7 | Bb7 | F7 | C7 | Bb7 | F7 | C7 | F7",
  "Rhythm bridge": "D7 | G7 | C7 | F7",
  "Modal": "Dm9 | Em7 | Fmaj7#11 | G13",
};
export const MAX_PADS = 8, MAX_TARGETS = 13;
const ROWS = ["guides", "chord", "penta", "tensions", "next"];

/** A row's targets on the Cardenza: 6 to 13 of them, rising, centred on G4 as the page's ribbons are. */
export function rowTargets(m) {
  const n = S.bits(m).length;
  const count = Math.min(MAX_TARGETS, Math.max(6, n * 2 + 1));
  const pool = [];
  for (let k = 24; k <= 108; k++) if ((m >> (k % 12)) & 1) pool.push(k);
  let start = pool.findIndex((k) => k >= 67);
  start = Math.max(0, Math.min(pool.length - count, start - Math.floor(count / 2)));
  return pool.slice(start, start + count);
}
const ascii = (s) => String(s).replaceAll("♭", "b").replaceAll("♯", "#").replaceAll("𝄫", "bb").replaceAll("𝄪", "x").replaceAll("∆", "maj").replaceAll("°", "dim").replaceAll("ø", "m7b5");

/** The charts as two files: main/charts.h (the types, and the count) and main/charts.cpp (the data). The data is a
 *  file of its own so that it stays in flash: linker.lf runs the rest of main from IRAM, its constants in DRAM. */
export function chartsSources() {
  const head = [
    "// SPDX-License-Identifier: CC0-1.0",
    "// Made by tools/make-charts.mjs from packages/swoop (the suite's chord dictionary). Do not edit by hand.",
    "#pragma once",
    "#include <cstdint>",
    "namespace swoopcharts {",
    `constexpr int kMaxPads = ${MAX_PADS}, kMaxTargets = ${MAX_TARGETS}, kRows = ${ROWS.length};`,
    "enum Row { kGuides = 0, kChord = 1, kPenta = 2, kTensions = 3, kNext = 4 };",
    "struct Ribbon { uint16_t mask; uint8_t count; uint8_t notes[kMaxTargets]; const char* names[kMaxTargets]; const char* degrees[kMaxTargets]; };",
    "struct Pad { const char* symbol; uint8_t root, bass; Ribbon rows[kRows]; uint8_t padNotes[8]; uint8_t padCount; };",
    "struct Chart { const char* name; uint8_t count; Pad pads[kMaxPads]; };",
    `constexpr int kChartCount = ${Object.keys(CHARTS).length};`,
    "extern const Chart kCharts[kChartCount];   // charts.cpp: in flash",
    "}  // namespace swoopcharts",
  ];
  const body = [
    "// SPDX-License-Identifier: CC0-1.0",
    "// Made by tools/make-charts.mjs from packages/swoop (the suite's chord dictionary). Do not edit by hand.",
    "#include \"charts.h\"",
    "namespace swoopcharts {",
    "const Chart kCharts[kChartCount] = {",
  ];
  for (const [name, text] of Object.entries(CHARTS)) {
    const chords = S.parseChart(text);
    if (chords.length > MAX_PADS) throw new Error(`${name}: more than ${MAX_PADS} pads`);
    const pads = chords.map((c, i) => {
      const owner = (row) => (row === "next" ? chords[(i + 1) % chords.length] : c);
      const rows = ROWS.map((row) => {
        const m = row === "chord" ? c.masks.chord : S.laneMask(chords, i, row);
        const t = rowTargets(m), o = owner(row);
        const q = (a) => a.map((x) => `"${ascii(x)}"`).join(", ");
        return `{ ${m}, ${t.length}, { ${t.join(", ")} }, { ${q(t.map((n) => S.spell(o, n)))} }, { ${q(t.map((n) => S.degreeOf(o, n)))} } }`;
      });
      // On the Cardenza a pad is its bass and its guide tones (the page's pad has every chord tone): with the three
      // rows that is six voices, what the board's engines play at once.
      const pn = [36 + c.bass, ...S.bits(c.masks.guides).map((x) => x + 48 + (x < 4 ? 12 : 0))];
      return `    { "${ascii(c.symbol)}", ${c.root}, ${c.bass}, {\n      ${rows.join(",\n      ")} },\n      { ${pn.join(", ")} }, ${pn.length} }`;
    });
    body.push(`  { "${name}", ${chords.length}, {\n${pads.join(",\n")} } },`);
  }
  body.push("};");
  body.push("}  // namespace swoopcharts");
  return { "charts.h": head.join("\n") + "\n", "charts.cpp": body.join("\n") + "\n" };
}

if (process.argv[1] && import.meta.filename === process.argv[1]) {
  const check = process.argv.includes("--check");
  for (const [name, src] of Object.entries(chartsSources())) {
    const file = join(import.meta.dirname, "../main", name);
    if (check) {
      if (!existsSync(file) || readFileSync(file, "utf8") !== src) { console.error(`${file} is out of date: run node firmware/cardenza-swoop/tools/make-charts.mjs`); process.exit(1); }
    } else { writeFileSync(file, src); console.log("wrote", file, (src.length / 1024).toFixed(0) + " KB"); }
  }
}
