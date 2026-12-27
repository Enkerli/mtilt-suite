#!/usr/bin/env node
// Builds Practise's page for the plugin and the app into one self-contained WebUI/index.html, which the plugin's
// bundles carry (and apple/CMakeLists.txt builds into the binary): the browser page (apps/practise/index.html
// and page.mjs) with page/main.mjs as its shell, through apps/practise/build.mjs, which says the rules.
//
// Usage: node plugins/practise-dpf/WebUI/build.mjs   (from anywhere; nothing to build first)
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const here = import.meta.dirname;
const monorepo = [process.env.MTILT_SUITE, resolve(here, "../../..")].filter(Boolean).map((p) => resolve(p))
  .find((p) => existsSync(join(p, "apps/practise/build.mjs")));
if (!monorepo) { console.error("build.mjs: cannot find the MTILT Suite checkout (apps/practise/build.mjs). Set MTILT_SUITE."); process.exit(1); }
const { buildPractise } = await import(pathToFileURL(join(monorepo, "apps/practise/build.mjs")).href);
const outFile = join(here, "index.html");
const n = await buildPractise({ entry: join(here, "../page/main.mjs"), outFile, monorepo });
console.log("wrote", outFile, (n / 1024).toFixed(0) + " KB");
