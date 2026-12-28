// @vitest-environment happy-dom
// SPDX-License-Identifier: CC0-1.0
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createChordPads } from "./chord-pads.js";
import { keyboardProblems, setSingleKeyShortcuts } from "../keyboard.js";

const CHART = ["Cmaj7", "Am7", "Dm7", "G7"];
let host, log, made;
beforeEach(() => { host = document.createElement("div"); document.body.replaceChildren(host); log = []; made = []; });
afterEach(() => { made.forEach((p) => p.destroy()); setSingleKeyShortcuts(true); vi.useRealTimers(); });
const make = (opts = {}) => {
  const p = createChordPads(host, { chords: CHART, onChoose: (i) => log.push(`on ${i}`), onRelease: (i) => log.push(`off ${i}`), ...opts });
  made.push(p); return p;
};
const pads = () => [...host.querySelectorAll("button")];
const names = () => pads().map((b) => b.getAttribute("aria-label"));
const pressed = () => pads().map((b) => b.getAttribute("aria-pressed") === "true").indexOf(true);
const key = (type, k, target = document.body, more = {}) => {
  const e = new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true, ...more }); target.dispatchEvent(e); return e;
};
const point = (type, target, pointerId = 1) => target.dispatchEvent(Object.assign(new Event(type, { bubbles: true }), { pointerId, button: 0 }));

describe("chord pads", () => {
  it("names each pad with its chord and its key, and says which is chosen", () => {
    make({ value: 3 });
    expect(names()).toEqual(["Cmaj7, key 1", "Am7, key 2", "Dm7, key 3", "G7, key 4"]);
    expect(pressed()).toBe(3);
    expect(host.querySelector("[role=group]").getAttribute("aria-label")).toBe("Chords");
    expect(keyboardProblems(host)).toEqual([]);
  });

  it("number keys choose, from anywhere, for as long as they're held", () => {
    const p = make();
    expect(key("keydown", "4").defaultPrevented).toBe(true);
    key("keydown", "4", document.body, { repeat: true });
    expect([p.value, pressed()]).toEqual([3, 3]);
    key("keyup", "4");
    key("keydown", "9"); // no ninth pad
    expect(log).toEqual(["on 3", "off 3"]);
  });

  it("finds the digits by place where they need Shift", () => {
    make();
    key("keydown", "é", document.body, { code: "Digit2" }); key("keyup", "é", document.body, { code: "Digit2" });
    key("keydown", "@", document.body, { code: "Digit2", shiftKey: true });
    expect(log).toEqual(["on 1", "off 1"]);
  });

  it("leaves the digits alone while typing, with a modifier, in a dialog, hidden or disabled", () => {
    const p = make();
    const field = document.createElement("input"), box = document.createElement("div"), inBox = document.createElement("button");
    box.setAttribute("role", "dialog"); box.append(inBox); document.body.append(field, box);
    key("keydown", "1", field); key("keydown", "1", inBox); key("keydown", "1", document.body, { metaKey: true });
    p.update({ hidden: true }); key("keydown", "1");
    p.update({ hidden: false, disabled: true }); key("keydown", "1");
    expect(log).toEqual([]);
  });

  it("shows no digits when single-key shortcuts are off, or past nine", () => {
    make({ chords: Array.from({ length: 10 }, () => "C") });
    expect(names().slice(8)).toEqual(["C, key 9", "C"]);
    setSingleKeyShortcuts(false);
    expect(names()[0]).toBe("C");
    expect(pads()[0].firstChild.hidden).toBe(true);
    key("keydown", "1");
    expect(log).toEqual([]);
  });

  it("answers as the pad goes down, again if already chosen, and the click after adds nothing", () => {
    make();
    for (let k = 0; k < 2; k++) { point("pointerdown", pads()[1]); expect(log.at(-1)).toBe("on 1"); point("pointerup", pads()[1]); pads()[1].click(); }
    expect(log).toEqual(["on 1", "off 1", "on 1", "off 1"]);
  });

  it("a chord that has taken over isn't cut by the one before coming up", () => {
    make();
    point("pointerdown", pads()[0], 1); point("pointerdown", pads()[2], 2);
    point("pointerup", pads()[0], 1); expect(log).toEqual(["on 0", "on 2"]);
    point("pointerup", pads()[2], 2); expect(log.at(-1)).toBe("off 2");
  });

  it("a click with no press (switch or voice control) plays for a moment", () => {
    vi.useFakeTimers();
    make(); pads()[2].click();
    expect(log).toEqual(["on 2"]);
    vi.runAllTimers();
    expect(log).toEqual(["on 2", "off 2"]);
  });

  it("is one Tab stop: arrows move without playing, Space plays while held", () => {
    make({ value: 1 });
    const stops = () => pads().map((b) => b.tabIndex);
    expect(stops()).toEqual([-1, 0, -1, -1]);
    pads()[1].focus(); key("keydown", "ArrowRight", pads()[1]);
    expect(document.activeElement).toBe(pads()[2]);
    expect(stops()).toEqual([-1, -1, 0, -1]);
    expect(log).toEqual([]);
    key("keydown", " ", pads()[2]); key("keyup", " ", pads()[2]);
    expect(log).toEqual(["on 2", "off 2"]);
  });

  it("lets go when the window loses focus, when the chart changes and when it's removed", () => {
    const p = make();
    key("keydown", "1"); globalThis.dispatchEvent(new Event("blur"));
    key("keydown", "2"); p.update({ chords: ["Fm7", { symbol: "B♭7" }], value: 0 });
    expect(log).toEqual(["on 0", "off 0", "on 1", "off 1"]);
    expect(names()).toEqual(["Fm7, key 1", "B♭7, key 2"]);
    key("keyup", "2"); key("keydown", "1"); p.destroy(); key("keydown", "2");
    expect(log.slice(4)).toEqual(["on 0", "off 0"]);
    expect(host.children.length).toBe(0);
  });

  it("setting the value from outside is silent", () => {
    const p = make(); p.update({ value: 2 });
    expect([pressed(), p.value, log]).toEqual([2, 2, []]);
  });

  it("shows and says a chord's detail, and changes it without redrawing the pads", () => {
    const p = make({ chords: [{ symbol: "Dm7", detail: "IIm7" }, "G7"] });
    const first = pads()[0], small = first.querySelector(".es-chord-detail");
    expect([names(), small.textContent, small.hidden]).toEqual([["Dm7, IIm7, key 1", "G7, key 2"], "IIm7", false]);
    p.update({ chords: ["Dm7", "G7"] });
    expect([pads()[0], names()[0], small.hidden]).toEqual([first, "Dm7, key 1", true]);
  });
});
