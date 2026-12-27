// @vitest-environment happy-dom
// SPDX-License-Identifier: CC0-1.0
import { describe, it, expect, vi, beforeEach } from "vitest";
import { sliderField, stripField, suiteFields, toggleField } from "./form-fields.js";

const $ = (id) => document.getElementById(id);
const key = (el, k) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true }));
beforeEach(() => {
  vi.useFakeTimers();
  document.body.innerHTML = `
    <label id="around">Tempo <input type="range" id="bpm" min="40" max="200" step="1" value="90"><output>90</output></label>
    <label for="mix">Mix</label><input type="range" id="mix" min="0" max="1" step="0.01" value="0.5">
    <label><input type="checkbox" id="click" checked> Beat click</label>
    <label>Phrase <select id="phrase"><option value="0">all</option><option value="1">1 bar</option></select></label>
    <select id="long"><option>one</option></select>`;
});

describe("the suite's controls over a page's fields", () => {
  it("stands a slider where the range stood, named by its label, and leaves the value in the field", () => {
    const heard = [];
    $("bpm").oninput = () => heard.push(["input", $("bpm").value]);
    $("bpm").onchange = () => heard.push(["change", $("bpm").value]);
    const { control } = sliderField($("bpm"), { format: (v) => `${v} BPM` });
    const track = control.el.querySelector("[role=slider]");
    expect(control.el.textContent).toContain("Tempo");
    expect(document.querySelector("label#around")).toBe(null);   // no label left to press the first button by mistake
    key(track, "ArrowRight"); key(track, "ArrowRight");
    expect(heard).toEqual([["input", "91"], ["input", "92"]]);
    vi.advanceTimersByTime(400);
    expect(heard.at(-1)).toEqual(["change", "92"]);
    expect(heard.length).toBe(3);                                // a run of presses is one change
    expect(track.getAttribute("aria-valuetext")).toBe("92 BPM");
  });
  it("follows the page: its value, its events, its limits, disabled and hidden", async () => {
    const { control, el } = sliderField($("mix"));
    expect(document.querySelector("label[for=mix]")).toBe(null);
    $("mix").value = "0.25";
    expect(control.value).toBe(0.25);
    $("mix").max = "2"; $("mix").disabled = true;
    await Promise.resolve();
    expect(control.el.querySelector("[role=slider]").getAttribute("aria-valuemax")).toBe("2");
    expect(control.el.classList.contains("es-disabled")).toBe(true);
    expect($("mix").parentElement).toBe(el);
    $("mix").focus();
    expect(document.activeElement).toBe(control.el.querySelector("[role=slider]"));
  });
  it("makes a checkbox a pill toggle, both ways", () => {
    const changes = [];
    $("click").onchange = () => changes.push($("click").checked);
    const { control } = toggleField($("click"));
    expect(control.el.getAttribute("aria-label")).toBe("Beat click, on");
    control.el.click();
    expect(changes).toEqual([false]);
    $("click").checked = true;
    expect(control.pressed).toBe(true);
    $("click").click();                                          // a page or a test pressing the field itself
    expect(changes).toEqual([false, false]);
    expect(control.pressed).toBe(false);
  });
  it("makes a short menu a strip, and follows its options", async () => {
    const changed = vi.fn();
    $("phrase").onchange = changed;
    const { control } = stripField($("phrase"));
    control.el.querySelectorAll("input")[1].click();
    expect($("phrase").value).toBe("1");
    expect(changed).toHaveBeenCalledTimes(1);
    $("phrase").insertAdjacentHTML("beforeend", '<option value="2">2 bars</option>');
    await Promise.resolve();
    expect(control.el.querySelectorAll("input").length).toBe(3);
    $("phrase").value = "2";
    expect(control.value).toBe("2");
  });
  it("takes a whole page at once, and leaves alone what it is told to", () => {
    const made = suiteFields(document.body, { phrase: "strip", mix: false });
    expect(Object.keys(made).sort()).toEqual(["bpm", "click", "phrase"]);
    expect($("mix").closest(".es-form-field")).toBe(null);
    expect($("long").classList.contains("es-control")).toBe(true);
  });
});
