// SPDX-License-Identifier: CC0-1.0
/**
 * The suite's continuous control: Vane's patch slider, built to the "MTILT design language" rules.
 *
 *   CUTOFF                              [−] 1.8k [+]
 *   ●━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *   dark                                         open
 *
 * - Drag sideways: the value moves from where it is (no jump on touch-down, so a stray touch never jumps a
 *   sound). Shift or Alt, or a mostly vertical drag, moves it finely.
 * - − and + always visible, 22 px to the eye, as on Vane (44 px of hit area on touch).
 * - The value is a field sized for its longest value: click it and type; Enter keeps it, Escape leaves it.
 * - Right-click or a long press opens the control's menu: Reset to default, Type a value.
 * - Keys on the track: arrows a step (Shift finer), Page Up and Down ten, Home and End, Backspace resets.
 * - The wheel moves it only while it has focus.
 * A screen reader hears its name, value and end words ("Cutoff, 1.8k, toward open").
 *
 *   const s = createSlider(el, { label: "Cutoff", min: 40, max: 16000, value: 1800, curve: "exp", hue: "var(--ink-breath)",
 *     ends: ["dark", "open"], format: (v) => `${v} Hz`, onChange: (v) => … });
 *   s.update({ value: 900 });
 */
let uid = 0;

export function createSlider(host, opts = {}) {
  const s = { label: "", min: 0, max: 1, step: null, value: 0, curve: "lin", hue: "var(--es-fg-2)", ends: null, format: null, onChange: null, compact: false, percent: false, bipolar: false, ...opts };
  if (s.default === undefined) s.default = s.value;
  const id = `vs${++uid}`;
  const root = document.createElement("div");
  root.className = "vs" + (s.compact ? " compact" : "");
  root.innerHTML = `
    <div class="vs-top">
      <span class="vs-label" id="${id}-l"></span>
      <span class="vs-valwrap">
        <button type="button" class="vs-step" data-d="-1" tabindex="-1" aria-hidden="true">−</button>
        <input class="vs-val" type="text" inputmode="decimal" aria-labelledby="${id}-l" spellcheck="false" autocomplete="off">
        <button type="button" class="vs-step" data-d="1" tabindex="-1" aria-hidden="true">+</button>
      </span>
    </div>
    <div class="vs-track" role="slider" tabindex="0" aria-labelledby="${id}-l"><span class="vs-fill"></span><span class="vs-thumb"></span></div>
    <div class="vs-ends" aria-hidden="true"><span></span><span></span></div>`;
  host.replaceChildren(root);
  const label = root.querySelector(".vs-label"), val = root.querySelector(".vs-val"), track = root.querySelector(".vs-track");
  const fill = root.querySelector(".vs-fill"), thumb = root.querySelector(".vs-thumb"), ends = root.querySelectorAll(".vs-ends span");

  const toU = (v) => {
    const t = s.curve === "exp" && s.min > 0 ? Math.log(v / s.min) / Math.log(s.max / s.min) : (v - s.min) / (s.max - s.min || 1);
    return Math.max(0, Math.min(1, t));
  };
  const fromU = (u) => {
    u = Math.max(0, Math.min(1, u));
    let v = s.curve === "exp" && s.min > 0 ? s.min * (s.max / s.min) ** u : s.min + u * (s.max - s.min);
    if (s.curve === "int") v = Math.round(v);
    else if (s.step) v = Math.round(v / s.step) * s.step;
    return Math.max(s.min, Math.min(s.max, v));
  };
  const words = (v) => (s.format ? s.format(v) : s.percent ? `${Math.round(toU(v) * 100)}%` : autoFormat(v));
  const toward = (u) => (s.ends && s.ends[0] && s.ends[1] ? (u < 0.4 ? `, toward ${s.ends[0]}` : u > 0.6 ? `, toward ${s.ends[1]}` : ", in the middle") : "");
  /** The field is as wide as the longest value it will show, so nothing is ever cut off. */
  function sizeField() {
    const samples = [s.min, s.max, s.default, s.value, fromU(0.5), fromU(0.25), fromU(0.75)].map((v) => words(v).length);
    val.style.width = `calc(${Math.max(3, ...samples) + 0.5}ch + 12px)`;
  }

  function render() {
    const u = toU(s.value);
    root.style.setProperty("--vs-hue", s.hue);
    label.textContent = s.label;
    if (s.bipolar) { fill.style.left = `${Math.min(u, 0.5) * 100}%`; fill.style.width = `${Math.abs(u - 0.5) * 100}%`; }
    else { fill.style.left = "0"; fill.style.width = `${u * 100}%`; }
    root.classList.toggle("bipolar", s.bipolar);
    thumb.style.left = `${u * 100}%`;
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", "100");
    track.setAttribute("aria-valuenow", String(Math.round(u * 100)));
    track.setAttribute("aria-valuetext", `${words(s.value)}${toward(u)}`);
    if (document.activeElement !== val) val.value = words(s.value);
    ends[0].textContent = s.ends?.[0] ?? "";
    ends[1].textContent = s.ends?.[1] ?? "";
    root.classList.toggle("has-ends", !!(s.ends && (s.ends[0] || s.ends[1])));
  }
  function set(v, quiet = false) {
    const next = Math.max(s.min, Math.min(s.max, v));
    if (next === s.value) return;
    s.value = next;
    render();
    if (!quiet) s.onChange?.(s.value);
  }
  const nudge = (k) => set(fromU(toU(s.value) + k / 100));

  // ── the control's menu (right-click, long press) ────────────────────────
  let menu = null;
  function closeMenu(refocus = true) { if (!menu) return; menu.remove(); menu = null; if (refocus) track.focus({ preventScroll: true }); }
  function openMenu() {
    closeMenu(false);
    menu = document.createElement("div");
    menu.className = "vs-menu";
    menu.setAttribute("role", "menu");
    menu.setAttribute("aria-label", `${s.label} menu`);
    const item = (text, run) => { const b = document.createElement("button"); b.type = "button"; b.setAttribute("role", "menuitem"); b.textContent = text; b.onclick = () => { closeMenu(false); run(); }; menu.append(b); return b; };
    const first = item(`Reset to default (${words(s.default)})`, () => { set(s.default); track.focus({ preventScroll: true }); });
    item("Type a value", () => val.focus());
    menu.addEventListener("keydown", (e) => {
      const items = [...menu.querySelectorAll("button")], i = items.indexOf(document.activeElement);
      if (e.key === "Escape") { e.preventDefault(); closeMenu(); }
      else if (e.key === "ArrowDown") { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    });
    menu.addEventListener("focusout", (e) => { if (menu && !menu.contains(e.relatedTarget)) closeMenu(false); });
    root.append(menu);
    first.focus();
  }
  root.addEventListener("contextmenu", (e) => { e.preventDefault(); openMenu(); });

  // ── pointer: relative drag, never a jump ────────────────────────────────
  track.addEventListener("pointerdown", (e) => {
    if (e.button > 0) return;
    e.preventDefault();
    track.focus({ preventScroll: true });
    track.setPointerCapture?.(e.pointerId);
    track.classList.add("dragging");
    const r = track.getBoundingClientRect();
    let u = toU(s.value), x0 = e.clientX, y0 = e.clientY, moved = false;
    const hold = setTimeout(() => { if (!moved) openMenu(); }, 650);
    const move = (ev) => {
      const dx = ev.clientX - x0, dy = ev.clientY - y0;
      if (Math.abs(ev.clientX - e.clientX) > 3 || Math.abs(ev.clientY - e.clientY) > 3) moved = true;
      const fine = ev.shiftKey || ev.altKey || Math.abs(dy) > Math.abs(dx) * 2;
      track.classList.toggle("fine", fine);
      const d = fine ? (Math.abs(dy) > Math.abs(dx) ? -dy : dx) * 0.1 : dx;
      u += d / Math.max(40, r.width);
      x0 = ev.clientX; y0 = ev.clientY;
      set(fromU(u));
    };
    const up = () => {
      clearTimeout(hold);
      track.classList.remove("dragging", "fine");
      track.removeEventListener("pointermove", move);
      track.removeEventListener("pointerup", up);
      track.removeEventListener("pointercancel", up);
    };
    track.addEventListener("pointermove", move);
    track.addEventListener("pointerup", up);
    track.addEventListener("pointercancel", up);
  });
  track.addEventListener("wheel", (e) => { if (document.activeElement !== track) return; e.preventDefault(); nudge(e.deltaY < 0 ? 1 : -1); }, { passive: false });
  track.addEventListener("keydown", (e) => {
    const k = e.key;
    if (k === "ArrowRight" || k === "ArrowUp") nudge(e.shiftKey ? 0.25 : 1);
    else if (k === "ArrowLeft" || k === "ArrowDown") nudge(e.shiftKey ? -0.25 : -1);
    else if (k === "PageUp") nudge(10);
    else if (k === "PageDown") nudge(-10);
    else if (k === "Home") set(s.min);
    else if (k === "End") set(s.max);
    else if (k === "Backspace" || k === "Delete") set(s.default);
    else if (k === "ContextMenu" || (k === "F10" && e.shiftKey)) openMenu();
    else return;
    e.preventDefault();
  });
  root.querySelectorAll(".vs-step").forEach((b) => b.addEventListener("click", () => nudge(Number(b.dataset.d))));
  val.addEventListener("focus", () => { val.value = s.percent ? `${Math.round(toU(s.value) * 100)}%` : plain(s.value); val.select?.(); });
  val.addEventListener("change", () => {
    const r = parseValue(val.value);
    if (r) set(r.percent ? fromU(r.v / 100) : r.v);
    render();
  });
  val.addEventListener("blur", render);
  val.addEventListener("keydown", (e) => { if (e.key === "Enter") val.blur(); if (e.key === "Escape") { render(); val.blur(); } });

  sizeField();
  render();
  return {
    el: root,
    get value() { return s.value; },
    update(next) { Object.assign(s, next); if ("min" in next || "max" in next || "format" in next) sizeField(); render(); },
    destroy() { root.remove(); },
  };
}

/** A number as a musicker reads it: three figures, thousands as k. */
export function autoFormat(v) {
  const a = Math.abs(v);
  if (a >= 1000) return `${(v / 1000).toFixed(a >= 10000 ? 1 : 2)}k`;
  if (a >= 100) return String(Math.round(v));
  if (a >= 10) return v.toFixed(1);
  return v.toFixed(2);
}
const plain = (v) => String(Number(v.toPrecision(4)));
function parseValue(text) {
  const t = String(text).trim().toLowerCase().replace(",", ".");
  if (!t) return null;
  const m = /^([−-]?[\d.]+)\s*(k|%)?/.exec(t);
  if (!m) return null;
  let v = Number(m[1].replace("−", "-"));
  if (!Number.isFinite(v)) return null;
  if (m[2] === "k") v *= 1000;
  return { v, percent: m[2] === "%" };
}
