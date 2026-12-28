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
import { policyFor, serialize, stamp, needsInline, hasInlineHandlers, inlineScripts, scriptHash, htmlFiles, hasPolicy } from "./csp.mjs";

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

  it("allows an inline script by its hash, and only handlers force 'unsafe-inline'", () => {
    const page = "<html><head></head><body><script>go()</script><script type=\"application/json\">{}</script></body></html>";
    const p = serialize(policyFor("x.html", page));
    expect(inlineScripts(page)).toEqual(["go()"]);
    expect(p).toContain(`script-src 'self' ${scriptHash("go()")};`);
    expect(p).not.toMatch(/script-src [^;]*'unsafe-inline'/);
    // Known value: printf 'go()' | openssl dgst -sha256 -binary | base64
    expect(scriptHash("go()")).toBe("'sha256-5KYv+PUboo5h+0+YAtGRPbwv5d/QxzHslP4YGnUaxRw='");
    // The parser turns CRLF into LF before the browser hashes, so the same text hashes the same.
    expect(scriptHash("a()\r\nb()")).toBe(scriptHash("a()\nb()"));
    const handlers = serialize(policyFor("x.html", '<button onclick="go()">'));
    expect(hasInlineHandlers('<a href="javascript:go()">')).toBe(true);
    expect(handlers).toContain("script-src 'self' 'unsafe-inline';");
    expect(handlers).not.toContain("sha256");
  });

  it("lets only the Workspace reach the msuite bridge", () => {
    const ws = serialize(policyFor("apps/workspace/index.html", ""));
    const other = serialize(policyFor("apps/serpe/index.html", ""));
    expect(ws).toContain("http://127.0.0.1:8765");
    expect(other).not.toContain("8765");
  });

  it("lets the pages that play Clair build its AudioWorklet from a Blob, and no others", () => {
    for (const page of ["apps/arranger/index.html", "apps/midicurator/index.html", "apps/twirl/index.html", "apps/fieldwork/index.html", "excerpts/lab.html", "excerpts/exquelsh-2026-12-05/index.html"])
      expect(serialize(policyFor(page, ""))).toMatch(/script-src 'self' blob:/);
    expect(serialize(policyFor("apps/serpe/index.html", ""))).not.toMatch(/script-src[^;]*blob:/);
  });

  // A worklet loaded from a Blob needs blob: in script-src, and a browser that refuses one shows nothing on the page
  // and fires no securitypolicyviolation: Swoop went out silent that way (2026-12-27). addModule(someVariable) is
  // how every Blob worklet here reads once bundled; the ones that load a file say addModule(new URL(…)) or a path.
  it("lets every page that loads an AudioWorklet from a Blob do so", () => {
    const found = [], refused = [];
    for (const file of htmlFiles(ROOT)) {
      const html = readFileSync(file, "utf8"), rel = relative(ROOT, file).split("\\").join("/");
      if (hasPolicy(html)) continue;
      const files = [...html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi)]
        .map(([, src]) => join(file, "..", src.split(/[?#]/)[0])).filter((f) => existsSync(f));
      const code = [...inlineScripts(html), ...files.map((f) => readFileSync(f, "utf8"))].join("\n");
      if (!/audioWorklet\.addModule\(\s*[\w$]+\s*\)/.test(code)) continue;
      found.push(rel);
      if (!policyFor(rel, html)["script-src"].includes("blob:")) refused.push(rel);
    }
    expect(found).toContain("apps/swoop/index.html");   // the search still finds what it is for
    expect(refused).toEqual([]);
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

// Pages allowed to keep inline event handlers, and so 'unsafe-inline' for
// scripts. None, since Vane's moved to data-on-* keys (apps/vane, PAGE_HANDLERS).
// A page that turns up here slipped back: move its handlers into a script
// (addEventListener, or Vane's data-on-* table) instead of adding it.
const STILL_INLINE = [];

describe("no page relies on 'unsafe-inline' except the known ones", () => {
  it("matches the list", () => {
    // style-src keeps 'unsafe-inline' everywhere (inline style attributes); this is about script-src.
    // A page with its own hand-written policy (doc.html, SLM-report.html) is not stamped and not counted.
    const scriptInline = htmlFiles(ROOT)
      .map((f) => [relative(ROOT, f).split("\\").join("/"), readFileSync(f, "utf8")])
      .filter(([, html]) => !hasPolicy(html))
      .filter(([rel, html]) => /script-src [^;]*'unsafe-inline'/.test(serialize(policyFor(rel, html))))
      .map(([rel]) => rel);
    expect(scriptInline).toEqual(STILL_INLINE);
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
      // A page's own file missing from the published tree: Fieldwork opened with no study, and so no sound, because
      // the one it asks for wasn't copied. downloads.json is fetched at deploy, so it isn't here.
      page.on("response", (r) => {
        if (r.status() >= 400 && r.url().startsWith(base) && !/\/(downloads\.json|favicon\.ico)$/.test(new URL(r.url()).pathname)) problems.push(`${rel}: ${r.status()} for ${new URL(r.url()).pathname}`);
      });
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

  // Loading is not enough: the sound starts on a touch, after the test above has moved on. This plays a pad and
  // measures what reaches the speakers. It says there is a signal, not that it sounds right.
  it("and Swoop makes sound when a pad is pressed", async () => {
    const ctx = await browser.newContext();
    await ctx.addInitScript(() => {
      window.__peak = 0;
      const connect = AudioNode.prototype.connect;
      AudioNode.prototype.connect = function (to, ...rest) {
        if (to instanceof AudioDestinationNode) {
          const meter = this.context.createAnalyser(), buf = new Float32Array(meter.fftSize);
          connect.call(this, meter);
          setInterval(() => { meter.getFloatTimeDomainData(buf); for (const x of buf) window.__peak = Math.max(window.__peak, Math.abs(x)); }, 25);
        }
        return connect.call(this, to, ...rest);
      };
    });
    const page = await ctx.newPage();
    await page.goto(`${base}/apps/swoop/index.html`, { waitUntil: "load" });
    await page.locator("#pads button").first().click();
    await page.waitForFunction(() => window.__peak > 0.001, null, { timeout: 10_000 });
    await ctx.close();
  }, 30_000);
});
