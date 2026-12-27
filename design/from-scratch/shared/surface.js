// SPDX-License-Identifier: CC0-1.0
/**
 * The set surface: the suite's playing surface in place of a piano keyboard.
 *
 * Lanes of continuous pitch, like ribbons or a fretless neck, marked with the members of the pitch-class set the
 * musicker plays in. Across a lane is pitch, never rounded unless the musicker asks; up a lane is the slide
 * (CC74); pressure comes from the pointer where the device reports it. Three ways to land on a note:
 *
 *   free   the pitch is exactly where the finger is
 *   lean   the touch lands on the nearest set member, then slides freely from there (the default: in tune to
 *          start, expressive after)
 *   set    every position plays the nearest set member: steps, no slides
 *
 * Full keyboard use, no dragging needed:
 *   - the home row (A S D F G H J K L ; ') plays the set's members upward from the lowest lane; the row above
 *     (Q W E R T Y U I O P [ ]) plays from the next lane up;
 *   - while a key is held, ← and → slide to the neighbouring member, ↑ and ↓ move the slide (timbre);
 *   - with no key held, ← and → move a cursor along the members (announced), Space plays it while held.
 *
 *   const s = createSurface(el, { set, lanes: 3, low: 50, onNote: (e) => mpe[e.type](e.id, e.pitch, e) });
 *   s.update({ snap: "free" });
 */
import { PC_NAMES, membersBetween, nearestInSet, stepInSet, pitchWords, setWords, setMembers } from "./set.js";

const ROWS = [[..."asdfghjkl;'"], [..."qwertyuiop[]"]];
let uid = 0;

export function createSurface(host, opts = {}) {
  const s = {
    set: null, lanes: 3, low: 50, span: 12, step: 12, snap: "lean", label: "Playing surface", showNames: true,
    onNote: () => {}, ...opts,
  };
  const id = `sf${++uid}`;
  const root = document.createElement("div");
  root.className = "sf";
  root.tabIndex = 0;
  root.setAttribute("role", "application");
  root.setAttribute("aria-roledescription", "playing surface");
  const help = document.createElement("p");
  help.className = "sr-only";
  help.id = `${id}-help`;
  const live = document.createElement("p");
  live.className = "sr-only";
  live.setAttribute("aria-live", "polite");
  root.setAttribute("aria-describedby", help.id);
  const lanesEl = document.createElement("div");
  lanesEl.className = "sf-lanes";
  const caret = document.createElement("div");
  caret.className = "sf-caret";
  caret.hidden = true;
  root.append(lanesEl);
  host.replaceChildren(root, help, live);

  const touches = new Map(); // pointerId|key → { lane, pitch, start, rawStart, dot, tag }
  let lanes = [];
  let cursor = null; // a set member, for the keyboard cursor

  const laneLo = (i) => s.low + i * s.step;
  const range = (i) => [laneLo(i) - 0.5, laneLo(i) + s.span + 0.5];
  const xOf = (i, pitch) => { const [a, b] = range(i); return ((pitch - a) / (b - a)) * 100; };

  function render() {
    root.setAttribute("aria-label", `${s.label}: ${s.set ? `${setWords(s.set)}, ${setMembers(s.set)}` : "all pitches"}, ${s.snap === "free" ? "free pitch" : s.snap === "lean" ? "lands on the set, slides freely" : "set notes only"}`);
    help.textContent = "Home row keys play the set from the lowest lane, the row above from the next lane. While a key is held, left and right arrows slide to the next set note, up and down change the slide. With no key held, left and right move along the set and Space plays.";
    lanesEl.replaceChildren();
    lanes = [];
    for (let i = s.lanes - 1; i >= 0; i--) {
      const lane = document.createElement("div");
      lane.className = "sf-lane";
      lane.dataset.lane = String(i);
      const [a, b] = range(i);
      const marks = document.createElement("div");
      marks.className = "sf-marks";
      marks.setAttribute("aria-hidden", "true");
      for (let m = Math.ceil(a); m <= Math.floor(b); m++) {
        const pc = ((m % 12) + 12) % 12, member = !s.set || s.set.pcs.includes(pc);
        const mk = document.createElement("span");
        mk.className = "sf-mark" + (member ? " in" : "") + (s.set && pc === s.set.tonic ? " tonic" : "");
        mk.style.left = `${xOf(i, m)}%`;
        if (member && s.showNames) {
          const t = document.createElement("b");
          t.textContent = PC_NAMES[pc];
          mk.append(t);
        }
        marks.append(mk);
      }
      // the key letters, shown while the surface has focus
      const row = ROWS[i];
      if (row) {
        const ms = membersBetween(s.set ?? { pcs: [...Array(12).keys()] }, laneLo(i), laneLo(i) + s.span + 0.4);
        ms.slice(0, row.length).forEach((m, k) => {
          const key = document.createElement("kbd");
          key.className = "sf-key";
          key.textContent = row[k] === ";" || row[k] === "'" || row[k] === "[" || row[k] === "]" ? row[k] : row[k].toUpperCase();
          key.style.left = `${xOf(i, m)}%`;
          marks.append(key);
        });
      }
      lane.append(marks);
      lanesEl.append(lane);
      lanes[i] = lane;
    }
    if (cursor != null) placeCaret();
  }

  // ── pointers ─────────────────────────────────────────────────────────────
  function rawAt(lane, e) {
    const r = lanes[lane].getBoundingClientRect(), [a, b] = range(lane);
    const fx = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    const fy = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
    return { raw: a + fx * (b - a), timbre: 1 - fy };
  }
  const pressOf = (e) => (e.pointerType !== "mouse" && e.pressure > 0 && e.pressure !== 0.5 ? e.pressure : 0.6);
  function pitchFor(t, raw) {
    if (s.snap === "free" || !s.set) return raw;
    if (s.snap === "set") return nearestInSet(s.set, raw);
    return t.start + (raw - t.rawStart);
  }
  lanesEl.addEventListener("pointerdown", (e) => {
    const laneEl = e.target.closest(".sf-lane");
    if (!laneEl) return;
    e.preventDefault();
    root.focus({ preventScroll: true });
    laneEl.setPointerCapture?.(e.pointerId);
    const lane = Number(laneEl.dataset.lane), { raw, timbre } = rawAt(lane, e);
    const start = s.snap === "free" || !s.set ? raw : nearestInSet(s.set, raw);
    const t = { lane, rawStart: raw, start, pitch: start, timbre, press: pressOf(e), dot: dotFor(lane) };
    touches.set(e.pointerId, t);
    show(t);
    s.onNote({ type: "on", id: `p${e.pointerId}`, pitch: t.pitch, timbre, press: t.press });
  });
  lanesEl.addEventListener("pointermove", (e) => {
    const t = touches.get(e.pointerId);
    if (!t) return;
    const { raw, timbre } = rawAt(t.lane, e);
    const p = pitchFor(t, raw);
    if (Math.abs(p - t.pitch) < 0.002 && Math.abs(timbre - t.timbre) < 0.01) return;
    Object.assign(t, { pitch: p, timbre, press: pressOf(e) });
    show(t);
    s.onNote({ type: "move", id: `p${e.pointerId}`, pitch: p, timbre, press: t.press });
  });
  const end = (e) => {
    const t = touches.get(e.pointerId);
    if (!t) return;
    touches.delete(e.pointerId);
    t.dot.remove();
    s.onNote({ type: "off", id: `p${e.pointerId}`, pitch: t.pitch });
  };
  lanesEl.addEventListener("pointerup", end);
  lanesEl.addEventListener("pointercancel", end);
  lanesEl.addEventListener("lostpointercapture", end);

  function dotFor(lane) {
    const d = document.createElement("span");
    d.className = "sf-touch";
    d.setAttribute("aria-hidden", "true");
    d.innerHTML = "<i></i><em></em>";
    lanes[lane].append(d);
    return d;
  }
  function show(t) {
    t.dot.style.left = `${xOf(t.lane, t.pitch)}%`;
    t.dot.style.setProperty("--y", `${(1 - t.timbre) * 100}%`);
    t.dot.querySelector("em").textContent = pitchWords(t.pitch);
  }

  // ── keys ────────────────────────────────────────────────────────────────
  const all = () => s.set ?? { pcs: [...Array(12).keys()] };
  function keyPitch(k) {
    for (let r = 0; r < ROWS.length && r < s.lanes; r++) {
      const i = ROWS[r].indexOf(k);
      if (i < 0) continue;
      const ms = membersBetween(all(), laneLo(r), laneLo(r) + s.span + 0.4);
      if (i < ms.length) return { lane: r, pitch: ms[i] };
    }
    return null;
  }
  function placeCaret() {
    const lane = laneOf(cursor);
    if (lane == null) { caret.hidden = true; return; }
    lanes[lane].append(caret);
    caret.hidden = false;
    caret.style.left = `${xOf(lane, cursor)}%`;
  }
  const laneOf = (p) => { for (let i = 0; i < s.lanes; i++) { const [a, b] = range(i); if (p >= a && p <= b) return i; } return null; };
  function glide(t, to) {
    const from = t.pitch, t0 = performance.now(), dur = 180;
    t.glideTo = to;
    const stepFn = (now) => {
      if (!touches.has(t.tag) || t.glideTo !== to) return;
      const f = Math.min(1, (now - t0) / dur);
      t.pitch = from + (to - from) * (1 - (1 - f) ** 2);
      show(t);
      s.onNote({ type: "move", id: t.tag, pitch: t.pitch, timbre: t.timbre, press: t.press });
      if (f < 1) requestAnimationFrame(stepFn);
    };
    requestAnimationFrame(stepFn);
  }
  root.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    const held = [...touches.values()].filter((t) => typeof t.tag === "string" && t.tag.startsWith("k"));
    if (held.length && /^Arrow/.test(k)) {
      e.preventDefault();
      for (const t of held) {
        if (k === "ArrowRight" || k === "ArrowLeft") glide(t, stepInSet(all(), Math.round(t.glideTo ?? t.pitch), k === "ArrowRight" ? 1 : -1));
        else { t.timbre = Math.max(0, Math.min(1, t.timbre + (k === "ArrowUp" ? 0.1 : -0.1))); show(t); s.onNote({ type: "move", id: t.tag, pitch: t.pitch, timbre: t.timbre, press: t.press }); }
      }
      return;
    }
    if (k === "ArrowRight" || k === "ArrowLeft") {
      e.preventDefault();
      const lo = laneLo(0), hi = laneLo(s.lanes - 1) + s.span;
      cursor = cursor == null ? nearestInSet(all(), lo + 0.1) : stepInSet(all(), cursor, k === "ArrowRight" ? 1 : -1);
      cursor = Math.max(nearestInSet(all(), lo), Math.min(nearestInSet(all(), hi), cursor));
      placeCaret();
      live.textContent = pitchWords(cursor);
      return;
    }
    if (e.repeat) { if (k === " " || keyPitch(k)) e.preventDefault(); return; }
    let hit = null, tag = null;
    if (k === " " && cursor != null) { hit = { lane: laneOf(cursor) ?? 0, pitch: cursor }; tag = "k-space"; }
    else if ((hit = keyPitch(k))) tag = `k-${k}`;
    if (!hit || touches.has(tag)) return;
    e.preventDefault();
    const t = { tag, lane: hit.lane, pitch: hit.pitch, start: hit.pitch, rawStart: hit.pitch, timbre: 0.5, press: 0.6, dot: dotFor(hit.lane) };
    touches.set(tag, t);
    show(t);
    s.onNote({ type: "on", id: tag, pitch: t.pitch, timbre: t.timbre, press: t.press });
  });
  root.addEventListener("keyup", (e) => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    const tag = k === " " ? "k-space" : `k-${k}`;
    const t = touches.get(tag);
    if (!t) return;
    touches.delete(tag);
    t.dot.remove();
    s.onNote({ type: "off", id: tag, pitch: t.pitch });
  });
  root.addEventListener("blur", () => {
    for (const [key, t] of touches) { if (typeof key === "string") { touches.delete(key); t.dot.remove(); s.onNote({ type: "off", id: key, pitch: t.pitch }); } }
  });

  render();
  return {
    el: root,
    update(next) { Object.assign(s, next); render(); },
    get state() { return { ...s }; },
    /** Show a pitch arriving from elsewhere (a controller, a partner): a ghost mark for `ms` milliseconds. */
    ghost(pitch, ms = 400) {
      const lane = laneOf(pitch);
      if (lane == null) return;
      const g = document.createElement("span");
      g.className = "sf-ghost";
      g.style.left = `${xOf(lane, pitch)}%`;
      lanes[lane].append(g);
      setTimeout(() => g.remove(), ms);
    },
  };
}
