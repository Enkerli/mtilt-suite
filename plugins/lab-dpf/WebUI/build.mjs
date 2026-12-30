#!/usr/bin/env node
// Build the Lab's page for the plugin and the app into one self-contained WebUI/index.html, which the plugin's
// bundles carry (and apple/CMakeLists.txt builds into the binary). The page is the browser's own
// (apps/lab/index.html and page.mjs), with page/main.mjs as its shell; the Lab's worker (work.js) is bundled
// too, as text the page makes a worker from (window.__LAB_WORK__), as Menagerie's build does.
// The Take Player's build rules:
//  * classic scripts only, no ES modules (WKWebView under a custom scheme), so esbuild bundles it all into one;
//  * the script at the END of <body>;
//  * an error overlay, so a blank page is never silent.
//
// Usage: node plugins/lab-dpf/WebUI/build.mjs   (from anywhere; nothing to build first)
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const here = import.meta.dirname;
const monorepo = [process.env.MTILT_SUITE, resolve(here, "../../..")].filter(Boolean).map((p) => resolve(p))
  .find((p) => existsSync(join(p, "apps/lab/page.mjs")));
if (!monorepo) { console.error("build.mjs: cannot find the MTILT Suite checkout (apps/lab/page.mjs). Set MTILT_SUITE."); process.exit(1); }

const { build } = await import(pathToFileURL(join(monorepo, "node_modules/esbuild/lib/main.js")).href);
const bundle = async (entry) => (await build({
  entryPoints: [entry],
  bundle: true, format: "iife", platform: "browser", target: "safari16",
  minify: !process.env.LAB_DEBUG, write: false, logLevel: "warning",
  alias: { "@enkerli/clair": join(monorepo, "packages/clair/suite.mjs") },
  loader: { ".json": "json" },
  // the browser's own worklet and worker (app.js) are never used here
  logOverride: { "empty-import-meta": "silent" },
})).outputFiles[0].text;
const work = await bundle(join(monorepo, "apps/lab/work.js"));
const app = (`window.__LAB_WORK__ = ${JSON.stringify(work)};\n` + await bundle(join(here, "../page/main.mjs"))).replaceAll("</script", "<\\/script");
const tokens = readFileSync(join(monorepo, "packages/ui/tokens/tokens.css"), "utf8").replaceAll("</style", "<\\/style");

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

let html = readFileSync(join(monorepo, "apps/lab/index.html"), "utf8");
const cut = (re, what) => { if (!re.test(html)) throw new Error(`apps/lab/index.html has no ${what}`); html = html.replace(re, ""); };
cut(/<script type="module" src="app.js"><\/script>\s*/, "app.js script");
// the icon: the frame (packages/ui/components/plugin-frame.js) draws it inline; nothing may point at a file
if (html.includes("packages/ui/icons/")) throw new Error("the page still points at an icon file");
if (!html.includes('<link rel="stylesheet" href="../../packages/ui/tokens/tokens.css">')) throw new Error("no tokens.css link");
html = html.replace('<link rel="stylesheet" href="../../packages/ui/tokens/tokens.css">', () => `<style>\n${tokens}\n</style>`);
html = html.replace("<head>", () => "<head>" + prelude);
html = html.replace("</body>", () => `<script>${app}</script>\n</body>`);
if (/<script[^>]*type="module"/.test(html)) throw new Error("module script in the page");

const outFile = join(here, "index.html");
writeFileSync(outFile, html);
console.log("wrote", outFile, (html.length / 1024).toFixed(0) + " KB");
