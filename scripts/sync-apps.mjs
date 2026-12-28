#!/usr/bin/env node
/**
 * sync-apps — rebuild every suite app's web UI into docs/apps/<slug>/ so the
 * GitHub Pages showcase stays in step with the apps, wherever they're developed.
 *
 * Every app's source lives in this monorepo under apps/ (the four plugin
 * WebUIs — PitchFold, DrawnQurve, Vane, Serpe — were consolidated here; their
 * JUCE repos read them at CMake time). CI runs this with --monorepo on every
 * deploy, so pushing source is enough; run it locally to commit matching builds.
 * An entry marked `external: true` (none today) is source kept outside the repo,
 * skipped when not found.
 *
 *   node scripts/sync-apps.mjs              # all apps
 *   node scripts/sync-apps.mjs pitchfold serpe   # a subset by slug
 *   node scripts/sync-apps.mjs --monorepo  # only the in-repo workspace apps
 *   node scripts/sync-apps.mjs --external   # only the separate-repo plugin UIs
 *
 * Per-machine overrides: scripts/apps.local.json (gitignored) maps slug →
 * source path, e.g. { "pitchfold": "/Users/you/code/PitchFold/Source/WebUI" },
 * to build a slug from somewhere else.
 */
import { forPublishing } from "../packages/ui/tools/inline-styles.mjs";
import { execFileSync } from "node:child_process";
import { existsSync, rmSync, mkdirSync, cpSync, copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const APPS_DIR = join(ROOT, "docs", "apps");
const home = (p) => (typeof p === "string" ? p.replace(/^~(?=\/|$)/, homedir()) : p);

/** The showcase manifest. `kind` decides how each app is built/copied. */
const MANIFEST = [
  // ── In this monorepo (npm workspaces) ──
  { slug: "proggenie",        title: "Progression Studio",   kind: "workspace", workspace: "progression-studio" },
  { slug: "midicurator",      title: "MIDIcurator",          kind: "workspace", workspace: "midi-curator" },
  { slug: "pickpcs",          title: "PickPCS",              kind: "workspace", workspace: "concentric-pcs-picker" },
  { slug: "chord-dictionary", title: "Chord Dictionary",     kind: "workspace", workspace: "chord-dictionary" },
  { slug: "arranger",         title: "Consort",              kind: "workspace", workspace: "arranger" },
  { slug: "exquisite",        title: "Exquisite Fingerings", kind: "workspace", workspace: "exquisite-fingerings" },
  { slug: "style-gallery",    title: "Style Gallery",        kind: "vite",      dir: join(ROOT, "apps", "style-gallery") },
  // Consolidated plugin WebUIs: source lives here; each JUCE plugin (separate
  // repo) reads the same source via a configurable CMake path. esbuild emits
  // stable bundle.js/index.html the plugin embeds by name.
  { slug: "serpe",            title: "Serpe",                kind: "esbuild",   dir: join(ROOT, "apps", "serpe"), dist: "dist" },
  { slug: "pitchfold",        title: "PitchFold",            kind: "esbuild",   dir: join(ROOT, "apps", "pitchfold"), dist: "dist" },
  // DrawnQurve: consolidated the plugin's maintained Source/WebUI (esbuild). The
  // older top-level webapp/ (a vite port) was parked upstream, so the site now
  // tracks the real app instead.
  { slug: "drawnqurve",       title: "DrawnQurve",           kind: "esbuild",   dir: join(ROOT, "apps", "drawnqurve"), dist: "dist" },
  // Vane: UI in-repo (apps/vane). esbuild bundles the standalone Web Audio synth
  // (synth.js host + worklet.js + committed vane-dsp.wasm) alongside index.html;
  // the plugin (separate repo) reads index.html via a configurable CMake path and
  // ignores synth.js (it makes sound in C++).
  { slug: "vane",             title: "Vane",                 kind: "esbuild",   dir: join(ROOT, "apps", "vane"), dist: "dist" },
  // Suite Workspace: the single-page, movable-module projection of the control
  // & interop plane (docs/CONTROL_PLANE.md). In-repo only (no plugin twin).
  { slug: "workspace",        title: "Suite Workspace",      kind: "esbuild",   dir: join(ROOT, "apps", "workspace"), dist: "dist" },
  // Twirl: a gesture toy, one self-contained HTML file (no build step, no
  // dependencies). In-repo only for now; a plugin/standalone twin is on its
  // roadmap (apps/twirl/ROADMAP.md).
  { slug: "twirl",            title: "Twirl",                kind: "static-file", file: join(ROOT, "apps", "twirl", "index.html") },
  // First sounds: the suite's first run for the doodler (docs/personas.md), the
  // site's "New here?" door. A static page with its own module (core.js) and
  // media (silent, captioned clips of the tools it leads to); no build step.
  // Its tests and the clip-making tool stay in the repo.
  { slug: "first-sounds",     title: "First sounds",         kind: "static-dir",  dir: join(ROOT, "apps", "first-sounds"), skip: ["test", "tools", "package.json"] },
  // Breath Router: between a breath controller and a synth (examples/breath-router; Flue's panel is this page).
  // build.mjs writes one self-contained index.html; it is rebuilt here so the site never serves a stale copy.
  { slug: "breath-router",    title: "Breath Router",        kind: "built-file",  script: join(ROOT, "examples", "breath-router", "build.mjs"),
    file: join(ROOT, "examples", "breath-router", "index.html") },
  // Practice: the practice partner (docs/PRACTICE.md), the same page its plugin embeds (plugins/practice-dpf).
  // build.mjs writes one self-contained dist/index.html (the panel, the player's styles and MIDI reader, Web MIDI).
  { slug: "practice",         title: "Practice",             kind: "built-file",  script: join(ROOT, "apps", "practice", "build.mjs"),
    file: join(ROOT, "apps", "practice", "dist", "index.html") },
  // Swoop: ribbons that follow a chord chart (docs/SWOOP.md), the same page its plugin embeds (plugins/swoop-dpf).
  // build.mjs writes one self-contained dist/index.html (Menagerie's worklet inside it, Web MIDI out).
  { slug: "swoop",            title: "Swoop",                kind: "built-file",  script: join(ROOT, "apps", "swoop", "build.mjs"),
    file: join(ROOT, "apps", "swoop", "dist", "index.html") },
  // Fieldwork, Menagerie, Trace and the Lab: plain ES-module pages that import the packages by relative path (the plugins
  // bundle the same page). "bundle" runs esbuild on each entry (the page, its AudioWorklet, its Worker) into the
  // app's folder, keeping file names so `new URL("./worklet.js", import.meta.url)` still finds them, and copies
  // index.html with its import map removed (the bundle carries what it pointed at). `copy` lists files the page
  // fetches by a path from the repo root; they land at the same path under docs/, so the page finds them there.
  { slug: "fieldwork",        title: "Fieldwork",            kind: "bundle", dir: join(ROOT, "apps", "fieldwork"),
    entries: ["app.js", "worklet.js"], copy: ["packages/fieldwork/examples/vsco-solo-violin.study.json"] },
  { slug: "menagerie",        title: "Menagerie",            kind: "bundle", dir: join(ROOT, "apps", "menagerie"),
    entries: ["page.js", "worklet.js", "work.js"] },
  { slug: "trace",            title: "Trace",                kind: "bundle", dir: join(ROOT, "apps", "trace"),
    entries: ["app.js"] },
  // The Lab: makes sounds on Menagerie's engines (docs/LAB.md). Its worklet is Menagerie's (bundled in), its worker
  // matches and builds bridges; the plugin bundles the same page (plugins/lab-dpf).
  { slug: "lab",              title: "Lab",                  kind: "bundle", dir: join(ROOT, "apps", "lab"),
    entries: ["app.js", "worklet.js", "work.js"] },
  // Write a role: a lesson page (docs/ROLES.md). Consort's engine and one role as text; it hands the role to Consort
  // in the address (../arranger/#role=…). Page only, no plugin twin.
  { slug: "write-a-role",     title: "Write a role",         kind: "bundle", dir: join(ROOT, "apps", "write-a-role"),
    entries: ["app.js"] },
];

/** An old address's page: sends on to `to` (relative), keeping ?query and #hash; a link if scripts are off. */
function redirectPage(to, title = "Moved") {
  const href = JSON.stringify(to);
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${title}</title>
<script>location.replace(${href} + location.search + location.hash);</script>
<meta http-equiv="refresh" content="0; url=${to}">
<link rel="canonical" href="${to}">
</head><body><p>This page has moved: <a href="${to}">${to}</a>.</p></body></html>
`;
}

// Per-machine source overrides for the external apps.
let overrides = {};
const localCfg = join(ROOT, "scripts", "apps.local.json");
if (existsSync(localCfg)) {
  try { overrides = JSON.parse(readFileSync(localCfg, "utf8")); }
  catch (e) { console.warn(`! could not parse ${localCfg}: ${e.message}`); }
}
const sourcePath = (app) => home(overrides[app.slug] ?? app.file ?? app.dir);

function run(cmd, args, cwd) {
  execFileSync(cmd, args, { cwd, stdio: "inherit" });
}

function build(app) {
  const dest = join(APPS_DIR, app.slug);
  const src = sourcePath(app);

  if (app.external && !existsSync(src)) {
    console.warn(`⤬ ${app.slug}: source not found at ${src} — skipping (set scripts/apps.local.json)`);
    return false;
  }

  switch (app.kind) {
    case "workspace":
      run("npm", ["run", "build", "-w", app.workspace, "--", "--base=./", "--outDir", dest, "--emptyOutDir"], ROOT);
      break;
    case "vite":
      run("npx", ["vite", "build", "--base=./", "--outDir", dest, "--emptyOutDir"], src);
      break;
    case "esbuild": // build in place, then copy the dist dir
      run("npm", ["run", "build"], src);
      rmSync(dest, { recursive: true, force: true });
      mkdirSync(dest, { recursive: true });
      cpSync(join(src, app.dist), dest, { recursive: true });
      break;
    case "static-dir": { // copy the folder as it is, leaving out what only the repo needs
      rmSync(dest, { recursive: true, force: true });
      mkdirSync(dest, { recursive: true });
      const skip = (app.skip ?? []).map((s) => join(src, s));
      cpSync(src, dest, { recursive: true, filter: (p) => !skip.some((s) => p === s || p.startsWith(s + "/")) });
      break;
    }
    case "built-file": // run its build script, then copy the one file it writes
      run("node", [app.script], ROOT);
    // falls through
    case "static-file":
      rmSync(dest, { recursive: true, force: true });
      mkdirSync(dest, { recursive: true });
      copyFileSync(src, join(dest, "index.html"));
      break;
    case "bundle": {
      rmSync(dest, { recursive: true, force: true });
      mkdirSync(dest, { recursive: true });
      run("npx", ["esbuild", ...app.entries.map((e) => join(src, e)), "--bundle", "--format=esm", "--minify",
        "--entry-names=[name]", `--outdir=${dest}`], ROOT);
      // The page's own links into the repo (the tokens stylesheet, its tab icon) are copied beside it.
      const html = forPublishing(readFileSync(join(src, "index.html"), "utf8"))
        .replace(/<script type="importmap">[\s\S]*?<\/script>\s*/, "")
        .replace('href="../../packages/ui/fonts.css"', 'href="../../fonts/fonts.css"') // the site's own copy, one for every page
        .replace(/href="\.\.\/\.\.\/(?!fonts\/)([^"]+)"/g, (_, rel) => {
          const name = rel.split("/").pop();
          copyFileSync(join(ROOT, rel), join(dest, name));
          return `href="${name}"`;
        });
      writeFileSync(join(dest, "index.html"), html);
      for (const rel of app.copy ?? []) {
        const to = join(ROOT, "docs", rel);
        mkdirSync(dirname(to), { recursive: true });
        copyFileSync(join(ROOT, rel), to);
      }
      break;
    }
    case "redirect": { // an old address: a tiny page that sends on, keeping the query and the hash
      rmSync(dest, { recursive: true, force: true });
      mkdirSync(dest, { recursive: true });
      writeFileSync(join(dest, "index.html"), redirectPage(app.to, app.title));
      break;
    }
    default:
      throw new Error(`unknown kind: ${app.kind}`);
  }
  console.log(`✓ ${app.slug} → docs/apps/${app.slug}/`);
  return true;
}

// ── CLI ──
const args = process.argv.slice(2);
let apps = MANIFEST;
if (args.includes("--monorepo")) apps = apps.filter((a) => !a.external);
else if (args.includes("--external")) apps = apps.filter((a) => a.external);
const slugs = args.filter((a) => !a.startsWith("--"));
if (slugs.length) apps = apps.filter((a) => slugs.includes(a.slug));

if (!apps.length) { console.error("No apps matched."); process.exit(1); }
console.log(`Syncing ${apps.length} app(s) into docs/apps/ …\n`);
let ok = 0, skipped = 0;
for (const app of apps) {
  try { build(app) ? ok++ : skipped++; }
  catch (e) { console.error(`✗ ${app.slug} failed: ${e.message}`); process.exitCode = 1; }
}
console.log(`\nDone: ${ok} built, ${skipped} skipped. Commit docs/apps/ to publish.`);
console.log("Screenshots (docs/assets/screenshots/<slug>.png) are refreshed manually.");
