// @vitest-environment happy-dom
// SPDX-License-Identifier: CC0-1.0
// Trace's page as a musicker meets it, in the suite's frame: pick a test line, hear it, then (the audit's release
// test) select 0.58–1.15 s without touching the graph, preview an octave correction, apply, undo and export.
import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const saved = [];
let page;
beforeAll(async () => {
  const html = readFileSync(join(import.meta.dirname, "index.html"), "utf8");
  document.body.innerHTML = html.slice(html.indexOf("<body>") + 6, html.indexOf("</body>")).replace(/<script[\s\S]*?<\/script>/g, "");
  globalThis.open = () => ({}); // a new tab, as far as the page can tell
  const { startPage } = await import("./page.mjs");
  page = startPage({ save: (name, data, type) => saved.push({ name, data, type }) });
});

const $ = (id) => document.getElementById(id);
const until = async (f, ms = 30000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error("timed out"); await new Promise((r) => setTimeout(r, 20)); } };
const key = (el, k, o = {}) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, ...o }));
const foot = () => document.querySelector(".mtf-msg").textContent;
const statusRow = () => [...document.querySelectorAll(".mtf-status .it")].map((n) => n.textContent);
const median = (c, t0, t1) => { const v = []; for (let k = 0; k < c.t.length; k++) if (c.t[k] >= t0 && c.t[k] <= t1 && c.hz[k] > 0) v.push(c.hz[k]); v.sort((a, b) => a - b); return v[v.length >> 1]; };
const pick = (id) => { $("demo").value = id; $("demo").dispatchEvent(new Event("change")); };

describe("Trace's page in its frame", () => {
  it("opens as a plugin: the frame's head holds the source chooser; the empty state says what to bring", () => {
    expect(document.querySelector(".mtf-head h1").textContent).toBe("Trace");
    expect(document.querySelector(".mtf-slot #demo")).not.toBeNull();
    expect($("demo").options.length).toBeGreaterThan(5);
    expect($("empty").hidden).toBe(false);
    expect($("result").hidden).toBe(true);
    expect(statusRow()).toEqual(["InputNo recording yet", "OutputThis browser"]);
    expect(document.querySelector(".mtf-cont").hidden).toBe(false);
  });
  it("sets the range from the preset, in the settings after the result", () => {
    $("preset").value = "bass"; $("preset").dispatchEvent(new Event("change"));
    expect($("fmin").value).toBe("28");
    expect($("fmax").value).toBe("600");
    expect($("settingsSum").textContent).toBe("A bass, 28 to 600 Hz");
    // the settings disclosure comes after the result in reading order
    const order = [...document.querySelectorAll("#strip, #curve, #phrases, #editSection, #settings, #outSection")].map((n) => n.id);
    expect(order).toEqual(["strip", "curve", "phrases", "editSection", "settings", "outSection"]);
  });
  it("traces a test line and says what it heard, near the top", async () => {
    pick("voice");
    await until(() => /^Traced/.test($("status").textContent));
    expect($("preset").value).toBe("voice");
    expect($("result").hidden).toBe(false);
    expect($("empty").hidden).toBe(true);
    expect($("words").textContent).toMatch(/3 phrases/);
    expect($("words").textContent).toMatch(/Vibrato/);
    expect($("found").textContent).toMatch(/^3 phrases · from /);
    expect(page.curve.hz.some((f) => f > 0)).toBe(true);
    expect(document.querySelector(".mtf-cur-label").textContent).toBe("Solo voice test line");
    expect(document.querySelector(".mtf-cur-detail").textContent).toMatch(/s · 3 phrases$/);
    expect(statusRow()[0]).toBe("InputTest line · Solo voice test line");
    expect($("rangeText").textContent).toMatch(/^Whole line · 0.00–/);
  }, 40000);
  it("exports the whole line in four forms, each confirmed with its name and kind", () => {
    for (const id of ["saveCsv", "saveJson", "saveMidi", "saveSvg"]) $(id).click();
    expect(saved.map((s) => s.name)).toEqual(["voice.trace.csv", "voice.trace.json", "voice.trace.mid", "voice.trace.svg"]);
    expect(saved[0].data.startsWith("t,hz,midi")).toBe(true);
    expect(saved[2].data[0]).toBe(0x4d);
    expect(foot()).toMatch(/^Saved voice.trace.svg · SVG drawing \(whole line, /);
  });
  it("Hear both plays both, the whole line", () => {
    $("hearBoth").click();
    expect(page.lastPlay).toMatchObject({ which: "both", from: 0, loop: false });
    expect(page.lastPlay.to).toBeGreaterThan(3);
  });
});

describe("the phrase list", () => {
  it("lists each phrase with number, start, end, length and span", () => {
    const opts = [...$("phrases").querySelectorAll("[role=option]")];
    expect(opts.length).toBe(3);
    expect(opts[0].getAttribute("aria-label")).toMatch(/^Phrase 1, \d\.\d\d to \d\.\d\d s, \d\.\d\d s, (from|around) /);
    expect(opts[0].textContent).toMatch(/^1\d\.\d\d s/);
  });
  it("selecting a phrase fills the passage without correcting; Enter auditions it", () => {
    $("phrases").focus();
    key($("phrases"), "ArrowDown");
    key($("phrases"), "ArrowDown");
    const second = $("ph-2");
    expect(second.getAttribute("aria-selected")).toBe("true");
    const sel = page.selection;
    expect(Number($("selStart").value)).toBeCloseTo(sel.t0, 3);
    expect(Number($("selEnd").value)).toBeCloseTo(sel.t1, 3);
    expect(page.hints).toEqual([]);
    expect($("cursorSay").textContent).toMatch(/^Phrase 2, /);
    key($("phrases"), "Enter");
    expect(page.lastPlay).toMatchObject({ from: sel.t0, to: sel.t1 });
  });
});

describe("correcting by keys (the audit's release test)", () => {
  let before, view;
  it("loads the sax test line", async () => {
    pick("sax");
    await until(() => /^Traced Saxophone/.test($("status").textContent));
    expect(page.selection).toBe(null);
    expect($("span").querySelector('[data-span="whole"]').getAttribute("aria-checked")).toBe("true");
  }, 40000);
  it("steps the cursor by a hundredth of the view, finer as it zooms in", () => {
    const c = $("curve");
    c.focus();
    key(c, "Home");
    const span = () => page.view.t1 - page.view.t0;
    expect(span()).toBeGreaterThan(3.5); // the whole sax line, about 4 s: 50 ms steps
    expect($("stepNow").textContent).toBe("50 ms (Shift: 500 ms)");
    key(c, "ArrowRight");
    expect(page.cursor).toBeCloseTo(0.05, 6);
    key(c, "ArrowRight", { shiftKey: true });
    expect(page.cursor).toBeCloseTo(0.55, 6);
    key(c, "Home");
    key(c, "+"); key(c, "+"); // a quarter of it, about 1 s in view: 10 ms steps
    expect(span()).toBeGreaterThan(0.75); expect(span()).toBeLessThan(1.5);
    expect($("stepNow").textContent).toBe("10 ms (Shift: 100 ms)");
    expect($("curveHelp").textContent).toMatch(/a hundredth of the view, now 10 ms \(Shift: 100 ms\), finer as you zoom in/);
  });
  it("selects 0.58–1.15 s with the cursor, without touching the graph", () => {
    const c = $("curve");
    c.focus();
    key(c, "Home"); // zoomed in as the test before left it: 10 ms steps, Shift 100 ms
    for (let i = 0; i < 5; i++) key(c, "ArrowRight", { shiftKey: true });
    for (let i = 0; i < 8; i++) key(c, "ArrowRight");
    expect(page.cursor).toBeCloseTo(0.58, 6);
    key(c, "[");
    expect($("cursorSay").textContent).toBe("Start at 0.580 s. Now set the end.");
    for (let i = 0; i < 5; i++) key(c, "ArrowRight", { shiftKey: true });
    for (let i = 0; i < 7; i++) key(c, "ArrowRight");
    key(c, "]");
    expect(page.selection).toEqual({ t0: 0.58, t1: 1.15 });
    expect($("selStart").value).toBe("0.580");
    expect($("selEnd").value).toBe("1.150");
    expect($("cursorSay").textContent).toBe("Passage 0.58–1.15 s (0.57 s)");
    expect($("rangeText").textContent).toBe("Selection · 0.58–1.15 s (0.57 s)");
    key(c, "Enter");
    expect($("cursorSay").textContent).toMatch(/^1\.150 s · (silent|[\d.]+ Hz)/);
  });
  it("plays the selection, not the visible window", () => {
    $("play").click();
    expect(page.lastPlay).toMatchObject({ which: "both", from: 0.58, to: 1.15 });
    $("loop").click();
    $("span").querySelector('[data-span="whole"]').click();
    $("play").click();
    expect(page.lastPlay.from).toBe(0);
    expect(page.lastPlay.loop).toBe(true);
    $("span").querySelector('[data-span="selection"]').click();
    $("loop").click();
  });
  it("previews an octave correction, which Escape cancels", async () => {
    before = page.curve; view = page.view;
    $("markMode").click(); // a stuck Mark was the audit's complaint: it must come back off
    $("fixKind").querySelector('[data-fix="down"]').click();
    expect($("preview").disabled).toBe(false);
    $("preview").click();
    await until(() => page.proposal);
    expect($("compareRow").hidden).toBe(false);
    expect(page.curve).toBe(before); // nothing applied yet
    expect(page.lastPlay.loop).toBe(true); // the passage with context, looping
    expect(page.lastPlay.from).toBeCloseTo(0.28, 6);
    expect(page.lastPlay.to).toBeCloseTo(1.45, 6);
    $("compare").querySelector('[data-cmp="sound"]').click();
    expect(page.lastPlay.which).toBe("sound");
    key(document.body, "Escape");
    expect(page.proposal).toBe(null);
    expect(foot()).toMatch(/Cancelled the preview/);
    $("preview").click();
    await until(() => page.proposal);
  }, 40000);
  it("applies it to this line, then Undo puts it back and keeps the zoom", async () => {
    $("apply").click();
    await until(() => page.hints.length === 1);
    expect(page.curve).not.toBe(before);
    const was = median(before, 0.6, 1.1), now = median(page.curve, 0.6, 1.1);
    expect(1200 * Math.log2(was / now)).toBeGreaterThan(600); // about an octave lower
    expect(foot()).toBe("Applied to this line: 0.58–1.15 s: an octave lower");
    expect($("markMode").getAttribute("aria-pressed")).toBe("false");
    expect($("fixList").textContent).toBe("0.58–1.15 s: an octave lower");
    expect(document.querySelector(".mtf-dot").hidden).toBe(false);
    document.querySelector(".mtf-actions button").click(); // the confirmation's Undo
    expect(page.hints).toEqual([]);
    expect(page.curve).toBe(before);
    expect(page.view).toEqual(view);
    expect($("fixUndo").disabled).toBe(true);
    expect($("markMode").getAttribute("aria-pressed")).toBe("false");
    expect(foot()).toBe("Undid: 0.58–1.15 s: an octave lower");
    expect(page.selection).toEqual({ t0: 0.58, t1: 1.15 });
  }, 40000);
  it("Ctrl-Z undoes too", async () => {
    $("fixKind").querySelector('[data-fix="silent"]').click();
    $("apply").click();
    await until(() => page.hints.length === 1);
    key(document.body, "z", { ctrlKey: true });
    expect(page.hints).toEqual([]);
  }, 40000);
  it("exports the selection, cut to start at 0 s", () => {
    saved.length = 0;
    $("saveMidi").click(); $("saveJson").click();
    expect(saved.map((s) => s.name)).toEqual(["sax-0.58-1.15s.trace.mid", "sax-0.58-1.15s.trace.json"]);
    const j = JSON.parse(saved[1].data);
    expect(j.t[0]).toBe(0);
    expect(j.from).toBeCloseTo(0.58, 2);
    expect(foot()).toMatch(/^Saved sax-0.58-1.15s.trace.json · JSON, sampled values \(0.58–1.15 s/);
  });
  it("corrects to a pitch typed as a note with cents", async () => {
    $("fixKind").querySelector('[data-fix="pitch"]').click();
    expect($("pitchRow").hidden).toBe(false);
    $("fixPitch").value = "nonsense"; $("fixPitch").dispatchEvent(new Event("input"));
    expect($("apply").disabled).toBe(true);
    $("fixPitch").value = "A4 −15"; $("fixPitch").dispatchEvent(new Event("input"));
    expect($("apply").disabled).toBe(false);
    $("apply").click();
    await until(() => page.hints.length === 1);
    expect(page.hints[0]).toEqual({ t0: 0.58, t1: 1.15, midi: 68.85 });
    $("fixUndo").click();
    expect(page.hints).toEqual([]);
  }, 40000);
});

describe("the passage, typed or tapped", () => {
  it("checks the typed start and end, and explains the 20 ms minimum", () => {
    $("selStart").value = "1"; $("selEnd").value = "0.5"; $("selEnd").dispatchEvent(new Event("change"));
    expect($("selMsg").textContent).toBe("The start must come before the end.");
    $("selEnd").value = "1.01"; $("selEnd").dispatchEvent(new Event("change"));
    expect($("selMsg").textContent).toMatch(/at least 20 ms \(0.02 s\)/);
    $("selEnd").value = "1.5"; $("selEnd").dispatchEvent(new Event("change"));
    expect($("selMsg").textContent).toBe("");
    expect(page.selection).toEqual({ t0: 1, t1: 1.5 });
  });
  it("two single taps set the start, then the end", () => {
    const c = $("curve");
    $("zoomAll").click();
    const v = page.view;
    c.getBoundingClientRect = () => ({ left: 0, top: 0, width: 564, height: 300, right: 564, bottom: 300 });
    const x = (t) => 56 + ((t - v.t0) / (v.t1 - v.t0)) * 500;
    const tapAt = (t) => { c.dispatchEvent(new PointerEvent("pointerdown", { clientX: x(t), pointerId: 1, bubbles: true })); c.dispatchEvent(new PointerEvent("pointerup", { clientX: x(t), pointerId: 1, bubbles: true })); };
    tapAt(2.0);
    expect($("cursorSay").textContent).toMatch(/^Start at 2\.000 s\. Tap again for the end\.$/);
    tapAt(1.2);
    expect(page.selection.t0).toBeCloseTo(1.2, 2);
    expect(page.selection.t1).toBeCloseTo(2.0, 2);
    expect($("cursorSay").textContent).toMatch(/^Passage 1\.20–2\.00 s/);
  });
  it("Clear passage goes back to the whole line", () => {
    $("selClear").click();
    expect(page.selection).toBe(null);
    expect($("rangeText").textContent).toMatch(/^Whole line/);
    $("play").click();
    expect(page.lastPlay.from).toBe(0);
  });
});

describe("reference, continue with, and a kept curve", () => {
  it("reads the line against the set's pitch classes, found in the line", () => {
    expect($("reference").value).toBe("set");
    expect($("setBox").hidden).toBe(false);
    const found = $("pcSet").value;
    expect(found).toMatch(/^[A-G][♯♭]?( [A-G][♯♭]?)+$/);
    expect($("words").textContent).toContain(`Against the set's pitch classes, ${found} (the ones this line dwells on): `);
    expect($("words").textContent).toMatch(/A reference, not a score/);
    page.curve && $("readCursor").click();
    expect($("cursorSay").textContent).toMatch(/silent|nearest in the set/);
  });
  it("reads it against a set the musicker types, and goes back to the line's", () => {
    const found = $("pcSet").value;
    $("pcSet").value = "c, eb g"; $("pcSet").dispatchEvent(new Event("change"));
    expect($("words").textContent).toContain("Against the set's pitch classes, C E♭ G: ");
    expect($("words").textContent).not.toMatch(/dwells on/);
    expect(foot()).toBe("The reference is now the set C E♭ G.");
    $("pcSet").value = "H"; $("pcSet").dispatchEvent(new Event("change"));
    expect($("pcSet").value).toBe("C E♭ G");
    expect(foot()).toMatch(/^Type the set as note names/);
    $("setFromLine").click();
    expect($("pcSet").value).toBe(found);
    expect(foot()).toBe(`The reference is the set this line dwells on: ${found}.`);
  });
  it("makes the equal-tempered reading optional", () => {
    $("reference").value = "grid"; $("reference").dispatchEvent(new Event("change"));
    expect($("setBox").hidden).toBe(true);
    expect($("words").textContent).toMatch(/equal-tempered/);
    $("reference").value = "none"; $("reference").dispatchEvent(new Event("change"));
    expect($("words").textContent).not.toMatch(/equal-tempered|set's pitch classes/);
    $("reference").value = "drone"; $("reference").dispatchEvent(new Event("change"));
    expect($("droneBox").hidden).toBe(false);
    expect($("words").textContent).toMatch(/drone on D3/);
    $("readCursor").click();
    expect($("cursorSay").textContent).toMatch(/silent|cents above the drone's D/);
    $("reference").value = "set"; $("reference").dispatchEvent(new Event("change"));
  });
  it("hands an MPE MIDI copy to Menagerie, and offers Practice", async () => {
    $("selStart").value = "0.58"; $("selEnd").value = "1.15"; $("selEnd").dispatchEvent(new Event("change"));
    document.querySelector(".mtf-cont > button").click();
    const items = [...document.querySelectorAll(".mtf-menu button")];
    expect(items.map((b) => b.firstChild.textContent)).toEqual(["Play this line in Menagerie", "Practise these bars in Practice"]);
    expect(items[0].querySelector("small").textContent).toBe("MPE MIDI · the selection, 0.58–1.15 s (0.57 s)");
    items[0].click();
    await until(() => /Menagerie/.test(foot()));
    expect(foot()).toBe("Opened a copy of Saxophone test line in Menagerie · the original stays here");
    const k = Object.keys(localStorage).find((x) => x.startsWith("mtilt:handoff:"));
    const rec = JSON.parse(localStorage.getItem(k));
    expect(rec).toMatchObject({ to: "menagerie", from: "trace", kind: "midi", name: "Saxophone test line", detail: "0.58–1.15 s (0.57 s)", filename: "sax-0.58-1.15s.mid", mime: "audio/midi" });
    expect(atob(rec.b64).slice(0, 4)).toBe("MThd");
  });
  it("names the active settings, and keeps Learn apart from Apply", () => {
    expect($("profileName").textContent).toBe("the defaults");
    expect($("fixLearn").textContent).toBe("Learn settings for future lines");
    expect($("fixLearn").disabled).toBe(true);
    expect($("apply").textContent).toBe("Apply to this line");
  });
  it("shows a curve kept with a project, without its audio", () => {
    const json = saved.find((s) => s.name.endsWith(".json")).data;
    page.showCurve(json, "kept");
    expect($("status").textContent).toMatch(/kept with the project/);
    expect($("fixHint").textContent).toMatch(/Bring the recording again/);
    expect($("apply").disabled).toBe(true);
  });
});
