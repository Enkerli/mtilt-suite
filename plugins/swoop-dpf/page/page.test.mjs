// @vitest-environment jsdom
// SPDX-License-Identifier: CC0-1.0
// The built page (WebUI/index.html) as the plugin runs it: it asks for its session, plays through the shell's
// messages, sends MPE out, follows the host's chords when asked, and keeps its session.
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
  it("plays a ribbon: both sounds loaded, MPE to the sound and out", async () => {
    const d = dom.window.document;
    const s = d.querySelectorAll(".surface")[0];
    s.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: " ", bubbles: true }));
    await tick(40);
    s.dispatchEvent(new dom.window.KeyboardEvent("keyup", { key: " ", bubbles: true }));
    const sounds = posted.filter((m) => m.id === "swoopSound");
    expect(sounds.some((m) => m.payload.part === "lead" && m.payload.id === "menageriePreset")).toBe(true);
    expect(sounds.some((m) => m.payload.part === "pad" && m.payload.id === "menageriePreset")).toBe(true);
    expect(sounds.some((m) => m.payload.id === "menagerieMidi" && (m.payload.payload.bytes[0] & 0xf0) === 0x90)).toBe(true);
    expect(posted.some((m) => m.id === "swoopOut" && (m.payload.bytes[0] & 0xf0) === 0x90)).toBe(true);
  });
  it("comes back with the host's session, and follows the host's chords", async () => {
    const w = dom.window;
    w.__ENKERLI__.receive("swoopSession", { session: { chart: "Fm9 | B♭13 | Emaj9 | A13", follow: true } });
    await tick();
    expect([...w.document.querySelectorAll("nav button")].length).toBe(4);
    w.__ENKERLI__.receive("swoopHeard", { mask: (1 << 7) | (1 << 11) | (1 << 2) | (1 << 5), bass: 7 });
    expect(w.document.querySelector("nav .host").textContent).toContain("G7");
    await tick(250);
    expect(posted.some((m) => m.id === "swoopKeep" && m.payload.session.chart.startsWith("Fm9"))).toBe(true);
  });
});
