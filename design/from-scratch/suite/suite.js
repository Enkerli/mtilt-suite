// SPDX-License-Identifier: CC0-1.0
/**
 * One suite: sketches of Swoop, Vane and Consort built from the same parts as the four layouts (../shared), to show
 * the parts and gestures carrying over. They are sketches, not those pieces' own pages: Swoop's chart and lanes are
 * written out by hand here; Vane's sketch plays Menagerie's waveguide clarinet, not Vane's WindCore; Consort's moves
 * through its chords without sound.
 */
import { getEngine } from "../../../packages/menagerie/src/engines/index.js";
import { makePreset } from "../../../packages/menagerie/src/preset.js";
import { mainControls } from "../../../packages/menagerie/src/sounds.js";
import { openVoice, createMpe } from "../shared/audio.js";
import { createRibbons } from "../shared/ribbon.js";
import { createSlider } from "../shared/slider.js";
import { makeSet, nearestInSet } from "../shared/set.js";

const $ = (id) => document.getElementById(id);

// ── the chart (written out here; Swoop builds its lanes from its own chord logic) ─────────────────────────────
// Each chord: its name, its root's pitch class, the chord's tones, guides (3rd and 7th), a pentatonic over it, and
// its tensions, all as pitch classes from the root.
const CHARTS = [
  { name: "Turnaround", chords: [
    { name: "Dm7", root: 2, tones: [0, 3, 7, 10], guides: [3, 10], penta: [0, 3, 5, 7, 10], tens: [2, 5, 9] },
    { name: "G7", root: 7, tones: [0, 4, 7, 10], guides: [4, 10], penta: [0, 2, 4, 7, 9], tens: [2, 8, 9] },
    { name: "Cmaj7", root: 0, tones: [0, 4, 7, 11], guides: [4, 11], penta: [0, 2, 4, 7, 9], tens: [2, 6, 9] },
    { name: "A7", root: 9, tones: [0, 4, 7, 10], guides: [4, 10], penta: [0, 3, 5, 7, 10], tens: [1, 3, 8] },
  ] },
  { name: "Modal vamp", chords: [
    { name: "Dm7", root: 2, tones: [0, 3, 7, 10], guides: [3, 10], penta: [0, 3, 5, 7, 10], tens: [2, 5, 9] },
    { name: "Em7", root: 4, tones: [0, 3, 7, 10], guides: [3, 10], penta: [0, 3, 5, 7, 10], tens: [2, 5] },
  ] },
];
let chart = 0, chordIx = 0;
const sw = { stab: [100, 55, 18, 80], bend: 1, glide: 90 };
const chordOf = (k) => CHARTS[chart].chords[(k + CHARTS[chart].chords.length) % CHARTS[chart].chords.length];
function lanes() {
  const c = chordOf(chordIx), n = chordOf(chordIx + 1);
  return [
    { name: "Guides", set: makeSet(c.root, c.guides), low: 52, high: 76, stability: sw.stab[0], tag: c.name },
    { name: "Penta", set: makeSet(c.root, c.penta), low: 55, high: 79, stability: sw.stab[1], tag: c.name },
    { name: "Tensions", set: makeSet(c.root, c.tens), low: 60, high: 84, stability: sw.stab[2], tag: c.name },
    { name: "Next", set: makeSet(n.root, n.tones), low: 55, high: 79, stability: sw.stab[3], tag: n.name },
  ];
}

// ── one shared voice for the sketches that sound ──────────────────────────────────────────────────────────────
let voice = null, mpe = null, opening = null, loaded = "";
const PRESETS = {
  swoop: () => { const e = getEngine("clair"); return makePreset({ engine: "clair", params: e.presets["Velvet Current"], name: "Clair: Velvet Current" }); },
  vane: () => vanePreset,
};
const e0 = getEngine("waveguide");
const vanePreset = makePreset({ engine: "waveguide", params: { ...e0.presets.Clarinet }, name: "Clarinet" });
function sound(who) {
  const go = (v) => { if (loaded !== who) { v.load(PRESETS[who]()); loaded = who; } return v; };
  if (voice) return Promise.resolve(go(voice));
  opening ??= openVoice().then((v) => { voice = v; mpe = createMpe(v); return go(v); }).catch((err) => { opening = null; throw err; });
  return opening;
}
const queue = [];
function noteFor(who, after) {
  return (ev) => {
    if (!mpe || loaded !== who) {
      if (ev.type === "on") queue.push(ev);
      sound(who).then(() => { for (const q of queue.splice(0)) mpe.on(q.id, q.pitch, q); if (ev.type !== "on") mpe[ev.type](ev.id, ev.pitch, ev); }).catch(() => queue.splice(0));
    } else mpe[ev.type](ev.id, ev.pitch, ev);
    after?.(ev);
  };
}

// ── Swoop ─────────────────────────────────────────────────────────────────────────────────────────────────────
const swRibbons = createRibbons($("sw-ribbons"), {
  ribbons: lanes(), bend: sw.bend, glide: sw.glide, label: "Swoop ribbons",
  onNote: noteFor("swoop"),
  onStability: (k, v) => { sw.stab[k] = v; },
});
function pads(host, onPick, label) {
  const cs = CHARTS[chart].chords;
  host.innerHTML = cs.map((c, i) => `<button type="button" data-i="${i}" aria-pressed="${i === chordIx}" aria-label="${c.name}, pad ${i + 1}">${c.name}<small>${i + 1}</small></button>`).join("");
  for (const b of host.querySelectorAll("button")) b.onclick = () => onPick(Number(b.dataset.i));
}
function pickChord(i) {
  chordIx = i;
  swRibbons.update({ ribbons: lanes() });
  for (const host of [$("sw-pads"), $("co-pads")]) for (const b of host.querySelectorAll("button")) b.setAttribute("aria-pressed", String(Number(b.dataset.i) === i));
}
function drawPads() { pads($("sw-pads"), pickChord); pads($("co-pads"), pickChord); }
drawPads();
document.querySelectorAll(".sw-prev, .sw-next").forEach((b) => (b.onclick = () => {
  chart = (chart + (b.classList.contains("sw-next") ? 1 : -1) + CHARTS.length) % CHARTS.length;
  chordIx = 0; $("sw-chart").textContent = CHARTS[chart].name; drawPads(); swRibbons.update({ ribbons: lanes() });
}));
// 1–9 pick a pad, as in Swoop, unless a field or a ribbon has the keys
addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.closest?.(".rb-surface")) return;
  const n = Number(e.key);
  if (n >= 1 && n <= CHARTS[chart].chords.length) { pickChord(n - 1); e.preventDefault(); }
});
for (const r of document.querySelectorAll("#sw-bend input")) r.onchange = () => { sw.bend = Number(r.value); swRibbons.update({ bend: sw.bend }); };
createSlider($("sw-glide"), { label: "Glide", min: 0, max: 400, step: 5, value: sw.glide, default: 90, hue: "var(--es-dim-slide)", ends: ["snaps", "slow"], format: (v) => `${Math.round(v)} ms`,
  onChange: (v) => { sw.glide = v; swRibbons.update({ glide: v }); } });

// ── Vane ──────────────────────────────────────────────────────────────────────────────────────────────────────
const VANE_SOUNDS = ["Clarinet", "Flute"];
let vaneIx = 0;
const clar = makeSet(2, [0, 2, 3, 5, 7, 9, 10]);
const vaneMeter = (id, v) => { const x = Math.round(Math.max(0, Math.min(1, v)) * 100); $(`vm-${id}`).style.width = `${x}%`; $(`vo-${id}`).textContent = String(x); };
createRibbons($("va-ribbon"), {
  ribbons: [{ name: "Breath", set: clar, low: 50, high: 74, stability: 60, tag: "D dorian" }],
  bend: 1, label: "Vane ribbon", showStability: false,
  onNote: noteFor("vane", (ev) => {
    if (ev.type === "off") { for (const m of ["breath", "press", "slide", "bend"]) vaneMeter(m, 0); return; }
    vaneMeter("breath", ev.press ?? 0.6); vaneMeter("press", ev.press ?? 0.5); vaneMeter("slide", ev.timbre ?? 0.5);
    vaneMeter("bend", Math.min(1, Math.abs(ev.pitch - nearestInSet(clar, ev.pitch)) * 2));
  }),
});
const vaneSliders = new Map();
const DIMS = ["var(--es-dim-breath)", "var(--es-dim-pressure)", "var(--es-dim-slide)", "var(--es-dim-expr)"];
function paintVane() {
  const host = $("va-sliders"); host.textContent = ""; vaneSliders.clear();
  mainControls("waveguide").forEach((q, i) => {
    const cell = document.createElement("div"); host.append(cell);
    vaneSliders.set(q.id, createSlider(cell, {
      label: q.label ?? q.id, min: q.min, max: q.max, value: vanePreset.params[q.id], default: q.def, hue: DIMS[i % DIMS.length],
      curve: q.curve === "exp" ? "exp" : q.curve === "int" ? "int" : "lin", ends: q.ends ?? null, percent: !!q.ends,
      onChange: (v) => { vanePreset.params[q.id] = v; $("va-dot").hidden = false; if (loaded === "vane") voice?.params({ ...vanePreset.params }); },
    }));
  });
}
function stepVane(d) {
  vaneIx = (vaneIx + d + VANE_SOUNDS.length) % VANE_SOUNDS.length;
  const nm = VANE_SOUNDS[vaneIx];
  Object.assign(vanePreset, makePreset({ engine: "waveguide", params: { ...e0.presets[nm] }, name: nm }));
  $("va-name").textContent = nm; $("va-dot").hidden = true;
  if (loaded === "vane") voice?.load(vanePreset);
  paintVane();
}
$("va-prev").onclick = () => stepVane(-1);
$("va-next").onclick = () => stepVane(1);
paintVane();

// ── Consort ───────────────────────────────────────────────────────────────────────────────────────────────────
const PARTS = [["Bass", "var(--es-dim-pressure)", 0.8], ["Comping", "var(--es-dim-slide)", 0.65], ["Drums", "var(--es-dim-vel)", 0.7], ["Lead", "var(--es-dim-breath)", 0.75]];
$("co-tracks").innerHTML = PARTS.map(([n, c], i) => `<li><span class="nm"><span class="dot" style="background:${c}"></span>${n}</span>
  <span class="ms"><button type="button" aria-pressed="false" aria-label="Mute ${n}">M</button><button type="button" aria-pressed="false" aria-label="Solo ${n}">S</button></span><div id="co-lvl-${i}"></div></li>`).join("");
PARTS.forEach(([n, c, v], i) => createSlider($(`co-lvl-${i}`), { label: `${n} level`, min: 0, max: 1, value: v, default: v, hue: c, percent: true, compact: true, onChange: () => {} }));
for (const b of document.querySelectorAll("#co-tracks .ms button")) b.onclick = () => b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true"));
let coTimer = 0;
function coTransport(on) {
  $("co-transport").dataset.status = on ? "playing" : "stopped";
  $("co-play").classList.toggle("es-active", on); $("co-stop").classList.toggle("es-active", !on);
  $("co-play").setAttribute("aria-pressed", String(on)); $("co-word").textContent = on ? "Playing" : "Stopped";
  clearInterval(coTimer);
  if (on) coTimer = setInterval(() => pickChord((chordIx + 1) % CHARTS[chart].chords.length), 1600);
}
$("co-play").onclick = () => coTransport(true);
$("co-stop").onclick = () => coTransport(false);
const toast = (t) => { let el = document.querySelector(".su-toast"); if (!el) { el = document.createElement("p"); el.className = "note su-toast"; el.setAttribute("role", "status"); $("co-keep").parentElement.after(el); } el.textContent = t; };
$("co-keep").onclick = () => toast("Sketch: Consort would keep the arrangement as a take, with Undo.");
$("co-export").onclick = () => toast("Sketch: Consort would export a MIDI file here.");
