// @vitest-environment happy-dom
// SPDX-License-Identifier: CC0-1.0
// The Lab's page in the plugin, as the shell sees it: it asks for Menagerie's session, puts the sound the project
// kept on the bench, speaks Menagerie's voice messages to the C++ (menagerie-dpf/core/MenagerieCore.hpp), plays a
// morph pair there, keeps sounds in the suite library, leaves copies there for Menagerie (decision 16), and offers
// what Fieldwork left for it.
import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "../../..");
const sent = [];
let page = null;
const wire = () => sent.map((s) => JSON.parse(s.slice(8)));
const $ = (id) => document.getElementById(id);
const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));
const karplus = { format: "menagerie-preset", v: 1, id: "kp-1", name: "Nylon pluck", engine: "karplus", params: { t60: 2 }, route: "private", sources: [], level: -3 };
const study = JSON.parse(readFileSync(join(root, "packages/fieldwork/examples/clair-air-choir.study.json"), "utf8"));
// the suite library as the shell answers it: one copy Fieldwork left for the Lab
const waiting = { envelope: "enkerli-library-item", envelopeVersion: 1, id: "h1", kind: "patch", format: "mtilt-handoff", formatVersion: 1, title: "Clair, Air Choir",
  app: "fieldwork", savedAt: "2026-12-27T19:00:00Z", facets: { handoffTo: "lab", handoffFrom: "fieldwork", carries: "fieldwork-study", localOnly: true },
  payload: { to: "lab", from: "fieldwork", kind: "fieldwork-study", name: "Clair, Air Choir", filename: "air-choir.study.json", mime: "application/json", text: JSON.stringify(study) } };
const answerLibrary = (s) => {
  const m = JSON.parse(s.slice(8));
  if (m.id === "enkerliLibraryList" && m.payload?.formats?.includes("mtilt-handoff"))
    setTimeout(() => window.__ENKERLI__.receive("enkerliLibrary", { dir: "/lib", items: [{ file: "h1.json", id: "h1", kind: waiting.kind, format: "mtilt-handoff", title: waiting.title, savedAt: waiting.savedAt, app: "fieldwork", facets: waiting.facets }] }), 0);
  if (m.id === "enkerliLibraryLoad") setTimeout(() => window.__ENKERLI__.receive("enkerliLibraryItem", { file: m.payload.file, text: JSON.stringify(waiting) }), 0);
  if (m.id === "enkerliLibraryChange") setTimeout(() => window.__ENKERLI__.receive("enkerliLibraryChanged", { ok: true }), 0);
};

beforeAll(async () => {
  const html = readFileSync(join(root, "apps/lab/index.html"), "utf8");
  document.body.innerHTML = html.slice(html.indexOf("<body>") + 6, html.indexOf("</body>")).replace(/<script[\s\S]*?<\/script>/g, "");
  window.__ENKERLI__ = { post: (s) => { sent.push(s); answerLibrary(s); } };
  await import("./main.mjs");
  page = window.__LAB_PAGE__;
});

describe("the Lab's page in the plugin", () => {
  it("asks for the session first, in the shell's frame", () => {
    expect(wire().map((m) => m.id)).toEqual(["menagerieHello"]);
    expect(document.querySelector(".mtf").dataset.context).toBe("shell");
    expect(page.sound()).toBeNull();
    expect($("hearPhrase").disabled).toBe(true);
  });

  it("puts the sound the project kept on the bench, without sending it back", async () => {
    sent.length = 0;
    window.__ENKERLI__.receive("menagerieSession", { preset: JSON.stringify(karplus), session: {} });
    await tick(0);
    expect(page.sound().name).toBe("Nylon pluck");
    expect(document.querySelector(".mtf-cur-label").textContent).toBe("Nylon pluck");
    // nothing goes back to the voice; the page only looks in the library for copies left for it
    expect(wire().map((m) => m.id)).toEqual(["enkerliLibraryList"]);
    const items = [...document.querySelectorAll(".mtf-status .it")].map((n) => n.textContent);
    expect(items).toEqual(["InputHost MIDI", "OutputHost audio"]);
  });

  it("offers what Fieldwork left for it in the library, and opens it as a sound on the bench", async () => {
    await tick(5);
    expect(document.querySelector(".mtf-msg").textContent).toMatch(/Fieldwork left Clair, Air Choir for Lab in the library/);
    const open = [...document.querySelectorAll(".mtf-actions button")].find((b) => b.textContent === "Open it");
    open.click();
    await tick(10);
    expect(page.study().name).toBe("Clair, Air Choir");
    expect(page.sound().engine).toBe("study");
    page.bench(karplus, "a test", { toVoice: false });
  });

  it("plays a phrase and the keys through Menagerie's C++", async () => {
    sent.length = 0;
    $("hearPhrase").click();
    await tick(5);
    expect(wire().map((m) => m.id)).toEqual(["menagerieStop", "menageriePreset", "menagerieSchedule"]);
    expect(wire()[1].payload.preset.engine).toBe("karplus");
    sent.length = 0;
    const key = $("keys").querySelector('[data-n="64"]');
    await key.onpointerdown({});
    expect(wire().at(-1)).toEqual({ id: "menagerieMidi", payload: { bytes: [0x90, 64, 100] } });
    key.onpointerup();
  });

  it("plays a morph pair there, and moves it", async () => {
    page.lab.startFamily(page.sound(), { seed: 2 });
    page.lab.setMorph("a", page.lab.family()[0].preset);
    page.lab.setMorph("b", page.lab.family()[3].preset);
    sent.length = 0;
    await page.lab.buildMorph();
    expect(wire().at(-1).id).toBe("menagerieMorph");
    expect(wire().at(-1).payload.plan.kind).toBe("glide");
    const t = $("labMorphT"); t.value = "0.25"; await t.oninput();
    expect(wire().at(-1)).toEqual({ id: "menagerieT", payload: { t: 0.25 } });
  });

  it("keeps a sound in the suite library and saves one through the shell's dialog", async () => {
    sent.length = 0;
    const c = $("labFamily").children[0];
    [...c.querySelectorAll("button")].find((b) => b.textContent === "Keep").click();
    await tick(0);
    const lib = wire().find((m) => m.id === "enkerliLibrarySave");
    const item = JSON.parse(lib.payload.text);
    expect(item).toMatchObject({ envelope: "enkerli-library-item", kind: "preset", format: "menagerie-preset" });
    expect(item.facets.madeIn).toBe("lab");
    window.__ENKERLI__.receive("enkerliLibrarySaved", { file: lib.payload.file, ok: true });
    await tick(5);
    expect(document.querySelector(".mtf-msg").textContent).toMatch(/Kept .* in the suite library · a Menagerie sound/);
    sent.length = 0;
    [...c.querySelectorAll("button")].find((b) => b.textContent === "Continue with Menagerie").click();
    await tick(0);
    const save = wire().find((m) => m.id === "enkerliLibrarySave");
    const carried = JSON.parse(save.payload.text);
    expect(carried).toMatchObject({ format: "mtilt-handoff", app: "lab", facets: { handoffTo: "menagerie", carries: "menagerie-preset" } });
    window.__ENKERLI__.receive("enkerliLibrarySaved", { file: save.payload.file, ok: true });
    await tick(5);
    expect(document.querySelector(".mtf-msg").textContent).toMatch(/Menagerie offers it when it next opens/);
  });
});
