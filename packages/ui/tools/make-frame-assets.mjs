#!/usr/bin/env node
// SPDX-License-Identifier: CC0-1.0
// Writes packages/ui/components/frame-assets.js: the shared components stylesheet and every piece's icon, as
// strings, so a page that mounts the plugin frame (components/plugin-frame.js) needs no file beside it. The site
// bundles, the plugins' one-file WebUIs and the standalone apps all get the same frame this way, with no CSS
// loader and no icon request that can fail (the UX audit found /packages/ui/icons/menagerie.svg answering 404).
//
//   node packages/ui/tools/make-frame-assets.mjs           # write it
//   node packages/ui/tools/make-frame-assets.mjs --check   # exit 1 if it is out of date (the tests run this)
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const ui = join(import.meta.dirname, "..");
export function frameAssetsSource() {
  const css = readFileSync(join(ui, "tokens/components.css"), "utf8");
  const icons = {};
  for (const f of readdirSync(join(ui, "icons")).sort()) {
    if (!f.endsWith(".svg")) continue;
    icons[f.slice(0, -4)] = readFileSync(join(ui, "icons", f), "utf8").trim();
  }
  return `// SPDX-License-Identifier: CC0-1.0
// Made by packages/ui/tools/make-frame-assets.mjs from tokens/components.css and icons/*.svg. Do not edit by hand:
// change those files and run the tool again (a test fails while this file is out of date).
export const COMPONENTS_CSS = ${JSON.stringify(css)};
export const ICONS = ${JSON.stringify(icons, null, 0)};
`;
}

if (process.argv[1] && import.meta.filename === process.argv[1]) {
  const out = join(ui, "components/frame-assets.js");
  const src = frameAssetsSource();
  if (process.argv.includes("--check")) {
    if (!existsSync(out) || readFileSync(out, "utf8") !== src) { console.error(`${out} is out of date: run node packages/ui/tools/make-frame-assets.mjs`); process.exit(1); }
  } else { writeFileSync(out, src); console.log("wrote", out, (src.length / 1024).toFixed(0) + " KB"); }
}
