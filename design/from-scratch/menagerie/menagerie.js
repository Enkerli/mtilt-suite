// SPDX-License-Identifier: CC0-1.0
/**
 * Menagerie, laid out from scratch as an instrument (design/from-scratch/README.md, "Menagerie").
 *
 * What a musicker meets: the sound's name in Vane's title pill, its four strongest settings as Vane's labelled
 * sliders, and the suite's pads (its hex grid, the set marked) where the piano used to be, ribbons and keys a choice away. The sound library sits beside it, grouped
 * by family, Clair first among the built-in families, Fieldwork studies playable as sounds. Morph and breed are
 * gone from here (the decisions list: they move to the sound lab); wander stays, because it is played.
 *
 * Real engines: the sound is packages/menagerie through apps/menagerie/worklet.js, played as MPE by the surface.
 */
import { mountPluginFrame } from "../../../packages/ui/components/plugin-frame.js";
import { createPitchGrid, minColumns } from "../../../packages/ui/components/pitch-grid.js";
import { getEngine } from "../../../packages/menagerie/src/engines/index.js";
import { makePreset } from "../../../packages/menagerie/src/preset.js";
import { builtinSounds, mainControls, FAMILIES, familyOf, studyPreset } from "../../../packages/menagerie/src/sounds.js";
import { playFor, normalizePlay } from "../../../packages/menagerie/src/play.js";
import { TUNINGS, builtinTuning } from "../../../packages/menagerie/src/tunings.js";
import { openVoice, createMpe, phraseEvents } from "../shared/audio.js";
import { createRibbons } from "../shared/ribbon.js";
import { createSlider } from "../shared/slider.js";
import { STUDIES } from "../shared/studies.js";
import { createSetPicker } from "../shared/set-picker.js";
import { makeSet, membersBetween, nearestInSet, pitchWords, PC_NAMES } from "../shared/set.js";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const DIMS = ["var(--ink-expr)", "var(--ink-pressure)", "var(--ink-slide)", "var(--ink-breath)"];
const YOURS_KEY = "fs.menagerie.yours";

const frame = mountPluginFrame({ app: "menagerie", idle: "Play the pads, or choose Ribbons and Tab to one." });
frame.setStatus({ input: "Touch and computer keys", output: "Sound starts at your first touch", clock: "Own" });

// ── the sounds ─────────────────────────────────────────────────────────────
const stored = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const kindWord = (s) => (s.engine === "clair" ? "Electric piano" : s.kind);
let yours = stored(YOURS_KEY, []);
function allSounds() {
  const built = builtinSounds().map((s) => ({ ...s, label: s.preset, family: familyOf(s), sub: `${s.engineName} · ${kindWord(s)}` }));
  const studies = STUDIES.map((x) => ({ id: `study:${x.file}`, label: x.name, engine: "study", engineName: "Fieldwork study", family: "Fieldwork studies", sub: "Learned from recordings", file: x.file }));
  const own = yours.map((p) => ({ id: `yours:${p.id}`, label: p.name, engine: p.engine, engineName: getEngine(p.engine).name, family: "Yours", sub: `${getEngine(p.engine).name} · saved here`, preset: p, kept: true }));
  return [...own, ...built, ...studies];
}
let sounds = allSounds();

let current = null;      // { sound, preset }
const history = [];
async function presetFor(s) {
  if (s.kept) return makePreset(s.preset);
  if (s.file) {
    const study = await (await fetch(new URL(`../../../packages/fieldwork/examples/${s.file}.study.json`, import.meta.url))).json();
    return studyPreset(study, { id: s.id });
  }
  const e = getEngine(s.engine);
  return makePreset({ engine: e.id, params: e.presets[s.preset], name: s.name, id: s.id });
}
async function choose(s, { record = true, audition = false } = {}) {
  if (record && current) history.push({ sound: current.sound, preset: structuredClone(current.preset) });
  const preset = await presetFor(s);
  current = { sound: s, preset };
  $("mz-undo").disabled = !history.length;
  paint();
  if (voice) { voice.load(preset, wanderOpts()); voice.play(normalizePlay(preset.play ?? playFor(preset))); }
  if (audition && voice) previewNote();
  frame.setCurrent({ label: s.label, detail: s.family, changed: false });
  $("mz-dot").hidden = true;
}

// ── the display, the knobs, all settings ───────────────────────────────────
function howWords(p) {
  const play = normalizePlay(p.play ?? playFor(p));
  const voices = play.mode === "poly" ? `chords, up to ${play.voices} notes` : play.mode === "mono" ? "one note at a time" : "one note, slurred";
  const breath = play.breathLevel >= 0.75 ? " · breath sets its loudness" : "";
  return `Plays ${voices}${breath}`;
}
function paint() {
  const { sound: s, preset: p } = current, e = getEngine(p.engine);
  $("mz-family").textContent = `${s.family} · ${e.name}${e.family ? `, ${e.family}` : ""}`;
  $("mz-name").textContent = s.label;
  $("mz-how").textContent = howWords(p);
  $("mz-engine").textContent = `${e.name}'s four strongest settings`;
  $("mz-engine-chip").textContent = e.name;
  // the four strongest settings: Vane's sliders, each in the colour of a dimension, with its own words for its ends
  shapeSliders.clear();
  const host = $("mz-knobs");
  host.replaceChildren();
  mainControls(p.engine).forEach((q, i) => {
    const cell = document.createElement("div");
    host.append(cell);
    shapeSliders.set(q.id, createSlider(cell, sliderOpts(q, p, DIMS[i % DIMS.length])));
  });
  // every setting, the same control, in the engine's groups
  allSliders.clear();
  const all = $("mz-all");
  all.replaceChildren();
  const main = new Set(mainControls(p.engine).map((q) => q.id));
  e.params.filter((q) => !q.choices && !main.has(q.id)).forEach((q) => {
    const cell = document.createElement("div");
    all.append(cell);
    allSliders.set(q.id, createSlider(cell, { ...sliderOpts(q, p, "var(--es-fg-2)"), compact: true }));
  });
  // how it plays
  const play = normalizePlay(p.play ?? playFor(p));
  document.querySelector(`#mz-pmode input[value="${play.mode}"]`).checked = true;
  playSliders.glide.update({ value: play.glide, default: play.glide });
  playSliders.pressTone.update({ value: play.pressTone, default: play.pressTone });
  playSliders.timbreTone.update({ value: play.timbreTone, default: play.timbreTone });
  listMarks();
}
const shapeSliders = new Map(), allSliders = new Map();
function sliderOpts(q, p, hue) {
  return {
    label: q.label ?? q.id, min: q.min, max: q.max, value: p.params[q.id], default: q.def, hue,
    curve: q.curve === "exp" ? "exp" : q.curve === "int" ? "int" : "lin", ends: q.ends ?? null, percent: !!q.ends,
    onChange: (v) => setParam(q.id, v),
  };
}
const fmt = (v) => (Math.abs(v) >= 100 ? Math.round(v) : Math.abs(v) >= 10 ? v.toFixed(1) : v.toFixed(2));
const pct = (v) => `${Math.round(v * 100)}%`;
let paramTimer = null;
function setParam(id, v, repaintAll = true) {
  if (current.preset.params[id] === v) return;
  if (!paramTimer) history.push({ sound: current.sound, preset: structuredClone(current.preset) });
  clearTimeout(paramTimer);
  paramTimer = setTimeout(() => { paramTimer = null; }, 600);
  current.preset.params[id] = v;
  voice?.params({ ...current.preset.params });
  $("mz-undo").disabled = false;
  frame.setCurrent({ label: current.sound.label, detail: current.sound.family, changed: true });
  $("mz-dot").hidden = false;
  if (repaintAll) { shapeSliders.get(id)?.update({ value: v }); allSliders.get(id)?.update({ value: v }); }
}
$("mz-undo").onclick = () => {
  const h = history.pop();
  if (!h) return;
  current = { sound: h.sound, preset: h.preset };
  paint();
  voice?.load(current.preset, wanderOpts());
  $("mz-undo").disabled = !history.length;
  frame.say(`Back to ${current.sound.label} as it was.`);
};

// ── the sound list ─────────────────────────────────────────────────────────
const famSel = $("mz-fam");
famSel.innerHTML += FAMILIES.map((f) => `<option>${esc(f)}</option>`).join("");
function renderList() {
  const q = $("mz-search").value.trim().toLowerCase(), fam = famSel.value;
  const shown = sounds.filter((s) => (!fam || s.family === fam) && (!q || `${s.label} ${s.sub} ${s.family}`.toLowerCase().includes(q)));
  const groups = FAMILIES.filter((f) => shown.some((s) => s.family === f));
  $("mz-list").innerHTML = groups.map((f) => `<h3 class="group-head" id="g-${f.replace(/\W/g, "")}">${esc(f)}</h3><ul class="list" aria-labelledby="g-${f.replace(/\W/g, "")}">${shown.filter((s) => s.family === f).map((s) => `<li><button type="button" class="list-row" data-id="${esc(s.id)}"><span>${esc(s.label)}</span>${s.breath ? '<span class="chip"><span class="dot" style="--c:var(--es-dim-breath)"></span> breath</span>' : "<span></span>"}<small>${esc(s.sub)}</small></button></li>`).join("")}</ul>`).join("") || `<p class="note">No sound matches “${esc(q)}”.</p>`;
  $("mz-count").textContent = `${shown.length} of ${sounds.length}`;
  listMarks();
}
function listMarks() {
  if (!current) return;
  for (const b of $("mz-list").querySelectorAll("button")) b.setAttribute("aria-current", String(b.dataset.id === current.sound.id));
}
$("mz-search").oninput = renderList;
famSel.onchange = renderList;
$("mz-list").addEventListener("click", (e) => { const b = e.target.closest("button[data-id]"); if (b) choose(sounds.find((s) => s.id === b.dataset.id), { audition: true }); });
$("mz-list").addEventListener("keydown", (e) => {
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
  const bs = [...$("mz-list").querySelectorAll("button")], i = bs.indexOf(document.activeElement);
  if (i < 0) return;
  e.preventDefault();
  const b = bs[Math.max(0, Math.min(bs.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))];
  b.focus();
  choose(sounds.find((s) => s.id === b.dataset.id), { audition: true });
});
const step = (d) => { const i = sounds.findIndex((s) => s.id === current.sound.id); choose(sounds[(i + d + sounds.length) % sounds.length], { audition: true }); };
$("mz-prev").onclick = () => step(-1);
$("mz-next").onclick = () => step(1);

// ── the voice (opened by the first touch, key or button) ───────────────────
let voice = null, mpe = null, opening = null;
const pending = [];
function ensureVoice() {
  if (voice) return Promise.resolve(voice);
  if (!opening) {
    opening = openVoice().then((v) => {
      voice = v; mpe = createMpe(v);
      v.load(current.preset, wanderOpts());
      v.play(normalizePlay(current.preset.play ?? playFor(current.preset)));
      sendTuning();
      frame.setStatus({ input: inputWords(), output: { text: v.outputWords, on: true }, clock: "Own" });
      // a tap made while the engines loaded still sounds: its release waits a moment
      for (const ev of pending.splice(0)) { if (ev.type === "off") setTimeout(() => handle(ev), 300); else handle(ev); }
      scope();
      return v;
    }).catch((err) => { frame.say(`No sound: ${err.message}`); opening = null; throw err; });
  }
  return opening;
}
function handle(ev) {
  if (!mpe) { pending.push(ev); ensureVoice().catch(() => pending.splice(0)); return; }
  mpe[ev.type](ev.id, ev.pitch, ev);
  if (ev.type !== "off") meters({ press: ev.press, slide: ev.timbre, bend: Math.min(1, Math.abs(ev.pitch - nearestInSet(set, ev.pitch)) * 2) });
  else if (!mpe.count) meters({ press: 0, slide: 0, bend: 0 });
}
function previewNote() {
  if (!mpe) return;
  const p = nearestInSet(set, 62);
  mpe.on("preview", p, { velocity: 90 });
  setTimeout(() => mpe.off("preview"), 450);
}
$("mz-phrase").onclick = async () => {
  await ensureVoice();
  const ms = membersBetween(set, 57, 79), pick = [0, 2, 4, 3, 5, 4, 2, 1, 0].map((i) => ms[Math.min(ms.length - 1, i)]);
  const notes = pick.map((pitch, i) => ({ t: i * 0.28, pitch, dur: i === pick.length - 1 ? 0.9 : 0.24 }));
  voice.schedule(phraseEvents(notes));
  frame.say(`Playing a phrase in ${PC_NAMES[set.tonic]} ${set.name.toLowerCase()}.`);
};

// scope on the display
function scope() {
  const cv = $("mz-scope"), g = cv.getContext("2d"), buf = new Float32Array(voice.analyser.fftSize);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const draw = () => {
    voice.analyser.getFloatTimeDomainData(buf);
    let peak = 0; for (let i = 0; i < buf.length; i += 16) peak = Math.max(peak, Math.abs(buf[i]));
    $("mz-scope").parentElement.classList.toggle("live", peak > 0.002);
    g.clearRect(0, 0, cv.width, cv.height);
    g.strokeStyle = getComputedStyle(cv).color; g.lineWidth = 2; g.beginPath();
    for (let x = 0; x < cv.width; x++) { const v = buf[Math.floor((x / cv.width) * buf.length)]; const y = cv.height / 2 - v * cv.height * 0.9; x ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
    if (!reduce.matches) requestAnimationFrame(draw); else setTimeout(draw, 250);
  };
  draw();
}

// meters
function meters({ press, slide, bend, breath }) {
  const w = (id, v) => { if (v == null) return; const x = Math.round(Math.max(0, Math.min(1, v)) * 100); $(id).style.width = `${x}%`; $(id.replace("m-", "o-")).textContent = String(x); };
  w("m-press", press); w("m-slide", slide); w("m-bend", bend); w("m-breath", breath);
}

// ── the set and the surface ───────────────────────────────────────────────
let set = makeSet(2, [0, 2, 4, 7, 9], "maj-pent");
const picker = createSetPicker($("mz-set"), { set, onChange: (s) => { set = s; if (mode === "ribbons" && surface) surface.update({ ribbons: ribbonsFor() }); else drawSurface(); } });
let surface = null, mode = "pads", bend = 1;
/** Three ribbons over the set, low to high, each a register; the higher, the freer. */
const ribbonsFor = () => [
  { name: "Low", set, low: 43, high: 60, stability: 85 },
  { name: "Middle", set, low: 55, high: 72, stability: 55 },
  { name: "High", set, low: 67, high: 84, stability: 25 },
];
let padsWidth = 0;
/** In the set or not, told by shape and words as well as tone: a pad outside the set is smaller, with a dashed
 *  edge and no name on it; a pad in the set is full size with its name; the tonic is filled. */
function markPads(host, padPx = 64) {
  // a pad outside the set draws smaller (80 %), but never under 44 px, the touch minimum
  const k = Math.min(1, Math.max(0.8, 44 / padPx)), e = (1 - k) / 2;
  const svg = host.querySelector("svg");
  svg.style.width = "100%"; svg.style.height = "auto";
  for (const shape of svg.querySelectorAll("[data-midi]")) {
    const m = Number(shape.dataset.midi), pc = m % 12, name = `${PC_NAMES[pc]}${Math.floor(m / 12) - 1}`;
    const inSet = set.pcs.includes(pc), label = shape.nextElementSibling;
    if (inSet) {
      shape.setAttribute("stroke-width", "2");
      shape.setAttribute("aria-label", pc === set.tonic ? `${name}, the tonic` : `${name}, in the set`);
    } else {
      if (shape.hasAttribute("points")) {
        const pts = shape.getAttribute("points").split(" ").map((p) => p.split(",").map(Number));
        const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
        shape.setAttribute("points", pts.map(([x, y]) => `${cx + (x - cx) * k},${cy + (y - cy) * k}`).join(" "));
      } else {
        const [x, y, w, h] = ["x", "y", "width", "height"].map((k) => Number(shape.getAttribute(k)));
        shape.setAttribute("x", x + w * e); shape.setAttribute("y", y + h * e);
        shape.setAttribute("width", w * k); shape.setAttribute("height", h * k);
      }
      shape.setAttribute("stroke-dasharray", "4 3");
      shape.setAttribute("stroke", "var(--es-border-strong)");
      shape.setAttribute("aria-label", `${name}, outside the set`);
      if (label?.tagName?.toLowerCase() === "text") label.textContent = "";
    }
  }
}
/** Two pad layouts, remembered per musicker: a square grid, chromatic rows a fourth apart (the first-open
 *  default, perhaps easier for someone new), and Exquis's default hex, a semitone along a row, a minor third
 *  up-left and a major third up-right. */
// Pad layouts, on two rules. No layout skips a note between rows: each row has at least as many pads as the step to
// the next row (minColumns). And a playing surface never scrolls: pads are 55 px where they fit and shrink to 44 px
// (the suite's touch minimum) to keep those columns; where even 44 px won't fit, the pads open on the next layout
// that does, in this order, and say so under the grid. Chromatic layouts give every semitone; scale layouts give
// every note of the set, one degree per pad, as a ribbon lays out its targets.
const PAD_LAYOUTS = {
  square: { name: "Chromatic square", hint: "rows a fourth apart", grid: { layout: "square", rowStep: 5, colStep: 1 }, fill: 0.92 },
  exquis: { name: "Exquis", hint: "a semitone across, thirds up", grid: { layout: "exquis", diagonals: [3, 4] }, fill: 0.95 },
  scale: { name: "Scale square", hint: "the set's notes in order, rows three notes apart", grid: { layout: "square", rowStep: 3, colStep: 1 }, scale: true, fill: 0.92 },
  scalehex: { name: "Scale hex", hint: "the set's notes in order, thirds of the set up", grid: { layout: "exquis", diagonals: [2, 3] }, scale: true, fill: 0.95 },
};
const MARGIN = 0.1, PAD_BEST = 55, PAD_MIN = 44;
/** The pad size a layout gets in a well this wide (at most 55 px), or 0 if its fewest columns don't fit at 44 px. */
function padFit(L, wide) {
  const need = minColumns(L.grid), px = (L.fill * wide) / (need + 2 * MARGIN);
  return px >= PAD_MIN ? Math.min(PAD_BEST, px) : 0;
}
let padLayout = (() => { try { return localStorage.getItem("mtilt.menagerie.padLayout"); } catch { return null; } })();
if (!PAD_LAYOUTS[padLayout]) padLayout = "square";
let controllerSeen = false;
function drawSurface() {
  const host = $("mz-surface");
  host.className = `mz-surface ${mode}`;
  $("mz-ribbon-opts").hidden = mode !== "ribbons";
  // Pads and keys send a fixed touch, so the meters only show for ribbons and a controller, where they move.
  // Pads and keys also show them once a controller sends pressure or breath (controllerSeen).
  document.querySelector(".mz-meters").hidden = (mode === "pads" || mode === "keys") && !controllerSeen;
  surface = null;
  if (mode === "ribbons") {
    surface = createRibbons(host, { ribbons: ribbonsFor(), bend, label: "Menagerie ribbons", onNote: handle, onHead: () => picker.open() });
  } else if (mode === "pads") {
    const roles = new Map(set.pcs.map((pc) => [pc, pc === set.tonic ? "chord" : "scale"]));
    let lastPointer = 0;
    // Pads fill the well: as many columns as fit at about 72 px a step (64 on a phone), never fewer than three,
    // so each pad is 55 px or more across and grows with the well.
    const wide = host.clientWidth || Math.min(innerWidth - 60, 900);
    // ...and no pad under 55 px, so a pad outside the set (drawn at 80 %) keeps 44 px.
    // the layout chosen, or the first after it (in order) whose fewest columns fit at 44 px
    const order = Object.keys(PAD_LAYOUTS), from = order.indexOf(padLayout);
    const shown = [...order.slice(from), ...order.slice(0, from)].find((id) => padFit(PAD_LAYOUTS[id], wide)) ?? order[order.length - 1];
    const L = PAD_LAYOUTS[shown], fallback = shown !== padLayout ? PAD_LAYOUTS[padLayout] : null;
    const need = minColumns(L.grid), fit = Math.min(12, Math.round(wide / (wide < 600 ? 64 : 76)), Math.floor((L.fill * wide) / PAD_BEST - 2 * MARGIN));
    const cols = Math.max(need, fit), rows = 5;
    host.innerHTML = '<div class="mz-padgrid"></div>';
    const scroller = host.firstElementChild;
    createPitchGrid(scroller, { ...L.grid, ...(L.scale ? { scale: set.pcs } : {}), rows, cols, baseMidi: 48, roles, cellSize: 64, margin: MARGIN,
      onTap: (cell) => { if (performance.now() - lastPointer < 400) return; handle({ type: "on", id: "pad-key", pitch: cell.midi, press: 0.6, timbre: 0.5 }); setTimeout(() => handle({ type: "off", id: "pad-key", pitch: cell.midi }), 400); } });
    padsWidth = wide;
    const padPx = (L.fill * wide) / (cols + 2 * MARGIN);
    markPads(host, padPx);
    host.dataset.padPx = String(Math.round(padPx));
    host.dataset.padLayout = shown;
    host.insertAdjacentHTML("beforeend", `<div class="row mz-padbar"><fieldset class="seg" id="mz-padlayout"><legend>Pad layout</legend>${Object.entries(PAD_LAYOUTS).map(([id, l]) => `<label title="${l.hint}"><input type="radio" name="padlayout" value="${id}" aria-describedby="mz-padhint"${id === padLayout ? " checked" : ""}>${l.name}</label>`).join("")}</fieldset><p class="note" id="mz-padhint">${fallback ? `${fallback.name} needs more room than this screen has, so the pads show ${L.name} instead. ` : ""}${L.name}: ${L.hint}. ${L.scale ? `Every pad is a note of ${set.name.toLowerCase()} on ${PC_NAMES[set.tonic]}, ${PC_NAMES[set.tonic]} filled.` : `${set.name} on ${PC_NAMES[set.tonic]}: its notes are full-size pads with their names, ${PC_NAMES[set.tonic]} filled; other notes are smaller, dashed and unnamed.`}</p></div>`);
    host.querySelectorAll("#mz-padlayout input").forEach((r) => (r.onchange = () => {
      padLayout = r.value;
      try { localStorage.setItem("mtilt.menagerie.padLayout", padLayout); } catch { /* private mode */ }
      drawSurface();
      frame.say(`Pad layout: ${PAD_LAYOUTS[padLayout].name}, ${PAD_LAYOUTS[padLayout].hint}.`);
    }));
    const svg = host.querySelector("svg");
    svg.setAttribute("aria-label", `Pads, ${set.name} on ${PC_NAMES[set.tonic]} marked`);
    svg.addEventListener("pointerdown", (e) => { const c = e.target.closest("[data-midi]"); if (!c) return; lastPointer = performance.now(); handle({ type: "on", id: `pad${e.pointerId}`, pitch: Number(c.dataset.midi), press: 0.6, timbre: 0.5 }); });
    const up = (e) => { lastPointer = performance.now(); handle({ type: "off", id: `pad${e.pointerId}`, pitch: 0 }); };
    svg.addEventListener("pointerup", up); svg.addEventListener("pointerleave", up); svg.addEventListener("pointercancel", up);
  } else if (mode === "keys") {
    const lo = 60, hi = innerWidth < 600 ? 72 : 84, whites = [];
    host.innerHTML = `<div class="mz-keys" role="group" aria-label="Keys, ${PC_NAMES[lo % 12]}4 to ${PC_NAMES[hi % 12]}${Math.floor(hi / 12) - 1}"></div><p class="note" style="margin-top:8px">Keys are here for those who want them. Set notes carry a dot.</p>`;
    const row = host.firstElementChild;
    for (let m = lo; m <= hi; m++) {
      const black = [1, 3, 6, 8, 10].includes(m % 12), b = document.createElement("button");
      b.type = "button"; b.className = black ? "black" : ""; b.dataset.midi = m;
      b.setAttribute("aria-label", pitchWords(m)); b.textContent = set.pcs.includes(m % 12) ? "•" : "";
      row.append(b);
      if (!black) whites.push(b);
    }
    const wpct = 100 / whites.length;
    let wi = 0;
    for (const b of row.children) { if (b.className) { b.style.left = `${wi * wpct - wpct * 0.3}%`; b.style.width = `${wpct * 0.6}%`; } else wi++; }
    row.addEventListener("pointerdown", (e) => { const b = e.target.closest("button"); if (!b) return; b.classList.add("down"); handle({ type: "on", id: `key${e.pointerId}`, pitch: Number(b.dataset.midi), press: 0.6, timbre: 0.5 }); const up = () => { b.classList.remove("down"); handle({ type: "off", id: `key${e.pointerId}`, pitch: 0 }); removeEventListener("pointerup", up); }; addEventListener("pointerup", up); });
    row.addEventListener("keydown", (e) => { const b = e.target.closest("button"); if (b && (e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); handle({ type: "on", id: "key-k", pitch: Number(b.dataset.midi), press: 0.6, timbre: 0.5 }); } });
    row.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") handle({ type: "off", id: "key-k", pitch: 0 }); });
  } else {
    host.innerHTML = `<div class="mz-ctl well"><p><b>Play from your controller.</b> Menagerie listens on every MIDI input: MPE, breath (CC2), pressure and slide each move their meter below.</p><p class="note" id="mz-devs">Looking for MIDI inputs…</p></div>`;
    listenToMidi();
  }
}
document.querySelectorAll("#mz-bend input").forEach((r) => (r.onchange = () => { bend = Number(r.value); surface?.update({ bend }); }));
document.querySelectorAll("#mz-mode input").forEach((r) => (r.onchange = () => { mode = r.value; drawSurface(); }));
let lastW = innerWidth;
addEventListener("resize", () => {
  const w = $("mz-surface").clientWidth;
  if ((mode === "pads" && Math.abs(w - padsWidth) > 60) || (mode === "keys" && (innerWidth < 600) !== (lastW < 600))) drawSurface();
  lastW = innerWidth;
});

// MIDI in (where the browser has it)
let midiNames = [];
const inputWords = () => (midiNames.length ? `Touch, keys, ${midiNames.join(", ")}` : "Touch and computer keys");
async function listenToMidi() {
  const say = (t) => { const p = $("mz-devs"); if (p) p.textContent = t; };
  try {
    const access = await navigator.requestMIDIAccess();
    const hook = () => {
      midiNames = [...access.inputs.values()].map((i) => i.name);
      for (const i of access.inputs.values()) i.onmidimessage = (m) => midiIn(m.data);
      say(midiNames.length ? `Listening to ${midiNames.join(", ")}.` : "No MIDI input is connected. Plug one in and it appears here.");
      frame.setStatus({ input: { text: inputWords(), on: midiNames.length > 0 }, output: voice ? voice.outputWords : "Sound starts at your first note", clock: "Own" });
    };
    access.onstatechange = hook;
    hook();
  } catch { say("This browser doesn't let pages hear MIDI controllers. In the plugin, the host's MIDI comes in here."); }
}
async function midiIn(d) {
  await ensureVoice();
  voice.midi([...d]);
  const k = d[0] & 0xf0;
  // a controller that sends pressure, slide, breath or bend: the meters show from now on, whatever the surface
  if ((k === 0xd0 || k === 0xe0 || (k === 0xb0 && (d[1] === 74 || d[1] === 2))) && !controllerSeen) { controllerSeen = true; document.querySelector(".mz-meters").hidden = false; }
  if (k === 0xd0) meters({ press: d[1] / 127 });
  else if (k === 0xb0 && d[1] === 74) meters({ slide: d[2] / 127 });
  else if (k === 0xb0 && d[1] === 2) meters({ breath: d[2] / 127 });
  else if (k === 0xe0) meters({ bend: Math.abs((((d[2] << 7) | d[1]) - 8192) / 8192) });
}

// ── wander, how it plays, tuning ───────────────────────────────────────────
const wanderOpts = () => ($("mz-wander").checked ? { width: Number($("mz-wander-far").value), rate: 0.25 } : null);
$("mz-wander").onchange = () => { voice?.drift(wanderOpts()); $("mz-keep-wander").disabled = !$("mz-wander").checked; frame.say($("mz-wander").checked ? "The sound wanders while you play. Make where it wandered the sound to keep it." : "The sound stays where it is."); };
$("mz-wander-far").onchange = () => voice?.drift(wanderOpts());
$("mz-keep-wander").onclick = () => {
  const off = voice?.onMessage((m) => {
    if (!m.params) return;
    off();
    history.push({ sound: current.sound, preset: structuredClone(current.preset) });
    current.preset.params = { ...m.params };
    $("mz-wander").checked = false; voice.drift(null); $("mz-keep-wander").disabled = true;
    paint();
    frame.confirm(`${current.sound.label} now sounds where it wandered to.`, [{ label: "Undo", run: () => $("mz-undo").click() }]);
  });
  voice?.report();
};
const playSliders = {
  glide: createSlider($("mz-glide"), { label: "Glide", min: 0, max: 0.6, step: 0.01, value: 0, format: (v) => `${v.toFixed(2)} s`, ends: ["jumps", "slides"], hue: "var(--ink-bend)", onChange: () => sendPlay() }),
  pressTone: createSlider($("mz-presstone"), { label: "Pressure opens it", min: 0, max: 1, step: 0.01, value: 1, format: pct, ends: ["not at all", "fully"], hue: "var(--ink-pressure)", onChange: () => sendPlay() }),
  timbreTone: createSlider($("mz-timbretone"), { label: "Slide moves it", min: 0, max: 1, step: 0.01, value: 1, format: pct, ends: ["not at all", "fully"], hue: "var(--ink-slide)", onChange: () => sendPlay() }),
};
function sendPlay() {
  const p = normalizePlay({ ...(current.preset.play ?? playFor(current.preset)), mode: document.querySelector("#mz-pmode input:checked").value, glide: playSliders.glide.value, pressTone: playSliders.pressTone.value, timbreTone: playSliders.timbreTone.value });
  current.preset.play = p;
  voice?.play(p);
  $("mz-how").textContent = howWords(current.preset);
}
document.querySelectorAll("#mz-pmode input").forEach((r) => (r.onchange = sendPlay));
$("mz-tuning").innerHTML = TUNINGS.map((t) => `<option value="${t.id}">${esc(t.name)}</option>`).join("");
function sendTuning() { const t = builtinTuning($("mz-tuning").value); voice?.tuning({ name: t.pitches ? t.name : "", pitches: t.pitches, followMts: true }); }
$("mz-tuning").onchange = () => { sendTuning(); frame.say(`Tuning: ${TUNINGS.find((t) => t.id === $("mz-tuning").value).name}.`); };

// tabs
const tabs = [...document.querySelectorAll(".mz-more [role=tab]")];
function pickTab(t) { for (const x of tabs) { const on = x === t; x.setAttribute("aria-selected", String(on)); x.tabIndex = on ? 0 : -1; $(x.getAttribute("aria-controls")).hidden = !on; } }
tabs.forEach((t, i) => { t.onclick = () => pickTab(t); t.onkeydown = (e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const n = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length]; n.focus(); pickTab(n); } }; });

// save
$("mz-save").onclick = () => {
  const p = makePreset({ ...current.preset, id: undefined, name: current.preset.name.replace(/^.*?: /, "") });
  yours = [p, ...yours.filter((x) => x.name !== p.name)].slice(0, 50);
  try { localStorage.setItem(YOURS_KEY, JSON.stringify(yours)); } catch { /* no storage: kept for this visit */ }
  sounds = allSounds(); renderList();
  frame.confirm(`Saved “${p.name}” in this browser, under Yours.`, [{ label: "Show it", run: () => { famSel.value = "Yours"; renderList(); } }]);
};

frame.setContinue([
  { label: "Make new sounds from this one", note: "Opens the sound lab with a copy: morph and breed live there now", run: () => ({ text: "Prototype: the sound lab would open with a copy of this sound." }) },
  { label: "Practise with this sound", note: "Practice plays its partner part with it", run: () => ({ text: "Prototype: Practice would open with this sound as its voice." }) },
  { label: "Save this sound for Vane", unavailable: "Vane can't load a whole Menagerie sound yet (decisions list, Menagerie 10)", run: () => {} },
]);

// ── start ──────────────────────────────────────────────────────────────────
renderList();
drawSurface();
choose(sounds.find((s) => s.id === "builtin:clair/Clearwater") ?? sounds[0], { record: false });
