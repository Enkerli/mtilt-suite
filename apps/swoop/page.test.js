// @vitest-environment jsdom
// SPDX-License-Identifier: CC0-1.0
// Swoop's page as a musicker meets it: pads from a chart, a ribbon held with the keyboard (and its MPE), a set
// changed on the PCS ring, the host's chords leading, the ribbons focused and reordered, the session kept; and
// Swoop's MPE heard through Menagerie's own player, as the plugin and the worklet play it.
import { describe, it, expect, vi, beforeAll, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as S from "../../packages/swoop/src/index.js";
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
    expect([...document.querySelectorAll("#pads button")].map((b) => b.getAttribute("aria-label"))).toEqual(["Dm7, key 1", "G7, key 2", "Cmaj7, key 3", "A7, key 4"]);
    const heads = [...document.querySelectorAll(".es-ribbon-head")].map((h) => h.textContent);
    expect(heads[0]).toContain("Guides");
    expect(heads[0]).toContain("PCS 33");       // F and C: 32 + 1
    expect(heads[3]).toContain("Next: G7");
    const notes = [...document.querySelectorAll(".es-ribbon")[0].querySelectorAll(".es-ribbon-pill")].map((n) => [parseFloat(n.style.top), n.textContent]).sort((a, b) => a[0] - b[0]);
    expect(notes.map((n) => n[1])).toEqual(["F♭3", "C♭7", "F♭3", "C♭7"]);    // from the top, spelled and placed by the chord
  });

  it("plays a ribbon from the keyboard: MPE out, its one sound a synth lead", async () => {
    const r = rig();
    const page = startPage(r.env);
    const surface = document.querySelectorAll(".es-ribbon-surface")[0];
    surface.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
    await tick(30);
    expect(r.posted.lead[0].preset.engine).toBe("subtractive");
    expect(r.posted.lead[0].preset.soundId).toBe("builtin:subtractive/Hollow lead");
    expect(r.posted.pad).toEqual([]);                                    // one sound for the ribbons and the pads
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

  it("plays each gesture as Swoop's own model says, whatever the ribbons draw", async () => {
    const r = rig();
    const page = startPage(r.env);
    const surface = document.querySelectorAll(".es-ribbon-surface")[1];     // Penta, 55 % stable
    surface.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 400 });
    const c = S.chord("Dm7"), notes = S.laneNotes(c.masks.penta);
    const point = (type, x, y) => surface.dispatchEvent(Object.assign(new MouseEvent(type, { bubbles: true, button: 0, clientX: x, clientY: y }), { pointerId: 7 }));
    const last = (kind) => r.sent.filter((b) => (b[0] & 0xf0) === kind).at(-1);
    const channel = () => last(0x90)[0] & 15;
    point("pointerdown", 100, 100);
    for (const [x, y] of [[100, 75], [130, 190], [60, 333]]) {
      point("pointermove", x, y);
      const g = S.gesture({ y: y / 400, x: x / 200, dx: (x - 100) / 78 }, notes, 55, 1);
      expect(last(0xb0)).toEqual([0xb0 + channel(), 74, Math.round(g.bright * 127)]);
      expect(last(0xd0)).toEqual([0xd0 + channel(), Math.round(g.pressure * 127)]);
      await tick(400);                                                        // its glide settles
      const [, lo, hi] = last(0xe0);
      expect((((hi << 7) | lo) - 8192) * 48 / 8192 + last(0x90)[1]).toBeCloseTo(g.note, 1);
    }
    point("pointerup", 60, 333);
    expect(page.state().held).toBe(0);
  });

  it("keeps a common tone under a held finger when the chord changes", async () => {
    const r = rig();
    const page = startPage(r.env);
    const surface = document.querySelectorAll(".es-ribbon-surface")[0];     // Dm7's guides, from the top: F5 C5 F4 C4
    surface.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 400 });
    surface.dispatchEvent(Object.assign(new MouseEvent("pointerdown", { bubbles: true, button: 0, clientX: 100, clientY: 250 }), { pointerId: 7 }));
    const ribbonNotes = () => r.sent.filter((b) => (b[0] & 0xf0) === 0x90 && b[2] === 92).map((b) => b[1]);
    expect(ribbonNotes()).toEqual([65]);
    page.select(1); await tick(300); expect(ribbonNotes().at(-1)).toBe(65);  // G7: F stays
    page.select(2); await tick(300); expect(ribbonNotes().at(-1)).toBe(64);  // Cmaj7: down to E
    page.panic();
  });

  it("draws its swoops behind every ribbon, in the ribbon's own colours", () => {
    startPage(rig().env);
    const layers = [...document.querySelectorAll(".es-ribbon-back")];
    expect(layers.map((l) => l.querySelectorAll("path").length)).toEqual([19, 19, 19, 19]);
    expect($(".es-ribbon-thread")).toBeNull();
    expect([...document.querySelectorAll(".es-ribbon")].map((e) => e.style.getPropertyValue("--es-ribbon-bg"))).toEqual(["#c7c1ff", "#d7f58e", "#ffb39a", "#a8def7"]);
  });

  it("number keys change the chord from a ribbon, and an unlatched pad lasts while it's held", async () => {
    const r = rig();
    const page = startPage(r.env);
    id("latch").click();
    const surface = document.querySelectorAll(".es-ribbon-surface")[2];
    surface.dispatchEvent(new KeyboardEvent("keydown", { key: "3", bubbles: true, cancelable: true }));
    expect(page.state().index).toBe(2);
    const count = (kind) => r.sent.filter((b) => (b[0] & 0xf0) === kind).length;
    expect(count(0x90)).toBe(5);
    expect(count(0x80)).toBe(0);
    surface.dispatchEvent(new KeyboardEvent("keyup", { key: "3", bubbles: true }));
    expect(count(0x80)).toBe(5);
  });

  it("sounds a pad (out too, with the pads included) and moves the ribbons", async () => {
    const r = rig();
    const page = startPage(r.env);
    await page.start();
    page.select(1);
    expect($(".es-ribbon-head").textContent).toContain("PCS 2080");         // G7's guides: F and B
    const ons = r.sent.filter((b) => (b[0] & 0xf0) === 0x90).map((b) => b[1]);
    expect(ons).toContain(43);                                             // the bass, G2
    const padOn = r.posted.lead.find((m) => m.midi && (m.midi[0] & 0xf0) === 0x90 && m.midi[1] === 43);
    expect(padOn).toBeTruthy();                                           // the pad, in the same sound
  });

  it("keeps the pads home on channels of their own when they don't go out", async () => {
    const r = rig();
    const page = startPage(r.env);
    await page.start();
    id("midi").click(); id("padMidi").checked = false; id("padMidi").dispatchEvent(new Event("change"));
    page.select(2);
    const surface = document.querySelectorAll(".es-ribbon-surface")[1];
    surface.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
    await tick(30);
    const ons = r.posted.lead.filter((m) => m.midi && (m.midi[0] & 0xf0) === 0x90).map((m) => m.midi[0] & 15);
    expect(new Set(ons).size).toBe(ons.length);                           // the pad and the ribbon never share a channel
    expect(r.sent.filter((b) => (b[0] & 0xf0) === 0x90).length).toBe(1);  // only the ribbon goes out
    page.panic();
  });

  it("changes a ribbon's set on the PCS ring, and keeps it with the session", async () => {
    const r = rig();
    const page = startPage(r.env);
    document.querySelectorAll(".es-ribbon-head")[1].click();
    expect(id("dialog").open).toBe(true);
    expect(id("ring").querySelector("svg")).not.toBeNull();
    const num = id("num");
    num.value = "2193"; num.dispatchEvent(new Event("input"));
    expect(id("notation").textContent).toContain("C · E · G · B");
    id("apply").click();
    expect(document.querySelectorAll(".es-ribbon-head")[1].textContent).toContain("PCS 2193");
    await tick(200);
    expect(r.kept.at(-1).edits[0].penta).toBe(2193);
    // a new page from the same store finds it again
    document.head.innerHTML = ""; document.body.innerHTML = body;
    const again = startPage(r.env);
    expect(again.state().edits[0].penta).toBe(2193);
  });

  it("follows the host's chords from the start, and can stop", async () => {
    const r = rig({ hostChords: true });
    const page = startPage(r.env);
    expect(id("follow").hidden).toBe(false);
    expect(id("follow").getAttribute("aria-pressed")).toBe("true");
    page.heard({ mask: (1 << 7) | (1 << 11) | (1 << 2) | (1 << 5), bass: 7 });
    expect(page.state().live).toBe("G7");
    expect(id("hostChord").textContent).toContain("G7");
    expect(document.querySelector(".mtf-status").textContent).toContain("host's track");
    expect(document.querySelector(".mtf-cur-label").textContent).toContain("G7");
    expect(document.querySelectorAll(".es-ribbon-head")[3].textContent).toContain("Next: Cmaj7");
    expect(r.sent.filter((b) => (b[0] & 0xf0) === 0x90)).toEqual([]);        // the held chord isn't played or passed on
    id("follow").click();
    expect(page.state().live).toBeNull();
    page.heard({ mask: (1 << 0) | (1 << 4) | (1 << 7), bass: 0 });
    expect(page.state().live).toBeNull();
  });

  it("focuses on one ribbon and reorders them, kept with the session", async () => {
    const r = rig();
    const page = startPage(r.env);
    id("layout").click();
    expect(id("dialog").open).toBe(true);
    const rows = () => [...id("lanes").children];
    expect(rows().map((li) => li.querySelector("label").textContent.trim())).toEqual(["Guides", "Penta", "Tensions", "Next"]);
    rows()[2].querySelector("button").click();                                // Tensions, earlier
    expect([...document.querySelectorAll(".es-ribbon-head")].map((h) => h.textContent)[1]).toContain("Tensions");
    rows()[1].querySelectorAll("button")[2].click();                          // only Tensions
    const shown = [...document.querySelectorAll("#board .es-ribbon")];
    expect(shown.length).toBe(1);
    expect(shown[0].querySelector(".es-ribbon-head").textContent).toContain("Tensions");
    expect($(".es-ribbons-board").style.getPropertyValue("--es-ribbons-n")).toBe("1");
    expect(id("layout").textContent).toContain("Tensions");
    await tick(200);
    expect(r.kept.at(-1).layout).toEqual({ order: [0, 2, 1, 3], hidden: [0, 1, 3] });
    id("asBuilt").click();
    expect([...document.querySelectorAll("#board .es-ribbon")].length).toBe(4);
    page.restore({ layout: { order: [3, 0, 1, 2], hidden: [1] } });
    expect([...document.querySelectorAll("#board .es-ribbon")].map((a) => a.querySelector(".es-ribbon-head").textContent.slice(0, 2))).toEqual(["Ne", "Gu", "Te"]);
  });

  it("reads an older session: its ribbons' level, the lead for its sound", async () => {
    const { fromSession } = await import("./page.mjs");
    const s = fromSession({ v: 1, level: { lead: 0.5, pad: 0.2 }, sounds: { lead: "builtin:vector/Breathing reed", pad: "builtin:clair/Air Choir" } });
    expect(s.level).toBe(0.5);
    expect(s.sound).toBe("builtin:subtractive/Hollow lead");
    expect(s.sounds).toBeUndefined();
    expect(s.follow).toBe(true);
  });

  it("keeps a Group for group takes: trimmed, 40 characters at most, none by default", async () => {
    const { fromSession, groupName, DEFAULTS } = await import("./page.mjs");
    expect(DEFAULTS.group).toBe("");
    expect(fromSession({}).group).toBe("");
    expect(fromSession({ group: "  Horns   section " }).group).toBe("Horns section");
    expect(fromSession({ group: 7 }).group).toBe("");
    expect(groupName("x".repeat(60)).length).toBe(40);
  });

  it("as Swoop MIDI, shows no sound of its own", () => {
    const r = rig({ hostChords: true });
    const page = startPage(r.env);
    page.midiOnly(true);
    expect(id("sound").hidden).toBe(true);
    expect(document.querySelector(".mtf-head h1").textContent).toBe("Swoop MIDI");
    expect(document.querySelector(".mtf-status").textContent).toContain("No sound of its own");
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
    const surface = document.querySelectorAll(".es-ribbon-surface")[1];
    surface.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
    await tick(40);
    surface.dispatchEvent(new KeyboardEvent("keyup", { key: " ", bubbles: true }));
    id("record").click();
    expect(document.querySelector(".mtf-msg").textContent).toMatch(/Kept a take of/);
    expect(document.querySelector(".mtf-cont").hidden).toBe(false);
    document.querySelector(".mtf-cont .es-btn").click();
    const first = document.querySelector(".mtf-menu button");
    expect(first.textContent).toContain("Export the take for Practice");   // a shell with no library exports a file for the other piece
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
    expect(document.querySelectorAll("#pads button").length).toBe(3);
  });
});

describe("Swoop's line and the ribbons alongside it", () => {
  const key = (el, k, type = "keydown") => el.dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true }));
  const ons = (sent) => sent.filter((b) => (b[0] & 0xf0) === 0x90 && b[2] > 0 && (b[0] & 15) > 0);
  const offs = (sent) => sent.filter((b) => (b[0] & 0xf0) === 0x80);

  it("plays one line by default: a second ribbon's finger takes the voice over, and gives it back", async () => {
    const r = rig();
    const page = startPage(r.env);
    expect(page.state().line).toBe(true);
    expect(id("line").getAttribute("aria-pressed")).toBe("true");
    // penta and tensions glide (stability 55 % and 18 %); guides, at 100 %, would strike each note anew, as it does
    // moving between its targets
    const [, penta, tensions] = document.querySelectorAll(".es-ribbon-surface");
    key(penta, " "); await tick(30);
    key(tensions, " "); key(tensions, "ArrowUp"); await tick(60);
    expect(ons(r.sent)).toHaveLength(1);                                  // one voice, one attack
    expect(page.state().held).toBe(2);
    const bends = r.sent.filter((b) => (b[0] & 0xf0) === 0xe0).length;
    key(tensions, " ", "keyup"); await tick(60);
    expect(offs(r.sent)).toHaveLength(0);                                  // the line goes on, back to the first finger
    expect(r.sent.filter((b) => (b[0] & 0xf0) === 0xe0).length).toBeGreaterThan(bends);
    key(penta, " ", "keyup");
    expect(offs(r.sent)).toHaveLength(1);
  });

  it("plays a note per finger when asked, as 0.3.0 did, and keeps the choice", async () => {
    const r = rig();
    const page = startPage(r.env);
    id("line").click();
    expect(id("line").textContent).toBe("A note per finger");
    const [guides, penta] = document.querySelectorAll(".es-ribbon-surface");
    key(guides, " "); key(penta, " "); await tick(30);
    expect(new Set(ons(r.sent).map((b) => b[0] & 15)).size).toBe(2);
    page.panic();
    await tick(200);
    expect(r.kept.at(-1).line).toBe(false);
  });

  it("adds a ribbon alongside: its finger sounds with the line, on a voice of its own", async () => {
    const r = rig();
    const page = startPage(r.env);
    id("layout").click();
    id("addAlong").click();
    expect(document.querySelectorAll(".es-ribbon.es-aside")).toHaveLength(1);
    expect(document.querySelector(".es-aside .es-ribbon-head").textContent).toContain("Chord tones");
    const notes = [...document.querySelector(".es-ribbon.es-aside").querySelectorAll(".es-ribbon-pill")].map((n) => n.firstChild.textContent);
    expect(notes).toEqual(expect.arrayContaining(["D", "F", "A", "C"]));   // Dm7's chord tones
    const surfaces = document.querySelectorAll(".es-ribbon-surface");
    key(surfaces[1], " "); key(surfaces[4], " "); await tick(30);
    expect(new Set(ons(r.sent).map((b) => b[0] & 15)).size).toBe(2);      // the line and the note alongside
    key(surfaces[4], " ", "keyup");
    expect(offs(r.sent)).toHaveLength(1);                                   // only the note alongside lets go
    page.panic();
    await tick(200);
    expect(r.kept.at(-1).harmony).toEqual([{ source: "chord", follow: false, stable: 100 }]);
    id("addAlong").click(); id("addAlong").click();
    expect(page.state().harmony).toHaveLength(2);                           // two at most
    expect(id("addAlong").disabled).toBe(true);
  });

  it("follows the line a step below in its set, moving with it", async () => {
    const r = rig();
    const page = startPage(r.env);
    id("layout").click();
    id("addAlong").click();
    id("alongside").querySelector("input[type=checkbox]").click();
    expect(page.state().harmony[0].follow).toBe(true);
    const along = document.querySelector(".es-ribbon.es-aside");
    expect([...along.querySelectorAll(".es-ribbon-pill")].map((n) => n.firstChild.textContent).sort()).toEqual(["+2", "+1", "−1", "−2", "−3"].sort());
    const surfaces = document.querySelectorAll(".es-ribbon-surface");
    // the first ribbon offers every chord tone: Dm7 over G4 is D F A C; its middle target (Space) is a chord tone
    id("mode").click();
    key(surfaces[0], " "); await tick(30);
    key(surfaces[4], " "); await tick(30);                                  // the middle place: one step below
    const [lineOn, alongOn] = ons(r.sent);
    const dm7 = [2, 5, 9, 0];
    expect(dm7).toContain(lineOn[1] % 12);
    expect(dm7).toContain(alongOn[1] % 12);
    expect(alongOn[1]).toBeLessThan(lineOn[1]);
    key(surfaces[0], "ArrowUp"); await tick(30);                            // the line climbs a chord tone…
    const lastBend = r.sent.filter((b) => (b[0] & 0xf0) === 0xe0 && (b[0] & 15) === (alongOn[0] & 15)).at(-1);
    expect(lastBend).toBeTruthy();                                          // …and the note alongside moves with it
    page.panic();
  });

  it("reads a session from before the line: one line, nothing alongside", () => {
    const r = rig();
    r.store.set("swoop.session", JSON.stringify({ v: 2, chart: "Dm7 | G7" }));
    const page = startPage(r.env);
    expect(page.state().line).toBe(true);
    expect(page.state().harmony).toEqual([]);
    expect(document.querySelectorAll(".es-ribbon.es-aside")).toHaveLength(0);
  });
});

describe("Swoop following another piece's chords", () => {
  const m = (pcs) => pcs.reduce((a, x) => a | (1 << x), 0);
  const DM7 = { mask: m([2, 5, 9, 0]), bass: 2 }, G7 = { mask: m([7, 11, 2, 5]), bass: 7 }, CMAJ7 = { mask: m([0, 4, 7, 11]), bass: 0 };
  const E7 = { mask: m([4, 8, 11, 2]), bass: 4 }, AM = { mask: m([9, 0, 4]), bass: 9 };
  const nextHead = () => document.querySelectorAll(".es-ribbon-head")[3].textContent;

  it("places the host's chord in its own chart, and says the next one", () => {
    const r = rig();
    const page = startPage(r.env);                                       // the Turnaround: Dm7 | G7 | Cmaj7 | A7
    page.heard(G7);
    expect(page.state().live).toBe("G7");
    expect(page.state()).toMatchObject({ next: "Cmaj7", nextFrom: "progression" });
    expect(nextHead()).toContain("Next: Cmaj7");
    // where the host is in the chart: that pad says so
    expect([...document.querySelectorAll("#pads .es-chord-detail")].map((d) => d.textContent)).toEqual(["", "playing now", "", ""]);
  });

  it("learns a loop the chart doesn't have, from the chords held so far", () => {
    const r = rig();
    const page = startPage(r.env);
    page.heard(E7);
    expect(page.state().next).toBeNull();
    expect(nextHead()).toContain("listening");
    page.heard(AM); page.heard(E7);
    expect(page.state()).toMatchObject({ next: "A-", nextFrom: "learned" });   // as the suite's detector names it
    expect(document.body.textContent).toContain("learned from the loop");
  });

  it("takes a progression another piece shares as its pads, with Undo, then follows it", async () => {
    const r = rig();
    const page = startPage(r.env);
    const { makeMessage } = await import("@enkerli/protocol");
    const { parseLeadsheet } = await import("@enkerli/theory");
    const prog = parseLeadsheet("Fm7 | B♭7 | E♭maj7 | Cm7", { tonic: "E♭", mode: "major" });
    expect(page.suite(makeMessage("proggenie", "progression", { prog }))).toBe(true);
    expect([...document.querySelectorAll("#pads .es-chord-name")].map((b) => b.textContent)).toEqual(["Fm7", "B♭7", "E♭maj7", "Cm7"]);
    expect(document.body.textContent).toContain("From ProgGenie: its progression");
    page.heard({ mask: m([10, 2, 5, 8]), bass: 10 });                    // B♭7 held on the input
    expect(page.state()).toMatchObject({ next: "E♭maj7", nextFrom: "progression" });
  });

  it("follows a bar plan sent as SysEx on the plugin's input, its next chord first", async () => {
    const r = rig();
    const page = startPage(r.env);
    const { makeBarPlan, encodeMessage } = await import("@enkerli/protocol");
    const plan = makeBarPlan("gloriarp", { v: 1, bar: 3, steps: 16, chords: [{ symbol: "Dm7", step: 0 }], next: "E7", seed: 1, energy: 0.5, leader: "kit", follow: 0.5, fill: false, accents: {} });
    for (const f of encodeMessage(plan, { chunkBytes: 64 })) page.suiteFrame(Array.from(f));   // several frames
    expect(page.state()).toMatchObject({ live: "Dm7", next: "E7", nextFrom: "plan" });
    expect(id("hostChord").textContent).toBe("Dm7 from GloriArp");
    page.heard(G7);                                                       // the plan held for its chord only
    expect(page.state()).toMatchObject({ live: "G7", next: "Cmaj7", nextFrom: "progression" });
  });

  it("leaves another piece's messages alone when following is off", async () => {
    const r = rig();
    const page = startPage(r.env);
    id("follow").click();
    const { makeMessage } = await import("@enkerli/protocol");
    expect(page.suite(makeMessage("chord-dictionary", "chord", { symbol: "F7" }))).toBe(false);
    expect(page.state().live).toBeNull();
  });
});

describe("when the sound can't start", () => {
  it("says so on the page, and the next touch tries again", async () => {
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    let tries = 0;
    const r = rig();
    const connect = r.env.connect;
    r.env.connect = async (part) => { if (++tries === 1) throw new Error("refused"); return connect(part); };
    startPage(r.env);
    const pad = document.querySelector("#pads button");
    pad.click(); await tick(30);
    expect(document.body.textContent).toContain("Swoop's sound couldn't start");
    expect(r.posted.lead).toEqual([]);
    pad.click(); await tick(30);
    expect(tries).toBe(2);
    expect(r.posted.lead[0].preset).toBeTruthy();
    expect(r.posted.lead.some((m) => m.midi && (m.midi[0] & 0xf0) === 0x90)).toBe(true);
    quiet.mockRestore();
  });
});

describe("Swoop through Menagerie's player", () => {
  it("bends a held note in the suite's own voices", async () => {
    const r = rig();
    const page = startPage(r.env);
    const surface = document.querySelectorAll(".es-ribbon-surface")[0];
    surface.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
    await tick(30);
    surface.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    await tick(120);
    const preset = presetFor("builtin:subtractive/Hollow lead");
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
