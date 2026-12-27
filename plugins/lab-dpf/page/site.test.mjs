// @vitest-environment happy-dom
// SPDX-License-Identifier: CC0-1.0
// The Lab's page on the site (apps/lab), with the browser's parts stubbed: a sound handed over from Menagerie lands
// on the bench as the parent to breed from; sounds are heard on Menagerie's engines; the matcher's results come back
// as cards; a morph pair builds (a glide on one engine, a bridge across two), plays along its slider, and makes
// the steps between A and B; results go to Menagerie, to a file or to this browser's library. (This was Fieldwork's
// Sound lab's test until the Lab became its own piece, 2026-12-27.)
import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { stash } from "../../../packages/ui/handoff.js";

const root = join(import.meta.dirname, "../../..");
const $ = (id) => document.getElementById(id);
const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));
const sample = JSON.parse(readFileSync(join(root, "packages/fieldwork/examples/clair-air-choir.study.json"), "utf8"));
const karplus = { format: "menagerie-preset", v: 1, id: "kp-2", name: "Nylon pluck", engine: "karplus", params: { t60: 2 }, route: "private", sources: [], level: -3 };
const fm = { format: "menagerie-preset", v: 1, id: "fm-1", name: "Glass bell", engine: "fm", params: {}, route: "open", sources: [], level: -3 };
const voice = [], saves = [], kept = [], opened = [];
let page = null, lastWorker = null;

class FakeWorker {
  constructor() { lastWorker = this; this.got = []; }
  postMessage(m) { this.got.push(m); }
  answer(m) { this.onmessage?.({ data: m }); }
  terminate() { this.ended = true; }
}
const card = (box, i = 0) => $(box).children[i];
const press = (c, label) => [...c.querySelectorAll("button")].find((b) => b.textContent === label).click();

beforeAll(async () => {
  globalThis.AudioContext = class { constructor() { this.state = "running"; this.sampleRate = 48000; } async resume() {} };
  window.open = (url) => { opened.push(url); return {}; };
  const html = readFileSync(join(root, "apps/lab/index.html"), "utf8");
  document.body.innerHTML = html.slice(html.indexOf("<body>") + 6, html.indexOf("</body>")).replace(/<script[\s\S]*?<\/script>/g, "");
  const r = stash("lab", { from: "menagerie", kind: "menagerie-preset", name: "Nylon pluck", filename: "nylon-pluck.preset.json", mime: "application/json", text: JSON.stringify(karplus) });
  expect(r.ok).toBe(true);
  window.location.hash = `#handoff=${r.id}`;
  const { startPage } = await import("../../../apps/lab/page.mjs");
  page = startPage({
    async makeVoice() { return { post: (m) => voice.push(m) }; },
    worker: () => new FakeWorker(),
    save: (name, data, type) => saves.push({ name, data, type }),
    keepPreset: async (item) => { kept.push(item); return { ok: true, where: "this browser's library" }; },
  });
  await page.ready;
});

describe("the Lab's page on the site", () => {
  it("opens on what Menagerie handed over: the sound on the bench, and the parent to breed from", () => {
    expect(document.querySelector(".mtf").dataset.app).toBe("lab");
    expect(document.querySelector(".mtf").dataset.context).toBe("site");
    expect(document.querySelector(".mtf-arrival").textContent).toMatch(/From Menagerie: Nylon pluck · a sound on .* · route private/);
    expect(page.sound().name).toBe("Nylon pluck");
    expect(page.lab.parent().name).toBe("Nylon pluck");
    expect(document.querySelector(".mtf-cur-label").textContent).toBe("Nylon pluck");
    expect($("hearPhrase").disabled).toBe(false);
    // the handoff was taken once: the address no longer carries it
    expect(window.location.hash).toBe("");
  });

  it("says the browser's input and output, and plays the bench on the keys and with a phrase", async () => {
    const items = [...document.querySelectorAll(".mtf-status .it")].map((n) => n.textContent);
    expect(items).toEqual(["InputComputer keys", "OutputThis browser"]);
    $("hearPhrase").click();
    await tick(5);
    expect(voice.slice(-3).map((m) => Object.keys(m)[0])).toEqual(["stop", "preset", "schedule"]);
    const key = $("keys").querySelector('[data-n="60"]');
    await key.onpointerdown({});
    expect(voice.at(-1)).toEqual({ midi: [0x90, 60, 100] });
    key.onpointerup();
    expect(voice.at(-1)).toEqual({ midi: [0x80, 60, 0] });
  });

  it("breeds a family and hears a member on Menagerie's engines", async () => {
    page.lab.startFamily(undefined, { seed: 5 });
    expect($("tab-breed").getAttribute("aria-selected")).toBe("true");
    expect($("labFamily").children.length).toBe(6);
    voice.length = 0;
    press(card("labFamily"), "Hear it");
    await tick(5);
    expect(voice.map((m) => Object.keys(m)[0])).toEqual(["stop", "preset", "schedule"]);
    expect(voice[1].preset.engine).toBe("karplus");
  });

  it("breeds a generation from the stars", () => {
    card("labFamily", 1).querySelector(".stars").querySelectorAll("button")[4].click();
    page.lab.rate(2, 4);
    const liked = page.lab.family()[1].preset;
    const next = page.lab.nextGeneration({ seed: 3 });
    expect(page.lab.generation()).toBe(1);
    expect(next[0].preset).toBe(liked);
  });

  it("takes a recording to make sounds from, and shows the matcher's closest as cards", () => {
    page.showTab("make");
    page.lab.chooseRecording({ name: "flute.wav", arrayBuffer: async () => new ArrayBuffer(8) });
    expect($("labMatchStatus").textContent).toBe("Chosen: flute.wav");
    // the worker's side, as it would answer for any recording
    page.lab.showMatches([{ ...karplus, id: "m1", name: "Flute (Karplus-Strong)", fit: { distance: 6.2, parts: { colour: 3 } }, lineage: { op: "matched", parents: [] } }], [], "Flute");
    expect($("labMatches").children.length).toBe(1);
    expect(document.querySelector(".mtf-msg").textContent).toMatch(/Made 1 sound from Flute · in the Lab · route private/);
  });

  it("opens a Fieldwork study as a sound on the bench, and matches it on the engines in a worker", async () => {
    await page.openFile({ name: "choir.study.json", text: async () => JSON.stringify(sample) });
    expect(page.sound().engine).toBe("study");
    expect(page.study().name).toBe("Clair, Air Choir");
    expect($("labMatchStudy").disabled).toBe(false);
    $("labMatchStudy").click();
    const msg = lastWorker.got[0].matchStudy;
    expect(msg.study.name).toBe("Clair, Air Choir");
    expect(msg.sources.every((s) => s.route === "open")).toBe(true);
    lastWorker.answer({ note: null });
    lastWorker.answer({ matched: [{ ...karplus, id: "m2", name: "Clair, Air Choir (Karplus-Strong)", route: "open", lineage: { op: "matched", parents: [] } }], glimpsed: [] });
    expect(lastWorker.ended).toBe(true);
    expect($("labMatchStatus").textContent).toMatch(/^1 sound from Clair, Air Choir/);
  });

  it("builds a morph pair on one engine as a glide, plays it along the slider and makes the steps", async () => {
    press(card("labMatches"), "Morph from it");
    expect($("tab-morph").getAttribute("aria-selected")).toBe("true");
    press(card("labFamily", 2), "Morph to it");
    expect($("labMorphBuild").disabled).toBe(false);
    voice.length = 0;
    await page.lab.buildMorph();
    expect(page.lab.plan().kind).toBe("glide");
    expect(voice.at(-1).plan.kind).toBe("glide");
    const t = $("labMorphT");
    t.value = "0.5"; await t.oninput();
    expect(voice.at(-1)).toEqual({ t: 0.5 });
    expect($("labMorphOut").textContent).toBe("50%");
    const steps = page.lab.makeSteps();
    expect(steps.length).toBe(5);
    expect(steps.every((p) => p.lineage.op === "morphed")).toBe(true);
    expect($("labMorphCards").children.length).toBe(5);
    const point = page.lab.keepPoint();
    expect(point.name).toMatch(/50%$/);
    expect($("labMorphCards").children.length).toBe(6);
  });

  it("builds a pair across engines through a bridge made in the worker", async () => {
    page.lab.setMorph("b", fm);
    const built = page.lab.buildMorph();
    expect(lastWorker.got[0].bridge.to).toBe("fm");
    lastWorker.answer({ step: { evals: 3, best: 4 } });
    lastWorker.answer({ bridge: { ...fm, id: "br", name: "bridge", params: {} } });
    const plan = await built;
    expect(plan.kind).toBe("bridge");
    expect(voice.at(-1).plan.kind).toBe("bridge");
    await page.lab.stopMorph();
    expect(page.lab.plan()).toBeNull();
    expect(voice.at(-1).preset).toBeTruthy();
  });

  it("sends a sound to Menagerie, saves it as a file, and keeps it in this browser's library", async () => {
    const c = card("labFamily");
    press(c, "Continue with Menagerie");
    expect(opened.at(-1)).toMatch(/\/menagerie\/#handoff=/);
    press(c, "Save as a file");
    expect(saves.at(-1).name).toMatch(/\.preset\.json$/);
    expect(JSON.parse(saves.at(-1).data).format).toBe("menagerie-preset");
    press(c, "Keep");
    await tick(0);
    expect(kept[0]).toMatchObject({ kind: "preset", format: "menagerie-preset" });
    expect(kept[0].facets.madeIn).toBe("lab");
    expect(document.querySelector(".mtf-msg").textContent).toMatch(/Kept .* in this browser's library · a Menagerie sound/);
  });

  it("says plainly what a file it can't read is, and changes nothing", async () => {
    const before = page.sound();
    await page.openFile({ name: "notes.json", text: async () => '{"hello":1}' });
    expect(page.sound()).toBe(before);
    expect(document.querySelector(".mtf-msg").textContent).toMatch(/isn't a Menagerie sound or a Fieldwork study .* nothing changed/);
  });
});
