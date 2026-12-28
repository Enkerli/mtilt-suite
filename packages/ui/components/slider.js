// SPDX-License-Identifier: CC0-1.0
/**
 * Slider with steppers: the suite's one continuous control, from Vane's patch slider. It stands in for plain
 * sliders, knobs and number boxes; createKnob stays for a compact row that forces one.
 *
 *   CUTOFF                              [−] 1.80k [+]
 *   ━━━━━━━━━━━━━━━━━━●──────────────────────────────
 *   dark                                         open
 *
 * - Drag sideways: the value moves from where it is, so a stray touch never jumps a sound. Shift, Alt or a
 *   deliberate vertical pull moves it ten times finer.
 * - − and + are always visible, 22 px to the eye as on Vane, with 44 px of hit area on touch. Held, they repeat.
 * - The value is a field: click it and type ("1.8k", "−3", "35%"). Enter keeps, Escape restores.
 * - Right-click or a long press opens Reset to default and Type a value.
 * - Keys on the track: arrows a step (Shift finer), Page Up and Down ten, Home and End, Backspace for the default,
 *   the menu key or Shift+F10 for the menu.
 * - The wheel moves it only while it has focus, so scrolling a page never changes a sound.
 * - A screen reader hears the name, the value and which end it leans to: "Cutoff, 1.80k, toward open".
 *
 * Same convention as the other shared components: createSlider(el, opts) → { el, value, update, destroy }.
 * The look is in tokens/components.css (.es-slider*); this module is behaviour only.
 */
import { autoFormat, parseTyped, plainNumber, wireStepper, wireValueField } from "./value-field.js";

export { autoFormat };

let uid = 0;

/**
 * @param {Element} host emptied
 * @param {object} [opts] see slider.d.ts
 */
export function createSlider(host, opts = {}) {
  const s = {
    label: "", min: 0, max: 1, step: null, value: 0, curve: "lin", hue: "var(--es-fg-2)", ends: null,
    format: null, parse: null, bipolar: false, compact: false, disabled: false, hidden: false,
    onChange: null, onReset: null, onUnreadable: null, ...opts,
  };
  const clamp = (v) => Math.max(s.min, Math.min(s.max, v));
  s.value = clamp(s.value);
  if (s.default === undefined) s.default = s.value;

  const id = `es-slider-${++uid}`;
  const root = document.createElement("div");
  root.className = "es-slider";
  root.innerHTML = `
    <div class="es-slider-top">
      <span class="es-slider-label" id="${id}"></span>
      <span class="es-slider-valwrap">
        <button type="button" class="es-stepper" data-d="-1" tabindex="-1" aria-hidden="true">−</button>
        <input class="es-slider-val" type="text" inputmode="text" aria-labelledby="${id}" spellcheck="false" autocomplete="off">
        <button type="button" class="es-stepper" data-d="1" tabindex="-1" aria-hidden="true">+</button>
      </span>
    </div>
    <div class="es-slider-track" role="slider" tabindex="0" aria-labelledby="${id}"><span class="es-slider-fill"></span><span class="es-slider-thumb"></span></div>
    <div class="es-slider-ends" aria-hidden="true"><span></span><span></span></div>`;
  host.replaceChildren(root);
  const $ = (c) => root.querySelector(c);
  const label = $(".es-slider-label"), val = $(".es-slider-val"), track = $(".es-slider-track");
  const fill = $(".es-slider-fill"), thumb = $(".es-slider-thumb"), endsRow = $(".es-slider-ends");
  const steppers = [...root.querySelectorAll(".es-stepper")];

  // ── value ↔ place on the track (0 to 1) ─────────────────────────────────
  const isExp = () => s.curve === "exp" && s.min > 0;
  const tidy = (v) => Number(v.toPrecision(12)); // 0.1 + 0.2 stays 0.3
  const toU = (v) => {
    const u = isExp() ? Math.log(v / s.min) / Math.log(s.max / s.min) : (v - s.min) / (s.max - s.min || 1);
    return Math.max(0, Math.min(1, u));
  };
  const snap = (v) => {
    const unit = s.curve === "int" ? s.step || 1 : s.step;
    return clamp(tidy(unit ? s.min + Math.round((v - s.min) / unit) * unit : v));
  };
  const fromU = (u) => {
    u = Math.max(0, Math.min(1, u));
    return snap(isExp() ? s.min * (s.max / s.min) ** u : s.min + u * (s.max - s.min));
  };
  /** Zero when the range crosses it, else the middle of the track. */
  const centre = () => (s.min < 0 && s.max > 0 ? toU(0) : 0.5);

  const words = (v) => (s.format ? s.format(v) : s.curve === "int" ? plainNumber(v) : autoFormat(v));
  function toward(u) {
    if (!s.ends?.[0] || !s.ends?.[1]) return "";
    return u < 0.4 ? `, toward ${s.ends[0]}` : u > 0.6 ? `, toward ${s.ends[1]}` : ", in the middle";
  }

  // a 0 to 1 value shown as a percentage is typed as one: "35" and "35%" both mean 0.35
  const small = () => Math.max(Math.abs(s.min), Math.abs(s.max)) <= 2;
  const asPercent = () => small() && /%$/.test(words(s.value));
  const field = wireValueField(val, {
    shown: () => words(s.value),
    editable: () => (s.parse || asPercent() ? words(s.value) : plainNumber(s.value)),
    commit(text) {
      if (s.disabled) return true;
      const t = s.parse ? null : parseTyped(text);
      const v = s.parse ? s.parse(text) : t && (asPercent() || (t.percent && small()) ? t.value / 100 : t.value);
      if (v === null || v === undefined || !Number.isFinite(v)) return false;
      set(s.curve === "int" ? snap(v) : clamp(v)); // typed values may fall between steps: they were asked for exactly
      return true;
    },
    leave: () => track.focus({ preventScroll: true }),
    onUnreadable: (text) => s.onUnreadable?.(text),
  });

  /** The field is as wide as the longest value it will show, so nothing is ever cut off. */
  function sizeField() {
    const shown = [s.min, s.max, s.default, s.value, fromU(0.25), fromU(0.5), fromU(0.75)].map((v) => words(v).length);
    val.style.width = `calc(${Math.max(...shown) + 0.5}ch + 12px)`;
  }

  function render() {
    const u = toU(s.value);
    root.hidden = !!s.hidden;
    root.classList.toggle("es-disabled", !!s.disabled);
    root.classList.toggle("es-bipolar", !!s.bipolar);
    root.classList.toggle("es-compact", !!s.compact);
    root.style.setProperty("--es-slider-hue", s.hue);
    root.style.setProperty("--es-slider-centre", `${centre() * 100}%`);
    if (label.textContent !== s.label) label.textContent = s.label;
    const from = s.bipolar ? Math.min(u, centre()) : 0;
    fill.style.left = `${from * 100}%`;
    fill.style.width = `${(s.bipolar ? Math.abs(u - centre()) : u) * 100}%`;
    thumb.style.left = `${u * 100}%`;
    track.setAttribute("aria-valuemin", String(s.min));
    track.setAttribute("aria-valuemax", String(s.max));
    track.setAttribute("aria-valuenow", String(s.value));
    track.setAttribute("aria-valuetext", words(s.value) + toward(u));
    if (s.disabled) track.setAttribute("aria-disabled", "true"); else track.removeAttribute("aria-disabled");
    val.readOnly = !!s.disabled;
    steppers[0].disabled = !!s.disabled || s.value <= s.min;
    steppers[1].disabled = !!s.disabled || s.value >= s.max;
    endsRow.hidden = !(s.ends?.[0] || s.ends?.[1]);
    endsRow.children[0].textContent = s.ends?.[0] ?? "";
    endsRow.children[1].textContent = s.ends?.[1] ?? "";
    field.paint();
  }
  function set(v) {
    if (s.disabled || v === s.value) return;
    s.value = v;
    render();
    s.onChange?.(s.value);
  }
  /**
   * n steps up or down. A step is `step` when there is one, a whole number for "int", else a hundredth of the track;
   * finer is a tenth of a step (a quarter of a hundredth), or one whole number for "int".
   */
  function nudge(n, fine = false) {
    if (s.curve === "int") set(clamp(tidy(s.value + n * (fine ? 1 : s.step || 1))));
    else if (s.step) set(clamp(tidy(s.value + n * s.step * (fine ? 0.1 : 1))));
    else set(fromU(toU(s.value) + (n * (fine ? 0.25 : 1)) / 100));
  }

  /** Back to the default; a page whose engine keeps the defaults (a plugin host) can do it there instead. */
  function reset() { if (s.disabled) return; if (s.onReset) s.onReset(s.default); else set(clamp(s.default)); }

  // ── the control's menu (right-click, long press) ────────────────────────
  let menu = null;
  const outside = (e) => { if (menu && !menu.contains(e.target)) closeMenu(false); };
  function closeMenu(refocus = true) {
    if (!menu) return;
    const m = menu;
    menu = null;
    document.removeEventListener("pointerdown", outside, true);
    m.remove();
    if (refocus) track.focus({ preventScroll: true });
  }
  function openMenu() {
    if (s.disabled) return;
    closeMenu(false);
    menu = document.createElement("div");
    menu.className = "es-slider-menu";
    menu.setAttribute("role", "menu");
    menu.setAttribute("aria-label", s.label);
    const item = (text, run) => {
      const b = document.createElement("button");
      b.type = "button";
      b.tabIndex = -1;
      b.setAttribute("role", "menuitem");
      b.textContent = text;
      b.addEventListener("click", () => { closeMenu(false); run(); });
      menu.append(b);
      return b;
    };
    const first = item(`Reset to default (${words(s.default)})`, () => { reset(); track.focus({ preventScroll: true }); });
    item("Type a value", () => val.focus());
    menu.addEventListener("keydown", (e) => {
      const items = [...menu.children], i = items.indexOf(document.activeElement);
      if (e.key === "Escape") closeMenu();
      else if (e.key === "Tab") { closeMenu(); return; } // focus is back on the track; Tab goes on from there
      else if (e.key === "ArrowDown") items[(i + 1) % items.length].focus();
      else if (e.key === "ArrowUp") items[(i - 1 + items.length) % items.length].focus();
      else if (e.key === "Home") items[0].focus();
      else if (e.key === "End") items.at(-1).focus();
      else return;
      e.preventDefault();
      e.stopPropagation();
    });
    // Safari doesn't focus a pressed button, so a press outside closes the menu, not the loss of focus.
    document.addEventListener("pointerdown", outside, true);
    root.append(menu);
    first.focus({ preventScroll: true });
  }
  root.addEventListener("contextmenu", (e) => {
    if (e.target === val && document.activeElement === val) return; // the field's own cut, copy and paste
    e.preventDefault();
    if (!menu) openMenu();
  });

  // ── pointer: relative drag, never a jump ────────────────────────────────
  let endDrag = null;
  track.addEventListener("pointerdown", (e) => {
    if (e.button > 0 || s.disabled) return;
    e.preventDefault();
    endDrag?.();
    track.focus({ preventScroll: true });
    try { track.setPointerCapture(e.pointerId); } catch { /* a pointer that has already gone */ }
    track.classList.add("es-dragging");
    const width = Math.max(40, track.getBoundingClientRect().width);
    let u = toU(s.value), x = e.clientX, y = e.clientY, moved = false, pulled = false;
    const hold = setTimeout(() => { if (!moved) { up(); openMenu(); } }, 650);
    const move = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      const ddx = Math.abs(ev.clientX - e.clientX), ddy = Math.abs(ev.clientY - e.clientY);
      if (ddx > 3 || ddy > 3) moved = true;
      if (!moved) return;
      if (ddy > 26 && ddy > ddx) pulled = true; // a deliberate vertical pull stays fine for the whole drag (Vane)
      const fine = pulled || ev.shiftKey || ev.altKey;
      track.classList.toggle("es-fine", fine);
      const d = ev.clientX - x + (pulled ? y - ev.clientY : 0);
      x = ev.clientX; y = ev.clientY;
      u = Math.max(0, Math.min(1, u + (d * (fine ? 0.1 : 1)) / width));
      if (d) set(fromU(u));
    };
    const up = (ev) => {
      if (ev && ev.pointerId !== e.pointerId) return;
      clearTimeout(hold);
      track.classList.remove("es-dragging", "es-fine");
      track.removeEventListener("pointermove", move);
      track.removeEventListener("pointerup", up);
      track.removeEventListener("pointercancel", up);
      endDrag = null;
    };
    endDrag = up;
    track.addEventListener("pointermove", move);
    track.addEventListener("pointerup", up);
    track.addEventListener("pointercancel", up);
  });

  // ── wheel: only the focused slider moves ────────────────────────────────
  let rolled = 0;
  root.addEventListener("wheel", (e) => {
    const at = document.activeElement;
    if (s.disabled || (at !== track && at !== val) || !e.deltaY) return;
    e.preventDefault();
    if (Math.abs(e.deltaY) >= 50 || e.deltaMode) { rolled = 0; nudge(e.deltaY < 0 ? 1 : -1); return; } // a mouse's notch
    rolled += e.deltaY; // a trackpad's many small moves add up to steps
    if (Math.abs(rolled) >= 24) { nudge(rolled < 0 ? 1 : -1); rolled = 0; }
  }, { passive: false });

  // ── keys on the track ───────────────────────────────────────────────────
  track.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey) return;
    const k = e.key;
    if (k === "ArrowRight" || k === "ArrowUp") nudge(1, e.shiftKey);
    else if (k === "ArrowLeft" || k === "ArrowDown") nudge(-1, e.shiftKey);
    else if (k === "PageUp") nudge(10);
    else if (k === "PageDown") nudge(-10);
    else if (k === "Home") set(s.min);
    else if (k === "End") set(s.max);
    else if (k === "Backspace" || k === "Delete") reset();
    else if (k === "ContextMenu" || (k === "F10" && e.shiftKey)) openMenu();
    else return;
    e.preventDefault();
  });
  const stops = steppers.map((b) => wireStepper(b, () => nudge(Number(b.dataset.d))));

  sizeField();
  render();
  return {
    el: root,
    get value() { return s.value; },
    /** Change any option. Setting the value here doesn't call onChange. */
    update(next) {
      Object.assign(s, next);
      s.value = clamp(s.value);
      if (["min", "max", "step", "curve", "format", "default"].some((k) => k in next)) sizeField();
      render();
    },
    destroy() { endDrag?.(); stops.forEach((stop) => stop()); closeMenu(false); root.remove(); },
  };
}
