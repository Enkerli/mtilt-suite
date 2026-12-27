// SPDX-License-Identifier: CC0-1.0
/**
 * Fluid pitch on plain ribbons, three ideas drawn through shared/ribbon.js's backdrop hook (in ink, never Swoop's
 * curves or colours). Each draws in an SVG behind the ticks, in a 100 × 400 box stretched to the ribbon; targets sit
 * at (1 − (i + ½) / n) of the height, i = 0 at the bottom, as the ribbon lays them out.
 */
import { makePreset } from "../../../packages/menagerie/src/preset.js";
import { getEngine } from "../../../packages/menagerie/src/engines/index.js";
import { openVoice, createMpe } from "../shared/audio.js";
import { createRibbons } from "../shared/ribbon.js";
import { makeSet } from "../shared/set.js";

const $ = (id) => document.getElementById(id);
const SET = makeSet(0, [0, 2, 4, 7, 9]); // C major pentatonic
const RIBBONS = [
  { name: "Holds", set: SET, low: 55, high: 79, stability: 85 },
  { name: "Flows", set: SET, low: 55, high: 79, stability: 25 },
];
const geo = (lane) => {
  const n = Math.max(1, lane.vt.length), per = 400 / n, st = Math.max(0, Math.min(1, (lane.r.stability ?? 60) / 100));
  return { n, per, st, y: (i) => (1 - (i + 0.5) / n) * 400 };
};
const frame = (layer) => { layer.setAttribute("viewBox", "0 0 100 400"); layer.setAttribute("preserveAspectRatio", "none"); };

/** A. A lens per target as tall as its hold; a dotted thread between. */
function lenses(lane, layer) {
  frame(layer);
  const { n, per, st, y } = geo(lane), hh = Math.max(2, (st * per) / 2);
  let out = `<line x1="50" x2="50" y1="0" y2="400" stroke="currentColor" stroke-width="1.2" stroke-dasharray="2 5" vector-effect="non-scaling-stroke" opacity=".7"></line>`;
  for (let i = 0; i < n; i++) {
    const c = y(i);
    out += `<path d="M12 ${c} Q50 ${c - hh * 1.9} 88 ${c} Q50 ${c + hh * 1.9} 12 ${c} Z" fill="currentColor" fill-opacity=".09" stroke="currentColor" stroke-opacity=".45" stroke-width="1" vector-effect="non-scaling-stroke"></path>`;
  }
  layer.innerHTML = out;
}

/** B. One thread: straight through each hold, swinging between holds by how free pitch is there. */
function thread(lane, layer) {
  frame(layer);
  const { n, per, st, y } = geo(lane), hh = (st * per) / 2, swing = (1 - st) * 34;
  let d = `M50 400 L50 ${y(0) + hh}`;
  for (let i = 0; i < n; i++) {
    d += ` L50 ${y(i) - hh}`;
    if (i < n - 1) {
      const a = y(i) - hh, b = y(i + 1) + hh, x = 50 + swing * (i % 2 ? -1 : 1);
      d += ` C${x} ${a - (a - b) * 0.3} ${x} ${b + (a - b) * 0.3} 50 ${b}`;
    }
  }
  d += " L50 0";
  layer.innerHTML = `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" opacity=".75"></path>` +
    Array.from({ length: n }, (_, i) => `<circle cx="50" cy="${y(i)}" r="1.6" fill="currentColor" opacity=".6"></circle>`).join("");
}

/** C. The path a finger took, fading over a second and a half, in the piece's accent. */
function trail(lane, layer) {
  frame(layer);
  const surf = lane.surf;
  if (!surf._trail) {
    surf._trail = { pts: [], raf: 0, down: false };
    const T = surf._trail;
    const add = (e) => {
      const r = surf.getBoundingClientRect(); if (!r.width) return;
      T.pts.push({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 400, t: performance.now() });
      if (!T.raf) T.raf = requestAnimationFrame(paint);
    };
    surf.addEventListener("pointerdown", (e) => { T.down = true; T.pts.push(null); add(e); });
    surf.addEventListener("pointermove", (e) => { if (T.down) add(e); });
    for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) surf.addEventListener(ev, () => { T.down = false; });
    const paint = () => {
      T.raf = 0;
      const now = performance.now(), keep = 1500;
      T.pts = T.pts.filter((p) => p === null || now - p.t < keep);
      const svg = surf.querySelector(".rb-backdrop"); if (!svg) return;
      const segs = []; let cur = [];
      for (const p of T.pts) { if (p === null) { if (cur.length) segs.push(cur); cur = []; } else cur.push(p); }
      if (cur.length) segs.push(cur);
      svg.innerHTML = segs.map((s) => s.slice(1).map((p, i) => `<line x1="${s[i].x}" y1="${s[i].y}" x2="${p.x}" y2="${p.y}" stroke="var(--es-accent)" stroke-width="4" stroke-linecap="round" vector-effect="non-scaling-stroke" opacity="${Math.max(0, 1 - (now - p.t) / keep).toFixed(2)}"></line>`).join("")).join("");
      if (T.pts.some((p) => p)) T.raf = requestAnimationFrame(paint);
    };
  }
  layer.innerHTML = "";
}

let voice = null, mpe = null; const pending = [];
async function ensureVoice() {
  if (voice) return voice;
  voice = await openVoice(); mpe = createMpe(voice);
  const e = getEngine("clair");
  voice.load(makePreset({ engine: "clair", params: e.presets.Clearwater, name: "Clair: Clearwater" }));
  return voice;
}
function handle(ev) {
  if (!mpe) { pending.push(ev); ensureVoice().then(() => { for (const e of pending.splice(0)) mpe[e.type](e.id, e.pitch, e); }).catch(() => {}); return; }
  mpe[ev.type](ev.id, ev.pitch, ev);
}
for (const [id, backdrop, label] of [["b-a", lenses, "Capture lenses"], ["b-b", thread, "Glide thread"], ["b-c", trail, "Trail"]])
  createRibbons($(id), { ribbons: RIBBONS.map((r) => ({ ...r })), bend: 1, label: `${label}: two ribbons`, onNote: handle, backdrop });
