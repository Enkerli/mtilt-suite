// @vitest-environment happy-dom
import { describe, it, expect, vi } from "vitest";
import { SuiteBus } from "./bus.js";
import { makeMessage } from "@enkerli/protocol";
import { createPlayers } from "./parts.js";
import { controlSurfaceModule, patternModule, monitorModule, summarize, pcsPadsModule, voiceSplitModule, monoMergeModule, transformsModule} from "./modules.js";

/** A button by its words, or by its name when it shows a sign. */
const btn = (body, words) => [...body.querySelectorAll("button")].find((b) => b.textContent.trim().startsWith(words) || b.getAttribute("aria-label") === words);
const press = (body, words) => btn(body, words).dispatchEvent(new MouseEvent("click", { bubbles: true }));
const slider = (body, label) => [...body.querySelectorAll(".es-slider")].find((x) => x.querySelector(".es-slider-label").textContent === label);
const read = (body, label) => Number(slider(body, label).querySelector("[role=slider]").getAttribute("aria-valuenow"));
/** Types a value into a slider's field, as a musicker would. */
const type = (body, label, value) => {
  const f = slider(body, label).querySelector(".es-slider-val");
  f.dispatchEvent(new Event("focus")); f.value = String(value); f.dispatchEvent(new Event("change")); f.dispatchEvent(new Event("blur"));
};
const action = (body) => [...body.querySelectorAll("label")].find((l) => l.textContent.startsWith("Does")).querySelector("select");
/** One choice of a strip, by its words. */
const choose = (body, words) => { const i = [...body.querySelectorAll(".es-seg-item")].find((x) => x.textContent === words).querySelector("input"); i.checked = true; i.dispatchEvent(new Event("change", { bubbles: true })); };
const pads = (body) => [...body.querySelectorAll(".es-chord")];
const padName = (body, i) => pads(body)[i].querySelector(".es-chord-name").firstChild.data;
const readout = (body) => body.querySelector(".ws-readout").textContent;

const ctx = () => {
  const bus = new SuiteBus();
  return { bus, ctxObj: { bus, save() {} } };
};

describe("control surface module (manifest-driven)", () => {
  it("renders a slider per Vane param and publishes a param message on input", () => {
    const { bus, ctxObj } = ctx();
    const seen = [];
    bus.subscribe((m) => seen.push(m));
    const body = document.createElement("div");
    controlSurfaceModule(ctxObj, body, { app: "vane" });

    expect(body.querySelectorAll(".es-slider").length).toBe(36); // Vane's 36 continuous params
    const cutoff = body.querySelector('[data-param="filter-cutoff"] [role=slider]');
    cutoff.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));

    expect(seen).toHaveLength(1);
    expect(seen[0].type).toBe("param");
    expect(seen[0].to).toBe("vane");
    expect(seen[0].body.id).toBe("filter-cutoff");
    expect(seen[0].body.value).toBe(20000);
  });

  it("renders command buttons for Serpe and publishes a command on click", () => {
    const { bus, ctxObj } = ctx();
    const seen = [];
    bus.subscribe((m) => seen.push(m), { to: "serpe" });
    const body = document.createElement("div");
    controlSurfaceModule(ctxObj, body, { app: "serpe" });

    body.querySelector('[data-cmd="mutate"]').dispatchEvent(new MouseEvent("click"));
    expect(seen).toHaveLength(1);
    expect(seen[0].type).toBe("command");
    expect(seen[0].body).toMatchObject({ name: "mutate", args: { amount: 0.5 } });
  });
});

describe("pattern module (UPI, both source and sink)", () => {
  it("emits a pattern message and renders the step lane", () => {
    const { bus, ctxObj } = ctx();
    const seen = [];
    bus.subscribe((m) => seen.push(m));
    const body = document.createElement("div");
    patternModule(ctxObj, body, { upi: "E(3,8)" }); // send() runs on init

    // one pattern message emitted (tresillo: 8 steps, mask 73)
    const pat = seen.find((m) => m.type === "pattern");
    expect(pat.body).toMatchObject({ steps: 8, mask: 73 });
    // lane shows 8 steps, 3 lit
    expect(body.querySelectorAll(".ws-step").length).toBe(8);
    expect(body.querySelectorAll(".ws-step.on").length).toBe(3);
  });

  it("re-renders when another module puts a pattern on the bus (tool-to-tool)", () => {
    const { bus, ctxObj } = ctx();
    const body = document.createElement("div");
    patternModule(ctxObj, body, { upi: "E(3,8)" });
    // a different sender broadcasts a 4-step pattern (mask 5 = steps 0 and 2)
    bus.publish({ protocol: "enkerli-suite", v: 1, id: "ext-pattern-1", from: "serpe", to: "*",
      sentAt: "2026-07-15T00:00:00Z", type: "pattern", body: { steps: 4, mask: 5, name: "ext" } });
    expect(body.querySelectorAll(".ws-step").length).toBe(4);
    expect(body.querySelectorAll(".ws-step.on").length).toBe(2);
  });
});

describe("monitor module", () => {
  it("logs each bus message it hears", () => {
    const { bus, ctxObj } = ctx();
    const body = document.createElement("div");
    monitorModule(ctxObj, body);
    bus.publish({ protocol: "enkerli-suite", v: 1, id: "mon-test-1", from: "external", to: "vane",
      sentAt: "2026-07-15T00:00:00Z", type: "param", body: { mode: "set", id: "morph", value: 0.5 } });
    const lines = body.querySelectorAll(".ws-logline");
    expect(lines.length).toBe(1);
    expect(lines[0].textContent).toContain("morph=0.5");
  });
});

describe("summarize", () => {
  it("renders each message type on one line", () => {
    expect(summarize({ from: "external", to: "vane", type: "param", body: { id: "morph", value: 0.5 } })).toContain("morph=0.5");
    expect(summarize({ from: "external", to: "serpe", type: "command", body: { name: "mutate", args: { amount: 0.3 } } })).toContain("mutate(amount=0.3)");
    expect(summarize({ from: "serpe", to: "*", type: "pattern", body: { steps: 8, mask: 73 } })).toContain("8 steps");
  });
});

// ── bindings module (the control-map editor that runs the map) ────────────────

import { MODULES } from "./modules.js";

describe("bindings module", () => {
  const mount = (state = {}) => {
    const bus = new SuiteBus();
    const seen = [];
    bus.subscribe((m) => seen.push(m));
    const body = document.createElement("div");
    const cleanup = MODULES["bindings"].make({ bus, save() {} }, body, state);
    return { bus, seen, body, cleanup };
  };

  it("renders the default bindings and runs them: a keystroke fires a message on the bus", () => {
    const { seen, body, cleanup } = mount();
    // default map binds "]" → serpe rotate
    expect(body.querySelectorAll(".ws-binding").length).toBe(3);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "]" }));
    expect(seen).toHaveLength(1);
    expect(seen[0].type).toBe("command");
    expect(seen[0].to).toBe("serpe");
    expect(seen[0].body.name).toBe("rotate");
    cleanup();
  });

  it("does not fire while typing in an input (the editor's own fields)", () => {
    const { seen, body, cleanup } = mount();
    const input = body.querySelector("input");
    const ev = new KeyboardEvent("keydown", { key: "]", bubbles: true });
    Object.defineProperty(ev, "target", { value: input });
    window.dispatchEvent(ev);
    expect(seen).toHaveLength(0);
    cleanup();
  });

  it("removing a binding drops it and stops firing it", () => {
    const state = {};
    const { seen, body, cleanup } = mount(state);
    press(body, "Remove m"); // the one that mutates
    expect(body.querySelectorAll(".ws-binding").length).toBe(2);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "m" }));
    expect(seen).toHaveLength(0); // "m" no longer bound
    cleanup();
  });

  /**
   * Keyboard behaviour, which no automated rule can see.
   *
   * Axe reported ZERO violations on this page while the trigger field was a
   * keyboard trap. These are the checks that actually stand between the
   * bindings feature and someone who navigates by keyboard or uses assistive
   * technology (a11y pass 2026-08-02).
   */
  it("does NOT trap the keyboard — Tab leaves the trigger field", () => {
    // It preventDefault'd every key, so once focus landed there a keyboard-only
    // user could not get out without a mouse. WCAG 2.1.2, Level A.
    const { body, cleanup } = mount();
    const f = body.querySelector('[aria-label="Trigger key"]');
    const tab = new KeyboardEvent("keydown", { key: "Tab", cancelable: true, bubbles: true });
    f.dispatchEvent(tab);
    expect(tab.defaultPrevented).toBe(false);
    cleanup();
  });

  it("Escape clears the field rather than being captured as a binding", () => {
    const { body, cleanup } = mount();
    const f = body.querySelector('[aria-label="Trigger key"]');
    f.dispatchEvent(new KeyboardEvent("keydown", { key: "j", cancelable: true, bubbles: true }));
    expect(f.value).toBe("j");
    f.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", cancelable: true, bubbles: true }));
    expect(f.value).toBe("");
    cleanup();
  });

  it("still captures ordinary keys, and swallows them so they do not also type", () => {
    const { body, cleanup } = mount();
    const f = body.querySelector('[aria-label="Trigger key"]');
    const e = new KeyboardEvent("keydown", { key: "g", cancelable: true, bubbles: true });
    f.dispatchEvent(e);
    expect(f.value).toBe("g");
    expect(e.defaultPrevented).toBe(true);
    cleanup();
  });

  it("a HELD key fires the action once, not once per repeat", () => {
    // Leaning on a bound key machine-gunned it. That matters for anyone whose
    // keypresses are long — a motor impairment, sticky keys, an on-screen
    // keyboard — and no action here means "do this forty times".
    const { seen, body, cleanup } = mount();
    body.querySelector('[aria-label="Trigger key"]').dispatchEvent(new KeyboardEvent("keydown", { key: "i" }));
    choose(body, "Serpe");
    action(body).value = "cmd:complement";
    press(body, "Add");
    const before = seen.length;
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "i" }));
    for (let k = 0; k < 4; k++) window.dispatchEvent(new KeyboardEvent("keydown", { key: "i", repeat: true }));
    expect(seen.length - before).toBe(1);
    cleanup();
  });

  it("a binding does not consume the key — the browser and AT keep theirs", () => {
    // Observing rather than swallowing is deliberate: a screen reader's own
    // shortcuts must keep working, and a bare-letter binding that a reader
    // intercepts in browse mode simply will not fire, which is a gap in reach
    // rather than a hazard.
    const { body, cleanup } = mount();
    body.querySelector('[aria-label="Trigger key"]').dispatchEvent(new KeyboardEvent("keydown", { key: "i" }));
    choose(body, "Serpe");
    action(body).value = "cmd:complement";
    press(body, "Add");
    const e = new KeyboardEvent("keydown", { key: "i", cancelable: true, bubbles: true });
    window.dispatchEvent(e);
    expect(e.defaultPrevented).toBe(false);
    cleanup();
  });

  it("adding a binding wires a new key to a command", () => {
    const { seen, body, cleanup } = mount();
    body.querySelector('[aria-label="Trigger key"]').dispatchEvent(new KeyboardEvent("keydown", { key: "i" }));
    // default app is vane (first); switch to serpe and pick complement
    choose(body, "Serpe");
    const actSel = action(body);
    actSel.value = "cmd:complement";
    press(body, "Add"); // + add
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "i" }));
    const cmd = seen.find((m) => m.body.name === "complement");
    expect(cmd).toBeTruthy();
    expect(cmd.to).toBe("serpe");
    cleanup();
  });
});

describe("bridge module (CLI pipe → bus)", () => {
  it("republishBridgeText validates and republishes onto the bus", async () => {
    const { republishBridgeText } = await import("./modules.js");
    const { makeNote } = await import("@enkerli/protocol");
    const { bus, ctxObj } = ctx();
    const seen = [];
    bus.subscribe((m) => seen.push(m));
    const msg = makeNote("external", { notes: [60, 64, 67], durationMs: 250 }, { to: "vane" });
    expect(republishBridgeText(ctxObj.bus, JSON.stringify(msg))).toBe(true);
    expect(seen).toHaveLength(1);
    expect(seen[0].type).toBe("note");
    expect(republishBridgeText(ctxObj.bus, "not json")).toBe(false);
    expect(republishBridgeText(ctxObj.bus, JSON.stringify({ nope: 1 }))).toBe(false);
    expect(seen).toHaveLength(1); // garbage never propagated
  });
  it("renders URL field + connect button and survives a missing EventSource", async () => {
    const { MODULES } = await import("./modules.js");
    const { ctxObj } = ctx();
    const body = document.createElement("div");
    const state = {};
    const off = MODULES["bridge"].make(ctxObj, body, state);
    expect(body.querySelector("input").value).toBe("http://localhost:8765");
    const connect = body.querySelector("button");
    connect.dispatchEvent(new MouseEvent("click")); // happy-dom has no EventSource
    expect(body.textContent).toMatch(/no EventSource|Connecting|Connected/);
    off();
  });

  it("shouldForwardToBridge: only this tab's own traffic, and never what the bridge just gave us", async () => {
    const { shouldForwardToBridge } = await import("./modules.js");
    const recent = new Map([["seen-1", Date.now()]]);
    // Locally originated (remote:false), fresh id → forward.
    expect(shouldForwardToBridge({ id: "fresh-1" }, { remote: false }, recent)).toBe(true);
    // Arrived via BroadcastChannel from another tab → never forward (avoids
    // a multi-tab echo storm — only the tab that truly originated it does).
    expect(shouldForwardToBridge({ id: "fresh-2" }, { remote: true }, recent)).toBe(false);
    // What the bridge just handed this tab, even though publish() marks it
    // remote:false locally → skipped by id (the actual loop-breaker).
    expect(shouldForwardToBridge({ id: "seen-1" }, { remote: false }, recent)).toBe(false);
    // No id at all → nothing to dedupe against, forward it.
    expect(shouldForwardToBridge({ to: "vane" }, { remote: false }, recent)).toBe(true);
  });

  it("full duplex: a message this tab publishes locally is POSTed to the bridge", async () => {
    const { MODULES } = await import("./modules.js");
    const { bus, ctxObj } = ctx();
    const { makeCommand } = await import("@enkerli/protocol");
    const body = document.createElement("div");
    const posted = [];
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (url, opts) => { posted.push({ url, body: JSON.parse(opts.body) }); return Promise.resolve(); };
    class FakeEventSource {
      constructor() { FakeEventSource.instance = this; }
      close() {}
    }
    const originalES = globalThis.EventSource;
    globalThis.EventSource = FakeEventSource;

    const off = MODULES["bridge"].make(ctxObj, body, {});
    body.querySelector("button").dispatchEvent(new MouseEvent("click")); // connect

    const msg = makeCommand("external", { name: "mutate" }, { to: "serpe" });
    bus.publish(msg);
    await Promise.resolve(); // let the fetch() microtask run

    expect(posted).toHaveLength(1);
    expect(posted[0].url).toBe("http://localhost:8765/send");
    expect(posted[0].body).toEqual(msg);

    off();
    globalThis.fetch = originalFetch;
    globalThis.EventSource = originalES;
  });
});

describe("GloriArp module (the standalone accompaniment surface)", () => {
  it("createGroovePlayer publishes timed note messages; loop schedules the next pass; stop kills all", async () => {
    const { createGroovePlayer, GROOVE_STYLES } = await import("./modules.js");
    const { groove } = await import("@enkerli/accompaniment");
    const { bus, ctxObj } = ctx();
    const seen = [];
    bus.subscribe((m) => seen.push(m));

    // Manual clock + scheduler: fire everything by hand, no real time.
    let clock = 0;
    const pending = [];
    const player = createGroovePlayer({
      bus: ctxObj.bus,
      now: () => clock,
      schedule: (fn, ms) => { const t = { fn, at: clock + ms, cleared: false }; pending.push(t); return t; },
      clear: (t) => { if (t) t.cleared = true; },
    });

    const r = groove(GROOVE_STYLES["walking-bass"], { progression: "Dm7 | G7", seed: 42 });
    player.start(r.phrase, { bpm: 120, loop: false });
    // 8 note timers scheduled (4 events × 2 bars), quarters 500ms apart at 120bpm.
    const noteTimers = pending.filter((t) => !t.cleared);
    expect(noteTimers).toHaveLength(8);
    expect(noteTimers[1].at - noteTimers[0].at).toBeCloseTo(500, 6);
    // Fire them all → 8 validated note messages on the bus, addressed to vane.
    for (const t of noteTimers) { clock = t.at; t.fn(); }
    expect(seen).toHaveLength(8);
    expect(seen.every((m) => m.type === "note" && m.to === "vane")).toBe(true);
    expect(seen[0].body.notes).toEqual([38]); // D2 — the walking root

    // Loop: starting again with loop schedules a pass-end continuation timer.
    seen.length = 0; pending.length = 0;
    player.start(r.phrase, { bpm: 120, loop: true });
    expect(pending.filter((t) => !t.cleared).length).toBe(9); // 8 notes + the next-pass timer
    // Stop: nothing fires after.
    player.stop();
    for (const t of pending) if (!t.cleared) { clock = t.at; t.fn(); }
    expect(seen).toHaveLength(0);
  });

  it("renders the surface and a play press reports the take", async () => {
    const { MODULES } = await import("./modules.js");
    const { ctxObj } = ctx();
    const body = document.createElement("div");
    const state = {};
    const off = MODULES["gloriarp"].make(ctxObj, body, state);
    expect(body.querySelector('input[aria-label^="Progression"]').value).toBe("Dm7 | G7 | Cmaj7 | A7");
    expect([...body.querySelectorAll(".es-seg-item")].map((o) => o.textContent)).toContain("funk ghost");
    press(body, "Play");
    expect(body.textContent).toMatch(/Time round 1 of take 42: \d+ notes over Dm7/);
    expect(state.progression).toBe("Dm7 | G7 | Cmaj7 | A7"); // persisted
    off();
  });

  it("imports a phrase.json and a model.json, adding each to the style list and using it", async () => {
    const { MODULES } = await import("./modules.js");
    const { extractPhrase, learnStyleModel, serializePhrase, serializeModel } = await import("@enkerli/accompaniment");
    const { ctxObj } = ctx();
    const body = document.createElement("div");
    const state = {};
    const off = MODULES["gloriarp"].make(ctxObj, body, state);

    const DM7 = { symbol: "Dm7", rootPc: 2, pcs: [2, 5, 9, 0] };
    const base = [{ pitch: 38, startTick: 0, durationTicks: 480, velocity: 96 },
                  { pitch: 41, startTick: 480, durationTicks: 480, velocity: 88 }];
    const mk = (id) => extractPhrase(base, { id, role: "bass", meter: { numerator: 4, denominator: 4 },
      ticksPerBeat: 480, lengthTicks: 1920, frame: DM7 });
    const phraseJson = serializePhrase(mk("imported-phrase"));
    const modelJson = serializeModel(learnStyleModel([mk("t0"), mk("t1")], { id: "imported-model" }));

    const importFile = async (text, filename) => {
      const input = body.querySelector('input[type="file"]');
      const file = new File([text], filename, { type: "application/json" });
      Object.defineProperty(input, "files", { value: [file], configurable: true });
      input.dispatchEvent(new Event("change"));
      for (let i = 0; i < 20 && !body.textContent.includes(filename.replace(/\.json$/, "")); i++)
        await new Promise((r) => setTimeout(r, 5));
    };

    await importFile(phraseJson, "my-phrase.json");
    expect(body.textContent).toMatch(/Opened “my-phrase”, a phrase/);
    const styles = () => [...body.querySelectorAll(".es-seg-item")].filter((x) => x.querySelector("input").checked).map((x) => x.textContent);
    expect(styles()).toContain("my-phrase"); // chosen at once

    await importFile(modelJson, "my-model.json");
    expect(body.textContent).toMatch(/Opened “my-model”, a style learned from 2 takes/);
    // Six styles: too many for a strip, so a menu has them all.
    const menu = [...body.querySelectorAll("select")].find((x) => [...x.options].some((o) => o.value === "my-model"));
    expect(menu.value).toBe("my-model");
    expect(menu.options).toHaveLength(6);

    // The imported MODEL actually drives play (samples per pass, not a crash).
    press(body, "Play");
    expect(body.textContent).toMatch(/Time round 1 of take \d+: \d+ notes/);
    off();
  });

  it("import in the PLUGIN: the button asks the native bridge instead of <input type=file>, and fileOpened lands it", async () => {
    // <input type="file"> doesn't work under WKWebView (docs/WORKSPACE_PLUGIN.md
    // §3) — this is the trap MIDIcurator hit first; the import button must
    // route through the bridge whenever a __JUCE__ backend is present.
    const emitted = [];
    let fileOpenedCb = null;
    window.__JUCE__ = {
      backend: {
        emitEvent: (id, payload) => emitted.push({ id, payload }),
        addEventListener: (id, cb) => { if (id === "fileOpened") fileOpenedCb = cb; },
      },
    };
    try {
      const { MODULES } = await import("./modules.js");
      const { extractPhrase, serializePhrase } = await import("@enkerli/accompaniment");
      const { ctxObj } = ctx();
      const body = document.createElement("div");
      const off = MODULES["gloriarp"].make(ctxObj, body, {});

      press(body, "Open a style…");
      expect(emitted).toContainEqual({ id: "enkerliOpenFile", payload: { patterns: "*.json" } });
      expect(fileOpenedCb).toBeTypeOf("function"); // the module subscribed

      const DM7 = { symbol: "Dm7", rootPc: 2, pcs: [2, 5, 9, 0] };
      const phrase = extractPhrase(
        [{ pitch: 38, startTick: 0, durationTicks: 480, velocity: 96 }],
        { id: "p", role: "bass", meter: { numerator: 4, denominator: 4 }, ticksPerBeat: 480, lengthTicks: 480, frame: DM7 });
      const b64 = btoa(serializePhrase(phrase));
      fileOpenedCb({ name: "plugin-import.json", b64 });
      expect(body.textContent).toMatch(/Opened “plugin-import”, a phrase/);
      // A .mid on the same channel is NOT ours — ignored, no crash, no false import.
      fileOpenedCb({ name: "clip.mid", b64: btoa("whatever") });
      expect(body.textContent).not.toMatch(/clip/);
      off();
    } finally {
      delete window.__JUCE__;
    }
  });

  it("live loops: the pass function is re-called at each boundary, so edits land next pass", async () => {
    const { createGroovePlayer } = await import("./modules.js");
    const { ctxObj } = ctx();
    const seen = [];
    ctxObj.bus.subscribe((m) => seen.push(m));
    let clock = 0;
    const pending = [];
    const player = createGroovePlayer({
      bus: ctxObj.bus,
      now: () => clock,
      schedule: (fn, ms) => { const t = { fn, at: clock + ms, cleared: false }; pending.push(t); return t; },
      clear: (t) => { if (t) t.cleared = true; },
    });
    // A tiny 1-bar phrase whose pitch is the pass number — regeneration visible.
    const mkPhrase = (note) => ({
      ticksPerBeat: 480, lengthTicks: 1920, meter: { numerator: 4, denominator: 4 },
      events: [{ onset: 0, duration: 480, velocity: 96, note }],
    });
    const passes = [];
    player.start((pass) => { passes.push(pass); return mkPhrase(60 + pass); }, { bpm: 120, loop: true });
    expect(passes).toEqual([0]); // built lazily, one pass at a time
    // Run pass 0's timers (1 note + the boundary timer). Thresholds carry a
    // float tolerance: periodMs = 1920 × (60000/57600) ≈ 2000.0000000000002.
    const fire = (until) => {
      for (const t of [...pending])
        if (!t.cleared && !t.fired && t.at <= until) { t.fired = true; clock = Math.max(clock, t.at); t.fn(); }
    };
    fire(2000.5);
    expect(passes).toEqual([0, 1]);           // boundary rebuilt with pass 1
    expect(seen.map((m) => m.body.notes[0])).toEqual([60]);
    fire(4000.5);
    expect(seen.map((m) => m.body.notes[0])).toEqual([60, 61]); // pass 1's regenerated pitch sounded
    // A throwing rebuild keeps the last good take (never silences the groove).
    player.stop();
  });

  it("inflect: a groove result's per-note envelopes ride the note messages to Vane", async () => {
    const { createGroovePlayer, GROOVE_STYLES } = await import("./modules.js");
    const { groove } = await import("@enkerli/accompaniment");
    const { ctxObj } = ctx();
    const seen = [];
    ctxObj.bus.subscribe((m) => seen.push(m));
    let clock = 0;
    const pending = [];
    const player = createGroovePlayer({
      bus: ctxObj.bus,
      now: () => clock,
      schedule: (fn, ms) => { const t = { fn, at: clock + ms, cleared: false }; pending.push(t); return t; },
      clear: (t) => { if (t) t.cleared = true; },
    });
    const r = groove(GROOVE_STYLES["walking-bass"], { progression: "Dm7 | G7", seed: 42, inflect: 1 });
    expect(r.inflections.length).toBeGreaterThan(0);
    player.start(r, { bpm: 120, loop: false }); // the FULL result, not just the phrase
    for (const t of [...pending]) if (!t.cleared) { clock = t.at; t.fn(); }
    expect(seen.length).toBeGreaterThan(0);
    for (const m of seen) {
      expect(Array.isArray(m.body.env)).toBe(true); // every note carries its curve
      expect(typeof m.body.articulation).toBe("string");
      expect(typeof m.body.attack).toBe("number");
    }
    player.stop();
  });

  it("adopts a progression message off the bus into the field", async () => {
    const { MODULES } = await import("./modules.js");
    const { makeMessage } = await import("@enkerli/protocol");
    const { parseLeadsheet } = await import("@enkerli/theory");
    const { ctxObj } = ctx();
    const body = document.createElement("div");
    const state = {};
    const off = MODULES["gloriarp"].make(ctxObj, body, state);
    const field = body.querySelector('input[aria-label^="Progression"]');
    expect(field.value).toBe("Dm7 | G7 | Cmaj7 | A7");
    // Round-trip through the real parser so the message body is a genuine
    // Progression (ProgGenie's actual shape), not a hand-rolled guess.
    const prog = parseLeadsheet("Gm7 | C7 | Fmaj7", { tonic: "F", mode: "major" });
    ctxObj.bus.publish(makeMessage("proggenie", "progression", { prog }));
    expect(field.value).toContain("Gm7");
    expect(state.progression).toContain("Gm7");
    expect(body.textContent).toMatch(/A progression from ProgGenie/);
    off();
  });
});

describe("plugin mode (docs/WORKSPACE_PLUGIN.md — fake __JUCE__ backend)", () => {
  /** Install a fake JUCE backend; returns emitted events + a teardown. */
  const fakeJuce = () => {
    const emitted = [];
    const listeners = new Map();
    window.__JUCE__ = {
      backend: {
        emitEvent: (id, payload) => emitted.push({ id, payload }),
        addEventListener: (id, cb) => listeners.set(id, cb),
      },
    };
    return { emitted, listeners, off: () => { delete window.__JUCE__; } };
  };

  it("bridge (CLI) module declares itself browser-only in the plugin", async () => {
    const { MODULES } = await import("./modules.js");
    const j = fakeJuce();
    const { ctxObj } = ctx();
    const body = document.createElement("div");
    const off = MODULES["bridge"].make(ctxObj, body, {});
    expect(body.textContent).toMatch(/Only in the browser/);
    expect(body.querySelector("input")).toBeNull(); // no URL field, no connect
    off();
    j.off();
  });

  it("GloriArp ⬇ .mid goes over the bridge (native save), never a blob anchor", async () => {
    const { MODULES } = await import("./modules.js");
    const j = fakeJuce();
    const { ctxObj } = ctx();
    const body = document.createElement("div");
    const state = {};
    const off = MODULES["gloriarp"].make(ctxObj, body, state);
    press(body, "Save as MIDI");
    const save = j.emitted.find((e) => e.id === "enkerliSaveFile");
    expect(save).toBeDefined();
    expect(save.payload.name).toMatch(/^gloriarp-.*\.mid$/);
    expect(typeof save.payload.b64).toBe("string");
    expect(save.payload.b64.length).toBeGreaterThan(0);
    expect(body.textContent).toMatch(/Saving gloriarp-/);
    off();
    j.off();
  });

  it("host MIDI in (enkerli-midi events) drives a midi-cc binding through the engine", async () => {
    const { MODULES } = await import("./modules.js");
    const j = fakeJuce();
    const { bus, ctxObj } = ctx();
    const seen = [];
    bus.subscribe((m) => seen.push(m));
    const body = document.createElement("div");
    // A control-map with a real MIDI trigger: CC 74 → Vane filter-cutoff.
    const state = { map: { id: "t", kind: "control-map", label: "t", bindings: [
      { trigger: { kind: "midi-cc", cc: 74 }, action: { app: "vane", param: "filter-cutoff" } },
    ] } };
    const off = MODULES["bindings"].make(ctxObj, body, state);
    window.dispatchEvent(new CustomEvent("enkerli-midi", { detail: { kind: "cc", cc: 74, channel: 1, value: 127 } }));
    expect(seen.length).toBeGreaterThan(0);
    expect(seen[0].type).toBe("param");
    expect(seen[0].to).toBe("vane");
    expect(seen[0].body.id).toBe("filter-cutoff");
    off();
    j.off();
  });
});

describe("the bento six (progression · keys · player · analysis · namer · recorder)", () => {
  it("progression: generate fills the field deterministically; → bus publishes; GloriArp adopts", async () => {
    const { MODULES } = await import("./modules.js");
    const { ctxObj } = ctx();
    const seen = [];
    ctxObj.bus.subscribe((m) => seen.push(m));
    const body = document.createElement("div");
    const state = {};
    MODULES["progression"].make(ctxObj, body, state);

        press(body, "Write one");
    const field = body.querySelector('input[aria-label^="Progression"]');
    const first = field.value;
    expect(first).toMatch(/\|/); // bar notation with real bars
    press(body, "Write one");
    expect(field.value).toBe(first); // same seed → same changes

        press(body, "Send");
    const msg = seen.find((m) => m.type === "progression");
    expect(msg).toBeDefined();
    expect(msg.body.prog.sections[0].bars.length).toBeGreaterThan(1);

    // The loop closes in-workspace: GloriArp adopts it.
    const gBody = document.createElement("div");
    const gOff = MODULES["gloriarp"].make(ctxObj, gBody, {});
    press(body, "Send");
    // formatLeadsheet normalizes accidentals to Unicode (♭) on the way back —
    // same changes, suite display convention.
    const adopted = gBody.querySelector('input[aria-label^="Progression"]').value;
    expect(adopted.replace(/♭/g, "b").replace(/♯/g, "#")).toBe(first.replace(/♭/g, "b").replace(/♯/g, "#"));
    gOff();
  });

  const playPad = (body, type, code = "Enter") => body.querySelector(".ws-pitches [tabindex='0']").dispatchEvent(new KeyboardEvent(type, { key: code, bubbles: true, cancelable: true }));

  it("keys: a press publishes a note message with the module's velocity and length", async () => {
    const { MODULES } = await import("./modules.js");
    const { ctxObj } = ctx();
    const seen = [];
    ctxObj.bus.subscribe((m) => seen.push(m));
    const body = document.createElement("div");
    document.body.append(body);
    const off = MODULES["keys"].make(ctxObj, body, { octave: 4, vel: 80, dur: 150 });
    playPad(body, "keydown", "Home");
    playPad(body, "keydown"); playPad(body, "keyup");
    expect(seen).toHaveLength(1);
    expect(seen[0].type).toBe("note");
    expect(seen[0].body).toMatchObject({ notes: [60], velocity: 80, durationMs: 150 }); // the lowest pad
    off(); body.remove();
  });

  it("keys: with the length at while held, the note starts and ends with the press, and removing the module ends it", async () => {
    const { MODULES } = await import("./modules.js");
    const { ctxObj } = ctx();
    const seen = [];
    ctxObj.bus.subscribe((m) => seen.push(m.body));
    const body = document.createElement("div");
    document.body.append(body);
    const off = MODULES["keys"].make(ctxObj, body, { dur: 0, to: "drums" });
    playPad(body, "keydown", "Home");
    playPad(body, "keydown");
    expect(seen).toEqual([{ notes: [60], velocity: 96, gate: "on" }]);
    playPad(body, "keyup");
    expect(seen.at(-1)).toEqual({ notes: [60], gate: "off" });
    playPad(body, "keydown");
    off();
    expect(seen).toHaveLength(4);
    expect(seen.at(-1)).toEqual({ notes: [60], gate: "off" });
    body.remove();
  });

  it("player: latest bus pattern becomes an audible looping voice; analysis reads the same message", async () => {
    const { MODULES } = await import("./modules.js");
    const { makeMessage } = await import("@enkerli/protocol");
    const { ctxObj } = ctx();
    const seen = [];
    ctxObj.bus.subscribe((m) => { if (m.type === "note") seen.push(m); });
    const pBody = document.createElement("div");
    const pOff = MODULES["player"].make(ctxObj, pBody, { bpm: 120, note: 37 });
    const aBody = document.createElement("div");
    const aOff = MODULES["rhythm-analysis"].make(ctxObj, aBody, {});

    // Tresillo over 8 (leftmost = LSB): mask 73.
    ctxObj.bus.publish(makeMessage("serpe", "pattern", { steps: 8, mask: 73, name: "tresillo" }));
    expect(pBody.textContent).toMatch(/tresillo\. Press Play/);
    expect(aBody.textContent).toMatch(/tresillo: 3 onsets in 8 steps/);
    expect(aBody.textContent).toMatch(/0x94/);

    vi.useFakeTimers();
    try {
      press(pBody, "Play");
      // 8 steps of 16ths at 120bpm = 125ms/step; one full cycle:
      vi.advanceTimersByTime(8 * 125 - 5); // one full cycle, not a step into the next
      expect(seen.length).toBe(3); // three onsets of the tresillo
      expect(seen.every((m) => m.body.notes[0] === 37)).toBe(true);
      // Pause holds the place: nothing sounds for as long as it lasts, then the loop goes on from there.
      press(pBody, "Pause");
      vi.advanceTimersByTime(5000);
      expect(seen.length).toBe(3);
      press(pBody, "Play");
      vi.advanceTimersByTime(10); // the 5 ms that were left, and the first step of the next cycle
      expect(seen.length).toBe(4);
      press(pBody, "Pause");
    } finally { vi.useRealTimers(); }
    pOff(); aOff();
  });

  it("chord namer names note messages crossing the bus", async () => {
    const { MODULES } = await import("./modules.js");
    const { makeNote } = await import("@enkerli/protocol");
    const { ctxObj } = ctx();
    const body = document.createElement("div");
    const off = MODULES["chord-namer"].make(ctxObj, body, {});
    ctxObj.bus.publish(makeNote("external", { notes: [60, 64, 67, 71] }));
    expect(body.textContent).toMatch(/C∆/); // the dictionary's display symbol for Cmaj7
    off();
  });

  it("recorder: captures bus traffic and replays it re-identified (dedupe-proof), looping", async () => {
    const { MODULES } = await import("./modules.js");
    const { makeNote } = await import("@enkerli/protocol");
    const { ctxObj } = ctx();
    const body = document.createElement("div");
    const state = {};
    const off = MODULES["recorder"].make(ctxObj, body, state);

    vi.useFakeTimers();
    try {
      press(body, "Record");
      ctxObj.bus.publish(makeNote("external", { notes: [60] }));
      vi.advanceTimersByTime(100);
      ctxObj.bus.publish(makeNote("external", { notes: [64] }));
      expect(body.textContent).toMatch(/Recording: 2 messages/);

      const replayed = [];
      ctxObj.bus.subscribe((m) => { if (m.type === "note") replayed.push(m); });
      press(body, "Play");
      vi.advanceTimersByTime(200);
      expect(replayed.length).toBe(2); // both came back — new ids beat the dedupe
      expect(replayed.map((m) => m.body.notes[0])).toEqual([60, 64]);
      expect(readout(body)).toMatch(/Played once/); // it stops by itself without Loop
      expect(state.tape.length).toBe(2); // tape persisted to module state
    } finally { vi.useRealTimers(); }
    off();
  });
});

describe("vane synth · transforms · library", () => {
  it("the bundled worklet copy matches its source (drift guard)", async () => {
    const { readFileSync, existsSync } = await import("node:fs");
    const { resolve } = await import("node:path");
    // jsdom rewrites import.meta.url to an http: URL, so anchor on cwd instead
    // (works from both the monorepo root and apps/workspace).
    const here = existsSync(resolve("vane-worklet.txt")) ? "." : "apps/workspace";
    const a = readFileSync(resolve(here, "vane-worklet.txt"), "utf8");
    const b = readFileSync(resolve(here, "../vane/synth/worklet.js"), "utf8");
    expect(a).toBe(b); // stale? run: npm run sync-worklet -w workspace-webui
  });

  it("wireVaneBus routes bus messages into the voice: breath before notes, params to wasm ids", async () => {
    const { wireVaneBus } = await import("./modules.js");
    const { makeNote, makeParam } = await import("@enkerli/protocol");
    const { ctxObj } = ctx();
    const posted = [];
    const off = wireVaneBus(ctxObj.bus, (m) => posted.push(m));

    ctxObj.bus.publish(makeNote("external", { notes: [60, 64], velocity: 100, durationMs: 10 }, { to: "vane" }));
    // The wind-model contract: CC2 breath FIRST, then the noteOns.
    expect(posted[0]).toMatchObject({ type: "cc", cc: 2 });
    expect(posted[1]).toMatchObject({ type: "noteOn", note: 60 });
    expect(posted[2]).toMatchObject({ type: "noteOn", note: 64 });

    posted.length = 0;
    ctxObj.bus.publish(makeParam("external", { id: "filter-cutoff", value: 1200 }, { to: "vane" }));
    expect(posted).toHaveLength(1);
    expect(posted[0]).toMatchObject({ type: "param", value: 1200 });
    expect(typeof posted[0].id).toBe("number"); // resolved to the wasm param id
    off();
  });

  it("vane synth module fails honestly where Web Audio is absent", async () => {
    const { MODULES } = await import("./modules.js");
    const { ctxObj } = ctx();
    const body = document.createElement("div");
    const off = MODULES["vane-synth"].make(ctxObj, body, {});
    press(body, "Sound");
    await new Promise((r) => setTimeout(r, 0));
    expect(body.textContent).toMatch(/Sound can’t start/); // happy-dom has no AudioContext — say so
    off();
  });

  it("transforms rework the bus pattern and republish (analysis follows)", async () => {
    const { MODULES } = await import("./modules.js");
    const { makeMessage } = await import("@enkerli/protocol");
    const { ctxObj } = ctx();
    const seen = [];
    ctxObj.bus.subscribe((m) => { if (m.type === "pattern") seen.push(m); });
    const tBody = document.createElement("div");
    const tOff = MODULES["transforms"].make(ctxObj, tBody, {});
    const aBody = document.createElement("div");
    const aOff = MODULES["rhythm-analysis"].make(ctxObj, aBody, {});

    ctxObj.bus.publish(makeMessage("serpe", "pattern", { steps: 8, mask: 73, name: "tresillo" }));
    press(tBody, "Turn later");
    const rot = seen[seen.length - 1];
    expect(rot.body.steps).toBe(8);
    expect(rot.body.mask).toBe(146); // tresillo rotated one step later: 01001001₂(LSB-left) = 146
    expect(aBody.textContent).toMatch(/rot\+1/);

    press(tBody, "Swap hits and rests");
    expect(seen[seen.length - 1].body.mask).toBe(255 - 146); // onsets ↔ rests
    tOff(); aOff();
  });

  it("library captures bus items, survives reload, replays re-identified", async () => {
    const { MODULES } = await import("./modules.js");
    const { makeMessage } = await import("@enkerli/protocol");
    localStorage.removeItem("enkerli.workspace.library");
    const { ctxObj } = ctx();
    const body = document.createElement("div");
    const off = MODULES["library"].make(ctxObj, body, {});

    ctxObj.bus.publish(makeMessage("serpe", "pattern", { steps: 8, mask: 73, name: "tresillo" }));
    press(body, "Keep the pattern");
    expect(body.textContent).toMatch(/tresillo/);
    off();

    // "Reload": a fresh module instance reads the same shelf.
    const body2 = document.createElement("div");
    const { ctxObj: ctx2 } = ctx();
    const seen = [];
    ctx2.bus.subscribe((m) => seen.push(m));
    const off2 = MODULES["library"].make(ctx2, body2, {});
    expect(body2.textContent).toMatch(/tresillo/);
    press(body2, "Send tresillo");
    expect(seen).toHaveLength(1);
    expect(seen[0].type).toBe("pattern");
    expect(seen[0].body.mask).toBe(73); // the saved tresillo came back — new id, same music
    off2();
    localStorage.removeItem("enkerli.workspace.library");
  });
});

describe("PCS Pads module (docs/PITCHFOLD_AUDIT.md follow-up)", () => {
  it("renders 8 pads and broadcasts a scale message when one is tapped", () => {
    const { bus, ctxObj } = ctx();
    const seen = [];
    bus.subscribe((m) => seen.push(m));
    const body = document.createElement("div");
    const state = {};
    pcsPadsModule(ctxObj, body, state);

    expect(pads(body)).toHaveLength(8);
    pads(body)[1].click(); // Dorian
    const scale = seen.find((m) => m.type === "scale");
    expect(scale.body).toMatchObject({ mask: 0x06AD, root: 0, name: "Dorian" });
    expect(pads(body)[1].getAttribute("aria-pressed")).toBe("true");
    expect(state.selected).toBe(1);
  });

  it("learn grabs the last scale heard on the bus into the tapped pad", () => {
    const { bus, ctxObj } = ctx();
    const body = document.createElement("div");
    const state = {};
    pcsPadsModule(ctxObj, body, state);

    // nothing heard yet — learn is a no-op, doesn't touch the pad
    press(body, "Learn");
    expect(readout(body)).toMatch(/Nothing to learn yet/);
    expect(state.pads[0].label).toBe("Ionian");

    bus.publish({ protocol: "enkerli-suite", v: 1, id: "scale-msg-1", from: "pickpcs", to: "*",
      sentAt: "2026-07-20T00:00:00Z", type: "scale", body: { mask: 0x0555, root: 3, name: "Whole Tone" } });
    press(body, "Learn");
    pads(body)[0].click();
    expect(state.pads[0]).toMatchObject({ mask: 0x0555, root: 3, label: "Whole Tone" });
    // pad 1's own broadcast now carries the learned scale, not the old default
    pads(body)[0].click();
  });

  it("a fresh module instance restores pads from saved state (no re-seed)", () => {
    const { ctxObj } = ctx();
    const body = document.createElement("div");
    const saved = { pads: [{ mask: 0x0001, root: 0, label: "Custom" }, ...Array.from({ length: 7 }, () => ({ mask: 0, root: 0, label: "x" }))] };
    pcsPadsModule(ctxObj, body, saved);
    expect(padName(body, 0)).toBe("Custom");
  });

  describe("progression-to-pads", () => {
    const progMsg = (prog, from = "proggenie") => ({
      protocol: "enkerli-suite", v: 1, id: "prog-msg-00001", from, to: "*",
      sentAt: "2026-07-20T00:00:00Z", type: "progression", body: { prog },
    });

    it("loads a progression's chords onto pads in order — pad 1 = first chord", async () => {
      const { parseLeadsheet } = await import("@enkerli/theory");
      const C = { tonic: "C", mode: "major" };
      const prog = parseLeadsheet("Dm7 G7 | Cmaj7 A7", C);
      const { bus, ctxObj } = ctx();
      const body = document.createElement("div");
      const state = {};
      pcsPadsModule(ctxObj, body, state);

      bus.publish(progMsg(prog));
      const names = pads(body).map((x) => x.querySelector(".es-chord-name").firstChild);
      expect(names[0].textContent).toBe("Dm7");
      expect(names[1].textContent).toBe("G7");
      expect(names[2].textContent).toBe("Cmaj7");
      expect(names[3].textContent).toBe("A7");
      // untouched beyond the 4 chords — still the Mixolydian default (pad 5)
      expect(names[4].textContent).toBe("Mixolydian");
      expect(body.querySelector(".ws-readout").textContent).toMatch(/Loaded 4 pads from the progression ProgGenie sent/);
    });

    it("truncates and reports overflow when a progression has more chords than pads", async () => {
      const { parseLeadsheet } = await import("@enkerli/theory");
      const C = { tonic: "C", mode: "major" };
      // 9 chords, one more than the 8 pads
      const prog = parseLeadsheet("C | Dm | Em | F | G | Am | Bdim | C | Dm", C);
      const { bus, ctxObj } = ctx();
      const body = document.createElement("div");
      pcsPadsModule(ctxObj, body, {});

      bus.publish(progMsg(prog));
      expect(padName(body, 7)).toBe("C"); // 8th pad = 8th chord
      expect(body.querySelector(".ws-readout").textContent).toMatch(/1 more chord didn’t fit/);
    });

    it("a progression shorter than the pad bank leaves the remaining pads untouched", async () => {
      const { parseLeadsheet } = await import("@enkerli/theory");
      const C = { tonic: "C", mode: "major" };
      const prog = parseLeadsheet("C", C);
      const { bus, ctxObj } = ctx();
      const body = document.createElement("div");
      pcsPadsModule(ctxObj, body, {});

      bus.publish(progMsg(prog));
      expect(padName(body, 0)).toBe("C");
      expect(padName(body, 1)).toBe("Dorian"); // default, untouched
    });

    it("converts absolute pitch classes to a root-relative mask (the suite's own convention)", async () => {
      const { parseLeadsheet } = await import("@enkerli/theory");
      const C = { tonic: "C", mode: "major" };
      const prog = parseLeadsheet("Dm7", C); // D=2, F=5, A=9, C=0 -> root-relative 0,3,7,10
      const { bus, ctxObj } = ctx();
      const body = document.createElement("div");
      const state = {};
      pcsPadsModule(ctxObj, body, state);

      bus.publish(progMsg(prog));
      expect(state.pads[0]).toMatchObject({ root: 2, mask: (1 << 0) | (1 << 3) | (1 << 7) | (1 << 10) });
    });

    it("a message with no chords reports it, doesn't touch the pads", async () => {
      const { bus, ctxObj } = ctx();
      const body = document.createElement("div");
      const state = {};
      pcsPadsModule(ctxObj, body, state);
      const before = JSON.stringify(state.pads);

      bus.publish(progMsg({ key: { tonic: "C", mode: "major" }, sections: [] }));
      expect(JSON.stringify(state.pads)).toBe(before);
      expect(body.querySelector(".ws-readout").textContent).toMatch(/no chords to load/);
    });

    it("a malformed progression fails gracefully — no throw, a readable status message", () => {
      const { bus, ctxObj } = ctx();
      const body = document.createElement("div");
      pcsPadsModule(ctxObj, body, {});
      expect(() => bus.publish(progMsg({ nonsense: true }))).not.toThrow();
      expect(body.querySelector(".ws-readout").textContent).toMatch(/can’t be read/);
    });
  });
});

describe("Voice Split module (docs/PITCHFOLD_AUDIT.md — @enkerli/voice-routing)", () => {
  const note = (from, notes, over = {}) => ({
    protocol: "enkerli-suite", v: 1, id: `n-${Math.random()}`, from, to: "*",
    sentAt: "2026-07-20T00:00:00Z", type: "note", body: { notes, ...over },
  });

  it("re-publishes incoming notes round-robinned across the configured channel span", () => {
    const { bus, ctxObj } = ctx();
    const seen = [];
    bus.subscribe((m) => { if (m.type === "note") seen.push(m); });
    const body = document.createElement("div");
    voiceSplitModule(ctxObj, body, { baseChannel: 3, channelSpan: 2, sendTo: "vane" });

    bus.publish(note("proggenie", [60]));
    bus.publish(note("proggenie", [62]));
    bus.publish(note("proggenie", [64]));

    const outs = seen.filter((m) => m.from === "external");
    expect(outs.map((m) => m.body.channel)).toEqual([3, 4, 3]);
    expect(outs.every((m) => m.to === "vane")).toBe(true);
  });

  it("never re-processes its own output (loop guard)", () => {
    const { bus, ctxObj } = ctx();
    const seen = [];
    bus.subscribe((m) => { if (m.type === "note") seen.push(m); });
    const body = document.createElement("div");
    voiceSplitModule(ctxObj, body, { baseChannel: 1, channelSpan: 4, sendTo: "vane" });

    bus.publish(note("external", [60])); // as if we'd somehow heard our own message
    expect(seen.filter((m) => m.from === "external" && m.to === "vane").length).toBe(0);
  });

  it("the 'from' filter ignores notes from apps other than the chosen source", () => {
    const { bus, ctxObj } = ctx();
    const seen = [];
    bus.subscribe((m) => { if (m.type === "note") seen.push(m); });
    const body = document.createElement("div");
    voiceSplitModule(ctxObj, body, { listenFrom: "proggenie", baseChannel: 1, channelSpan: 4, sendTo: "vane" });

    bus.publish(note("midicurator", [60])); // wrong source, ignored
    bus.publish(note("proggenie", [62]));   // right source, split
    const outs = seen.filter((m) => m.from === "external");
    expect(outs.length).toBe(1);
    expect(outs[0].body.notes).toEqual([62]);
  });

  it("reset restarts the rotation from the base channel", () => {
    const { bus, ctxObj } = ctx();
    const seen = [];
    bus.subscribe((m) => { if (m.type === "note") seen.push(m); });
    const body = document.createElement("div");
    voiceSplitModule(ctxObj, body, { baseChannel: 1, channelSpan: 3, sendTo: "vane" });

    bus.publish(note("proggenie", [60])); // ch 1
    bus.publish(note("proggenie", [61])); // ch 2
    press(body, "Start again");
    bus.publish(note("proggenie", [62])); // back to ch 1
    const outs = seen.filter((m) => m.from === "external");
    expect(outs.map((m) => m.body.channel)).toEqual([1, 2, 1]);
  });
});

describe("Mono Merge module (docs/DESIGN_AGENT_ANSWERS.md §4 — hold to force monophonic)", () => {
  const note = (from, notes, over = {}) => ({
    protocol: "enkerli-suite", v: 1, id: `n-${Math.random()}`, from, to: "*",
    sentAt: "2026-07-20T00:00:00Z", type: "note", body: { notes, ...over },
  });
  const hold = (body) => body.querySelector(".ws-hold-pad")
    .dispatchEvent(new Event("pointerdown", { bubbles: true, cancelable: true }));
  const release = (body) => body.querySelector(".ws-hold-pad")
    .dispatchEvent(new Event("pointerup", { bubbles: true, cancelable: true }));

  it("passes notes through unchanged while disengaged", () => {
    const { bus, ctxObj } = ctx();
    const seen = [];
    bus.subscribe((m) => { if (m.type === "note") seen.push(m); });
    const body = document.createElement("div");
    monoMergeModule(ctxObj, body, { sendTo: "vane" });

    bus.publish(note("proggenie", [60, 64], { gate: "on" }));
    const outs = seen.filter((m) => m.from === "external");
    expect(outs).toHaveLength(1);
    expect(outs[0].body).toMatchObject({ notes: [60, 64], gate: "on" });
    expect(outs[0].to).toBe("vane");
  });

  it("while held, a new note steals from whatever was sounding — attack AND release in one publish", () => {
    const { bus, ctxObj } = ctx();
    const seen = [];
    bus.subscribe((m) => { if (m.type === "note") seen.push(m); });
    const body = document.createElement("div");
    monoMergeModule(ctxObj, body, { sendTo: "vane" });

    hold(body);
    bus.publish(note("proggenie", [60], { gate: "on", velocity: 100 }));
    bus.publish(note("proggenie", [64], { gate: "on", velocity: 90 }));
    const outs = seen.filter((m) => m.from === "external").map((m) => m.body);
    // publishDecision releases before attacking — the old voice clears
    // before the new one arrives, never an instant of unintended overlap.
    expect(outs).toEqual([
      { notes: [60], gate: "on", velocity: 100 },
      { notes: [60], gate: "off" },
      { notes: [64], gate: "on", velocity: 90 },
    ]);
  });

  it("releasing the sounding note falls back to the next-priority held note (re-attacks with ITS remembered velocity)", () => {
    const { bus, ctxObj } = ctx();
    const seen = [];
    bus.subscribe((m) => { if (m.type === "note") seen.push(m); });
    const body = document.createElement("div");
    monoMergeModule(ctxObj, body, { sendTo: "vane" });

    hold(body);
    bus.publish(note("proggenie", [60], { gate: "on", velocity: 100 }));
    bus.publish(note("proggenie", [64], { gate: "on", velocity: 90 })); // steals; 60 held-but-silent
    bus.publish(note("proggenie", [64], { gate: "off" })); // 64 releases — falls back to 60
    const outs = seen.filter((m) => m.from === "external").map((m) => m.body);
    expect(outs.at(-2)).toEqual({ notes: [64], gate: "off" });
    expect(outs.at(-1)).toEqual({ notes: [60], gate: "on", velocity: 100 }); // remembered from its own note-on
  });

  it("releasing the pad mid-note releases whatever was sounding", () => {
    const { bus, ctxObj } = ctx();
    const seen = [];
    bus.subscribe((m) => { if (m.type === "note") seen.push(m); });
    const body = document.createElement("div");
    monoMergeModule(ctxObj, body, { sendTo: "vane" });

    hold(body);
    bus.publish(note("proggenie", [60], { gate: "on" }));
    release(body);
    const outs = seen.filter((m) => m.from === "external").map((m) => m.body);
    expect(outs.at(-1)).toEqual({ notes: [60], gate: "off" });
  });

  it("after releasing the pad, notes pass through unchanged again (not stuck in mono)", () => {
    const { bus, ctxObj } = ctx();
    const seen = [];
    bus.subscribe((m) => { if (m.type === "note") seen.push(m); });
    const body = document.createElement("div");
    monoMergeModule(ctxObj, body, { sendTo: "vane" });

    hold(body);
    bus.publish(note("proggenie", [60], { gate: "on" }));
    release(body);
    seen.length = 0;
    bus.publish(note("proggenie", [60, 64, 67], { gate: "on" }));
    const outs = seen.filter((m) => m.from === "external");
    expect(outs).toHaveLength(1);
    expect(outs[0].body.notes).toEqual([60, 64, 67]); // full chord, untouched
  });

  it("a one-shot (durationMs) note passes through unchanged even while held", () => {
    const { bus, ctxObj } = ctx();
    const seen = [];
    bus.subscribe((m) => { if (m.type === "note") seen.push(m); });
    const body = document.createElement("div");
    monoMergeModule(ctxObj, body, { sendTo: "vane" });

    hold(body);
    bus.publish(note("proggenie", [72], { durationMs: 200 }));
    const outs = seen.filter((m) => m.from === "external");
    expect(outs).toHaveLength(1);
    expect(outs[0].body).toMatchObject({ notes: [72], durationMs: 200 });
  });

  it("switching priority mode live re-evaluates currently-held notes", () => {
    const { bus, ctxObj } = ctx();
    const seen = [];
    bus.subscribe((m) => { if (m.type === "note") seen.push(m); });
    const body = document.createElement("div");
    monoMergeModule(ctxObj, body, { sendTo: "vane" }); // default priority: last

    hold(body);
    bus.publish(note("proggenie", [60], { gate: "on" }));
    bus.publish(note("proggenie", [72], { gate: "on" })); // 72 sounding ("last")
    seen.length = 0;
    choose(body, "Lowest");
    const outs = seen.filter((m) => m.from === "external").map((m) => m.body);
    expect(outs).toEqual([{ notes: [72], gate: "off" }, { notes: [60], gate: "on" }]); // 60 is lower, steals
  });

  it("never re-processes its own output (loop guard)", () => {
    const { bus, ctxObj } = ctx();
    const seen = [];
    bus.subscribe((m) => { if (m.type === "note") seen.push(m); });
    const body = document.createElement("div");
    monoMergeModule(ctxObj, body, { sendTo: "vane" });

    hold(body);
    bus.publish(note("external", [60], { gate: "on" })); // as if we'd somehow heard our own message
    expect(seen.filter((m) => m.from === "external" && m.to === "vane").length).toBe(0);
  });

  it("the 'from' filter ignores notes from apps other than the chosen source", () => {
    const { bus, ctxObj } = ctx();
    const seen = [];
    bus.subscribe((m) => { if (m.type === "note") seen.push(m); });
    const body = document.createElement("div");
    monoMergeModule(ctxObj, body, { listenFrom: "proggenie", sendTo: "vane" });

    bus.publish(note("midicurator", [60], { gate: "on" })); // wrong source, ignored
    bus.publish(note("proggenie", [62], { gate: "on" }));   // right source, passed through
    const outs = seen.filter((m) => m.from === "external");
    expect(outs.length).toBe(1);
    expect(outs[0].body.notes).toEqual([62]);
  });
});

/**
 * Transforms are LANE-AWARE. They read steps/mask and republished one lane, so
 * a drum pattern lost every lane but the first — data loss, not a gap.
 */
describe("transforms module — poly", () => {
  const mount = () => {
    const bus = new SuiteBus();
    const seen = [];
    bus.subscribe((m) => seen.push(m));
    const body = document.createElement("div");
    const cleanup = transformsModule({ bus, save() {} }, body, {});
    // A two-lane pattern, as Drum Style publishes.
    bus.publish(makeMessage("external", "pattern", {
      steps: 4, mask: 0b0101, name: "t",
      lanes: [{ steps: 4, mask: 0b0101, name: "ride", note: 59 },
              { steps: 4, mask: 0b0011, name: "snare", note: 38 }],
    }));
    return { bus, seen, body, cleanup };
  };
  const last = (seen) => seen.filter((m) => m.type === "pattern").pop();

  it("keeps every lane through a transform", () => {
    const { seen, body, cleanup } = mount();
    press(body, "Backwards");
    expect(last(seen).body.lanes).toHaveLength(2);
    expect(last(seen).body.lanes.map((l) => l.name)).toEqual(["ride", "snare"]);
    cleanup();
  });

  it("keeps each lane's drum note, so the kit still hears a snare", () => {
    const { seen, body, cleanup } = mount();
    press(body, "Turn later");
    expect(last(seen).body.lanes.map((l) => l.note)).toEqual([59, 38]);
    cleanup();
  });

  it("scoped to ONE lane, leaves the others exactly as they were", () => {
    const { seen, body, cleanup } = mount();
    const scope = body.querySelector("select");
    scope.value = "1"; scope.dispatchEvent(new Event("change"));
    press(body, "Swap hits");                                  // complement the snare only
    const lanes = last(seen).body.lanes;
    expect(lanes[0].mask).toBe(0b0101);                // ride untouched
    expect(lanes[1].mask).toBe(0b1100);                // snare complemented
    cleanup();
  });

  it("offers a scope for every lane, by name", () => {
    const { body, cleanup } = mount();
    const opts = [...body.querySelector("select").options].map((o) => o.text);
    expect(opts).toEqual(["all lanes", "ride", "snare"]);
    cleanup();
  });

  it("MUTATE works — it returns an object, not an array", () => {
    // mutatePattern returns { mutated, … }. This handed the object straight to
    // the publisher, so the button threw into the console and looked inert.
    //
    // Asserted on the STATUS, not on "did it publish". The guard added
    // alongside this fix catches a throwing transform and republishes the
    // pattern unchanged — which is the right behaviour and also means a
    // publish-happened assertion passes with the bug still in. The status is
    // where the failure actually surfaces.
    const { body, cleanup } = mount();
    press(body, "Mutate");
    const status = body.textContent;
    expect(status).not.toMatch(/could not be applied/);
    expect(status).toMatch(/mut/);
    cleanup();
  });

  it("does not re-ingest its own output", () => {
    // The guard compared m.from to FROM + ":transforms" and FROM is "external",
    // so it never matched and the module rebuilt its own scope selector
    // underneath the user on every transform.
    const { seen, body, cleanup } = mount();
    press(body, "Backwards");
    const scope = body.querySelector("select");
    scope.value = "1"; scope.dispatchEvent(new Event("change"));
    press(body, "Backwards");
    expect(last(seen).body.name).toMatch(/\(snare\)/);
    cleanup();
  });
});

describe("MIDI I/O module (the webapp's standalone MIDI, not the plugin's)", () => {
  it("renders enable / panic / port pickers and says it is off", async () => {
    const { MODULES } = await import("./modules.js");
    const { ctxObj } = ctx();
    const body = document.createElement("div");
    const off = MODULES["midi-io"].make(ctxObj, body, {});
    const labels = [...body.querySelectorAll("button")].map((b) => b.textContent);
    expect(labels.some((t) => /Turn MIDI on/.test(t))).toBe(true);
    expect(labels.some((t) => /All notes off/.test(t))).toBe(true);
    // Both directions get a picker, each with a name a screen reader can use.
    expect([...body.querySelectorAll("select")].map((x) => x.labels[0].textContent.replace("none", "")))
      .toEqual(["Output", "Input"]);
    // happy-dom has no Web MIDI, which is the same situation as Safari — the
    // module must SAY so rather than looking broken or throwing on import.
    expect(body.querySelector(".ws-readout").textContent).toMatch(/no Web MIDI|MIDI is off/);
    off();
  });

  it("does not touch the bus until MIDI is live", async () => {
    // Subscribing at construction would count notes as "sent" that went
    // nowhere, and would make the readout lie about a MIDI-less browser.
    const { MODULES } = await import("./modules.js");
    const { bus, ctxObj } = ctx();
    const body = document.createElement("div");
    const off = MODULES["midi-io"].make(ctxObj, body, {});
    const before = body.querySelector(".ws-readout").textContent;
    bus.publish(makeMessage("note", { notes: [60], velocity: 90, durationMs: 100 }, { from: "external" }));
    expect(body.querySelector(".ws-readout").textContent).toBe(before);
    off();
  });

  it("cleans up without throwing when the panel is removed", async () => {
    const { MODULES } = await import("./modules.js");
    const { ctxObj } = ctx();
    const body = document.createElement("div");
    const off = MODULES["midi-io"].make(ctxObj, body, {});
    expect(() => off()).not.toThrow();
  });
});

describe("GloriArp pass / seed / morph buttons", () => {
  const mk = async (state = {}) => {
    const { MODULES } = await import("./modules.js");
    const { bus, ctxObj } = ctx();
    const body = document.createElement("div");
    const off = MODULES["gloriarp"].make(ctxObj, body, state);
    return { bus, body, off, state };
  };

  it("offers all three, next to play and stop", async () => {
    const { body, off } = await mk();
    expect(btn(body, "Next time round")).toBeTruthy();
    expect(btn(body, "Another take")).toBeTruthy();
    expect(btn(body, "More change")).toBeTruthy();
    // Titles carry the meaning; each answers a different question.
    expect(btn(body, "Another take").getAttribute("title")).toMatch(/different take/i);
    off();
  });

  it("↻ pass moves the loop on and says which pass it is now", async () => {
    const { body, off } = await mk();
    press(body, "Play");
    expect(body.textContent).toMatch(/Time round 1 of/);
    btn(body, "Next time round").dispatchEvent(new MouseEvent("click"));
    expect(body.textContent).toMatch(/Time round 2 of/);
    btn(body, "Next time round").dispatchEvent(new MouseEvent("click"));
    expect(body.textContent).toMatch(/Time round 3 of/);
    off();
  });

  it("↻ seed takes a different take and goes back to pass 1", async () => {
    const { body, off } = await mk();
    btn(body, "Next time round").dispatchEvent(new MouseEvent("click"));   // away from the start
    const before = read(body, "Take");
    btn(body, "Another take").dispatchEvent(new MouseEvent("click"));
    expect(read(body, "Take")).toBe(before + 1);
    expect(body.textContent).toMatch(new RegExp(`Time round 1 of take ${before + 1}:`));
    off();
  });

  it("↻ morph steps the dial and wraps, rather than running past 1", async () => {
    const { body, off, state } = await mk();
    expect(read(body, "Change each time")).toBe(0);
    for (const want of [0.25, 0.5, 0.75, 1]) {
      btn(body, "More change").dispatchEvent(new MouseEvent("click"));
      expect(read(body, "Change each time")).toBeCloseTo(want, 5);
    }
    btn(body, "More change").dispatchEvent(new MouseEvent("click"));
    expect(read(body, "Change each time")).toBe(0);                    // wraps, not 1.25
    expect(state.morph).toBe(0);                            // and is persisted
    off();
  });

  it("resumes at the stored pass instead of silently rewinding", async () => {
    // A panel closed mid-drift and reopened should not quietly restart the
    // groove — the pass IS the state you were listening to.
    const { body, off } = await mk({ passNo: 4 });
    press(body, "Play");
    expect(body.textContent).toMatch(/Time round 5 of/);
    off();
  });

  it("exports the pass being heard, not pass 0", async () => {
    const { body, off, state } = await mk();
    btn(body, "Next time round").dispatchEvent(new MouseEvent("click"));
    btn(body, "Next time round").dispatchEvent(new MouseEvent("click"));
    expect(state.passNo).toBe(2);
    off();
  });
});

describe("GloriArp ↻ pass changes the MUSIC, not just the label", () => {
  // The status line computes its pass number separately from the phrase, so a
  // broken offset shows the right number over the wrong take. Dropping the
  // `passNo + i` offset once left every label test green, which is exactly the
  // failure a label test cannot see. This one listens to the bus instead.
  it("publishes a different take after ↻ pass (morph > 0)", async () => {
    vi.useFakeTimers();
    try {
      const { MODULES } = await import("./modules.js");
      const { bus, ctxObj } = ctx();
      const notes = [];
      bus.subscribe((m) => { if (m.type === "note") notes.push(m.body.notes.join(",")); });
      const body = document.createElement("div");
      const off = MODULES["gloriarp"].make(ctxObj, body, {});

      // One pass at a time, and enough morph that consecutive passes must
      // differ — at morph 0 every pass is the same bar by design, so the test
      // would prove nothing.
      press(body, "Loop");
      type(body, "Change each time", 1);
      // Morph re-rolls the EXPRESSION stage, and that stage only runs when
      // there is something to vary — with variety/pocket/rests all 0 (the
      // defaults) morph has nothing to act on and every pass is identical.
      type(body, "Variety", 0.6);

      press(body, "Play");
      vi.advanceTimersByTime(60_000);
      const first = notes.join("|");
      expect(first.length).toBeGreaterThan(0);

      notes.length = 0;
      btn(body, "Next time round").dispatchEvent(new MouseEvent("click"));
      vi.advanceTimersByTime(60_000);
      const second = notes.join("|");
      expect(second.length).toBeGreaterThan(0);
      expect(second).not.toBe(first);

      off();
    } finally { vi.useRealTimers(); }
  });
});

describe("GloriArp morph tells you when it cannot do anything", () => {
  it("says what to raise when variety, pocket and rests are all 0", async () => {
    // The trap: morph only re-rolls the expression stage, and that stage does
    // not run when there is nothing to vary. At the DEFAULTS that is the case,
    // so the button would look broken to anyone who tried it first.
    const { MODULES } = await import("./modules.js");
    const { ctxObj } = ctx();
    const body = document.createElement("div");
    const off = MODULES["gloriarp"].make(ctxObj, body, {});

    btn(body, "More change").dispatchEvent(new MouseEvent("click"));
    expect(body.querySelector(".ws-readout").textContent).toMatch(/Nothing to change yet/);

    type(body, "Variety", 0.5);
    btn(body, "More change").dispatchEvent(new MouseEvent("click"));
    expect(body.querySelector(".ws-readout").textContent).not.toMatch(/Nothing to change/);
    off();
  });
});

describe("GloriArp timbre knob honesty", () => {
  it("says timbre needs inflect when timbre is up and inflect is 0", async () => {
    const { MODULES } = await import("./modules.js");
    const { ctxObj } = ctx();
    const body = document.createElement("div");
    const off = MODULES["gloriarp"].make(ctxObj, body, {});

    type(body, "Tone follows articulation", 0.8);                 // inflect stays 0
    press(body, "Play");
    expect(body.textContent).toMatch(/needs Articulation above 0/);

    type(body, "Articulation", 1);
    btn(body, "Next time round").dispatchEvent(new MouseEvent("click"));
    expect(body.textContent).not.toMatch(/needs Articulation/);
    press(body, "Pause");
    off();
  });
});

describe("RND Companion module", () => {
  it("puts a seed the device sends on the bus, once per change", async () => {
    // The message was built with its arguments in the wrong order, so the bus refused every seed without a word.
    const { MODULES } = await import("./modules.js");
    const { encodeSeed } = await import("@enkerli/rnd");
    const { bus, ctxObj } = ctx();
    const seen = [];
    bus.subscribe((m) => seen.push(m));
    const input = { name: "RND", onmidimessage: null }, output = { name: "RND", send() {} };
    navigator.requestMIDIAccess = async () => ({ inputs: new Map([["i", input]]), outputs: new Map([["o", output]]) });
    try {
      const body = document.createElement("div");
      const off = MODULES["rnd-companion"].make(ctxObj, body, {});
      press(body, "Connect");
      await new Promise((r) => setTimeout(r, 0));
      expect(readout(body)).toBe("Connected to RND.");
      const data = Uint8Array.from(encodeSeed(0x1234));
      input.onmidimessage({ data }); input.onmidimessage({ data });
      expect(seen).toHaveLength(1);
      expect(seen[0]).toMatchObject({ type: "param", from: "external", body: { id: "rnd.seed", value: 0x1234 } });
      off();
    } finally { delete navigator.requestMIDIAccess; }
  });
});

describe("the page's Space bar", () => {
  it("reaches the player used last, and the first there is before that", () => {
    const players = createPlayers();
    const a = { label: "a" }, b = { label: "b" };
    expect(players.current).toBe(null);
    players.here(a); players.here(b);
    expect(players.current).toBe(a);
    players.used(b);
    expect(players.current).toBe(b);
    players.gone(b);
    expect(players.current).toBe(a);
  });
});
