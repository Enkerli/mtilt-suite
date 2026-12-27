// SPDX-License-Identifier: CC0-1.0
/**
 * Ribbons: the suite's shared playing surface for free pitch over a set, from Swoop (docs/SWOOP.md on
 * swoop/first-slice), drawn to the "MTILT design language" rules: on paper, with an ink edge, every target a tick,
 * the held note in the piece's accent. Swoop's swoops and colours are Swoop's own and are not drawn here.
 *
 * A ribbon runs low to high, bottom to top. Each target (a note of the ribbon's set) holds still; between two
 * targets the finger draws a continuous curve. Stability says how much holds: 0 % no plateau, 100 % targets only;
 * the shaded band around each tick shows it. Sideways motion bends from where you touched (by `bend` semitones at
 * the edge) and brightens; with bend 0 it only brightens. A pen's pressure presses.
 *
 * Dense sets: a target gets a named pill only where there are 28 px for it; under 28 px per note only the tonic and
 * the ribbon's guide tones (`guides`, pitch classes) are named, the rest stay ticks; under 12 px per note the ribbon
 * shows a window of an octave and a half that follows the finger (it re-centres when a note ends) and the keys.
 *
 * Keys, as in Swoop: Tab to a ribbon; Up and Down choose a target (announced); hold Space or Enter to sound it;
 * while it sounds, Up and Down glide to the next target and Left and Right bend; Escape lets go.
 *
 *   const r = createRibbons(el, { ribbons: [{ name: "Guides", set, low: 52, high: 76, stability: 100, guides: [5, 0] }],
 *     onNote: (e) => mpe[e.type](e.id, e.pitch, e) });       // e: { type: on|move|off, id, pitch, timbre, press }
 *   r.update({ ribbons: […] });                              // a new chord: held fingers glide to the new targets
 *
 * Sliding pitch, the glide thread (Alex's pick from the fluid-pitch study): one ink line runs up each ribbon, straight
 * through every target's hold and swinging out between targets as far as pitch is free to move there, so a ribbon at
 * 100 % stability shows a straight line and one at 0 % a wide wave. On by default (`thread: false` turns it off); it
 * redraws with the stability, and a `backdrop` replaces it (Swoop draws its own swoops instead).
 *
 * Two hooks for a piece's own voice, used only by Swoop: a ribbon's `look` ({ bg, fg, "bg-dark", "fg-dark" }, set
 * as --rb-* properties with the class own-look, for the page to style), and `backdrop(lane, layer)`, called after
 * every layout with the lane (its visible targets in lane.vt, top to bottom from high to low) and an empty SVG
 * behind the ticks, for the page to draw in.
 */
import { membersBetween, pitchWords, setWords, PC_NAMES } from "./set.js";

let uid = 0;
const SVG = "http://www.w3.org/2000/svg";

export function createRibbons(host, opts = {}) {
  const s = { ribbons: [], bend: 1, glide: 90, label: "Ribbons", showStability: true, thread: true, onNote: () => {}, onStability: null, onHead: null, ...opts };
  const id = `rb${++uid}`;
  const WINDOW = 18, NAMED_PX = 28, WINDOW_PX = 12;
  const board = document.createElement("div");
  board.className = "rb-board";
  board.setAttribute("role", "group");
  const help = document.createElement("p");
  help.className = "sr-only";
  help.id = `${id}-help`;
  help.textContent = "Up and down arrows choose a note. Hold Space or Enter to play it; while it plays, up and down glide to the next note and left and right bend. Escape lets go.";
  host.replaceChildren(board, help);

  const touches = new Map(); // pointerId | "k<ribbon>" → touch
  let lanes = [];

  // ── drawing ──────────────────────────────────────────────────────────────
  function render() {
    for (const [key, t] of touches) end(key, t);
    board.setAttribute("aria-label", s.label);
    board.style.setProperty("--rb-n", String(Math.max(1, s.ribbons.length)));
    board.replaceChildren();
    lanes = s.ribbons.map((r, k) => {
      const art = document.createElement("article");
      art.className = "rb";
      // A piece's own look for its ribbons (Swoop's colours), as light and dark pairs; its page styles .rb.own-look.
      if (r.look) {
        art.classList.add("own-look");
        for (const [k2, v] of Object.entries(r.look)) art.style.setProperty(`--rb-${k2}`, v);
      }
      const head = document.createElement(s.onHead ? "button" : "div");
      head.className = "rb-head";
      if (s.onHead) { head.type = "button"; head.setAttribute("aria-haspopup", "dialog"); head.onclick = () => s.onHead(k); }
      const surf = document.createElement("div");
      surf.className = "rb-surface";
      surf.tabIndex = 0;
      surf.setAttribute("role", "slider");
      surf.setAttribute("aria-orientation", "vertical");
      surf.setAttribute("aria-describedby", help.id);
      art.append(head, surf);
      const lane = { k, r, art, head, surf, targets: [], vt: [], v0: 0, center: null, marks: [], cursor: 0 };
      if (s.showStability) {
        const st = document.createElement("label");
        st.className = "rb-stab";
        st.innerHTML = `<span>Stability</span><input type="range" min="0" max="100" step="1"><output></output>`;
        const inp = st.querySelector("input"), out = st.querySelector("output");
        inp.setAttribute("aria-label", `${r.name} stability`);
        inp.value = String(r.stability ?? 60);
        out.textContent = `${inp.value}%`;
        inp.oninput = () => {
          lane.r.stability = Number(inp.value);
          out.textContent = `${inp.value}%`;
          layout(lane);
          for (const t of touches.values()) if (t.k === k && t.pointer) place(t);
          s.onStability?.(k, lane.r.stability);
        };
        art.append(st);
      }
      board.append(art);
      fillLane(lane);
      hook(lane);
      return lane;
    });
  }
  function fillLane(lane) {
    const r = lane.r;
    lane.targets = membersBetween(r.set ?? { pcs: [...Array(12).keys()] }, r.low, r.high);
    if (!lane.targets.length) lane.targets = [Math.round((r.low + r.high) / 2)];
    lane.cursor = Math.min(lane.cursor || Math.floor(lane.targets.length / 2), lane.targets.length - 1);
    const words = r.set ? setWords(r.set) : "every pitch";
    lane.head.innerHTML = `<span class="rb-name"></span><code class="rb-set"></code>`;
    lane.head.querySelector(".rb-name").textContent = r.name;
    lane.head.querySelector(".rb-set").textContent = r.tag ?? (r.set ? `${PC_NAMES[r.set.tonic]} ${r.set.short ?? ""}`.trim() : "");
    if (s.onHead) lane.head.setAttribute("aria-label", `${r.name}: ${words}. Change this ribbon's set`);
    lane.surf.setAttribute("aria-label", `${r.name} ribbon, ${words}`);
    layout(lane);
  }
  const surfH = (lane) => lane.surf.clientHeight || 300;
  /** Which targets show (all, or a window of an octave and a half around lane.center), and how each is drawn. */
  function layout(lane) {
    const all = lane.targets, h = surfH(lane);
    if (h / all.length < WINDOW_PX && all.length > 1) {
      const c = lane.center ?? (all[0] + all[all.length - 1]) / 2;
      let lo = Math.max(all[0], c - WINDOW / 2);
      const hi = Math.min(all[all.length - 1], lo + WINDOW);
      lo = Math.max(all[0], hi - WINDOW);
      lane.v0 = all.findIndex((p) => p >= lo - 1e-6);
      const v1 = all.findLastIndex((p) => p <= hi + 1e-6);
      lane.vt = all.slice(lane.v0, v1 + 1);
    } else { lane.v0 = 0; lane.vt = all; }
    lane.surf.querySelectorAll(".rb-tick, .rb-pill, .rb-more").forEach((e) => e.remove());
    const n = lane.vt.length, per = h / n, st = Math.max(0, Math.min(1, (lane.r.stability ?? 60) / 100));
    const guides = new Set(lane.r.guides ?? []);
    lane.marks = lane.vt.map((p, i) => {
      const pc = ((Math.round(p) % 12) + 12) % 12, tonic = !!lane.r.set && pc === lane.r.set.tonic;
      const top = `${(1 - (i + 0.5) / n) * 100}%`;
      const tick = document.createElement("span");
      tick.className = "rb-tick" + (tonic ? " tonic" : "");
      tick.setAttribute("aria-hidden", "true");
      tick.style.top = top;
      tick.style.height = `${Math.max(3, Math.min(per, st * per))}px`;
      lane.surf.append(tick);
      let pill = null;
      if (per >= NAMED_PX || tonic || guides.has(pc)) {
        pill = document.createElement("span");
        pill.className = "rb-pill";
        pill.setAttribute("aria-hidden", "true");
        pill.style.top = top;
        pill.innerHTML = `<b>${PC_NAMES[pc]}</b><small>${Math.floor(Math.round(p) / 12) - 1}</small>`;
        lane.surf.append(pill);
      }
      return { tick, pill };
    });
    // A backdrop the piece draws behind the ticks (Swoop's swoops), redrawn with every layout.
    lane.surf.querySelector(".rb-backdrop")?.remove();
    if (s.backdrop || s.thread) {
      const layer = document.createElementNS(SVG, "svg");
      layer.setAttribute("class", s.backdrop ? "rb-backdrop" : "rb-backdrop rb-thread");
      layer.setAttribute("aria-hidden", "true");
      lane.surf.prepend(layer);
      (s.backdrop ?? thread)(lane, layer);
    }
    // a pill that would overlap the one below it stays a tick
    let last = -Infinity;
    lane.marks.forEach((m, i) => { if (!m.pill) return; const y = (i + 0.5) * per; if (y - last < 24) { m.pill.remove(); m.pill = null; } else last = y; });
    if (lane.vt.length < all.length) {
      const below = lane.v0, above = all.length - lane.v0 - lane.vt.length;
      if (above) lane.surf.insertAdjacentHTML("beforeend", `<span class="rb-more up" aria-hidden="true">▲ ${above} higher</span>`);
      if (below) lane.surf.insertAdjacentHTML("beforeend", `<span class="rb-more down" aria-hidden="true">▼ ${below} lower</span>`);
    }
    announce(lane);
  }
  /** The glide thread, in a 100 × 400 box stretched to the ribbon: straight through each hold (as tall as the stability
   *  shades it), curving out between holds by how free pitch is there, to alternate sides so it reads as one line. */
  function thread(lane, layer) {
    layer.setAttribute("viewBox", "0 0 100 400");
    layer.setAttribute("preserveAspectRatio", "none");
    const n = lane.vt.length, per = 400 / n, st = Math.max(0, Math.min(1, (lane.r.stability ?? 60) / 100));
    const y = (i) => (1 - (i + 0.5) / n) * 400, hh = (st * per) / 2, swing = (1 - st) * 34;
    let d = `M50 400 L50 ${y(0) + hh}`;
    for (let i = 0; i < n; i++) {
      d += ` L50 ${y(i) - hh}`;
      if (i < n - 1) {
        const a = y(i) - hh, b = y(i + 1) + hh, x = 50 + swing * ((lane.v0 + i) % 2 ? -1 : 1);
        d += ` C${x} ${a - (a - b) * 0.3} ${x} ${b + (a - b) * 0.3} 50 ${b}`;
      }
    }
    const path = document.createElementNS(SVG, "path");
    path.setAttribute("d", `${d} L50 0`);
    path.setAttribute("vector-effect", "non-scaling-stroke");
    layer.append(path);
  }
  /** Follow the finger or the keys: a windowed ribbon re-centres on `pitch` (never while a finger is down on it). */
  function follow(lane, pitch) {
    if (lane.vt.length === lane.targets.length) return;
    for (const t of touches.values()) if (t.k === lane.k && t.pointer) return;
    const lo = lane.vt[0], hi = lane.vt[lane.vt.length - 1];
    if (pitch > lo + 3 && pitch < hi - 3) return;
    lane.center = pitch;
    layout(lane);
  }
  function announce(lane) {
    const n = lane.targets.length, i = lane.cursor;
    lane.surf.setAttribute("aria-valuemin", "1");
    lane.surf.setAttribute("aria-valuemax", String(n));
    lane.surf.setAttribute("aria-valuenow", String(i + 1));
    lane.surf.setAttribute("aria-valuetext", `${pitchWords(lane.targets[i])}, note ${i + 1} of ${n}`);
    const vi = i - lane.v0, focused = document.activeElement === lane.surf;
    lane.marks.forEach((m, j) => { const on = focused && j === vi; m.tick.classList.toggle("kbd", on); m.pill?.classList.toggle("kbd", on); });
  }

  // ── where a finger is → which pitch ──────────────────────────────────────
  /** u: 0 at the lowest shown target's centre … n−1 at the highest; the stability decides how much of each step holds. */
  function pitchAt(lane, u) {
    const t = lane.vt, n = t.length;
    if (n === 1) return t[0];
    u = Math.max(0, Math.min(n - 1, u));
    const i = Math.min(n - 2, Math.floor(u)), f = u - i, h = Math.min(0.5, (lane.r.stability ?? 60) / 200);
    if (f <= h) return t[i];
    if (f >= 1 - h) return t[i + 1];
    const w = (f - h) / (1 - 2 * h);
    return t[i] + (t[i + 1] - t[i]) * w;
  }
  const uOf = (lane, clientY) => { const r = lane.surf.getBoundingClientRect(); const fy = (clientY - r.top) / r.height; return (1 - fy) * lane.vt.length - 0.5; };
  const nearestIndex = (list, pitch) => list.reduce((b, p, i) => (Math.abs(p - pitch) < Math.abs(list[b] - pitch) ? i : b), 0);

  function place(t) {
    const lane = lanes[t.k];
    const base = t.pointer ? pitchAt(lane, uOf(lane, t.y)) : t.base;
    const r = lane.surf.getBoundingClientRect();
    const side = t.pointer ? Math.max(-1, Math.min(1, (t.x - t.x0) / Math.max(40, r.width / 2))) : t.side;
    t.pitch = base + (s.bend ? side * s.bend : 0);
    t.timbre = Math.min(1, 0.45 + 0.55 * Math.abs(side));
    const n = lane.vt.length, near = nearestIndex(lane.vt, base);
    const fy = t.pointer ? (t.y - r.top) / r.height : 1 - (near + 0.5) / n;
    const fx = t.pointer ? (t.x - r.left) / r.width : 0.5 + side * 0.35;
    t.dot.style.top = `${Math.max(0, Math.min(1, fy)) * 100}%`;
    t.dot.style.left = `${Math.max(0, Math.min(1, fx)) * 100}%`;
    t.dot.querySelector("span").textContent = pitchWords(t.pitch);
    const hit = nearestIndex(lane.vt, t.pitch);
    lane.marks.forEach((m, j) => { const on = Math.abs(lane.vt[j] - t.pitch) < 0.05 && j === hit; m.tick.classList.toggle("hit", on); m.pill?.classList.toggle("hit", on); });
  }
  function dot(lane) {
    const d = document.createElement("div");
    d.className = "rb-finger";
    d.setAttribute("aria-hidden", "true");
    d.innerHTML = "<span></span>";
    lane.surf.append(d);
    return d;
  }
  const pressOf = (e) => (e.pointerType === "pen" && e.pressure > 0 ? e.pressure : 0.6);
  function start(key, t) {
    touches.set(key, t);
    place(t);
    s.onNote({ type: "on", id: `rb-${key}`, pitch: t.pitch, timbre: t.timbre, press: t.press });
  }
  function moved(key, t) {
    const was = t.pitch, wt = t.timbre;
    place(t);
    if (Math.abs(t.pitch - was) < 0.002 && Math.abs(t.timbre - wt) < 0.01) return;
    s.onNote({ type: "move", id: `rb-${key}`, pitch: t.pitch, timbre: t.timbre, press: t.press });
  }
  function end(key, t = touches.get(key)) {
    if (!t) return;
    touches.delete(key);
    t.dot.remove();
    const lane = lanes[t.k];
    lane?.marks.forEach((m) => { m.tick.classList.remove("hit"); m.pill?.classList.remove("hit"); });
    s.onNote({ type: "off", id: `rb-${key}`, pitch: t.pitch });
    if (lane && t.pointer) follow(lane, t.pitch);
  }

  function hook(lane) {
    const { surf, k } = lane;
    surf.addEventListener("pointerdown", (e) => {
      if (e.button > 0) return;
      e.preventDefault();
      surf.focus({ preventScroll: true });
      surf.setPointerCapture?.(e.pointerId);
      start(e.pointerId, { k, pointer: true, x: e.clientX, y: e.clientY, x0: e.clientX, press: pressOf(e), dot: dot(lane) });
    });
    surf.addEventListener("pointermove", (e) => {
      const t = touches.get(e.pointerId);
      if (!t) return;
      t.x = e.clientX; t.y = e.clientY; t.press = pressOf(e);
      moved(e.pointerId, t);
    });
    for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) surf.addEventListener(ev, (e) => end(e.pointerId));

    const key = `k${k}`;
    surf.addEventListener("focus", () => announce(lane));
    surf.addEventListener("blur", () => { end(key); announce(lane); });
    surf.addEventListener("keydown", (e) => {
      const t = touches.get(key);
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (e.repeat || t) return;
        follow(lane, lane.targets[lane.cursor]);
        start(key, { k, pointer: false, base: lane.targets[lane.cursor], side: 0, press: 0.6, dot: dot(lane) });
      } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        const d = e.key === "ArrowUp" ? 1 : -1;
        lane.cursor = Math.max(0, Math.min(lane.targets.length - 1, lane.cursor + d));
        follow(lane, lane.targets[lane.cursor]);
        announce(lane);
        if (t) glide(key, t, lane.targets[lane.cursor]);
      } else if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && t) {
        e.preventDefault();
        t.side = e.key === "ArrowRight" ? 1 : -1;
        moved(key, t);
      } else if (e.key === "Escape" && t) {
        e.preventDefault();
        end(key);
      }
    });
    surf.addEventListener("keyup", (e) => {
      const t = touches.get(key);
      if (!t) return;
      if (e.key === " " || e.key === "Enter") end(key);
      else if (e.key === "ArrowLeft" || e.key === "ArrowRight") { t.side = 0; moved(key, t); }
    });
  }
  function glide(key, t, to) {
    const from = t.base, t0 = performance.now(), dur = Math.max(1, s.glide);
    t.goal = to;
    const stepFn = (now) => {
      if (touches.get(key) !== t || t.goal !== to) return;
      const f = Math.min(1, (now - t0) / dur);
      t.base = from + (to - from) * (1 - (1 - f) ** 2);
      moved(key, t);
      if (f < 1) requestAnimationFrame(stepFn);
    };
    requestAnimationFrame(stepFn);
  }

  // a new chord or set: fingers still down glide to their nearest new target and go on from there
  function update(next) {
    const keepTouches = next.ribbons && lanes.length === next.ribbons.length && !("bend" in next && next.bend !== s.bend);
    Object.assign(s, next);
    if (!next.ribbons && !("bend" in next) && !("showStability" in next) && !("label" in next)) return; // glide only
    if (!keepTouches) { render(); return; }
    lanes.forEach((lane, k) => { lane.r = s.ribbons[k]; fillLane(lane); });
    for (const [key, t] of touches) {
      const lane = lanes[t.k];
      if (!t.pointer) { lane.cursor = nearestIndex(lane.targets, t.base); glide(key, t, lane.targets[lane.cursor]); }
      else moved(key, t);
    }
  }

  let lastH = 0;
  const ro = typeof ResizeObserver === "function" ? new ResizeObserver(() => {
    const h = lanes[0] ? surfH(lanes[0]) : 0;
    if (Math.abs(h - lastH) < 2 || touches.size) return;
    lastH = h; lanes.forEach(layout);
  }) : null;
  ro?.observe(board);
  render();
  return {
    el: board,
    update,
    get state() { return { ...s }; },
    /** Light a target for a pitch arriving from elsewhere (a partner's reply, a controller), for `ms` milliseconds. */
    ghost(pitch, ms = 400) {
      for (const lane of lanes) {
        if (pitch < lane.r.low - 0.5 || pitch > lane.r.high + 0.5) continue;
        const m = lane.marks[nearestIndex(lane.vt, pitch)];
        if (!m) return;
        for (const e of [m.tick, m.pill]) e?.classList.add("ghost");
        setTimeout(() => { for (const e of [m.tick, m.pill]) e?.classList.remove("ghost"); }, ms);
        return;
      }
    },
    destroy() { ro?.disconnect(); for (const [key] of touches) end(key); board.remove(); help.remove(); },
  };
}
