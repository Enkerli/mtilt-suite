// SPDX-License-Identifier: CC0-1.0
/**
 * Ribbons: the suite's one playing surface, as Swoop plays it (docs/SWOOP.md on swoop/first-slice), used here by
 * every piece that plays notes, so the same gesture does the same thing everywhere.
 *
 * A ribbon runs low to high, bottom to top. Its targets are the notes of a pitch-class set in its range, printed
 * as pills. Each target holds still; between two targets the finger draws a continuous curve. The ribbon's
 * stability says how much holds: at 0 % there is no plateau (every pitch between is reachable), at 100 % only the
 * targets sound. Sideways motion bends from where you touched (by `bend` semitones at the ribbon's edge) and
 * brightens; with bend 0 it only brightens. A pen's pressure presses.
 *
 * Keys, the same as Swoop's: Tab to a ribbon; ↑ and ↓ choose a target (announced); hold Space or Enter to sound
 * it; while it sounds, ↑ and ↓ glide to the next target and ← and → bend; Escape lets go.
 *
 *   const r = createRibbons(el, {
 *     ribbons: [{ name: "Guides", set, low: 52, high: 76, stability: 100 }, …],
 *     onNote: (e) => mpe[e.type](e.id, e.pitch, e),          // e: { type: on|move|off, id, pitch, timbre, press }
 *   });
 *   r.update({ ribbons: […] });                              // a new chord: held fingers glide to the new targets
 *
 * The colours are Swoop's four (paper and ink in the light theme, ink and paper in the dark one).
 */
import { membersBetween, pitchWords, setWords, PC_NAMES } from "./set.js";

let uid = 0;

export function createRibbons(host, opts = {}) {
  const s = { ribbons: [], bend: 1, glide: 90, label: "Ribbons", showStability: true, onNote: () => {}, onStability: null, onHead: null, ...opts };
  const id = `rb${++uid}`;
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
      art.className = `rb rb-c${(r.colour ?? k) % 4}`;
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
      if (s.showStability) {
        const st = document.createElement("label");
        st.className = "rb-stab";
        st.innerHTML = `<span>Stability</span><input type="range" min="0" max="100" step="1"><output class="num"></output>`;
        const inp = st.querySelector("input"), out = st.querySelector("output");
        inp.setAttribute("aria-label", `${r.name} stability`);
        inp.value = String(r.stability ?? 60);
        out.textContent = `${inp.value}%`;
        inp.oninput = () => {
          r.stability = Number(inp.value);
          out.textContent = `${inp.value}%`;
          sizePills(lane);
          for (const t of touches.values()) if (t.k === k && t.pointer) place(t);
          s.onStability?.(k, r.stability);
        };
        art.append(st);
      }
      board.append(art);
      const lane = { k, r, art, head, surf, targets: [], pills: [], cursor: 0 };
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
    lane.surf.querySelectorAll(".rb-pill").forEach((p) => p.remove());
    const n = lane.targets.length;
    lane.pills = lane.targets.map((p, i) => {
      const pill = document.createElement("span");
      pill.className = "rb-pill";
      pill.setAttribute("aria-hidden", "true");
      pill.style.top = `${(1 - (i + 0.5) / n) * 100}%`;
      const pc = ((Math.round(p) % 12) + 12) % 12;
      pill.innerHTML = `<b>${PC_NAMES[pc]}</b><small>${Math.floor(Math.round(p) / 12) - 1}</small>`;
      if (r.set && pc === r.set.tonic) pill.classList.add("tonic");
      lane.surf.append(pill);
      return pill;
    });
    sizePills(lane);
    announce(lane);
  }
  function sizePills(lane) {
    const h = lane.surf.clientHeight || 320, n = lane.targets.length, st = (lane.r.stability ?? 60) / 100;
    for (const p of lane.pills) p.style.height = `${Math.max(24, Math.min(64, (st * h) / n))}px`;
  }
  function announce(lane) {
    const n = lane.targets.length, i = lane.cursor;
    lane.surf.setAttribute("aria-valuemin", "1");
    lane.surf.setAttribute("aria-valuemax", String(n));
    lane.surf.setAttribute("aria-valuenow", String(i + 1));
    lane.surf.setAttribute("aria-valuetext", `${pitchWords(lane.targets[i])}, note ${i + 1} of ${n}`);
    lane.pills.forEach((p, j) => p.classList.toggle("kbd", j === i && document.activeElement === lane.surf));
  }

  // ── where a finger is → which pitch ──────────────────────────────────────
  /** u: 0 at the lowest target's centre … n−1 at the highest; the stability decides how much of each step holds. */
  function pitchAt(lane, u) {
    const t = lane.targets, n = t.length;
    if (n === 1) return t[0];
    u = Math.max(0, Math.min(n - 1, u));
    const i = Math.min(n - 2, Math.floor(u)), f = u - i, h = Math.min(0.5, (lane.r.stability ?? 60) / 200);
    if (f <= h) return t[i];
    if (f >= 1 - h) return t[i + 1];
    const w = (f - h) / (1 - 2 * h);
    return t[i] + (t[i + 1] - t[i]) * w;
  }
  const uOf = (lane, clientY) => { const r = lane.surf.getBoundingClientRect(); const fy = (clientY - r.top) / r.height; return (1 - fy) * lane.targets.length - 0.5; };
  const nearestIndex = (lane, pitch) => lane.targets.reduce((b, p, i) => (Math.abs(p - pitch) < Math.abs(lane.targets[b] - pitch) ? i : b), 0);

  function place(t) {
    const lane = lanes[t.k];
    const base = t.pointer ? pitchAt(lane, uOf(lane, t.y)) : t.base;
    const r = lane.surf.getBoundingClientRect();
    const side = t.pointer ? Math.max(-1, Math.min(1, (t.x - t.x0) / Math.max(40, r.width / 2))) : t.side;
    t.pitch = base + (s.bend ? side * s.bend : 0);
    t.timbre = Math.min(1, 0.45 + 0.55 * Math.abs(side));
    // the dot sits under the finger; a key's dot sits on its target
    const n = lane.targets.length;
    const fy = t.pointer ? (t.y - r.top) / r.height : 1 - (nearestIndex(lane, base) + 0.5) / n;
    const fx = t.pointer ? (t.x - r.left) / r.width : 0.5 + side * 0.35;
    t.dot.style.top = `${Math.max(0, Math.min(1, fy)) * 100}%`;
    t.dot.style.left = `${Math.max(0, Math.min(1, fx)) * 100}%`;
    t.dot.querySelector("span").textContent = pitchWords(t.pitch);
    const near = nearestIndex(lane, t.pitch);
    lane.pills.forEach((p, j) => p.classList.toggle("hit", Math.abs(lane.targets[j] - t.pitch) < 0.05 && j === near));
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
    lanes[t.k]?.pills.forEach((p) => p.classList.remove("hit"));
    s.onNote({ type: "off", id: `rb-${key}`, pitch: t.pitch });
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

    // keys
    const key = `k${k}`;
    surf.addEventListener("focus", () => announce(lane));
    surf.addEventListener("blur", () => { end(key); lane.pills.forEach((p) => p.classList.remove("kbd")); });
    surf.addEventListener("keydown", (e) => {
      const t = touches.get(key);
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (e.repeat || t) return;
        start(key, { k, pointer: false, base: lane.targets[lane.cursor], side: 0, press: 0.6, dot: dot(lane) });
      } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        const d = e.key === "ArrowUp" ? 1 : -1;
        lane.cursor = Math.max(0, Math.min(lane.targets.length - 1, lane.cursor + d));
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
    if (!keepTouches) { render(); return; }
    lanes.forEach((lane, k) => { lane.r = s.ribbons[k]; fillLane(lane); });
    for (const [key, t] of touches) {
      const lane = lanes[t.k];
      if (!t.pointer) { lane.cursor = nearestIndex(lane, t.base); glide(key, t, lane.targets[lane.cursor]); }
      else moved(key, t);
    }
  }

  const ro = typeof ResizeObserver === "function" ? new ResizeObserver(() => lanes.forEach(sizePills)) : null;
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
        const p = lane.pills[nearestIndex(lane, pitch)];
        p?.classList.add("ghost");
        setTimeout(() => p?.classList.remove("ghost"), ms);
        return;
      }
    },
    destroy() { ro?.disconnect(); for (const [key] of touches) end(key); board.remove(); help.remove(); },
  };
}
