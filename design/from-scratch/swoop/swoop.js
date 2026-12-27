// SPDX-License-Identifier: CC0-1.0
/**
 * Swoop on the shared ribbons. The ribbons are shared/ribbon.js; Swoop passes in what is its own:
 *  - its four colours, Swoop 0.2's pairs (apps/swoop/page.mjs on swoop/first-slice, COLOURS), as `look`, light
 *    then dark (read here as the same pair swapped, after that file's note "light (paper and ink) and dark
 *    (ink and paper)");
 *  - its swoops, through `backdrop`: for every ribbon, 19 curves that pinch at each target and swing out between
 *    them, alternating sides, in the ribbon's ink at 0.54 opacity (the same paths as Swoop's page draws).
 * The lanes are Swoop's (Guides, Penta, Tensions, Next) with its default stabilities (100, 55, 18, 80); the chart is a
 * made-up turnaround and the sound is Menagerie's Clair, as in the other prototypes.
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
const STABLE = [100, 55, 18, 80];
const CHART = ["Cmaj7", "Am7", "Dm7", "G7"];
let at = 0;

const pcs = (root, rel) => rel.map((i) => (root + i) % 12);
const setOf = (root, list) => makeSet(root, list.map((p) => (p - root + 12) % 12));
function lanes() {
  const c = parseChord(CHART[at]), n = parseChord(CHART[(at + 1) % CHART.length]);
  const rel = (t) => (t - c.root + 12) % 12;
  const third = c.tones.find((t) => [3, 4].includes(rel(t))), seventh = c.tones.find((t) => [9, 10, 11].includes(rel(t)));
  const minor = rel(third) === 3;
  const scale = chordScale(c);
  const tensions = scale.filter((p) => [1, 2, 3, 5, 6, 8, 9].includes(rel(p)) && !c.tones.includes(p));
  const base = { low: 55, high: 79 };
  return [
    { ...base, name: "Guides", tag: c.name, set: setOf(c.root, [third, seventh].filter((t) => t != null)), stability: STABLE[0], look: look(COLOURS[0]) },
    { ...base, name: "Penta", tag: c.name, set: setOf(c.root, pcs(c.root, minor ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9])), stability: STABLE[1], look: look(COLOURS[1]) },
    { ...base, name: "Tensions", tag: c.name, set: setOf(c.root, tensions.length ? tensions : scale), stability: STABLE[2], look: look(COLOURS[2]) },
    { ...base, name: `Next: ${n.name}`, tag: "next", set: setOf(n.root, n.tones), stability: STABLE[3], look: look(COLOURS[3]) },
  ];
}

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
const surface = createRibbons($("sw-board"), { ribbons: lanes(), bend: 1, label: "Swoop's ribbons", onNote: handle, backdrop: swoops });
function chart() {
  $("sw-chart").innerHTML = CHART.map((name, k) => `<button type="button" class="btn pad" data-k="${k}" aria-pressed="${k === at}" aria-label="${name}, key ${k + 1}">${name}<small>${k + 1}</small></button>`).join("");
  $("sw-chart").querySelectorAll("button").forEach((b) => (b.onclick = () => choose(Number(b.dataset.k))));
}
function choose(k) {
  at = k; chart(); surface.update({ ribbons: lanes() });
  frame.setCurrent({ label: "Turnaround", detail: CHART[at], changed: false });
}
addEventListener("keydown", (e) => {
  if (e.target.closest?.("input, textarea, select, [role='slider']")) return;
  const k = Number(e.key) - 1;
  if (k >= 0 && k < CHART.length) { e.preventDefault(); choose(k); }
});
chart();
frame.setCurrent({ label: "Turnaround", detail: CHART[at], changed: false });
frame.setStatus({ input: "Touch and computer keys", output: "Sound starts at your first touch", clock: null });
