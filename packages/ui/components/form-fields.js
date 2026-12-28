// SPDX-License-Identifier: CC0-1.0
/**
 * The suite's controls over a page's own form fields. A page written around native fields (a range it reads with
 * `.value`, a checkbox with `.checked`, a short menu) keeps its fields, its ids and its listeners; what a musicker
 * sees, touches, tabs to and hears named is the suite's slider, pill toggle or strip, standing where the field stood.
 *
 *   sliderField(input, { label: "Tempo", format: (v) => `${v} BPM`, ends: ["slower", "faster"] });   // type=range or number
 *   toggleField(checkbox, { words: ["off", "on"] });
 *   stripField(select);                                       // two to five short choices
 *   suiteFields(root, { tempo: { format }, mode: "strip" });  // every range, number box and checkbox under root
 *
 * The field stays the one place the value lives, hidden from everyone but the page's code. Moving the control sets it
 * and sends its `input` event at once and its `change` event when the control rests, as a native field does. The page
 * setting `.value`, `.checked`, `.disabled`, `.hidden`, `min`, `max` or the options moves the control, and so does an
 * event sent to the field. `field.focus()` goes to the control.
 *
 * The label comes from `label`, the field's aria-label, or the <label> around it or for it, which the control
 * replaces. Each returns { el, field, control, sync(), destroy() }; `field.parentElement` is the control's own box,
 * so a page that hides a field's parent still hides the control and nothing else.
 *
 * New pages should call createSlider, createToggle and createSegmented directly.
 */
import { createSlider } from "./slider.js";
import { createToggle } from "./toggle.js";
import { createSegmented } from "./segmented.js";

const REST = 300;   // ms without a move before `change`: a drag, or a run of key presses, is one change

const fire = (field, type) => field.dispatchEvent(new Event(type, { bubbles: true }));

/** The field's name in words: what the page gave it, or its label's own text without the fields and readouts in it. */
function nameOf(field, label) {
  const given = field.getAttribute("aria-label");
  if (given) return given;
  if (!label) return field.title || field.id;
  const copy = label.cloneNode(true);
  for (const n of copy.querySelectorAll("input, select, output, svg")) n.remove();
  return copy.textContent.replace(/\s+/g, " ").trim().replace(/\s*:$/, "");
}

/** Puts a control's box where the field (or the label around it) stood, the field inside it and out of sight. */
function stand(field, opts) {
  const around = field.closest("label");
  const only = around && around.querySelectorAll("input, select, textarea, button").length === 1;
  const beside = !around && field.id ? [...field.getRootNode().querySelectorAll("label")].find((l) => l.htmlFor === field.id) ?? null : null;
  const label = opts.label ?? nameOf(field, around ?? beside);
  const box = document.createElement("div"), slot = document.createElement("div");
  box.className = `es-form-field${opts.className ? ` ${opts.className}` : ""}`;
  const at = only ? around : field;
  if (only) { if (around.id) box.id = around.id; if (around.className) box.className += ` ${around.className}`; }
  box.hidden = Boolean(only ? around.hidden : false);
  if (only) for (const a of around.attributes) if (a.name.startsWith("data-") || a.name === "style") box.setAttribute(a.name, a.value);
  at.replaceWith(box);
  field.classList.add("es-native");
  field.tabIndex = -1;
  box.append(slot, field);
  if (beside) beside.remove();
  return { box, slot, label };
}

/** Calls `then` after the page sets a property of the field itself (`field.value = 3`), which sends no event. */
function onSet(field, name, then) {
  let proto = Object.getPrototypeOf(field), found = null;
  while (proto && !(found = Object.getOwnPropertyDescriptor(proto, name))) proto = Object.getPrototypeOf(proto);
  if (!found?.set) return () => {};
  Object.defineProperty(field, name, { configurable: true, get() { return found.get.call(this); }, set(v) { found.set.call(this, v); then(); } });
  return () => { delete field[name]; };
}

function field(native, box, control, { sync, props, focus }) {
  const undo = props.map((p) => onSet(native, p, sync));
  const watch = new MutationObserver(sync);
  watch.observe(native, { attributes: true, childList: true, subtree: true, attributeFilter: ["min", "max", "step", "disabled", "hidden", "title", "aria-label", "selected"] });
  for (const type of ["input", "change"]) native.addEventListener(type, sync);
  native.focus = (o) => focus()?.focus(o);
  sync();
  return {
    el: box, field: native, control, sync,
    destroy() { watch.disconnect(); for (const u of undo) u(); for (const type of ["input", "change"]) native.removeEventListener(type, sync); delete native.focus; control.destroy(); },
  };
}

const number = (text, fallback) => (text === null || text === "" || !Number.isFinite(Number(text)) ? fallback : Number(text));

/** @param {HTMLInputElement} input a range or a number box @param {object} [opts] createSlider's, all optional */
export function sliderField(input, opts = {}) {
  const { className, ...given } = opts, { box, slot, label } = stand(input, opts);
  const first = number(input.value, 0), any = input.step === "any";
  const step = any ? null : number(input.getAttribute("step"), 1);
  const whole = step !== null && Number.isInteger(step) && Number.isInteger(number(input.min, 0));
  if (input.type === "range") input.step = "any";   // a typed value may fall between steps; the slider keeps to them
  let mine = false, resting = null;
  const control = createSlider(slot, {
    step, curve: whole ? "int" : "lin", default: first, value: first, min: number(input.min, 0), max: number(input.max, 100), ...given, label,
    onChange: (v) => {
      mine = true; input.value = String(v); fire(input, "input"); mine = false;
      clearTimeout(resting);
      resting = setTimeout(() => { mine = true; fire(input, "change"); mine = false; sync(); }, REST);
      given.onChange?.(v);
    },
  });
  function sync() {
    if (mine) return;
    const next = { min: number(input.min, given.min ?? 0), max: number(input.max, given.max ?? 100), value: number(input.value, control.value), disabled: input.disabled, hidden: input.hidden };
    control.update(next);
    if (input.title) control.el.title = input.title;
  }
  return field(input, box, control, { sync, props: ["value"], focus: () => control.el.querySelector("[role=slider]") });
}

/** @param {HTMLInputElement} input a checkbox @param {object} [opts] createToggle's, all optional */
export function toggleField(input, opts = {}) {
  const { className, ...given } = opts, { box, slot, label } = stand(input, opts);
  const control = createToggle(slot, { ...given, label, pressed: input.checked,
    onChange: (on) => { input.checked = on; fire(input, "input"); fire(input, "change"); given.onChange?.(on); } });
  const sync = () => {
    control.update({ pressed: input.checked, disabled: input.disabled, hidden: input.hidden });
    if (input.title || input.dataset.title) control.el.title = input.title;
    const by = input.getAttribute("aria-describedby");
    if (by) control.el.setAttribute("aria-describedby", by);
  };
  return field(input, box, control, { sync, props: ["checked"], focus: () => control.el });
}

/** @param {HTMLSelectElement} select a menu of two to five short choices @param {object} [opts] createSegmented's */
export function stripField(select, opts = {}) {
  const { className, ...given } = opts, { box, slot, label } = stand(select, opts);
  const choices = () => [...select.options].map((o) => ({ value: o.value, label: given.words?.[o.value] ?? o.textContent, title: o.title, disabled: o.disabled }));
  let shown = "";
  const control = createSegmented(slot, { showLabel: true, ...given, label, options: choices(), value: select.value,
    onChange: (v) => { select.value = v; fire(select, "input"); fire(select, "change"); given.onChange?.(v); } });
  const sync = () => {
    const options = choices(), now = JSON.stringify(options), next = { value: select.value, disabled: select.disabled, hidden: select.hidden };
    control.update(now === shown ? next : { ...next, options });
    shown = now;
    if (select.title) control.el.title = select.title;
  };
  return field(select, box, control, { sync, props: ["value", "selectedIndex"], focus: () => control.el.querySelector("input:checked") ?? control.el.querySelector("input") });
}

/**
 * Every range, number box and checkbox under `root`, and the menus asked for, as the suite's. `byId` gives a field's
 * options by its id: an object for its control, "strip" for a menu that becomes a strip, or false to leave it alone.
 * Returns the controls by the fields' ids.
 */
export function suiteFields(root, byId = {}) {
  const out = {};
  for (const n of [...root.querySelectorAll("input, select")]) {
    const o = byId[n.id];
    if (o === false || n.classList.contains("es-native") || n.closest(".es-slider, .es-seg, .es-toggle, .es-range")) continue;
    const opts = typeof o === "object" ? o : {};
    let made = null;
    if (n.tagName === "SELECT") {
      if (o === "strip" || opts.strip) made = stripField(n, opts);
      else n.classList.add("es-control");
    } else if (n.type === "range" || n.type === "number") made = sliderField(n, opts);
    else if (n.type === "checkbox") made = toggleField(n, opts);
    else if (["text", "search", "url"].includes(n.type)) n.classList.add("es-control");
    if (made && n.id) out[n.id] = made;
  }
  return out;
}
