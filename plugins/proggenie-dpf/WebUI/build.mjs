#!/usr/bin/env node
// Build the ProgGenie page (apps/progression-studio) into one self-contained
// WebUI/index.html, for the DPF plugin's bundles and apple/CMakeLists.txt. Consort's
// WebUI/build.mjs (itself progression-studio-plugin's, the JUCE build's); the rules are the suite's
// (enkerli-juce TESTING.md):
//  * WKWebView under JUCE's custom scheme doesn't run inline ES modules
//    → the bundle must be a classic script.
//  * Rollup's IIFE output reorders statements into temporal-dead-zone
//    crashes → convert Vite's ES chunk with esbuild instead.
//  * Classic scripts aren't deferred → inline at the END of <body>.
//  * Never ship untested: a smoke render gates the build (WKWebView on
//    macOS; headless Chromium elsewhere, when Playwright is installed).
//
// Usage: node WebUI/build.mjs [path/to/apps/progression-studio]   (from anywhere)
import { execSync } from "node:child_process";
import { readFileSync, readdirSync, writeFileSync, mkdtempSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";

const here = import.meta.dirname;          // plugins/proggenie-dpf/WebUI
const pluginDir = resolve(here, "..");

// The app: an explicit argument, $MTILT_SUITE or $MUSIC_SUITE, this plugin
// nested in the monorepo (today), or a sibling checkout (once it has a repo of
// its own) named mtilt-suite or music-suite.
const appDir = (() => {
  const candidates = [
    process.argv[2],
    process.env.MTILT_SUITE && join(process.env.MTILT_SUITE, "apps/progression-studio"),
    process.env.MUSIC_SUITE && join(process.env.MUSIC_SUITE, "apps/progression-studio"),
    resolve(pluginDir, "../../apps/progression-studio"),             // nested: mtilt-suite/plugins/proggenie-dpf
    resolve(pluginDir, "../mtilt-suite/apps/progression-studio"),    // sibling: a plugin repo beside mtilt-suite
    resolve(pluginDir, "../music-suite/apps/progression-studio"),    // … or beside a checkout still named music-suite
  ].filter(Boolean).map((p) => resolve(p));
  const found = candidates.find((p) => existsSync(join(p, "package.json")));
  if (!found) {
    console.error("build.mjs: cannot find the ProgGenie app (apps/progression-studio). Tried:\n  " + candidates.join("\n  ")
      + "\nPass the path explicitly, or set MTILT_SUITE.");
    process.exit(1);
  }
  return found;
})();
const monorepoModules = resolve(appDir, "../../node_modules");

// The app imports the workspace packages' built dist/, not their sources: build
// them first (tsc -b, incremental, so a no-op when current), or a stale dist
// ends up in the page. CI builds them before checking the page, so a page
// built here against an old dist differs from CI's and misses recent fixes.
const monorepo = resolve(appDir, "../..");
const rootPkg = join(monorepo, "package.json");
if (existsSync(rootPkg) && JSON.parse(readFileSync(rootPkg, "utf8")).scripts?.["build-packages"]) {
  console.log("building the packages (npm run build-packages)");
  execSync("npm run -s build-packages", { cwd: monorepo, stdio: "inherit" });
}

console.log("building", appDir);
execSync(`npx vite build${process.env.PSP_DEBUG ? " --minify false" : ""}`, { cwd: appDir, stdio: "inherit" });

const dist = join(appDir, "dist");
let html = readFileSync(join(dist, "index.html"), "utf8");
const assets = join(dist, "assets");

const { build } = await import(join(monorepoModules, "esbuild/lib/main.js"));

for (const name of readdirSync(assets)) {
  if (name.endsWith(".js")) {
    const out = join(mkdtempSync(join(tmpdir(), "psp-")), "bundle.js");
    await build({
      entryPoints: [join(assets, name)],
      bundle: true,
      format: "iife",
      target: "safari16",
      minify: process.env.PSP_DEBUG ? false : true,
      outfile: out,
    });
    const safe = readFileSync(out, "utf8").replaceAll("</script", "<\\/script");
    html = html.replace(new RegExp(`<script[^>]*src="\\./assets/${name}"[^>]*></script>`), "");
    html = html.replace("</body>", () => `<script>${safe}</script></body>`);
  } else if (name.endsWith(".css")) {
    // Fonts ride along as data: URIs. A single embedded file has nowhere
    // else for them to come from.
    // The app's CSS declares one file per family under several weights; one
    // @font-face per file with a weight range renders the same (no faux bold)
    // and embeds each file once.
    const faces = new Map();
    const css = readFileSync(join(assets, name), "utf8").replace(/@font-face\{[^}]*\}/g, (face) => {
      const url = /url\(([^)]+)\)/.exec(face)?.[1];
      const w = Number(/font-weight:(\d+)/.exec(face)?.[1]);
      if (!url || !w) return face;
      const seen = faces.get(url);
      if (seen) { seen.min = Math.min(seen.min, w); seen.max = Math.max(seen.max, w); return ""; }
      faces.set(url, { min: w, max: w });
      return `/*face:${url}*/${face}`;
    }).replace(/\/\*face:([^*]+)\*\/(@font-face\{[^}]*\})/g, (_, url, face) => {
      const { min, max } = faces.get(url);
      return face.replace(/font-weight:\d+/, `font-weight:${min === max ? min : `${min} ${max}`}`);
    });
    const content = css.replace(/url\(\.\/([^)]+\.woff2)\)/g,
      (_, font) => `url(data:font/woff2;base64,${readFileSync(join(assets, font)).toString("base64")})`);
    html = html.replace(new RegExp(`<link[^>]*href="\\./assets/${name}"[^>]*>`),
      () => `<style>${content}</style>`);
  }
}
if (html.includes("./assets/")) throw new Error("un-inlined asset reference remains");
if (/<script[^>]*type="module"/.test(html)) throw new Error("module script remains — WKWebView/custom-scheme hazard");

// Error overlay + console forwarding (a blank WebView must never be silent).
const prelude = `<script>
function __pspLog(msg) {
  try {
    if (window.__ENKERLI__ && window.__ENKERLI__.post) window.__ENKERLI__.post("enkerli " + JSON.stringify({ id: "log", payload: { level: "error", msg: msg } }));
    else if (window.__JUCE__) window.__JUCE__.backend.emitEvent("log", { level: "error", msg: msg });
  } catch (_) {}
}
window.addEventListener("error", function (e) {
  // a ResizeObserver that couldn't deliver every change in one frame: the browser's notice, not a fault (Qt WebEngine and WebKitGTK on Linux send it)
  if (/ResizeObserver loop/.test(e.message || "")) return;
  var d = document.createElement("pre");
  d.title = "Click to close"; d.onclick = function () { d.remove(); };
  d.style.cssText = "position:fixed;inset:8px;z-index:99999;background:#300;color:#fcc;padding:12px;overflow:auto;font:12px monospace;white-space:pre-wrap";
  d.textContent = "UI error: " + e.message + "\\n" + (e.filename || "") + ":" + (e.lineno || "") +
    (e.error && e.error.stack ? "\\n" + e.error.stack.slice(0, 600) : "");
  document.body ? document.body.appendChild(d) : addEventListener("DOMContentLoaded", function(){ document.body.appendChild(d); });
  __pspLog(e.message);
});
window.addEventListener("unhandledrejection", function (e) { __pspLog(String(e.reason)); });
<\/script>`;
html = html.replace("<head>", "<head>" + prelude);


// Build tag + badge, so this bundle says when it was produced. The binary
// publishes its own stamp before the page loads (BridgedWebView's user script),
// and the two together are what make a mismatch visible: a bundle newer than the
// binary means it was rebuilt but never embedded and relinked, which is how a
// two-day-old Serpe UI shipped on 2026-07-29 with nothing on screen to say so.
const stamp = new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC";
html = html.replace("</head>", () => `<script>
window.__BUILD_TAG__ = ${JSON.stringify(stamp)};
(() => { const show = () => {
  if (!document.body || document.getElementById('es-build-tag')) return;
  const ui = window.__BUILD_TAG__, bin = window.__CPP_BUILD_TAG__;
  const stale = bin && bin !== 'unknown' && ui.slice(0,16) > bin.slice(0,16);
  const el = document.createElement('div'); el.id = 'es-build-tag';
  el.textContent = bin ? ('UI ' + ui + '  \u00b7  bin ' + bin + (stale ? '  \u26a0' : ''))
                       : ('UI ' + ui + '  \u00b7  bin \u2014');
  el.title = bin ? ('WebUI bundle built ' + ui + '\\nBinary produced ' + bin
      + (stale ? '\\n\\nWARNING: the bundle is newer than the binary running it — rebuild and reinstall.' : ''))
    : ('WebUI bundle built ' + ui + ' \u2014 no native stamp (webapp, or an older plugin build)');
  el.style.cssText = 'position:fixed;right:6px;bottom:4px;z-index:2147483000;'
    + 'font:10px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace;'
    + 'color:var(--es-fg-muted,#8a8a8a);opacity:.55;pointer-events:none;'
    + 'user-select:none;font-variant-numeric:tabular-nums;';
  document.body.appendChild(el); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show);
  else show(); })();
<\/script>`);

const outFile = join(here, "index.html");
writeFileSync(outFile, html);
console.log("wrote", outFile, (html.length / 1024).toFixed(0) + " KB");

// ── Smoke gate: render the exact file before any host sees it. ──
// macOS: a real WKWebView (enkerli-juce/tools/webview-smoke.swift), the
// engine the plugin uses there. Elsewhere: headless Chromium through
// Playwright if it's installed (the engine differs, but a crash on load or an
// empty root is caught); else say so and carry on.
if (process.platform === "darwin") {
  const ej = [process.env.ENKERLI_JUCE_PATH, join(pluginDir, "enkerli-juce"), resolve(pluginDir, "../../../enkerli-juce")]
    .filter(Boolean).find((p) => existsSync(join(p, "tools/webview-smoke.swift")));
  if (!ej) throw new Error("smoke gate: enkerli-juce/tools/webview-smoke.swift not found (set ENKERLI_JUCE_PATH)");
  execSync(`swift ${JSON.stringify(join(ej, "tools/webview-smoke.swift"))} ${JSON.stringify(outFile)}`, { stdio: "inherit" });
} else {
  let playwright = null;
  try { playwright = createRequire(join(appDir, "package.json"))("playwright"); } catch {
    try { playwright = createRequire(import.meta.url)("playwright"); } catch { /* not installed */ }
  }
  if (!playwright) {
    console.log("skipping the smoke render: no WKWebView here and Playwright isn't installed");
  } else {
    let browser = null;
    try { browser = await playwright.chromium.launch(); } catch (e) {
      console.log("skipping the smoke render: Playwright is installed but its Chromium is not (" + String(e.message).split("\n")[0] + ")");
    }
    if (browser) {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await page.goto("file://" + outFile);
    await page.waitForTimeout(800);
    const filled = await page.evaluate(() => (document.getElementById("root")?.children.length ?? 0) > 0);
    await browser.close();
    if (!filled || errors.length) throw new Error("smoke render failed: " + (filled ? errors.join("; ") : "the root stayed empty"));
    console.log("smoke render (Chromium): ok");
    }
  }
}
