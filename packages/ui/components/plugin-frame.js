// SPDX-License-Identifier: CC0-1.0
/**
 * The plugin frame: one rack every suite piece sits in, on the site, in a plugin and in a standalone app.
 * The model behind it is docs/UX_MODEL.md; this file is its shared chrome.
 *
 *   ┌ head ───────────────────────────────────────────────────────────────────────────┐
 *   │ [icon] Name            the current thing ●        [page's slot]  Continue with…  [Display and play · MIDI · Library] │
 *   │        Kind · Play|Study                                                         │
 *   ├ status row: Input · …   Output · …   Clock · …   (only what this piece can observe)
 *   ├ body: the page's own content (the first sound within the first screen, then tabs)
 *   └ foot (sticky): one live message that names the thing and where it went, with its next actions
 *
 * Framework-free and self-contained: its styles and the icon come from frame-assets.js (made by
 * tools/make-frame-assets.mjs), so the one-file plugin WebUIs and the site bundles need nothing beside the page.
 *
 *   import { mountPluginFrame } from "../../packages/ui/components/plugin-frame.js";
 *   const frame = mountPluginFrame({ app: "trace" });
 *   frame.setCurrent({ label: "Sax test line", detail: "4.3 s", changed: false });
 *   frame.setStatus({ input: "Audio file", output: "This browser", clock: "Own" });
 *   frame.setLevel({ peak: -12.5, rms: -20 });   // an input meter beside Input (dBFS), null to hide it
 *   frame.confirm("Saved Trace sax.mid · MPE MIDI with bends", [{ label: "Open in Menagerie", run }]);
 */
import { COMPONENTS_CSS, ICONS } from "./frame-assets.js";
import { createGlobalCluster } from "./global-cluster.js";
import { initTheme } from "../theme.js";
import { inShell } from "../handoff.js";

/** Each piece's name, kind and side of the suite (docs/UX_MODEL.md, "Two sides"). */
export const FRAME_PIECES = Object.freeze({
  menagerie: { name: "Menagerie", kind: "Synthesizer", side: "play", icon: "menagerie" },
  trace: { name: "Trace", kind: "Pitch tracker", side: "study", icon: "trace" },
  fieldwork: { name: "Fieldwork", kind: "Sound studies", side: "study", icon: "fieldwork" },
  practice: { name: "Practice", kind: "Practice partner", side: "study", icon: "practice" },
  lab: { name: "Lab", kind: "Sound maker", side: "study", icon: "lab" },
  swoop: { name: "Swoop", kind: "Ribbon instrument", side: "play", icon: "swoop" },
  vane: { name: "Vane", kind: "Wind synthesizer", side: "play", icon: "vane" },
  drawnqurve: { name: "DrawnQurve", kind: "Drawn curves", side: "play", icon: "drawnqurve" },
  pitchfold: { name: "PitchFold", kind: "Pitch folder", side: "play", icon: "pitchfold" },
  twirl: { name: "Twirl", kind: "Gesture instrument", side: "play", icon: "twirl" },
  takeplayer: { name: "Take Player", kind: "Takes", side: "play", icon: "takeplayer" },
  flue: { name: "Flue", kind: "Breath controller", side: "play", icon: "flue" },
  midicurator: { name: "MIDIcurator", kind: "Clip library", side: "study", icon: "midicurator" },
  consort: { name: "Consort", kind: "Arranger", side: "play", icon: "consort" },
  gloriarp: { name: "GloriArp", kind: "Accompanist", side: "play", icon: "gloriarp" },
  proggenie: { name: "ProgGenie", kind: "Chord progressions", side: "play", icon: "proggenie" },
  "exquisite-fingerings": { name: "Exquisite Fingerings", kind: "Fingerings on the pads", side: "study", icon: "exquisite-fingerings" },
  serpe: { name: "Serpe", kind: "Rhythm patterns", side: "play", icon: "mtilt" },
  workspace: { name: "Workspace", kind: "The suite on one bench", side: "play", icon: "workspace" },
  "chord-dictionary": { name: "Chord Dictionary", kind: "Chords and scales", side: "study", icon: "chord-dictionary" },
  pickpcs: { name: "PickPCS", kind: "Pitch class sets", side: "study", icon: "pickpcs" },
  "rnd-companion": { name: "R&D Companion", kind: "Seeds for the RND", side: "play", icon: "mtilt" },
  "first-sounds": { name: "First sounds", kind: "A first lesson", side: "study", icon: "mtilt" },
  "write-a-role": { name: "Write a role", kind: "A lesson with Consort", side: "study", icon: "consort" },
});

const SIDE_WORD = { play: "Play", study: "Study" };

const FRAME_CSS = `
body:has(> .mtf) { margin: 0; } /* the frame reaches the window's edges, with no browser margin around it */
.mtf { --mtf-accent: var(--es-accent); min-height: 100vh; display: flex; flex-direction: column; background: var(--es-bg); color: var(--es-fg);
  font-family: var(--es-font-sans, system-ui, sans-serif); }
.mtf[data-app="trace"] { --es-accent: #7d5c0f; --es-accent-fg: #fff; }
.mtf[data-app="fieldwork"] { --es-accent: #1d6a4d; --es-accent-fg: #fff; }
.mtf[data-app="practice"] { --es-accent: #6a3f8e; --es-accent-fg: #fff; }
.mtf[data-app="menagerie"] { --es-accent: #5a3cc4; --es-accent-fg: #fff; }
.mtf[data-app="lab"] { --es-accent: #9a5413; --es-accent-fg: #fff; }
.mtf[data-app="swoop"] { --es-accent: #a8432e; --es-accent-fg: #fff; }
:root[data-theme="dark"] .mtf[data-app="trace"] { --es-accent: #dcb551; --es-accent-fg: #14130f; }
:root[data-theme="dark"] .mtf[data-app="fieldwork"] { --es-accent: #6fcf9f; --es-accent-fg: #14130f; }
:root[data-theme="dark"] .mtf[data-app="practice"] { --es-accent: #c8a2e8; --es-accent-fg: #14130f; }
:root[data-theme="dark"] .mtf[data-app="menagerie"] { --es-accent: #aa9bff; --es-accent-fg: #14130f; }
:root[data-theme="dark"] .mtf[data-app="lab"] { --es-accent: #f0b46a; --es-accent-fg: #14130f; }
:root[data-theme="dark"] .mtf[data-app="swoop"] { --es-accent: #ffb39a; --es-accent-fg: #14130f; }
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) .mtf[data-app="trace"] { --es-accent: #dcb551; --es-accent-fg: #14130f; }
  :root:not([data-theme="light"]) .mtf[data-app="fieldwork"] { --es-accent: #6fcf9f; --es-accent-fg: #14130f; }
  :root:not([data-theme="light"]) .mtf[data-app="practice"] { --es-accent: #c8a2e8; --es-accent-fg: #14130f; }
  :root:not([data-theme="light"]) .mtf[data-app="menagerie"] { --es-accent: #aa9bff; --es-accent-fg: #14130f; }
  :root:not([data-theme="light"]) .mtf[data-app="lab"] { --es-accent: #f0b46a; --es-accent-fg: #14130f; }
  :root:not([data-theme="light"]) .mtf[data-app="swoop"] { --es-accent: #ffb39a; --es-accent-fg: #14130f; }
}
.mtf-head { position: sticky; top: 0; z-index: 20; border-bottom: 1px solid var(--es-border); box-shadow: inset 0 3px 0 var(--es-accent); }
.mtf-icon { width: 32px; height: 32px; flex: none; display: block; }
.mtf-icon svg { width: 100%; height: 100%; display: block; }
.mtf-head .brand .nm { font-size: 1.15rem; font-weight: 700; }
.mtf-current { flex: 1 1 12rem; min-width: 0; display: flex; align-items: baseline; gap: .45rem; flex-wrap: wrap; }
.mtf-cur-label { font-weight: 600; overflow-wrap: anywhere; }
.mtf-cur-label:empty, .mtf-cur-detail:empty { display: none; }
.mtf-cur-detail { color: var(--es-fg-muted); font-size: var(--es-text-sm, .875rem); font-variant-numeric: tabular-nums; }
.mtf-dot { width: .55rem; height: .55rem; border-radius: 50%; background: var(--es-accent); align-self: center; }
.mtf-dot[hidden] { display: none; }
.mtf-slot { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; min-width: 0; }
.mtf-slot:empty { display: none; }
.mtf-cont { position: relative; }
.mtf-cont[hidden] { display: none; }
.mtf-menu { position: absolute; right: 0; top: calc(100% + 6px); z-index: 40; min-width: min(20rem, calc(100vw - 16px)); max-width: calc(100vw - 16px);
  background: var(--es-bg-raised); border: 1px solid var(--es-border-strong); border-radius: var(--es-radius-md, 8px); box-shadow: var(--es-shadow);
  padding: 6px; display: grid; gap: 2px; }
.mtf-menu[hidden] { display: none; }
.mtf-menu button { text-align: left; justify-content: flex-start; width: 100%; min-height: 44px; white-space: normal; display: grid; gap: 1px; }
.mtf-menu button small { color: var(--es-fg-muted); font-weight: 400; }
.mtf-menu button:disabled small { color: var(--es-fg-faint); }
.mtf-status { display: flex; flex-wrap: wrap; gap: 4px 18px; align-items: center; padding: 6px 14px; background: var(--es-bg-sunken);
  border-bottom: 1px solid var(--es-border); font: 500 var(--es-text-xs, .75rem)/1.4 var(--es-font-mono, ui-monospace, monospace); color: var(--es-fg-2); }
.mtf-status:empty { display: none; }
.mtf-status .it { display: inline-flex; gap: .4em; align-items: center; min-height: 24px; }
.mtf-status .it b { font-weight: 700; color: var(--es-fg-muted); text-transform: uppercase; letter-spacing: .08em; }
.mtf-status button.it { font: inherit; color: inherit; background: none; border: 0; border-bottom: 1px dotted var(--es-border-strong); padding: 0; cursor: pointer; }
.mtf-status .led { width: 8px; height: 8px; border-radius: 50%; background: var(--es-border-strong); }
.mtf-status .led.on { background: var(--es-dim-expr, #2a8a6e); }
.mtf-level .bar { position: relative; width: 72px; height: 8px; border: 1px solid var(--es-border-strong); border-radius: 2px; background: var(--es-bg); overflow: hidden; }
.mtf-level .rms { position: absolute; left: 0; top: 0; bottom: 0; width: 0; background: var(--es-accent); }
.mtf-level .pk { position: absolute; top: 0; bottom: 0; width: 2px; margin-left: -1px; left: 0; background: var(--es-fg); }
.mtf-level .v { min-width: 7ch; font-variant-numeric: tabular-nums; }
.mtf-level.clip .v { color: var(--es-danger); font-weight: 700; }
.mtf-body { flex: 1; width: 100%; max-width: 72rem; margin: 0 auto; padding: 14px clamp(10px, 2vw, 22px) 18px; box-sizing: border-box; min-width: 0; }
:where(.mtf-body *) { min-width: 0; }
.mtf-arrival { display: flex; flex-wrap: wrap; gap: 6px 12px; align-items: center; margin: 0 0 12px; padding: 8px 12px;
  border: 1px solid var(--es-accent); border-left-width: 6px; border-radius: var(--es-radius-md, 8px); background: var(--es-bg-raised); }
.mtf-arrival p { margin: 0; flex: 1 1 16rem; }
.mtf-foot { position: sticky; bottom: 0; z-index: 15; display: flex; flex-wrap: wrap; gap: 6px 12px; align-items: center; min-height: 44px;
  padding: 6px 14px; border-top: 1px solid var(--es-border); background: var(--es-bg-raised); }
/* what Tab reaches scrolls clear of the head and the foot, which stay put over the page */
:root:has(.mtf-foot) { scroll-padding: 84px 0 64px; }
@media (max-width: 560px) { :root:has(.mtf-foot) { scroll-padding-top: 190px; } }
.mtf-msg { margin: 0; flex: 1 1 16rem; font-size: var(--es-text-sm, .875rem); }
.mtf-msg:empty::before { content: attr(data-idle); color: var(--es-fg-muted); }
.mtf-actions { display: flex; flex-wrap: wrap; gap: 6px; }
.mtf .es-btn { min-height: max(var(--es-ctl-h, 32px), 32px); }
@media (pointer: coarse) { .mtf .es-btn { min-height: 44px; min-width: 44px; } }
.mtf .mtf-transport .es-btn, .mtf button.mtf-big { min-height: 44px; min-width: 44px; }
.mtf :focus-visible { outline: 3px solid var(--es-accent); outline-offset: 2px; }
.mtf .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
@media (max-width: 560px) {
  .mtf-head .brand .k { display: none; }
  .mtf-current { order: 5; flex-basis: 100%; }
  .mtf-status { gap: 2px 12px; }
}
@media (prefers-reduced-motion: reduce) { .mtf * { transition: none !important; animation: none !important; } }
`;

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

function injectStyles(doc) {
  if (doc.getElementById("mtf-styles")) return;
  const s = doc.createElement("style");
  s.id = "mtf-styles";
  // the shared components first (buttons, the cluster, its panels, toasts), then the frame's own
  s.textContent = COMPONENTS_CSS + "\n" + FRAME_CSS;
  doc.head.appendChild(s);
}

/**
 * Mount the frame around the page.
 * @param {object} o
 * @param {string} o.app piece id (FRAME_PIECES key)
 * @param {string} [o.name] [o.kind] [o.side] override the table
 * @param {boolean} [o.shell] inside a plugin or app (default: detected from the shell's bridge)
 * @param {Element} [o.content] what to move into the body (default: everything already in <body> but scripts)
 * @param {object|null} [o.midi] passed to the global cluster's MIDI slot (null: none)
 * @param {object|null} [o.library] passed to the cluster's Library slot
 * @param {string} [o.idle] what the foot says when nothing has happened yet
 */
export function mountPluginFrame(o = {}) {
  const doc = globalThis.document;
  const info = { ...(FRAME_PIECES[o.app] ?? { name: o.app, kind: "", side: "play", icon: o.app }), ...pick(o, ["name", "kind", "side"]) };
  const shell = o.shell ?? inShell();
  injectStyles(doc);
  try { initTheme(); } catch { /* no storage: the system scheme stands */ }

  const root = el("div", "mtf es-app");
  root.dataset.app = o.app;
  root.dataset.side = info.side;
  root.dataset.context = shell ? "shell" : "site";

  // head
  const head = el("header", "mtf-head es-shellbar");
  const brand = el("div", "brand");
  const icon = el("span", "mtf-icon");
  icon.setAttribute("aria-hidden", "true");
  icon.innerHTML = ICONS[info.icon] ?? "";
  const names = el("div");
  const nm = el("h1", "nm", info.name);
  nm.style.margin = "0";
  names.append(nm, el("div", "k", [info.kind, SIDE_WORD[info.side]].filter(Boolean).join(" · ")));
  brand.append(icon, names);
  const current = el("div", "mtf-current");
  current.setAttribute("aria-label", "Now open");
  const curLabel = el("span", "mtf-cur-label");
  const dot = el("span", "mtf-dot");
  dot.hidden = true;
  dot.title = "Changed since you chose it";
  dot.setAttribute("role", "img");
  dot.setAttribute("aria-label", "changed");
  const curDetail = el("span", "mtf-cur-detail");
  current.append(curLabel, dot, curDetail);
  const slot = el("div", "mtf-slot");
  const cont = el("div", "mtf-cont");
  cont.hidden = true;
  const contBtn = el("button", "es-btn", "Continue with…");
  contBtn.type = "button";
  contBtn.setAttribute("aria-haspopup", "true");
  contBtn.setAttribute("aria-expanded", "false");
  const menu = el("div", "mtf-menu");
  menu.hidden = true;
  menu.setAttribute("role", "group");
  menu.setAttribute("aria-label", "Continue with another piece");
  const menuId = `mtf-menu-${o.app}`;
  menu.id = menuId;
  contBtn.setAttribute("aria-controls", menuId);
  cont.append(contBtn, menu);
  const clusterHost = el("div", "mtf-cluster");
  head.append(brand, current, slot, cont, clusterHost);

  // status row, body, foot
  const status = el("div", "mtf-status");
  status.setAttribute("role", "group");
  status.setAttribute("aria-label", "Where sound and time come from");
  const body = el("main", "mtf-body");
  body.id = "mtf-body";
  const foot = el("footer", "mtf-foot");
  const msg = el("p", "mtf-msg");
  msg.setAttribute("role", "status");
  msg.setAttribute("aria-live", "polite");
  msg.dataset.idle = o.idle ?? "";
  const actions = el("div", "mtf-actions");
  foot.append(msg, actions);
  root.append(head, status, body, foot);

  // move the page into the body (scripts and styles stay where they are)
  if (o.content) body.append(o.content);
  else for (const n of [...doc.body.childNodes]) if (!(n.nodeType === 1 && /^(SCRIPT|STYLE|TEMPLATE)$/.test(n.tagName))) body.append(n);
  doc.body.prepend(root);
  // the page's own first heading becomes a section heading: the frame's name is the page's h1
  for (const h of body.querySelectorAll("h1")) { if (!h.closest(".mtf-keep-h1")) { h.setAttribute("role", "heading"); h.setAttribute("aria-level", "2"); } }

  let cluster = null;
  try {
    cluster = createGlobalCluster(clusterHost, { midi: o.midi ?? null, library: o.library ?? null, densityTarget: root });
  } catch { /* the frame still works without the cluster */ }

  // Continue with…
  let entries = [];
  const closeMenu = (focus) => { menu.hidden = true; contBtn.setAttribute("aria-expanded", "false"); if (focus) contBtn.focus(); };
  contBtn.addEventListener("click", () => {
    if (!menu.hidden) return closeMenu(false);
    renderMenu();
    menu.hidden = false;
    contBtn.setAttribute("aria-expanded", "true");
    menu.querySelector("button:not(:disabled)")?.focus();
  });
  menu.addEventListener("keydown", (e) => {
    const items = [...menu.querySelectorAll("button:not(:disabled)")];
    const i = items.indexOf(doc.activeElement);
    if (e.key === "Escape") { e.preventDefault(); closeMenu(true); }
    else if (e.key === "ArrowDown") { e.preventDefault(); items[(i + 1) % items.length]?.focus(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); items[(i - 1 + items.length) % items.length]?.focus(); }
  });
  doc.addEventListener("mousedown", (e) => { if (!menu.hidden && !cont.contains(e.target)) closeMenu(false); }, true);
  function renderMenu() {
    menu.replaceChildren();
    for (const en of entries) {
      const why = typeof en.unavailable === "function" ? en.unavailable() : en.unavailable;
      const b = el("button", "es-btn");
      b.type = "button";
      const label = shell && en.shellLabel ? en.shellLabel : en.label;
      b.append(el("span", null, label));
      const sub = why || (shell ? en.shellNote ?? en.note : en.note);
      if (sub) b.append(el("small", null, sub));
      b.disabled = !!why;
      b.addEventListener("click", async () => {
        closeMenu(true);
        try { const r = await en.run(); if (r?.text) frame.confirm(r.text); }
        catch (err) { frame.say(err?.message || String(err)); }
      });
      menu.append(b);
    }
  }

  // the input meter (setLevel): kept across setStatus, beside Input
  const LEVEL_FLOOR = -60;
  let level = null;
  const dbWords = (db) => (db <= LEVEL_FLOOR ? "silent" : `${db < -0.5 ? "−" : ""}${Math.abs(Math.round(db))} dB`);
  function placeLevel() {
    if (!level) return;
    const input = status.querySelector(".it[data-key=input]");
    if (input) input.after(level); else status.prepend(level);
  }

  const frame = {
    root, head, slot, body, status, foot, shell, cluster,
    /** The thing that is open: a sound, a line, a study, a session. `changed` shows the dot. */
    setCurrent({ label = "", detail = "", changed = false } = {}) {
      curLabel.textContent = label; curDetail.textContent = detail; dot.hidden = !changed;
    },
    /**
     * The status row. Each of input/output/clock is a string, null to hide, or { text, on?, open? }:
     * `on` lights the dot (activity seen), `open` makes the item a button that opens its settings.
     */
    setStatus(s = {}) {
      status.replaceChildren();
      for (const [key, word] of [["input", "Input"], ["output", "Output"], ["clock", "Clock"], ["extra", null]]) {
        const v = s[key];
        if (v == null || v === "") continue;
        const it = typeof v === "string" ? { text: v } : v;
        const node = el(it.open ? "button" : "span", "it");
        if (it.open) { node.type = "button"; node.addEventListener("click", it.open); }
        if (it.on != null) { const led = el("span", "led" + (it.on ? " on" : "")); led.setAttribute("aria-hidden", "true"); node.append(led); }
        if (word || it.word) node.append(el("b", null, it.word ?? word));
        node.append(el("span", null, it.text));
        node.dataset.key = key;
        status.append(node);
      }
      placeLevel();
    },
    /**
     * The input meter, beside Input: { peak, rms } in dBFS (rms optional), or null to hide it. A bar from −60 to
     * 0 dB (the RMS filled, the peak a tick) and the peak in words, so the level never rests on colour alone;
     * "clip" at 0 dB. A meter role, not a live region: it is read when reached, never streamed.
     */
    setLevel(v) {
      if (v == null) { level?.remove(); level = null; return; }
      if (!level) {
        level = el("span", "it mtf-level");
        level.setAttribute("role", "meter");
        level.setAttribute("aria-label", "Input level");
        level.setAttribute("aria-valuemin", String(LEVEL_FLOOR));
        level.setAttribute("aria-valuemax", "0");
        const bar = el("span", "bar"); bar.setAttribute("aria-hidden", "true");
        bar.append(el("span", "rms"), el("span", "pk"));
        level.append(el("b", null, "Level"), bar, el("span", "v"));
        placeLevel();
      }
      const peak = Number.isFinite(v.peak) ? Math.min(0, v.peak) : LEVEL_FLOOR;
      const rms = Number.isFinite(v.rms) ? Math.min(peak, v.rms) : peak;
      const at = (db) => `${(Math.max(0, db - LEVEL_FLOOR) / -LEVEL_FLOOR) * 100}%`;
      level.querySelector(".rms").style.width = at(rms);
      level.querySelector(".pk").style.left = at(peak);
      const clip = peak > -0.1;
      level.classList.toggle("clip", clip);
      const words = clip ? "0 dB, clip" : dbWords(peak);
      level.querySelector(".v").textContent = words;
      level.setAttribute("aria-valuenow", String(Math.max(LEVEL_FLOOR, Math.round(peak))));
      level.setAttribute("aria-valuetext", peak <= LEVEL_FLOOR ? "silent" : `peak ${words}`);
    },
    /** Entries for "Continue with…": [{ label, note?, shellLabel?, shellNote?, unavailable?: string|()=>string|null, run }] */
    setContinue(list = []) { entries = list; cont.hidden = !list.length; if (!menu.hidden) renderMenu(); },
    /** A plain status line in the foot (announced once). */
    say(text) { actions.replaceChildren(); msg.textContent = ""; msg.textContent = text ?? ""; },
    /** A confirmation that names the thing and where it went, with its next actions: [{ label, run }]. */
    confirm(text, acts = []) {
      frame.say(text);
      for (const a of acts) {
        const b = el("button", "es-btn es-small", a.label);
        b.type = "button";
        b.addEventListener("click", () => { a.run(); if (a.once !== false) b.remove(); });
        actions.append(b);
      }
    },
    /** Show where an arriving copy came from, at the top of the body: "From Trace: sax line · …" with actions. */
    arrival(text, acts = []) {
      body.querySelector(".mtf-arrival")?.remove();
      const box = el("div", "mtf-arrival");
      box.setAttribute("role", "region");
      box.setAttribute("aria-label", "What arrived");
      box.append(el("p", null, text));
      for (const a of acts) {
        const b = el("button", "es-btn es-small", a.label);
        b.type = "button";
        b.addEventListener("click", () => { a.run?.(); if (a.close !== false) box.remove(); });
        box.append(b);
      }
      const close = el("button", "es-btn es-small", "Close");
      close.type = "button";
      close.addEventListener("click", () => box.remove());
      box.append(close);
      body.prepend(box);
      return box;
    },
  };
  return frame;
}

function pick(o, keys) {
  const out = {};
  for (const k of keys) if (o[k] != null) out[k] = o[k];
  return out;
}
