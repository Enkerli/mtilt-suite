#!/usr/bin/env node
// SPDX-License-Identifier: Unlicense
/**
 * Writes windcore-data.mjs from cpp/WindCoreData.h and the defaults in cpp/WindCore.h, so the JS engine reads the same controls, horn curves and
 * tuning corrections as the C++ one: one source (Vane's generated header), never two copies by hand.
 *
 *   node packages/windcore/tools/build-data.mjs          # write
 *   node packages/windcore/tools/build-data.mjs --check  # fail if windcore-data.mjs is out of date (CI)
 */
import { readFileSync, writeFileSync } from "node:fs";

const here = new URL("../", import.meta.url);
const src = readFileSync(new URL("cpp/WindCoreData.h", here), "utf8");
const core = readFileSync(new URL("cpp/WindCore.h", here), "utf8");
const out = new URL("windcore-data.mjs", here);

/** The text between the braces that open after `name ... =` and the brace that closes them. */
function block(name) {
  const at = src.search(new RegExp(`\\b${name}\\s*(\\[[^\\]]*\\])*\\s*=\\s*\\{`));
  if (at < 0) throw new Error(`WindCoreData.h has no ${name}`);
  let i = src.indexOf("{", at), depth = 0;
  const start = i;
  for (; i < src.length; i++) {
    if (src[i] === "{") depth++;
    else if (src[i] === "}" && --depth === 0) return src.slice(start + 1, i);
  }
  throw new Error(`${name} never closes`);
}
const numbers = (text) => [...text.matchAll(/-?\d+(?:\.\d+)?(?:e[-+]?\d+)?f?/g)].map((m) => Number(m[0].replace(/f$/, "")));
const scalar = (name) => { const m = src.match(new RegExp(`\\b${name}\\s*=\\s*([^;]+);`)); if (!m) throw new Error(`no ${name}`); return m[1].trim(); };
const chunk = (a, n) => Array.from({ length: a.length / n }, (_, i) => a.slice(i * n, (i + 1) * n));

const SCALE = { kLin: "lin", kLog: "log", kSquare: "square" };
const row = /\{\s*"(\w+)",\s*"([^"]*)",\s*"(\w+)",\s*"([^"]*)",\s*"([^"]*)",\s*"((?:[^"\\]|\\.)*)",\s*&Params::(\w+),\s*([-\d.e]+)f,\s*([-\d.e]+)f,\s*(k\w+),\s*([-\d.e]+)f,\s*(-?\d+)\s*\}/g;
const controls = [...block("kControls").matchAll(row)].map((m) => ({
  id: m[1], label: m[2], group: m[3], low: m[4], high: m[5], says: JSON.parse(`"${m[6]}"`), param: m[7],
  lo: Number(m[8]), hi: Number(m[9]), scale: SCALE[m[10]], def: Number(m[11]), trim: Number(m[12]),
}));
const count = Number(scalar("kNumControls"));
if (controls.length !== count) throw new Error(`read ${controls.length} controls, the header says ${count}`);

const trims = (name) => chunk(numbers(block(name)), 256).map((t) => ({ cents: t.slice(0, 128), gain: t.slice(128) }));
// The model's settings and their defaults (WindCore.h struct Params), in its order.
const paramsText = core.slice(core.indexOf("struct Params"), core.indexOf("};", core.indexOf("struct Params")));
const params = Object.fromEntries([...paramsText.matchAll(/float\s+(\w+)\s*=\s*(-?[\d.]+(?:e[-+]?\d+)?)f;/g)].map((m) => [m[1], Number(m[2])]));
for (const c of controls) if (!(c.param in params)) throw new Error(`control ${c.id} sets ${c.param}, which Params lacks`);
const data = {
  params,
  controls,
  mouth: Number(scalar("kMouth").split(",")[0]),
  mouthDepth: Number(src.match(/kMouthDepth\s*=\s*(\d+)/)[1]),
  mouthIsTract: scalar("kMouthIsTract").startsWith("true"),
  mouthAnchorHz: numbers(block("kMouthAnchorHz")),
  trims: trims("kTrims"),
  mouthTrims: trims("kMouthTrims"),
  baseCents: numbers(block("kBaseCents")),
  baseLoud: numbers(block("kBaseLoud")),
  baseGain: numbers(block("kBaseGain")),
  baseBend: numbers(block("kBaseBend")),
  curves: chunk(numbers(block("kCurves")), 128),
  bellAdd: numbers(block("kBellAdd")),
  floorAdd: numbers(block("kFloorAdd")),
};
for (const k of ["baseCents", "baseLoud", "baseGain", "baseBend", "bellAdd", "floorAdd"]) if (data[k].length !== 128) throw new Error(`${k}: ${data[k].length} values`);
if (data.curves.length !== 9) throw new Error(`${data.curves.length} curves`);

const text = `// SPDX-License-Identifier: Unlicense
// Written by tools/build-data.mjs from cpp/WindCoreData.h and cpp/WindCore.h (Vane's, generated from its character.json, cal.txt and
// trims.json); do not edit by hand.
export const DATA = ${JSON.stringify(data)};
`;
if (process.argv.includes("--check")) {
  let now = ""; try { now = readFileSync(out, "utf8"); } catch {}
  if (now !== text) { console.error("windcore-data.mjs is out of date: run node packages/windcore/tools/build-data.mjs"); process.exit(1); }
  console.log("windcore-data.mjs is current");
} else { writeFileSync(out, text); console.log(`wrote ${out.pathname} (${controls.length} controls)`); }
