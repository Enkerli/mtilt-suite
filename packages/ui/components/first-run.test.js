// @vitest-environment happy-dom
// SPDX-License-Identifier: CC0-1.0
import { describe, it, expect } from "vitest";
import { firstRunHref, mountFirstRun, SEEN_KEY, CLOSED_KEY } from "./first-run.js";

const mem = (init = {}) => { const m = new Map(Object.entries(init)); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), m }; };
const at = (url) => { const u = new URL(url); return { protocol: u.protocol, hostname: u.hostname, pathname: u.pathname }; };

describe("the First sounds link", () => {
  it("points from any piece on the site to First sounds", () => {
    expect(firstRunHref(at("https://mtilt.ca/apps/serpe/"), mem())).toBe("/apps/first-sounds/");
    expect(firstRunHref(at("https://enkerli.github.io/mtilt-suite/apps/proggenie/index.html"), mem())).toBe("/mtilt-suite/apps/first-sounds/");
  });
  it("never shows in a plugin, a local file, another site or First sounds itself", () => {
    expect(firstRunHref(at("file:///x/apps/serpe/index.html"), mem())).toBeNull();
    expect(firstRunHref(at("http://localhost:5173/apps/serpe/"), mem())).toBeNull();
    expect(firstRunHref(at("https://example.org/apps/serpe/"), mem())).toBeNull();
    expect(firstRunHref(at("https://mtilt.ca/apps/first-sounds/"), mem())).toBeNull();
    expect(firstRunHref(at("https://mtilt.ca/doc.html"), mem())).toBeNull();
  });
  it("stops once First sounds was opened or the link was closed", () => {
    expect(firstRunHref(at("https://mtilt.ca/apps/serpe/"), mem({ [SEEN_KEY]: "2026-12-24" }))).toBeNull();
    expect(firstRunHref(at("https://mtilt.ca/apps/serpe/"), mem({ [CLOSED_KEY]: "2026-12-24" }))).toBeNull();
  });
  it("can be closed, and stays closed", () => {
    const host = document.createElement("div"), store = mem();
    const box = mountFirstRun(host, { location: at("https://mtilt.ca/apps/serpe/"), store });
    expect(box.querySelector("a").getAttribute("href")).toBe("/apps/first-sounds/");
    expect(box.querySelector("button").getAttribute("aria-label")).toMatch(/Hide/);
    box.querySelector("button").click();
    expect(host.children).toHaveLength(0);
    expect(store.m.has(CLOSED_KEY)).toBe(true);
    expect(mountFirstRun(host, { location: at("https://mtilt.ca/apps/serpe/"), store })).toBeNull();
  });
});
