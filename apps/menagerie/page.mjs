// SPDX-License-Identifier: CC0-1.0
// Menagerie's page: a synth you play first, in the suite's frame (packages/ui/components/plugin-frame.js). The first
// screen is the player: a display with the sound's name, what it's for, engine and route, its main controls as knobs
// (the host's Macro 1 to 4), the morph from this sound to another, "Let it wander" and the level as play controls,
// the keys, a phrase and a take to hear it with; the sounds sit beside it (below on a narrow screen), by what they're
// for first, and fold away. Every setting and how it plays are one tab away. Keep sound puts the sound among your
// sounds (the library); Undo and Redo walk back through every change and every sound you chose. A recorded take
// plays through any sound and keeps its place when you switch.
//
// Breeding and modelling a sound from a recording are Fieldwork's sound lab now (docs/UX_MODEL.md, "Two sides"):
// "Make new sounds in Fieldwork's sound lab" hands it a copy of this sound (packages/ui/handoff.js). What arrives
// from other pieces (a MIDI take, a sound, a Fieldwork study), and any file opened here, is recognised first and
// never changes the sound silently (apps/menagerie/recognize.mjs).
//
// startPage() runs it. In the browser (page.js) the sound is an AudioWorklet (worklet.js), the slow work a module
// Worker (work.js), files and the library the browser's own; the plugin and the app (plugins/menagerie-dpf/page/
// main.mjs) give it their own: the C++ engines through the shell, the same worker built in, the shell's dialogs and
// the suite library folder. startPage returns sounds() and choose(id) for anything else that lists sounds.
import { getEngine } from "../../packages/menagerie/src/engines/index.js";
import { fill, toUnit, fromUnit, renderNote } from "../../packages/menagerie/src/engine.js";
import { makePreset, inherit, wrapPreset, unwrapPreset } from "../../packages/menagerie/src/preset.js";
import { describe } from "../../packages/menagerie/src/words.js";
import { stateAt } from "../../packages/menagerie/src/morph.js";
import { playFor, normalizePlay, normalizeRig } from "../../packages/menagerie/src/play.js";
import { TUNINGS, builtinTuning, scalaTuning } from "../../packages/menagerie/src/tunings.js";
import { builtinSounds, mainControls, KIND_BY_PRESET, FIRST_SOUND, soundId, FUNCTIONS, SOUND_KINDS, EXPERIMENTS, functionOf, studyPreset } from "../../packages/menagerie/src/sounds.js";
import { ENGINES } from "../../packages/menagerie/src/engines/index.js";
import { readSmf, thinTake, TakeCursor } from "../../packages/menagerie/src/takes.js";
import { mountPluginFrame } from "../../packages/ui/components/plugin-frame.js";
import { createPresetBrowser } from "../../packages/ui/components/preset-browser.js";
import { ICONS } from "../../packages/ui/components/frame-assets.js";
import { offer, receive, arrivals, PIECES } from "../../packages/ui/handoff.js";
import { recognize, refusal } from "./recognize.mjs";
import { TAKES } from "./takes.js";

const $ = (id) => document.getElementById(id);
const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
let ac = null, port = null, worker = null, frame = null, browserView = null;
let current = null, chosen = null;                // the sound playing, and as it was when chosen (for the changed mark)
let past = [], future = [];                        // undo and redo: whole sounds
let plan = null, octave = 0;
// the controller's settings (kept in the browser; in the plugin, with the host's project) and the tuning
let rig = normalizeRig(stored("menagerie.rig")), tuning = { id: "edo12", name: TUNINGS[0].name, pitches: null }, followMts = true;
function stored(key, fallback = {}) { try { return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback; } catch { return fallback; } }
function store(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* the plugin's page may keep nothing here */ } }
/** The foot of the frame: one message, announced once, with its next actions. */
const say = (text) => frame?.say(text);
const tell = (text, acts = []) => frame?.confirm(text, acts);
const inShellNow = () => Boolean(frame?.shell);

// ── Where the sound, the slow work, files and the library come from ─────────
const KEPT = "menagerie.kept";
const browser = {
  /** The sound: worklet.js's messages in, its answers to onMessage; an analyser for the display's scope. */
  async connect(onMessage) {
    ac = new AudioContext();
    await ac.audioWorklet.addModule(new URL("./worklet.js", import.meta.url));
    const node = new AudioWorkletNode(ac, "menagerie-voice", { outputChannelCount: [2] });
    node.connect(ac.destination);
    let analyser = null;
    try { analyser = ac.createAnalyser(); analyser.fftSize = 1024; node.connect(analyser); } catch { analyser = null; }
    node.port.onmessage = (e) => onMessage(e.data);
    return { post: (m) => node.port.postMessage(m), analyser };
  },
  worker: () => new Worker(new URL("./work.js", import.meta.url), { type: "module" }),
  saveText(name, text) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
    a.download = name; a.click();
  },
  pickFile: null, // the page's own file inputs
  midi: true,     // WebMIDI; a plugin hears its host's MIDI instead
  /** Kept sounds: in the browser, this browser's storage; in the plugin, the suite library folder. */
  library: {
    async list() { return stored(KEPT, []).map((item) => ({ id: item.id, title: item.title, facets: item.facets, format: item.format, item })); },
    async load(entry) { return entry.item; },
    async save(item) { const all = stored(KEPT, []); all.unshift(item); store(KEPT, all.slice(0, 200)); return { ok: true }; },
  },
  /** The sound to open on next time (the plugin's session does this itself). */
  last: { get: () => stored("menagerie.last", null), set: (p) => store("menagerie.last", stripRecordings(p)) },
};
let env = browser, starting = null;

// ── Sound ───────────────────────────────────────────────────────────────────
function start() {
  starting ??= (async () => {
    port = await env.connect((m) => {
      if (m.t !== undefined) { $("morphT").value = m.t; showT(); }
      // the host's parameters, moved in the host (the plugin): Macro 1–4, Drift, Level
      if (m.macro) hostMacro(m.macro.index, m.macro.u);
      if (m.hostDrift !== undefined) showDrift(m.hostDrift);
      if (m.level !== undefined) showLevel(m.level);
      if (m.params) {
        load(makePreset({ engine: current.engine, params: m.params, name: `${baseName(current.name)} (wandered)`, ...inherit([current]), assets: current.assets, play: current.play, lineage: { op: "drifted", parents: [current.id] } }));
        tell(`Took where it wandered: ${current.name} · a sound, not kept yet`, [{ label: "Keep sound", run: keepCurrent }, { label: "Undo", run: undo }]);
      }
    });
    $("start").textContent = "Sound on"; $("start").disabled = true;
    post({ rig });
    post({ level: level() });
    post({ tuning: { name: tuning.pitches ? tuning.name : "", pitches: tuning.pitches, followMts } });
    send();
    if (env.midi) connectMidi();
    showStatus(); scopeLoop();
  })();
  return starting;
}
const post = (m) => port?.post(m);
function send(extra = {}) { post({ preset: current, drift: $("drift").checked ? driftOpts() : null, ...extra }); }
const driftOpts = () => ({ width: Number($("driftWidth").value), rate: Number($("driftRate").value) });
function showDrift(opts) {
  $("drift").checked = Boolean(opts);
  if (opts) { $("driftWidth").value = opts.width; $("driftRate").value = opts.rate; }
}
// the output's level, in dB after the sound's own trim (the host's Level parameter in the plugin; −60 is silence)
const level = () => Number($("level").value);
function showLevel(db) {
  $("level").value = String(db);
  const words = db <= -60 ? "silent" : `${db > 0 ? "+" : ""}${Number(db).toFixed(1)} dB`;
  $("levelOut").textContent = words; $("level").setAttribute("aria-valuetext", words);
}
const midi = (d) => post({ midi: d });
const baseName = (n) => String(n).replace(/ \((wandered|edited)\)$/, "");
const engineName = (id) => { try { return getEngine(id).name; } catch { return "unknown engine"; } };

// ── The sounds to choose from ───────────────────────────────────────────────
// By what they're for first (bass, lead, keys…), Clair's among the keys; the musicker's own kept sounds under their
// function, labelled as theirs. Fieldwork studies that nobody kept as a sound yet are experiments, tucked at the end
// of the Sounds panel until a musicker keeps one (which adopts it into their sounds).
const BUILTIN = builtinSounds();
let kept = [];   // [{ id, title, facets, format, … }] from the library, as env.library.list() gives them
function soundList() {
  const adopted = new Set(kept.map((k) => k.facets?.adoptedFrom).filter(Boolean));
  const yours = kept.map((k) => {
    const study = k.format === "fieldwork-study";
    return { id: `kept:${k.id}`, name: k.title, kind: k.facets?.kind || "", function: k.facets?.function || "", engine: study ? "study" : (k.facets?.engine ?? ""),
      made: k.facets?.made ?? "kept", route: k.facets?.route ?? "private", entry: k, yours: !study, experiment: study, adopted: study && adopted.has(k.id) };
  });
  return [...yours, ...BUILTIN];
}
/** The sounds a musicker plays from: theirs and the built-in ones (not the experiments). */
const palette = () => soundList().filter((s) => !s.experiment);
/** Fieldwork studies not yet kept as sounds. */
const experiments = () => soundList().filter((s) => s.experiment && !s.adopted);
const functionFor = (s) => (s.experiment ? EXPERIMENTS : functionOf(s));
function fillChooser() {
  const groups = new Map();
  for (const s of palette()) { const g = functionFor(s); if (!groups.has(g)) groups.set(g, []); groups.get(g).push(s); }
  const opt = (s) => `<option value="${esc(s.id)}">${esc(s.name)}${s.yours ? " (yours)" : ""}</option>`;
  const html = FUNCTIONS.filter((g) => groups.has(g)).map((g) => `<optgroup label="${esc(g)}">${groups.get(g).map(opt).join("")}</optgroup>`).join("");
  $("sound").innerHTML = html;
  $("morphTarget").innerHTML = `<option value="">Choose a sound</option>` + html;
  showChosenInMenu();
  browserView?.setPresets(views());
  drawExperiments();
  syncBrowser(true);
}
function showChosenInMenu() {
  const sel = $("sound"), id = current?.soundId;
  sel.querySelector("option[data-current]")?.remove();
  if (id && [...sel.options].some((o) => o.value === id)) { sel.value = id; return; }
  const o = document.createElement("option"); o.dataset.current = "1"; o.value = ""; o.textContent = current ? current.name : "";
  sel.prepend(o); sel.value = "";
}
/** A sound from the list, as a preset (a kept one is read from the library). */
async function presetFor(id) {
  const s = soundList().find((x) => x.id === id);
  if (!s) return null;
  if (s.entry) {
    const item = await env.library.load(s.entry);
    const p = unwrapPreset(item);
    if (p) return { ...makePreset(p), soundId: s.id };
    if (item?.format === "fieldwork-study") return { ...studyPreset(item, { id: s.entry.id }), soundId: s.id };
    return null;
  }
  const e = getEngine(s.engine);
  return { ...makePreset({ engine: e.id, params: e.presets[s.preset], name: s.name, id: s.id }), soundId: s.id };
}
async function choose(id) {
  let p = null;
  if (id?.startsWith("kept:")) { const s = soundList().find((x) => x.id === id); if (s?.experiment) showExperiments(true); }
  try { p = await presetFor(id); } catch (e) { say(`That sound didn't open: ${e.message}. The sound is still ${current.name}.`); return; }
  if (p) { load(p); start(); }
}
function step(by) {
  if (browserView) { browserView.step(by); return; }
  const list = palette(), i = list.findIndex((s) => s.id === current?.soundId);
  const j = i < 0 ? (by > 0 ? 0 : list.length - 1) : (i + by + list.length) % list.length;
  choose(list[j].id);
}

// ── The Sounds browser: the suite's preset browser, by function first ───────
// Group by what a sound is for (the default), by its finer kind, or by engine; filter by any of them, by route, by
// how it was made, or to the musicker's own. The panel folds away (beside the player on a wide screen, under it on
// a narrow one), and remembers.
const GROUPINGS = {
  function: { label: "What it's for", key: "function", order: FUNCTIONS },
  kind: { label: "Kind", key: "kind", order: SOUND_KINDS },
  engine: { label: "Engine", key: "engine", order: ENGINES.map((e) => e.name) },
};
let grouping = GROUPINGS[stored("menagerie.groupBy", "function")] ? stored("menagerie.groupBy", "function") : "function";
const BROWSER_FACETS = [
  { key: "function", label: "What it's for", values: FUNCTIONS },
  { key: "yours", label: "Yours", values: ["yours"], labels: { yours: "yours" } },
  { key: "kind", label: "Kind", values: SOUND_KINDS },
  { key: "engine", label: "Engine" },
  { key: "route", label: "Route", values: ["open", "private"], labels: { open: "open (CC0)", private: "private" } },
  { key: "made", label: "Made" },
];
/** Every sound in the musicker's palette as the browser shows it: a built-in one by its preset's name, yours labelled. */
function views() {
  return palette().map((s) => ({ id: s.id, title: s.entry ? s.name : (s.preset ?? s.name), tags: s.kind ? [s.kind.toLowerCase()] : [],
    facets: { function: functionFor(s), ...(s.kind ? { kind: s.kind } : {}), ...(s.yours ? { yours: "yours" } : {}), engine: engineName(s.engine), route: s.route, made: s.made } }));
}
let comparing = null, shownEdited = null;
function mountBrowser() {
  const g = GROUPINGS[grouping];
  browserView = createPresetBrowser($("browser"), {
    title: "Sounds", presets: views(), facets: BROWSER_FACETS, factKeys: ["yours", "engine"],
    groupBy: { key: g.key, order: g.order }, current: current?.soundId ?? null,
    recent: stored("menagerie.recent", []), onRecent: (ids) => store("menagerie.recent", ids),
    emptyHint: "No sounds here yet.",
    onChoose: (p, { how }) => {
      // hold B: hear the sound before for as long as it is held, then come back to this one as it was (edits too)
      if (how === "compare") { comparing = { current, chosen }; presetFor(p.id).then((q) => { if (q && comparing) { current = { ...q, play: playFor(q) }; send(); } }); return; }
      if (how === "compare-end") { if (comparing) { ({ current, chosen } = comparing); comparing = null; drawAll(); take ? reTake() : send(); } return; }
      if (p.id !== current?.soundId) choose(p.id);
    },
  });
  $("groupBy").value = grouping;
  shownEdited = null; syncBrowser(true);
}
$("groupBy").onchange = () => {
  if (!GROUPINGS[$("groupBy").value]) return;
  grouping = $("groupBy").value; store("menagerie.groupBy", grouping);
  mountBrowser();
  say(`Sounds grouped by ${GROUPINGS[grouping].label.toLowerCase()}.`);
};
function showSounds(open, { remember = true } = {}) {
  $("soundsBody").hidden = !open;
  $("soundsToggle").setAttribute("aria-expanded", String(open));
  $("soundsToggle").textContent = open ? "Hide the sounds" : "Show the sounds";
  document.querySelector(".mg-rack")?.classList.toggle("sounds-hidden", !open);
  if (remember) store("menagerie.soundsOpen", open);
}
$("soundsToggle").onclick = () => showSounds($("soundsBody").hidden);
// the experiments: a folded group at the end of the panel; each plays, and Keep adopts it into the musicker's sounds
function drawExperiments() {
  const list = experiments();
  $("experimentsBox").hidden = !list.length;
  $("experimentsN").textContent = `(${list.length})`;
  $("experimentsList").innerHTML = list.map((s) => `<li>
    <button type="button" data-play="${esc(s.id)}"${s.id === current?.soundId ? ' aria-current="true"' : ""}>${esc(s.name)}</button>
    <button type="button" data-adopt="${esc(s.id)}" aria-label="Keep ${esc(s.name)} in your sounds">Keep in your sounds</button></li>`).join("");
}
function showExperiments(open) {
  $("experiments").hidden = !open;
  $("experimentsToggle").setAttribute("aria-expanded", String(open));
}
$("experimentsToggle").onclick = () => showExperiments($("experiments").hidden);
$("experimentsList").addEventListener("click", async (e) => {
  const play = e.target.closest?.("[data-play]"), adopt = e.target.closest?.("[data-adopt]");
  if (play) { await choose(play.dataset.play); drawExperiments(); }
  if (adopt) {
    const id = adopt.dataset.adopt;
    if (current?.soundId !== id) await choose(id);
    if (current?.soundId === id) await keepCurrent();
  }
});
function syncBrowser(force = false) {
  if (!browserView || !current) return;
  const edited = chosen !== current;
  if (force || browserView.getState().current !== (current.soundId ?? null)) browserView.setCurrent(current.soundId ?? null, { edited });
  else if (edited !== shownEdited) browserView.setEdited(edited);
  shownEdited = edited;
}

/** Play a sound. Undo can bring back what played before. */
function load(preset, { record = true } = {}) {
  commitEdit(false);
  if (record && current) { past.push(current); future = []; if (past.length > 100) past.shift(); }
  current = { ...preset, play: playFor(preset) };
  chosen = current;
  resetMorph();
  drawAll(); take ? reTake() : send();
  env.last?.set(current);
}
function drawAll() {
  drawStage(); drawSettings(); words(); showPlay(current.play); showChosenInMenu(); undoButtons(); syncBrowser();
  if (!plan) $("nameA").textContent = current.name;
}
function kindOf(p) {
  if (p.soundId?.startsWith("builtin:")) return KIND_BY_PRESET[p.soundId.slice(8)] ?? "";
  return p.kind ?? "";
}
/** What the display says the sound is: its function (and whose), an experiment from Fieldwork, or not kept yet. */
function familyNow() {
  const s = current.soundId && soundList().find((x) => x.id === current.soundId);
  if (s?.experiment || (!s && current.engine === "study")) return "Experiment from Fieldwork";
  if (s) return s.yours ? `${functionFor(s)} · yours` : functionFor(s);
  return `${functionOf({ kind: kindOf(current) })} · not kept yet`;
}
const routeWords = (p) => (p.route === "open" ? "open route (CC0)" : "private route (stays with you)");
function drawStage() {
  const e = getEngine(current.engine), d = describe(current);
  $("soundName").textContent = current.name;
  $("soundFamily").textContent = familyNow();
  const made = current.lineage?.op && current.lineage.op !== "made" ? current.lineage.op : null;
  $("soundMeta").textContent = [e.name, made, current.play.mode !== "poly" ? current.play.mode : null, d.fit ? `match: ${d.fit}` : null, routeWords(current)]
    .filter(Boolean).join(" · ");
  markUnsaved();
  drawMacros();
  drawShapeSoon();
}
function markUnsaved() {
  const changed = Boolean(chosen) && chosen !== current;
  $("unsaved").hidden = !changed;
  frame?.setCurrent({ label: current.name, detail: `${familyNow()} · ${engineName(current.engine)}`, changed });
  syncBrowser();
}

// the few settings that change the sound most, as knobs, with the engine's own words for their two ends
const KNOB = { start: Math.PI * 0.75, sweep: Math.PI * 1.5, r: 18, c: 22 };
function arcPath(u) {
  const p = (a) => [KNOB.c + KNOB.r * Math.cos(a), KNOB.c + KNOB.r * Math.sin(a)].map((x) => x.toFixed(2)).join(" ");
  const a1 = KNOB.start + KNOB.sweep * Math.min(1, Math.max(0, u));
  if (u <= 0.001) return `M ${p(KNOB.start)}`;
  return `M ${p(KNOB.start)} A ${KNOB.r} ${KNOB.r} 0 ${KNOB.sweep * u > Math.PI ? 1 : 0} 1 ${p(a1)}`;
}
const dialSvg = (u) => `<svg viewBox="0 0 44 44"><path class="well" d="${arcPath(1)}"/><path class="arc" d="${arcPath(u)}"/></svg>`;
function drawMacros() {
  const e = getEngine(current.engine), p = fill(e, current.params);
  // knob k is the host's Macro k (the plugin's parameters 2 to 5, after Morph)
  $("macros").innerHTML = mainControls(e.id).map((q, k) => {
    const u = toUnit(q, p[q.id]), v = fmt(p[q.id]);
    return `<div class="mg-knob">
      <span class="mg-macro-n" aria-hidden="true">Macro ${k + 1}</span>
      <div class="mg-dial" data-dial="${esc(q.id)}" aria-hidden="true">${dialSvg(u)}<span class="val">${esc(v)}</span></div>
      <label for="mk-${esc(q.id)}">${esc(q.label)}<span class="sr-only">, macro ${k + 1}</span></label>
      <input type="range" id="mk-${esc(q.id)}" data-id="${esc(q.id)}" min="0" max="1" step="0.001" value="${u}" aria-valuetext="${esc(v)}">
      ${q.ends ? `<span class="ends" aria-hidden="true"><span>${esc(q.ends[0])}</span><span>${esc(q.ends[1])}</span></span>` : ""}</div>`;
  }).join("");
}
function paintDial(id, u, v) {
  const dial = $("macros").querySelector(`[data-dial="${id}"]`);
  if (!dial) return;
  dial.querySelector(".arc")?.setAttribute("d", arcPath(u));
  const val = dial.querySelector(".val"); if (val) val.textContent = fmt(v);
}
/** The host moved Macro k (the plugin has already changed the sound): the knob and the sound here follow, unsaved. */
function hostMacro(k, u) {
  const q = mainControls(current.engine)[k];
  if (!q || plan) return;
  const v = fromUnit(q, u);
  current = { ...current, params: { ...current.params, [q.id]: v }, lineage: { op: "edited", parents: [chosen?.id ?? current.id] } };
  for (const el of document.querySelectorAll(`[data-id="${q.id}"]`)) { if (el.tagName !== "SELECT") { el.value = String(toUnit(q, v)); el.setAttribute("aria-valuetext", fmt(v)); } }
  paintDial(q.id, toUnit(q, v), v);
  markUnsaved();
}
// a dial turns by dragging up and down (shift for fine steps), as the suite's knobs do; a double click goes back to
// the engine's own value; the range input under it is what keys and screen readers use
$("macros").addEventListener("pointerdown", (e) => {
  const dial = e.target.closest?.("[data-dial]");
  if (!dial) return;
  const input = dial.parentElement.querySelector("input[type=range]");
  e.preventDefault();
  try { dial.setPointerCapture(e.pointerId); } catch { /* fine */ }
  input.focus({ preventScroll: true });
  const y0 = e.clientY, u0 = Number(input.value);
  const move = (ev) => {
    const u = Math.min(1, Math.max(0, u0 + ((y0 - ev.clientY) / 200) * (ev.shiftKey ? 0.25 : 1)));
    input.value = String(u); input.dispatchEvent(new Event("input", { bubbles: true }));
  };
  const up = () => { dial.removeEventListener("pointermove", move); dial.removeEventListener("pointerup", up); dial.removeEventListener("pointercancel", up); input.dispatchEvent(new Event("change", { bubbles: true })); };
  dial.addEventListener("pointermove", move); dial.addEventListener("pointerup", up); dial.addEventListener("pointercancel", up);
});
$("macros").addEventListener("dblclick", (e) => {
  const dial = e.target.closest?.("[data-dial]");
  if (!dial) return;
  const q = getEngine(current.engine).params.find((x) => x.id === dial.dataset.dial), input = dial.parentElement.querySelector("input[type=range]");
  if (!q || !input) return;
  input.value = String(toUnit(q, q.def)); input.dispatchEvent(new Event("input", { bubbles: true })); input.dispatchEvent(new Event("change", { bubbles: true }));
});

// ── The display's picture: the sound's output while it plays (the browser can hear it), else the shape of a note ─
let shapeTimer = null, scopeTimer = null;
function drawShapeSoon() { clearTimeout(shapeTimer); shapeTimer = setTimeout(drawShape, 150); }
function canvasNow() { const cv = $("scope"); const cx = cv?.getContext?.("2d"); return cx ? { cv, cx, ink: getComputedStyle(cv).color || "currentColor" } : null; }
function drawShape() {
  if (port?.analyser && scopeHeard) return;
  const c = canvasNow();
  $("scopeWords").textContent = "Shape of a note";
  if (!c) return;
  let x;
  try { x = renderNote(getEngine(current.engine), fill(getEngine(current.engine), current.params), { note: 60, seconds: 0.5, tail: 0.4, sampleRate: 8000, assets: current.assets }); }
  catch { return; }
  const { cv, cx, ink } = c, W = cv.width, H = cv.height, per = Math.max(1, Math.floor(x.length / W));
  let peak = 1e-6; for (let i = 0; i < x.length; i++) peak = Math.max(peak, Math.abs(x[i]));
  cx.clearRect(0, 0, W, H);
  cx.fillStyle = ink; cx.strokeStyle = ink; cx.globalAlpha = 0.45;
  cx.beginPath(); cx.moveTo(0, H / 2);
  const env = [];
  for (let col = 0; col < W; col++) { let m = 0; for (let i = col * per; i < Math.min(x.length, (col + 1) * per); i++) m = Math.max(m, Math.abs(x[i])); env.push(m / peak); }
  env.forEach((m, col) => cx.lineTo(col, H / 2 - (m * (H / 2 - 3))));
  for (let col = W - 1; col >= 0; col--) cx.lineTo(col, H / 2 + (env[col] * (H / 2 - 3)));
  cx.closePath(); cx.fill(); cx.globalAlpha = 1;
}
let scopeHeard = false, scopeQuiet = 0;
const scopeBuf = new Float32Array(1024);
function scopeLoop() {
  if (!port?.analyser || scopeTimer) return;
  const reduced = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  scopeTimer = setInterval(() => {
    if (document.hidden) return;
    const a = port.analyser; a.getFloatTimeDomainData(scopeBuf);
    let peak = 0; for (let i = 0; i < scopeBuf.length; i++) peak = Math.max(peak, Math.abs(scopeBuf[i]));
    if (peak < 0.001) { if (scopeHeard && ++scopeQuiet > 20) { scopeHeard = false; drawShape(); } return; }
    scopeHeard = true; scopeQuiet = 0;
    $("scopeWords").textContent = `Output · ${Math.round(20 * Math.log10(peak))} dB peak`;
    const c = canvasNow(); if (!c) return;
    const { cv, cx, ink } = c, W = cv.width, H = cv.height;
    cx.clearRect(0, 0, W, H); cx.strokeStyle = ink; cx.lineWidth = 2; cx.beginPath();
    for (let i = 0; i < W; i++) { const y = H / 2 - scopeBuf[Math.floor((i / W) * scopeBuf.length)] * (H / 2 - 2) / Math.max(peak, 0.25); i ? cx.lineTo(i, y) : cx.moveTo(i, y); }
    cx.stroke();
  }, reduced ? 250 : 60);
}

// ── Changing a sound: every setting, undo and redo ──────────────────────────
let editFrom = null;   // the sound before a drag started (one undo step for the whole drag)
function setParam(id, raw, isChoice) {
  const e = getEngine(current.engine), q = e.params.find((x) => x.id === id);
  if (!q) return;
  const v = isChoice ? Number(raw) : fromUnit(q, Number(raw));
  editFrom ??= current;
  current = { ...current, params: { ...current.params, [id]: v }, lineage: { op: "edited", parents: [chosen?.id ?? current.id] } };
  post({ params: fill(e, current.params) });
  // the same setting on the stage and in All settings move together
  for (const el of document.querySelectorAll(`[data-id="${id}"]`)) {
    if (el.tagName === "SELECT") el.value = String(v);
    else { if (el !== document.activeElement) el.value = String(toUnit(q, v)); el.setAttribute("aria-valuetext", fmt(v)); }
  }
  if (!isChoice) paintDial(id, toUnit(q, v), v);
  markUnsaved(); undoButtons();
}
function commitEdit(remember = true) {
  if (!editFrom) return;
  past.push(editFrom); future = []; if (past.length > 100) past.shift();
  editFrom = null;
  if (remember) { undoButtons(); words(); env.last?.set(current); drawShapeSoon(); }
}
function undo() {
  commitEdit();
  if (!past.length) return;
  future.push(current); current = past.pop();
  drawAll(); take ? reTake() : send();
}
function redo() {
  if (!future.length) return;
  past.push(current); current = future.pop();
  drawAll(); take ? reTake() : send();
}
function undoButtons() { $("undo").disabled = !past.length && !editFrom; $("redo").disabled = !future.length; }

function onSetting(ev) {
  const id = ev.target.dataset?.id; if (!id) return;
  setParam(id, ev.target.value, ev.target.tagName === "SELECT");
  if (ev.type === "change") commitEdit();
}
for (const box of ["macros", "settings"]) { $(box).addEventListener("input", onSetting); $(box).addEventListener("change", onSetting); }

function words() {
  const d = describe(current);
  $("about").innerHTML = `${esc(d.engine)} ${d.standouts.length ? `Stands out: ${esc(d.standouts.join("; "))}.` : ""}<br><i>${esc(d.lesson)}</i>`;
}

function drawSettings() {
  const e = getEngine(current.engine), p = fill(e, current.params), box = $("settings");
  const groups = [...new Set(e.params.map((q) => q.group))];
  box.innerHTML = "";
  for (const g of groups) {
    const h = document.createElement("h3"); h.textContent = g; box.append(h);
    const grid = document.createElement("div"); grid.className = "controls"; box.append(grid);
    for (const q of e.params.filter((x) => x.group === g)) {
      const lab = document.createElement("label");
      if (q.choices) {
        lab.innerHTML = `${esc(q.label)}<select data-id="${esc(q.id)}">${q.choices.map((c, i) => `<option value="${i + q.min}">${esc(c)}</option>`).join("")}</select>`;
        lab.querySelector("select").value = String(p[q.id]);
      } else {
        lab.innerHTML = `${esc(q.label)} <input type="range" data-id="${esc(q.id)}" min="0" max="1" step="0.001" value="${toUnit(q, p[q.id])}" aria-valuetext="${esc(fmt(p[q.id]))}">${q.ends ? `<small>${esc(q.ends[0])} · ${esc(q.ends[1])}</small>` : ""}`;
      }
      grid.append(lab);
    }
  }
}
const fmt = (v) => (Math.abs(v) >= 100 ? v.toFixed(0) : Math.abs(v) >= 1 ? v.toFixed(2) : v.toFixed(3));

// ── How it plays: the sound's play settings, the controller's, the tuning ────
const PLAY_RANGES = ["pressTone", "timbreTone", "modWheel", "breathLevel", "breathTone"];
const cap = (k) => `p${k[0].toUpperCase()}${k.slice(1)}`;
function showPlay(p) {
  $("pMode").value = p.mode; $("pVoices").value = p.voices; $("pGlide").value = p.glide; $("pGlideAlways").checked = p.glideAlways;
  for (const k of PLAY_RANGES) $(cap(k)).value = p[k];
  playWords(p);
}
function playWords(p) {
  $("pVoicesOut").textContent = p.mode === "poly" ? `${p.voices} at once` : "one at a time";
  $("pGlideOut").textContent = p.glide > 0 ? `${Math.round(p.glide * 1000)} ms` : "none";
  $("pVoices").disabled = p.mode !== "poly";
  $("pVoices").setAttribute("aria-valuetext", $("pVoicesOut").textContent);
  $("pGlide").setAttribute("aria-valuetext", $("pGlideOut").textContent);
}
function readPlay() {
  const p = { mode: $("pMode").value, voices: Number($("pVoices").value), glide: Number($("pGlide").value), glideAlways: $("pGlideAlways").checked };
  for (const k of PLAY_RANGES) p[k] = Number($(cap(k)).value);
  return normalizePlay(p);
}
const onPlay = (ev) => {
  editFrom ??= current;
  current = { ...current, play: readPlay() }; playWords(current.play);
  post({ play: current.play }); markUnsaved(); undoButtons();
  if (ev?.type === "change") { commitEdit(); drawStage(); }
};
$("playControls").addEventListener("input", onPlay); $("playControls").addEventListener("change", onPlay);
function showRig() { $("rMpe").checked = rig.mpe; $("rBend").value = rig.bend; $("rMemberBend").value = rig.memberBend; $("rBreath").value = rig.breath; $("rMemberBend").disabled = !rig.mpe; }
for (const id of ["rMpe", "rBend", "rMemberBend", "rBreath"]) $(id).onchange = () => {
  rig = normalizeRig({ mpe: $("rMpe").checked, bend: Number($("rBend").value), memberBend: Number($("rMemberBend").value), breath: $("rBreath").value });
  showRig(); store("menagerie.rig", rig); post({ rig });
};
function fillTunings() {
  $("tuning").innerHTML = TUNINGS.map((t) => `<option value="${t.id}">${esc(t.name)}</option>`).join("") + (tuning.id === "scala" ? `<option value="scala">${esc(tuning.name)}</option>` : "");
  $("tuning").value = tuning.id;
}
function sendTuning() { post({ tuning: { name: tuning.pitches ? tuning.name : "", pitches: tuning.pitches, followMts } }); tuningWords(); }
let mtsState = null;
function tuningWords() {
  const st = mtsState;
  $("mtsRow").hidden = !st?.mtsAvailable;
  $("tuningStatus").textContent = st?.mts && followMts
    ? `Playing the MTS-ESP master's tuning${st.mtsName ? `: ${st.mtsName}` : ""}. Untick to play the one chosen here.`
    : `Playing ${tuning.pitches ? tuning.name : "twelve equal steps"}.${st?.mtsAvailable ? " No MTS-ESP master is running." : ""}`;
}
$("tuning").onchange = () => {
  if ($("tuning").value === "scala") return;
  tuning = { id: $("tuning").value, ...builtinTuning($("tuning").value) };
  fillTunings(); sendTuning();
};
const openScala = async (f) => {
  try { tuning = { id: "scala", ...scalaTuning(await f.text()) }; fillTunings(); sendTuning(); }
  catch (e) { $("tuningStatus").textContent = `That file didn't read as a Scala tuning: ${e.message}`; }
};
$("scala").onchange = () => { const f = $("scala").files[0]; if (f) openScala(f); };
$("scala").onclick = (e) => { if (env.pickFile) { e.preventDefault(); env.pickFile("*.scl", openScala); } };
$("followMts").onchange = () => { followMts = $("followMts").checked; sendTuning(); };

// ── Keys, computer keyboard and MIDI ────────────────────────────────────────
const KEYMAP = { a: 0, w: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, y: 8, h: 9, u: 10, j: 11, k: 12 };
const NAMES = ["C", "C sharp", "D", "E flat", "E", "F", "F sharp", "G", "A flat", "A", "B flat", "B"];
const isBlack = (n) => [1, 3, 6, 8, 10].includes(n % 12);
const narrow = () => Boolean(globalThis.matchMedia?.("(max-width: 600px)")?.matches);
/** Two octaves from C3 (one, from C4, on a narrow screen): white keys in a row, black ones over them. One tab stop; arrows move. */
function drawKeys() {
  const box = $("keys"), lo = narrow() ? 60 : 48, hi = 72;
  const whites = []; for (let n = lo; n <= hi; n++) if (!isBlack(n)) whites.push(n);
  box.innerHTML = "";
  for (let n = lo; n <= hi; n++) {
    const b = document.createElement("button"), black = isBlack(n);
    b.type = "button"; b.className = black ? "black" : ""; b.dataset.n = n; b.tabIndex = n === 60 ? 0 : -1;
    if (black) { const k = whites.filter((w) => w < n).length; b.style.left = `${(k / whites.length) * 100}%`; b.style.width = `${(62 / whites.length).toFixed(2)}%`; }
    else if (n % 12 === 0) b.textContent = `C${n / 12 - 1}`;
    b.setAttribute("aria-label", `${NAMES[n % 12]} ${Math.floor(n / 12) - 1}`);
    const on = () => { start(); midi([0x90, n, 100]); b.classList.add("down"); };
    const off = () => { midi([0x80, n, 0]); b.classList.remove("down"); };
    b.onpointerdown = on; b.onpointerup = off; b.onpointerleave = (e) => { if (e.buttons) off(); };
    b.onkeydown = (e) => {
      if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); on(); return; }
      const all = [...box.querySelectorAll("button")], i = all.indexOf(b), j = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : -9;
      if (all[j]) { e.preventDefault(); b.tabIndex = -1; all[j].tabIndex = 0; all[j].focus(); }
    };
    b.onkeyup = (e) => { if (e.key === " " || e.key === "Enter") off(); };
    box.append(b);
  }
}
const typing = (el) => el && (el.tagName === "INPUT" && el.type !== "range" && el.type !== "checkbox" || el.tagName === "SELECT" || el.tagName === "TEXTAREA");
window.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && !typing(document.activeElement)) { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
  if (e.defaultPrevented || e.repeat || e.metaKey || e.ctrlKey || e.altKey || typing(document.activeElement)) return;
  const k = e.key.toLowerCase();
  if (k === "z") { octave = Math.max(-3, octave - 1); return; }
  if (k === "x") { octave = Math.min(3, octave + 1); return; }
  if (k in KEYMAP) { start(); midi([0x90, 60 + octave * 12 + KEYMAP[k], 100]); }
});
window.addEventListener("keyup", (e) => { const k = e.key.toLowerCase(); if (k in KEYMAP && !e.metaKey && !e.ctrlKey) midi([0x80, 60 + octave * 12 + KEYMAP[k], 0]); });

// Web MIDI (the site): every input, or the one chosen in the frame's MIDI panel
let midiAccess = null, midiIn = "all", midiSeen = false;
async function connectMidi() {
  if (!navigator.requestMIDIAccess) { $("midiStatus").textContent = "This browser has no MIDI (Brave or another Chromium browser has it)."; showStatus(); return; }
  try {
    midiAccess = await navigator.requestMIDIAccess();
    midiAccess.onstatechange = hookMidi; hookMidi();
  } catch { $("midiStatus").textContent = "MIDI wasn't allowed; the keys here still play."; showStatus(); }
}
const midiInputs = () => (midiAccess ? [...midiAccess.inputs.values()] : []);
function hookMidi() {
  const ins = midiInputs();
  if (midiIn !== "all" && !ins.some((i) => i.id === midiIn)) midiIn = "all";
  for (const i of ins) i.onmidimessage = midiIn === "all" || i.id === midiIn ? (m) => { if (!midiSeen) { midiSeen = true; showStatus(); } midi(Array.from(m.data)); } : null;
  $("midiStatus").textContent = ins.length ? `MIDI from: ${(midiIn === "all" ? ins : ins.filter((i) => i.id === midiIn)).map((i) => i.name).join(", ")}.` : "No MIDI input found yet.";
  showStatus(); frame?.cluster?.update({ midi: midiChip() });
}
function midiChip() {
  if (!globalThis.navigator?.requestMIDIAccess) return { unavailable: true };
  if (!midiAccess) return { inputs: [], outputs: null, badge: "With Start sound" };
  return { inputs: [{ id: "all", name: "Every MIDI input" }, ...midiInputs().map((i) => ({ id: i.id, name: i.name }))], outputs: null, selectedInId: midiIn,
    onSelectIn: (id) => { midiIn = id || "all"; hookMidi(); } };
}
/** The frame's status row: only what this page can observe. */
function showStatus() {
  if (!frame) return;
  if (frame.shell) { frame.setStatus({ input: "Host MIDI", output: "Host audio" }); return; }
  let words = "Computer keys";
  if (!globalThis.navigator?.requestMIDIAccess) words += " · no Web MIDI in this browser";
  else if (!midiAccess) words += " · Web MIDI with Start sound";
  else {
    const ins = midiInputs(), one = ins.find((i) => i.id === midiIn);
    words += one ? ` · Web MIDI ${one.name}` : !ins.length ? " · Web MIDI, no input yet" : ins.length === 1 ? ` · Web MIDI ${ins[0].name}` : ` · Web MIDI, every input (${ins.length})`;
  }
  frame.setStatus({ input: { text: words, on: midiSeen }, output: { text: "This browser's audio", on: Boolean(port) } });
}

$("start").onclick = start;
$("panic").onclick = () => { stopTake(); post({ stop: true }); };
$("sound").onchange = () => { if ($("sound").value) choose($("sound").value); };
$("prev").onclick = () => step(-1);
$("next").onclick = () => step(1);
$("undo").onclick = undo;
$("redo").onclick = redo;
const PHRASE = [0, 4, 7, 12, 7, 4, 0].map((d, i) => [{ t: i * 0.3, midi: [0x90, 60 + d, 80 + i * 5] }, { t: i * 0.3 + 0.26, midi: [0x80, 60 + d, 0] }]).flat()
  .concat([{ t: 2.2, midi: [0x90, 48, 90] }, { t: 2.2, midi: [0x90, 64, 80] }, { t: 2.2, midi: [0x90, 67, 80] }, { t: 3.8, midi: [0x80, 48, 0] }, { t: 3.8, midi: [0x80, 64, 0] }, { t: 3.8, midi: [0x80, 67, 0] }]);
$("phrase").onclick = async () => { await start(); post({ schedule: PHRASE }); };
for (const id of ["drift", "driftWidth", "driftRate"]) $(id).onchange = () => post({ drift: $("drift").checked ? driftOpts() : null });
$("level").oninput = () => { showLevel(level()); post({ level: level() }); };
$("level").onchange = () => { if (!inShellNow()) store("menagerie.level", level()); };
$("keepDrift").onclick = () => post({ report: true }); // the worklet answers with where the sound has wandered to

// ── The tabs: one step away ─────────────────────────────────────────────────
const TABS = [...document.querySelectorAll('.mg [role="tab"]')];
function showTab(tab, focus = false) {
  for (const t of TABS) {
    const on = t === tab;
    t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1;
    $(t.getAttribute("aria-controls")).hidden = !on;
  }
  if (focus) tab.focus();
}
for (const t of TABS) {
  t.onclick = () => showTab(t);
  t.onkeydown = (e) => {
    const i = TABS.indexOf(t), j = e.key === "ArrowRight" ? (i + 1) % TABS.length : e.key === "ArrowLeft" ? (i - 1 + TABS.length) % TABS.length : e.key === "Home" ? 0 : e.key === "End" ? TABS.length - 1 : -1;
    if (j >= 0) { e.preventDefault(); showTab(TABS[j], true); }
  };
}

// ── Keep sound: into the library, among your sounds ─────────────────────────────────────────────
const stripRecordings = (p) => (p?.assets?.samples ? { ...p, assets: { ...p.assets, samples: p.assets.samples.map(({ data, ...z }) => z) } } : p);
function itemFor(p, { facets = {}, tags = [] } = {}) {
  // a built-in or kept sound, changed, is a new sound: it gets its own id
  const fresh = !p.id || String(p.id).startsWith("builtin:") || p.soundId === `kept:${p.id}`;
  const preset = stripRecordings(makePreset({ ...p, id: fresh ? undefined : p.id }));
  const kind = kindOf(p), fn = functionOf({ kind, study: p.assets?.study });
  // a Fieldwork study kept here is adopted: it leaves the experiments and joins the musicker's sounds by function
  const from = p.soundId?.startsWith("kept:") && soundList().find((x) => x.id === p.soundId && x.experiment);
  return wrapPreset({ ...preset, name: p.name }, { facets: { ...(kind ? { kind } : {}), function: fn, ...(from ? { adoptedFrom: from.entry.id } : {}), ...facets }, tags });
}
async function keepPreset(p, opts) {
  const item = itemFor(p, opts);
  const res = await env.library.save(item);
  if (!res?.ok) throw new Error(res?.error || "the library didn't take it");
  kept = await listKept();
  return item;
}
const libraryWhere = () => (inShellNow() ? "among your sounds (the suite library folder)" : "among your sounds (this browser)");
async function keepCurrent() {
  commitEdit();
  const experiment = soundList().some((x) => x.id === current.soundId && x.experiment);
  if (current === chosen && current.soundId?.startsWith("kept:") && !experiment) { tell(`${current.name} is already among your sounds, unchanged.`); return; }
  try {
    const item = await keepPreset(current);
    current = { ...current, id: item.id, soundId: `kept:${item.id}` }; chosen = current;
    fillChooser(); drawStage();
    tell(`Kept ${item.title} · a sound · ${libraryWhere()}`, [{ label: "Make new sounds from it in Fieldwork", run: toLab }]);
  } catch (e) { tell(`Not kept: ${e.message}. The sound still plays as it is.`); }
}
$("keep").onclick = keepCurrent;
async function listKept() { try { return await env.library.list(); } catch { return []; } }

// ── Export and open sound files ─────────────────────────────────────────────
const fileName = (name) => `${String(name).replace(/[^\w -]+/g, "").trim() || "sound"}.preset.json`;
const presetText = () => { commitEdit(); return JSON.stringify(stripRecordings(makePreset({ ...current, params: current.params, sources: current.sources, lineage: current.lineage })), null, 2); };
function exportFile() {
  const name = fileName(current.name);
  env.saveText(name, presetText());
  return { text: `Exported ${name} · a sound file · ${inShellNow() ? "where the save dialog put it" : "in your downloads"}` };
}
$("save").onclick = () => tell(exportFile().text);

/** Open a file as a sound: a Menagerie sound or a Fieldwork study plays (Undo goes back); anything else is named. */
async function openSoundFile(f) {
  let text;
  try { text = await f.text(); } catch (e) { say(`${f.name} couldn't be read: ${e.message}. The sound is still ${current.name}.`); return false; }
  const r = recognize(text), before = current;
  if (!r.ok) {
    tell(refusal(f.name, r, current.name), r.kind === "fieldwork-study" && !inShellNow() ? [{ label: "Open it in Fieldwork", run: () => studyToFieldwork(text, f.name) }] : []);
    return false;
  }
  load(r.preset); start();
  tell(`Opened ${r.name} · ${r.kind === "fieldwork-study" ? "a Fieldwork study, playing as a study sound" : "a sound"} · from ${f.name}`, [{ label: `Undo: back to ${before.name}`, run: undo }]);
  return true;
}
$("open").onchange = () => { const f = $("open").files[0]; if (f) openSoundFile(f); $("open").value = ""; };
// where the shell has its own dialogs, the file inputs ask it instead
$("open").onclick = (e) => { if (env.pickFile) { e.preventDefault(); env.pickFile("*.json", openSoundFile); } };

// ── Continue with…: a copy of this sound to Fieldwork's sound lab ───────────
const saveFile = (name, _mime, data) => env.saveText(name, typeof data === "string" ? data : new TextDecoder().decode(data));
function offerToLab() {
  const p = JSON.parse(presetText());
  return offer("fieldwork", { from: "menagerie", kind: "menagerie-preset", name: p.name, detail: `${engineName(p.engine)} · ${p.route === "open" ? "open" : "private"}`,
    filename: fileName(p.name), mime: "application/json", text: JSON.stringify(p, null, 2) }, { saveFile, shell: inShellNow(), library: env.handoffs ?? null });
}
async function toLab() { const r = await offerToLab(); tell(r.text); return r; }
$("toLab").onclick = toLab;
async function studyToFieldwork(text, name) {
  const r = await offer("fieldwork", { from: "menagerie", kind: "fieldwork-study", name: name.replace(/\.json$/i, ""), filename: name, mime: "application/json", text }, { saveFile, shell: inShellNow(), library: env.handoffs ?? null });
  tell(r.text);
}
function openFieldwork() {
  const url = new URL(`../${PIECES.fieldwork.slug}/`, globalThis.location?.href ?? "http://localhost/").href;
  globalThis.open?.(url, "_blank");
}

// ── Hear it with a take ─────────────────────────────────────────────────────
const takes = TAKES.map((t) => ({ id: t.id, title: t.title, about: t.about, events: t.rows.map(([ms, ...m]) => ({ t: ms / 1000, midi: m })) }));
let take = null, takeTimer = null, takeAt = 0, takeClock = 0;
function fillTakes() { $("take").innerHTML = takes.map((t) => `<option value="${esc(t.id)}">${esc(t.title)}: ${esc(t.about)}</option>`).join(""); }
const LOOK = 0.15;   // seconds of the take sent ahead
const now = () => performance.now() / 1000;
function takePos() { return take ? takeAt + (now() - takeClock) : 0; }
function tick() {
  const pos = takePos(), due = take.due(take.sent, pos + LOOK);
  if (due.length) post({ schedule: due.map((e) => ({ t: Math.max(0, e.t - pos), midi: e.midi })) });
  take.sent = pos + LOOK;
  $("takeStatus").textContent = `${pos.toFixed(1)} of ${take.length.toFixed(1)} s`;
  if (pos > take.length + 0.3) stopTake(true);
}
async function playTake(from = 0) {
  await start();
  if (take) { clearInterval(takeTimer); post({ stop: true }); }
  const t = takes.find((x) => x.id === $("take").value) ?? takes[0];
  take = new TakeCursor(t.events); take.title = t.title; take.sent = from;
  takeAt = from; takeClock = now();
  takeTimer = setInterval(tick, 50); tick();
  $("takePlay").textContent = "Stop the take";
}
function stopTake(ended = false) {
  if (!take) return;
  clearInterval(takeTimer); takeTimer = null;
  post({ stop: true });
  $("takeStatus").textContent = "";
  if (ended) say(`${take.title} played to the end, through ${current.name}.`);
  take = null; $("takePlay").textContent = "Play the take";
}
/** A new sound while a take plays: it carries on from where it is, notes held and controllers as they were. */
function reTake() {
  if (!take) return;
  const at = takePos();
  post({ stop: true }); send();
  post({ schedule: take.restore(at).map((m) => ({ t: 0, midi: m })) });
  take.sent = at;
}
$("takePlay").onclick = () => (take ? stopTake() : playTake());
$("take").onchange = () => { if (take) playTake(); };
/** A MIDI file as a take to hear the sound with. Returns null when it played (or waits), else why not. */
async function openTake(f, { play = true, title } = {}) {
  try {
    const events = thinTake(readSmf(new Uint8Array(await f.arrayBuffer())), 8);
    if (!events.some((e) => (e.midi[0] & 0xf0) === 0x90)) throw new Error("it has no notes");
    const id = `file:${f.name}:${takes.length}`;
    takes.unshift({ id, title: title ?? f.name.replace(/\.midi?$/i, ""), about: play ? "your file" : "arrived", events });
    fillTakes(); $("take").value = id;
    if (play) playTake();
    return null;
  } catch (e) { $("takeStatus").textContent = `That file didn't play as a take: ${e.message}.`; return e.message; }
}
$("takeFile").onchange = () => { const f = $("takeFile").files[0]; if (f) openTake(f); };
$("takeFile").onclick = (e) => { if (env.pickFile) { e.preventDefault(); env.pickFile("*.mid;*.midi", openTake); } };

// ── Morph: from this sound to another, a play control ───────────────────────
function showT() {
  const pct = Math.round($("morphT").value * 100);
  $("morphOut").textContent = `${pct}%`;
  $("morphT").setAttribute("aria-valuetext", plan ? `${pct}% from ${plan.a.name} toward ${plan.b.name}` : `${pct}%`);
}
function showMorph(p, t) {
  plan = p;
  $("nameA").textContent = p.a.name; $("nameB").textContent = p.b.name;
  $("morphT").value = t; showT();
  for (const id of ["morphT", "holdChord", "morphToPlay", "stopMorph"]) $(id).disabled = false;
  if (p.b.soundId && [...$("morphTarget").options].some((o) => o.value === p.b.soundId)) $("morphTarget").value = p.b.soundId;
}
function resetMorph() {
  plan = null;
  if (held) { held = false; for (const n of [55, 60, 64]) midi([0x80, n, 0]); $("holdChord").textContent = "Hold a chord"; $("holdChord").setAttribute("aria-pressed", "false"); }
  for (const id of ["morphT", "holdChord", "morphToPlay", "stopMorph"]) $(id).disabled = true;
  $("morphT").value = 0; showT();
  $("nameB").textContent = "Choose one"; $("morphTarget").value = "";
  if (current) $("nameA").textContent = current.name;
}
async function buildMorph(targetId) {
  const target = await presetFor(targetId);
  if (!target) { $("morphStatus").textContent = "Choose the sound to morph to."; return; }
  await start();
  const A = { ...current, params: fill(getEngine(current.engine), current.params) };
  const B = { ...target, params: fill(getEngine(target.engine), target.params) };
  const ready = (p) => { showMorph(p, Number($("morphT").value)); post({ plan, t: Number($("morphT").value) }); };
  if (A.engine === B.engine) {
    ready({ kind: "glide", a: A, b: B });
    $("morphStatus").textContent = `A glide on ${getEngine(A.engine).name}. The slider, the mod wheel and the host's Morph setting move it.`;
    say(`Morph ready: ${A.name} to ${B.name}`);
    return;
  }
  $("morphStatus").textContent = `Teaching ${getEngine(B.engine).name} to sound like ${A.name}…`;
  useWorker((m) => {
    if (m.step) $("morphStatus").textContent = `Teaching ${getEngine(B.engine).name} to sound like ${A.name}: ${m.step.evals} tries, closest ${m.step.best.toFixed(1)}`;
    if (m.bridge) {
      ready({ kind: "bridge", a: A, bridge: m.bridge, b: B });
      $("morphStatus").textContent = `Ready: ${describe(m.bridge).fit}. The first half crossfades into its look-alike on ${getEngine(B.engine).name}; the second half glides to ${B.name}.`;
      say(`Morph ready: ${A.name} to ${B.name}, across engines`);
      return true;
    }
    if (m.error) { $("morphStatus").textContent = m.error; say(`The morph didn't build: ${m.error}`); return true; }
  }).postMessage({ bridge: { from: A, to: B.engine, budget: 40 } });
}
$("morphTarget").onchange = () => { if ($("morphTarget").value) buildMorph($("morphTarget").value); };
$("morphT").oninput = () => { showT(); post({ t: Number($("morphT").value) }); };
let held = false;
$("holdChord").onclick = () => {
  held = !held; for (const n of [55, 60, 64]) midi(held ? [0x90, n, 90] : [0x80, n, 0]);
  $("holdChord").textContent = held ? "Let go of the chord" : "Hold a chord";
  $("holdChord").setAttribute("aria-pressed", String(held));
};
$("morphToPlay").onclick = () => {
  const st = stateAt(plan, Number($("morphT").value)), main = st.reduce((x, y) => (y.gain > x.gain ? y : x));
  load(makePreset({ engine: main.engine, params: main.params, name: `${plan.a.name} → ${plan.b.name} ${Math.round($("morphT").value * 100)}%`, ...inherit([plan.a, plan.b]), lineage: { op: "morphed", parents: [plan.a.id, plan.b.id], amount: Number($("morphT").value) } }));
  tell(`Now playing ${current.name} · a sound, not kept yet`, [{ label: "Keep sound", run: keepCurrent }, { label: "Undo", run: undo }]);
};
$("stopMorph").onclick = () => { resetMorph(); send(); $("morphStatus").textContent = ""; say("Morph stopped: the sound is as it was before the morph."); };

// the slow work (a bridge between engines) runs in a worker
function useWorker(onMessage) {
  worker?.terminate();
  worker = env.worker();
  worker.onmessage = (e) => { if (onMessage(e.data)) { worker.terminate(); worker = null; } };
  return worker;
}

// ── Files dropped on the page ───────────────────────────────────────────────
// a sound file or a study opens as a sound, a MIDI file plays as a take; a recording becomes sounds in Fieldwork
addEventListener("dragover", (e) => { if ([...(e.dataTransfer?.items ?? [])].some((i) => i.kind === "file")) { e.preventDefault(); document.body.classList.add("dragging"); } });
addEventListener("dragleave", (e) => { if (!e.relatedTarget) document.body.classList.remove("dragging"); });
addEventListener("drop", (e) => {
  const f = e.dataTransfer?.files?.[0]; document.body.classList.remove("dragging");
  if (!f) return;
  e.preventDefault();
  if (/\.json$/i.test(f.name)) openSoundFile(f);
  else if (/\.midi?$/i.test(f.name)) openTake(f);
  else tell(`${f.name} looks like a recording. Recordings become sounds in Fieldwork's sound lab; open it there. The sound here is still ${current.name}.`, inShellNow() ? [] : [{ label: "Open Fieldwork", run: openFieldwork }]);
});

// ── What arrives from another piece ─────────────────────────────────────────
async function arrive(got) {
  const from = `From ${got.fromName}: ${got.name}${got.detail ? ` · ${got.detail}` : ""}`;
  if (got.kind === "midi") {
    const why = await openTake(got.file, { play: false, title: got.name });
    if (!why) frame.arrival(`${from} · a MIDI take, ready to play through ${current.name}. Change the sound and play it again to compare.`, [{ label: "Play the take", run: () => playTake(), close: false }]);
    else frame.arrival(`${from} · a MIDI file Menagerie couldn't play: ${why}. The sound is still ${current.name}.`);
    return;
  }
  let text = "";
  try { text = await got.file.text(); } catch { text = ""; }
  const r = recognize(text), before = current;
  if (r.ok) {
    load(r.preset);
    frame.arrival(`${from} · ${r.kind === "fieldwork-study" ? "a Fieldwork study, playing as a study sound" : "a sound"}. ${before.name} is one Undo away.`,
      [{ label: `Undo: back to ${before.name}`, run: undo }, { label: "Keep sound", run: keepCurrent }]);
    return;
  }
  frame.arrival(`${from} · ${r.what}${r.why ? `, but ${r.why}` : ""}. The sound is still ${current.name}.`,
    r.kind === "fieldwork-study" ? [{ label: "Open it in Fieldwork", run: () => studyToFieldwork(text, got.filename ?? `${got.name}.json`) }] : []);
}

/**
 * Run the page. what: { connect, worker, saveText, pickFile, midi, library, last } to replace the browser's (see
 * `browser`). Returns what a shell needs to bring a session back, and what anything listing sounds needs:
 * load(preset), rig, tuning, tuningState, drift(opts | null), level(db), morph(plan, t), start, sounds(), choose(id),
 * refreshLibrary(), current() and the frame.
 */
export function startPage(what = {}) {
  env = { ...browser, ...what };
  frame = mountPluginFrame({ app: "menagerie", midi: env.midi ? midiChip() : null, idle: "Play the keys, or ▶ Play a phrase, to hear the sound." });
  frame.slot.append($("chooser"));
  if (!frame.shell) {
    // the tab's icon, inline (no file to fetch: the audit found /packages/ui/icons/menagerie.svg answering 404)
    const link = document.querySelector('link[rel="icon"]') ?? Object.assign(document.createElement("link"), { rel: "icon" });
    link.type = "image/svg+xml"; link.href = `data:image/svg+xml,${encodeURIComponent(ICONS.menagerie ?? "")}`;
    document.head.append(link);
  }
  frame.setContinue([
    { label: "Make new sounds in Fieldwork's sound lab", note: "Opens a copy of this sound there to breed from; it stays here too",
      shellLabel: env.handoffs ? "Keep for Fieldwork's sound lab" : "Export for Fieldwork's sound lab…",
      shellNote: env.handoffs ? "Kept in the suite library; Fieldwork offers it when it next opens" : "Saves this sound as a file to open in Fieldwork", run: offerToLab },
    { label: "Export sound file", note: "A .preset.json file for elsewhere", shellLabel: "Export sound file…", run: exportFile },
    { label: "Play this sound in Vane", unavailable: "Not yet: Vane plays Menagerie's engines and their own presets, not kept sounds" },
  ]);
  drawKeys(); fillTakes(); fillTunings(); showRig(); tuningWords();
  showLevel(frame.shell ? 0 : Number(stored("menagerie.level", 0)) || 0);
  globalThis.matchMedia?.("(max-width: 600px)")?.addEventListener?.("change", drawKeys);
  const last = unwrapPreset(env.last?.get?.());
  const e = getEngine(FIRST_SOUND.engine), firstId = soundId(e.id, FIRST_SOUND.preset);
  let first = null;
  try { first = last ? makePreset(last) : null; } catch { first = null; }
  load(first ?? { ...makePreset({ engine: e.id, params: e.presets[FIRST_SOUND.preset], name: `${e.name}: ${FIRST_SOUND.preset}`, id: firstId }), soundId: firstId }, { record: false });
  mountBrowser();
  showSounds(stored("menagerie.soundsOpen", true) !== false, { remember: false });
  fillChooser(); showStatus();
  listKept().then((k) => { kept = k; fillChooser(); drawStage(); });
  const got = frame.shell ? null : receive("menagerie");
  if (got) arrive(got);
  return {
    load: (preset) => load(makePreset(preset), { record: false }),
    /** In a plugin or an app, once its session is in: offer what another piece left for Menagerie in the suite library. */
    checkArrivals: () => arrivals("menagerie", { library: env.handoffs ?? null, frame, take: arrive }),
    /** The controller's settings and the tuning the session kept (the sound already plays them). */
    rig(r) { rig = normalizeRig(r); showRig(); },
    tuning(t) {
      if (!t) return;
      followMts = t.followMts !== false; $("followMts").checked = followMts;
      if (t.pitches) { const known = TUNINGS.find((x) => x.name === t.name); tuning = { id: known ? known.id : "scala", name: t.name || "Tuning", pitches: t.pitches }; }
      fillTunings(); tuningWords();
    },
    /** Which tuning plays (the plugin's menagerieTuningState). */
    tuningState(st) { mtsState = st; tuningWords(); },
    drift: showDrift,
    /** The output level the session kept (dB). */
    level: showLevel,
    async morph(p, t = 0) { showMorph(p, t); await start(); post({ plan, t }); },
    start,
    /** Every sound there is to choose: yours first, then the built-in ones, then Fieldwork's experiments
     *  ({ id, name, kind, engine, made, route, kept, yours, experiment, function }). */
    sounds: () => soundList().map(({ entry, ...s }) => ({ ...s, kept: Boolean(entry), function: functionFor(s) })),
    choose,
    /** The library changed elsewhere (another piece kept a sound): list it again. */
    async refreshLibrary() { kept = await listKept(); fillChooser(); },
    /** The sound playing now. */
    current: () => current,
    /** A file, as Open a sound file takes it (what the shell's dialog or a drop gives). */
    openSoundFile,
    frame,
  };
}
