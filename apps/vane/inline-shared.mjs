#!/usr/bin/env node
// SPDX-License-Identifier: CC0-1.0
// Puts the suite's shared parts (packages/ui: fonts, tokens, the frame and the controls) into apps/vane/index.html,
// between the two "shared parts" comments. Vane is one self-contained file: its plugin embeds this page as it is, from
// this checkout, so the parts have to be in it rather than linked from it. Nothing between the comments is written by
// hand, so no colour and no control is a copy that can drift.
//
//   node apps/vane/inline-shared.mjs           refresh the page (npm run build -w apps/vane does it first)
//   node apps/vane/inline-shared.mjs --check   say whether the page is up to date (npm run audit-ui does this)
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { build } from "esbuild";
import { fontsAsData } from "../../packages/ui/tools/inline-styles.mjs";

const here = import.meta.dirname, page = join(here, "index.html");
const OPEN = "<!-- shared parts, from packages/ui: made by inline-shared.mjs, don't edit -->";
const CLOSE = "<!-- /shared parts -->";

export async function sharedParts() {
  const js = (await build({ entryPoints: [join(here, "shared.js")], bundle: true, minify: true, write: false, format: "iife",
    globalName: "VaneUI", target: "es2020", legalComments: "none", conditions: ["source"] })).outputFiles[0].text;
  const tokens = readFileSync(join(here, "../../packages/ui/tokens/tokens.css"), "utf8");
  return `${OPEN}\n<style>\n${fontsAsData()}\n${tokens.replaceAll("</style", "<\\/style")}\n</style>\n<script>\n${js.replaceAll("</script", "<\\/script")}</script>\n${CLOSE}`;
}
/** The page with its shared parts as they should be now. */
export async function withSharedParts(html) {
  const from = html.indexOf(OPEN), to = html.indexOf(CLOSE);
  if (from < 0 || to < from) throw new Error("apps/vane/index.html has lost its shared parts comments");
  return html.slice(0, from) + await sharedParts() + html.slice(to + CLOSE.length);
}

if (process.argv[1] === import.meta.filename) {
  const html = readFileSync(page, "utf8"), now = await withSharedParts(html);
  if (process.argv.includes("--check")) {
    if (html !== now) { console.error("apps/vane/index.html: its shared parts are behind packages/ui. Run node apps/vane/inline-shared.mjs"); process.exit(1); }
    console.log("Vane's shared parts are up to date with packages/ui.");
  } else if (html !== now) { writeFileSync(page, now); console.log("apps/vane/index.html: shared parts refreshed"); }
}
