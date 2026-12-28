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
const $ = (id) => root.querySelector(id === "start" ? "#pr-transport .es-transport-btn.es-active" : `#pr-${id}`);   // start: the transport's lit direction, which plays and pauses
const turnTo = (name) => root.querySelector(`#pr-transport [data-dir=${name}]`).click();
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
    expect($("along").closest("label").textContent).toMatch(/^Play along/);
    expect($("exchange").closest("label").textContent).toMatch(/^Trade phrases/);
    expect(root.querySelector("#pr-ex-opts").hidden).toBe(true);     // the trading controls only when trading
    $("exchange").checked = true; $("exchange").dispatchEvent(new Event("change"));
    expect(root.querySelector("#pr-ex-opts").hidden).toBe(false);
    expect(root.querySelector("#pr-along-opts").hidden).toBe(true);
    $("along").checked = true; $("along").dispatchEvent(new Event("change"));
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
    expect($("hearing").textContent).toMatch(/beat 3 of bar 1 has been arriving a little early/);
    expect(root.querySelector("#pr-hearing-box").hidden).toBe(false);
    $("beat").checked = true; $("beat").dispatchEvent(new Event("change"));
    playPass(early, 2, line);
    expect(root.querySelector("#pr-hearing-box").hidden).toBe(true);
  });

  it("keeps nothing scored and nothing in red: no grades or streaks in the panel's words", () => {
    expect(root.textContent).not.toMatch(/score:|points|streak|grade|wrong|mistake/i);
  });
});

describe("exchanging phrases (after Motifs Exchange)", () => {
  const T0 = 0.15 + 2;                 // a bar's count-in at 120 BPM
  const bar = (k) => T0 + k * 2;       // segment k starts here (one-bar phrases)
  function setup({ keepTrading = true, iStart = false, lean = "0" } = {}) {
    $("bpm").value = "120"; $("bpm").dispatchEvent(new Event("input"));
    $("exchange").checked = true; $("exchange").dispatchEvent(new Event("change"));
    $("phraseBars").value = "1"; $("phraseBars").dispatchEvent(new Event("change"));
    $("keepTrading").checked = keepTrading; $("keepTrading").dispatchEvent(new Event("change"));
    $("iStart").checked = iStart; $("iStart").dispatchEvent(new Event("change"));
    $("lean").value = lean; $("lean").dispatchEvent(new Event("input"));
  }
  function playIn(k, notes) {
    for (const n of notes) { at(bar(k) + n.start * 0.5); send(0x90, n.pitch, 90); at(bar(k) + n.start * 0.5 + 0.3); send(0x80, n.pitch, 0); }
  }
  const run = (from, to) => { for (let t = from; t < to; t += 0.05) at(t); };

  it("plays the call, takes your turn, and replies from what you played; the reply is the next call", () => {
    setup();
    $("start").click();
    expect(panel.state().call.map((n) => n.pitch)).toEqual([64, 67, 72]);          // the melody's first bar
    run(0, bar(1));
    expect(started.filter((s) => s.type === "triangle").length).toBe(3);            // the call was heard
    playIn(1, [{ start: 0, pitch: 64 }, { start: 1, pitch: 68 }, { start: 2, pitch: 72 }]);
    run(bar(1) + 1.6, bar(2) + 0.05);
    const st = panel.state();
    expect(st.lastTake.map((n) => n.pitch)).toEqual([64, 68, 72]);
    expect(st.reply.map((n) => n.pitch)).toEqual([64, 68, 72]);                     // lean 0: an echo
    expect(st.call).toEqual(st.reply);                                               // Keep trading
    expect($("hearing").textContent).toMatch(/One possible hearing: A♭4 in place of G4 over C/);
    run(bar(2) + 0.05, bar(3));
    expect(started.filter((s) => s.type === "sawtooth").length).toBe(3);             // the reply was heard
  });

  it("ends at a silent turn and keeps nothing from it", () => {
    setup();
    $("start").click();
    run(0, bar(1));
    playIn(1, [{ start: 0, pitch: 64 }]);
    run(bar(1) + 0.4, bar(4) + 0.1);                                                  // reply, then a silent turn
    expect(panel.state().running).toBe(false);
    expect($("say").textContent).toMatch(/Silence ends the exchange/);
    expect(panel.state().exchanges).toBe(1);
  });

  it("stops after one exchange without Keep trading, and starts with your turn with I'll start", () => {
    setup({ keepTrading: false, iStart: true });
    $("start").click();
    playIn(0, [{ start: 0, pitch: 62 }, { start: 2, pitch: 65 }]);
    run(bar(0) + 1.4, bar(2) + 0.1);
    expect(panel.state().running).toBe(false);
    expect($("say").textContent).toMatch(/That was one exchange/);
    expect(panel.state().reply.length).toBeGreaterThan(0);
  });

  it("hides the hearings when asked", () => {
    setup();
    $("hints").checked = false; $("hints").dispatchEvent(new Event("change"));
    $("start").click();
    run(0, bar(1));
    playIn(1, [{ start: 1, pitch: 68 }]);
    run(bar(1) + 0.9, bar(2) + 0.05);
    expect(root.querySelector("#pr-hearing-box").hidden).toBe(true);
  });

  it("offers another reply and the first one back, and uses the take as the line", () => {
    setup({ lean: "100", keepTrading: false });
    $("start").click();
    run(0, bar(1));
    playIn(1, [{ start: 0, pitch: 64 }, { start: 1, pitch: 67 }, { start: 2, pitch: 72 }, { start: 3, pitch: 71 }]);
    run(bar(1) + 1.9, bar(3) + 0.1);
    const first = panel.state().reply;
    $("another").click();
    expect(panel.state().reply).not.toEqual(first);
    $("first").click();
    expect(panel.state().reply).toEqual(first);
    $("use-take").click();
    expect(panel.state().line.notes.map((n) => n.pitch)).toEqual([64, 67, 72, 71]);
    $("undo").click();
    expect(panel.state().line.notes.length).toBeGreaterThan(4);
  });

  it("keeps breath (CC2) with the take, and in the kept MIDI", async () => {
    let kept = null;
    root.remove();
    root = document.createElement("div");
    document.body.append(root);
    panel = mountPractice(root, { store: { getItem: () => null, setItem() {} }, keepTake: async (bytes) => { kept = bytes; return "Kept."; } });
    setup({ keepTrading: false });
    $("start").click();
    run(0, bar(1));
    at(bar(1) + 0.1); send(0xb0, 2, 88);
    playIn(1, [{ start: 0.5, pitch: 64 }]);
    run(bar(1) + 0.6, bar(3) + 0.1);
    expect(panel.state().lastCc.map((c) => c.value)).toEqual([88]);
    $("keep").click();
    await vi.waitFor(() => expect(kept).not.toBeNull());
    expect([...kept].some((x, k) => x === 0xb1 && kept[k + 1] === 2 && kept[k + 2] === 88)).toBe(true);
  });
});

describe("writing a call and teaching a feel", () => {
  it("writes a call from a chart and a Serpe rhythm", () => {
    root.querySelector("#pr-chart").value = "Dm7 | G7";
    root.querySelector("#pr-chart").dispatchEvent(new Event("input"));
    root.querySelector("#pr-rhythm").value = "E(3,8)";
    root.querySelector("#pr-rhythm").dispatchEvent(new Event("input"));
    $("write-call").click();
    const l = panel.state().line;
    expect(l.notes.map((n) => n.start)).toEqual([0, 1.5, 3, 4, 5.5, 7]);
    expect(l.chords.map((c) => c.name)).toEqual(["Dm7", "G7"]);
    expect($("source").value).toBe("written");
  });
  it("says what's wrong with a chart in words a musicker can act on", () => {
    root.querySelector("#pr-chart").value = "Dm7 G7 C";
    root.querySelector("#pr-chart").dispatchEvent(new Event("input"));
    $("write-call").click();
    expect($("say").textContent).toMatch(/One or two chords a bar/);
  });
  it("teaches the feel only when asked, saves it and opens it again", async () => {
    let saved = null;
    root.remove();
    root = document.createElement("div");
    document.body.append(root);
    const store = new Map();
    panel = mountPractice(root, {
      store: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) },
      saveFile: (blob) => { const r = new FileReader(); r.onload = () => { saved = r.result; }; r.readAsText(blob); },
      openFile: async () => ({ name: "feel.json", bytes: new TextEncoder().encode(saved) }),
    });
    $("bpm").value = "120"; $("bpm").dispatchEvent(new Event("input"));
    $("start").click();
    const line = panel.state().line;
    playPass(line.notes.map((n) => ({ ...n, start: n.start + 0.06 })), 0, line);
    expect(Object.keys(panel.state().feel.parts)).toEqual([]);                      // nothing learned unasked
    $("teach").click();
    expect($("feel-out").textContent).toMatch(/Melody in eighths, from 1 take/);
    $("feel-save").click();
    await vi.waitFor(() => expect(saved).toMatch(/motifs-exchange-1/));
    $("feel-clear").click();
    expect($("feel-out").textContent).toMatch(/No feel taught yet/);
    $("feel-open").click();
    await vi.waitFor(() => expect($("feel-out").textContent).toMatch(/from 1 take/));
  });
});

describe("passing a bar round the band (after Motifs Relay)", () => {
  const T = (t) => t / 480;
  const hinge = [[0, 300, 62, 91], [530, 154, 68, 96], [755, 296, 69, 75], [1380, 408, 67, 61]].map(([t, d, p, v]) => ({ start: T(t), len: T(d), pitch: p, vel: v }));
  let kept;
  function fresh(extra = {}) {
    root.remove();
    root = document.createElement("div");
    document.body.append(root);
    const store = new Map();
    kept = null;
    panel = mountPractice(root, { store: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) }, keepTake: async (bytes) => { kept = bytes; return "Kept."; }, ...extra });
    $("bpm").value = "120"; $("bpm").dispatchEvent(new Event("input"));
    root.querySelector("#pr-chart").value = "Dm7"; root.querySelector("#pr-chart").dispatchEvent(new Event("input"));
    $("write-call").click();
    $("start").click();
    playPass(hinge, 0, panel.state().line);
    $("start").click();
  }
  const pcs = (ns) => ns.map((n) => ((n.pitch % 12) + 12) % 12);
  const val = (k, v) => { root.querySelector(`#pr-${k}`).value = v; root.querySelector(`#pr-${k}`).dispatchEvent(new Event("change")); };
  it("passes the take round: the bass takes the gesture over G7, the protected A♭ stays as D♭, and everyone shares bar 4", () => {
    fresh();
    val("relayNext", "G7"); val("relayLast", "Cmaj7"); val("relaySolo", "bass");
    const stay = root.querySelectorAll("#pr-stay button");
    expect([...stay].map((b) => b.textContent)).toEqual(["D4", "A♭4", "A4", "G4"]);
    stay[1].click();
    drawn = 0;
    $("relay-play").click();
    const rl = panel.state().relay;
    expect(pcs(rl.parts.bass.filter((n) => n.start >= 8 && n.start < 12))).toEqual([7, 1, 2, 0]);
    expect(rl.parts.lead.filter((n) => n.start >= 12).some((n) => n.pitch % 12 === 6)).toBe(true);    // F♯ over Cmaj7
    expect(root.querySelector("#pr-relay-say").textContent).toMatch(/The note that stays: (D♭|C♯)4 over G7, then F♯4 over Cmaj7/);
    expect(drawn).toBeGreaterThan(0);
    expect(started.length).toBeGreaterThan(10);
  });
  it("remembers takes, borrows the ending of the closest, and saves and opens the vocabulary", async () => {
    let saved = null;
    fresh({ saveFile: (blob) => { const r = new FileReader(); r.onload = () => { saved = r.result; }; r.readAsText(blob); }, openFile: async () => ({ name: "v.json", bytes: new TextEncoder().encode(saved) }) });
    root.querySelector("#pr-vocabName").value = "Blue hinge";
    $("remember").click();
    expect(panel.state().vocab).toHaveLength(1);
    $("remember").click();
    expect(root.querySelector("#pr-relay-say").textContent).toMatch(/already remembered/);
    root.querySelector("#pr-relayBorrow").checked = true; root.querySelector("#pr-relayBorrow").dispatchEvent(new Event("change"));
    $("relay-play").click();
    expect(root.querySelector("#pr-relay-say").textContent).toMatch(/Nothing remembered to borrow from yet/);
    $("vocab-save").click();
    await vi.waitFor(() => expect(saved).toMatch(/motifs-relay\/1/));
    $("forget").click();
    expect(panel.state().vocab).toHaveLength(0);
    $("vocab-open").click();
    await vi.waitFor(() => expect(panel.state().vocab).toHaveLength(1));
  });
  it("keeps the relay as a take, and makes bar 3 the next call", async () => {
    fresh();
    val("relayNext", "G7"); val("relaySolo", "bass");
    $("relay-play").click();
    $("relay-keep").click();
    await vi.waitFor(() => expect(kept).not.toBeNull());
    expect(String.fromCharCode(...kept)).toContain("Bass");
    $("relay-practice").click();
    const l = panel.state().line;
    expect(l.role).toBe("bass");
    expect(l.chords.map((c) => c.name)).toEqual(["G7"]);
    expect($("say").textContent).toMatch(/Bar 3 is your call now: the bass over G7/);
  });
  it("lets the band play bar 4 when there is one: the keys lead with the take's rhythm, the bass from C", async () => {
    const { bandBar } = await import("../../plugins/practice-dpf/page/practice-band.mjs");
    fresh({ band: bandBar });
    expect(root.querySelector("#pr-relayBand").checked).toBe(true);
    val("relayNext", "G7"); val("relayLast", "Cmaj7");
    $("relay-play").click();
    const rl = panel.state().relay, four = (r) => rl.parts[r].filter((n) => n.start >= 12);
    expect(rl.banded.plan.leader).toBe("keys");
    expect(four("bass")[0].pitch % 12).toBe(0);
    expect(four("kit").length).toBeGreaterThan(0);
    const onsets = rl.all.onsets.map((t) => Math.round(t * 4));
    expect([...new Set(four("comp").map((n) => Math.round((n.start - 12) * 4)))].filter((i) => onsets.includes(i)).length).toBeGreaterThan(0);
    expect(root.querySelector("#pr-relay-say").textContent).toMatch(/the band plays it over Cmaj7, the keys leading with your rhythm/);
    root.querySelector("#pr-relayBand").checked = false; root.querySelector("#pr-relayBand").dispatchEvent(new Event("change"));
    $("relay-play").click();
    expect(panel.state().relay.banded).toBeNull();
    expect(root.querySelector("#pr-relay-say").textContent).toMatch(/everyone shares it over Cmaj7/);
  });
  it("without a band, offers no band", () => {
    fresh();
    expect(root.querySelector("#pr-relayBand")).toBeNull();
  });
  it("says plainly when the chords of a bar can't be read", () => {
    fresh();
    val("relayNext", "G7 C F");
    $("relay-play").click();
    expect(root.querySelector("#pr-relay-say").textContent).toMatch(/one or two chords for a bar/);
  });
});

describe("replies from a score-line model", () => {
  it("offers the models it's given, and the model writes the reply's ending", async () => {
    const { readFileSync } = await import("node:fs");
    const { practiceModel } = await import("../../plugins/practice-dpf/page/practice-model.mjs");
    const json = readFileSync(`${__dirname}/../../packages/learner/src/fixtures/score-lines-tiny.json`, "utf8");
    root.remove();
    root = document.createElement("div");
    document.body.append(root);
    panel = mountPractice(root, { store: { getItem: () => null, setItem() {} }, models: async () => [practiceModel(json, "Tiny")] });
    await vi.waitFor(() => expect(panel.state().models).toBe(1));
    expect([...root.querySelectorAll("#pr-replyWith option")].map((o) => o.textContent)).toEqual(["the chord scale", "the model “Tiny”"]);
    $("bpm").value = "120"; $("bpm").dispatchEvent(new Event("input"));
    $("exchange").checked = true; $("exchange").dispatchEvent(new Event("change"));
    $("phraseBars").value = "1"; $("phraseBars").dispatchEvent(new Event("change"));
    $("replyWith").value = "0"; $("replyWith").dispatchEvent(new Event("change"));
    $("keepTrading").checked = false; $("keepTrading").dispatchEvent(new Event("change"));
    $("start").click();
    const T0 = 2.15;
    for (let t = 0; t < T0 + 2; t += 0.05) at(t);
    for (const [b, p] of [[0, 64], [0.5, 65], [1, 67], [2, 72], [3, 71]]) { at(T0 + 2 + b * 0.5); send(0x90, p, 90); at(T0 + 2 + b * 0.5 + 0.2); send(0x80, p, 0); }
    for (let t = T0 + 3.8; t < T0 + 4.1; t += 0.05) at(t);
    const r = panel.state().reply;
    expect(r.length).toBeGreaterThan(0);
    expect(r.slice(0, 2).map((n) => n.pitch)).toEqual([64, 65]);   // the opening kept
    expect(r.every((n) => n.start < 4)).toBe(true);
  });
});

describe("the turn, in the ring over the transport", () => {
  const T0 = 0.15 + 2;                 // a bar's count-in at 120 BPM
  function trade(bars) {
    $("bpm").value = "120"; $("bpm").dispatchEvent(new Event("input"));
    $("exchange").checked = true; $("exchange").dispatchEvent(new Event("change"));
    $("phraseBars").value = String(bars); $("phraseBars").dispatchEvent(new Event("change"));
  }
  const turn = () => $("turn-text").textContent;

  it("counts in, then says Listen with the bars left, then Your turn with the bar, beside Start", () => {
    trade(2);
    expect(turn()).toBe("Ready · press play");
    expect($("turn").closest("section")).toBe($("start").closest("section"));   // the ring over the transport
    $("start").click();
    at(1.0);
    expect(turn()).toBe("Count in · 3");
    expect($("turn").dataset.phase).toBe("count");
    at(T0 + 0.1);
    expect(turn()).toBe("Listen · 2 bars left");
    at(T0 + 2.1);
    expect(turn()).toBe("Listen · 1 bar left");
    at(T0 + 4.1);
    expect(turn()).toBe("Your turn · bar 1 of 2");
    expect($("turn").dataset.phase).toBe("turn");
    at(T0 + 6.1);
    expect(turn()).toBe("Your turn · bar 2 of 2");
    $("start").click();
    expect(turn()).toMatch(/^Paused/);
  });

  it("announces each phase once, not each bar, and can stay quiet", () => {
    trade(2);
    $("start").click();
    const said = [];
    const look = () => { const t = $("turn-say").textContent; if (t !== said.at(-1)) said.push(t); };
    for (let t = 0.5; t < T0 + 7.5; t += 0.1) { at(t); look(); }
    expect(said).toEqual(["Count in · 4", "Listen · 2 bars left", "Your turn · bar 1 of 2"]);
    $("start").click(); look();
    expect(said.at(-1)).toBe("Paused");
    $("announceTurns").checked = false; $("announceTurns").dispatchEvent(new Event("change"));
    $("speakTurns").checked = false; $("speakTurns").dispatchEvent(new Event("change"));   // no voice here: said aloud would reach the screen reader
    $("turn-say").textContent = "";
    $("start").click();
    for (let t = 9; t < 9 + T0 + 5; t += 0.1) at(t);
    expect($("turn-say").textContent).toBe("");                   // nothing announced…
    expect(turn()).toMatch(/^(Listen|Your turn)/);                 // …while the words in the ring still follow
  });

  it("says each turn aloud by default, from a switch labelled for a screen reader", () => {
    const spoken = [];
    globalThis.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
    globalThis.speechSynthesis = { speak: (u) => spoken.push(u.text), cancel() {} };
    try {
      root.remove(); root = document.createElement("div"); document.body.append(root);
      panel = mountPractice(root, { store: { getItem: () => null, setItem() {} } });
      const sw = $("speakTurns");
      expect(sw.checked).toBe(true);                                // on by default
      const shown = sw.parentElement.querySelector(".es-toggle");
      expect(shown.getAttribute("aria-label")).toBe("Say each turn aloud, on");
      expect(sw.closest("#pr-turns")).not.toBe(null);               // with the other settings of the turns
      expect(document.getElementById(shown.getAttribute("aria-describedby")).textContent).toMatch(/^Said aloud: the computer's voice says Listen, Your turn or Reply/);
      trade(2);
      $("start").click();
      for (let t = 0.5; t < T0 + 7.5; t += 0.1) at(t);
      expect(spoken).toEqual(["Count in", "Listen", "Your turn"]); // once per phase, in plain words
      expect($("turn-say").textContent).toBe("Your turn · bar 1 of 2");   // and the screen reader still hears it
      $("start").click();
      expect(spoken.at(-1)).toBe("Paused");
      sw.checked = false; sw.dispatchEvent(new Event("change"));
      const before = spoken.length;
      $("start").click();
      for (let t = 9; t < 9 + T0 + 5; t += 0.1) at(t);
      expect(spoken.length).toBe(before);                           // off: silent
    } finally { delete globalThis.speechSynthesis; delete globalThis.SpeechSynthesisUtterance; }
  });

  it("keeps a musicker's own choice to stay quiet, but turns the old default on", () => {
    const mount = (kept) => {
      root.remove(); root = document.createElement("div"); document.body.append(root);
      const m = new Map([["tp-practice", JSON.stringify(kept)]]);
      panel = mountPractice(root, { store: { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) } });
    };
    mount({ speakTurns: false });                                    // kept when off was only the default
    expect($("speakTurns").checked).toBe(true);
    mount({ speakTurns: false, speakChosen: true });                 // turned off by the musicker
    expect($("speakTurns").checked).toBe(false);
  });

  it("with no voice (a plugin window), falls back to the screen reader and says so", () => {
    expect(globalThis.speechSynthesis).toBe(undefined);
    expect($("speak-note").textContent).toBe("This window has no voice to speak with, so each turn goes to a screen reader instead, and shows in the ring.");
    $("announceTurns").checked = false; $("announceTurns").dispatchEvent(new Event("change"));
    trade(2);
    $("start").click();
    for (let t = 0.5; t < T0 + 0.5; t += 0.1) at(t);
    expect($("turn-say").textContent).toBe("Listen · 2 bars left");  // said aloud is on, so the screen reader hears it
    $("start").click();
    $("speakTurns").checked = false; $("speakTurns").dispatchEvent(new Event("change"));
    $("turn-say").textContent = "";
    $("start").click();
    for (let t = 9; t < 9 + T0 + 0.5; t += 0.1) at(t);
    expect($("turn-say").textContent).toBe("");                     // both off: nothing told
  });

  it("pulses on each beat, ringed on the first of the bar", () => {
    trade(1);
    $("start").click();
    at(T0 + 0.05);
    expect($("pulse").classList.contains("on")).toBe(true);
    expect($("pulse").classList.contains("down")).toBe(true);
    at(T0 + 0.35);                                                 // past half the beat: the light goes out
    expect($("pulse").classList.contains("on")).toBe(false);
    at(T0 + 0.55);
    expect($("pulse").classList.contains("on")).toBe(true);
    expect($("pulse").classList.contains("down")).toBe(false);
  });

  it("says Play along with the bar when playing along", () => {
    $("bpm").value = "120"; $("bpm").dispatchEvent(new Event("input"));
    $("start").click();
    at(T0 + 2.1);
    expect(turn()).toBe("Play along · bar 2 of 4");
  });
});

describe("my additions, by keys", () => {
  it("lists a note of my own by bar, beat and pitch, to hear and add, and Undo takes it out", () => {
    $("bpm").value = "120"; $("bpm").dispatchEvent(new Event("input"));
    expect(root.querySelector("#pr-add-empty").hidden).toBe(false);
    $("start").click();
    const line = panel.state().line;
    playPass([...line.notes, { start: 3, len: 0.5, pitch: 74 }], 0, line);
    const rows = root.querySelectorAll("#pr-add-list li");
    expect(rows.length).toBe(1);
    expect(rows[0].querySelector("b").textContent).toBe("D5");
    expect(rows[0].querySelector("span").textContent).toBe("beat 4 of bar 1");
    expect([...rows[0].querySelectorAll("button")].map((b) => b.textContent)).toEqual(["Listen", "Keep", "Add to line"]);
    const before = started.length;
    rows[0].querySelector("[data-act=listen]").click();
    expect(started.length).toBe(before + 1);                       // heard alone
    rows[0].querySelector("[data-act=add]").focus();
    expect(rows[0].getAttribute("aria-current")).toBe("true");      // and ringed on the roll
    rows[0].querySelector("[data-act=add]").click();
    expect(panel.state().line.notes.some((n) => n.pitch === 74 && n.start === 3)).toBe(true);
    expect($("say").textContent).toBe("Added your D5 on beat 4 of bar 1 to the line. Undo takes it out again.");
    expect(root.querySelectorAll("#pr-add-list li").length).toBe(0);
    $("undo").click();
    expect(panel.state().line.notes.some((n) => n.pitch === 74)).toBe(false);
  });

  it("moves between additions with the arrow keys, and keeps tapping the roll working", () => {
    $("bpm").value = "120"; $("bpm").dispatchEvent(new Event("input"));
    $("start").click();
    const line = panel.state().line;
    playPass([...line.notes, { start: 3, len: 0.5, pitch: 74 }, { start: 7, len: 0.5, pitch: 76 }], 0, line);
    const rows = [...root.querySelectorAll("#pr-add-list li")];
    expect(rows.map((r) => r.querySelector("b").textContent)).toEqual(["D5", "E5"]);
    rows[0].querySelector("[data-act=add]").focus();
    rows[0].querySelector("[data-act=add]").dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(document.activeElement).toBe(rows[1].querySelector("[data-act=add]"));
    $("keep-mine").click();                                         // all at once, as before
    expect(panel.state().additions).toEqual([]);
  });

  it("lists the additions while trading phrases too: the notes of a turn that aren't in the line", () => {
    $("bpm").value = "120"; $("bpm").dispatchEvent(new Event("input"));
    $("exchange").checked = true; $("exchange").dispatchEvent(new Event("change"));
    $("phraseBars").value = "1"; $("phraseBars").dispatchEvent(new Event("change"));
    $("lean").value = "0"; $("lean").dispatchEvent(new Event("input"));
    expect(root.querySelector("#pr-adds").hidden).toBe(false);
    expect($("add-empty").textContent).toMatch(/after each turn/);
    const T0 = 0.15 + 2, bar = (k) => T0 + k * 2;
    $("start").click();
    for (let t = 0; t < bar(1); t += 0.05) at(t);                    // the call: E4, G4, C5
    for (const [beat, pitch] of [[0, 64], [1, 67], [2, 72], [3, 74]]) { at(bar(1) + beat * 0.5); send(0x90, pitch, 90); at(bar(1) + beat * 0.5 + 0.3); send(0x80, pitch, 0); }
    for (let t = bar(1) + 1.8; t < bar(2) + 0.1; t += 0.05) at(t); // the turn ends: the reply, and the list
    const rows = [...root.querySelectorAll("#pr-add-list li")];
    expect(rows.map((r) => [r.querySelector("b").textContent, r.querySelector("span").textContent])).toEqual([["D5", "beat 4 of bar 1"]]);
    expect($("keep-mine").disabled).toBe(false);
    rows[0].querySelector("[data-act=add]").click();                 // added to the line, while the trading goes on
    expect(panel.state().line.notes.some((n) => n.pitch === 74 && n.start === 3)).toBe(true);
    expect(panel.state().running).toBe(true);
    expect(root.querySelectorAll("#pr-add-list li").length).toBe(0);
    $("undo").click();
    expect(panel.state().line.notes.some((n) => n.pitch === 74)).toBe(false);
    $("along").checked = true; $("along").dispatchEvent(new Event("change"));   // the other way of playing starts afresh
    expect(panel.state().additions).toEqual([]);
  });

  it("adds a ◆ tapped on the roll, and the list follows", () => {
    $("bpm").value = "120"; $("bpm").dispatchEvent(new Event("input"));
    $("start").click();
    const line = panel.state().line;
    playPass([...line.notes, { start: 3, len: 0.5, pitch: 74 }], 0, line);
    expect(root.querySelectorAll("#pr-add-list li").length).toBe(1);
    const g = $("grid");
    g.getBoundingClientRect = () => ({ left: 0, top: 0, width: 600, height: 260 });
    // the grid's own geometry (600 × 260 in jsdom): find the ◆ where draw() put it
    const rows = (() => { const ps = [...line.notes.map((n) => n.pitch), 74]; let lo = Math.min(...ps) - 2, hi = Math.max(...ps) + 2; while (hi - lo < 12) { lo--; hi++; } return { lo, hi }; })();
    const n = rows.hi - rows.lo + 1, rh = (260 - 20 - 4) / n, x = 36 + (3 / 16) * (600 - 36 - 6) + 4, y = 20 + (rows.hi - 74) * rh + rh / 2;
    g.dispatchEvent(new MouseEvent("click", { clientX: x, clientY: y, bubbles: true }));
    expect(panel.state().line.notes.some((n2) => n2.pitch === 74 && n2.start === 3)).toBe(true);
    expect(root.querySelectorAll("#pr-add-list li").length).toBe(0);
  });
});

describe("settings in collapsible sections", () => {
  it("puts every group of settings in a section that opens and closes, with no tabs", () => {
    const sections = [...root.querySelectorAll(".pr-set > details")];
    expect(sections.map((d) => d.id)).toEqual(["pr-line-set", "pr-guides", "pr-turns", "pr-relay"]);
    for (const d of sections) expect(d.firstElementChild.tagName).toBe("SUMMARY");   // the heading is the control: Enter or Space
    expect(root.querySelector("[role=tablist], [role=tab]")).toBe(null);
    for (const d of sections) expect(d.open).toBe(false);           // play first: the settings wait, closed
    expect($("turns").textContent).toMatch(/Playing along/);
    expect($("turns").contains($("hearLine"))).toBe(true);
    $("exchange").checked = true; $("exchange").dispatchEvent(new Event("change"));
    expect($("turns").textContent).toMatch(/Trading phrases/);
    expect($("turns").contains($("keepTrading"))).toBe(true);
  });

  it("keeps each section open or closed as the musicker left it", () => {
    const m = new Map(), store = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
    const mount = () => { root.remove(); root = document.createElement("div"); document.body.append(root); panel = mountPractice(root, { store }); };
    mount();
    $("line-set").open = true; $("line-set").dispatchEvent(new Event("toggle"));
    $("turns").open = true; $("turns").dispatchEvent(new Event("toggle"));
    mount();
    expect($("line-set").open).toBe(true);
    expect($("turns").open).toBe(true);
    expect($("guides").open).toBe(false);
  });
});

describe("before Start", () => {
  it("offers the computer keyboard while no instrument has sent a note", () => {
    expect(root.querySelector("#pr-keys-hint").hidden).toBe(false);
    $("use-keys").click();
    expect($("keyboard").checked).toBe(true);
    expect(root.querySelector("#pr-keys-hint").hidden).toBe(true);
    expect(root.querySelector("#pr-keys-help").hidden).toBe(false);
  });

  it("stops offering it once an instrument plays", () => {
    send(0x90, 60, 90);
    expect(root.querySelector("#pr-keys-hint").hidden).toBe(true);
  });

  it("starts an imported take's line from the bar typed in From bar, bounded by the take", () => {
    root.remove();
    root = document.createElement("div");
    document.body.append(root);
    // twelve bars at 120 BPM, one note at the start of each, rising
    const notes = Array.from({ length: 12 }, (_, i) => ({ t: i * 2, end: i * 2 + 0.5, n: 60 + i, vel: 90 }));
    panel = mountPractice(root, { store: { getItem: () => null, setItem() {} }, getTake: () => ({ title: "Twelve", midi: { notes, bpm: 120, meter: { numerator: 4 } } }) });
    panel.useTake();
    const field = $("from-bar");
    expect(field.type).toBe("number");
    expect(field.parentElement.querySelector(".es-slider-label").textContent).toBe("From bar");
    expect([field.min, field.max, field.value]).toEqual(["1", "12", "1"]);
    expect($("window-text").textContent).toBe("of 12 · bars 1–4 make the line");
    expect(field.getAttribute("aria-describedby")).toBe("pr-window-text");
    expect(panel.state().line.notes.map((n) => n.pitch)).toEqual([60, 61, 62, 63]);
    const type = (v) => { field.value = v; field.dispatchEvent(new Event("change")); };
    type("6");                                                       // any bar, not only steps of four
    expect(panel.state().line.notes.map((n) => n.pitch)).toEqual([65, 66, 67, 68]);
    expect($("window-text").textContent).toBe("of 12 · bars 6–9 make the line");
    expect($("say").textContent).toBe("Bars 6–9 of Twelve are the line now.");
    type("11");                                                      // near the end: the bars that are left
    expect(panel.state().line.notes.map((n) => n.pitch)).toEqual([70, 71]);
    expect(panel.state().line.bars).toBe(2);
    expect($("say").textContent).toBe("Bars 11–12 of Twelve are the line now.");
    type("40");                                                      // past the end: the last bar
    expect(field.value).toBe("12");
    expect($("say").textContent).toBe("Bar 12 of Twelve is the line now.");
    type("0");                                                       // before the start: the first
    expect(field.value).toBe("1");
    field.value = "3";
    field.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));   // Enter takes it too
    expect(panel.state().takeWindow).toEqual({ from: 2, total: 12, bars: 4 });
    $("bars-on").click();                                            // the steps of four move the same field
    expect(field.value).toBe("7");
    $("bars-back").click(); $("bars-back").click();
    expect(field.value).toBe("1");
    expect($("bars-back").disabled).toBe(true);
    panel.takeBarsFrom(9);
    expect(field.value).toBe("9");
    expect($("bars-on").disabled).toBe(true);
    $("start").click();                                              // the window is hidden for a starter
    $("source").value = "bass"; $("source").dispatchEvent(new Event("change"));
    expect(root.querySelector("#pr-window").hidden).toBe(true);
  });

  it("says plainly, in a plugin, that the sound and the tempo are its own", () => {
    root.remove();
    root = document.createElement("div");
    document.body.append(root);
    panel = mountPractice(root, { store: { getItem: () => null, setItem() {} }, shell: true });
    expect(root.querySelector("#pr-local").hidden).toBe(false);
    expect(root.querySelector("#pr-local").textContent).toMatch(/^Local preview · own tempo/);
    $("start").click();
    expect(root.querySelector("#pr-local").hidden).toBe(true);
  });
});

describe("the direction: how the line plays each time round", () => {
  const T0 = 0.15 + 2;
  const bpm = () => { $("bpm").value = "120"; $("bpm").dispatchEvent(new Event("input")); };
  const hz = (p) => 440 * 2 ** ((p - 69) / 12);
  const lineHeard = () => started.filter((s) => s.type === "triangle");

  it("offers all three, and says each in words", () => {
    expect([...root.querySelectorAll("#pr-transport [data-dir]")].map((b) => b.dataset.dir)).toEqual(["reverse", "pingpong", "forward"]);
    turnTo("reverse");
    expect($("direction-words").textContent).toBe("The line plays turned around, its last note first. Your turn still runs forward.");
    expect(panel.state().settings.direction).toBe("reverse");
    expect(panel.state().running).toBe(false);                       // choosing a direction isn't pressing play
  });

  it("reverse plays the last note first, and compares what you play with the line as it played", () => {
    bpm(); turnTo("reverse"); $("start").click();
    const line = panel.state().line, L = loopBeats(line), last = line.notes.at(-1), back = line.notes.map((n) => ({ ...n, start: L - n.start - n.len }));
    playPass(back, 0, line);
    expect(lineHeard()[0].f).toBeCloseTo(hz(last.pitch), 3);
    expect(lineHeard()[0].at).toBeCloseTo(T0 + (L - last.start - last.len) * 0.5, 3);
    expect(panel.state().lastRound.cmp.marks.every((m) => m.status === "with")).toBe(true);
    expect(panel.state().line).toBe(line);                           // the line as written is untouched
  });

  it("ping-pong plays one round each way, and a note added from a turned round lands where it belongs", () => {
    bpm(); turnTo("pingpong"); $("start").click();
    const line = panel.state().line, L = loopBeats(line), back = line.notes.map((n) => ({ ...n, start: L - n.start - n.len }));
    playPass(line.notes, 0, line);
    expect(panel.state().lastRound.cmp.marks.every((m) => m.status === "with")).toBe(true);
    playPass([...back, { start: 3, len: 0.5, pitch: 86 }], 1, line);
    expect(panel.state().lastRound.back).toBe(true);
    expect(panel.state().lastRound.cmp.marks.every((m) => m.status === "with")).toBe(true);
    $("keep-mine").click();
    const added = panel.state().line.notes.find((n) => n.pitch === 86);
    expect(added.start + added.len).toBeCloseTo(L - 3, 0);
  });

  it("turns the call around while trading, never your turn", () => {
    bpm(); $("exchange").checked = true; $("exchange").dispatchEvent(new Event("change"));
    $("phraseBars").value = "1"; $("phraseBars").dispatchEvent(new Event("change"));
    turnTo("reverse"); $("start").click();
    expect(panel.state().call.map((n) => n.pitch)).toEqual([72, 67, 64]);
    at(T0 + 2.1);
    expect($("turn-text").textContent).toBe("Your turn · bar 1 of 1");
  });

  it("starts at once without the count-in, and Space plays and pauses", () => {
    $("countIn").checked = false; $("countIn").dispatchEvent(new Event("change"));
    document.body.dispatchEvent(new KeyboardEvent("keydown", { key: " ", code: "Space", bubbles: true }));
    expect(panel.state().running).toBe(true);
    at(0.2);
    expect($("turn-text").textContent).toBe("Play along · bar 1 of 4");
    document.body.dispatchEvent(new KeyboardEvent("keydown", { key: " ", code: "Space", bubbles: true }));
    expect(panel.state().running).toBe(false);
  });
});

describe("your part: ribbons that follow the chords", () => {
  it("gives guide tones, the chord, its scale and the next chord, and moves on with the line", () => {
    const first = $("surface").textContent;
    expect(first).toMatch(/Guides/); expect(first).toMatch(/Chord/); expect(first).toMatch(/Scale/); expect(first).toMatch(/Next: Am/);
    $("bpm").value = "120"; $("bpm").dispatchEvent(new Event("input"));
    $("start").click();
    at(0.15 + 2 + 2.1);                                              // the second bar
    expect($("surface").textContent).toMatch(/Next: F/);
  });
  it("puts them away for a drum part, and says how to play it", () => {
    $("source").value = "groove"; $("source").dispatchEvent(new Event("change"));
    expect($("surface").hidden).toBe(true);
    expect($("you-words").textContent).toMatch(/A drum part/);
  });
});
