#!/usr/bin/env node
/**
 * Inline token-sync check (design audit 2026-07-19, D4/F5 — generalized).
 *
 * Vane inlines its --vn-* literals on purpose (the file ships at three
 * relative depths, so a <link> to tokens.css breaks silently — see the
 * comment block in apps/vane/index.html). The convergence pass synced those
 * literals byte-for-byte to the es tokens and left a comment contract
 * ("if tokens.css changes, re-sync"). This script turns that comment into a
 * machine check: it fails when any mapped literal drifts from tokens.css.
 *
 * PitchFold and DrawnQurve used to be checked here too, for the PAPER objects
 * in their design/tokens.jsx; both read the tokens themselves now.
 *
 * Run:  node packages/ui/tools/inline-token-sync.mjs
 * (alongside the contrast audit — both are wired as `npm run audit-ui`).
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const tokensCss = readFileSync(join(here, "..", "tokens", "tokens.css"), "utf8");
const vaneHtml = readFileSync(join(here, "..", "..", "..", "apps", "vane", "index.html"), "utf8");

// The documented mapping (apps/vane/index.html comment block):
// vn-panel2 and vn-field both fold into es-bg-sunken; muted-2 is fg-faint.
const MAP = {
  "--vn-bg": "--es-bg",
  "--vn-panel": "--es-bg-raised",
  "--vn-panel2": "--es-bg-sunken",
  "--vn-field": "--es-bg-sunken",
  "--vn-line": "--es-border",
  "--vn-line-soft": "--es-border-soft",
  "--vn-text": "--es-fg",
  "--vn-text-2": "--es-fg-2",
  "--vn-muted": "--es-fg-muted",
  "--vn-muted-2": "--es-fg-faint",
  "--vn-breath": "--es-dim-breath",
  "--vn-breath-tint": "--es-dim-breath-tint",
  "--vn-expr": "--es-dim-expr",
  "--vn-expr-tint": "--es-dim-expr-tint",
  "--vn-pressure": "--es-dim-pressure",
  "--vn-pressure-tint": "--es-dim-pressure-tint",
  "--vn-slide": "--es-dim-slide",
  "--vn-slide-tint": "--es-dim-slide-tint",
  "--vn-bend": "--es-dim-bend",
  "--vn-bend-tint": "--es-dim-bend-tint",
  "--vn-vel": "--es-dim-vel",
};

/** All `--name: value` pairs in a CSS string → Map (later wins). */
const pairs = (css) =>
  new Map([...css.matchAll(/(--[\w-]+)\s*:\s*([^;}]+)[;}]/g)]
    .map((m) => [m[1], m[2].trim()]));

/** Split CSS into flat { selector, body, media } rules (comments stripped;
 *  @media bodies recursed with the media condition attached to ONLY the
 *  rules inside it — an earlier version stamped it on every accumulated
 *  rule, silently emptying the light map and making the check vacuous). */
function rules(css) {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const out = [];
  const walk = (chunk, media) => {
    const re = /([^{}]+)\{/g;
    let m;
    while ((m = re.exec(chunk))) {
      const sel = m[1].trim();
      let depth = 1, i = re.lastIndex;
      for (; i < chunk.length && depth; i++) {
        if (chunk[i] === "{") depth++;
        else if (chunk[i] === "}") depth--;
      }
      const body = chunk.slice(re.lastIndex, i - 1);
      if (sel.startsWith("@media")) walk(body, sel);
      else out.push({ selector: sel, body, media });
      re.lastIndex = i;
    }
  };
  walk(clean, null);
  return out;
}

/** Merge declarations from every rule matching a theme scope. */
function themePairs(css, theme) {
  const merged = new Map();
  for (const r of rules(css)) {
    const dark = /data-theme="dark"/.test(r.selector) ||
                 (r.media != null && /prefers-color-scheme:\s*dark/.test(r.media));
    const light = !dark && (/:root/.test(r.selector) || /data-theme="light"/.test(r.selector));
    if (r.media != null && !dark) continue; // touch-target / reduced-motion blocks
    if ((theme === "dark" && dark) || (theme === "light" && light))
      for (const [k, v] of pairs(r.body)) merged.set(k, v);
  }
  return merged;
}

// Guard against the vacuous-pass failure mode: if a side of the comparison
// parsed to nothing, that is a FAILURE of this script, not a pass.
function assertNonEmpty(name, map) {
  if (map.size === 0) { console.error(`?? ${name} parsed to 0 declarations — parser bug or file moved`); process.exit(2); }
}

const esLight = themePairs(tokensCss, "light");
const esDark = themePairs(tokensCss, "dark");
assertNonEmpty("tokens.css light", esLight);
assertNonEmpty("tokens.css dark", esDark);
// Vane: only its <style> blocks (skip scripts/markup); dark restates a subset.
const vaneCss = [...vaneHtml.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n");
const vnLight = themePairs(vaneCss, "light");
const vnDark = themePairs(vaneCss, "dark");
assertNonEmpty("Vane light", vnLight);
assertNonEmpty("Vane dark", vnDark);

let fail = 0;
const check = (theme, vn, es) => {
  for (const [vnName, esName] of Object.entries(MAP)) {
    const v = vn.get(vnName);
    if (v === undefined) continue; // dark restates only a subset — fine
    const e = es.get(esName) ?? esLight.get(esName); // dark falls back to light for invariants
    if (e === undefined) { console.log(`?? ${theme} ${esName} missing from tokens.css`); fail++; continue; }
    const same = v.toLowerCase() === e.toLowerCase();
    console.log(`${same ? "ok " : "DRIFT"} ${theme.padEnd(5)} ${vnName} = ${v} ${same ? "==" : "!="} ${esName} = ${e}`);
    if (!same) fail++;
  }
};
check("light", vnLight, esLight);
check("dark", vnDark, esDark);

if (fail) {
  console.error(`\n${fail} drifted value(s). Re-sync Vane's inlined literals (apps/vane/index.html) to packages/ui/tokens/tokens.css (see its comment block for the mapping).`);
  process.exit(1);
}
console.log("\nVane's inlined token copies are in sync with tokens.css.");
