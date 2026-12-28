// @vitest-environment happy-dom
// SPDX-License-Identifier: CC0-1.0
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createSlider } from "./slider.js";
import { createRangeSlider, midiName, semitoneSpan } from "./range-slider.js";
import { createSegmented } from "./segmented.js";
import { createTabs } from "./tabs.js";
import { createTitlePill } from "./title-pill.js";
import { createToggle } from "./toggle.js";
import { autoFormat, parseTyped } from "./value-field.js";

let host;
beforeEach(() => { host = document.createElement("div"); document.body.replaceChildren(host); });
afterEach(() => vi.useRealTimers());
const key = (el, k, more = {}) => { const e = new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...more }); el.dispatchEvent(e); return e; };
const pointer = (el, type, x, y = 0, more = {}) => {
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, ...more });
  Object.defineProperty(e, "pointerId", { value: 1 });
  el.dispatchEvent(e);
};
const type = (input, text, k = "Enter") => { input.focus(); input.value = text; key(input, k); };

describe("typed values", () => {
  it("reads numbers the way a musicker writes them", () => {
    for (const [text, v] of [["−3", -3], ["-3", -3], ["+7", 7], ["0,5", 0.5], [".5", 0.5], ["1.8k", 1800], ["1.8 kHz", 1800], ["40 Hz", 40]]) expect(parseTyped(text)?.value, text).toBe(v);
    expect(parseTyped("35%")).toEqual({ value: 35, percent: true });
    for (const bad of ["", " ", "loud", "3.4.5", "1 2"]) expect(parseTyped(bad), bad).toBe(null);
  });
  it("shows three figures, thousands as k, and a real minus sign", () => {
    expect([0.5, 12.34, 440, 1800, 16000, -2.5].map(autoFormat)).toEqual(["0.50", "12.3", "440", "1.80k", "16.0k", "−2.50"]);
  });
});

describe("slider with steppers", () => {
  const make = (opts) => {
    const onChange = vi.fn(), s = createSlider(host, { label: "Brightness", min: 0, max: 100, step: 1, value: 50, onChange, ...opts });
    const q = (c) => host.querySelector(c);
    return { s, onChange, track: q("[role=slider]"), val: q("input"), less: q("[data-d='-1']"), more: q("[data-d='1']") };
  };
  it("is named by its label and says its value and the end it leans to", () => {
    const { s, track, val } = make({ ends: ["darker", "brighter"], format: (v) => `${v} %` });
    expect(document.getElementById(track.getAttribute("aria-labelledby")).textContent).toBe("Brightness");
    expect(val.getAttribute("aria-labelledby")).toBe(track.getAttribute("aria-labelledby"));
    expect(track.getAttribute("aria-valuetext")).toBe("50 %, in the middle");
    s.update({ value: 80 });
    expect(track.getAttribute("aria-valuetext")).toBe("80 %, toward brighter");
    expect(track.getAttribute("aria-valuenow")).toBe("80");
  });
  it("keys: arrows, Shift, Page, Home, End, Backspace", () => {
    const { s, track } = make({ default: 20 });
    const after = (k, more) => { expect(key(track, k, more).defaultPrevented).toBe(true); return s.value; };
    expect(after("ArrowRight")).toBe(51);
    expect(after("ArrowDown")).toBe(50);
    expect(after("ArrowUp", { shiftKey: true })).toBe(50.1);
    expect(after("Home")).toBe(0);
    expect(after("PageUp")).toBe(10);
    expect(after("End")).toBe(100);
    expect(after("PageDown")).toBe(90);
    expect(after("Backspace")).toBe(20);
    expect(key(track, " ").defaultPrevented).toBe(false); // Space stays the page's play key
  });
  it("onReset takes the place of setting the default, for an engine that keeps its own", () => {
    const onReset = vi.fn(), { s, track, onChange } = make({ default: 20, onReset });
    key(track, "Backspace");
    expect(onReset).toHaveBeenCalledWith(20);
    expect(s.value).toBe(50);
    expect(onChange).not.toHaveBeenCalled();
  });
  it("whole numbers always move by one, even where a hundredth of the track would round to nothing", () => {
    const { s, track, more } = make({ min: 1, max: 8, step: null, value: 4, curve: "int" });
    key(track, "ArrowRight"); expect(s.value).toBe(5);
    key(track, "ArrowRight", { shiftKey: true }); expect(s.value).toBe(6);
    more.click(); expect(s.value).toBe(7);
  });
  it("typed values: Enter keeps, Escape restores, unreadable text changes nothing", () => {
    const onUnreadable = vi.fn();
    const { s, onChange, val, track } = make({ onUnreadable });
    type(val, "72.5"); expect(s.value).toBe(72.5); expect(document.activeElement).toBe(track);
    type(val, "900"); expect(s.value).toBe(100);
    onChange.mockClear();
    type(val, "3", "Escape"); expect(s.value).toBe(100); expect(val.value).toBe("100");
    type(val, "loud"); expect(s.value).toBe(100); expect(onUnreadable).toHaveBeenCalledWith("loud");
    type(val, ""); expect(s.value).toBe(100);
    expect(onChange).not.toHaveBeenCalled();
  });
  it("focusing the field and leaving it never changes the value", () => {
    const { s, onChange, val } = make({ min: 40, max: 16000, step: null, curve: "exp", value: 1234.56789 });
    val.focus(); val.blur();
    expect(s.value).toBe(1234.56789);
    expect(onChange).not.toHaveBeenCalled();
    expect(val.value).toBe("1.23k");
  });
  it("a 0 to 1 value shown as a percentage is typed as one", () => {
    const { s, val } = make({ min: 0, max: 1, step: null, value: 0.35, format: (v) => `${Math.round(v * 100)}%` });
    type(val, "40"); expect(s.value).toBe(0.4);
    type(val, "62%"); expect(s.value).toBe(0.62);
  });
  it("drags from where it is, never jumping to the pointer; a vertical pull is finer", () => {
    const { s, track } = make({ step: null });
    track.getBoundingClientRect = () => ({ width: 200, left: 0, right: 200, top: 0, bottom: 8 });
    pointer(track, "pointerdown", 10); expect(s.value).toBe(50);
    pointer(track, "pointermove", 30); expect(s.value).toBeCloseTo(60);
    pointer(track, "pointermove", 50, 0, { shiftKey: true }); expect(s.value).toBeCloseTo(61);
    pointer(track, "pointerup", 50);
    pointer(track, "pointermove", 90); expect(s.value).toBeCloseTo(61);
    pointer(track, "pointerdown", 10, 100); pointer(track, "pointermove", 10, 60); pointer(track, "pointerup", 10, 60);
    expect(s.value).toBeCloseTo(63);
  });
  it("the wheel moves it only while it has focus", () => {
    const { s, track } = make();
    const wheel = () => track.dispatchEvent(Object.assign(new Event("wheel", { bubbles: true, cancelable: true }), { deltaY: -100, deltaMode: 0 }));
    wheel(); expect(s.value).toBe(50);
    track.focus(); wheel(); expect(s.value).toBe(51);
  });
  it("steppers repeat while held, stop on release, and are off at the ends", () => {
    vi.useFakeTimers();
    const { s, more, less } = make({ value: 90 });
    pointer(more, "pointerdown", 0); expect(s.value).toBe(91);
    vi.advanceTimersByTime(600); expect(s.value).toBeGreaterThan(92);
    pointer(more, "pointerup", 0); const v = s.value;
    vi.advanceTimersByTime(1000); expect(s.value).toBe(v);
    s.update({ value: 100 }); expect(more.disabled).toBe(true); expect(less.disabled).toBe(false);
  });
  it("menu: right-click or a long press offers Reset to default and Type a value; Escape closes it", () => {
    vi.useFakeTimers();
    const { s, track, val } = make({ default: 20 });
    const items = () => [...host.querySelectorAll("[role=menuitem]")];
    track.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
    expect(items().map((b) => b.textContent)).toEqual(["Reset to default (20.0)", "Type a value"]);
    key(document.activeElement, "ArrowDown"); expect(document.activeElement).toBe(items()[1]);
    key(document.activeElement, "Escape"); expect(items()).toHaveLength(0); expect(document.activeElement).toBe(track);
    pointer(track, "pointerdown", 5); vi.advanceTimersByTime(700);
    items()[0].click(); expect(s.value).toBe(20);
    key(track, "F10", { shiftKey: true }); items()[1].click(); expect(document.activeElement).toBe(val);
  });
  it("disabled: still there to read, and nothing moves it; hidden: gone", () => {
    const { s, track, val, more } = make({ disabled: true });
    expect(track.getAttribute("aria-disabled")).toBe("true");
    key(track, "End"); more.click(); type(val, "3");
    expect(s.value).toBe(50);
    expect(val.readOnly).toBe(true);
    s.update({ hidden: true }); expect(s.el.hidden).toBe(true);
  });
});

describe("range slider with steppers", () => {
  const make = (opts) => {
    const r = createRangeSlider(host, { label: "Passage", names: ["Start", "End"], steppers: true, min: 0, max: 12, step: 0.01, values: [1, 3], format: (v) => `${v.toFixed(2)} s`, span: (d) => `${d.toFixed(2)} seconds long`, ...opts });
    return { r, thumbs: [...host.querySelectorAll("[role=slider]")], fields: [...host.querySelectorAll("input")], steps: [...host.querySelectorAll(".es-stepper")] };
  };
  it("is unchanged without steppers", () => {
    createRangeSlider(host, {});
    expect(host.querySelectorAll("input, .es-stepper, .es-range-readout")).toHaveLength(0);
    expect(host.querySelector("[role=slider]").getAttribute("aria-label")).toBe("Range low");
  });
  it("names both ends, their fields and their steppers", () => {
    const { r, thumbs, fields, steps } = make();
    expect(r.el.getAttribute("aria-label")).toBe("Passage");
    expect(thumbs.map((t) => t.getAttribute("aria-label"))).toEqual(["Start", "End"]);
    expect(thumbs[1].getAttribute("aria-valuetext")).toBe("3.00 s");
    expect(fields.map((f) => f.getAttribute("aria-label"))).toEqual(["Start, type a value", "End, type a value"]);
    expect(steps.map((b) => b.getAttribute("aria-label"))).toEqual(["Start earlier", "Start later", "End earlier", "End later"]);
    expect(make({ names: ["Lowest", "Highest"] }).steps[1].getAttribute("aria-label")).toBe("Lowest higher");
  });
  it("keys: arrows, Shift, Page, Home, End, Backspace, never crossing", () => {
    const { r, thumbs } = make({ step: 1, max: 100, values: [20, 50] });
    const low = (k, more) => { key(thumbs[0], k, more); return r.values[0]; };
    expect(low("ArrowRight")).toBe(21);
    expect(low("ArrowUp", { shiftKey: true })).toBe(33);
    expect(low("PageDown")).toBe(23);
    expect(low("End")).toBe(50);
    expect(low("Home")).toBe(0);
    expect(low("Backspace")).toBe(20);
  });
  it("typed values and steppers stop at the other end", () => {
    const { r, fields, steps, thumbs } = make();
    type(fields[0], "2.5"); expect(r.values).toEqual([2.5, 3]); expect(document.activeElement).toBe(thumbs[0]);
    type(fields[0], "9"); expect(r.values).toEqual([3, 3]);
    steps[2].click(); expect(r.values).toEqual([3, 3]); expect(steps[2].getAttribute("aria-disabled")).toBe("true");
    steps[0].click(); expect(r.values).toEqual([2.88, 3]);
    type(fields[1], "4", "Escape"); type(fields[1], "soon"); expect(r.values).toEqual([2.88, 3]);
  });
  it("says the span in words", () => {
    make(); expect(host.querySelector(".es-range-readout").textContent).toBe("1.00 s to 3.00 s, 2.00 seconds long");
    make({ min: 0, max: 127, step: 1, values: [36, 65], format: midiName, span: semitoneSpan });
    expect(host.querySelector(".es-range-readout").textContent).toBe("C2 to F4, 2 octaves and 5 semitones");
    expect([1, 7, 12, 25].map(semitoneSpan)).toEqual(["1 semitone", "7 semitones", "1 octave", "2 octaves and 1 semitone"]);
  });
  it("disabled and hidden", () => {
    const { r, thumbs, steps, fields } = make({ disabled: true });
    key(thumbs[0], "End"); steps[1].click(); type(fields[1], "9");
    expect(r.values).toEqual([1, 3]);
    expect(thumbs[0].getAttribute("aria-disabled")).toBe("true");
    r.update({ hidden: true }); expect(r.el.hidden).toBe(true);
  });
});

describe("segmented strip", () => {
  it("is a named group of real radio buttons; choosing reports once", () => {
    const onChange = vi.fn();
    const s = createSegmented(host, { label: "Surface", options: ["Pads", { value: "keys", label: "Keys" }], value: "Pads", onChange });
    const group = host.querySelector("[role=radiogroup]"), radios = [...host.querySelectorAll("input[type=radio]")];
    expect(document.getElementById(group.getAttribute("aria-labelledby")).textContent).toBe("Surface");
    expect(radios.map((r) => r.parentElement.textContent)).toEqual(["Pads", "Keys"]);
    expect(new Set(radios.map((r) => r.name)).size).toBe(1); // one group: the browser gives it its arrow keys
    radios[1].click();
    expect(s.value).toBe("keys"); expect(onChange.mock.calls).toEqual([["keys"]]);
    s.update({ value: "Pads" }); expect(radios[0].checked).toBe(true); expect(onChange).toHaveBeenCalledTimes(1);
  });
  it("can keep one row, and says which end holds more", () => {
    const s = createSegmented(host, { label: "Pad layout", options: ["Chromatic square", "Exquis", "Scale square"], value: "Exquis", oneRow: true });
    const strip = s.el.querySelector("[role=radiogroup]");
    expect(strip.classList.contains("es-one-row")).toBe(true);
    Object.defineProperties(strip, { clientWidth: { value: 100 }, scrollWidth: { value: 260 } });
    strip.dispatchEvent(new Event("scroll"));
    expect(strip.dataset.more).toBe("right");
    strip.scrollLeft = 160; strip.dispatchEvent(new Event("scroll"));
    expect(strip.dataset.more).toBe("left");
    s.update({ oneRow: false });
    expect(strip.classList.contains("es-one-row")).toBe(false);
  });
  it("one choice off, all off, hidden", () => {
    const s = createSegmented(host, { options: ["a", { value: "b", disabled: true }], value: "a" });
    const off = () => [...host.querySelectorAll("input")].map((r) => r.disabled);
    expect(off()).toEqual([false, true]);
    s.update({ disabled: true }); expect(off()).toEqual([true, true]);
    s.update({ hidden: true }); expect(s.el.hidden).toBe(true);
  });
});

describe("pill tabs", () => {
  it("arrows, Home and End move and choose, past a tab that is off; panels follow", () => {
    const panels = [0, 1, 2].map(() => document.body.appendChild(document.createElement("div"))), onChange = vi.fn();
    const t = createTabs(host, { label: "Sound", onChange, tabs: [{ id: "a", label: "A", panel: panels[0] }, { id: "b", label: "B", panel: panels[1], disabled: true }, { id: "c", label: "C", panel: panels[2] }] });
    const tabs = [...host.querySelectorAll("[role=tab]")];
    expect(host.querySelector("[role=tablist]").getAttribute("aria-label")).toBe("Sound");
    expect(t.selected).toBe("a");
    expect(tabs.map((b) => b.tabIndex)).toEqual([0, -1, -1]);
    tabs[0].focus(); key(tabs[0], "ArrowRight");
    expect(t.selected).toBe("c"); expect(document.activeElement).toBe(tabs[2]);
    expect(panels.map((p) => p.hidden)).toEqual([true, true, false]);
    expect(panels[2].getAttribute("aria-labelledby")).toBe(tabs[2].id);
    expect(tabs[2].getAttribute("aria-selected")).toBe("true");
    key(tabs[2], "Home"); expect(t.selected).toBe("a");
    key(tabs[0], "End"); expect(t.selected).toBe("c");
    expect(onChange.mock.calls.flat()).toEqual(["c", "a", "c"]);
    t.update({ hidden: true }); expect(t.el.hidden).toBe(true);
  });
});

describe("title pill", () => {
  it("names the group, the arrows and the dot in the musicker's words", () => {
    const onNext = vi.fn(), t = createTitlePill(host, { kind: "chart", name: "Two-five in F", atStart: true, onNext });
    const [prev, next] = host.querySelectorAll("button"), dot = host.querySelector("[role=img]");
    expect(t.el.getAttribute("aria-label")).toBe("The chart");
    expect([prev, next].map((b) => b.getAttribute("aria-label"))).toEqual(["Previous chart", "Next chart"]);
    expect(host.querySelector("[role=heading]").textContent).toBe("Two-five in F");
    expect(prev.disabled).toBe(true); expect(dot.hidden).toBe(true);
    next.click(); expect(onNext).toHaveBeenCalledOnce();
    t.update({ changed: true }); expect(dot.hidden).toBe(false); expect(dot.getAttribute("aria-label")).toBe("changed");
  });
  it("keeps the keyboard's place when an arrow reaches the end of the list", () => {
    const t = createTitlePill(host, { name: "A" }), [prev, next] = host.querySelectorAll("button");
    next.focus(); t.update({ atEnd: true }); expect(document.activeElement).toBe(prev);
  });
  it("the name opens the list when there is one; disabled and hidden", () => {
    const onOpen = vi.fn(), t = createTitlePill(host, { name: "A", onOpen });
    host.querySelector(".es-title-open").click(); expect(onOpen).toHaveBeenCalledOnce();
    t.update({ disabled: true }); expect([...host.querySelectorAll("button")].every((b) => b.disabled)).toBe(true);
    t.update({ hidden: true }); expect(t.el.hidden).toBe(true);
  });
});

describe("pill toggle", () => {
  it("says its state in its name and reports each press", () => {
    const onChange = vi.fn(), t = createToggle(host, { label: "Loop", onChange });
    expect([t.el.getAttribute("aria-label"), t.el.getAttribute("aria-pressed")]).toEqual(["Loop, off", "false"]);
    t.el.click();
    expect([t.el.getAttribute("aria-label"), t.el.getAttribute("aria-pressed")]).toEqual(["Loop, on", "true"]);
    expect(onChange).toHaveBeenCalledWith(true);
    t.update({ disabled: true }); t.el.click(); expect(t.pressed).toBe(true);
    t.update({ hidden: true }); expect(t.el.hidden).toBe(true);
  });
});
