// @vitest-environment jsdom
// Practice's optional views beside the roll: the player's grid (player.js's isomorphic layouts) and a Grand
// Staff, and listening through MIDI first (the computer keyboard only when asked for).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { mountPractice } from "./practice-panel.mjs";
import { spell, prefersFlats } from "./practice.mjs";

const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, setTargetAtTime() {}, exponentialRampToValueAtTime() {} });
const node = (extra = {}) => ({ connect(x) { return x; }, ...extra });
class FakeAudio {
  constructor() { this.currentTime = 0; this.sampleRate = 48000; this.destination = node(); this.outputLatency = 0; }
  resume() {}
  createGain() { return node({ gain: param() }); }
  createBiquadFilter() { return node({ type: "", frequency: param() }); }
  createOscillator() { return node({ type: "", frequency: param(), start() {}, stop() {} }); }
  createBuffer() { return { getChannelData: () => new Float32Array(16) }; }
  createBufferSource() { return node({ start() {}, stop() {} }); }
}
// A 2D context that counts what each canvas draws, and the text it writes.
const drawn = new Map(), texts = new Map();
HTMLCanvasElement.prototype.getContext = function () {
  const cv = this, calls = {};
  return new Proxy(calls, { get: (o, k) => (k in o ? o[k] : k === "fill" || k === "stroke" ? () => drawn.set(cv.id, (drawn.get(cv.id) || 0) + 1) : k === "fillText" ? (t) => texts.set(cv.id, [...(texts.get(cv.id) || []), String(t)]) : () => {}), set: (o, k, v) => { o[k] = v; return true; } });
};

globalThis.Path2D = class { constructor(d) { this.d = d; } };
let root, panel, audio;
const $ = (id) => root.querySelector(id === "start" ? "#pr-transport .es-transport-btn.es-active" : `#pr-${id}`);
const tick = (k, on = true) => { $(k).checked = on; $(k).dispatchEvent(new Event("change")); };
function mount() {
  const store = new Map();
  root = document.createElement("div");
  document.body.append(root);
  panel = mountPractice(root, { store: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) } });
}
beforeEach(() => {
  vi.useFakeTimers();
  drawn.clear(); texts.clear();
  globalThis.AudioContext = class extends FakeAudio { constructor() { super(); audio = this; } };
});
afterEach(() => { vi.useRealTimers(); root?.remove(); delete globalThis.AudioContext; delete window.VanePlayer; });

describe("spelling for the staff", () => {
  it("spells with the chord's key: flats for F, B♭ and D minor, sharps for G and A minor", () => {
    expect([prefersFlats("F"), prefersFlats("Bb7"), prefersFlats("Dm7"), prefersFlats("G7"), prefersFlats("Am"), prefersFlats("C")]).toEqual([true, true, true, false, false, false]);
    expect(spell(60)).toMatchObject({ name: "C4", step: 35 });
    expect(spell(61).name).toBe("C♯4");
    expect(spell(61, true)).toMatchObject({ name: "D♭4", step: 36 });
    expect(spell(64).step).toBe(37);   // the treble staff's bottom line
    expect(spell(57).step).toBe(33);   // the bass staff's top line
  });
});

describe("the grid and the Grand Staff, each optional", () => {
  it("without the player on the page, offers the Grand Staff only, and both stay hidden until asked for", () => {
    mount();
    expect($("showGrid")).toBeNull();
    expect($("showStaff").checked).toBe(false);
    expect($("staff").hidden).toBe(true);
    expect($("iso").hidden).toBe(true);
  });

  it("draws the line on a Grand Staff, spelled, with the chords over it", () => {
    mount();
    tick("showStaff");
    expect($("staff").hidden).toBe(false);
    expect(drawn.get("pr-staff")).toBeGreaterThan(4);
    const t = texts.get("pr-staff").join(" ");
    const line = panel.state().line;
    for (const c of line.chords) expect(t).toContain(c.name);
    expect($("staff").getAttribute("aria-label")).toMatch(/^The line on a Grand Staff: [A-G]/);
    tick("showStaff", false);
    expect($("staff").hidden).toBe(true);
  });

  it("uses the player's grid when the player is on the page: the line's notes in order, any layout", () => {
    (0, eval)(readFileSync(`${__dirname}/player.js`, "utf8"));
    expect(typeof window.VanePlayer.gridGeometry).toBe("function");
    mount();
    expect($("showGrid").checked).toBe(false);
    expect([...$("gridLayout").options].map((o) => o.value)).toEqual(Object.keys(window.VanePlayer.GRIDS));
    tick("showGrid");
    expect($("iso").hidden).toBe(false);
    expect(drawn.get("pr-iso")).toBeGreaterThan(10);
    const names = panel.state().line.notes.map((n) => n.pitch);
    expect($("iso").getAttribute("aria-label")).toMatch(/^The line on the grid \(Hex, Exquis \(thirds\)\): /);
    expect($("gridPlace").value).toBe("side");
    expect($("iso").style.width).toMatch(/px$/);                 // upright, beside the roll
    expect($("views").contains($("iso"))).toBe(true);
    $("gridPlace").value = "under"; $("gridPlace").dispatchEvent(new Event("change"));
    expect($("views").classList.contains("pr-under")).toBe(true);
    expect($("iso").style.width).toBe("");
    expect(texts.get("pr-iso")).toContain("1");          // the order, while stopped
    expect($("gridScale").checked).toBe(true);
    const first = panel.state().line.chords[0].name;
    expect(texts.get("pr-iso")).toContain(first);        // the chord whose scale is lit
    expect($("iso").getAttribute("aria-label")).toContain(`The scale of ${first} is lit.`);
    tick("gridScale", false);
    expect($("iso").getAttribute("aria-label")).not.toContain("is lit");
    tick("gridScale");
    $("gridLayout").value = "fourths"; $("gridLayout").dispatchEvent(new Event("change"));
    expect($("iso").getAttribute("aria-label")).toMatch(/Square, in fourths/);
    expect(names.length).toBeGreaterThan(0);
  });
});

describe("listening through MIDI first", () => {
  it("hears MIDI, and the computer keyboard only when asked", () => {
    mount();
    expect($("keyboard").checked).toBe(false);
    expect($("input").textContent).toMatch(/Listening for MIDI/);
    $("start").click();
    audio.currentTime = 3; vi.advanceTimersByTime(25);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "a" }));
    expect($("input").textContent).not.toMatch(/computer keyboard/);
    tick("keyboard");
    expect($("input").textContent).toMatch(/computer keyboard/);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "s" }));
    window.dispatchEvent(new KeyboardEvent("keyup", { key: "s" }));
    panel.heard([{ ms: performance.now(), status: 0x90, d1: 62, d2: 90 }]);
    expect($("input").textContent).toMatch(/notes coming into the Take Player/);
  });
});
