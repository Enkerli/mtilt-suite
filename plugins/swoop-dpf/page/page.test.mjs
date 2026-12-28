// @vitest-environment jsdom
// SPDX-License-Identifier: CC0-1.0
// The built page (WebUI/index.html) as the plugin runs it: it asks for its session, plays through the shell's
// messages in its one sound, sends MPE out, follows the host's chords from the start, keeps its session, and shows
// no sound of its own as Swoop MIDI.
import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { JSDOM } from "jsdom";

const html = readFileSync(join(import.meta.dirname, "../WebUI/index.html"), "utf8");
const tick = (ms = 30) => new Promise((r) => setTimeout(r, ms));

let dom, posted;
beforeAll(async () => {
  posted = [];
  dom = new JSDOM(html, {
    runScripts: "dangerously", pretendToBeVisual: true,
    beforeParse(w) {
      w.__ENKERLI__ = { post: (s) => posted.push(JSON.parse(s.slice(8))) };
      w.HTMLDialogElement.prototype.showModal ??= function () { this.open = true; };
      w.HTMLDialogElement.prototype.close ??= function () { this.open = false; };
      w.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
      w.TextDecoder ??= TextDecoder; w.TextEncoder ??= TextEncoder;   // as every web view the plugin runs in has
    },
  });
  await tick(50);
});

describe("Swoop's page in the plugin", () => {
  it("opens without an error, in the frame, and asks for its session", () => {
    const d = dom.window.document;
    expect(d.querySelector("pre")).toBeNull();                           // the error overlay
    expect(d.querySelector(".mtf-head h1").textContent).toBe("Swoop");
    expect(posted.map((m) => m.id)).toContain("swoopHello");
    expect(d.querySelector("#follow").hidden).toBe(false);
  });
  it("plays a ribbon: its one sound loaded, MPE to the sound and out", async () => {
    const d = dom.window.document;
    const s = d.querySelectorAll(".es-ribbon-surface")[0];
    s.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: " ", bubbles: true }));
    await tick(40);
    s.dispatchEvent(new dom.window.KeyboardEvent("keyup", { key: " ", bubbles: true }));
    const sounds = posted.filter((m) => m.id === "swoopSound");
    const presets = sounds.filter((m) => m.payload.id === "menageriePreset");
    expect(presets.length).toBe(1);
    expect(presets[0].payload.payload.preset.engine).toBe("subtractive");
    expect(sounds.some((m) => m.payload.id === "menagerieMidi" && (m.payload.payload.bytes[0] & 0xf0) === 0x90)).toBe(true);
    expect(posted.some((m) => m.id === "swoopOut" && (m.payload.bytes[0] & 0xf0) === 0x90)).toBe(true);
  });
  it("comes back with the host's session, and follows the host's chords", async () => {
    const w = dom.window;
    w.__ENKERLI__.receive("swoopSession", { session: { chart: "Fm9 | B♭13 | Emaj9 | A13" } });
    await tick();
    expect([...w.document.querySelectorAll("#pads button")].length).toBe(4);
    w.__ENKERLI__.receive("swoopHeard", { mask: (1 << 7) | (1 << 11) | (1 << 2) | (1 << 5), bass: 7 });
    expect(w.document.querySelector("#hostChord").textContent).toContain("G7");
    await tick(250);
    expect(posted.some((m) => m.id === "swoopKeep" && m.payload.session.chart.startsWith("Fm9"))).toBe(true);
  });
  it("hears another piece's bar plan as the suite's SysEx on its input, with the next chord", async () => {
    const w = dom.window;
    const { makeBarPlan, encodeMessage } = await import("@enkerli/protocol");
    const plan = makeBarPlan("gloriarp", { v: 1, bar: 0, steps: 16, chords: [{ symbol: "E7", step: 0 }], next: "Am7", seed: 1, energy: 0.5, leader: "kit", follow: 0.5, fill: false, accents: {} });
    for (const f of encodeMessage(plan)) w.__ENKERLI__.receive("swoopSuite", { bytes: Array.from(f) });
    expect(w.document.querySelector("#hostChord").textContent).toBe("E7 from GloriArp");
    expect(w.document.querySelectorAll(".es-ribbon-head")[3].textContent).toContain("Next: Am7");
  });
  it("sets its Group for group takes in MPE out, kept with the session, and says when it joined a take", async () => {
    const w = dom.window, d = w.document;
    d.querySelector("#midi").click();
    const g = d.querySelector("#group");
    expect(g).not.toBeNull();
    g.value = "  Horns ";
    g.dispatchEvent(new w.Event("change"));
    await tick(250);
    expect(posted.filter((m) => m.id === "swoopKeep").at(-1).payload.session.group).toBe("Horns");
    expect(d.querySelector(".mtf-status").textContent).toContain("joins Horns's group takes");
    w.__ENKERLI__.receive("swoopTakeAnswered", { take: "2026-12-28 10-00-00 Horns", group: "Horns", lanes: ["notes", "audio"] });
    expect(d.querySelector(".mtf-foot").textContent).toContain("Added Swoop's notes and sound to the Horns group's take");
    w.__ENKERLI__.receive("swoopTakeNote", { text: "Horns's take: Swoop added nothing: nothing played then" });
    expect(d.querySelector(".mtf-foot").textContent).toContain("Swoop added nothing");
  });
  it("as Swoop MIDI, shows no sound of its own", async () => {
    const w = dom.window;
    w.__ENKERLI__.receive("swoopSession", { midiOnly: true, session: null });
    await tick();
    expect(w.document.querySelector(".mtf-head h1").textContent).toBe("Swoop MIDI");
    expect(w.document.querySelector("#sound").hidden).toBe(true);
    expect(w.document.querySelector(".mtf-status").textContent).toContain("No sound of its own");
  });
});
