// @vitest-environment happy-dom
// SPDX-License-Identifier: CC0-1.0
// Fieldwork's page on the site (apps/fieldwork), with the browser's parts stubbed: a sound handed over from
// Menagerie opens the Sound lab on it (and the sample study opens beside it), results can be heard here, and the
// matcher's results come back as cards. What the page says about its input and output is the browser's.
import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { stash } from "../../../packages/ui/handoff.js";

const root = join(import.meta.dirname, "../../..");
const $ = (id) => document.getElementById(id);
const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));
const sample = JSON.parse(readFileSync(join(root, "packages/fieldwork/examples/clair-air-choir.study.json"), "utf8"));
const karplus = { format: "menagerie-preset", v: 1, id: "kp-2", name: "Nylon pluck", engine: "karplus", params: { t60: 2 }, route: "private", sources: [], level: -3 };
const voice = [], labVoice = [], saves = [], kept = [];
let page = null, lastWorker = null;

class FakeWorker {
  constructor() { lastWorker = this; this.got = []; }
  postMessage(m) { this.got.push(m); }
  answer(m) { this.onmessage?.({ data: m }); }
  terminate() { this.ended = true; }
}

beforeAll(async () => {
  globalThis.AudioContext = class { constructor() { this.state = "running"; this.sampleRate = 48000; } async resume() {} };
  const html = readFileSync(join(root, "apps/fieldwork/index.html"), "utf8");
  document.body.innerHTML = html.slice(html.indexOf("<body>") + 6, html.indexOf("</body>")).replace(/<script[\s\S]*?<\/script>/g, "");
  const r = stash("fieldwork", { from: "menagerie", kind: "menagerie-preset", name: "Nylon pluck", filename: "nylon-pluck.preset.json", mime: "application/json", text: JSON.stringify(karplus) });
  expect(r.ok).toBe(true);
  window.location.hash = `#handoff=${r.id}`;
  const { startPage } = await import("../../../apps/fieldwork/page.mjs");
  page = startPage({
    async makeVoice() { return { post: (m) => voice.push(m) }; },
    async sampleStudy() { return structuredClone(sample); },
    save: (name, data, type) => saves.push({ name, data, type }),
    canProbe: true,
    lab: { worker: () => new FakeWorker(), async makeVoice() { return { post: (m) => labVoice.push(m) }; }, keepPreset: async (item) => { kept.push(item); return { ok: true, where: "this browser's library" }; } },
  });
  await page.ready;
});

describe("Fieldwork's page on the site", () => {
  it("opens on what Menagerie handed over: the Sound lab with the sound as the parent, the sample study beside it", () => {
    expect(document.querySelector(".mtf-arrival").textContent).toMatch(/From Menagerie: Nylon pluck · a sound on .* · route private/);
    expect($("panel-lab").hidden).toBe(false);
    expect(page.lab.parent().name).toBe("Nylon pluck");
    expect(page.study().name).toBe("Clair, Air Choir");
    expect(document.querySelector(".mtf").dataset.context).toBe("site");
    // the handoff was taken once: the address no longer carries it
    expect(window.location.hash).toBe("");
  });

  it("says the browser's input and output", () => {
    const items = [...document.querySelectorAll(".mtf-status .it")].map((n) => n.textContent);
    expect(items).toEqual(["InputSample study", "OutputThis browser"]);
  });

  it("keeps probe setup folded until chosen, with a one-note input check before the sweep", () => {
    expect($("probeBox").hidden).toBe(false);
    expect($("probeBox").open).toBe(false);
    expect($("inputCheck").disabled).toBe(true);
    expect($("inputLevel")).not.toBeNull();
  });

  it("hears a result here, on Menagerie's engines", async () => {
    page.lab.startFamily(undefined, { seed: 5 });
    const hear = $("labFamily").querySelector("button");
    expect(hear.textContent).toBe("Hear it");
    expect(hear.disabled).toBe(false);
    hear.click();
    await tick(5);
    expect(labVoice.map((m) => Object.keys(m)[0])).toEqual(["stop", "preset", "schedule"]);
    expect(labVoice[1].preset.engine).toBe("karplus");
  });

  it("matches the open study on the engines in a worker, and shows the closest as cards", () => {
    $("labMatchStudy").click();
    const msg = lastWorker.got[0].matchStudy;
    expect(msg.study.name).toBe("Clair, Air Choir");
    expect(msg.sources.every((s) => s.route === "open")).toBe(true);
    expect($("labCancel").hidden).toBe(false);
    lastWorker.answer({ note: null });
    lastWorker.answer({ step: { evals: 1, best: 9 } });
    const matched = [{ ...karplus, id: "m1", name: "Clair, Air Choir (Karplus-Strong)", route: "open", fit: { distance: 6.2, parts: { colour: 3 } }, lineage: { op: "matched", parents: [] } }];
    lastWorker.answer({ matched, glimpsed: [] });
    expect(lastWorker.ended).toBe(true);
    expect($("labMatches").children.length).toBe(1);
    expect($("labMatchStatus").textContent).toMatch(/^1 sound from Clair, Air Choir/);
    expect(document.querySelector(".mtf-msg").textContent).toMatch(/Made 1 sound from Clair, Air Choir · in the Sound lab · route open/);
  });

  it("keeps a result in this browser's library", async () => {
    const card = $("labMatches").children[0];
    [...card.querySelectorAll("button")].find((b) => b.textContent === "Save in your library").click();
    await tick(0);
    expect(kept[0]).toMatchObject({ kind: "preset", format: "menagerie-preset", title: "Clair, Air Choir (Karplus-Strong)" });
    expect(document.querySelector(".mtf-msg").textContent).toMatch(/Saved .* in this browser's library/);
  });

  it("exports the study with its route said at export", () => {
    $("saveStudy").click();
    expect(saves.at(-1).name).toBe("clair-air-choir.study.json");
    expect(document.querySelector(".mtf-msg").textContent).toMatch(/Exported Clair, Air Choir as clair-air-choir.study.json · route open/);
  });
});
