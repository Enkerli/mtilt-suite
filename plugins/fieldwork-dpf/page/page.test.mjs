// @vitest-environment happy-dom
// SPDX-License-Identifier: CC0-1.0
// Fieldwork's page in the plugin, as the shell sees it: it asks for the session, opens the sample study when there
// is none, plays it at once (Hear a phrase, the keys), says plainly that the study has no source recording, and
// hands the study on as files in the shell's words (core/FieldworkCore.hpp, LibraryMessages.hpp): to Menagerie,
// and to the Lab, where sounds are made from it (since 2026-12-27; Fieldwork's Sound lab moved there).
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
  const html = readFileSync(join(root, "apps/fieldwork/index.html"), "utf8");
  document.body.innerHTML = html.slice(html.indexOf("<body>") + 6, html.indexOf("</body>")).replace(/<script[\s\S]*?<\/script>/g, "");
  window.__ENKERLI__ = { post: (s) => sent.push(s) };
  await import("./main.mjs");
  page = window.__FIELDWORK_PAGE__;
});

describe("Fieldwork's page in the plugin", () => {
  it("asks for the session first and opens nothing on its own", () => {
    expect(wire().map((m) => m.id)).toEqual(["fieldworkHello"]);
    expect(page.study()).toBeNull();
    expect(document.querySelector(".mtf").dataset.context).toBe("shell");
  });

  it("opens the sample study when the session has none, with Hear a phrase enabled and no source said plainly", async () => {
    window.__ENKERLI__.receive("fieldworkSession", { study: null, settings: { brightness: 0 } });
    await tick(10);
    expect(page.study().name).toBe("Clair, Air Choir");
    expect(document.querySelector(".mtf-cur-label").textContent).toBe("Clair, Air Choir");
    expect(document.querySelector(".mtf-cur-detail").textContent).toBe("29 notes · C2–C6");
    expect(document.querySelector(".mtf-dot").hidden).toBe(true);
    expect($("hearPhrase").disabled).toBe(false);
    expect($("noSource").hidden).toBe(false);
    expect($("noSource").textContent).toMatch(/This study has no source recording/);
    expect($("hearSource").hidden).toBe(true);
    expect($("hearStudy").hidden).toBe(true);
    // the study went to the C++ voice
    expect(wire().some((m) => m.id === "fieldworkStudy")).toBe(true);
    // the open route, beside the source
    expect($("sourceRoute").textContent).toBe("open");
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
    expect(document.querySelector(".mtf-msg").textContent).toMatch(/nylon\.preset\.json is a Menagerie sound, not a study · nothing changed · the Lab breeds from sounds/);
    expect(document.querySelector(".mtf-actions button")).toBeNull();
    await page.openFile({ name: "notes.json" }, '{"hello":1}');
    expect(document.querySelector(".mtf-msg").textContent).toMatch(/isn't a Fieldwork study .* nothing changed/);
  });

  it("hands the study to Menagerie as a file here, through Continue with…", async () => {
    sent.length = 0;
    document.querySelector(".mtf-cont > button").click();
    const first = document.querySelector(".mtf-menu button");
    expect(first.textContent).toMatch(/Save this study for Menagerie/);
    first.click();
    await tick(5);
    const save = wire().find((m) => m.id === "enkerliSaveFile");
    expect(save.payload.name).toBe("clair-air-choir.study.json");
    expect(JSON.parse(atob(save.payload.b64)).format).toBe("fieldwork-study");
    expect(document.querySelector(".mtf-msg").textContent).toMatch(/open it in Menagerie/);
  });

  it("hands the study to the Lab as a file here, to make sounds from", async () => {
    sent.length = 0;
    document.querySelector(".mtf-cont > button").click();
    const toLab = [...document.querySelectorAll(".mtf-menu button")].find((b) => /Save this study for the Lab/.test(b.textContent));
    expect(toLab).toBeTruthy();
    toLab.click();
    await tick(5);
    const save = wire().find((m) => m.id === "enkerliSaveFile");
    expect(save.payload.name).toBe("clair-air-choir.study.json");
    expect(JSON.parse(atob(save.payload.b64)).format).toBe("fieldwork-study");
    expect(document.querySelector(".mtf-msg").textContent).toMatch(/open it in Lab/);
  });

  it("has no Sound lab of its own any more", () => {
    expect($("tab-lab")).toBeNull();
    expect($("panel-lab")).toBeNull();
    expect(page.lab).toBeUndefined();
  });

  it("clears the study on Start over, with Undo", () => {
    $("startOver").click();
    expect(page.study()).toBeNull();
    expect($("hearPhrase").disabled).toBe(true);
    expect(document.querySelector(".mtf-msg").textContent).toMatch(/Cleared Clair, Air Choir, with changes not saved/);
    document.querySelector(".mtf-actions button").click();
    expect(page.study().name).toBe("Clair, Air Choir");
    expect($("hearPhrase").disabled).toBe(false);
  });
});
