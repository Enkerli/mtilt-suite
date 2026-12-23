// @vitest-environment happy-dom
// The page in the plugin, as the shell sees it: it asks for the session first, starts its sound with the
// session's preset, and sends settings, notes and drift reports in the shell's words (core/MenagerieCore.hpp).
import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "../../..");
const sent = [];
const wire = () => sent.map((s) => JSON.parse(s.slice(8)));

beforeAll(async () => {
  const html = readFileSync(join(root, "apps/menagerie/index.html"), "utf8");
  document.body.innerHTML = html.slice(html.indexOf("<body>") + 6, html.indexOf("</body>")).replace(/<script[\s\S]*?<\/script>/g, "");
  window.__ENKERLI__ = { post: (s) => sent.push(s) };
  await import("./main.mjs");
});

describe("Menagerie's page in the plugin", () => {
  it("asks for the session before it plays anything", () => {
    expect(wire().map((m) => m.id)).toEqual(["menagerieHello"]);
  });
  it("starts its sound with the session's preset and drift", async () => {
    const preset = { format: "menagerie-preset", name: "Kept", engine: "karplus", params: { t60: 2 }, level: -3, id: "kept1" };
    window.__ENKERLI__.receive("menagerieSession", { preset: JSON.stringify(preset), session: { drift: { width: 0.2, rate: 0.5 }, t: 0 } });
    await new Promise((r) => setTimeout(r, 10));
    const p = wire().find((m) => m.id === "menageriePreset");
    expect(p.payload.preset.engine).toBe("karplus");
    expect(p.payload.preset.name).toBe("Kept");
    expect(p.payload.drift).toEqual({ width: 0.2, rate: 0.5 });
    expect(document.getElementById("engine").value).toBe("karplus");
  });
  it("sends a setting as new settings, not a new engine", () => {
    sent.length = 0;
    const slider = document.querySelector("#settings input[type=range]");
    slider.value = "0.3";
    slider.dispatchEvent(new Event("input", { bubbles: true }));
    expect(wire().map((m) => m.id)).toEqual(["menagerieParams"]);
  });
  it("plays notes from its keys", () => {
    sent.length = 0;
    document.querySelector("#keys button").onpointerdown();
    expect(wire()[0]).toEqual({ id: "menagerieMidi", payload: { bytes: [0x90, 48, 100] } });
  });
  it("keeps where a drift wandered to", () => {
    sent.length = 0;
    document.getElementById("keepDrift").click();
    expect(wire()[0].id).toBe("menagerieReport");
    window.__ENKERLI__.receive("menagerieWandered", { engine: "karplus", params: { t60: 3 } });
    const p = wire().find((m) => m.id === "menageriePreset");
    expect(p.payload.preset.name).toMatch(/wandered/);
    expect(p.payload.preset.params.t60).toBe(3);
  });
  it("saves a preset through the shell's dialog", () => {
    sent.length = 0;
    document.getElementById("save").click();
    const m = wire()[0];
    expect(m.id).toBe("enkerliSaveFile");
    expect(JSON.parse(atob(m.payload.b64)).engine).toBe("karplus");
  });
});
