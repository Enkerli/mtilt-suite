// @vitest-environment happy-dom
// SPDX-License-Identifier: CC0-1.0
// The Lab's page in the plugin, as the shell sees it: it asks for Menagerie's session, puts the sound the project
// kept on the bench, speaks Menagerie's voice messages to the C++ (menagerie-dpf/core/MenagerieCore.hpp), plays a
// morph pair there, and keeps sounds in the suite library and saves files in the shell's words.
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

beforeAll(async () => {
  const html = readFileSync(join(root, "apps/lab/index.html"), "utf8");
  document.body.innerHTML = html.slice(html.indexOf("<body>") + 6, html.indexOf("</body>")).replace(/<script[\s\S]*?<\/script>/g, "");
  window.__ENKERLI__ = { post: (s) => sent.push(s) };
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
    expect(wire().length).toBe(0);
    const items = [...document.querySelectorAll(".mtf-status .it")].map((n) => n.textContent);
    expect(items).toEqual(["InputHost MIDI", "OutputHost audio"]);
  });

  it("plays a phrase and the keys through Menagerie's C++", async () => {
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
    const save = wire().find((m) => m.id === "enkerliSaveFile");
    expect(save.payload.name).toMatch(/\.preset\.json$/);
    expect(document.querySelector(".mtf-msg").textContent).toMatch(/open it in Menagerie/);
  });
});
