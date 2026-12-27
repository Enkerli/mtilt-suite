// @vitest-environment happy-dom
// SPDX-License-Identifier: CC0-1.0
// Fieldwork's page in the plugin, as the shell sees it: it asks for the session, opens the sample study when there
// is none, plays it at once (Hear a phrase, the keys), says plainly that the study has no source recording, and
// carries the Sound lab: a sound from Menagerie becomes a parent to breed from, and results leave as files or
// library items in the shell's words (core/FieldworkCore.hpp, LibraryMessages.hpp).
import { describe, it, expect, beforeAll, vi } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "../../..");
const sent = [];
let page = null;
const wire = () => sent.map((s) => JSON.parse(s.slice(8)));
const $ = (id) => document.getElementById(id);
const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));
const karplus = { format: "menagerie-preset", v: 1, id: "kp-1", name: "Nylon pluck", engine: "karplus", params: { t60: 2 }, route: "private", sources: [], level: -3 };

// The shell's answer to the page's look for copies other pieces left in the library (packages/ui/handoff.js,
// asked once the session is in): none here.
const answerHandoffs = (s) => {
  const m = JSON.parse(s.slice(8));
  if (m.id === "enkerliLibraryList" && m.payload?.formats?.includes("mtilt-handoff")) setTimeout(() => window.__ENKERLI__.receive("enkerliLibrary", { dir: "/lib", items: [] }), 0);
};

beforeAll(async () => {
  const html = readFileSync(join(root, "apps/fieldwork/index.html"), "utf8");
  document.body.innerHTML = html.slice(html.indexOf("<body>") + 6, html.indexOf("</body>")).replace(/<script[\s\S]*?<\/script>/g, "");
  window.__ENKERLI__ = { post: (s) => { sent.push(s); answerHandoffs(s); } };
  await import("./main.mjs");
  page = window.__FIELDWORK_PAGE__;
});

describe("Fieldwork's page in the plugin", () => {
  it("asks for the session first and opens nothing on its own", () => {
    expect(wire().map((m) => m.id)).toEqual(["fieldworkHello"]);
    expect(page.study()).toBeNull();
    expect(document.querySelector(".mtf").dataset.context).toBe("shell");
  });

  it("opens the sample study, a solo violin, when the session has none: slurred, Hear a phrase enabled, no source said plainly", async () => {
    window.__ENKERLI__.receive("fieldworkSession", { study: null, settings: { brightness: 0 } });
    await tick(10);
    expect(page.study().name).toBe("VSCO Solo Violin");
    expect(document.querySelector(".mtf-cur-label").textContent).toBe("VSCO Solo Violin");
    expect(document.querySelector(".mtf-cur-detail").textContent).toBe("113 notes · G3–C7");
    // legato on, and the learned vibrato in the study the voice plays
    expect($("legato").checked).toBe(true);
    expect(wire().find((m) => m.id === "fieldworkLegato")?.payload).toEqual({ on: true });
    expect(page.study().vibrato.rate).toBeGreaterThan(4);
    expect(document.querySelector(".mtf-dot").hidden).toBe(true);
    expect($("hearPhrase").disabled).toBe(false);
    expect($("noSource").hidden).toBe(false);
    expect($("noSource").textContent).toMatch(/This study has no source recording/);
    expect($("hearSource").hidden).toBe(true);
    expect($("hearStudy").hidden).toBe(true);
    // the study went to the C++ voice
    expect(wire().some((m) => m.id === "fieldworkStudy")).toBe(true);
    // the open route, beside the source, with where it was learned from and whom it credits
    expect($("sourceRoute").textContent).toBe("open");
    expect($("sourceLine").textContent).toMatch(/^learned from LLVln_ArcoVib_A3_f\.wav, .* and 28 more$/);
    expect($("credits").textContent).toMatch(/^Credit: VS Chamber Orchestra: Community Edition \(Versilian Studios\)/);
  });

  it("says where sound comes from as far as it can tell, the shell's way", () => {
    const items = [...document.querySelectorAll(".mtf-status .it")].map((n) => n.textContent);
    expect(items).toEqual(["InputHost MIDI", "OutputHost audio"]);
  });

  it("plays a phrase on the study's own clock, and the keys", async () => {
    sent.length = 0;
    $("hearPhrase").click();
    await tick(5);
    const ids = wire().map((m) => m.id);
    expect(ids).toEqual(["fieldworkStop", "fieldworkSchedule"]);
    const events = wire()[1].payload.events;
    expect(events.filter((e) => e.bytes[0] === 0x90).length).toBe(8);
    // slurred: CC68 on before every note after the first
    expect(events.filter((e) => e.bytes[0] === 0xb0 && e.bytes[1] === 68 && e.bytes[2] === 127).length).toBe(7);
    sent.length = 0;
    const key = $("keys").querySelector('[data-n="60"]');
    await key.onpointerdown({});
    expect(wire().at(-1)).toEqual({ id: "fieldworkMidi", payload: { bytes: [0x90, 60, 100] } });
    key.onpointerup();
    expect(wire().at(-1)).toEqual({ id: "fieldworkMidi", payload: { bytes: [0x80, 60, 0] } });
  });

  it("names its two star scales apart, and asks about closeness only when a source is here", () => {
    const close = $("rateClose"), sound = $("rateSound");
    expect(close.getAttribute("role")).toBe("group");
    expect(sound.getAttribute("role")).toBe("group");
    expect(close.getAttribute("aria-label")).not.toBe(sound.getAttribute("aria-label"));
    expect(close.hidden).toBe(true);
    expect(sound.querySelectorAll("button").length).toBe(5);
    expect(sound.querySelector("button").getAttribute("aria-label")).toBe("1 of 5");
  });

  it("shows a changed dot once a control moves, and sends it", async () => {
    sent.length = 0;
    const b = $("ctl-brightness");
    b.value = "0.4"; await b.oninput();
    expect(document.querySelector(".mtf-dot").hidden).toBe(false);
    expect(wire().at(-1)).toEqual({ id: "fieldworkControl", payload: { name: "brightness", value: 0.4 } });
    expect(b.getAttribute("aria-valuetext")).toBe("+0.40");
  });

  it("opening a Menagerie sound as a study says what it is and changes nothing", async () => {
    const before = page.study();
    await page.openFile({ name: "nylon.preset.json" }, JSON.stringify(karplus));
    expect(page.study()).toBe(before);
    expect(document.querySelector(".mtf-msg").textContent).toMatch(/nylon\.preset\.json is a Menagerie sound, not a study · nothing changed/);
    expect(document.querySelector(".mtf-actions button").textContent).toBe("Breed from it in the Sound lab");
    await page.openFile({ name: "notes.json" }, '{"hello":1}');
    expect(document.querySelector(".mtf-msg").textContent).toMatch(/isn't a Fieldwork study .* nothing changed/);
  });

  it("keeps the study in the suite library for Menagerie, through Continue with… (decision 16)", async () => {
    sent.length = 0;
    document.querySelector(".mtf-cont > button").click();
    const first = document.querySelector(".mtf-menu button");
    expect(first.textContent).toMatch(/Keep this study for Menagerie/);
    first.click();
    await tick(5);
    const save = wire().find((m) => m.id === "enkerliLibrarySave");
    const item = JSON.parse(save.payload.text);
    expect(item).toMatchObject({ format: "mtilt-handoff", app: "fieldwork", facets: { handoffTo: "menagerie", carries: "fieldwork-study" } });
    expect(item.payload.filename).toBe("vsco-solo-violin.study.json");
    expect(JSON.parse(item.payload.text).format).toBe("fieldwork-study");
    window.__ENKERLI__.receive("enkerliLibrarySaved", { file: save.payload.file, ok: true });
    await tick(5);
    expect(document.querySelector(".mtf-msg").textContent).toMatch(/Menagerie offers it when it next opens/);
  });

  it("receives a sound from Menagerie as the parent to breed from, in the Sound lab", () => {
    const p = page.lab.receive(karplus, { from: "Menagerie", arrival: true });
    expect(p.engine).toBe("karplus");
    expect($("tab-lab").getAttribute("aria-selected")).toBe("true");
    expect($("panel-lab").hidden).toBe(false);
    const arrival = document.querySelector(".mtf-arrival");
    expect(arrival.textContent).toMatch(/From Menagerie: Nylon pluck · a sound on/);
    expect($("labParent").textContent).toMatch(/Parent: Nylon pluck/);
    // the plugin can't play Menagerie's engines: it says so, and Hear it is greyed out with a reason
    expect($("labHearing").textContent).toMatch(/can't be heard/);
    const breed = [...arrival.querySelectorAll("button")].find((b) => b.textContent === "Breed from it");
    breed.click();
    expect(page.lab.family().length).toBe(6);
    expect($("labFamily").children.length).toBe(6);
    expect($("labFamily").querySelector("button").disabled).toBe(true);
  });

  it("breeds a generation from the stars (rated with keys or taps)", () => {
    const g = $("labFamily").children[1].querySelector(".stars");
    expect(g.getAttribute("role")).toBe("group");
    expect(g.getAttribute("aria-label")).toMatch(/^Stars for /);
    g.querySelectorAll("button")[4].click();
    page.lab.rate(2, 4);
    expect(page.lab.family()[1].stars).toBe(5);
    const liked = page.lab.family()[1].preset;
    const next = page.lab.nextGeneration({ seed: 3 });
    expect(next.length).toBe(6);
    expect(page.lab.generation()).toBe(1);
    expect(next[0].preset).toBe(liked);   // the favourite stays, unchanged
    expect(next.slice(2).every(({ preset: p }) => p.engine === "karplus" && ["bred", "mutated"].includes(p.lineage.op))).toBe(true);
  });

  it("sends a result to Menagerie as a file, and keeps one in the suite library", async () => {
    sent.length = 0;
    const card = $("labFamily").children[0];
    [...card.querySelectorAll("button")].find((b) => b.textContent === "Continue with Menagerie").click();
    const save = wire().find((m) => m.id === "enkerliSaveFile");
    expect(save.payload.name).toMatch(/\.preset\.json$/);
    expect(JSON.parse(atob(save.payload.b64)).format).toBe("menagerie-preset");
    sent.length = 0;
    [...card.querySelectorAll("button")].find((b) => b.textContent === "Save in your library").click();
    await tick(0);
    const lib = wire().find((m) => m.id === "enkerliLibrarySave");
    const item = JSON.parse(lib.payload.text);
    expect(item).toMatchObject({ envelope: "enkerli-library-item", kind: "preset", format: "menagerie-preset" });
    expect(item.facets.madeIn).toBe("fieldwork");
    window.__ENKERLI__.receive("enkerliLibrarySaved", { file: lib.payload.file, ok: true });
    await tick(5);
    expect(document.querySelector(".mtf-msg").textContent).toMatch(/Saved .* in the suite library · a Menagerie sound/);
  });

  it("breeds from the study itself, and applies a member's settings to the study with Undo", () => {
    $("labFromStudy").click();
    const fam = page.lab.family();
    expect(fam.length).toBe(6);
    expect(fam.every((f) => f.preset.engine === "study")).toBe(true);
    expect(fam[0].preset.route).toBe("open");
    sent.length = 0;
    const apply = [...$("labFamily").children[3].querySelectorAll("button")].find((b) => b.textContent === "Apply to the study");
    apply.click();
    expect(wire().filter((m) => m.id === "fieldworkControl").length).toBe(6);
    expect(document.querySelector(".mtf-msg").textContent).toMatch(/Applied .* settings to VSCO Solo Violin/);
    const undo = document.querySelector(".mtf-actions button");
    expect(undo.textContent).toBe("Undo");
    undo.click();
    expect(Number($("ctl-brightness").value)).toBeCloseTo(0.4, 5);
  });

  it("keeps the study in the suite library, in the word for anything kept", async () => {
    expect($("keepLibrary").hidden).toBe(false);
    expect($("keepLibrary").textContent).toBe("Keep the study in the suite library");
    sent.length = 0;
    $("keepLibrary").click();
    await tick(0);
    const lib = wire().find((m) => m.id === "enkerliLibrarySave");
    expect(JSON.parse(lib.payload.text)).toMatchObject({ envelope: "enkerli-library-item", format: "fieldwork-study" });
    window.__ENKERLI__.receive("enkerliLibrarySaved", { file: lib.payload.file, ok: true });
    await tick(5);
    expect(document.querySelector(".mtf-msg").textContent).toMatch(/^Kept VSCO Solo Violin in the suite library as .* · a study, route open$/);
  });
  it("asks twice before Start over clears the study, and the ask times out", async () => {
    vi.useFakeTimers();
    try {
      $("startOver").click();
      expect(page.study().name).toBe("VSCO Solo Violin");   // armed, nothing cleared
      expect($("startOver").textContent).toBe("Press again to start over");
      expect(document.querySelector(".mtf-msg").textContent).toMatch(/Press Start over again within 4 seconds to clear VSCO Solo Violin/);
      vi.advanceTimersByTime(4100);
      expect($("startOver").textContent).toBe("Start over");
      expect(page.study().name).toBe("VSCO Solo Violin");
      $("startOver").click(); $("startOver").click();
    } finally { vi.useRealTimers(); }
    expect(page.study()).toBeNull();
    expect($("hearPhrase").disabled).toBe(true);
    expect($("startOver").textContent).toBe("Start over");
    expect(document.querySelector(".mtf-msg").textContent).toMatch(/^Cleared VSCO Solo Violin · bring a sound, or open the sample study/);   // just kept: no changes lost
    const again = [...document.querySelectorAll(".mtf-actions button")].find((b) => b.textContent === "Open the sample study");
    again.click();
    await tick(10);
    expect(page.study().name).toBe("VSCO Solo Violin");
    expect($("hearPhrase").disabled).toBe(false);
  });
});
