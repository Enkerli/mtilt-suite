// @vitest-environment jsdom
// The practice panel in a DOM, with a pretend audio clock: playing the line along, a note of one's own kept,
// a change the line takes on after two passes, and a partner answering in a trade.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mountPractice } from "./practice-panel.mjs";
import { loopBeats } from "./practice.mjs";

const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, setTargetAtTime() {}, exponentialRampToValueAtTime() {} });
const node = (extra = {}) => ({ connect(x) { return x; }, ...extra });
let started = [];
class FakeAudio {
  constructor() { this.currentTime = 0; this.sampleRate = 48000; this.destination = node(); this.outputLatency = 0; }
  resume() {}
  createGain() { return node({ gain: param() }); }
  createBiquadFilter() { return node({ type: "", frequency: param() }); }
  createOscillator() { const o = node({ type: "", frequency: param(), start(at) { started.push({ at, type: o.type, f: o.frequency.value }); }, stop() {} }); return o; }
  createBuffer() { return { getChannelData: () => new Float32Array(16) }; }
  createBufferSource() { return node({ start() {}, stop() {} }); }
}

// A 2D context that takes every call, so the grid's drawing runs whole (and would throw on a mistake).
let drawn = 0;
HTMLCanvasElement.prototype.getContext = function () {
  const calls = {};
  return new Proxy(calls, { get: (o, k) => (k in o ? o[k] : (k === "fillRect" || k === "fill" ? () => { drawn++; } : () => {})), set: (o, k, v) => { o[k] = v; return true; } });
};

let panel, root, audio;
const $ = (id) => root.querySelector(`#pr-${id}`);
function at(t) { audio.currentTime = t; vi.advanceTimersByTime(25); }
const send = (status, d1, d2) => panel.heard([{ ms: performance.now(), status, d1, d2 }]);

beforeEach(() => {
  vi.useFakeTimers();
  started = [];
  globalThis.AudioContext = class extends FakeAudio { constructor() { super(); audio = this; } };
  const store = new Map();
  root = document.createElement("div");
  document.body.append(root);
  panel = mountPractice(root, { store: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) } });
});
afterEach(() => { vi.useRealTimers(); root.remove(); delete globalThis.AudioContext; });

/** Plays notes ({ start, len, pitch } in loop beats) over pass `pass`, at 120 BPM after a bar's count-in. */
function playPass(notes, pass, line) {
  const spb = 0.5, t0 = 0.15 + 4 * spb, L = loopBeats(line), events = [];
  for (const n of notes) {
    events.push({ t: t0 + (pass * L + n.start) * spb, on: true, n });
    events.push({ t: t0 + (pass * L + n.start + n.len * 0.8) * spb, on: false, n });
  }
  events.sort((a, b) => a.t - b.t);
  for (const e of events) { at(e.t); send(e.on ? 0x90 : 0x80, e.n.pitch, e.on ? 90 : 0); }
  at(t0 + (pass + 1) * L * spb + 0.05);   // just past the pass's end: the round is looked at
}

describe("the practice panel", () => {
  it("shows the starter, the tempo and both ways to play, with nothing scored", () => {
    expect($("source").value).toBe("melody");
    expect(root.textContent).toMatch(/Nothing is scored/);
    expect(root.textContent).toMatch(/Along with the line/);
    expect(root.textContent).toMatch(/Trading turns with a partner/);
    expect(root.textContent).not.toMatch(/score:|points|streak|wrong/i);
    expect($("lean").disabled).toBe(true);
  });

  it("plays the line along, and calls a pass played as written just that", () => {
    $("bpm").value = "120"; $("bpm").dispatchEvent(new Event("input"));
    $("start").click();
    const line = panel.state().line;
    playPass(line.notes, 0, line);
    const r = panel.state().lastRound;
    expect(r.cmp.marks.every((m) => m.status === "with")).toBe(true);
    expect(r.cmp.extras).toEqual([]);
    expect($("say").textContent).toBe("Round again.");
    expect(started.some((s) => s.type === "triangle")).toBe(true);   // the line was heard
    expect(drawn).toBeGreaterThan(0);                                 // and the grid drawn
  });

  it("marks a note of one's own, and keeps it in the line when asked", () => {
    $("bpm").value = "120"; $("bpm").dispatchEvent(new Event("input"));
    $("start").click();
    const line = panel.state().line;
    playPass([...line.notes, { start: 3, len: 0.5, pitch: 74 }], 0, line);
    expect($("say").textContent).toMatch(/A note of your own is marked/);
    expect($("keep-mine").disabled).toBe(false);
    $("keep-mine").click();
    expect(panel.state().line.notes.some((n) => n.pitch === 74 && n.start === 3)).toBe(true);
    $("undo").click();
    expect(panel.state().line.notes.some((n) => n.pitch === 74)).toBe(false);
  });

  it("takes on a change made twice, and says so", () => {
    $("bpm").value = "120"; $("bpm").dispatchEvent(new Event("input"));
    $("start").click();
    const line = panel.state().line;
    const mine = line.notes.map((n, i) => (i === 1 ? { ...n, pitch: 69 } : n));   // an A where the line has a G
    playPass(mine, 0, line);
    playPass(mine, 1, line);
    expect($("say").textContent).toMatch(/The line now has your A4 on beat 2 of bar 1/);
    expect(panel.state().line.notes.find((n) => n.start === 1).pitch).toBe(69);
  });

  it("gives one quiet hint for a note that keeps arriving early, and none with the beat snapped", () => {
    $("bpm").value = "120"; $("bpm").dispatchEvent(new Event("input"));
    $("start").click();
    const line = panel.state().line;
    const early = line.notes.map((n, i) => (i === 2 ? { ...n, start: n.start - 0.15 } : n));
    playPass(early, 0, line);
    playPass(early, 1, line);
    expect($("hint").textContent).toMatch(/beat 3 of bar 1 has been arriving a little early/);
    $("beat").checked = true; $("beat").dispatchEvent(new Event("change"));
    playPass(early, 2, line);
    expect($("hint").textContent).toBe("");
  });

  it("trades turns: the partner answers what was played, in the next bar", () => {
    $("bpm").value = "120"; $("bpm").dispatchEvent(new Event("input"));
    root.querySelector("input[value=trade]").checked = true;
    root.querySelector("input[value=trade]").dispatchEvent(new Event("change"));
    $("lean").value = "0"; $("lean").dispatchEvent(new Event("input"));
    expect($("lean").disabled).toBe(false);
    $("start").click();
    const t0 = 0.15 + 2;
    // Bar 1 (over C): E G C. With lean 0 the partner echoes it over Am in bar 2: C E A.
    const phrase = [{ start: 0, pitch: 64 }, { start: 1, pitch: 67 }, { start: 2, pitch: 72 }];
    for (const n of phrase) { at(t0 + n.start * 0.5); send(0x90, n.pitch, 90); at(t0 + n.start * 0.5 + 0.3); send(0x80, n.pitch, 0); }
    at(t0 + 4 * 0.5 - 0.05);
    const p = panel.state().partner;
    expect(p.map((n) => n.start)).toEqual([4, 5, 6]);
    expect(p.map((n) => n.pitch)).toEqual([60, 64, 69]);
    for (let t = t0 + 2; t < t0 + 4; t += 0.05) at(t);
    expect(started.filter((s) => s.type === "sawtooth").length).toBe(3);   // the partner was heard
  });
});
