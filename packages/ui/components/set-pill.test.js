// @vitest-environment happy-dom
// SPDX-License-Identifier: CC0-1.0
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createSetPill, namedSet, nameSet } from "./set-pill.js";
import { createPlayedNotes } from "../played-notes.js";
import { inlineStyles } from "../tools/inline-styles.mjs";

let host;
beforeEach(() => { document.body.innerHTML = "<div></div>"; host = document.body.firstChild; });
const button = () => host.querySelector(".es-set-btn");

describe("the set pill", () => {
  it("names the set and its number, in words for a screen reader", () => {
    createSetPill(host, { set: namedSet("major", 6), label: "Reference set" });
    expect(button().textContent).toBe("F♯ majorPCS 3434");
    expect(button().getAttribute("aria-label")).toBe("Reference set: F sharp major, set number 3434. Change");
    expect(button().getAttribute("aria-haspopup")).toBe("dialog");
  });
  it("changes by the ring, a named set and the tonic, and never empties", () => {
    const onChange = vi.fn(), pill = createSetPill(host, { set: namedSet("major-pentatonic", 0), onChange });
    pill.open();
    expect(host.querySelector("dialog").open).toBe(true);
    host.querySelector('[data-pc="4"]').dispatchEvent(new Event("click"));
    expect(onChange).toHaveBeenLastCalledWith({ pcs: [0, 2, 7, 9], tonic: 0, name: undefined });
    expect(host.querySelector(".es-set-named").value).toBe("");
    const named = host.querySelector(".es-set-named"); named.value = "dorian"; named.dispatchEvent(new Event("change"));
    expect(pill.set).toEqual(namedSet("dorian", 0));
    const tonic = host.querySelector(".es-set-tonic"); tonic.value = "2"; tonic.dispatchEvent(new Event("change"));
    expect(pill.set).toEqual(namedSet("dorian", 2));
    pill.update({ set: { pcs: [3], tonic: 3 } });
    const calls = onChange.mock.calls.length;
    host.querySelector('[data-pc="3"]').dispatchEvent(new Event("click"));
    expect(onChange.mock.calls.length).toBe(calls);
    expect([...pill.set.pcs]).toEqual([3]);
  });
  it("finds a name for notes that have one on that tonic", () => {
    expect(nameSet(new Set([9, 0, 2, 4, 7]), 9).name).toBe("Minor pentatonic");
    expect(nameSet([9, 0, 2, 4, 7], 0).name).toBe("Major pentatonic");
    expect(nameSet([0, 1], 0).name).toBeUndefined();
  });
  it("stays hidden when hidden", () => {
    const pill = createSetPill(host, { hidden: true });
    expect(pill.el.hidden).toBe(true);
  });
});

describe("played notes as MIDI", () => {
  const on = (id, pitch, more = {}) => ({ type: "on", id, pitch, timbre: 0.5, press: 0.5, ...more });
  it("gives each note a channel, with its pitch, slide and pressure before it starts", () => {
    const out = [], midi = createPlayedNotes((b) => out.push(b));
    midi.play(on("a", 60.5)); midi.play(on("b", 64));
    const [bendA, slideA, pressA, noteA, , , , noteB] = out;
    expect(noteA).toEqual([0x91, 61, 96]);
    expect((((bendA[2] << 7) | bendA[1]) - 8192) / 8192 * 48).toBeCloseTo(-0.5, 1);
    expect([slideA, pressA]).toEqual([[0xb1, 74, 64], [0xd1, 64]]);
    expect(noteB[0]).toBe(0x92);
    out.length = 0;
    midi.play({ type: "off", id: "a", pitch: 60 });
    expect(out).toEqual([[0x81, 61, 64]]);
    midi.release();
    expect(midi.count).toBe(0);
  });
  it("shares channel 1 without MPE, and bends only a note on its own", () => {
    const out = [], midi = createPlayedNotes((b) => out.push(b), { mpe: false, bend: 2 });
    midi.play(on("a", 60)); midi.play({ type: "move", id: "a", pitch: 61 });
    expect(out.at(-1)).toEqual([0xe0, 0, 96]);
    midi.play(on("b", 64)); out.length = 0;
    midi.play({ type: "move", id: "b", pitch: 65 });
    expect(out).toEqual([]);
  });
  it("a sixteenth note takes the oldest one's channel", () => {
    const out = [], midi = createPlayedNotes((b) => out.push(b));
    for (let i = 0; i < 16; i++) midi.play(on(`n${i}`, 60 + i));
    expect(midi.count).toBe(15);
    expect(out).toContainEqual([0x81, 60, 64]);
  });
});

describe("one-file pages", () => {
  it("carry the suite's stylesheets and one copy of each font", () => {
    const html = inlineStyles('<!-- from a checkout only: x --><script src="audit.js"></script><!-- /from a checkout only --><link rel="stylesheet" href="../../packages/ui/fonts.css"><link rel="stylesheet" href="../../packages/ui/tokens/tokens.css">');
    expect(html).not.toMatch(/<link|audit\.js/);
    expect(html.match(/@font-face\{/g)).toHaveLength(2);
    expect(html.match(/data:font/g)).toHaveLength(2);
    expect(() => inlineStyles("<p>")).toThrow(/tokens/);
  });
});
