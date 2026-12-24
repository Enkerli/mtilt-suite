// @vitest-environment jsdom
// Flue's page as the plugin's shell sees it, on the suite's DPF wire: it says it is ready, takes the saved config
// (or none) and the ticks, and sends the config back when a setting changes (core/FlueCore.hpp answers these).
import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "../../..");
const sent = [];
const wire = () => sent.map((s) => JSON.parse(s.slice("enkerli ".length)));
const errors = [];

beforeAll(async () => {
  const html = readFileSync(join(root, "examples/breath-router/src/template.html"), "utf8");
  document.body.innerHTML = html.slice(html.indexOf("<body>") + 6, html.indexOf("</body>")).replace(/<script[\s\S]*?<\/script>/g, "");
  // No canvas in jsdom: a 2D context that draws nothing.
  const noop = () => {};
  const ctx = new Proxy({}, { get: (_, k) => (k === "measureText" ? () => ({ width: 0 }) : noop), set: () => true });
  HTMLCanvasElement.prototype.getContext = () => ctx;
  window.__ENKERLI__ = { framework: "dpf", post: (s) => sent.push(s) };
  window.addEventListener("error", (e) => errors.push(e.message));
  await import("../../../examples/breath-router/src/main.ts");
  await new Promise((r) => setTimeout(r, 20));
});

describe("Flue's page in the plugin", () => {
  it("says it is ready", () => {
    expect(wire().map((m) => m.id)).toContain("uiReady");
  });
  it("takes no config (a new plugin) and sends the Diosynth's, which the plugin then keeps", async () => {
    sent.length = 0;
    window.__ENKERLI__.receive("config", null);
    await new Promise((r) => setTimeout(r, 10));
    const c = wire().find((m) => m.id === "setConfig");
    expect(c).toBeTruthy();
    expect(c.payload.sourceChannel).toBe(5);
    expect(c.payload.dropCcs).toContain(11);
  });
  it("takes a saved config and shows it without sending it back", async () => {
    sent.length = 0;
    const saved = { sourceChannel: 1, source: 2, dropCcs: [1], destinations: [{ kind: "cc7", channel: 3, cc: 11, min: 0, max: 1 }] };
    window.__ENKERLI__.receive("config", saved);
    await new Promise((r) => setTimeout(r, 10));
    expect(wire().filter((m) => m.id === "setConfig").every((m) => m.payload.sourceChannel === 1)).toBe(true);
  });
  it("takes ticks from the plugin without an error", async () => {
    window.__ENKERLI__.receive("tick", {
      now: 1000, ev: [[990, 0xb4, 2, 64], [995, 0x94, 60, 100]], fr: [[991, 0.4, 0], [994, 0.45, 0]],
      s: { value: 0.45, rawIn: 0.5, bendIn: 0, bendSemis: 0, gateOpen: true, dropouts: 0, suppressed: 0 }, rate: 330,
    });
    await new Promise((r) => setTimeout(r, 30));
    expect(errors).toEqual([]);
  });
});
