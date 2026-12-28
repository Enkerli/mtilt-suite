#!/usr/bin/env node
/**
 * Stamps a Content Security Policy into every page of the published site.
 *
 * Why this exists (security audit, finding 4): every GitHub Pages site under
 * Enkerli shares one web origin, https://enkerli.github.io. Browsers keep
 * localStorage, IndexedDB and folder permissions per origin, so one injected
 * script on any page could read the suite library that MIDIcurator and the lab
 * pages keep, or a Vane takes folder. A policy on each page narrows what such a
 * script could load and where it could send what it read.
 *
 * Why at publish time rather than in each page's source: the site is rebuilt
 * from source on every deploy (deploy-pages.yml: sync-apps, then
 * build-site.mjs), and a policy in a source page would also apply to `vite dev`,
 * whose hot reload injects an inline script that `script-src 'self'` refuses.
 * Stamping the finished docs/ tree as the last build step covers every page,
 * including ones added later, and leaves development alone. `--check` fails if
 * any page went out without one.
 *
 *   node tools/csp.mjs --write docs     # stamp every .html under docs/
 *   node tools/csp.mjs --check docs     # exit 1 if any page lacks a policy
 *   node tools/csp.mjs --print docs     # show the policy each page gets
 *
 * What the policy does and does not do, plainly:
 *   - Scripts may come only from the site itself. No CDN, no other host.
 *   - Pages may only talk to the site itself (connect-src), so a script that
 *     got in cannot post what it read to another server. The one exception is
 *     the Workspace, which talks to the msuite bridge on this computer.
 *   - Inline scripts are allowed by their hash, never wholesale. A page's own
 *     code lives in files where it can (the landing page, the excerpts index
 *     and lab), but some pages are single files on purpose: an excerpt player
 *     is one .html that can be mailed or downloaded and still play, Twirl is one
 *     file that works offline, and the Breath Router page is what Flue's panel
 *     embeds. Their inline scripts get a 'sha256-…' source each, computed here
 *     from the finished page, so exactly those scripts run and an injected one,
 *     whose text nobody hashed, does not.
 *   - Inline event handlers (onclick="…") and javascript: links cannot be
 *     allowed by hash without 'unsafe-hashes', and a handler written into the
 *     page at run time could not be hashed ahead of time at all. A page that
 *     still has them gets 'unsafe-inline', which is weaker: an injected inline
 *     script would run. It keeps the other limits, including connect-src.
 *     No published page has any now: Vane's ~190 moved to data-on-* keys
 *     looked up in a table (apps/vane/index.html, PAGE_HANDLERS), and
 *     csp.test.mjs fails if a page slips back.
 *   - A page that already sets its own policy (doc.html, SLM-report.html) is
 *     left as it is.
 *   - A <meta> policy cannot set frame-ancestors; GitHub Pages cannot send
 *     headers, so framing by other sites is not limited by this.
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

/** Extra sources for pages that need them, keyed by path prefix under the site root. */
export const EXTRAS = {
  // The Workspace plays Vane's voice through an AudioWorklet it builds from a
  // Blob, compiles WebAssembly, and talks to the msuite bridge on this computer.
  "apps/workspace/": {
    "script-src": ["blob:", "'wasm-unsafe-eval'"],
    "connect-src": ["http://localhost:8765", "http://127.0.0.1:8765"],
  },
  // MIDIcurator keeps its library in SQLite compiled to WebAssembly (sql.js),
  // and plays its previews through Clair, an AudioWorklet built from a Blob.
  "apps/midicurator/": { "script-src": ["blob:", "'wasm-unsafe-eval'"] },
  // Clair (packages/clair) builds its AudioWorklet from a Blob: Consort's
  // preview voice, and the Take Player's sketch on the excerpt pages.
  "apps/arranger/": { "script-src": ["blob:"] },
  "apps/twirl/": { "script-src": ["blob:"] },
  "excerpts/": { "script-src": ["blob:"] },
  // Fieldwork's "Hear Clair" button plays through Clair too.
  "apps/fieldwork/": { "script-src": ["blob:"] },
  // Swoop is one file that carries Menagerie's worklet inside it and loads it
  // from a Blob. Without this the page looks fine and makes no sound at all,
  // which is how it went out on 2026-12-27.
  "apps/swoop/": { "script-src": ["blob:"] },
};

const META_RE = /<meta\s+http-equiv=["']Content-Security-Policy["'][^>]*>/i;
const STAMP_MARK = 'data-stamped="tools/csp.mjs"';

// module, classic and importmap scripts all fall under script-src; a
// <script type="application/json"> (a take's data, say) or "text/vnd.abc"
// (Twirl's tunes) never runs, so it needs nothing.
const RUNS = /^(|module|importmap|text\/javascript|application\/javascript)$/i;

/** The text of every inline script on the page that the browser would run. */
export function inlineScripts(html) {
  return [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)]
    .filter(([, attrs, body]) => !/\bsrc\s*=/i.test(attrs) && body.length > 0 &&
      RUNS.test((attrs.match(/\btype\s*=\s*["']?([^"'\s>]*)/i) || [, ""])[1]))
    .map(([, , body]) => body);
}

/** True when the page has inline event handlers or javascript: links, which no hash can allow. */
export function hasInlineHandlers(html) {
  const handler = /<[a-z][^>]*\son[a-z]+\s*=\s*["']/i.test(html);
  const jsUrl = /\shref\s*=\s*["']\s*javascript:/i.test(html);
  return handler || jsUrl;
}

/** True when the page runs any script that a 'self'-only policy would refuse. */
export function needsInline(html) {
  return inlineScripts(html).some((b) => b.trim() !== "") || hasInlineHandlers(html);
}

/**
 * The CSP source that allows exactly this inline script. The browser hashes the
 * script's text as parsed, and HTML parsing turns CRLF and lone CR into LF, so
 * the same is done here before hashing.
 */
export function scriptHash(body) {
  const text = body.replace(/\r\n?/g, "\n");
  return `'sha256-${createHash("sha256").update(text, "utf8").digest("base64")}'`;
}

/** The policy for one page, as a directive → sources map (order kept for readability). */
export function policyFor(relPath, html) {
  const p = {
    "default-src": ["'self'"],
    "script-src": ["'self'"],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:"],
    "font-src": ["'self'", "data:"],
    "media-src": ["'self'", "data:", "blob:"],
    // data: and blob: let a page fetch() what it already holds (the excerpt
    // players decode their embedded take that way); neither reaches a server.
    "connect-src": ["'self'", "data:", "blob:"],
    "worker-src": ["'self'", "blob:"],
    "object-src": ["'none'"],
    "base-uri": ["'none'"],
    "form-action": ["'self'"],
  };
  if (hasInlineHandlers(html)) p["script-src"].push("'unsafe-inline'");
  else for (const h of new Set(inlineScripts(html).map(scriptHash))) p["script-src"].push(h);
  const rel = relPath.split(sep).join("/");
  for (const [prefix, extra] of Object.entries(EXTRAS)) {
    if (!rel.startsWith(prefix)) continue;
    for (const [dir, srcs] of Object.entries(extra)) {
      for (const s of srcs) if (!p[dir].includes(s)) p[dir].push(s);
    }
  }
  return p;
}

export function serialize(policy) {
  return Object.entries(policy).map(([d, s]) => `${d} ${s.join(" ")}`).join("; ");
}

/**
 * Returns the page with a policy as the first thing in <head>, so it applies
 * before any script or stylesheet is fetched. A policy this tool stamped
 * before is replaced; one written by hand is kept and the page returned as is.
 */
export function stamp(relPath, html) {
  const existing = html.match(META_RE);
  if (existing && !existing[0].includes(STAMP_MARK)) return html;
  const meta = `<meta http-equiv="Content-Security-Policy" ${STAMP_MARK} content="${serialize(policyFor(relPath, html))}">`;
  if (existing) return html.replace(META_RE, meta);
  if (/<head\b[^>]*>/i.test(html)) return html.replace(/<head\b[^>]*>/i, (h) => `${h}\n  ${meta}`);
  throw new Error(`${relPath}: no <head> to put a Content Security Policy in`);
}

export function hasPolicy(html) {
  return META_RE.test(html);
}

export function htmlFiles(root) {
  const out = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      if (name === "node_modules" || name.startsWith(".")) continue;
      const full = join(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (name.endsWith(".html")) out.push(full);
    }
  };
  walk(root);
  return out.sort();
}

function main(argv) {
  const [mode, root = "docs"] = argv;
  if (!["--write", "--check", "--print"].includes(mode)) {
    console.error("usage: node tools/csp.mjs --write|--check|--print [site folder]");
    return 2;
  }
  let missing = 0;
  for (const file of htmlFiles(root)) {
    const rel = relative(root, file);
    const html = readFileSync(file, "utf8");
    if (mode === "--write") {
      const next = stamp(rel, html);
      if (next !== html) writeFileSync(file, next);
    } else if (mode === "--check") {
      if (!hasPolicy(html)) { console.error(`no Content Security Policy: ${rel}`); missing++; }
    } else {
      console.log(`${rel}\n  ${hasPolicy(html) && !html.match(META_RE)[0].includes(STAMP_MARK) ? "(its own policy)" : serialize(policyFor(rel, html))}`);
    }
  }
  if (missing) { console.error(`${missing} page(s) without a policy`); return 1; }
  return 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exit(main(process.argv.slice(2)));
