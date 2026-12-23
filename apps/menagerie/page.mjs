// SPDX-License-Identifier: CC0-1.0
// Menagerie's page: play any engine, see its settings, morph, breed, drift, and model a recording.
// startPage() runs it. In the browser (page.js) the sound is an AudioWorklet (worklet.js), the slow work a module
// Worker (work.js) and files the browser's own; the plugin and the app (plugins/menagerie-dpf/page/main.mjs) give it
// their own: the C++ engines through the shell, the same worker built in, and the shell's dialogs.
import { ENGINES, getEngine } from "../../packages/menagerie/src/engines/index.js";
import { fill, toUnit, fromUnit } from "../../packages/menagerie/src/engine.js";
import { makePreset, inherit } from "../../packages/menagerie/src/preset.js";
import { describe } from "../../packages/menagerie/src/words.js";
import { mutate, nextGeneration } from "../../packages/menagerie/src/evolve.js";
import { stateAt } from "../../packages/menagerie/src/morph.js";
import { playFor, normalizePlay, normalizeRig } from "../../packages/menagerie/src/play.js";
import { TUNINGS, builtinTuning, scalaTuning } from "../../packages/menagerie/src/tunings.js";

const $ = (id) => document.getElementById(id);
let ac = null, port = null, worker = null, chosenAudio = null;
let current = makePreset({ engine: "fm", params: getEngine("fm").presets.Bell, name: "FM: Bell" });
let A = null, B = null, plan = null, family = [], octave = 0;
// the controller's settings (kept in the browser; in the plugin, with the host's project) and the tuning
let rig = normalizeRig(stored("menagerie.rig")), tuning = { id: "edo12", name: TUNINGS[0].name, pitches: null }, followMts = true;
function stored(key) { try { return JSON.parse(localStorage.getItem(key) ?? "null") ?? {}; } catch { return {}; } }
function store(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* the plugin's page keeps nothing here */ } }

// ── Where the sound, the slow work and files come from ────────────────────────
const browser = {
  /** The sound: worklet.js's messages in, its answers to onMessage. */
  async connect(onMessage) {
    ac = new AudioContext();
    await ac.audioWorklet.addModule(new URL("./worklet.js", import.meta.url));
    const node = new AudioWorkletNode(ac, "menagerie-voice", { outputChannelCount: [2] });
    node.connect(ac.destination);
    node.port.onmessage = (e) => onMessage(e.data);
    return { post: (m) => post(m) };
  },
  worker: () => new Worker(new URL("./work.js", import.meta.url), { type: "module" }),
  saveText(name, text) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
    a.download = name; a.click();
  },
  pickFile: null, // the page's own file inputs
  midi: true,     // WebMIDI; a plugin hears its host's MIDI instead
};
let env = browser, starting = null;

// ── Sound ───────────────────────────────────────────────────────────────────
function start() {
  starting ??= (async () => {
    port = await env.connect((m) => {
      if (m.t !== undefined) { $("morphT").value = m.t; showT(); }
      if (m.params) load(makePreset({ engine: current.engine, params: m.params, name: `${current.name.replace(/ \(wandered\)$/, "")} (wandered)`, ...inherit([current]), assets: current.assets, play: current.play, lineage: { op: "drifted", parents: [current.id] } }));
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

// ── Choosing a sound ────────────────────────────────────────────────────────
function fillEngines() {
  $("engine").innerHTML = ENGINES.map((e) => `<option value="${e.id}">${e.name}</option>`).join("");
  $("engine").value = current.engine;
  fillPresets();
}
function fillPresets() {
  const e = getEngine($("engine").value);
  $("preset").innerHTML = `<option value="">(defaults)</option>` + Object.keys(e.presets).map((k) => `<option>${k}</option>`).join("");
}
function load(preset) {
  current = { ...preset, play: playFor(preset) }; plan = null;
  $("engine").value = preset.engine; fillPresets();
  drawSettings(); words(); showPlay(current.play); send();
}
$("engine").onchange = () => { const e = getEngine($("engine").value); load(makePreset({ engine: e.id, params: {}, name: `${e.name}: defaults` })); };
$("preset").onchange = () => { const e = getEngine($("engine").value), k = $("preset").value; load(makePreset({ engine: e.id, params: e.presets[k] ?? {}, name: `${e.name}: ${k || "defaults"}` })); };

function words() {
  const d = describe(current);
  $("about").innerHTML = `<b>${current.name}</b>. ${d.engine}<br>${d.standouts.length ? `Stands out: ${d.standouts.join("; ")}. ` : ""}${d.fit ? `Match: ${d.fit}. ` : ""}<span class="route-${current.route}">${d.route}</span>.<br><i>${d.lesson}</i>`;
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
        lab.innerHTML = `${q.label}<select data-id="${q.id}">${q.choices.map((c, i) => `<option value="${i + q.min}">${c}</option>`).join("")}</select>`;
        lab.querySelector("select").value = String(p[q.id]);
      } else {
        lab.innerHTML = `${q.label} <input type="range" data-id="${q.id}" min="0" max="1" step="0.001" value="${toUnit(q, p[q.id])}" aria-valuetext="${fmt(p[q.id])}">${q.ends ? `<small>${q.ends[0]} · ${q.ends[1]}</small>` : ""}`;
      }
      grid.append(lab);
    }
  }
  box.oninput = (ev) => {
    const id = ev.target.dataset.id; if (!id) return;
    const q = e.params.find((x) => x.id === id);
    const v = ev.target.tagName === "SELECT" ? Number(ev.target.value) : fromUnit(q, Number(ev.target.value));
    if (ev.target.tagName !== "SELECT") ev.target.setAttribute("aria-valuetext", fmt(v));
    current = { ...current, params: { ...current.params, [id]: v }, lineage: { op: "edited", parents: [current.id] } };
    post({ params: fill(e, current.params) });
  };
  box.onchange = () => words();
}
const fmt = (v) => (Math.abs(v) >= 100 ? v.toFixed(0) : Math.abs(v) >= 1 ? v.toFixed(2) : v.toFixed(3));

// ── How it plays: the patch's play settings, the controller's, the tuning ────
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
$("playControls").oninput = $("playControls").onchange = () => {
  current = { ...current, play: readPlay() }; playWords(current.play);
  post({ play: current.play });
};
function showRig() { $("rMpe").checked = rig.mpe; $("rBend").value = rig.bend; $("rMemberBend").value = rig.memberBend; $("rBreath").value = rig.breath; $("rMemberBend").disabled = !rig.mpe; }
for (const id of ["rMpe", "rBend", "rMemberBend", "rBreath"]) $(id).onchange = () => {
  rig = normalizeRig({ mpe: $("rMpe").checked, bend: Number($("rBend").value), memberBend: Number($("rMemberBend").value), breath: $("rBreath").value });
  showRig(); store("menagerie.rig", rig); post({ rig });
};
function fillTunings() {
  $("tuning").innerHTML = TUNINGS.map((t) => `<option value="${t.id}">${t.name}</option>`).join("") + (tuning.id === "scala" ? `<option value="scala">${escapeHtml(tuning.name)}</option>` : "");
  $("tuning").value = tuning.id;
}
const escapeHtml = (x) => String(x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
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
  if (e.repeat || e.metaKey || e.ctrlKey || typing(document.activeElement)) return;
  const k = e.key.toLowerCase();
  if (k === "z") { octave = Math.max(-3, octave - 1); return; }
  if (k === "x") { octave = Math.min(3, octave + 1); return; }
  if (k in KEYMAP) { start(); midi([0x90, 60 + octave * 12 + KEYMAP[k], 100]); }
});
window.addEventListener("keyup", (e) => { const k = e.key.toLowerCase(); if (k in KEYMAP) midi([0x80, 60 + octave * 12 + KEYMAP[k], 0]); });

async function connectMidi() {
  if (!navigator.requestMIDIAccess) { $("midiStatus").textContent = "No MIDI in this browser (Brave or another Chromium browser has it)."; return; }
  try {
    const access = await navigator.requestMIDIAccess();
    const hook = () => { const ins = [...access.inputs.values()]; for (const i of ins) i.onmidimessage = (m) => midi(Array.from(m.data)); $("midiStatus").textContent = ins.length ? `MIDI from: ${ins.map((i) => i.name).join(", ")}` : "No MIDI input found yet."; };
    access.onstatechange = hook; hook();
  } catch { $("midiStatus").textContent = "MIDI wasn't allowed; the keys here still play."; }
}

$("start").onclick = start;
$("panic").onclick = () => post({ stop: true });
const PHRASE = [0, 4, 7, 12, 7, 4, 0].map((d, i) => [{ t: i * 0.3, midi: [0x90, 60 + d, 80 + i * 5] }, { t: i * 0.3 + 0.26, midi: [0x80, 60 + d, 0] }]).flat()
  .concat([{ t: 2.2, midi: [0x90, 48, 90] }, { t: 2.2, midi: [0x90, 64, 80] }, { t: 2.2, midi: [0x90, 67, 80] }, { t: 3.8, midi: [0x80, 48, 0] }, { t: 3.8, midi: [0x80, 64, 0] }, { t: 3.8, midi: [0x80, 67, 0] }]);
$("phrase").onclick = async () => { await start(); post({ schedule: PHRASE }); };
for (const id of ["drift", "driftWidth", "driftRate"]) $(id).onchange = () => post({ drift: $("drift").checked ? driftOpts() : null });
$("keepDrift").onclick = () => post({ report: true }); // the worklet answers with where the sound has wandered to

// ── Save and open ───────────────────────────────────────────────────────────
$("save").onclick = () => {
  const p = makePreset({ ...current, params: current.params, sources: current.sources, lineage: current.lineage });
  const keep = p.assets?.samples ? { ...p, assets: { ...p.assets, samples: p.assets.samples.map(({ data, ...z }) => z) } } : p;
  env.saveText(`${p.name.replace(/[^\w -]+/g, "").trim() || "preset"}.preset.json`, JSON.stringify(keep, null, 2));
};
const openPreset = async (f) => { const x = JSON.parse(await f.text()); load(makePreset(x.payload ?? x)); };
$("open").onchange = () => { const f = $("open").files[0]; if (f) openPreset(f); };
// where the shell has its own dialogs, the file inputs ask it instead
$("open").onclick = (e) => { if (env.pickFile) { e.preventDefault(); env.pickFile("*.json", openPreset); } };
$("audio").onclick = (e) => { if (env.pickFile) { e.preventDefault(); env.pickFile("*.wav;*.aif;*.aiff;*.flac;*.m4a;*.mp3;*.ogg;*.caf", (f) => { chosenAudio = f; $("matchStatus").textContent = `Chosen: ${f.name}`; }); } };
$("audio").onchange = () => { chosenAudio = null; };

// ── Morph ───────────────────────────────────────────────────────────────────
$("keepA").onclick = () => { A = { ...current, params: fill(getEngine(current.engine), current.params) }; $("nameA").textContent = `A: ${A.name}`; };
$("keepB").onclick = () => { B = { ...current, params: fill(getEngine(current.engine), current.params) }; $("nameB").textContent = `B: ${B.name}`; };
function showT() { $("morphOut").textContent = `${Math.round($("morphT").value * 100)}%`; }
$("buildMorph").onclick = async () => {
  if (!A || !B) { $("morphStatus").textContent = "Keep a sound as A and another as B first."; return; }
  await start();
  const ready = (p) => { plan = p; $("morphT").disabled = $("holdChord").disabled = $("morphToPlay").disabled = false; post({ plan, t: Number($("morphT").value) }); };
  if (A.engine === B.engine) { ready({ kind: "glide", a: A, b: B }); $("morphStatus").textContent = `A glide on ${getEngine(A.engine).name}. Move the slider or the mod wheel.`; return; }
  $("morphStatus").textContent = `Teaching ${getEngine(B.engine).name} to sound like ${A.name}…`;
  useWorker((m) => {
    if (m.step) $("morphStatus").textContent = `Teaching ${getEngine(B.engine).name} to sound like ${A.name}: ${m.step.evals} tries, closest ${m.step.best.toFixed(1)}`;
    if (m.bridge) { ready({ kind: "bridge", a: A, bridge: m.bridge, b: B }); $("morphStatus").textContent = `Bridge ready: ${describe(m.bridge).fit}. The first half crossfades A into its look-alike on ${getEngine(B.engine).name}; the second half glides to B.`; return true; }
    if (m.error) { $("morphStatus").textContent = m.error; return true; }
  }).postMessage({ bridge: { from: A, to: B.engine, budget: 40 } });
};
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

// ── Breed ───────────────────────────────────────────────────────────────────
function drawFamily() {
  $("cards").innerHTML = "";
  $("nextGen").disabled = family.length < 2;
  family.forEach((f, i) => {
    const c = document.createElement("div"); c.className = "card";
    const d = describe(f.preset);
    c.innerHTML = `<p><b>${f.preset.name}</b></p><p class="note">${getEngine(f.preset.engine).name} · ${f.preset.lineage?.op ?? "made"}</p><p class="note">${d.standouts.slice(0, 2).join("; ")}</p>
      <div class="row"><button data-play>Play</button><button data-use>Use</button></div>
      <div class="row stars" role="group" aria-label="Stars for ${f.preset.name}">${[1, 2, 3, 4, 5].map((s) => `<button data-star="${s}" aria-pressed="${f.stars === s}" aria-label="${s} star${s > 1 ? "s" : ""}">${s}★</button>`).join("")}</div>`;
    c.querySelector("[data-play]").onclick = async () => { await start(); current = f.preset; send(); post({ schedule: PHRASE }); };
    c.querySelector("[data-use]").onclick = () => load(f.preset);
    c.querySelectorAll("[data-star]").forEach((b) => { b.onclick = () => { f.stars = Number(b.dataset.star); drawFamily(); }; });
    $("cards").append(c);
  });
}
$("family").onclick = () => {
  const base = { ...current, params: fill(getEngine(current.engine), current.params) };
  family = [{ preset: base }, ...Array.from({ length: 5 }, (_, i) => ({ preset: mutate(base, { amount: 0.06 + i * 0.03 }) }))];
  drawFamily();
};
$("addToFamily").onclick = () => { family.push({ preset: { ...current, params: fill(getEngine(current.engine), current.params) } }); drawFamily(); };
$("nextGen").onclick = () => {
  // parents on different engines breed only after a bridge; on the page, keep it quick: same-engine breeding, others mutate
  const gen = nextGeneration(family, { size: 6, keep: 2, seed: (Date.now() & 0xffff) });
  family = gen.map((p) => ({ preset: p })); drawFamily();
};

// ── Model a recording ───────────────────────────────────────────────────────
function useWorker(onMessage) {
  worker?.terminate();
  worker = env.worker();
  worker.onmessage = (e) => { if (onMessage(e.data)) { worker.terminate(); worker = null; } };
  return worker;
}
$("match").onclick = async () => {
  const f = chosenAudio ?? $("audio").files[0];
  if (!f) { $("matchStatus").textContent = "Choose a recording first."; return; }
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
      $("matchStatus").textContent = `Closest engines, closest first. ${m.glimpsed.length ? `Only glimpsed: ${m.glimpsed.map((g) => `${getEngine(g.engine).name} ${g.distance.toFixed(1)}`).join(", ")}.` : ""}`;
      for (const p of m.matched) {
        const c = document.createElement("div"); c.className = "card"; const d = describe(p);
        c.innerHTML = `<p><b>${getEngine(p.engine).name}</b>: ${d.fit}</p><p class="note">${d.standouts.join("; ")}</p><p class="note route-${p.route}">${d.route}</p><div class="row"><button data-use>Use</button><button data-fam>Add to the family</button></div>`;
        c.querySelector("[data-use]").onclick = () => load(p);
        c.querySelector("[data-fam]").onclick = () => { family.push({ preset: p }); drawFamily(); };
        $("matches").append(c);
      }
      return true;
    }
  }).postMessage({ match: { samples: mono, sampleRate: buf.sampleRate, note: $("note").value === "" ? null : Number($("note").value), label: f.name.replace(/\.[^.]+$/, ""), sources, budget } });
};

/**
 * Run the page. what: { connect, worker, saveText, pickFile, midi } to replace the browser's (see `browser`).
 * Returns what a shell needs to bring a session back: load(preset), drift(opts | null) and morph(plan, t).
 */
export function startPage(what = {}) {
  env = { ...browser, ...what };
  fillEngines(); drawSettings(); drawKeys(); words();
  current = { ...current, play: playFor(current) }; showPlay(current.play); showRig(); fillTunings(); tuningWords();
  return {
    load: (preset) => load(makePreset(preset)),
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
    async morph(p, t = 0) {
      A = p.a; B = p.b; plan = p;
      $("nameA").textContent = `A: ${A.name}`; $("nameB").textContent = `B: ${B.name}`;
      $("morphT").value = t; showT();
      $("morphT").disabled = $("holdChord").disabled = $("morphToPlay").disabled = false;
      await start(); post({ plan, t });
    },
    start,
  };
}
