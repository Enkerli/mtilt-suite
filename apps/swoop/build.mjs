#!/usr/bin/env node
// SPDX-License-Identifier: CC0-1.0
// Builds Swoop's page into one self-contained HTML file: apps/swoop/index.html with the suite's tokens and the icon
// put inside it, and an entry module bundled by esbuild into a classic script at the end of <body>.
//
//   node apps/swoop/build.mjs          the browser page, apps/swoop/dist/index.html (app.js, with Menagerie's
//                                      worklet carried inside it), which scripts/sync-apps.mjs puts on the site
//   plugins/swoop-dpf/WebUI/build.mjs  the plugin's and the app's page (page/main.mjs), through buildSwoop
//
// The Take Player's build rules: classic scripts only, no ES modules (WKWebView under a custom scheme); the
// scripts at the END of <body>; an error overlay, so a blank page is never silent.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { inlineStyles } from "../../packages/ui/tools/inline-styles.mjs";

const here = import.meta.dirname;

export function findMonorepo() {
  const root = [process.env.MTILT_SUITE, resolve(here, "../..")].filter(Boolean).map((p) => resolve(p))
    .find((p) => existsSync(join(p, "apps/swoop/page.mjs")) && existsSync(join(p, "packages/swoop/src/index.js")));
  if (!root) throw new Error("cannot find the MTILT Suite checkout (apps/swoop/page.mjs). Set MTILT_SUITE.");
  return root;
}

const PRELUDE = `<script>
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

/** Writes `outFile` from apps/swoop/index.html with `entry` bundled in (and Menagerie's worklet, when `worklet`). */
export async function buildSwoop({ entry, outFile, worklet = false, monorepo = findMonorepo(), minify = !process.env.SWOOP_DEBUG }) {
  const { build } = await import(pathToFileURL(join(monorepo, "node_modules/esbuild/lib/main.js")).href);
  const bundle = async (file, format = "iife") => (await build({
    entryPoints: [file], bundle: true, format, platform: "browser", target: "safari16",
    minify, write: false, logLevel: "warning", loader: { ".json": "json" },
    alias: { "@enkerli/clair": join(monorepo, "packages/clair/suite.mjs") },
    logOverride: { "empty-import-meta": "silent" },
  })).outputFiles[0].text;
  const noScriptEnd = (t) => t.replaceAll("</script", "<\\/script");
  let app = await bundle(entry);
  if (worklet) app = `window.__SWOOP_WORKLET__ = ${JSON.stringify(await bundle(join(monorepo, "apps/menagerie/worklet.js"), "esm"))};\n` + app;
  app = noScriptEnd(app);
  const icon = "data:image/svg+xml;base64," + Buffer.from(readFileSync(join(monorepo, "packages/ui/icons/swoop.svg"))).toString("base64");

  let html = readFileSync(join(monorepo, "apps/swoop/index.html"), "utf8");
  const swap = (from, to, what) => {
    if (!html.includes(from)) throw new Error(`apps/swoop/index.html has no ${what}`);
    html = html.replaceAll(from, () => to);
  };
  html = html.replace(/<!-- from a checkout only[\s\S]*?<!-- \/from a checkout only -->\n/, "");
  html = inlineStyles(html);
  swap('href="../../packages/ui/icons/swoop.svg"', `href="${icon}"`, "icon link");
  swap('<script type="module" src="app.js"></script>', `<script>${app}</script>`, "app.js script");
  html = html.replace("<head>", () => "<head>" + PRELUDE);
  if (/<script[^>]*type="module"/.test(html) || html.includes('="../../')) throw new Error("the page still points into the repository");
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, html);
  return html.length;
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const outFile = join(here, "dist/index.html");
  const n = await buildSwoop({ entry: join(here, "app.js"), outFile, worklet: true });
  console.log("wrote", outFile, (n / 1024).toFixed(0) + " KB");
}
