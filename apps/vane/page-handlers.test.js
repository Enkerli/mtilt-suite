// Every data-on-click / -change / -input / -dblclick in index.html must name
// an entry in PAGE_HANDLERS, and every entry must still be used.
//
// Why this exists: Vane's controls used to be inline onclick="…" attributes,
// which the published site's Content Security Policy can only allow by
// allowing any inline script (tools/csp.mjs). They became data-on-* keys
// looked up in PAGE_HANDLERS. A key with no entry fails quietly at run time:
// the button does nothing, with one console warning nobody sees on an iPad.
// This catches that before a build ships.
//
// Static text only: it reads the markup, including the templates that render
// it, and does not run the page. Planted check: deleting the "toggleMono()"
// entry makes the first case fail.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const html = readFileSync(fileURLToPath(new URL("./index.html", import.meta.url)), "utf8");
const unescape = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

const start = html.indexOf("const PAGE_HANDLERS = {");
const table = html.slice(start, html.indexOf("\n};", start));
const keys = new Set([...table.matchAll(/^ {2}("(?:[^"\\]|\\.)*"): function/gm)].map((m) => JSON.parse(m[1])));
// The comment above PAGE_HANDLERS shows the form with made-up examples; skip that block.
const markup = html.slice(0, html.lastIndexOf("// Page handlers:")) + html.slice(start);
const used = new Set([...markup.matchAll(/data-on-(?:click|change|input|dblclick)=(["'])(.*?)\1/g)].map((m) => unescape(m[2])));

describe("Vane page handlers", () => {
  it("finds the table and the controls", () => {
    expect(start).toBeGreaterThan(0);
    expect(keys.size).toBeGreaterThan(100);
  });
  it("has an entry for every control", () => {
    expect([...used].filter((k) => !keys.has(k))).toEqual([]);
  });
  it("has no entry that no control uses", () => {
    expect([...keys].filter((k) => !used.has(k))).toEqual([]);
  });
  it("has no inline event handler left", () => {
    expect(markup.match(/<[a-z][^>]*\son[a-z]+\s*=\s*["']/gi) ?? []).toEqual([]);
  });
});
