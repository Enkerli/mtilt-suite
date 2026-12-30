#!/usr/bin/env node
// Build the Take Player's page (../page) into one self-contained WebUI/index.html, which the plugin's
// bundles carry (and apple/CMakeLists.txt builds into the binary). GloriArp's build.mjs rules:
//  * classic scripts only, no ES modules (WKWebView under a custom scheme);
//  * the scripts at the END of <body> (classic scripts aren't deferred);
//  * an error overlay, so a blank page is never silent;
//  * a smoke render in headless Chromium when Playwright is installed (page/smoke.mjs does more).
//
// Two scripts, on purpose. The player (docs/excerpts/chords.js, clair.js and player.js) goes in a <script> of its own
// and its styles in a <style> of their own, as one excerpt HTML file has them: the player's "One HTML file"
// download copies its own script and styles from the page, so they must hold the player and nothing else.
// The library panel and the shell bridge (page/main.mjs, which imports docs/excerpts/lab-library.mjs) are
// bundled by esbuild into the second script.
//
// Usage: node WebUI/build.mjs   (from anywhere; nothing to build first)
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const here = import.meta.dirname;               // plugins/takeplayer-dpf/WebUI
const pageDir = resolve(here, "../page");
const monorepo = [process.env.MTILT_SUITE, process.env.MUSIC_SUITE, resolve(here, "../../..")]
  .filter(Boolean).map((p) => resolve(p)).find((p) => existsSync(join(p, "docs/excerpts/player.js")));
if (!monorepo) {
  console.error("build.mjs: cannot find the MTILT Suite checkout (docs/excerpts/player.js). Set MTILT_SUITE.");
  process.exit(1);
}
const excerpts = join(monorepo, "docs/excerpts");

const { build } = await import(pathToFileURL(join(monorepo, "node_modules/esbuild/lib/main.js")).href);
const out = await build({
  entryPoints: [join(pageDir, "main.mjs")],
  bundle: true,
  format: "iife",
  platform: "browser",
  target: "safari16",
  minify: !process.env.TAKEPLAYER_DEBUG,
  write: false,
  logLevel: "warning",
});
const noEnd = (t) => t.replaceAll("</script", "<\\/script");
const app = noEnd(out.outputFiles[0].text);
// Clair (docs/excerpts/clair.js, built by packages/clair/build.mjs) goes before the player: it is the sketch's voice.
const player = noEnd(["chords.js", "clair.js", "player.js"].map((f) => readFileSync(join(excerpts, f), "utf8")).join("\n"));
const playerCss = readFileSync(join(excerpts, "player.css"), "utf8").replaceAll("</style", "<\\/style");
if (!playerCss.includes(".vp-views")) throw new Error("player.css no longer holds .vp-views, which player.js looks for to copy its styles");

const prelude = `<script>
window.addEventListener("error", function (e) {
  // a ResizeObserver that couldn't deliver every change in one frame: the browser's notice, not a fault (Qt WebEngine and WebKitGTK on Linux send it)
  if (/ResizeObserver loop/.test(e.message || "")) return;
  var d = document.createElement("pre");
  d.title = "Click to close"; d.onclick = function () { d.remove(); };
  d.style.cssText = "position:fixed;inset:8px;z-index:99999;background:#300;color:#fcc;padding:12px;overflow:auto;font:12px monospace;white-space:pre-wrap";
  d.textContent = "UI error: " + e.message + "\\n" + (e.filename || "") + ":" + (e.lineno || "") +
    (e.error && e.error.stack ? "\\n" + e.error.stack.slice(0, 600) : "");
  document.body ? document.body.appendChild(d) : addEventListener("DOMContentLoaded", function(){ document.body.appendChild(d); });
});
<\/script>`;

const { inlineStyles } = await import(pathToFileURL(join(monorepo, "packages/ui/tools/inline-styles.mjs")).href);
let html = inlineStyles(readFileSync(join(pageDir, "index.html"), "utf8"));   // the suite's tokens and fonts, inside the page
for (const m of ["<!-- player css -->", "<!-- player js -->"]) if (!html.includes(m)) throw new Error(`page/index.html has no ${m} marker`);
html = html.replace("<head>", () => "<head>" + prelude);
html = html.replace("<!-- player css -->", () => `<style>\n${playerCss}\n</style>`);
html = html.replace("<!-- player js -->", () => `<script>\n${player}\n</script>\n<script>${app}</script>`);
if (/<script[^>]*type="module"/.test(html)) throw new Error("module script in the page");

const outFile = join(here, "index.html");
writeFileSync(outFile, html);
console.log("wrote", outFile, (html.length / 1024).toFixed(0) + " KB");

if (process.env.SKIP_SMOKE) process.exit(0);
let playwright = null;
for (const from of [join(monorepo, "package.json"), import.meta.url]) {
  try { playwright = createRequire(from)("playwright"); break; } catch { /* not installed */ }
}
if (!playwright) { console.log("skipping the smoke run: Playwright isn't installed"); process.exit(0); }
const { smoke } = await import(pathToFileURL(join(pageDir, "smoke.mjs")).href);
await smoke(playwright, outFile, monorepo);
