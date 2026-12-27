// @vitest-environment jsdom
// SPDX-License-Identifier: CC0-1.0
// Swoop's page as a musicker meets it: pads from a chart, a ribbon held with the keyboard (and its MPE), a set
// changed on the PCS ring, the host's chords leading, the session kept; and Swoop's MPE heard through Menagerie's
// own player, as the plugin and the worklet play it.
import { describe, it, expect, beforeAll, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Player } from "../../packages/menagerie/src/player.js";
import { getEngine } from "../../packages/menagerie/src/engines/index.js";
import { playFor } from "../../packages/menagerie/src/play.js";

const html = readFileSync(join(import.meta.dirname, "index.html"), "utf8");
const body = html.slice(html.indexOf("<body>") + 6, html.indexOf("</body>")).replace(/<script[\s\S]*?<\/script>/g, "");
const $ = (s) => document.querySelector(s), id = (s) => document.getElementById(s);
const tick = (ms = 20) => new Promise((r) => setTimeout(r, ms));

let startPage, presetFor;
beforeAll(async () => {
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function () { this.open = true; };
    HTMLDialogElement.prototype.close = function () { this.open = false; };
  }
  ({ startPage, presetFor } = await import("./page.mjs"));
});

function rig(extra = {}) {
  const posted = { lead: [], pad: [] }, sent = [], kept = [], levels = [];
  const store = new Map();
  const env = {
    connect: async (part) => ({ post: (m) => posted[part].push(m) }),
    level: (part, v) => levels.push([part, v]),
    out: "host", send: (b) => sent.push(b), keep: (s) => kept.push(s),
    store: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) },
    ...extra,
  };
  return { env, posted, sent, kept, levels, store };
}
beforeEach(() => { document.head.innerHTML = ""; document.body.innerHTML = body; });

describe("Swoop's page", () => {
  it("shows a pad for each chord and four ribbons with the suite's sets", () => {
    const r = rig();
    startPage(r.env);
    expect([...document.querySelectorAll("nav button")].map((b) => b.firstChild.textContent)).toEqual(["Dm7", "G7", "Cmaj7", "A7"]);
    const heads = [...document.querySelectorAll("article .head")].map((h) => h.textContent);
    expect(heads[0]).toContain("Guides");
    expect(heads[0]).toContain("PCS 33");       // F and C: 32 + 1
    expect(heads[3]).toContain("→ G7");
    const notes = [...document.querySelectorAll("article")[0].querySelectorAll(".note")].map((n) => n.firstChild.textContent);
    expect(notes).toEqual(["F", "C", "F", "C"]);
  });

  it("plays a ribbon from the keyboard: MPE out, both sounds set up", async () => {
    const r = rig();
    const page = startPage(r.env);
    const surface = document.querySelectorAll(".surface")[0];
    surface.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
    await tick(30);
    expect(r.posted.lead[0].preset.engine).toBe("vector");
    expect(r.posted.pad[0].preset.engine).toBe("clair");
    expect(r.sent).toContainEqual([0xb0, 6, 15]);                       // the zone, out to the host
    const on = r.sent.find((b) => (b[0] & 0xf0) === 0x90);
    expect(on[0] & 15).toBeGreaterThanOrEqual(1);
    expect(r.posted.lead.some((m) => m.midi && (m.midi[0] & 0xf0) === 0x90)).toBe(true);
    surface.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
    await tick(80);
    expect(surface.getAttribute("aria-valuetext")).toMatch(/[A-G]/);
    expect(r.sent.some((b) => (b[0] & 0xf0) === 0xe0)).toBe(true);       // it glides: pitch bends
    surface.dispatchEvent(new KeyboardEvent("keyup", { key: " ", bubbles: true }));
    expect(page.state().held).toBe(0);
    expect(r.sent.at(-3)[0] & 0xf0).toBe(0x80);
  });

  it("sounds a pad (out too, with the pads included) and moves the ribbons", async () => {
    const r = rig();
    const page = startPage(r.env);
    await page.start();
    page.select(1);
    expect($("article .head").textContent).toContain("PCS 2080");         // G7's guides: F and B
    const ons = r.sent.filter((b) => (b[0] & 0xf0) === 0x90).map((b) => b[1]);
    expect(ons).toContain(43);                                             // the bass, G2
    expect(r.posted.pad.some((m) => m.midi && (m.midi[0] & 0xf0) === 0x90)).toBe(true);
  });

  it("changes a ribbon's set on the PCS ring, and keeps it with the session", async () => {
    const r = rig();
    const page = startPage(r.env);
    document.querySelectorAll("article .head")[1].click();
    expect(id("dialog").open).toBe(true);
    expect(id("ring").querySelector("svg")).not.toBeNull();
    const num = id("num");
    num.value = "2193"; num.dispatchEvent(new Event("input"));
    expect(id("notation").textContent).toContain("C · E · G · B");
    id("apply").click();
    expect(document.querySelectorAll("article .head")[1].textContent).toContain("PCS 2193");
    await tick(200);
    expect(r.kept.at(-1).edits[0].penta).toBe(2193);
    // a new page from the same store finds it again
    document.head.innerHTML = ""; document.body.innerHTML = body;
    const again = startPage(r.env);
    expect(again.state().edits[0].penta).toBe(2193);
  });

  it("follows the host's chords when asked", async () => {
    const r = rig({ hostChords: true });
    const page = startPage(r.env);
    page.heard({ mask: (1 << 7) | (1 << 11) | (1 << 2) | (1 << 5), bass: 7 });
    expect(page.state().live).toBeNull();                                   // not until asked
    expect(id("follow").hidden).toBe(false);
    id("follow").click();
    page.heard({ mask: (1 << 7) | (1 << 11) | (1 << 2) | (1 << 5), bass: 7 });
    expect(page.state().live).toBe("G7");
    expect($("nav .host").textContent).toContain("G7");
    expect(document.querySelector(".mtf-status").textContent).toContain("host's track");
    expect(document.querySelector(".mtf-cur-label").textContent).toContain("G7");
    expect(document.querySelectorAll("article .head")[3].textContent).toContain("→ Cmaj7");
  });

  it("sits in the suite's frame: its name, the chart, where sound goes, a take kept and handed on", async () => {
    const saved = [];
    const r = rig({ saveBytes: (n, b) => saved.push([n, b]) });
    const page = startPage(r.env);
    expect(document.querySelector(".mtf-head h1").textContent).toBe("Swoop");
    expect(document.querySelector(".mtf-head .k").textContent).toBe("Ribbon instrument · Play");
    expect(document.querySelector(".mtf-slot #chart")).not.toBeNull();
    expect(document.querySelector(".mtf-cur-label").textContent).toBe("Dm7 | G7 | Cmaj7 | A7");
    expect(document.querySelector(".mtf-status").textContent).toContain("Host 1–2");
    id("record").click();
    const surface = document.querySelectorAll(".surface")[1];
    surface.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
    await tick(40);
    surface.dispatchEvent(new KeyboardEvent("keyup", { key: " ", bubbles: true }));
    id("record").click();
    expect(document.querySelector(".mtf-msg").textContent).toMatch(/Kept a take of/);
    expect(document.querySelector(".mtf-cont").hidden).toBe(false);
    document.querySelector(".mtf-cont .es-btn").click();
    const first = document.querySelector(".mtf-menu button");
    expect(first.textContent).toContain("Save the take for Practice");   // a plugin saves a file for the other piece
    first.click();
    await tick(10);
    expect(saved[0][0]).toMatch(/^Swoop-.*\.mid$/);
    expect(String.fromCharCode(...saved[0][1].slice(0, 4))).toBe("MThd");
    page.panic();
  });

  it("reads a chart's chords from a MIDI file's markers", async () => {
    const { smf, marker } = await import("../../packages/swoop/src/index.js");
    const bytes = smf([[0, marker("Fm9")], [500, marker("B♭13")], [1000, marker("Chorus")], [1500, marker("Emaj9")]]);
    const r = rig({ openFile: async () => ({ name: "lead-sheet.mid", bytes }) });
    startPage(r.env);
    id("chart").click();
    id("open").click();
    await tick(30);
    expect($("dialog textarea").value).toBe("Fm9 | B♭13 | Emaj9");
    expect(id("msg").textContent).toContain("1 other markers left out");
    id("go").click();
    expect(document.querySelectorAll("nav button").length).toBe(3);
  });
});

describe("Swoop through Menagerie's player", () => {
  it("bends a held note in the suite's own voices", async () => {
    const r = rig();
    const page = startPage(r.env);
    const surface = document.querySelectorAll(".surface")[0];
    surface.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
    await tick(30);
    surface.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    await tick(120);
    const preset = presetFor("builtin:vector/Breathing reed");
    const p = new Player(getEngine(preset.engine), 48000, { play: playFor(preset) });
    p.setParams(preset.params);
    for (const m of r.posted.lead) if (m.midi) p.midi(m.midi);
    const out = new Float32Array(48000 * 0.3);
    p.render(out, 0, out.length);
    const rms = Math.sqrt(out.reduce((a, x) => a + x * x, 0) / out.length);
    expect(rms).toBeGreaterThan(0.001);
    page.panic();
  });
});
