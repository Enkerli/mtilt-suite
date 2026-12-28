// SPDX-License-Identifier: CC0-1.0
/**
 * Ribbons: the suite's playing surface for free pitch over a set. A ribbon runs low to high, bottom to top. Each
 * target (a note of its set) holds still, and between two targets the finger draws a continuous curve. Stability says
 * how much holds: at 100 % only the targets sound, at 0 % nothing holds.
 *
 *   const r = createRibbons(el, {
 *     ribbons: [{ name: "Low", set: { pcs, tonic, name: "Major pentatonic" }, low: 45, high: 62, stability: 85 }],
 *     onNote: (e) => synth[e.type](e.id, e.pitch, e),   // { type: on | move | off, id, pitch, timbre, press }
 *   });
 *   r.update({ ribbons: [...] });   // a new chord: held notes glide to the nearest new target
 *
 * Moving sideways bends from where you touched, by `bend` semitones at the edge, and brightens; with bend 0 it only
 * brightens. A pen's pressure presses.
 *
 * The board never scrolls, since nobody can play while scrolling: the ribbons share the width, 44 px each at the
 * least, so a 320 px screen has room for six. Every target has a tick. Where there are 28 px a note each is named,
 * and under that only the tonic and the ribbon's `guides`. Under 12 px a note the ribbon shows a window of an octave
 * and a half, which moves when a note ends or the keys leave it.
 *
 * The glide thread shows where pitch slides: one ink line, straight through each target's hold and swinging out between
 * targets as far as the stability lets pitch move. `thread: false` turns it off.
 *
 * Two hooks for a piece's own voice (Swoop's): a ribbon's `look`, an object whose entries become --es-ribbon-*
 * properties on that ribbon, with the class es-ribbon-look for the piece's page to style; and `backdrop(lane, layer)`,
 * called after every layout with an empty SVG behind the ticks, which replaces the thread. lane.vt holds the targets
 * on show, low to high; lane.v0 is the first one's place in the whole ribbon.
 *
 * A piece that already has its own way of turning a gesture into sound passes `feel(gesture, lane)`, which answers
 * { base, pitch, timbre, press } in place of this file's (Swoop's is shared with its hardware). A ribbon can also
 * spell its own notes: `names(pitch)` answers [note, small], a chord's spelling and a degree for example, and
 * `words` says its set.
 *
 * A ribbon can also have places that aren't pitches, steps above or below another ribbon's line for example: `targets`
 * lists them, low to high, `names` writes them, and `feel` answers with the place as `base` and the note as `pitch`,
 * null where that place has none. `refresh(ribbon)` works its held notes out again when what `feel` reads has changed.
 * `aside` draws a ribbon narrower, with a dashed edge: one that adds to the others. `stability: null` means only the
 * targets sound, with no slider for it. `quiet(ids)` fades the fingers whose notes a piece is holding back.
 *
 * A finger held through a new chord lands on the nearest new target and moves on from there, wherever it is on the
 * ribbon, so a common tone stays put.
 *
 * Keys: Tab to a ribbon; Up and Down choose a note, Home and End the lowest and highest; hold Space or Enter to sound
 * it; while it sounds Up and Down glide, Left and Right bend, Escape lets go.
 *
 * The look is in tokens/components.css (.es-ribbon*); its height is --es-ribbons-h.
 */
import { createSlider } from "./slider.js";
import { NOTE_NAMES, membersBetween, pcOf, pitchWords, setWords, spokenNote, spokenPitch } from "./pitch-words.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const WINDOW = 18, NAMED_PX = 28, WINDOW_PX = 12, PILL_PX = 24, PRESS = 0.6;
const EVERY = { pcs: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], tonic: null };
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const part = (tag, cls, text = "") => {
  const e = document.createElement(tag);
  e.className = cls;
  e.textContent = text;
  return e;
};
const nearest = (list, pitch) => list.reduce((b, p, i) => (Math.abs(p - pitch) < Math.abs(list[b] - pitch) ? i : b), 0);
const holdOf = (r) => (r.stability === null ? 1 : clamp((r.stability ?? 60) / 100, 0, 1));
let uid = 0;

/** @param {Element} host emptied @param {object} [opts] see ribbons.d.ts */
export function createRibbons(host, opts = {}) {
  const s = { ribbons: [], bend: 1, glide: 90, label: "Ribbons", showStability: true, thread: true, backdrop: null, feel: null, hidden: false, onNote: null, onStability: null, onHead: null, ...opts };
  const id = `ribbons${++uid}`;
  const root = part("div", "es-ribbons"), board = part("div", "es-ribbons-board"), stabs = part("div", "es-ribbons-stability"), help = part("p", "es-sr-only");
  board.setAttribute("role", "group");
  help.id = `${id}-help`;
  root.append(board, help, stabs);
  host.replaceChildren(root);

  const touches = new Map(); // pointer id, or "k0" for the keys on ribbon 0 → what sounds
  let lanes = [], laidOut = [0, 0];

  // ── drawing ─────────────────────────────────────────────────────────────
  function render() {
    for (const key of [...touches.keys()]) end(key);
    for (const lane of lanes) lane.slider?.destroy();
    root.hidden = !!s.hidden;
    board.setAttribute("aria-label", s.label);
    board.style.setProperty("--es-ribbons-n", String(Math.max(1, s.ribbons.length)));
    columns();
    helpWords();
    board.replaceChildren();
    stabs.replaceChildren();
    stabs.hidden = !s.showStability;
    lanes = s.ribbons.map((r, k) => {
      const el = part("div", "es-ribbon"), head = part(s.onHead ? "button" : "div", "es-ribbon-head"), surface = part("div", "es-ribbon-surface");
      if (s.onHead) { head.type = "button"; head.setAttribute("aria-haspopup", "dialog"); head.addEventListener("click", () => s.onHead?.(k)); }
      surface.tabIndex = 0;
      surface.setAttribute("role", "slider");
      surface.setAttribute("aria-orientation", "vertical");
      surface.setAttribute("aria-describedby", help.id);
      el.append(head, surface);
      board.append(el);
      const lane = { k, r, el, head, surface, targets: [], vt: [], v0: 0, centre: null, marks: [], cursor: null, slider: null, byKeys: false };
      if (s.showStability) {
        lane.slider = createSlider(stabs.appendChild(part("div", "")), {
          label: `${r.name} stability`, min: 0, max: 100, step: 1, value: r.stability ?? 60, compact: true, format: (v) => `${Math.round(v)}%`,
          onChange: (v) => {
            lane.r = { ...lane.r, stability: v };
            s.ribbons = s.ribbons.map((x, i) => (i === k ? lane.r : x));
            layout(lane);
            s.onStability?.(k, v); // first, so a piece knows before the notes move
            for (const [key, t] of touches) if (t.k === k) moved(key, t);
          },
        });
      }
      listen(lane);
      fill(lane);
      return lane;
    });
    laidOut = size();
  }

  /** Asides are narrower; without one the stylesheet's equal columns stand. */
  function columns() {
    board.style.gridTemplateColumns = s.ribbons.some((r) => r.aside) ? s.ribbons.map((r) => `minmax(44px, ${r.aside ? ".72fr" : "1fr"})`).join(" ") : "";
  }

  function helpWords() {
    help.textContent = `Up and down arrows choose a note. Hold Space or Enter to play it; while it plays, up and down glide to the next note and left and right ${s.bend ? "bend" : "brighten"}. Escape lets go.`;
  }

  /** Targets, names and look from lane.r. `near`: the note the keys were on, to stay close to. */
  function fill(lane, near = null) {
    const { r } = lane, set = r.set ?? EVERY;
    lane.targets = r.targets ? [...r.targets] : membersBetween(set, r.low, r.high);
    if (!lane.targets.length) lane.targets = [Math.round((r.low + r.high) / 2)];
    lane.cursor = near === null ? Math.floor(lane.targets.length / 2) : nearest(lane.targets, near);
    const words = r.words ?? (r.set ? setWords(r.set) : r.targets ? "" : "every pitch");
    const tag = r.tag ?? (r.set ? r.set.name ?? NOTE_NAMES[r.set.tonic] : "");
    lane.head.replaceChildren(part("span", "es-ribbon-name", r.name), part("span", "es-ribbon-set", tag));
    if (s.onHead) lane.head.setAttribute("aria-label", [r.name, words].filter(Boolean).join(": "));
    lane.surface.setAttribute("aria-label", [`${r.name} ribbon`, words].filter(Boolean).join(", "));
    lane.el.classList.toggle("es-aside", !!r.aside);
    lane.el.classList.toggle("es-steps", !!r.targets);
    lane.el.classList.toggle("es-ribbon-look", !!r.look);
    for (const [name, v] of Object.entries(r.look ?? {})) lane.el.style.setProperty(`--es-ribbon-${name}`, v);
    if (lane.slider) {
      lane.slider.update({ label: `${r.name} stability`, value: r.stability ?? 60 });
      lane.slider.el.parentElement.hidden = r.stability === null;
    }
    layout(lane);
  }

  const size = () => [lanes[0]?.surface.clientWidth || 0, lanes[0]?.surface.clientHeight || 0];

  /** Which targets show (all, or the window around lane.centre) and how each is drawn. */
  function layout(lane) {
    const all = lane.targets, h = lane.surface.clientHeight || 300;
    lane.v0 = 0;
    lane.vt = all;
    if (all.length > 1 && h / all.length < WINDOW_PX) {
      const last = all[all.length - 1], c = lane.centre ?? all[lane.cursor];
      const lo = clamp(c - WINDOW / 2, all[0], Math.max(all[0], last - WINDOW)), hi = lo + WINDOW;
      lane.v0 = all.findIndex((p) => p >= lo - 1e-6);
      lane.vt = all.filter((p) => p >= lo - 1e-6 && p <= hi + 1e-6);
    }
    for (const e of lane.surface.querySelectorAll(".es-ribbon-back, .es-ribbon-tick, .es-ribbon-pill, .es-ribbon-more")) e.remove();
    const n = lane.vt.length, per = h / n, steps = !!lane.r.targets, guides = new Set(steps ? [] : lane.r.guides ?? []), tonic = steps ? null : lane.r.set?.tonic ?? null;

    if (s.backdrop || s.thread) {
      const layer = document.createElementNS(SVG_NS, "svg");
      layer.setAttribute("class", `es-ribbon-back${s.backdrop ? "" : " es-ribbon-thread"}`);
      layer.setAttribute("aria-hidden", "true");
      lane.surface.prepend(layer);
      (s.backdrop ?? thread)(lane, layer);
    }
    const y = (i) => (n - i - 0.5) * per, named = new Set();
    // names go to the tonic first, then the guides, then the rest where there is room; one too close to another is a tick
    const rank = (i) => (pcOf(lane.vt[i]) === tonic ? 0 : guides.has(pcOf(lane.vt[i])) ? 1 : 2);
    for (const i of lane.vt.map((_, j) => j).sort((a, b) => rank(a) - rank(b) || a - b)) {
      if ((per >= NAMED_PX || rank(i) < 2) && [...named].every((j) => Math.abs(y(i) - y(j)) >= PILL_PX)) named.add(i);
    }
    lane.marks = lane.vt.map((p, i) => {
      const tick = part("span", `es-ribbon-tick${pcOf(p) === tonic ? " es-tonic" : ""}`);
      tick.style.top = `${(1 - (i + 0.5) / n) * 100}%`;
      tick.style.height = `${Math.max(3, holdOf(lane.r) * per)}px`;
      tick.setAttribute("aria-hidden", "true"); // the surface says its notes in words
      lane.surface.append(tick);
      if (!named.has(i)) return { tick, pill: null };
      const pill = part("span", "es-ribbon-pill");
      pill.style.top = tick.style.top;
      pill.setAttribute("aria-hidden", "true");
      const [note, small] = namesOf(lane, p);
      pill.append(part("b", "", note), part("small", "", small));
      lane.surface.append(pill);
      return { tick, pill };
    });
    const more = (count, cls, sign, word) => {
      if (!count) return;
      const e = part("span", `es-ribbon-more ${cls}`, `${sign} ${count}${lane.surface.clientWidth < 80 ? "" : ` ${word}`}`);
      e.setAttribute("aria-hidden", "true");
      lane.surface.append(e);
    };
    more(all.length - lane.v0 - n, "es-up", "▲", "higher");
    more(lane.v0, "es-down", "▼", "lower");
    say(lane);
    light(lane);
  }

  /** One line in a 100 × 400 box stretched to the ribbon: straight as far as each hold reaches, curving out between
   *  holds by how free pitch is there. Sides alternate by a target's place in the whole ribbon, so a moving window
   *  doesn't flip them. */
  function thread(lane, layer) {
    layer.setAttribute("viewBox", "0 0 100 400");
    layer.setAttribute("preserveAspectRatio", "none");
    const n = lane.vt.length, per = 400 / n, hold = holdOf(lane.r), half = (hold * per) / 2, swing = (1 - hold) * 34;
    const at = (i) => 400 - (i + 0.5) * per, f = (v) => Number(v.toFixed(2));
    let d = `M50 400L50 ${f(at(0) + half)}`;
    for (let i = 0; i < n; i++) {
      d += `L50 ${f(at(i) - half)}`;
      const a = at(i) - half, b = at(i + 1) + half;
      if (i === n - 1 || swing === 0) continue;
      const x = f(50 + swing * ((lane.v0 + i) % 2 ? -1 : 1));
      d += `C${x} ${f(a - (a - b) * 0.3)} ${x} ${f(b + (a - b) * 0.3)} 50 ${f(b)}`;
    }
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", `${d}L50 0`);
    path.setAttribute("vector-effect", "non-scaling-stroke");
    layer.append(path);
  }

  /** What a target's pill shows: its note, and small beside it its octave or what the ribbon says. */
  function namesOf(lane, p) {
    if (lane.r.names) return lane.r.names(p);
    const note = NOTE_NAMES[pcOf(p)];
    return [note, pitchWords(p).slice(note.length)];
  }
  /** The surface's value in words, and the chosen note outlined while the keys are on it. */
  function say(lane) {
    const n = lane.targets.length, i = lane.cursor, { surface } = lane;
    const set = (name, v) => { if (surface.getAttribute(name) !== v) surface.setAttribute(name, v); };
    set("aria-valuemin", "1");
    set("aria-valuemax", String(n));
    set("aria-valuenow", String(i + 1));
    set("aria-valuetext", `${lane.r.names ? lane.r.names(lane.targets[i]).filter(Boolean).map(spokenNote).join(", ") : spokenPitch(lane.targets[i])}, note ${i + 1} of ${n}${touches.has(`k${lane.k}`) ? ", playing" : ""}`);
    surface.classList.toggle("es-by-keys", lane.byKeys); // a finger needs no focus ring
    lane.marks.forEach((m, j) => { for (const e of [m.tick, m.pill]) e?.classList.toggle("es-chosen", lane.byKeys && j === i - lane.v0); });
  }
  /** Every target a finger or key holds on this ribbon turns accent. */
  function light(lane) {
    const on = new Set();
    for (const t of touches.values()) {
      if (t.k !== lane.k) continue;
      const at = lane.r.targets ? t.base : t.pitch, j = nearest(lane.vt, at);
      if (Math.abs(lane.vt[j] - at) < 0.05) on.add(j);
    }
    lane.marks.forEach((m, j) => { for (const e of [m.tick, m.pill]) e?.classList.toggle("es-held", on.has(j)); });
  }
  /** Bring a pitch into a windowed ribbon. Never under a finger that is down: its pitch would jump. */
  function follow(lane, pitch) {
    if (lane.vt.length === lane.targets.length || [...touches.values()].some((t) => t.k === lane.k && t.pointer)) return;
    if (pitch > lane.vt[0] + 3 && pitch < lane.vt[lane.vt.length - 1] - 3) return;
    lane.centre = pitch;
    layout(lane);
  }

  // ── where a finger is, as a pitch ───────────────────────────────────────
  /** u: 0 at the lowest target on show, n − 1 at the highest. */
  function pitchAt(lane, u) {
    const t = lane.vt, n = t.length;
    if (n === 1) return t[0];
    const v = clamp(u, 0, n - 1), i = Math.min(n - 2, Math.floor(v)), f = v - i, hold = holdOf(lane.r) / 2;
    if (f <= hold) return t[i];
    if (f >= 1 - hold) return t[i + 1];
    return t[i] + ((t[i + 1] - t[i]) * (f - hold)) / (1 - 2 * hold);
  }
  function place(t) {
    const lane = lanes[t.k], box = lane.surface.getBoundingClientRect(), w = box.width || 1, h = box.height || 1, n = lane.vt.length;
    const place = clamp(t.pointer ? (1 - (t.y - box.top) / h) * n - 0.5 + t.landed : lane.cursor - lane.v0, 0, n - 1);
    const dx = t.pointer ? t.x - t.x0 : 0, side = t.pointer ? clamp(dx / Math.max(40, w / 2), -1, 1) : t.side;
    const base = t.pointer ? pitchAt(lane, place) : lane.targets[lane.cursor];
    const out = s.feel?.({ place, side, dx, width: w, across: t.pointer ? (t.x - box.left) / w : 0.5, keys: !t.pointer, pen: !!t.pen, pressure: t.force }, lane)
      ?? { base, pitch: base + side * s.bend, timbre: Math.min(1, 0.45 + 0.55 * Math.abs(side)), press: t.force };
    t.base = out.base;
    t.pitch = out.pitch === null ? null : out.pitch + t.lag;
    t.timbre = out.timbre;
    t.press = out.press;
    const fy = t.pointer ? (t.y - box.top) / h : 1 - (nearest(lane.vt, t.base) + 0.5) / n;
    const fx = t.pointer ? (t.x - box.left) / w : 0.5 + side * 0.35;
    t.dot.style.top = `${clamp(fy, 0, 1) * 100}%`;
    t.dot.style.left = `${clamp(fx, 0, 1) * 100}%`;
    t.read.style.top = t.dot.style.top;
    t.read.textContent = t.pitch === null ? "no note" : pitchWords(t.pitch);
    light(lane);
  }

  // ── notes ───────────────────────────────────────────────────────────────
  function send(type, key, t) {
    t.sent = { pitch: t.pitch, timbre: t.timbre, press: t.press };
    s.onNote?.({ type, id: `${id}-${key}`, ribbon: t.k, ...t.sent, press: type === "off" ? 0 : t.press });
  }
  function start(key, lane, more) {
    const t = { k: lane.k, side: 0, lag: 0, landed: 0, force: PRESS, ...more, dot: part("span", "es-ribbon-finger"), read: part("span", "es-ribbon-read") };
    for (const e of [t.dot, t.read]) { e.setAttribute("aria-hidden", "true"); lane.surface.append(e); }
    touches.set(key, t);
    place(t);
    say(lane);
    send("on", key, t);
  }
  function moved(key, t) {
    place(t);
    // against what was last sent, not the last movement: a very slow slide adds up
    if ((t.pitch === null) === (t.sent.pitch === null) && Math.abs(t.pitch - t.sent.pitch) < 0.002 && Math.abs(t.timbre - t.sent.timbre) < 0.01 && Math.abs(t.press - t.sent.press) < 0.01) return;
    send("move", key, t);
  }
  function end(key) {
    const t = touches.get(key), lane = t && lanes[t.k];
    if (!t) return;
    touches.delete(key);
    t.dot.remove();
    t.read.remove();
    send("off", key, t);
    if (t.pointer) { lane.cursor = nearest(lane.targets, t.base); follow(lane, t.base); } // the keys go on from here
    light(lane);
    say(lane);
    if (!touches.size) settle();
  }
  /** From the pitch that sounds to where the note now belongs, in `glide` milliseconds. */
  function glide(key, t, from) {
    t.lag = 0;
    place(t);
    if (from === null || t.pitch === null) { moved(key, t); return; } // from or to a place with no note
    const lag = from - t.pitch, t0 = performance.now(), run = (t.run = {});
    if (!lag) return;
    if (!(s.glide > 0)) { send("move", key, t); return; } // at once: the piece glides for itself, or not at all
    t.lag = lag;
    place(t);
    const step = (now) => {
      if (touches.get(key) !== t || t.run !== run) return;
      const f = clamp((now - t0) / s.glide, 0, 1);
      t.lag = lag * (1 - f) ** 2;
      place(t);
      send("move", key, t);
      if (f < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function listen(lane) {
    const { surface, k } = lane, key = `k${k}`;
    surface.addEventListener("pointerdown", (e) => {
      if (e.button > 0) return;
      e.preventDefault();
      lane.byKeys = false;
      surface.focus({ preventScroll: true });
      lane.byKeys = false;
      say(lane);
      try { surface.setPointerCapture?.(e.pointerId); } catch { /* the pointer is already gone */ }
      end(e.pointerId);
      start(e.pointerId, lane, { pointer: true, x: e.clientX, y: e.clientY, x0: e.clientX, pen: e.pointerType === "pen", force: pressOf(e) });
    });
    surface.addEventListener("pointermove", (e) => {
      const t = touches.get(e.pointerId);
      if (!t) return;
      Object.assign(t, { x: e.clientX, y: e.clientY, force: pressOf(e) });
      moved(e.pointerId, t);
    });
    for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) surface.addEventListener(ev, (e) => end(e.pointerId));
    surface.addEventListener("focus", () => { lane.byKeys = true; say(lane); });
    surface.addEventListener("blur", () => { end(key); lane.byKeys = false; say(lane); });
    surface.addEventListener("keydown", (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const t = touches.get(key), last = lane.targets.length - 1;
      const to = { ArrowUp: lane.cursor + 1, ArrowDown: lane.cursor - 1, Home: 0, End: last }[e.key];
      if (to !== undefined) {
        const from = t?.pitch;
        lane.cursor = clamp(to, 0, last);
        follow(lane, lane.targets[lane.cursor]);
        if (t) glide(key, t, from);
      } else if (e.key === " " || e.key === "Enter") {
        if (!e.repeat && !t) { follow(lane, lane.targets[lane.cursor]); start(key, lane, { pointer: false }); }
      } else if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && t) {
        t.side = e.key === "ArrowRight" ? 1 : -1;
        moved(key, t);
      } else if (e.key === "Escape" && t) end(key);
      else return;
      e.preventDefault();
      lane.byKeys = true;
      say(lane);
    });
    surface.addEventListener("keyup", (e) => {
      const t = touches.get(key);
      if (!t) return;
      if (e.key === " " || e.key === "Enter") end(key);
      else if (e.key === "ArrowLeft" || e.key === "ArrowRight") { t.side = 0; moved(key, t); }
    });
  }
  const pressOf = (e) => (e.pointerType === "pen" && e.pressure > 0 ? e.pressure : PRESS);

  /** A new size lays the ribbons out again, but never while a note sounds: its end does it. */
  function settle() {
    const now = size();
    if (touches.size || now.every((v, i) => Math.abs(v - laidOut[i]) < 2)) return;
    laidOut = now;
    lanes.forEach(layout);
  }
  const watch = typeof ResizeObserver === "function" ? new ResizeObserver(settle) : null;
  watch?.observe(board);
  render();

  return {
    el: root,
    get state() { return { ...s }; },
    /** Change any option. New ribbons, as many as before, keep the notes that sound: each glides to its nearest new target. */
    update(next) {
      Object.assign(s, next);
      const same = lanes.length === s.ribbons.length && Object.keys(next).every((k) => ["ribbons", "bend", "glide", "feel", "onNote", "onStability"].includes(k));
      if (!same) { render(); return; }
      helpWords();
      if (!next.ribbons) return;
      columns();
      const was = new Map([...touches].map(([key, t]) => [key, t.pitch]));
      lanes.forEach((lane, k) => {
        const note = !lane.r.targets === !s.ribbons[k].targets ? lane.targets[lane.cursor] : null; // a step is no pitch
        lane.r = s.ribbons[k];
        fill(lane, note);
      });
      for (const [key, t] of touches) {
        const { vt, surface } = lanes[t.k];
        if (t.pointer && !lanes[t.k].r.targets) { // places that aren't pitches stay under the finger
          const box = surface.getBoundingClientRect();
          t.landed = nearest(vt, t.base) - ((1 - (t.y - box.top) / (box.height || 1)) * vt.length - 0.5);
        }
        glide(key, t, was.get(key));
      }
    },
    /** Let every note go, as when the window loses focus or someone presses Stop. */
    release() { for (const key of [...touches.keys()]) end(key); },
    /** Work out one ribbon's held notes again (all, with no number): what `feel` reads has changed. */
    refresh(ribbon) { for (const [key, t] of [...touches]) if (ribbon === undefined || t.k === ribbon) moved(key, t); },
    /** Fade the fingers whose notes (ids from onNote) the piece holds back, as where one voice serves them all. */
    quiet(ids) { const back = new Set(ids); for (const [key, t] of touches) t.dot.classList.toggle("es-quiet", back.has(`${id}-${key}`)); },
    /** Light the target nearest a pitch that arrived from elsewhere (a partner, a controller) for a moment. */
    ghost(pitch, ms = 400) {
      const lane = lanes.find(({ r }) => pitch >= r.low - 0.5 && pitch <= r.high + 0.5);
      if (!lane) return;
      const m = lane.marks[nearest(lane.vt, pitch)], both = [m.tick, m.pill].filter(Boolean);
      for (const e of both) e.classList.add("es-ghost");
      setTimeout(() => { for (const e of both) e.classList.remove("es-ghost"); }, ms);
    },
    destroy() {
      watch?.disconnect();
      for (const key of [...touches.keys()]) end(key);
      for (const lane of lanes) lane.slider?.destroy();
      root.remove();
    },
  };
}
