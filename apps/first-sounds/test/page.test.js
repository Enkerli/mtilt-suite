// @vitest-environment happy-dom
// SPDX-License-Identifier: CC0-1.0
/**
 * The page in a DOM, with the browser's sound and drawing stood in for:
 * it opens, the coach walks through its steps, the keyboard plays and draws,
 * "Play me something" fills the sheet, Keep makes a file, French works.
 * (The real sound and pictures are for a person to try: docs say how.)
 */
import { describe, it, expect, beforeAll, vi } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const HERE = dirname(fileURLToPath(import.meta.url));

const played = [];
function param() { return { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {}, setTargetAtTime() {} }; }
function node(kind) {
  const n = { kind, connect: (x) => x, disconnect() {}, start: () => played.push(kind), stop() {}, buffer: null, type: "",
    frequency: param(), gain: param(), Q: param(), pan: param(), threshold: param(), knee: param(), ratio: param(), playbackRate: param() };
  return n;
}
class FakeAC {
  constructor(a, len, rate) { this.sampleRate = rate || 48000; this.length = len; this.currentTime = 0; this.state = "running"; this.destination = node("dest"); }
  resume() { this.state = "running"; return Promise.resolve(); }
  suspend() { this.state = "suspended"; return Promise.resolve(); }
  createGain() { return node("gain"); }
  createOscillator() { return node("osc"); }
  createBiquadFilter() { return node("filter"); }
  createStereoPanner() { return node("pan"); }
  createDynamicsCompressor() { return node("comp"); }
  createBufferSource() { return node("src"); }
  createBuffer(ch, len) { return { getChannelData: () => new Float32Array(len) }; }
  startRendering() { return Promise.resolve({ getChannelData: () => new Float32Array(this.length) }); }
}

let fs;
beforeAll(async () => {
  const html = readFileSync(join(HERE, "..", "index.html"), "utf8");
  document.documentElement.innerHTML = html.replace(/^[\s\S]*?<html[^>]*>/, "").replace(/<\/html>\s*$/, "").replace(/<script type="module"[^>]*><\/script>/g, "").replace(/<link rel="stylesheet"[^>]*>/g, "");
  HTMLElement.prototype.getBoundingClientRect = function () { return { left: 0, top: 0, width: 800, height: 500, right: 800, bottom: 500 }; };
  globalThis.AudioContext = FakeAC;
  globalThis.OfflineAudioContext = FakeAC;
  globalThis.ResizeObserver = class { observe() {} disconnect() {} };
  globalThis.IntersectionObserver = class { observe() {} disconnect() {} };
  globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
  globalThis.requestAnimationFrame = () => 0;
  globalThis.URL.createObjectURL = () => "blob:kept";
  globalThis.URL.revokeObjectURL = () => {};
  HTMLCanvasElement.prototype.getContext = () => new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => {}), set: (t, k, v) => { t[k] = v; return true; } });
  vi.useFakeTimers({ toFake: ["setInterval", "setTimeout", "clearTimeout", "clearInterval"] });
  await import("../main.js");
  fs = globalThis.firstSounds;
});

const playBtn = () => document.querySelector("#playSlot button");
const said = () => document.querySelector(".mtf-msg").textContent;
const stage = () => document.getElementById("stage");
const key = (type, k, extra = {}) => stage().dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true, ...extra }));
const flush = async () => { for (let i = 0; i < 5; i++) await Promise.resolve(); };

describe("First sounds in a page", () => {
  it("opens on step 1 with an invitation and the sound off", () => {
    expect(document.getElementById("coachTitle").textContent).toBe("Touch anywhere");
    expect(playBtn().getAttribute("aria-label")).toBe("Play");
    expect(document.querySelector("#playSlot .es-transport-word").textContent).toBe("Sound off");
    expect(document.getElementById("invite").hidden).toBe(false);
    expect(document.querySelectorAll("#steps button")).toHaveLength(6);
    expect(stage().getAttribute("aria-label")).toBe("Sheet for drawing sounds");
  });

  it("plays on the first key press, with the sound turned on by it", async () => {
    key("keydown", "Enter"); await flush();
    expect(playBtn().getAttribute("aria-label")).toBe("Pause");
    expect(said()).toBe("You hear: bell, middle");
    expect(played.length).toBeGreaterThan(0);
    expect(document.getElementById("caption").textContent).toMatch(/You hear: bell/);
    expect(localStorage.getItem("mtilt:first-sounds:seen")).toBeTruthy();
  });

  it("draws a loop from the keyboard: hold Space, move, let go", async () => {
    const before = fs.sheet.loops.length;
    key("keydown", " "); await flush();
    for (const k of ["ArrowRight", "ArrowRight", "ArrowUp", "ArrowUp", "ArrowDown"]) key("keydown", k);
    key("keyup", " ");
    expect(fs.sheet.loops.length).toBe(before + 1);
    const loop = fs.sheet.loops.at(-1);
    expect(loop.events.map((e) => e.voice)).toEqual(expect.arrayContaining(["pluck", "bell", "drum"]));
    expect(loop.beats).toBeGreaterThanOrEqual(1);
    expect(said()).toMatch(/new loop/i);
  });

  it("finds sounds as they're heard, names them only after", () => {
    fs.go(2, false);
    const rows = [...document.querySelectorAll(".found li")];
    expect(rows).toHaveLength(5);
    expect(rows.find((r) => r.textContent.includes("sideways")).textContent).toMatch(/pluck/);
    expect(rows.find((r) => r.textContent.includes("back")).textContent).toMatch(/\?/);
  });

  it("moves, quiets and removes a loop from the keyboard", () => {
    const l = fs.sheet.loops.at(-1);
    key("keydown", "l");
    key("keydown", "ArrowUp");
    expect(l.dy).toBeLessThan(0);
    key("keydown", "m");
    expect(l.muted).toBe(true);
    const n = fs.sheet.loops.length;
    key("keydown", "Delete");
    expect(fs.sheet.loops.length).toBe(n - 1);
  });

  it("plays something for whoever would rather listen first", () => {
    fs.playForMe();
    expect(fs.sheet.loops.length).toBeGreaterThanOrEqual(3);
    expect(said()).toMatch(/loop\(s\) playing/);
  });

  it("keeps what's playing as a WAV to listen back to and save", async () => {
    await fs.keep();
    const box = document.getElementById("kept");
    expect(box.hidden).toBe(false);
    expect(box.querySelector("audio").getAttribute("src") || box.querySelector("audio").src).toMatch(/blob:kept/);
    expect(box.querySelector("a[download]").getAttribute("download")).toMatch(/^first-sounds-.*\.wav$/);
  });

  it("ends on doors to three tools, with captioned clips", () => {
    fs.go(5, false);
    const cards = document.querySelectorAll("#cards .card");
    expect(cards).toHaveLength(3);
    for (const c of cards) {
      expect(c.querySelector("video source").getAttribute("src")).toMatch(/media\/\w+\.mp4$/);
      expect(c.querySelectorAll("track")).toHaveLength(2);
      expect(c.querySelector("a.es-btn").getAttribute("href")).toMatch(/^\.\.\/\w+\/$/);
    }
  });

  it("speaks French on request, and remembers it", () => {
    document.getElementById("langBtn").click();
    expect(document.documentElement.lang).toBe("fr");
    expect(document.getElementById("doorsTitle").textContent).toBe("Et ensuite");
    expect(document.querySelector(".mtf-head .nm").textContent).not.toBe("First sounds");
    expect(document.querySelector("#playSlot .es-transport-word").textContent).toMatch(/^Son /);
    expect(localStorage.getItem("mtilt:first-sounds:lang")).toBe('"fr"');
    document.getElementById("langBtn").click();
    expect(document.documentElement.lang).toBe("en");
  });

  it("sits in the suite's frame: one live line, the skip link first, no palette or button styles of its own", () => {
    expect(document.querySelector(".mtf").dataset.app).toBe("first-sounds");
    expect(document.body.firstElementChild.id).toBe("skip");
    expect(document.querySelectorAll(".mtf-body [aria-live]:not(.es-transport *)")).toHaveLength(0);
    const css = readFileSync(join(HERE, "..", "index.html"), "utf8").match(/<style>([\s\S]*?)<\/style>/)[1];
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b(?=[;\s,)])/i);
    expect(css).not.toMatch(/(^|[\s,}])(button|input|select)\s*[{,:[]/m);
  });

  it("plays and pauses from its own button, and from Space away from the sheet", async () => {
     playBtn().click(); await flush();
    expect(playBtn().getAttribute("aria-label")).toBe("Play");
    document.body.dispatchEvent(new KeyboardEvent("keydown", { key: " ", code: "Space", bubbles: true })); await flush();
    expect(playBtn().getAttribute("aria-label")).toBe("Pause");
  });

  it("plays the kept sound back with the same Play and Pause, and quiets the sheet for it", async () => {
    await fs.keep();
    const audio = document.querySelector("#kept audio");
    audio.play = vi.fn(() => Promise.resolve());
    Object.defineProperty(audio, "paused", { get: () => true });
    document.querySelector("#kept .es-transport-btn").click(); await flush();
    expect(audio.play).toHaveBeenCalled();
    expect(audio.controls).toBe(false);
    expect(playBtn().getAttribute("aria-label")).toBe("Play");
  });
});
