// SPDX-License-Identifier: CC0-1.0
// Menagerie's page: a synth you play first. It opens on a good sound, with its name and the few settings that change
// it most on the stage; every setting, how it plays, Morph, Breed and making a sound from a recording are one step
// away, each starting from the sound you're playing. Keep puts the sound in your library; Undo and Redo walk back
// through every change and every sound you chose. A recorded take can play through any sound, and keeps its place
// when you switch.
//
// startPage() runs it. In the browser (page.js) the sound is an AudioWorklet (worklet.js), the slow work a module
// Worker (work.js), files and the library the browser's own; the plugin and the app (plugins/menagerie-dpf/page/
// main.mjs) give it their own: the C++ engines through the shell, the same worker built in, the shell's dialogs and
// the suite library folder.
//
// Choosing a sound: until the suite's shared Sounds browser is ready, the bar's Sound menu lists every sound by kind.
// The browser plugs in through what startPage returns: sounds() lists them, choose(id) plays one.
import { getEngine } from "../../packages/menagerie/src/engines/index.js";
import { fill, toUnit, fromUnit } from "../../packages/menagerie/src/engine.js";
import { makePreset, inherit, wrapPreset, unwrapPreset } from "../../packages/menagerie/src/preset.js";
import { describe } from "../../packages/menagerie/src/words.js";
import { mutate, nextGeneration } from "../../packages/menagerie/src/evolve.js";
import { stateAt } from "../../packages/menagerie/src/morph.js";
import { playFor, normalizePlay, normalizeRig } from "../../packages/menagerie/src/play.js";
import { TUNINGS, builtinTuning, scalaTuning } from "../../packages/menagerie/src/tunings.js";
import { builtinSounds, mainControls, SOUND_KINDS, KIND_BY_PRESET, FIRST_SOUND, soundId } from "../../packages/menagerie/src/sounds.js";
import { readSmf, thinTake, TakeCursor } from "../../packages/menagerie/src/takes.js";
import { TAKES } from "./takes.js";

const $ = (id) => document.getElementById(id);
const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
let ac = null, port = null, worker = null, chosenAudio = null;
let current = null, chosen = null;                // the sound playing, and as it was when chosen (for the unsaved mark)
let past = [], future = [];                        // undo and redo: whole sounds
let plan = null, family = [], familyId = null, generation = 0, octave = 0;
// the controller's settings (kept in the browser; in the plugin, with the host's project) and the tuning
let rig = normalizeRig(stored("menagerie.rig")), tuning = { id: "edo12", name: TUNINGS[0].name, pitches: null }, followMts = true;
function stored(key, fallback = {}) { try { return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback; } catch { return fallback; } }
function store(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* the plugin's page may keep nothing here */ } }

// ── Where the sound, the slow work, files and the library come from ─────────
const KEPT = "menagerie.kept";
const browser = {
  /** The sound: worklet.js's messages in, its answers to onMessage. */
  async connect(onMessage) {
    ac = new AudioContext();
    await ac.audioWorklet.addModule(new URL("./worklet.js", import.meta.url));
    const node = new AudioWorkletNode(ac, "menagerie-voice", { outputChannelCount: [2] });
    node.connect(ac.destination);
    node.port.onmessage = (e) => onMessage(e.data);
    return { post: (m) => node.port.postMessage(m) };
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
    async list() { return stored(KEPT, []).map((item) => ({ id: item.id, title: item.title, facets: item.facets, item })); },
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
      if (m.params) load(makePreset({ engine: current.engine, params: m.params, name: `${baseName(current.name)} (wandered)`, ...inherit([current]), assets: current.assets, play: current.play, lineage: { op: "drifted", parents: [current.id] } }));
    });
    $("start").textContent = "Sound on"; $("start").disabled = true;
    post({ rig });
    post({ tuning: { name: tuning.pitches ? tuning.name : "", pitches: tuning.pitches, followMts } });
    send();
    if (env.midi) connectMidi();
  })();
  return starting;
}
const post = (m) => port?.post(m);
function send(extra = {}) { post({ preset: current, drift: $("drift").checked ? driftOpts() : null, ...extra }); }
const driftOpts = () => ({ width: Number($("driftWidth").value), rate: Number($("driftRate").value) });
const midi = (d) => post({ midi: d });
const baseName = (n) => String(n).replace(/ \((wandered|edited)\)$/, "");

// ── The sounds to choose from ───────────────────────────────────────────────
const BUILTIN = builtinSounds();
let kept = [];   // [{ id, title, facets, … }] from the library, as env.library.list() gives them
function soundList() {
  const yours = kept.map((k) => ({ id: `kept:${k.id}`, name: k.title, kind: k.facets?.kind || "Yours", engine: k.facets?.engine, made: k.facets?.made ?? "kept", route: k.facets?.route ?? "private", entry: k }));
  return [...yours, ...BUILTIN];
}
function fillChooser() {
  const groups = new Map();
  for (const s of soundList()) { const g = s.entry ? "Yours" : s.kind; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(s); }
  const opt = (s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`;
  const html = ["Yours", ...SOUND_KINDS].filter((g) => groups.has(g)).map((g) => `<optgroup label="${esc(g)}">${groups.get(g).map(opt).join("")}</optgroup>`).join("");
  for (const id of ["sound", "morphTarget", "breedWith"]) $(id).innerHTML = (id === "sound" ? "" : `<option value="">Choose a sound</option>`) + html;
  showChosenInMenu();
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
    const p = unwrapPreset(await env.library.load(s.entry));
    return p ? { ...makePreset(p), soundId: s.id } : null;
  }
  const e = getEngine(s.engine);
  return { ...makePreset({ engine: e.id, params: e.presets[s.preset], name: s.name, id: s.id }), soundId: s.id };
}
async function choose(id) {
  const p = await presetFor(id);
  if (p) { load(p); start(); }
}
function step(by) {
  const list = soundList(), i = list.findIndex((s) => s.id === current?.soundId);
  const j = i < 0 ? (by > 0 ? 0 : list.length - 1) : (i + by + list.length) % list.length;
  choose(list[j].id);
}

/** Play a sound. Undo can bring back what played before. */
function load(preset, { record = true } = {}) {
  commitEdit(false);
  if (record && current) { past.push(current); future = []; if (past.length > 100) past.shift(); }
  current = { ...preset, play: playFor(preset) };
  chosen = current;
  plan = null; $("morphStrip").hidden = true;
  drawAll(); take ? reTake() : send();
  env.last?.set(current);
}
function drawAll() {
  drawStage(); drawSettings(); words(); showPlay(current.play); showChosenInMenu(); undoButtons();
  $("morphFrom").textContent = current.name;
}
function kindOf(p) {
  if (p.soundId?.startsWith("builtin:")) return KIND_BY_PRESET[p.soundId.slice(8)] ?? "";
  return p.kind ?? "";
}
function drawStage() {
  const e = getEngine(current.engine), d = describe(current);
  $("soundName").textContent = current.name;
  const made = current.lineage?.op && current.lineage.op !== "made" ? current.lineage.op : null;
  $("soundMeta").innerHTML = [kindOf(current), e.name, made, current.play.mode !== "poly" ? current.play.mode : null, d.fit ? `match: ${d.fit}` : null]
    .filter(Boolean).map(esc).join(" · ") + ` · <span class="route-${esc(current.route)}">${current.route === "open" ? "open (CC0)" : "private"}</span>`;
  markUnsaved();
  drawMacros();
}
const markUnsaved = () => { $("unsaved").hidden = !chosen || chosen === current; };

// the few settings that change the sound most, with the engine's own words for their two ends
function drawMacros() {
  const e = getEngine(current.engine), p = fill(e, current.params);
  $("macros").innerHTML = mainControls(e.id).map((q) => `
    <label class="macro"><b>${esc(q.label)}</b>
      <input type="range" data-id="${esc(q.id)}" min="0" max="1" step="0.001" value="${toUnit(q, p[q.id])}" aria-valuetext="${esc(fmt(p[q.id]))}">
      ${q.ends ? `<span class="ends" aria-hidden="true"><span>${esc(q.ends[0])}</span><span>${esc(q.ends[1])}</span></span>` : ""}</label>`).join("");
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
  markUnsaved(); undoButtons();
}
function commitEdit(remember = true) {
  if (!editFrom) return;
  past.push(editFrom); future = []; if (past.length > 100) past.shift();
  editFrom = null;
  if (remember) { undoButtons(); words(); env.last?.set(current); }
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
function drawKeys() {
  const box = $("keys"); box.innerHTML = "";
  for (let n = 48; n <= 72; n++) {
    const b = document.createElement("button"), black = [1, 3, 6, 8, 10].includes(n % 12);
    b.className = black ? "black" : ""; b.dataset.n = n;
    b.setAttribute("aria-label", `${["C", "C sharp", "D", "E flat", "E", "F", "F sharp", "G", "A flat", "A", "B flat", "B"][n % 12]} ${Math.floor(n / 12) - 1}`);
    const on = () => { start(); midi([0x90, n, 100]); b.classList.add("down"); };
    const off = () => { midi([0x80, n, 0]); b.classList.remove("down"); };
    b.onpointerdown = on; b.onpointerup = off; b.onpointerleave = (e) => { if (e.buttons) off(); };
    b.onkeydown = (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); on(); } };
    b.onkeyup = (e) => { if (e.key === " " || e.key === "Enter") off(); };
    box.append(b);
  }
}
const typing = (el) => el && (el.tagName === "INPUT" && el.type !== "range" && el.type !== "checkbox" || el.tagName === "SELECT" || el.tagName === "TEXTAREA");
window.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && !typing(document.activeElement)) { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || typing(document.activeElement)) return;
  const k = e.key.toLowerCase();
  if (k === "z") { octave = Math.max(-3, octave - 1); return; }
  if (k === "x") { octave = Math.min(3, octave + 1); return; }
  if (k in KEYMAP) { start(); midi([0x90, 60 + octave * 12 + KEYMAP[k], 100]); }
});
window.addEventListener("keyup", (e) => { const k = e.key.toLowerCase(); if (k in KEYMAP && !e.metaKey && !e.ctrlKey) midi([0x80, 60 + octave * 12 + KEYMAP[k], 0]); });

async function connectMidi() {
  if (!navigator.requestMIDIAccess) { $("midiStatus").textContent = "This browser has no MIDI (Brave or another Chromium browser has it)."; return; }
  try {
    const access = await navigator.requestMIDIAccess();
    const hook = () => { const ins = [...access.inputs.values()]; for (const i of ins) i.onmidimessage = (m) => midi(Array.from(m.data)); $("midiStatus").textContent = ins.length ? `MIDI from: ${ins.map((i) => i.name).join(", ")}.` : "No MIDI input found yet."; };
    access.onstatechange = hook; hook();
  } catch { $("midiStatus").textContent = "MIDI wasn't allowed; the keys here still play."; }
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
$("keepDrift").onclick = () => post({ report: true }); // the worklet answers with where the sound has wandered to

// ── The tabs: one step away ─────────────────────────────────────────────────
const TABS = [...document.querySelectorAll('[role="tab"]')];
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

// ── Keep: into the library ──────────────────────────────────────────────────
const stripRecordings = (p) => (p?.assets?.samples ? { ...p, assets: { ...p.assets, samples: p.assets.samples.map(({ data, ...z }) => z) } } : p);
function itemFor(p, { facets = {}, tags = [] } = {}) {
  // a built-in or kept sound, changed, is a new sound: it gets its own id
  const fresh = !p.id || String(p.id).startsWith("builtin:") || p.soundId === `kept:${p.id}`;
  const preset = stripRecordings(makePreset({ ...p, id: fresh ? undefined : p.id }));
  const kind = kindOf(p);
  return wrapPreset({ ...preset, name: p.name }, { facets: { ...(kind ? { kind } : {}), ...facets }, tags });
}
async function keepPreset(p, opts) {
  const item = itemFor(p, opts);
  const res = await env.library.save(item);
  if (!res?.ok) throw new Error(res?.error || "the library didn't take it");
  kept = await listKept();
  return item;
}
$("keep").onclick = async () => {
  commitEdit();
  if (current === chosen && current.soundId?.startsWith("kept:")) { $("keptStatus").textContent = "Already in your library, unchanged."; return; }
  try {
    const item = await keepPreset(current);
    current = { ...current, id: item.id, soundId: `kept:${item.id}` }; chosen = current;
    fillChooser(); markUnsaved();
    $("keptStatus").textContent = `Kept in your library as ${item.title}.`;
  } catch (e) { $("keptStatus").textContent = `Not kept: ${e.message}.`; }
};
async function listKept() { try { return await env.library.list(); } catch { return []; } }

// ── Save and open as files ──────────────────────────────────────────────────
$("save").onclick = () => {
  const p = stripRecordings(makePreset({ ...current, params: current.params, sources: current.sources, lineage: current.lineage }));
  env.saveText(`${p.name.replace(/[^\w -]+/g, "").trim() || "sound"}.preset.json`, JSON.stringify(p, null, 2));
};
const openPreset = async (f) => { const p = unwrapPreset(JSON.parse(await f.text())); if (p) { load(makePreset(p)); start(); } };
$("open").onchange = () => { const f = $("open").files[0]; if (f) openPreset(f); };
// where the shell has its own dialogs, the file inputs ask it instead
$("open").onclick = (e) => { if (env.pickFile) { e.preventDefault(); env.pickFile("*.json", openPreset); } };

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
  $("takeStatus").textContent = ended ? `${take.title} played to the end.` : "";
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
const openTake = async (f) => {
  try {
    const events = thinTake(readSmf(new Uint8Array(await f.arrayBuffer())), 8);
    if (!events.some((e) => (e.midi[0] & 0xf0) === 0x90)) throw new Error("it has no notes");
    const id = `file:${f.name}`;
    takes.unshift({ id, title: f.name.replace(/\.midi?$/i, ""), about: "your file", events });
    fillTakes(); $("take").value = id; playTake();
  } catch (e) { $("takeStatus").textContent = `That file didn't play as a take: ${e.message}.`; }
};
$("takeFile").onchange = () => { const f = $("takeFile").files[0]; if (f) openTake(f); };
$("takeFile").onclick = (e) => { if (env.pickFile) { e.preventDefault(); env.pickFile("*.mid;*.midi", openTake); } };

// ── Morph: from this sound to another ───────────────────────────────────────
function showT() { $("morphOut").textContent = `${Math.round($("morphT").value * 100)}%`; }
function showMorph(p, t) {
  plan = p;
  $("nameA").textContent = p.a.name; $("nameB").textContent = p.b.name;
  $("morphT").value = t; showT(); $("morphStrip").hidden = false;
  $("morphT").disabled = $("holdChord").disabled = $("morphToPlay").disabled = false;
}
$("morphTo").onclick = () => { showTab($("tab-morph")); $("morphTarget").focus(); };
async function buildMorph(targetId) {
  const target = await presetFor(targetId);
  if (!target) { $("morphStatus").textContent = "Choose the sound to morph to."; return; }
  await start();
  const A = { ...current, params: fill(getEngine(current.engine), current.params) };
  const B = { ...target, params: fill(getEngine(target.engine), target.params) };
  const ready = (p) => { showMorph(p, Number($("morphT").value)); post({ plan, t: Number($("morphT").value) }); };
  if (A.engine === B.engine) { ready({ kind: "glide", a: A, b: B }); $("morphStatus").textContent = `A glide on ${getEngine(A.engine).name}. Move the slider on the stage, or the mod wheel.`; return; }
  $("morphStatus").textContent = `Teaching ${getEngine(B.engine).name} to sound like ${A.name}…`;
  useWorker((m) => {
    if (m.step) $("morphStatus").textContent = `Teaching ${getEngine(B.engine).name} to sound like ${A.name}: ${m.step.evals} tries, closest ${m.step.best.toFixed(1)}`;
    if (m.bridge) { ready({ kind: "bridge", a: A, bridge: m.bridge, b: B }); $("morphStatus").textContent = `Ready: ${describe(m.bridge).fit}. The first half crossfades into its look-alike on ${getEngine(B.engine).name}; the second half glides to ${B.name}.`; return true; }
    if (m.error) { $("morphStatus").textContent = m.error; return true; }
  }).postMessage({ bridge: { from: A, to: B.engine, budget: 40 } });
}
$("buildMorph").onclick = () => buildMorph($("morphTarget").value);
$("morphTarget").onchange = () => { if ($("morphTarget").value) buildMorph($("morphTarget").value); };
$("morphT").oninput = () => { showT(); post({ t: Number($("morphT").value) }); };
let held = false;
$("holdChord").onclick = () => {
  held = !held; for (const n of [55, 60, 64]) midi(held ? [0x90, n, 90] : [0x80, n, 0]);
  $("holdChord").textContent = held ? "Let go of the chord" : "Hold a chord";
};
$("morphToPlay").onclick = () => {
  const st = stateAt(plan, Number($("morphT").value)), main = st.reduce((x, y) => (y.gain > x.gain ? y : x));
  load(makePreset({ engine: main.engine, params: main.params, name: `${plan.a.name} → ${plan.b.name} ${Math.round($("morphT").value * 100)}%`, ...inherit([plan.a, plan.b]), lineage: { op: "morphed", parents: [plan.a.id, plan.b.id], amount: Number($("morphT").value) } }));
};
$("stopMorph").onclick = () => { plan = null; $("morphStrip").hidden = true; send(); };

// ── Breed: a family from this sound ─────────────────────────────────────────
const newFamilyId = () => globalThis.crypto?.randomUUID?.() ?? `fam-${Date.now().toString(36)}`;
function drawFamily() {
  $("cards").innerHTML = "";
  $("nextGen").disabled = family.length < 2;
  $("keepFamily").disabled = family.length === 0;
  family.forEach((f) => {
    const c = document.createElement("div"); c.className = "card";
    const d = describe(f.preset);
    c.innerHTML = `<p><b>${esc(f.preset.name)}</b></p><p class="note">${esc(getEngine(f.preset.engine).name)} · ${esc(f.preset.lineage?.op ?? "made")}</p><p class="note">${esc(d.standouts.slice(0, 2).join("; "))}</p>
      <div class="row"><button data-play>Hear it</button><button data-use>Play it</button></div>
      <div class="row stars" role="group" aria-label="Stars for ${esc(f.preset.name)}">${[1, 2, 3, 4, 5].map((s) => `<button data-star="${s}" aria-pressed="${f.stars === s}" aria-label="${s} star${s > 1 ? "s" : ""}">${s}★</button>`).join("")}</div>`;
    c.querySelector("[data-play]").onclick = async () => { await start(); post({ preset: f.preset, drift: null }); post({ schedule: PHRASE }); };
    c.querySelector("[data-use]").onclick = () => load(f.preset);
    c.querySelectorAll("[data-star]").forEach((b) => { b.onclick = () => { f.stars = Number(b.dataset.star); drawFamily(); }; });
    $("cards").append(c);
  });
}
function startFamily() {
  const base = { ...current, params: fill(getEngine(current.engine), current.params) };
  familyId = newFamilyId(); generation = 0;
  family = [{ preset: base }, ...Array.from({ length: 5 }, (_, i) => ({ preset: mutate(base, { amount: 0.06 + i * 0.03 }) }))];
  $("familyStatus").textContent = `A family from ${current.name}: rate them, then ask for the next generation.`;
  drawFamily();
}
$("family").onclick = startFamily;
$("breedFrom").onclick = () => { startFamily(); showTab($("tab-breed")); };
$("addToFamily").onclick = () => { familyId ??= newFamilyId(); family.push({ preset: { ...current, params: fill(getEngine(current.engine), current.params) } }); drawFamily(); };
$("breedWith").onchange = async () => {
  const p = await presetFor($("breedWith").value); $("breedWith").value = "";
  if (!p) return;
  familyId ??= newFamilyId();
  family.push({ preset: { ...p, params: fill(getEngine(p.engine), p.params) } });
  $("familyStatus").textContent = `${p.name} joined the family.${p.engine !== current.engine ? " Parents on different engines don't cross; each mutates on its own." : ""}`;
  drawFamily();
};
$("nextGen").onclick = () => {
  // parents on different engines breed only after a bridge; here, same-engine parents cross and the others mutate
  const gen = nextGeneration(family, { size: 6, keep: 2, seed: (Date.now() & 0xffff) });
  generation++;
  family = gen.map((p) => ({ preset: p })); drawFamily();
};
$("keepFamily").onclick = async () => {
  const name = `${baseName(family[0]?.preset.name ?? "Family")} family`;
  let n = 0;
  try {
    for (const f of family) {
      await keepPreset({ ...f.preset, name: `${baseName(f.preset.name)}${f.stars ? ` ${"★".repeat(f.stars)}` : ""}` }, { facets: { family: familyId, familyName: name, generation, ...(f.stars ? { rating: f.stars } : {}) }, tags: ["family"] });
      n++;
    }
    fillChooser();
    $("familyStatus").textContent = `Kept all ${n} in your library, together as "${name}".`;
  } catch (e) { $("familyStatus").textContent = `Kept ${n} of ${family.length}: ${e.message}.`; }
};

// ── From a recording: the way in for a sound you bring ──────────────────────
function useWorker(onMessage) {
  worker?.terminate();
  worker = env.worker();
  worker.onmessage = (e) => { if (onMessage(e.data)) { worker.terminate(); worker = null; } };
  return worker;
}
$("audio").onclick = (e) => { if (env.pickFile) { e.preventDefault(); env.pickFile("*.wav;*.aif;*.aiff;*.flac;*.m4a;*.mp3;*.ogg;*.caf", (f) => { chosenAudio = f; $("matchStatus").textContent = `Chosen: ${f.name}`; }); } };
$("audio").onchange = () => { chosenAudio = null; };
async function model(f) {
  if (!f) { $("matchStatus").textContent = "Choose a recording first."; return; }
  showTab($("tab-model"));
  const tmp = new OfflineAudioContext(1, 1, 44100), buf = await tmp.decodeAudioData(await f.arrayBuffer());
  const mono = new Float32Array(buf.length);
  for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < d.length; i++) mono[i] += d[i] / buf.numberOfChannels; }
  const open = $("isOpen").checked && $("srcEvidence").value.trim();
  const sources = [{ name: $("srcName").value.trim() || f.name, licence: open ? "CC0-1.0" : "NOASSERTION", evidence: open ? $("srcEvidence").value.trim() : undefined, route: open ? "open" : "private" }];
  if ($("isOpen").checked && !open) $("matchStatus").textContent = "Saying why you believe it's open is what makes it open; without that it stays private.";
  const budget = Number($("budget").value), engines = 14;
  $("matchProgress").hidden = false; $("matchProgress").value = 0; $("matches").innerHTML = "";
  let tries = 0;
  useWorker((m) => {
    if (m.note !== undefined) $("matchStatus").textContent = `Heard as MIDI note ${m.note.toFixed(1)}. Trying every engine…`;
    if (m.step) { tries++; $("matchProgress").value = Math.min(1, tries / (engines * 30 + 4 * budget)); }
    if (m.error) { $("matchStatus").textContent = m.error; $("matchProgress").hidden = true; return true; }
    if (m.matched) {
      $("matchProgress").hidden = true;
      $("matchStatus").textContent = `${m.matched.length} sounds from ${f.name}, closest first; the closest is playing.${m.glimpsed.length ? ` Only glimpsed: ${m.glimpsed.map((g) => `${getEngine(g.engine).name} ${g.distance.toFixed(1)}`).join(", ")}.` : ""}`;
      for (const p of m.matched) {
        const c = document.createElement("div"); c.className = "card"; const d = describe(p);
        c.innerHTML = `<p><b>${esc(getEngine(p.engine).name)}</b>: ${esc(d.fit)}</p><p class="note">${esc(d.standouts.join("; "))}</p><p class="note route-${esc(p.route)}">${esc(d.route)}</p>
          <div class="row"><button data-use>Play it</button><button data-keep>Keep</button><button data-fam>Breed from it</button></div>`;
        c.querySelector("[data-use]").onclick = () => { load(p); start(); };
        c.querySelector("[data-keep]").onclick = async (ev) => { try { const item = await keepPreset(p); fillChooser(); ev.target.textContent = "Kept"; ev.target.disabled = true; $("matchStatus").textContent = `Kept ${item.title} in your library.`; } catch (e) { $("matchStatus").textContent = `Not kept: ${e.message}.`; } };
        c.querySelector("[data-fam]").onclick = () => { load(p); startFamily(); showTab($("tab-breed")); };
        $("matches").append(c);
      }
      if (m.matched[0]) { load(m.matched[0]); start(); }
      return true;
    }
  }).postMessage({ match: { samples: mono, sampleRate: buf.sampleRate, note: $("note").value === "" ? null : Number($("note").value), label: f.name.replace(/\.[^.]+$/, ""), sources, budget } });
}
$("match").onclick = () => model(chosenAudio ?? $("audio").files[0]);
// a recording dropped anywhere becomes sounds; a sound file opens; a MIDI take plays
addEventListener("dragover", (e) => { if ([...(e.dataTransfer?.items ?? [])].some((i) => i.kind === "file")) { e.preventDefault(); document.body.classList.add("dragging"); } });
addEventListener("dragleave", (e) => { if (!e.relatedTarget) document.body.classList.remove("dragging"); });
addEventListener("drop", (e) => {
  const f = e.dataTransfer?.files?.[0]; document.body.classList.remove("dragging");
  if (!f) return;
  e.preventDefault();
  if (/\.json$/i.test(f.name)) openPreset(f);
  else if (/\.midi?$/i.test(f.name)) openTake(f);
  else { chosenAudio = f; model(f); }
});

/**
 * Run the page. what: { connect, worker, saveText, pickFile, midi, library, last } to replace the browser's (see
 * `browser`). Returns what a shell needs to bring a session back, and what a Sounds browser needs to plug in:
 * load(preset), rig, tuning, tuningState, drift(opts | null), morph(plan, t), start, sounds(), choose(id) and
 * refreshLibrary().
 */
export function startPage(what = {}) {
  env = { ...browser, ...what };
  drawKeys(); fillTakes(); fillTunings(); showRig(); tuningWords();
  const last = unwrapPreset(env.last?.get?.());
  const e = getEngine(FIRST_SOUND.engine), firstId = soundId(e.id, FIRST_SOUND.preset);
  load(last ? makePreset(last) : { ...makePreset({ engine: e.id, params: e.presets[FIRST_SOUND.preset], name: `${e.name}: ${FIRST_SOUND.preset}`, id: firstId }), soundId: firstId }, { record: false });
  fillChooser();
  listKept().then((k) => { kept = k; fillChooser(); });
  return {
    load: (preset) => load(makePreset(preset), { record: false }),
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
    drift(opts) {
      $("drift").checked = Boolean(opts);
      if (opts) { $("driftWidth").value = opts.width; $("driftRate").value = opts.rate; }
    },
    async morph(p, t = 0) { showMorph(p, t); await start(); post({ plan, t }); },
    start,
    /** Every sound there is to choose: yours first, then the built-in ones ({ id, name, kind, engine, made, route }). */
    sounds: () => soundList().map(({ entry, ...s }) => ({ ...s, kept: Boolean(entry) })),
    choose,
    /** The library changed elsewhere (another piece kept a sound): list it again. */
    async refreshLibrary() { kept = await listKept(); fillChooser(); },
    /** The sound playing now. */
    current: () => current,
  };
}
