#!/usr/bin/env node
// Inlines Clair (packages/clair/clair.js: the electric piano and the suite's way into it) into Twirl's page, for
// its Clair sound pack (section 3a): Twirl is one file, and the plugin copies only that file, so Clair rides
// inside it as <script id="twirl-clair">, defining the global EnkerliClair. Run after rebuilding packages/clair
// (node packages/clair/build.mjs); a test fails if the page's copy differs from the package's.
//
//   node apps/twirl/tools/twirl-clair.mjs           (writes the page)
//   node apps/twirl/tools/twirl-clair.mjs --check   (exit 1 if it would change it)
import { readFileSync, writeFileSync } from "node:fs";

const PAGE = new URL("../index.html", import.meta.url);
const SOURCE = new URL("../../../packages/clair/clair.js", import.meta.url);

/** Clair as the page holds it. */
export function bundle() {
  return readFileSync(SOURCE, "utf8").trim().replace(/<\//g, "<\\/");
}

const RE = /(<script id="twirl-clair">)[\s\S]*?(<\/script>)/;
export function inlined(src = readFileSync(PAGE, "utf8")) {
  const m = RE.exec(src);
  if (!m) throw new Error("no twirl-clair block in the page");
  return m[0].slice(m[1].length, -m[2].length);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const src = readFileSync(PAGE, "utf8"), js = bundle();
  if (process.argv.includes("--check")) process.exit(inlined(src) === js ? 0 : 1);
  writeFileSync(PAGE, src.replace(RE, (_, a, b) => a + js + b));
  console.log(`Clair inlined: ${js.length} bytes`);
}
