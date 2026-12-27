#!/usr/bin/env node
// SPDX-License-Identifier: CC0-1.0
// Build Swoop's page for the plugin and the app into one self-contained WebUI/index.html, which the plugin's bundles
// carry (and apple/CMakeLists.txt builds into the binary): the browser's own page (apps/swoop) with page/main.mjs
// as its shell, through apps/swoop/build.mjs (the Take Player's rules: classic scripts, at the end of <body>, an
// error overlay).
//
// Usage: node plugins/swoop-dpf/WebUI/build.mjs   (from anywhere; nothing to build first but the suite's npm ci)
import { join } from "node:path";
import { buildSwoop } from "../../../apps/swoop/build.mjs";

const outFile = join(import.meta.dirname, "index.html");
const n = await buildSwoop({ entry: join(import.meta.dirname, "../page/main.mjs"), outFile });
console.log("wrote", outFile, (n / 1024).toFixed(0) + " KB");
