#!/usr/bin/env node
// Build Flue's page into one self-contained WebUI/index.html, which the plugin's bundles carry (and
// apple/CMakeLists.txt builds into the binary): the Breath Router page (examples/breath-router), whose
// src/plugin.ts is the page's half of the plugin. The JUCE Flue's WebUI/build.mjs (Enkerli/Flue), moved here:
//  * a classic script, not an ES module (WKWebView under a custom scheme does not run inline modules), so
//    esbuild bundles src/main.ts as an IIFE into the page's own template;
//  * the script at the end of <body> (classic scripts aren't deferred);
//  * an error overlay, so a blank page is never silent.
//
// Usage: node plugins/flue-dpf/WebUI/build.mjs   (from anywhere; nothing to build first)
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const here = import.meta.dirname;
const suite = [process.env.MTILT_SUITE, resolve(here, "../../..")].filter(Boolean).map((p) => resolve(p))
  .find((p) => existsSync(join(p, "examples/breath-router/src/plugin.ts")));
if (!suite) { console.error("build.mjs: cannot find the MTILT Suite checkout (examples/breath-router/src/plugin.ts). Set MTILT_SUITE."); process.exit(1); }
const page = join(suite, "examples/breath-router");

const { build } = await import(pathToFileURL(join(suite, "node_modules/esbuild/lib/main.js")).href);
const result = await build({
  entryPoints: [join(page, "src/main.ts")], bundle: true, format: "iife", platform: "browser", target: "safari16",
  minify: !process.env.FLUE_DEBUG, write: false, logLevel: "warning",
});
const js = result.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const { inlineStyles } = await import(pathToFileURL(join(suite, "packages/ui/tools/inline-styles.mjs")).href);

let html = inlineStyles(readFileSync(join(page, "src/template.html"), "utf8"));   // the suite's tokens and fonts, inside the page
if (!html.includes('<script type="module">\n/*__SCRIPT__*/')) throw new Error("template.html: the script slot moved; update WebUI/build.mjs");
html = html
  .replace('<script type="module">\n/*__SCRIPT__*/', () => `<script>\n${js}`);
if (/<script[^>]*type="module"/.test(html)) throw new Error("module script remains: WKWebView/custom-scheme hazard");

// Error overlay, and the error to the plugin as a "log" message (a blank web view must never be silent).
const prelude = `<script>
function __flueLog(msg) {
  try { window.__ENKERLI__ && window.__ENKERLI__.post && window.__ENKERLI__.post("enkerli " + JSON.stringify({ id: "log", payload: { level: "error", msg: msg } })); } catch (_) {}
}
window.addEventListener("error", function (e) {
  // a ResizeObserver that couldn't deliver every change in one frame: the browser's notice, not a fault (Qt WebEngine and WebKitGTK on Linux send it)
  if (/ResizeObserver loop/.test(e.message || "")) return;
  var d = document.createElement("pre");
  d.style.cssText = "position:fixed;left:8px;right:8px;bottom:8px;max-height:40vh;z-index:99999;background:#300;color:#fcc;padding:12px;overflow:auto;font:12px monospace;white-space:pre-wrap;cursor:pointer";
  d.textContent = "UI error (click to close; the plugin keeps running): " + e.message + "\\n" + (e.filename || "") + ":" + (e.lineno || "") +
    (e.error && e.error.stack ? "\\n" + e.error.stack.slice(0, 600) : "");
  d.addEventListener("click", function () { d.remove(); });
  document.body ? document.body.appendChild(d) : addEventListener("DOMContentLoaded", function(){ document.body.appendChild(d); });
  __flueLog(e.message);
});
window.addEventListener("unhandledrejection", function (e) { __flueLog(String(e.reason)); });
<\/script>`;
html = html.replace("<head>", () => "<head>" + prelude);

const out = join(here, "index.html");
writeFileSync(out, html);
console.log(`wrote plugins/flue-dpf/WebUI/index.html (${(html.length / 1024).toFixed(0)} KB)`);
