#!/usr/bin/env node
// Build Trace's page for the plugin and the app into one self-contained WebUI/index.html, which the plugin's
// bundles carry (and apple/CMakeLists.txt builds into the binary). The page is the browser's own
// (apps/trace/index.html and page.mjs), with page/main.mjs as its shell. The Take Player's build rules:
//  * classic scripts only, no ES modules (WKWebView under a custom scheme), so esbuild bundles it all into one;
//  * the script at the END of <body>;
//  * an error overlay, so a blank page is never silent.
//
// Usage: node plugins/trace-dpf/WebUI/build.mjs   (from anywhere; nothing to build first)
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const here = import.meta.dirname;
const monorepo = [process.env.MTILT_SUITE, resolve(here, "../../..")].filter(Boolean).map((p) => resolve(p))
  .find((p) => existsSync(join(p, "apps/trace/page.mjs")));
if (!monorepo) { console.error("build.mjs: cannot find the MTILT Suite checkout (apps/trace/page.mjs). Set MTILT_SUITE."); process.exit(1); }

const { build } = await import(pathToFileURL(join(monorepo, "node_modules/esbuild/lib/main.js")).href);
const out = await build({
  entryPoints: [join(here, "../page/main.mjs")],
  bundle: true, format: "iife", platform: "browser", target: "safari16",
  minify: !process.env.TRACE_DEBUG, write: false, logLevel: "warning",
  loader: { ".json": "json" },
});
const app = out.outputFiles[0].text.replaceAll("</script", "<\\/script");
const { inlineStyles } = await import(pathToFileURL(join(monorepo, "packages/ui/tools/inline-styles.mjs")).href);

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

let html = readFileSync(join(monorepo, "apps/trace/index.html"), "utf8");
const cut = (re, what) => { if (!re.test(html)) throw new Error(`apps/trace/index.html has no ${what}`); html = html.replace(re, ""); };
cut(/<script type="module" src="app.js"><\/script>\s*/, "app.js script");
cut(/<link rel="icon"[^>]*>\s*/, "icon link");
html = inlineStyles(html);   // the suite's fonts and tokens, and without what only a checkout loads
html = html.replace("<head>", () => "<head>" + prelude);
html = html.replace("</body>", () => `<script>${app}</script>\n</body>`);
if (/<script[^>]*type="module"/.test(html)) throw new Error("module script in the page");

const outFile = join(here, "index.html");
writeFileSync(outFile, html);
console.log("wrote", outFile, (html.length / 1024).toFixed(0) + " KB");
