#!/usr/bin/env node
// SPDX-License-Identifier: CC0-1.0
// Builds Practise's page into one self-contained HTML file: apps/practise/index.html with what its links and
// scripts point at (the player's styles, chords.js and player.js, the icon) put inside it, and an entry module
// bundled by esbuild into a classic script at the end of <body>.
//
//   node apps/practise/build.mjs          the browser page, apps/practise/dist/index.html (app.js), which
//                                         scripts/sync-apps.mjs puts on the site as apps/practise/
//   plugins/practise-dpf/WebUI/build.mjs  the plugin's and the app's page (page/main.mjs), through buildPractise
//
// The Take Player's build rules: classic scripts only, no ES modules (WKWebView under a custom scheme); the
// scripts at the END of <body>; an error overlay, so a blank page is never silent.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const here = import.meta.dirname;

export function findMonorepo() {
  const root = [process.env.MTILT_SUITE, resolve(here, "../..")].filter(Boolean).map((p) => resolve(p))
    .find((p) => existsSync(join(p, "apps/practise/page.mjs")) && existsSync(join(p, "docs/excerpts/player.js")));
  if (!root) throw new Error("cannot find the MTILT Suite checkout (apps/practise/page.mjs). Set MTILT_SUITE.");
  return root;
}

const PRELUDE = `<script>
window.addEventListener("error", function (e) {
  var d = document.createElement("pre");
  d.style.cssText = "position:fixed;inset:8px;z-index:99999;background:#300;color:#fcc;padding:12px;overflow:auto;font:12px monospace;white-space:pre-wrap";
  d.textContent = "UI error: " + e.message + "\\n" + (e.filename || "") + ":" + (e.lineno || "") +
    (e.error && e.error.stack ? "\\n" + e.error.stack.slice(0, 600) : "");
  document.body ? document.body.appendChild(d) : addEventListener("DOMContentLoaded", function(){ document.body.appendChild(d); });
});
<\/script>`;

/** Writes `outFile` from apps/practise/index.html with `entry` (a module path) bundled in. Returns its size in bytes. */
export async function buildPractise({ entry, outFile, monorepo = findMonorepo(), minify = !process.env.PRACTISE_DEBUG }) {
  const { build } = await import(pathToFileURL(join(monorepo, "node_modules/esbuild/lib/main.js")).href);
  const out = await build({
    entryPoints: [entry], bundle: true, format: "iife", platform: "browser", target: "safari16",
    minify, write: false, logLevel: "warning", loader: { ".json": "json" },
  });
  const noScriptEnd = (t) => t.replaceAll("</script", "<\\/script");
  const app = noScriptEnd(out.outputFiles[0].text);
  const excerpts = join(monorepo, "docs/excerpts");
  const player = noScriptEnd(["chords.js", "player.js"].map((f) => readFileSync(join(excerpts, f), "utf8")).join("\n"));
  const css = readFileSync(join(excerpts, "player.css"), "utf8").replaceAll("</style", "<\\/style");
  const icon = "data:image/svg+xml;base64," + Buffer.from(readFileSync(join(monorepo, "packages/ui/icons/practise.svg"))).toString("base64");

  let html = readFileSync(join(monorepo, "apps/practise/index.html"), "utf8");
  const swap = (from, to, what) => {
    if (!html.includes(from)) throw new Error(`apps/practise/index.html has no ${what}`);
    html = html.replaceAll(from, () => to);
  };
  swap('<link rel="stylesheet" href="../../docs/excerpts/player.css">', `<style>\n${css}\n</style>`, "player.css link");
  swap('href="../../packages/ui/icons/practise.svg"', `href="${icon}"`, "icon link");
  swap('src="../../packages/ui/icons/practise.svg"', `src="${icon}"`, "icon image");
  swap('<script src="../../docs/excerpts/chords.js"></script>\n', "", "chords.js script");
  swap('<script src="../../docs/excerpts/player.js"></script>\n', "", "player.js script");
  swap('<script type="module" src="app.js"></script>', `<script>\n${player}\n</script>\n<script>${app}</script>`, "app.js script");
  html = html.replace("<head>", () => "<head>" + PRELUDE);
  if (/<script[^>]*type="module"/.test(html) || html.includes('="../../')) throw new Error("the page still points into the repository");
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, html);
  return html.length;
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const outFile = join(here, "dist/index.html");
  const n = await buildPractise({ entry: join(here, "app.js"), outFile });
  console.log("wrote", outFile, (n / 1024).toFixed(0) + " KB");
}
