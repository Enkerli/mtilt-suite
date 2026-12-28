// @vitest-environment happy-dom
// SPDX-License-Identifier: CC0-1.0
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createRibbons } from "./ribbons.js";
import { membersBetween, pitchWords, setWords, spokenPitch } from "./pitch-words.js";

const PENTA = { tonic: 2, pcs: [2, 4, 6, 9, 11], name: "Major pentatonic" };
const one = (more) => [{ name: "Low", set: PENTA, low: 50, high: 62, stability: 60, ...more }]; // D3 E3 F♯3 A3 B3 D4
let host, H, frames, now;

beforeEach(() => {
  host = document.createElement("div");
  document.body.replaceChildren(host);
  H = 300;
  Object.defineProperty(HTMLElement.prototype, "clientHeight", { configurable: true, get: () => H });
  Object.defineProperty(HTMLElement.prototype, "clientWidth", { configurable: true, get: () => 100 });
  HTMLElement.prototype.getBoundingClientRect = () => ({ left: 0, top: 0, right: 100, bottom: H, width: 100, height: H });
  frames = []; now = 0;
  vi.stubGlobal("requestAnimationFrame", (f) => frames.push(f));
  vi.spyOn(performance, "now").mockImplementation(() => now);
});
afterEach(() => {
  vi.unstubAllGlobals(); vi.restoreAllMocks();
  for (const k of ["clientHeight", "clientWidth", "getBoundingClientRect"]) delete HTMLElement.prototype[k];
});
const run = (ms) => { now += ms; for (const f of frames.splice(0)) f(now); };
const make = (opts) => {
  const notes = [], r = createRibbons(host, { ribbons: one(), onNote: (e) => notes.push(e), ...opts });
  const surfaces = [...host.querySelectorAll(".es-ribbon-surface")];
  return { r, notes, surfaces, s: surfaces[0], log: () => notes.splice(0).map((e) => `${e.type} ${Number(e.pitch.toFixed(2))}`) };
};
const key = (el, k, type = "keydown", more) => { const e = new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true, ...more }); el.dispatchEvent(e); return e; };
const pointer = (el, type, x, y, more) => el.dispatchEvent(Object.assign(new MouseEvent(type, { bubbles: true, cancelable: true, button: 0, clientX: x, clientY: y }), { pointerId: 1, ...more }));
const path = () => host.querySelector(".es-ribbon-thread path").getAttribute("d");
const pills = () => [...host.querySelectorAll(".es-ribbon-pill")].map((p) => p.textContent);

describe("pitches in words", () => {
  it("names pitches, cents only when they matter, and spells them out for a screen reader", () => {
    expect([60, 61.02, 61.14, 60.8].map(pitchWords)).toEqual(["C4", "C♯4", "C♯4 +14¢", "C♯4 −20¢"]);
    expect([66, 63].map(spokenPitch)).toEqual(["F sharp 4", "E flat 4"]);
    expect([setWords(PENTA), setWords({ tonic: 0, pcs: [0, 3] })]).toEqual(["D major pentatonic", "C, E♭"]);
    expect(membersBetween(PENTA, 50, 57)).toEqual([50, 52, 54, 57]);
  });
});

describe("ribbons: the board", () => {
  it("shares the width at 44 px or more a ribbon, and never scrolls", () => {
    make({ ribbons: ["a", "b", "c", "d"].map((name) => ({ ...one()[0], name })) });
    expect(host.querySelector(".es-ribbons-board").style.getPropertyValue("--es-ribbons-n")).toBe("4");
    const css = readFileSync(resolve(import.meta.dirname, "../tokens/components.css"), "utf8");
    const rules = css.slice(css.indexOf("/* ── Ribbons (components/ribbons.js)"), css.indexOf("/* ── .es-sr-only"));
    expect(rules).toContain("repeat(var(--es-ribbons-n, 1), minmax(44px, 1fr))");
    expect(rules).not.toMatch(/overflow(-[xy])?:\s*(auto|scroll)/);
    expect(rules).toMatch(/\.es-ribbon-surface \{[^}]*touch-action: none/);
  });
  it("every target has a tick; all are named where there are 28 px a note", () => {
    make();
    expect(host.querySelectorAll(".es-ribbon-tick")).toHaveLength(6);
    expect(pills().sort()).toEqual(["A3", "B3", "D3", "D4", "E3", "F♯3"]);
  });
  it("under 28 px a note only the tonic and the guides are named, never closer than 24 px", () => {
    H = 120; // 20 px a note
    make({ ribbons: one({ guides: [6, 4] }) });
    expect(host.querySelectorAll(".es-ribbon-tick")).toHaveLength(6);
    expect(pills().sort()).toEqual(["D3", "D4", "F♯3"]); // E3 is a guide too, but 20 px from D3
  });
  it("under 12 px a note it shows an octave and a half and says how much is out of sight", () => {
    const { s } = make({ ribbons: [{ name: "Dense", low: 36, high: 84 }] });
    expect(host.querySelectorAll(".es-ribbon-tick")).toHaveLength(19);
    const more = () => [...host.querySelectorAll(".es-ribbon-more")].map((e) => e.textContent);
    expect(more()).toEqual(["▲ 15 higher", "▼ 15 lower"]);
    s.focus(); key(s, "End");
    expect(more()).toEqual(["▼ 30 lower"]);
    expect(s.getAttribute("aria-valuetext")).toBe("C 6, note 49 of 49");
  });
  it("the window stays put under a finger and moves when it lifts", () => {
    const { s } = make({ ribbons: [{ name: "Dense", low: 36, high: 84 }] });
    const more = () => host.querySelector(".es-up")?.textContent;
    pointer(s, "pointerdown", 50, 5); expect(more()).toBe("▲ 15 higher");
    pointer(s, "pointerup", 50, 5); expect(more()).toBe("▲ 6 higher");
  });
  it("hidden stays hidden, and ends what sounds", () => {
    const { r, s, log } = make();
    pointer(s, "pointerdown", 50, 25);
    r.update({ hidden: true });
    expect(r.el.hidden).toBe(true); expect(log()).toEqual(["on 62", "off 62"]);
  });
});

describe("ribbons: the glide thread", () => {
  it("is straight at 100 % stability and swings between targets below it", () => {
    const { r } = make({ ribbons: one({ stability: 100 }) });
    expect(path()).not.toContain("C");
    expect([...path().matchAll(/[ML]([\d.]+) /g)].every((m) => m[1] === "50")).toBe(true);
    r.update({ ribbons: one({ stability: 0 }) });
    expect([...path().matchAll(/C([\d.]+) /g)].map((m) => Number(m[1]))).toEqual([84, 16, 84, 16, 84]);
  });
  it("redraws with the stability slider", () => {
    const onStability = vi.fn(), { r } = make({ onStability }), before = path();
    key(host.querySelector(".es-slider [role=slider]"), "End");
    expect(path()).not.toBe(before); expect(path()).not.toContain("C");
    expect(onStability).toHaveBeenLastCalledWith(0, 100);
    expect(r.state.ribbons[0].stability).toBe(100);
  });
  it("a backdrop replaces it, and gets the targets on show, low to high", () => {
    const backdrop = vi.fn();
    make({ backdrop });
    expect(host.querySelector(".es-ribbon-thread")).toBe(null);
    const [lane, layer] = backdrop.mock.calls[0];
    expect(lane.vt).toEqual([50, 52, 54, 57, 59, 62]);
    expect(layer.classList.contains("es-ribbon-back")).toBe(true);
    make({ thread: false }); expect(host.querySelector("svg")).toBe(null);
  });
  it("a look only sets properties and a class for the piece's page to style", () => {
    make({ ribbons: one({ look: { bg: "var(--swoop-1)" } }) });
    const el = host.querySelector(".es-ribbon");
    expect(el.classList.contains("es-ribbon-look")).toBe(true);
    expect(el.style.getPropertyValue("--es-ribbon-bg")).toBe("var(--swoop-1)");
  });
});

describe("ribbons: the keys", () => {
  it("is a vertical slider with its value in words", () => {
    const { s } = make();
    expect([s.getAttribute("role"), s.getAttribute("aria-orientation"), s.getAttribute("aria-label")]).toEqual(["slider", "vertical", "Low ribbon, D major pentatonic"]);
    expect(document.getElementById(s.getAttribute("aria-describedby")).textContent).toMatch(/Hold Space or Enter/);
    expect(s.getAttribute("aria-valuetext")).toBe("A 3, note 4 of 6");
    s.focus(); key(s, "ArrowDown");
    expect(s.getAttribute("aria-valuetext")).toBe("F sharp 3, note 3 of 6");
    expect(host.querySelector(".es-ribbon-pill.es-chosen").textContent).toBe("F♯3");
    expect(s.classList.contains("es-by-keys")).toBe(true); // the focus ring; none for a finger
    key(s, "Home"); expect(s.getAttribute("aria-valuenow")).toBe("1");
    key(s, "ArrowDown"); expect(s.getAttribute("aria-valuenow")).toBe("1");
    s.blur(); expect(host.querySelector(".es-chosen")).toBe(null);
  });
  it("Space sounds while held; Up glides; Right bends; Escape lets go", () => {
    const { s, log } = make();
    s.focus(); key(s, " "); key(s, " ", "keydown", { repeat: true });
    expect(log()).toEqual(["on 57"]);
    expect(s.getAttribute("aria-valuetext")).toBe("A 3, note 4 of 6, playing");
    key(s, "ArrowUp"); run(45); run(45);
    expect(log()).toEqual(["move 58.5", "move 59"]);
    key(s, "ArrowRight"); key(s, "ArrowRight", "keyup");
    expect(log()).toEqual(["move 60", "move 59"]);
    key(s, "Escape"); key(s, " ", "keyup");
    expect(log()).toEqual(["off 59"]);
    key(s, "Enter"); s.blur(); expect(log()).toEqual(["on 59", "off 59"]);
  });
  it("two quick presses glide on from the pitch that sounds, not from a target", () => {
    const { s, log } = make();
    s.focus(); key(s, " "); key(s, "ArrowUp"); run(45); key(s, "ArrowUp"); log();
    run(1); expect(Number(log()[0].slice(5))).toBeLessThan(58.7);
    run(100); expect(log()).toEqual(["move 62"]);
  });
  it("leaves keys it has no use for alone", () => {
    const { s } = make();
    expect(key(s, "ArrowRight").defaultPrevented).toBe(false);
    expect(key(s, "a").defaultPrevented).toBe(false);
    expect(key(s, "ArrowUp", "keydown", { metaKey: true }).defaultPrevented).toBe(false);
    expect(key(s, " ").defaultPrevented).toBe(true);
  });
});

describe("ribbons: fingers", () => {
  it("targets hold, the space between glides, and sideways bends from where it was touched", () => {
    const { s, log, notes } = make(); // 50 px a note, D3 centred at 275
    pointer(s, "pointerdown", 80, 275); pointer(s, "pointermove", 80, 262);
    expect(log()).toEqual(["on 50"]); // still inside the hold
    pointer(s, "pointermove", 80, 250); expect(log()).toEqual(["move 51"]);
    pointer(s, "pointermove", 55, 225); expect(log()).toEqual(["move 51.5"]);
    pointer(s, "pointerup", 55, 225); pointer(s, "lostpointercapture", 55, 225); expect(log()).toEqual(["off 51.5"]);
    expect(notes).toEqual([]);
  });
  it("lights the target a finger holds, for each finger, and shows no key outline", () => {
    const { s } = make(), held = () => [...host.querySelectorAll(".es-ribbon-pill.es-held")].map((p) => p.textContent);
    pointer(s, "pointerdown", 50, 275); pointer(s, "pointerdown", 50, 25, { pointerId: 2 });
    expect(held()).toEqual(["D3", "D4"]);
    pointer(s, "pointerup", 50, 275); expect(held()).toEqual(["D4"]);
    expect(host.querySelector(".es-chosen")).toBe(null);
  });
  it("a pen's pressure is sent even when the pitch stays", () => {
    const { s, notes } = make(), pen = (pressure) => ({ pointerType: "pen", pressure });
    pointer(s, "pointerdown", 50, 275, pen(0.3)); pointer(s, "pointermove", 50, 275, pen(0.8)); pointer(s, "pointermove", 50, 275, pen(0.3));
    expect(notes.map((e) => [e.type, e.press])).toEqual([["on", 0.3], ["move", 0.8], ["move", 0.3]]);
  });
  it("a very slow slide is not lost", () => {
    const { s, notes } = make();
    pointer(s, "pointerdown", 50, 260);
    for (let i = 1; i <= 100; i++) pointer(s, "pointermove", 50, 260 - i * 0.01); // a hundredth of a pixel at a time
    expect(notes.at(-1).pitch).toBeCloseTo(50.1, 1);
  });
  it("a new chord glides a held finger to its new target and keeps the note", () => {
    const { r, s, notes, log } = make();
    pointer(s, "pointerdown", 50, 275);
    const id = notes[0].id; log();
    r.update({ ribbons: one({ set: { tonic: 0, pcs: [0, 4, 7] }, low: 52, high: 64 }) }); // E3 at the bottom
    run(45); run(45);
    expect(notes.every((e) => e.id === id)).toBe(true);
    expect(log()).toEqual(["move 51.5", "move 52"]);
  });
  it("a held finger lands on the nearest new target, wherever it is, and moves on from there", () => {
    const { r, s, log } = make({ glide: 0 });
    pointer(s, "pointerdown", 50, 25); log(); // D4, at the top
    r.update({ ribbons: [{ ...one()[0], name: "New name", set: { tonic: 7, pcs: [7, 11, 2] }, low: 59, high: 79 }] }); // B3 D4 G4 B4 D5 G5: D4 is second from the bottom
    expect(log()).toEqual([]); // the common tone stays put
    expect(host.querySelector(".es-ribbon-pill.es-held").textContent).toBe("D4");
    pointer(s, "pointermove", 50, -25); expect(log()).toEqual(["move 67"]); // one target up
    pointer(s, "pointerup", 50, -25); pointer(s, "pointerdown", 50, 25); expect(log()).toEqual(["off 67", "on 79"]); // a new touch is where it is
  });
  it("a piece's own feel answers in place of the ribbons'", () => {
    const feel = vi.fn(({ place }, lane) => ({ base: lane.vt[Math.round(place)], pitch: lane.vt[Math.round(place)] + 0.25, timbre: 0.1, press: 0.2 }));
    const { s, notes } = make({ feel });
    pointer(s, "pointerdown", 50, 225);
    expect(notes[0]).toMatchObject({ type: "on", ribbon: 0, pitch: 52.25, timbre: 0.1, press: 0.2 });
    expect(feel.mock.calls[0][0]).toMatchObject({ place: 1, dx: 0, width: 100, across: 0.5, keys: false, pen: false });
    pointer(s, "pointerup", 50, 225); s.focus(); key(s, " ");
    expect(feel.mock.lastCall[0]).toMatchObject({ place: 1, keys: true });
  });
  it("spells its notes and its set as the piece says", () => {
    const { s } = make({ ribbons: one({ names: (p) => (p === 54 ? ["G♭", "♭7"] : ["X", ""]), words: "its own words" }) });
    expect(pills()).toContain("G♭♭7");
    s.focus(); key(s, "ArrowDown"); expect(s.getAttribute("aria-valuetext")).toBe("G flat, flat 7, note 3 of 6");
    expect(s.getAttribute("aria-label")).toBe("Low ribbon, its own words");
  });
  it("lets every note go on release, and a new bend doesn't end them", () => {
    const { r, s, log } = make();
    pointer(s, "pointerdown", 50, 275); r.update({ bend: 0 }); expect(log()).toEqual(["on 50"]);
    r.release(); pointer(s, "pointermove", 50, 25); expect(log()).toEqual(["off 50"]);
  });
  it("offers places that aren't pitches: the piece names and sounds them, again when what it reads changes", () => {
    let line = 60;
    const feel = ({ place }, lane) => { const step = lane.vt[Math.round(place)]; return { base: step, pitch: step === 2 ? null : line + step, timbre: 0.5, press: 0.5 }; };
    const { r, s, notes, log } = make({ feel, ribbons: one({ set: undefined, targets: [-2, -1, 1, 2], names: (n) => [`${n > 0 ? "+" : "−"}${Math.abs(n)}`, n > 0 ? "above" : "below"], stability: null, words: "steps from the line", aside: true }) });
    expect(pills().sort()).toEqual(["+1above", "+2above", "−1below", "−2below"].sort());
    expect(host.querySelector(".es-ribbons-stability > div").hidden).toBe(true);
    expect(host.querySelector(".es-ribbon").classList.contains("es-aside")).toBe(true);
    pointer(s, "pointerdown", 50, 180); expect(log()).toEqual(["on 59"]);
    expect(host.querySelector(".es-ribbon-pill.es-held").textContent).toBe("−1below");
    line = 65; r.refresh(0); expect(log()).toEqual(["move 64"]);
    r.refresh(0); expect(log()).toEqual([]);                       // nothing changed, nothing said
    r.update({ ribbons: r.state.ribbons }); expect(log()).toEqual([]); // and the finger keeps its place
    pointer(s, "pointermove", 50, 10); expect(notes.splice(0).map((e) => e.pitch)).toEqual([null]);
    expect(host.querySelector(".es-ribbon-read").textContent).toBe("no note");
    pointer(s, "pointerup", 50, 10); s.focus(); key(s, " "); key(s, "ArrowDown");
    expect(notes.at(-1)).toMatchObject({ type: "move", pitch: 66 });
  });
  it("fades the fingers a piece holds back, and draws an aside narrower", () => {
    const { r, surfaces, notes } = make({ ribbons: [...one(), ...one({ name: "More", aside: true })] });
    expect(host.querySelector(".es-ribbons-board").style.gridTemplateColumns).toContain(".72fr");
    pointer(surfaces[0], "pointerdown", 50, 275); pointer(surfaces[1], "pointerdown", 50, 275, { pointerId: 2 });
    r.quiet([notes[0].id]);
    expect([...host.querySelectorAll(".es-ribbon-finger")].map((d) => d.classList.contains("es-quiet"))).toEqual([true, false]);
    r.quiet([]); expect(host.querySelector(".es-quiet")).toBe(null);
  });
  it("ghost lights the nearest target for a moment; destroy ends what sounds", () => {
    vi.useFakeTimers({ toFake: ["setTimeout"] });
    const { r, s, log } = make();
    r.ghost(57.2, 100); expect(host.querySelector(".es-ribbon-pill.es-ghost").textContent).toBe("A3");
    vi.advanceTimersByTime(150); expect(host.querySelector(".es-ghost")).toBe(null);
    vi.useRealTimers();
    pointer(s, "pointerdown", 50, 275); r.destroy();
    expect(log()).toEqual(["on 50", "off 50"]); expect(host.children).toHaveLength(0);
  });
});
