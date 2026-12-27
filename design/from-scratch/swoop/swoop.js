// SPDX-License-Identifier: CC0-1.0
/**
 * Swoop on the shared ribbons. The ribbons are shared/ribbon.js; Swoop passes in what is its own:
 *  - its four colours, Swoop 0.2's pairs (apps/swoop/page.mjs on swoop/first-slice, COLOURS), as `look`, light
 *    then dark (read here as the same pair swapped, after that file's note "light (paper and ink) and dark
 *    (ink and paper)");
 *  - its swoops, through `backdrop`: for every ribbon, 19 curves that pinch at each target and swing out between
 *    them, alternating sides, in the ribbon's ink at 0.54 opacity (the same paths as Swoop's page draws).
 * The lanes are Swoop's (Guides, Penta, Tensions, Next) with its default stabilities (100, 55, 18, 80), each with 4 to 8
 * targets around G4 as Swoop lays them out. The board as built is the default; Swoop's own choices change it: the
 * first ribbon as guides or every chord tone, side motion, and which ribbons show in what order ("Ribbons…" in
 * Swoop). The chart is a made-up turnaround and the sound is Menagerie's Clair, as in the other prototypes.
 */
import { mountPluginFrame } from "../../../packages/ui/components/plugin-frame.js";
import { makePreset } from "../../../packages/menagerie/src/preset.js";
import { getEngine } from "../../../packages/menagerie/src/engines/index.js";
import { parseChord, chordScale } from "../../../docs/excerpts/practice.mjs";
import { openVoice, createMpe } from "../shared/audio.js";
import { createRibbons } from "../shared/ribbon.js";
import { makeSet, PC_NAMES } from "../shared/set.js";

const $ = (id) => document.getElementById(id);
const frame = mountPluginFrame({ app: "swoop", name: "Swoop", kind: "Ribbon instrument", idle: "Touch a ribbon, or Tab to one and hold Space. Pads change the chord." });

const COLOURS = [["#c7c1ff", "#37286c"], ["#d7f58e", "#254b31"], ["#ffb39a", "#772923"], ["#a8def7", "#164572"]];
const look = ([bg, fg]) => ({ bg, fg, "bg-dark": fg, "fg-dark": bg });
const CHART = ["Cmaj7", "Am7", "Dm7", "G7"];
// Swoop's own board settings (apps/swoop/page.mjs and packages/swoop on swoop/first-slice): stability per ribbon,
// the first ribbon as guides or every chord tone, side motion, and which ribbons show in what order ("Ribbons…").
const AS_BUILT = { order: [0, 1, 2, 3], hidden: [] };
const st = { at: 0, stable: [100, 55, 18, 80], full: false, bend: 1, layout: { order: [...AS_BUILT.order], hidden: [] } };

const pcs = (root, rel) => rel.map((i) => (root + i) % 12);
const setOf = (root, list) => makeSet(root, list.map((p) => (p - root + 12) % 12));
/** A ribbon's targets as Swoop draws them (packages/swoop laneNotes): between 4 and 8 notes of the set (or all of a
 *  big set), centred on G4, so each ribbon spaces its own notes and moves with the chord. */
function laneNotes(set, centre = 67) {
  const n = set.pcs, count = Math.max(n.length, Math.min(8, Math.max(4, n.length * 2))), pool = [];
  for (let k = 12; k <= 119; k++) if (n.includes(k % 12)) pool.push(k);
  let start = pool.findIndex((k) => k >= centre);
  if (start < 0) start = pool.length;
  start = Math.max(0, Math.min(pool.length - count, start - Math.floor(count / 2)));
  const notes = pool.slice(start, start + count);
  return { low: notes[0], high: notes[notes.length - 1] };
}
const LANE_NAMES = (full, next) => [full ? "Chord" : "Guides", "Penta", "Tensions", `Next: ${next}`];
function allLanes() {
  const c = parseChord(CHART[st.at]), n = parseChord(CHART[(st.at + 1) % CHART.length]);
  const rel = (t) => (t - c.root + 12) % 12;
  const third = c.tones.find((t) => [3, 4].includes(rel(t))), seventh = c.tones.find((t) => [9, 10, 11].includes(rel(t)));
  const minor = rel(third) === 3;
  const scale = chordScale(c);
  const tensions = scale.filter((p) => [1, 2, 3, 5, 6, 8, 9].includes(rel(p)) && !c.tones.includes(p));
  const names = LANE_NAMES(st.full, n.name);
  const sets = [
    st.full ? setOf(c.root, c.tones) : setOf(c.root, [third, seventh].filter((t) => t != null)),
    setOf(c.root, pcs(c.root, minor ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9])),
    setOf(c.root, tensions.length ? tensions : scale),
    setOf(n.root, n.tones),
  ];
  return sets.map((set, k) => ({ k, name: names[k], tag: k === 3 ? "next" : c.name, set, ...laneNotes(set), stability: st.stable[k], look: look(COLOURS[k]) }));
}
const shown = () => st.layout.order.filter((k) => !st.layout.hidden.includes(k));
const lanes = () => { const all = allLanes(); return shown().map((k) => all[k]); };

/** Swoop's swoops, from its page: viewBox 200 × 400 stretched to the ribbon; for j = −9 … 9 one path that passes
 *  through the middle at every target and swings to 100 ± (7j + 32) between them, alternating sides. */
function swoops(lane, layer) {
  const count = Math.max(1, lane.vt.length);
  layer.setAttribute("viewBox", "0 0 200 400");
  layer.setAttribute("preserveAspectRatio", "none");
  layer.setAttribute("fill", "none");
  layer.setAttribute("stroke", "currentColor");
  layer.setAttribute("stroke-width", ".8");
  layer.setAttribute("opacity", ".54");
  let paths = "";
  for (let j = -9; j <= 9; j++) {
    let d = "";
    for (let b = 0; b <= count; b++) {
      const y = ((b - 0.5) * 400) / count, z = 400 / count, x = 100 + (j * 7 + 32) * (b % 2 ? 1 : -1);
      if (!b) d = "M100 " + y;
      d += ` C${x} ${y + z * 0.35} ${x} ${y + z * 0.65} 100 ${y + z}`;
    }
    paths += `<path d="${d}"></path>`;
  }
  layer.innerHTML = paths;
}

// ── sound ────────────────────────────────────────────────────────────────
let voice = null, mpe = null;
async function ensureVoice() {
  if (voice) return voice;
  voice = await openVoice(); mpe = createMpe(voice);
  const e = getEngine("clair");
  voice.load(makePreset({ engine: "clair", params: e.presets.Clearwater, name: "Clair: Clearwater" }));
  return voice;
}
const pending = [];
function handle(ev) {
  if (!mpe) { pending.push(ev); ensureVoice().then(() => { for (const e of pending.splice(0)) mpe[e.type](e.id, e.pitch, e); }).catch((e) => frame.say(`No sound: ${e.message}`)); return; }
  mpe[ev.type](ev.id, ev.pitch, ev);
}

// ── chart and ribbons ────────────────────────────────────────────────────
let surface = null;
function board() {
  surface?.destroy();
  surface = createRibbons($("sw-board"), { ribbons: lanes(), bend: st.bend, label: "Swoop's ribbons", onNote: handle, backdrop: swoops,
    onStability: (i, v) => { st.stable[shown()[i]] = v; } });
}
function chart() {
  $("sw-chart").innerHTML = CHART.map((name, k) => `<button type="button" class="sw-pad" data-k="${k}" aria-pressed="${k === st.at}" aria-label="${name}, key ${k + 1}"><span class="key" aria-hidden="true">${k + 1}</span><span class="sym">${name}</span></button>`).join("");
  $("sw-chart").querySelectorAll("button").forEach((b) => (b.onclick = () => choose(Number(b.dataset.k))));
}
function choose(k) {
  st.at = k; chart(); surface.update({ ribbons: lanes() });
  frame.setCurrent({ label: "Turnaround", detail: CHART[st.at], changed: false });
}
addEventListener("keydown", (e) => {
  if (e.target.closest?.("input, textarea, select, [role='slider']")) return;
  const k = Number(e.key) - 1;
  if (k >= 0 && k < CHART.length) { e.preventDefault(); choose(k); }
});

// ── Swoop's board settings ───────────────────────────────────────────────
document.querySelectorAll("#sw-first input").forEach((r) => (r.onchange = () => {
  st.full = r.value === "chord"; surface.update({ ribbons: lanes() }); arrangeList();
  frame.say(st.full ? "The first ribbon now offers every chord tone." : "The first ribbon now offers the guide tones.");
}));
document.querySelectorAll("#sw-bend input").forEach((r) => (r.onchange = () => {
  st.bend = Number(r.value); surface.update({ bend: st.bend });
  frame.say(st.bend ? `Sideways bends up to ${st.bend} semitone${st.bend > 1 ? "s" : ""} and brightens.` : "Sideways only brightens.");
}));
function setLayout(next, words) {
  const order = next.order, hidden = next.hidden.length >= 4 ? [] : next.hidden;
  st.layout = { order, hidden };
  board(); arrangeList(); frame.say(words);
}
function arrangeList() {
  const names = LANE_NAMES(st.full, parseChord(CHART[(st.at + 1) % CHART.length]).name).map((n) => n.replace(/^Next: .*/, "Next chord"));
  const vis = shown(), alone = vis.length === 1;
  const asBuilt = !st.layout.hidden.length && st.layout.order.every((k, i) => k === i);
  $("sw-arrange-sum").textContent = asBuilt ? "Ribbons: all four, as built" : `Ribbons: ${vis.map((k) => names[k]).join(", ")}`;
  $("sw-lanes").innerHTML = st.layout.order.map((k) => {
    const on = vis.includes(k), at = vis.indexOf(k);
    return `<li data-k="${k}"><label><input type="checkbox"${on ? " checked" : ""}${on && alone ? " disabled" : ""}> ${names[k]}</label>
      <span class="row tight"><button type="button" class="btn" data-act="up" aria-label="Move ${names[k]} earlier"${!on || at === 0 ? " disabled" : ""}>Earlier</button>
      <button type="button" class="btn" data-act="down" aria-label="Move ${names[k]} later"${!on || at === vis.length - 1 ? " disabled" : ""}>Later</button>
      <button type="button" class="btn" data-act="only">${on && alone ? "Show all" : "Only this one"}</button></span></li>`;
  }).join("");
  $("sw-lanes").querySelectorAll("li").forEach((li) => {
    const k = Number(li.dataset.k), name = names[k];
    li.querySelector("input").onchange = (e) => {
      const hidden = e.target.checked ? st.layout.hidden.filter((h) => h !== k) : [...st.layout.hidden, k];
      setLayout({ order: st.layout.order, hidden }, `${name} ${e.target.checked ? "shown" : "hidden"}.`);
    };
    li.querySelectorAll("button").forEach((b) => (b.onclick = () => {
      const v = shown(), at = v.indexOf(k);
      if (b.dataset.act === "only") {
        if (v.length === 1 && v[0] === k) setLayout({ order: st.layout.order, hidden: [] }, "Every ribbon shown.");
        else setLayout({ order: st.layout.order, hidden: [0, 1, 2, 3].filter((h) => h !== k) }, `Only ${name} shown.`);
        return;
      }
      const to = at + (b.dataset.act === "up" ? -1 : 1);
      if (at < 0 || to < 0 || to >= v.length) return;
      const order = [...st.layout.order], i = order.indexOf(k), j = order.indexOf(v[to]);
      [order[i], order[j]] = [order[j], order[i]];
      setLayout({ order, hidden: st.layout.hidden }, `${name} moved ${b.dataset.act === "up" ? "earlier" : "later"}.`);
      $("sw-lanes").querySelector(`li[data-k="${k}"] [data-act="${b.dataset.act}"]`)?.focus();
    }));
  });
}
$("sw-asbuilt").onclick = () => setLayout({ order: [...AS_BUILT.order], hidden: [] }, "All four ribbons, as built.");

board(); chart(); arrangeList();
frame.setCurrent({ label: "Turnaround", detail: CHART[st.at], changed: false });
frame.setStatus({ input: "Touch and computer keys", output: "Sound starts at your first touch", clock: null });
