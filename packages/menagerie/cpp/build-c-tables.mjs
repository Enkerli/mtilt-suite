#!/usr/bin/env node
// SPDX-License-Identifier: CC0-1.0
/**
 * Writes mg_tables.h, the engines' settings, ranges and presets for a C99 port (the FM-1's, mvane-yard core/mg.c),
 * from the engines' own definitions (src/engines/), as build-tables.mjs does for C++: one source, never two copies.
 * Only the engines a port asks for, in the page's order; floats, plain ASCII names (a small screen's font).
 *
 *   node packages/menagerie/cpp/build-c-tables.mjs <out.h> subtractive fm phasedist ...
 *   node packages/menagerie/cpp/build-c-tables.mjs --check <out.h> subtractive fm ...   # fail if out of date
 */
import { readFileSync, writeFileSync } from "node:fs";
import { ENGINES } from "../src/engines/index.js";
import { fill } from "../src/engine.js";
import { levelFor } from "../src/preset.js";

const args = process.argv.slice(2), check = args[0] === "--check";
if (check) args.shift();
const [out, ...ids] = args;
if (!out || !ids.length) { console.error("usage: build-c-tables.mjs [--check] <out.h> <engine id>..."); process.exit(2); }
const engines = ids.map((id) => ENGINES.find((e) => e.id === id) ?? (console.error(`no engine ${id}`), process.exit(2)));

const ascii = (s) => String(s).normalize("NFKD").replace(/[\u2032\u2019]/g, "'").replace(/[^\x20-\x7e]/g, "");
const str = (s) => JSON.stringify(ascii(s));
const num = (x) => { const s = String(x); return `${/[.e]/.test(s) ? s : s + ".0"}f`; };   // the page's own number; C rounds it to float
const up = (s) => s.replace(/[^A-Za-z0-9]/g, "_").toUpperCase();
const CURVE = { lin: "MG_LIN", exp: "MG_EXP", int: "MG_INT" };

let h = `/* SPDX-License-Identifier: CC0-1.0 */
/* Written by mtilt-suite packages/menagerie/cpp/build-c-tables.mjs from packages/menagerie/src/engines; do not edit
 * by hand. The engines this port plays: their settings in the page's order, ranges, curves and presets (with each
 * preset's loudness trim, dB). */
#ifndef MG_TABLES_H
#define MG_TABLES_H

enum { MG_LIN, MG_EXP, MG_INT };
typedef struct { const char *id, *label; float min, max, def; unsigned char curve, glides; const char *group; } mg_param_t;
typedef struct { const char *name; const float *values; float level; } mg_preset_t;
typedef struct { const char *id, *name, *family; const mg_param_t *params; unsigned count; const mg_preset_t *presets;
                 unsigned npresets; } mg_engine_t;

`;
const rows = [];
ids.forEach((id, n) => {
  const e = engines[n], U = up(id);
  h += `/* ${ascii(e.name)} */\nenum { ${e.params.map((p) => `MG_${U}_${up(p.id)}`).join(", ")}, MG_${U}_N };\n`;
  h += `static const mg_param_t MG_${U}_PARAMS[] = {\n${e.params.map((p) => `    {${str(p.id)}, ${str(p.label)}, ${num(p.min)}, ${num(p.max)}, ${num(p.def)}, ${CURVE[p.curve]}, ${p.morph !== "switch" ? 1 : 0}, ${str(p.group)}},`).join("\n")}\n};\n`;
  const presets = Object.entries(e.presets ?? {});
  presets.forEach(([, v], i) => { const f = fill(e, v); h += `static const float MG_${U}_P${i}[] = {${e.params.map((p) => num(f[p.id])).join(", ")}};\n`; });
  h += `static const mg_preset_t MG_${U}_PRESETS[] = {\n${presets.map(([name, v], i) => `    {${str(name)}, MG_${U}_P${i}, ${num(Math.round(levelFor(e, fill(e, v)) * 100) / 100)}},`).join("\n")}\n};\n\n`;
  rows.push(`    {${str(e.id)}, ${str(e.name)}, ${str(e.family)}, MG_${U}_PARAMS, MG_${U}_N, MG_${U}_PRESETS, ${presets.length}u},`);
});
h += `enum { ${ids.map((id) => `MG_E_${up(id)}`).join(", ")}, MG_ENGINES };\nstatic const mg_engine_t MG_ENGINE[MG_ENGINES] = {\n${rows.join("\n")}\n};\n\n#endif\n`;

if (check) {
  let now = ""; try { now = readFileSync(out, "utf8"); } catch {}
  if (now !== h) { console.error(`${out} is out of date: run node packages/menagerie/cpp/build-c-tables.mjs ${out} ${ids.join(" ")}`); process.exit(1); }
  console.log(`${out} is current`);
} else { writeFileSync(out, h); console.log(`wrote ${out}`); }
