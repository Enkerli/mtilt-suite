#!/usr/bin/env node
// SPDX-License-Identifier: CC0-1.0
/**
 * Writes MenagerieTables.hpp from the engines' own definitions (src/engines/),
 * so the C++ voices, Vane and the plugin read the same settings, ranges,
 * curves, words and presets as the page: one source, never two copies.
 *
 *   node packages/menagerie/cpp/build-tables.mjs          # write
 *   node packages/menagerie/cpp/build-tables.mjs --check  # fail if the file is out of date (CI)
 */
import { readFileSync, writeFileSync } from "node:fs";
import { ENGINES } from "../src/engines/index.js";
import { fill } from "../src/engine.js";
import { levelFor } from "../src/preset.js";

const out = new URL("./MenagerieTables.hpp", import.meta.url);
const ident = (s) => s.replace(/[^A-Za-z0-9_]/g, "_");
const str = (s) => JSON.stringify(String(s)).replace(/[\u0080-\uffff]/g, (c) => [...Buffer.from(c, "utf8")].map((b) => `\\x${b.toString(16)}`).join("") + '""');
const num = (x) => (Number.isInteger(x) ? `${x}.0` : String(x));
const CURVE = { lin: "Curve::Lin", exp: "Curve::Exp", int: "Curve::Int" };

let h = `// SPDX-License-Identifier: CC0-1.0
// Written by build-tables.mjs from packages/menagerie/src/engines; do not edit by hand.
// Every engine's settings (in the page's order), their ranges, curves, words and presets.
#pragma once

namespace menagerie {

enum class Curve { Lin, Exp, Int };
struct ParamInfo { const char* id; const char* label; double min, max, def; Curve curve; const char* group; const char* lo; const char* hi; bool glides; /** For whole-step settings with names: the names joined by |. */ const char* choices; };
struct PresetInfo { const char* name; const double* values; /** The loudness trim, dB (preset.js levelFor: middle C at -20 dB RMS; 0 for a study, which needs its study). */ double level; };
struct EngineInfo { const char* id; const char* name; const char* family; const char* summary; const char* lesson; const ParamInfo* params; int paramCount; const PresetInfo* presets; int presetCount; bool needsSamples; bool needsStudy; };

`;
const engineRows = [];
for (const e of ENGINES) {
  const ns = ident(e.id);
  h += `namespace ${ns} {\nenum P { ${e.params.map((p) => ident(p.id)).join(", ")}, kCount };\n`;
  h += `inline constexpr ParamInfo kParams[] = {\n${e.params.map((p) => `    { ${str(p.id)}, ${str(p.label)}, ${num(p.min)}, ${num(p.max)}, ${num(p.def)}, ${CURVE[p.curve]}, ${str(p.group)}, ${p.ends ? str(p.ends[0]) : "nullptr"}, ${p.ends ? str(p.ends[1]) : "nullptr"}, ${p.morph !== "switch"}, ${p.choices ? str(p.choices.join("|")) : "nullptr"} },`).join("\n")}\n};\n`;
  const presets = Object.entries(e.presets ?? {});
  presets.forEach(([, v], i) => { const f = fill(e, v); h += `inline constexpr double kPreset${i}[] = { ${e.params.map((p) => num(f[p.id])).join(", ")} };\n`; });
  h += `inline constexpr PresetInfo kPresets[] = {\n${presets.length ? presets.map(([name, v], i) => `    { ${str(name)}, kPreset${i}, ${num(Math.round(levelFor(e, fill(e, v)) * 100) / 100)} },`).join("\n") : "    { nullptr, nullptr, 0.0 },"}\n};\n} // namespace ${ns}\n\n`;
  engineRows.push(`    { ${str(e.id)}, ${str(e.name)}, ${str(e.family)}, ${str(e.summary)}, ${str(e.lesson)}, ${ns}::kParams, ${ns}::kCount, ${ns}::kPresets, ${presets.length}, ${Boolean(e.needsSamples)}, ${Boolean(e.needsStudy)} },`);
}
h += `/** In the page's order. */\ninline constexpr EngineInfo kEngines[] = {\n${engineRows.join("\n")}\n};\ninline constexpr int kEngineCount = ${ENGINES.length};\n\n} // namespace menagerie\n`;

if (process.argv.includes("--check")) {
  let now = ""; try { now = readFileSync(out, "utf8"); } catch {}
  if (now !== h) { console.error("MenagerieTables.hpp is out of date: run node packages/menagerie/cpp/build-tables.mjs"); process.exit(1); }
  console.log("MenagerieTables.hpp is current");
} else { writeFileSync(out, h); console.log(`wrote ${out.pathname}`); }
