// @vitest-environment happy-dom
// The page in the plugin, as the shell sees it: it asks for the session first, starts its sound with the
// session's preset, and sends settings, notes and drift reports in the shell's words (core/MenagerieCore.hpp).
import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "../../..");
const sent = [];
let page = null;
const wire = () => sent.map((s) => JSON.parse(s.slice(8)));

beforeAll(async () => {
  const html = readFileSync(join(root, "apps/menagerie/index.html"), "utf8");
  document.body.innerHTML = html.slice(html.indexOf("<body>") + 6, html.indexOf("</body>")).replace(/<script[\s\S]*?<\/script>/g, "");
  window.__ENKERLI__ = { post: (s) => sent.push(s) };
  await import("./main.mjs");
  page = window.__MENAGERIE_PAGE__;
});

describe("Menagerie's page in the plugin", () => {
  it("asks for the session and the kept sounds before it plays anything", () => {
    expect(wire().map((m) => m.id).sort()).toEqual(["enkerliLibraryList", "menagerieHello"]);
    expect(wire().find((m) => m.id === "enkerliLibraryList").payload).toEqual({ kinds: ["preset", "patch"], formats: ["menagerie-preset"] });
    // until the session comes, the stage shows the first sound, a good one
    expect(document.getElementById("soundName").textContent).toBe("Clair: Clearwater");
    expect(document.querySelectorAll("#macros input[type=range]").length).toBeGreaterThanOrEqual(3);
    window.__ENKERLI__.receive("enkerliLibrary", { dir: "/lib", items: [] });
  });
  it("starts its sound with the session's preset and drift", async () => {
    const preset = { format: "menagerie-preset", name: "Kept", engine: "karplus", params: { t60: 2 }, level: -3, id: "kept1" };
    window.__ENKERLI__.receive("menagerieSession", { preset: JSON.stringify(preset), session: { drift: { width: 0.2, rate: 0.5 }, t: 0 } });
    await new Promise((r) => setTimeout(r, 10));
    const p = wire().find((m) => m.id === "menageriePreset");
    expect(p.payload.preset.engine).toBe("karplus");
    expect(p.payload.preset.name).toBe("Kept");
    expect(p.payload.drift).toEqual({ width: 0.2, rate: 0.5 });
    expect(document.getElementById("soundName").textContent).toBe("Kept");
    expect(document.getElementById("soundMeta").textContent).toMatch(/Karplus/);
  });
  it("brings back the session's play settings, controller and tuning, and sends them with the sound", async () => {
    sent.length = 0;
    const preset = { format: "menagerie-preset", name: "Kept", engine: "waveguide", params: {}, level: 0, id: "kept2" };
    const pitches = Array.from({ length: 128 }, (_, k) => k + 0.25);
    window.__ENKERLI__.receive("menagerieSession", { preset: JSON.stringify(preset), session: { play: { mode: "mono", voices: 1, glide: 0.1 }, rig: { mpe: false, bend: 7, breath: "cc11" }, tuning: { name: "Mine", pitches, followMts: false }, t: 0 } });
    await new Promise((r) => setTimeout(r, 10));
    expect(document.getElementById("pMode").value).toBe("mono");
    expect(document.getElementById("rBend").value).toBe("7");
    expect(document.getElementById("followMts").checked).toBe(false);
    const p = wire().find((m) => m.id === "menageriePreset");
    expect(p.payload.preset.play).toMatchObject({ mode: "mono", glide: 0.1 });
    window.__ENKERLI__.receive("menagerieTuningState", { mtsAvailable: true, mts: true, mtsName: "Rast", followMts: false, name: "Mine" });
    expect(document.getElementById("mtsRow").hidden).toBe(false);
    expect(document.getElementById("tuningStatus").textContent).toMatch(/Mine/);
    // back to the karplus session for the tests that follow
    window.__ENKERLI__.receive("menagerieSession", { preset: JSON.stringify({ format: "menagerie-preset", name: "Kept", engine: "karplus", params: { t60: 2 }, level: -3, id: "kept1" }), session: { t: 0 } });
  });
  it("sends the sound's play settings, the controller's and a tuning when they change", () => {
    sent.length = 0;
    const mode = document.getElementById("pMode"); mode.value = "legato";
    mode.dispatchEvent(new Event("change", { bubbles: true }));
    expect(wire().at(-1)).toMatchObject({ id: "menageriePlay", payload: { play: { mode: "legato" } } });
    const mpe = document.getElementById("rMpe"); mpe.checked = !mpe.checked; mpe.onchange();
    expect(wire().at(-1).id).toBe("menagerieRig");
    const t = document.getElementById("tuning"); t.value = "just"; t.onchange();
    const m = wire().at(-1);
    expect(m.id).toBe("menagerieTuning"); expect(m.payload.pitches).toHaveLength(128); expect(m.payload.name).toMatch(/Just/);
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
  it("saves a sound through the shell's dialog", () => {
    sent.length = 0;
    document.getElementById("save").click();
    const m = wire()[0];
    expect(m.id).toBe("enkerliSaveFile");
    expect(JSON.parse(atob(m.payload.b64)).engine).toBe("karplus");
  });
  it("moves a main control on the stage as a setting, and undoes it", () => {
    sent.length = 0;
    const macro = document.querySelector("#macros input[type=range]"), id = macro.dataset.id;
    const before = macro.value;
    macro.value = "0.9"; macro.dispatchEvent(new Event("input", { bubbles: true })); macro.dispatchEvent(new Event("change", { bubbles: true }));
    expect(new Set(wire().map((m) => m.id))).toEqual(new Set(["menagerieParams"]));
    expect(document.getElementById("unsaved").hidden).toBe(false);
    // All settings shows the same setting moved
    expect(Number(document.querySelector(`#settings [data-id="${id}"]`).value)).toBeCloseTo(0.9, 2);
    sent.length = 0;
    document.getElementById("undo").click();
    expect(wire().at(-1).id).toBe("menageriePreset");
    expect(Number(document.querySelector(`#macros [data-id="${id}"]`).value)).toBeCloseTo(Number(before), 2);
    document.getElementById("redo").click();
    expect(Number(document.querySelector(`#macros [data-id="${id}"]`).value)).toBeCloseTo(0.9, 2);
  });
  it("keeps a sound in the suite library, as a preset item", async () => {
    sent.length = 0;
    document.getElementById("keep").click();
    await new Promise((r) => setTimeout(r, 0));
    const m = wire().find((x) => x.id === "enkerliLibrarySave");
    expect(m.payload.file).toMatch(/^[a-z0-9-]+-[A-Za-z0-9]{1,8}\.json$/);
    const item = JSON.parse(m.payload.text);
    expect(item).toMatchObject({ envelope: "enkerli-library-item", kind: "preset", format: "menagerie-preset", app: "menagerie" });
    expect(item.payload.engine).toBe("karplus");
    window.__ENKERLI__.receive("enkerliLibrarySaved", { file: m.payload.file, ok: true });
    await new Promise((r) => setTimeout(r, 0));
    window.__ENKERLI__.receive("enkerliLibrary", { dir: "/lib", items: [{ file: m.payload.file, id: item.id, kind: "preset", format: "menagerie-preset", title: item.title, facets: item.facets }] });
    await new Promise((r) => setTimeout(r, 10));
    expect(document.getElementById("keptStatus").textContent).toMatch(/Kept in your library/);
    const yours = document.querySelector('#sound optgroup[label="Yours"]');
    expect(yours.textContent).toContain(item.title);
  });
  it("plays a kept sound from the library when chosen", async () => {
    sent.length = 0;
    const sel = document.getElementById("sound"), opt = sel.querySelector('optgroup[label="Yours"] option');
    sel.value = opt.value; sel.dispatchEvent(new Event("change"));
    await new Promise((r) => setTimeout(r, 0));
    const ask = wire().find((x) => x.id === "enkerliLibraryLoad");
    expect(ask).toBeTruthy();
    const item = { envelope: "enkerli-library-item", kind: "preset", format: "menagerie-preset", payload: { format: "menagerie-preset", name: "From the library", engine: "modal", params: {}, id: "lib1" } };
    window.__ENKERLI__.receive("enkerliLibraryItem", { file: ask.payload.file, text: JSON.stringify(item) });
    await new Promise((r) => setTimeout(r, 10));
    expect(document.getElementById("soundName").textContent).toBe("From the library");
    expect(wire().find((x) => x.id === "menageriePreset").payload.preset.engine).toBe("modal");
  });
  it("steps to the next built-in sound", async () => {
    sent.length = 0;
    document.getElementById("next").click();
    await new Promise((r) => setTimeout(r, 10));
    expect(wire().find((x) => x.id === "menageriePreset")).toBeTruthy();
    expect(page.sounds().length).toBeGreaterThan(30);
  });
  it("plays a recorded take and keeps its place when the sound changes", async () => {
    sent.length = 0;
    document.getElementById("takePlay").click();
    await new Promise((r) => setTimeout(r, 400));
    const sched = wire().filter((x) => x.id === "menagerieSchedule");
    expect(sched.length).toBeGreaterThan(0);
    sent.length = 0;
    document.getElementById("next").click();
    await new Promise((r) => setTimeout(r, 10));
    const ids = wire().map((x) => x.id);
    // the new sound starts clean, then the take's held notes and controllers come back
    expect(ids.indexOf("menagerieStop")).toBeLessThan(ids.indexOf("menageriePreset"));
    expect(ids.lastIndexOf("menagerieSchedule")).toBeGreaterThan(ids.indexOf("menageriePreset"));
    document.getElementById("takePlay").click();
    expect(wire().at(-1).id).toBe("menagerieStop");
  });
});
