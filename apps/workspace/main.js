/**
 * Suite Workspace — the single-page, movable-module projection of the control
 * & interop plane (docs/MASTER_PLAN.md §1.2 B2). Modules stand on a bench, in
 * an order you choose, and talk over a shared SuiteBus. It is deliberately a
 * *thin adapter*: the control surface is generated from tool manifests, the
 * pattern module is @enkerli/upi, the messages are @enkerli/protocol — the
 * workspace just hosts them on a bus. This file is the page (the suite's frame,
 * the bench, what is remembered); the modules live in modules.js, and the
 * controls they are built from in parts.js.
 */
import { SuiteBus } from "./bus.js";
import { MODULES } from "./modules.js";
import { button, createPlayers, el } from "./parts.js";
import { juceAvailable, juceEmit, juceOn, sendNoteOut, sendState } from "./juce-bridge.js";
import { initTheme } from "@enkerli/ui/theme";
import { mountPluginFrame } from "@enkerli/ui/plugin-frame";
import { bindPlayKey } from "@enkerli/ui/transport";
import { toast } from "@enkerli/ui/toast";
import fontsCss from "@enkerli/ui/fonts.css";
import tokensCss from "@enkerli/ui/tokens.css";
import componentsCss from "@enkerli/ui/components.css";
import workspaceCss from "./workspace.css";

// Shared frame: the ONE theme mechanism (`enkerli.theme` + [data-theme])
// stamps before first paint; Display and play, in the frame, carries the choice.
initTheme();

const STORE_KEY = "enkerli.workspace.v1";

function injectStyles() {
  const s = document.createElement("style");
  s.textContent = [fontsCss, tokensCss, componentsCss, workspaceCss].join("\n");
  document.head.append(s);
}

function main() {
  injectStyles();
  const bus = new SuiteBus({ channelName: "enkerli-workspace" }); // cross-tab too

  // ── Plugin mode (docs/WORKSPACE_PLUGIN.md): the bus's edges swap ──────────
  // Browser: notes reach the Vane TAB over BroadcastChannel. Plugin: every
  // bus `note` ALSO exits as real MIDI through the host — the GloriArp
  // module needs zero changes to drive any synth on the next track.
  if (juceAvailable()) {
    bus.subscribe((msg) => { if (msg.type === "note" && msg.body) sendNoteOut(msg.body); });
    // Host MIDI in → a page event the bindings module feeds to its engine
    // (@enkerli/control already speaks midi-cc/midi-note — the workspace
    // just never had a MIDI source until the plugin supplied one).
    juceOn("midiIn", (e) => {
      try { window.dispatchEvent(new CustomEvent("enkerli-midi", { detail: e })); } catch { /* page teardown */ }
    });
  }
  const frame = mountPluginFrame({ app: "workspace", idle: "Type a rhythm in Pattern and press Send, turn Sound on in Vane Synth, then press Play." });
  const bench = el("div", { class: "ws-bench" });
  const store = loadStore();
  let seq = store.seq ?? 0;

  // The bench is a grid, so nothing overlaps: modules are an ORDERED list, each
  // with a size. The order on screen is the order in the page, with no
  // back-filling of gaps, so Tab and a screen reader meet them as they are seen.
  const order = []; // ids, in that order
  const live = new Map(); // id → { def, cleanup, panel }
  const players = createPlayers();
  const say = (words) => frame.say(words);
  const undo = (words, undo) => toast(words, { undo });
  const ctx = { bus, save, say, undo, players };
  const SIZES = [["s", "Small"], ["w", "Wide"], ["t", "Tall"], ["l", "Large"]];
  const isSize = (v) => SIZES.some(([s]) => s === v);

  /** Space plays and pauses the player used last, or the first on the bench; with Shift, from its start. */
  bindPlayKey(() => { const p = players.current; if (!p) { say("Add a Pattern Player, a Recorder or GloriArp to play."); return; } p.toggle(); say(`${p.label}: ${p.playing ? "playing" : "paused"}.`); },
    { onRestart: () => players.current?.restart() });

  function save() {
    const state = { seq, modules: order.map((id) => live.get(id)?.def).filter(Boolean) };
    persist(state);
    // Plugin: mirror into the DAW session too (getStateInformation stores it),
    // so a saved project reopens with this exact layout on any machine.
    if (juceAvailable()) { try { sendState(JSON.stringify(state)); } catch { /* bridge gone */ } }
  }

  const about = () => frame.setCurrent({ label: "Your bench", detail: `${order.length} module${order.length === 1 ? "" : "s"}` });
  function applySize(panel, size) { panel.dataset.size = size; }
  function reflow() {
    for (const id of order) { const v = live.get(id); if (v) bench.append(v.panel); }
  }
  function move(id, delta, pressed) {
    const i = order.indexOf(id);
    const j = i + delta;
    if (i < 0) return;
    if (j < 0 || j >= order.length) { say(delta < 0 ? "Already first." : "Already last."); return; }
    [order[i], order[j]] = [order[j], order[i]];
    reflow(); save();
    pressed.focus(); // moving the panel in the page takes the focus away
    say(`${MODULES[live.get(id).def.type].title} is now number ${j + 1} of ${order.length}.`);
  }

  function addModule(type, def = {}, at = order.length) {
    const meta = MODULES[type];
    if (!meta) return null;
    const id = def.id ?? `m${++seq}`;
    const d = { ...def, id, type, span: isSize(def.span) ? def.span : "s" };
    const body = el("div", { class: "ws-body" });
    const size = el("select", { class: "es-control ws-size", "aria-label": `Size of ${meta.title}`,
      onchange: () => { d.span = size.value; applySize(panel, d.span); save(); } },
      ...SIZES.map(([v, words]) => el("option", { value: v, text: words })));
    size.value = d.span;
    const step = (glyph, words, delta) => {
      const b = button(glyph, () => move(id, delta, b), { kind: "es-quiet es-small ws-icon", label: `Move ${meta.title} ${words}`, title: `Move ${words}` });
      return b;
    };
    // An h2 each, so that a screen reader can go from module to module by heading (a11y pass 2026-08-02).
    const panel = el("section", { class: "es-card ws-module", "aria-label": meta.title, tabindex: "-1" },
      el("header", {},
        el("h2", { text: meta.title }),
        el("div", { class: "ws-tools" }, step("←", "earlier", -1), step("→", "later", +1), size,
          button("×", () => removeModule(id), { kind: "es-quiet es-small ws-icon", label: `Remove ${meta.title}`, title: "Remove" }))),
      body);
    applySize(panel, d.span);
    order.splice(at, 0, id);
    live.set(id, { def: d, cleanup: null, panel });
    if (at === order.length - 1) bench.append(panel); else reflow();
    live.get(id).cleanup = meta.make(ctx, body, d);
    save(); about();
    return panel;
  }
  function removeModule(id) {
    const v = live.get(id);
    if (!v) return;
    if (typeof v.cleanup === "function") v.cleanup();
    const i = order.indexOf(id), title = MODULES[v.def.type].title;
    const next = v.panel.nextElementSibling ?? v.panel.previousElementSibling;
    v.panel.remove();
    live.delete(id);
    order.splice(i, 1);
    save(); about();
    (next ?? adder).focus();
    undo(`${title} removed.`, () => { addModule(v.def.type, v.def, Math.min(i, order.length)); goTo(live.get(id).panel); });
  }
  const goTo = (panel) => { panel?.scrollIntoView({ block: "nearest" }); panel?.focus({ preventScroll: true }); };

  const adder = el("select", { class: "es-control", onchange: () => {
    const type = adder.value;
    adder.value = "";
    if (!type) return;
    goTo(addModule(type));
    say(`${MODULES[type].title} added at the end.`);
  } },
    el("option", { value: "", text: "choose one" }),
    ...Object.entries(MODULES).map(([k, v]) => el("option", { value: k, text: v.title })));

  function clearBench() {
    const before = order.map((id) => live.get(id).def);
    for (const v of live.values()) { if (typeof v.cleanup === "function") v.cleanup(); v.panel.remove(); }
    live.clear(); order.length = 0;
    defaultBench();
    undo("The bench is back to the first six modules.", () => {
      for (const v of live.values()) { if (typeof v.cleanup === "function") v.cleanup(); v.panel.remove(); }
      live.clear(); order.length = 0;
      lay(before);
    });
  }

  // The Library button of the frame goes to the module that keeps things here, and puts one on the bench if there is none.
  frame.cluster?.update({ library: { onToggle: () => {
    const id = order.find((x) => live.get(x).def.type === "library");
    if (id) { goTo(live.get(id).panel); return; }
    goTo(addModule("library")); say("Library added at the end.");
  } } });

  // The host's transport (plugin only), from the C++ side.
  if (juceAvailable()) juceOn("transport", (t) => {
    if (t) frame.setStatus({ clock: `Host, ${Math.round(t.bpm || 0)} BPM, ${t.playing ? "running" : "stopped"}` });
  });

  frame.body.append(
    el("div", { class: "es-row ws-top" },
      el("label", { class: "es-field" }, el("span", { text: "Add a module" }), adder),
      button("Start over", clearBench, { kind: "es-quiet", title: "The six modules a new bench has" }),
      el("p", { class: "es-note", text: "Every module hears the others." })),
    bench);
  about();

  // Pattern sends what it holds as soon as it is on the bench. While a whole
  // bench is being laid out, that waits until every module is there to hear it:
  // a player further along used to say it was waiting for a pattern.
  let waiting = null;
  ctx.whenLaid = (fn) => { if (waiting) waiting.push(fn); else fn(); };
  function lay(defs) {
    waiting = [];
    for (const d of defs) addModule(d.type, d);
    const then = waiting; waiting = null;
    for (const fn of then) fn();
  }

  function boot(fromStore) {
    if (fromStore.modules && fromStore.modules.length) {
      seq = fromStore.seq ?? seq;
      // Layouts saved before the bento grid carried x/y — order stood in
      // reading order (top-left first), so sort once and drop the coords.
      const defs = [...fromStore.modules];
      if (defs.some((d) => d.x !== undefined || d.y !== undefined))
        defs.sort((a, b) => (a.y ?? 0) - (b.y ?? 0) || (a.x ?? 0) - (b.x ?? 0));
      lay(defs);
    }
    else defaultBench();
  }

  // A default layout that MAKES SOUND. Until 2026-08-02 this opened with
  // Control Surface, Pattern, Bindings and Monitor — no synth and no player, so
  // typing a UPI pattern published a `pattern` message that nothing turned into
  // notes and nothing sounded. The workbench looked mute, and the only way to
  // hear anything was a second Vane tab.
  //
  // Pattern → Player → Vane Synth is the whole chain, so it comes first. (The
  // synth still needs its Sound switch: starting audio without a gesture is not
  // ours to do.)
  function defaultBench() {
    lay([{ type: "pattern" }, { type: "player" }, { type: "vane-synth" }, { type: "control-surface", app: "vane" }, { type: "bindings" }, { type: "monitor" }]);
  }

  if (juceAvailable()) {
    // The DAW session's saved layout wins over the container's localStorage;
    // wait briefly for it after the uiReady handshake, then fall back — a
    // fresh session (no state yet) must never hang the page.
    let booted = false;
    const bootOnce = (fromStore) => { if (!booted) { booted = true; boot(fromStore); } };
    juceOn("state", (s) => {
      try {
        const parsed = typeof s?.json === "string" ? JSON.parse(s.json) : s;
        if (parsed && parsed.modules) { bootOnce(parsed); return; }
      } catch { /* malformed session state — fall through to local */ }
      bootOnce(store);
    });
    setTimeout(() => bootOnce(store), 400);
    juceEmit("uiReady", {});
  } else {
    boot(store);
  }
}

function loadStore() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch { return {}; }
}
function persist(state) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* private mode */ }
}

if (typeof document !== "undefined") main();
