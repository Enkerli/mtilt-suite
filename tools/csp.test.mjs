// Checks for tools/csp.mjs, the Content Security Policy stamped into every
// published page (security audit, finding 4).
//
// Two halves. The first checks the policy text. The second opens every page of
// docs/ in Chromium with its policy applied, the way GitHub Pages will serve it
// after deploy-pages.yml stamps it, and fails on any policy violation while the
// page loads. That second half is what keeps the policy from quietly breaking a
// page: a refused script shows no error on screen, the page just does less.
//
// What it does not cover: violations that happen only after a click (a menu
// that fetches something, Vane's synth starting on a key press). Load-time is
// where nearly every script and connection starts, but not all of them.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, extname, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { policyFor, serialize, stamp, needsInline, htmlFiles, hasPolicy } from "./csp.mjs";

const ROOT = fileURLToPath(new URL("../docs/", import.meta.url));

describe("policy text", () => {
  it("allows scripts only from the site, and refuses plugins and base rewrites", () => {
    const p = serialize(policyFor("apps/serpe/index.html", "<html><head></head></html>"));
    expect(p).toContain("script-src 'self';");
    expect(p).toContain("connect-src 'self' data: blob:;");
    expect(p).toContain("object-src 'none'");
    expect(p).toContain("base-uri 'none'");
    expect(p).not.toContain("https:");
  });

  it("adds 'unsafe-inline' only where a page runs inline script", () => {
    expect(needsInline('<script>go()</script>')).toBe(true);
    expect(needsInline('<script type="module">go()</script>')).toBe(true);
    expect(needsInline('<button onclick="go()">')).toBe(true);
    expect(needsInline('<script src="a.js"></script>')).toBe(false);
    expect(needsInline('<script type="application/json">{"a":1}</script>')).toBe(false);
    expect(needsInline('<p>no scripts, and the word onion="x" in text</p>')).toBe(false);
  });

  it("lets only the Workspace reach the msuite bridge", () => {
    const ws = serialize(policyFor("apps/workspace/index.html", ""));
    const other = serialize(policyFor("apps/serpe/index.html", ""));
    expect(ws).toContain("http://127.0.0.1:8765");
    expect(other).not.toContain("8765");
  });

  it("puts the policy first in <head>, keeps a hand-written one, and restamps its own", () => {
    const page = "<!doctype html><html><head><script src=a.js></script></head></html>";
    const once = stamp("x.html", page);
    expect(once.indexOf("Content-Security-Policy")).toBeLessThan(once.indexOf("<script"));
    expect(stamp("x.html", once)).toBe(once);
    const own = '<html><head><meta http-equiv="Content-Security-Policy" content="default-src \'none\'"></head></html>';
    expect(stamp("x.html", own)).toBe(own);
    expect(hasPolicy(once) && hasPolicy(own)).toBe(true);
  });
});

const TYPES = {
  ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2",
  ".wasm": "application/wasm", ".mid": "audio/midi", ".wav": "audio/wav", ".mp3": "audio/mpeg",
};

describe("every published page loads under its policy", () => {
  let server, base, browser;

  beforeAll(async () => {
    server = createServer((req, res) => {
      let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
      let file = join(ROOT, path);
      if (!file.startsWith(ROOT) || !existsSync(file)) { res.writeHead(404).end(); return; }
      if (statSync(file).isDirectory()) file = join(file, "index.html");
      if (!existsSync(file)) { res.writeHead(404).end(); return; }
      let body = readFileSync(file);
      if (file.endsWith(".html")) body = stamp(relative(ROOT, file), body.toString("utf8"));
      res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(body);
    });
    await new Promise((r) => server.listen(0, "127.0.0.1", r));
    base = `http://127.0.0.1:${server.address().port}`;
    const { chromium } = await import("playwright");
    browser = await chromium.launch();
  }, 60_000);

  afterAll(async () => {
    await browser?.close();
    await new Promise((r) => server?.close(r));
  });

  it("with no policy violations", async () => {
    const problems = [];
    const ctx = await browser.newContext();
    await ctx.addInitScript(() => {
      window.__cspViolations = [];
      document.addEventListener("securitypolicyviolation", (e) =>
        window.__cspViolations.push(`${e.effectiveDirective} refused ${e.blockedURI || "(inline)"} at ${e.sourceFile || "?"}:${e.lineNumber}`));
    });
    for (const file of htmlFiles(ROOT)) {
      const rel = relative(ROOT, file).split("\\").join("/");
      const page = await ctx.newPage();
      try {
        await page.goto(`${base}/${rel}`, { waitUntil: "load", timeout: 20_000 });
        await page.waitForTimeout(800);
        const v = await page.evaluate(() => window.__cspViolations);
        for (const line of v) problems.push(`${rel}: ${line}`);
      } catch (e) {
        problems.push(`${rel}: did not load (${e.message.split("\n")[0]})`);
      } finally {
        await page.close();
      }
    }
    await ctx.close();
    expect(problems).toEqual([]);
  }, 300_000);
});
