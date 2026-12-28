// @vitest-environment happy-dom
// SPDX-License-Identifier: CC0-1.0
// Fieldwork's page on the site (apps/fieldwork), with the browser's parts stubbed: the sample study opens, the page
// says the browser's input and output, keeps probe setup folded, exports the study with its route, and opens a copy
// of the study in the Lab, where sounds are made from it (Fieldwork's Sound lab moved there on 2026-12-27).
import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "../../..");
const $ = (id) => document.getElementById(id);
const sample = JSON.parse(readFileSync(join(root, "packages/fieldwork/examples/clair-air-choir.study.json"), "utf8"));
const voice = [], saves = [], opened = [];
let page = null;

beforeAll(async () => {
  globalThis.AudioContext = class { constructor() { this.state = "running"; this.sampleRate = 48000; } async resume() {} };
  window.open = (url) => { opened.push(url); return {}; };
  const html = readFileSync(join(root, "apps/fieldwork/index.html"), "utf8");
  document.body.innerHTML = html.slice(html.indexOf("<body>") + 6, html.indexOf("</body>")).replace(/<script[\s\S]*?<\/script>/g, "");
  const { startPage } = await import("../../../apps/fieldwork/page.mjs");
  page = startPage({
    async makeVoice() { return { post: (m) => voice.push(m) }; },
    async sampleStudy() { return structuredClone(sample); },
    save: (name, data, type) => saves.push({ name, data, type }),
    canProbe: true,
  });
  await page.ready;
});

describe("Fieldwork's page on the site", () => {
  it("opens the sample study, on the site", () => {
    expect(page.study().name).toBe("Clair, Air Choir");
    expect(document.querySelector(".mtf").dataset.context).toBe("site");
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

  it("opens a copy of the study in the Lab, the study staying here", () => {
    document.querySelector(".mtf-cont > button").click();
    const toLab = [...document.querySelectorAll(".mtf-menu button")].find((b) => /Make sounds from this study in the Lab/.test(b.textContent));
    expect(toLab).toBeTruthy();
    toLab.click();
    expect(opened.at(-1)).toMatch(/\/lab\/#handoff=/);
    const id = /handoff=([a-z0-9]+)/.exec(opened.at(-1))[1];
    const rec = JSON.parse(localStorage.getItem(`mtilt:handoff:${id}`));
    expect(rec).toMatchObject({ to: "lab", from: "fieldwork", kind: "fieldwork-study", name: "Clair, Air Choir" });
    expect(page.study().name).toBe("Clair, Air Choir");
  });

  it("exports the study with its route said at export", () => {
    $("saveStudy").click();
    expect(saves.at(-1).name).toBe("clair-air-choir.study.json");
    expect(document.querySelector(".mtf-msg").textContent).toMatch(/Exported Clair, Air Choir as clair-air-choir.study.json · route open/);
  });
});
