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
// The shell's answer to the page's look for copies other pieces left in the library (packages/ui/handoff.js,
// asked once the session is in): none here, unless a test says otherwise.
const answerHandoffs = (s) => {
  const m = JSON.parse(s.slice(8));
  if (m.id === "enkerliLibraryList" && m.payload?.formats?.includes("mtilt-handoff")) setTimeout(() => window.__ENKERLI__.receive("enkerliLibrary", { dir: "/lib", items: [] }), 0);
};

// The suite's own controls, as a hand or a screen reader finds them.
const soundName = () => document.querySelector("#title .es-title-name").textContent.trim();
const unsaved = () => !document.querySelector("#title .es-title-dot").hidden;
/** One slider (packages/ui/components/slider.js): its value in words, and typing one into its field. */
const slider = (host) => ({ now: () => Number(host.querySelector("[role=slider]").getAttribute("aria-valuenow")), words: () => host.querySelector("[role=slider]").getAttribute("aria-valuetext"), disabled: () => host.querySelector("[role=slider]").getAttribute("aria-disabled") === "true", label: () => host.querySelector(".es-slider-label").textContent,
  type(text) { const f = host.querySelector(".es-slider-val"); f.focus(); f.value = text; f.dispatchEvent(new Event("input", { bubbles: true })); f.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); } });
const byId = (id) => slider(document.getElementById(id));
const macros = () => [...document.querySelectorAll("#macros > [data-id]")];
/** A strip or a toggle, by its words. */
const strip = (host, legend) => [...host.querySelectorAll(".es-seg-field")].find((f) => [f.getAttribute("aria-label"), f.querySelector(".es-seg-label, .es-sr-only, legend")?.textContent].includes(legend));
const picked = (field) => field.querySelector("input:checked").closest("label").textContent;
const pick = (field, words) => [...field.querySelectorAll("label")].find((l) => l.textContent.startsWith(words)).querySelector("input").click();
const toggle = (words) => [...document.querySelectorAll(".es-toggle")].find((t) => t.getAttribute("aria-label").startsWith(words));
const on = (words) => toggle(words).getAttribute("aria-pressed") === "true";
const next = () => document.querySelector('#title [aria-label="Next sound"]');
const takePlay = () => document.querySelector("#takeTransport .es-transport-btn");

beforeAll(async () => {
  const html = readFileSync(join(root, "apps/menagerie/index.html"), "utf8");
  document.body.innerHTML = html.slice(html.indexOf("<body>") + 6, html.indexOf("</body>")).replace(/<script[\s\S]*?<\/script>/g, "");
  window.__ENKERLI__ = { post: (s) => { sent.push(s); answerHandoffs(s); } };
  await import("./main.mjs");
  page = window.__MENAGERIE_PAGE__;
});

describe("Menagerie's page in the plugin", () => {
  it("asks for the session and the kept sounds before it plays anything", () => {
    expect(wire().map((m) => m.id).sort()).toEqual(["enkerliLibraryList", "menagerieHello"]);
    expect(wire().find((m) => m.id === "enkerliLibraryList").payload).toEqual({ kinds: ["preset", "patch"], formats: ["menagerie-preset", "fieldwork-study"] });
    // until the session comes, the stage shows the first sound, a good one
    expect(soundName()).toBe("Clair: Clearwater");
    expect(macros().length).toBeGreaterThanOrEqual(3);
    window.__ENKERLI__.receive("enkerliLibrary", { dir: "/lib", items: [] });
  });
  it("starts its sound with the session's preset and drift", async () => {
    const preset = { format: "menagerie-preset", name: "Kept", engine: "karplus", params: { t60: 2 }, level: -3, id: "kept1" };
    window.__ENKERLI__.receive("menagerieSession", { preset: JSON.stringify(preset), session: { drift: { width: 0.2, rate: 0.5 }, t: 0, level: -4.5 } });
    await new Promise((r) => setTimeout(r, 10));
    const p = wire().find((m) => m.id === "menageriePreset");
    expect(p.payload.preset.engine).toBe("karplus");
    expect(p.payload.preset.name).toBe("Kept");
    expect(p.payload.drift).toEqual({ width: 0.2, rate: 0.5 });
    expect(wire().find((m) => m.id === "menagerieLevel").payload).toEqual({ db: -4.5 });
    expect(byId("level").words()).toBe("−4.5 dB");
    expect(soundName()).toBe("Kept");
    expect(document.getElementById("soundMeta").textContent).toMatch(/Karplus/);
  });
  it("brings back the session's play settings, controller and tuning, and sends them with the sound", async () => {
    sent.length = 0;
    const preset = { format: "menagerie-preset", name: "Kept", engine: "waveguide", params: {}, level: 0, id: "kept2" };
    const pitches = Array.from({ length: 128 }, (_, k) => k + 0.25);
    window.__ENKERLI__.receive("menagerieSession", { preset: JSON.stringify(preset), session: { play: { mode: "mono", voices: 1, glide: 0.1 }, rig: { mpe: false, bend: 7, breath: "cc11" }, tuning: { name: "Mine", pitches, followMts: false }, t: 0 } });
    await new Promise((r) => setTimeout(r, 10));
    expect(picked(strip(document, "Mode"))).toBe("Mono");
    expect(slider(document.querySelector("#rigControls .es-slider").parentElement).now()).toBe(7);
    expect(on("Follow an MTS-ESP master")).toBe(false);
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
    pick(strip(document, "Mode"), "Legato");
    expect(wire().at(-1)).toMatchObject({ id: "menageriePlay", payload: { play: { mode: "legato" } } });
    toggle("MPE").click();
    expect(wire().at(-1).id).toBe("menagerieRig");
    const t = document.getElementById("tuning"); t.value = "just"; t.onchange();
    const m = wire().at(-1);
    expect(m.id).toBe("menagerieTuning"); expect(m.payload.pitches).toHaveLength(128); expect(m.payload.name).toMatch(/Just/);
  });
  it("sends a setting as new settings, not a new engine", () => {
    sent.length = 0;
    slider(document.querySelector("#settings [data-id]:has(.es-slider)")).type("0.3");
    expect(wire().map((m) => m.id)).toEqual(["menagerieParams"]);
  });
  it("plays notes from its keys, as MPE when the sound listens to it", () => {
    pick(strip(document, "Playing surface"), "Keys");
    sent.length = 0;
    const key = document.querySelector('#keys [data-n="60"]');
    key.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    const bytes = wire().filter((m) => m.id === "menagerieMidi").map((m) => m.payload.bytes);
    expect(bytes.some((b) => (b[0] & 0xf0) === 0x90 && b[1] === 60 && b[2] > 0)).toBe(true);
    key.dispatchEvent(new KeyboardEvent("keyup", { key: "Enter", bubbles: true }));
    expect(wire().at(-1).payload.bytes[0] & 0xf0).toBe(0x80);
    pick(strip(document, "Playing surface"), "Pads");
  });
  it("opens on the pads, a set named in its pill, and shows no meter until a controller sends", () => {
    expect(document.querySelector("#surface.pads svg")).not.toBeNull();
    expect(document.querySelector("#set button").getAttribute("aria-label")).toMatch(/^Set: D major pentatonic/);
    expect([...document.querySelectorAll("#meters > *")].every((m) => m.hidden || m.firstElementChild?.hidden)).toBe(true);
    pick(strip(document, "Playing surface"), "My controller");
    expect(document.getElementById("surface").textContent).toMatch(/the host's MIDI reaches this sound directly/);
    pick(strip(document, "Playing surface"), "Pads");
  });
  it("keeps where a drift wandered to", () => {
    if (!on("Let it wander")) toggle("Let it wander").click();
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
    const main = () => slider(macros()[0]), id = macros()[0].dataset.id, before = main().now();
    main().type("0.9"); main().type("0.8");
    expect(new Set(wire().map((m) => m.id))).toEqual(new Set(["menagerieParams"]));
    expect(unsaved()).toBe(true);
    // it stands in Shape and nowhere else
    expect(document.querySelector(`#settings [data-id="${id}"]`)).toBeNull();
    sent.length = 0;
    // a run of changes is one Undo
    document.getElementById("undo").click();
    expect(wire().at(-1).id).toBe("menageriePreset");
    expect(main().now()).toBeCloseTo(before, 2);
    document.getElementById("redo").click();
    expect(main().now()).toBeCloseTo(0.8, 2);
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
    expect(document.querySelector(".mtf-msg").textContent).toMatch(/^Saved .* · a sound · among your sounds \(the suite library folder\)$/);
    expect(item.facets.function).toBe("Texture");   // a wandered sound with no kind: kept under Texture, labelled as yours
    expect([...document.querySelectorAll("#morphTarget option")].some((o) => o.textContent === `${item.title} (yours)`)).toBe(true);
    expect(document.getElementById("soundFamily").textContent).toBe("Texture · yours");
  });
  it("plays a kept sound from the library when chosen", async () => {
    sent.length = 0;
    page.choose(page.sounds().find((s) => s.yours).id);
    await new Promise((r) => setTimeout(r, 0));
    const ask = wire().find((x) => x.id === "enkerliLibraryLoad");
    expect(ask).toBeTruthy();
    const item = { envelope: "enkerli-library-item", kind: "preset", format: "menagerie-preset", payload: { format: "menagerie-preset", name: "From the library", engine: "modal", params: {}, id: "lib1" } };
    window.__ENKERLI__.receive("enkerliLibraryItem", { file: ask.payload.file, text: JSON.stringify(item) });
    await new Promise((r) => setTimeout(r, 10));
    expect(soundName()).toBe("From the library");
    expect(wire().find((x) => x.id === "menageriePreset").payload.preset.engine).toBe("modal");
  });
  it("steps to the next built-in sound", async () => {
    sent.length = 0;
    next().click();
    await new Promise((r) => setTimeout(r, 10));
    expect(wire().find((x) => x.id === "menageriePreset")).toBeTruthy();
    expect(page.sounds().length).toBeGreaterThan(30);
  });
  it("plays a recorded take and keeps its place when the sound changes", async () => {
    sent.length = 0;
    takePlay().click();
    await new Promise((r) => setTimeout(r, 400));
    const sched = wire().filter((x) => x.id === "menagerieSchedule");
    expect(sched.length).toBeGreaterThan(0);
    sent.length = 0;
    next().click();
    await new Promise((r) => setTimeout(r, 10));
    const ids = wire().map((x) => x.id);
    // the new sound starts clean, then the take's held notes and controllers come back
    expect(ids.indexOf("menagerieStop")).toBeLessThan(ids.indexOf("menageriePreset"));
    expect(ids.lastIndexOf("menagerieSchedule")).toBeGreaterThan(ids.indexOf("menageriePreset"));
    takePlay().click();
    expect(wire().at(-1).id).toBe("menagerieStop");
  });

});

const studyText = () => readFileSync(join(root, "packages/fieldwork/examples/clair-air-choir.study.json"), "utf8");
const b64 = (text) => Buffer.from(text, "utf8").toString("base64");
const foot = () => document.querySelector(".mtf-msg").textContent;
async function openThroughShell(name, text) {
  sent.length = 0;
  document.getElementById("open").click();
  expect(wire().at(-1)).toMatchObject({ id: "enkerliOpenFile", payload: { patterns: "*.json" } });
  sent.length = 0;
  window.__ENKERLI__.receive("fileOpened", { name, b64: b64(text) });
  await new Promise((r) => setTimeout(r, 30));
}

describe("Menagerie as a plugin to play", () => {
  it("sits in the suite's frame: its name, the sound open, the chooser and transport in the head, host MIDI and audio", () => {
    const root = document.querySelector(".mtf");
    expect(root.dataset.app).toBe("menagerie");
    expect(root.dataset.context).toBe("shell");
    expect(document.querySelector(".mtf-head h1").textContent).toBe("Menagerie");
    expect(document.querySelector(".mtf-slot #start")).not.toBeNull();
    expect(document.querySelector(".mtf-cur-label").textContent).toBe(soundName());
    const status = [...document.querySelectorAll(".mtf-status .it")].map((n) => n.textContent);
    expect(status).toEqual(["InputHost MIDI", "OutputHost audio"]);
    // the host's MIDI reaches the engines directly: no Web MIDI chip in the cluster
    expect(document.getElementById("midi-chip")).toBeNull();
  });
  it("has no breeding or modelling here, and points to Fieldwork's sound lab instead", () => {
    for (const id of ["tab-breed", "tab-model", "tab-morph", "audio", "breedFrom", "family", "match"]) expect(document.getElementById(id), id).toBeNull();
    expect([...document.querySelectorAll('[role="tab"]')].map((t) => t.textContent)).toEqual(["All settings", "How it plays"]);
    expect(document.getElementById("toLab").textContent).toBe("Make new sounds in Fieldwork's sound lab");
    expect(document.querySelector('img[src*="menagerie.svg"]')).toBeNull();
    expect(document.querySelector(".mtf-icon svg")).not.toBeNull();
  });
  it("keeps a copy of this sound in the suite library for Fieldwork's sound lab (decision 16)", async () => {
    sent.length = 0;
    document.getElementById("toLab").click();
    await new Promise((r) => setTimeout(r, 0));
    const m = wire().find((x) => x.id === "enkerliLibrarySave");
    const item = JSON.parse(m.payload.text);
    expect(item).toMatchObject({ format: "mtilt-handoff", app: "menagerie", facets: { handoffTo: "fieldwork", carries: "menagerie-preset" } });
    expect(item.payload.filename).toMatch(/\.preset\.json$/);
    const p = JSON.parse(item.payload.text);
    expect(p.format).toBe("menagerie-preset");
    expect(p.name).toBe(soundName());
    window.__ENKERLI__.receive("enkerliLibrarySaved", { file: m.payload.file, ok: true });
    await new Promise((r) => setTimeout(r, 10));
    expect(foot()).toMatch(/Fieldwork offers it when it next opens$/);
  });
  it("lists Continue with… in the plugin's words, Vane greyed out with the reason", () => {
    document.querySelector(".mtf-cont > button").click();
    const items = [...document.querySelectorAll(".mtf-menu button")];
    expect(items.map((b) => b.querySelector("span").textContent)).toEqual(["Keep for Fieldwork's sound lab", "Export sound file…", "Play this sound in Vane"]);
    expect(items.map((b) => b.disabled)).toEqual([false, false, true]);
    expect(items[2].textContent).toMatch(/Not yet/);
    document.querySelector(".mtf-cont > button").click();
  });
  it("shows the main controls as the suite's sliders, named as the host's macros, their ends in words", () => {
    expect(macros().length).toBeGreaterThanOrEqual(3);
    expect(macros().map((m) => slider(m).label().split(" · ")[1])).toEqual(macros().map((_, i) => `Macro ${i + 1}`));
    for (const m of macros()) expect(m.querySelector(".es-slider-ends").hidden).toBe(false);
    const first = slider(macros()[0]);
    first.type(first.now() > 0.5 ? "0.1" : "0.9");
    expect(unsaved()).toBe(true);
    expect(document.querySelector(".mtf-dot").hidden).toBe(false);
  });
  it("follows the host's Macro, Drift and Level", () => {
    sent.length = 0;
    window.__ENKERLI__.receive("menagerieMacroMoved", { index: 1, u: 0.25 });
    expect(parseFloat(macros()[1].querySelector(".es-slider-thumb").style.left)).toBeCloseTo(25, 0);   // a quarter of the way along, whatever its curve
    expect(unsaved()).toBe(true);
    expect(wire()).toEqual([]);   // the plugin already plays it: nothing goes back
    window.__ENKERLI__.receive("menagerieDriftMoved", { drift: { width: 0.15, rate: 0.3 } });
    expect(on("Let it wander")).toBe(true);
    expect(byId("driftWidth").now()).toBeCloseTo(0.15, 3);
    window.__ENKERLI__.receive("menagerieDriftMoved", { drift: null });
    expect(on("Let it wander")).toBe(false);
    window.__ENKERLI__.receive("menagerieLevelMoved", { db: -12 });
    expect(byId("level").words()).toBe("−12.0 dB");
    byId("level").type("silent");
    expect(wire().at(-1)).toEqual({ id: "menagerieLevel", payload: { db: -60 } });
    expect(byId("level").words()).toBe("silent");
    byId("level").type("0");
  });
  it("groups the sounds by what they're for, Clair's among the keys, and plays one as the arrows reach it", async () => {
    const heads = () => [...document.querySelectorAll("#browser .pb-ghead")].map((h) => h.firstChild.textContent.trim());
    expect(heads().filter((h) => ["Bass", "Lead", "Keys", "Pad", "Pluck", "Percussion"].includes(h))).toEqual(["Bass", "Lead", "Keys", "Pad", "Pluck", "Percussion"]);
    expect(heads()).not.toContain("Yours");
    expect(heads()).not.toContain("Clair");
    const group = (name) => [...document.querySelectorAll("#browser .pb-grp")].find((g) => g.querySelector(".pb-ghead").textContent.startsWith(name));
    const names = (g) => [...g.querySelectorAll("[role=option]")].map((o) => o.querySelector(".pb-name").firstChild.textContent.trim());
    expect(names(group("Keys"))).toContain("Clearwater");
    // the musicker's own sounds sit under their function, labelled
    const yours = [...document.querySelectorAll("#browser [role=option]")].filter((o) => /yours/.test(o.querySelector(".pb-facts").textContent));
    expect(yours.length).toBeGreaterThan(0);
    const list = document.querySelector("#browser .pb-list");
    sent.length = 0;
    list.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    await new Promise((r) => setTimeout(r, 10));
    expect(wire().find((m) => m.id === "menageriePreset")).toBeTruthy();
    // searching narrows the list, by name or by kind
    const q = () => document.querySelector("#browser .pb-q");
    q().value = "marimba"; q().dispatchEvent(new Event("input", { bubbles: true }));
    expect([...document.querySelectorAll("#browser [role=option]")].map((o) => o.querySelector(".pb-name").firstChild.textContent.trim())).toEqual(["Marimba"]);
    q().value = ""; q().dispatchEvent(new Event("input", { bubbles: true }));
    // by engine is another view, and the choice is remembered
    const by = strip(document, "Group the sounds by");
    pick(by, "Engine");
    expect(heads()).toContain("Clair");
    expect(names(group("Clair"))).toContain("Clearwater");
    expect(JSON.parse(localStorage.getItem("menagerie.groupBy"))).toBe("engine");
    pick(by, "What it");
    expect(heads()).toContain("Keys");
  });
  it("folds the sounds away and back with a button, and remembers", () => {
    const toggle = document.getElementById("soundsToggle");
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(toggle.getAttribute("aria-controls")).toBe("soundsBody");
    toggle.click();
    expect(document.getElementById("soundsBody").hidden).toBe(true);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(toggle.textContent).toBe("Show the sounds");
    expect(document.getElementById("mg").classList.contains("sounds-hidden")).toBe(true);
    expect(JSON.parse(localStorage.getItem("menagerie.soundsOpen"))).toBe(false);
    toggle.click();
    expect(document.getElementById("soundsBody").hidden).toBe(false);
    expect(JSON.parse(localStorage.getItem("menagerie.soundsOpen"))).toBe(true);
  });
  it("tucks Fieldwork's studies away as experiments, plays one, and adopts it into the musicker's sounds when kept", async () => {
    const listed = page.refreshLibrary();
    window.__ENKERLI__.receive("enkerliLibrary", { dir: "/lib", items: [{ file: "air-choir-s1.json", id: "s1", kind: "patch", format: "fieldwork-study", title: "Clair, Air Choir", facets: { route: "open" } }] });
    await listed;
    // not in the browser or the morph's menu: folded at the end of the panel
    expect([...document.querySelectorAll("#browser [role=option]")].some((o) => o.textContent.includes("Air Choir") && !o.textContent.includes("Clair"))).toBe(false);
    expect([...document.querySelectorAll("#morphTarget option")].some((o) => o.value === "kept:s1")).toBe(false);
    expect(document.getElementById("experimentsBox").hidden).toBe(false);
    expect(document.getElementById("experimentsToggle").textContent).toBe("Experiments from Fieldwork (1)");
    expect(document.getElementById("experiments").hidden).toBe(true);
    document.getElementById("experimentsToggle").click();
    expect(document.getElementById("experiments").hidden).toBe(false);
    expect(page.sounds().find((s) => s.id === "kept:s1")).toMatchObject({ experiment: true, function: "Experiments from Fieldwork" });
    sent.length = 0;
    document.querySelector('#experimentsList [data-play="kept:s1"]').click();
    await new Promise((r) => setTimeout(r, 0));
    const ask = wire().find((x) => x.id === "enkerliLibraryLoad");
    expect(ask.payload.file).toBe("air-choir-s1.json");
    window.__ENKERLI__.receive("enkerliLibraryItem", { file: "air-choir-s1.json", text: JSON.stringify({ envelope: "enkerli-library-item", kind: "patch", format: "fieldwork-study", payload: JSON.parse(studyText()) }) });
    await new Promise((r) => setTimeout(r, 10));
    const p = wire().find((x) => x.id === "menageriePreset").payload.preset;
    expect(p.engine).toBe("study");
    expect(p.assets.study.format).toBe("fieldwork-study");
    expect(document.getElementById("soundFamily").textContent).toBe("Experiment from Fieldwork");
    // Keep adopts it: a sound of the musicker's own, under its function, and no longer an experiment
    sent.length = 0;
    document.querySelector('#experimentsList [data-adopt="kept:s1"]').click();
    await new Promise((r) => setTimeout(r, 10));
    const save = wire().find((x) => x.id === "enkerliLibrarySave");
    const item = JSON.parse(save.payload.text);
    expect(item).toMatchObject({ format: "menagerie-preset", facets: { engine: "study", function: "Keys", adoptedFrom: "s1" } });
    window.__ENKERLI__.receive("enkerliLibrarySaved", { file: save.payload.file, ok: true });
    await new Promise((r) => setTimeout(r, 0));
    window.__ENKERLI__.receive("enkerliLibrary", { dir: "/lib", items: [
      { file: "air-choir-s1.json", id: "s1", kind: "patch", format: "fieldwork-study", title: "Clair, Air Choir", facets: { route: "open" } },
      { file: save.payload.file, id: item.id, kind: "preset", format: "menagerie-preset", title: item.title, facets: item.facets },
    ] });
    await new Promise((r) => setTimeout(r, 10));
    expect(document.getElementById("experimentsBox").hidden).toBe(true);
    expect(document.getElementById("soundFamily").textContent).toBe("Keys · yours");
    expect([...document.querySelectorAll("#morphTarget option")].some((o) => o.textContent === "Clair, Air Choir (yours)")).toBe(true);
  });
  it("opens a Fieldwork study file as a study sound, with Undo back", async () => {
    await page.choose("builtin:fm/Bell");
    await openThroughShell("air-choir.study.json", studyText());
    expect(wire().find((x) => x.id === "menageriePreset").payload.preset.engine).toBe("study");
    expect(soundName()).toBe("Clair, Air Choir");
    expect(foot()).toMatch(/^Opened Clair, Air Choir · a Fieldwork study, playing as a study sound · from air-choir.study.json$/);
    document.querySelector(".mtf-actions button").click();
    expect(soundName()).toBe("FM: Bell");
  });
  it("names a file it can't play and leaves the sound as it was (the audit's P1)", async () => {
    await openThroughShell("arrangement.json", JSON.stringify({ format: "consort-arrangement", parts: [] }));
    expect(wire().some((x) => x.id === "menageriePreset")).toBe(false);
    expect(soundName()).toBe("FM: Bell");
    expect(foot()).toBe("arrangement.json is a Consort arrangement. The sound is still FM: Bell. Menagerie opens its own sound files (.preset.json) and Fieldwork studies.");
    await openThroughShell("broken.study.json", JSON.stringify({ format: "fieldwork-study", name: "Empty", zones: [] }));
    expect(wire().some((x) => x.id === "menageriePreset")).toBe(false);
    expect(foot()).toMatch(/is a Fieldwork study, but the study has no notes to play from\. The sound is still FM: Bell\./);
    await openThroughShell("notes.txt.json", "hello");
    expect(foot()).toMatch(/not a sound file/);
  });
  it("morphs to another sound from the strip, and follows the host's Morph setting", async () => {
    sent.length = 0;
    const sel = document.getElementById("morphTarget");
    sel.value = "builtin:fm/Struck tine"; sel.onchange();
    await new Promise((r) => setTimeout(r, 30));
    expect(wire().find((x) => x.id === "menagerieMorph").payload.plan.kind).toBe("glide");
    const t = byId("morphT");
    expect(t.disabled()).toBe(false);
    expect(document.getElementById("nameB").textContent).toBe("FM: Struck tine");
    window.__ENKERLI__.receive("menagerieT", { t: 0.4 });
    expect(t.now()).toBe(0.4);
    expect(document.querySelector("#morphT .es-slider-ends").textContent).toBe("FM: BellFM: Struck tine");
    document.getElementById("stopMorph").click();
    expect(t.disabled()).toBe(true);
  });
});
