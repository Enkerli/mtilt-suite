// SPDX-License-Identifier: CC0-1.0
/**
 * The suite's continuous control, as Vane draws it: a labelled slider with its value in plain view.
 *
 *   ┌ CUTOFF ─────────────────────────── − 1.8 kHz + ┐
 *   │ ████████████████●───────────────────────────── │   coloured by the dimension it shapes
 *   └ dark                                      open ┘   (the setting's own words for its two ends)
 *
 * Why not a knob: Vane, Flue and Swoop already play with sliders, and a 44 px knob's numbers are too small to read
 * on a stage or a phone. A slider gives the whole width to the value, its words and its travel.
 *
 * The contract every suite control keeps (docs/DESIGN_AGENT_ANSWERS.md §3, Vane's W2 and W3):
 *   - drag anywhere on the track, sideways (Shift for fine steps); a tap jumps there;
 *   - − and + steppers, always visible (hover-only steppers vanish on touch);
 *   - the value is a field: click it, type a number, Enter;
 *   - keys: ← → or ↑ ↓ a step, Page Up/Down ten, Home/End the ends;
 *   - the wheel moves it only while it has focus, so a page still scrolls;
 *   - double-click (or a long press) goes back to where the sound had it.
 * A screen reader hears a slider with its name, value and words ("Cutoff, 1.8 kHz, toward open").
 *
 * `bipolar: true` fills from the middle, for a setting whose middle is "as it was" (Vane's bipolar amounts).
 * `percent: true` shows where the control sits (0–100 %) for settings whose numbers mean little on their own.
 *
 *   const s = createSlider(el, { label: "Cutoff", min: 40, max: 16000, value: 1800, curve: "exp", hue: "var(--es-dim-breath)",
 *     ends: ["dark", "open"], format: (v) => `${v} Hz`, onChange: (v) => … });
 *   s.update({ value: 900 });
 */
let uid = 0;

export function createSlider(host, opts = {}) {
  const s = { label: "", min: 0, max: 1, step: null, value: 0, curve: "lin", hue: "var(--es-accent)", ends: null, format: null, onChange: null, compact: false, percent: false, bipolar: false, ...opts };
  if (s.default === undefined) s.default = s.value;
  const id = `vs${++uid}`;
  const root = document.createElement("div");
  root.className = "vs" + (s.compact ? " compact" : "");
  root.style.setProperty("--vs-hue", s.hue);
  root.innerHTML = `
    <div class="vs-top">
      <span class="vs-label" id="${id}-l"></span>
      <span class="vs-valwrap">
        <button type="button" class="vs-step" data-d="-1" tabindex="-1" aria-hidden="true">−</button>
        <input class="vs-val num" type="text" inputmode="decimal" aria-labelledby="${id}-l" spellcheck="false">
        <button type="button" class="vs-step" data-d="1" tabindex="-1" aria-hidden="true">+</button>
      </span>
    </div>
    <div class="vs-track" role="slider" tabindex="0" aria-labelledby="${id}-l"><span class="vs-fill"></span><span class="vs-thumb"></span></div>
    <div class="vs-ends" aria-hidden="true"><span></span><span></span></div>`;
  host.replaceChildren(root);
  const label = root.querySelector(".vs-label"), val = root.querySelector(".vs-val"), track = root.querySelector(".vs-track");
  const fill = root.querySelector(".vs-fill"), thumb = root.querySelector(".vs-thumb"), ends = root.querySelectorAll(".vs-ends span");

  // the control moves through 0–1; the value follows its curve (a cutoff on a log scale, as the ear hears it)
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

  function render() {
    const u = toU(s.value);
    label.textContent = s.label;
    if (s.bipolar) { fill.style.left = `${Math.min(u, 0.5) * 100}%`; fill.style.width = `${Math.abs(u - 0.5) * 100}%`; }
    else fill.style.width = `${u * 100}%`;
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

  // pointer: sideways drag from wherever the finger lands; a tap jumps there
  track.addEventListener("pointerdown", (e) => {
    if (e.button > 0) return;
    e.preventDefault();
    track.focus({ preventScroll: true });
    track.setPointerCapture?.(e.pointerId);
    track.classList.add("dragging");
    const r = track.getBoundingClientRect();
    let u0 = (e.clientX - r.left) / r.width, x0 = e.clientX, moved = false;
    set(fromU(u0));
    const hold = setTimeout(() => { if (!moved) set(s.default); }, 650);
    const move = (ev) => {
      if (Math.abs(ev.clientX - x0) > 3) moved = true;
      const fine = ev.shiftKey ? 0.25 : 1;
      u0 += ((ev.clientX - x0) / r.width) * fine; x0 = ev.clientX;
      set(fromU(u0));
    };
    const up = () => {
      clearTimeout(hold);
      track.classList.remove("dragging");
      track.removeEventListener("pointermove", move);
      track.removeEventListener("pointerup", up);
      track.removeEventListener("pointercancel", up);
    };
    track.addEventListener("pointermove", move);
    track.addEventListener("pointerup", up);
    track.addEventListener("pointercancel", up);
  });
  track.addEventListener("dblclick", () => set(s.default));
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
    else return;
    e.preventDefault();
  });
  root.querySelectorAll(".vs-step").forEach((b) => b.addEventListener("click", () => nudge(Number(b.dataset.d))));
  val.addEventListener("focus", () => { val.value = s.percent ? `${Math.round(toU(s.value) * 100)}%` : plain(s.value); val.select(); });
  val.addEventListener("change", () => {
    const r = parseValue(val.value);
    if (r) set(r.percent ? fromU(r.v / 100) : r.v);
    render();
  });
  val.addEventListener("blur", render);
  val.addEventListener("keydown", (e) => { if (e.key === "Enter") val.blur(); if (e.key === "Escape") { render(); val.blur(); } });

  render();
  return {
    el: root,
    get value() { return s.value; },
    update(next) { Object.assign(s, next); render(); },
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
  const m = /^(-?[\d.]+)\s*(k|%)?/.exec(t);
  if (!m) return null;
  let v = Number(m[1]);
  if (!Number.isFinite(v)) return null;
  if (m[2] === "k") v *= 1000;
  return { v, percent: m[2] === "%" };
}
