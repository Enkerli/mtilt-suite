// @vitest-environment happy-dom
// SPDX-License-Identifier: CC0-1.0
import { beforeEach, describe, expect, it } from "vitest";
import { createMeter } from "./meter.js";

let host;
beforeEach(() => { host = document.createElement("div"); document.body.replaceChildren(host); });
const q = (c) => host.querySelector(c);
const spoken = (el) => `${el.getAttribute("aria-label")}, ${el.getAttribute("aria-valuetext")}`;

describe("meter", () => {
  it("says its name and value in words", () => {
    const m = createMeter(host, { dimension: "pressure", value: 64 });
    expect(m.el.getAttribute("role")).toBe("meter");
    expect(spoken(m.el)).toBe("Pressure, 64");
    expect(m.text).toBe("Pressure, 64");
    expect(["min", "max", "now"].map((k) => m.el.getAttribute(`aria-value${k}`))).toEqual(["0", "127", "64"]);
    expect(q(".es-meter-value").textContent).toBe("64");
  });
  it("is hidden until a value arrives, when asked; stays at rest; hides again when nothing is sent", () => {
    const m = createMeter(host, { dimension: "slide", whenSent: true });
    expect(m.el.hidden).toBe(true);
    m.update({ value: 0 }); expect(m.el.hidden).toBe(false); // resting is a value too
    m.update({ value: 90 }); m.update({ value: 0 }); expect(m.el.hidden).toBe(false);
    m.update({ value: null }); expect(m.el.hidden).toBe(true); expect(m.value).toBe(null);
    m.update({ value: 5, hidden: true }); expect(m.el.hidden).toBe(true); // the page's own hiding wins
  });
  it("shown before anything is sent, it says so instead of claiming zero", () => {
    const m = createMeter(host, { dimension: "breath" });
    expect(m.el.hidden).toBe(false);
    expect(m.text).toBe("Breath, nothing sent yet");
    m.update({ value: NaN }); expect(m.text).toBe("Breath, nothing sent yet");
    expect(q(".es-meter-fill").style.width).toBe("0%");
  });
  it("shows the CC where there is one, and the one it is given", () => {
    const cc = (o) => { createMeter(host, o); return [q(".es-meter-cc").textContent, q(".es-meter").getAttribute("aria-description")]; };
    expect(cc({ dimension: "breath" })).toEqual(["CC 2", "CC 2"]);
    expect(cc({ dimension: "slide", cc: 1 })).toEqual(["CC 1", "CC 1"]);
    expect(cc({ dimension: "slide", cc: null })).toEqual(["", null]);
    expect(cc({ dimension: "pressure" })).toEqual(["", null]);
  });
  it("bend goes either way from the middle, and never reads minus zero", () => {
    const m = createMeter(host, { dimension: "bend", value: 1 }), bar = () => [q(".es-meter-fill").style.left, q(".es-meter-fill").style.width];
    expect(q(".es-meter-centre").hidden).toBe(false);
    expect(bar()).toEqual(["50%", "25%"]);
    expect([q(".es-meter-value").textContent, m.text]).toEqual(["+1.0 st", "Bend, 1 semitone up"]);
    m.update({ value: -0.5 }); expect(bar()).toEqual(["37.5%", "12.5%"]); expect(m.text).toBe("Bend, 0.5 semitones down");
    m.update({ value: -0.01 }); expect([q(".es-meter-value").textContent, m.text]).toEqual(["0.0 st", "Bend, none"]);
  });
  it("a value past its range fills the bar and still reads true", () => {
    const m = createMeter(host, { dimension: "bend", value: 12 });
    expect(q(".es-meter-fill").style.width).toBe("50%");
    expect(m.el.getAttribute("aria-valuenow")).toBe("2");
    expect(m.text).toBe("Bend, 12 semitones up");
  });
  it("colours come from tokens; a source with no dimension has none of its own", () => {
    const m = createMeter(host, { dimension: "expression" });
    expect(m.el.style.getPropertyValue("--es-meter-ink")).toBe("var(--es-ink-expr)");
    expect(createMeter(host, { label: "Tilt", cc: 20, value: 0.5, max: 1 }).text).toBe("Tilt, 0.50");
    expect(q(".es-meter").style.getPropertyValue("--es-meter-ink")).toBe("");
  });

  it("shows where a setting asked the value to be, and says both", () => {
    const m = createMeter(document.body, { label: "Rests", min: 0, max: 1, value: 0.2, target: 0.5, format: (v) => `${Math.round(v * 100)}%` });
    const tick = m.el.querySelector(".es-meter-target");
    expect([tick.hidden, tick.style.left]).toEqual([false, "50%"]);
    expect(m.text).toBe("Rests, 20%, asked for 50%");
    m.update({ target: null });
    expect([tick.hidden, m.text]).toEqual([true, "Rests, 20%"]);
  });
});
