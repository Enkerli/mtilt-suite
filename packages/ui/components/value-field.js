// SPDX-License-Identifier: CC0-1.0
/**
 * The two small parts the slider (slider.js) and the range slider (range-slider.js) share: a value you can type
 * in, and a stepper that repeats while held. Not a control of its own: pages use createSlider or createRangeSlider.
 */

/** A number as a musicker reads it: three figures, thousands as k. */
export function autoFormat(v) {
  const a = Math.abs(v), sign = v < 0 ? "−" : "";
  if (a >= 1000) return `${sign}${(a / 1000).toFixed(a >= 10000 ? 1 : 2)}k`;
  if (a >= 100) return sign + Math.round(a);
  if (a >= 10) return sign + a.toFixed(1);
  return sign + a.toFixed(2);
}

/** The bare number to edit: no unit, no float noise. */
export const plainNumber = (v) => String(Number(v.toPrecision(7))).replace("-", "−");

/**
 * What someone typed, as a number: "−3", "1.8k", "0,5", "40 Hz", "35%". Null when it can't be read, so an emptied
 * field never counts as zero.
 * @returns {{ value: number, percent: boolean } | null}
 */
export function parseTyped(text) {
  const m = /^([-−+]?)(\d+\.?\d*|\.\d+)\s*(k(?![a-z])|khz|%)?\s*[^\d.]*$/i.exec(String(text).trim().replace(",", "."));
  if (!m) return null;
  let value = Number(m[2]);
  if (/^k/i.test(m[3] ?? "")) value *= 1000;
  if (m[1] === "-" || m[1] === "−") value = -value;
  return { value, percent: m[3] === "%" };
}

/**
 * Make an input the typed side of a value. Enter keeps what was typed and Escape restores; leaving the field keeps
 * it too. Text that can't be read restores the last value and changes nothing.
 * @param {HTMLInputElement} input
 * @param {object} o
 * @param {() => string} o.shown     the value as displayed ("1.80k")
 * @param {() => string} o.editable  the value as offered for editing ("1800")
 * @param {(text: string) => boolean} o.commit  take the text; false when it can't be read
 * @param {() => void} [o.leave]     where focus goes after Enter (kept) or Escape
 * @param {(text: string) => void} [o.onUnreadable]
 * @returns {{ paint: () => void }} call paint() whenever the value changes from elsewhere
 */
export function wireValueField(input, { shown, editable, commit, leave, onUnreadable }) {
  let offered = null; // the text the field held when editing began, or null when not editing
  const offer = () => { offered = editable(); input.value = offered; };
  function take() {
    if (offered === null || input.value === offered) return true;
    const text = input.value;
    const ok = commit(text);
    if (!ok) onUnreadable?.(text);
    offer();
    return ok;
  }
  input.addEventListener("focus", () => { offer(); input.select?.(); });
  input.addEventListener("change", take);
  input.addEventListener("blur", () => { take(); offered = null; input.value = shown(); });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); if (take()) leave?.(); else input.select?.(); }
    else if (e.key === "Escape" && offered !== null) { e.preventDefault(); e.stopPropagation(); offer(); leave?.(); }
  });
  return {
    paint() {
      if (offered === null) input.value = shown();
      else if (input.value === offered) offer(); // focused but untouched: follow the value; never overwrite typing
    },
  };
}

/**
 * A stepper: one step on press, then repeating while held. A click with no pointer behind it (a keyboard, a screen
 * reader) is one step.
 */
export function wireStepper(button, step) {
  let timer = null;
  const stop = () => { clearTimeout(timer); timer = null; };
  button.addEventListener("pointerdown", (e) => {
    if (e.button > 0 || button.disabled) return;
    const at = document.activeElement; // half-typed text beside it is kept first, so the step counts from it
    if (at && at !== button && button.parentElement?.contains(at)) at.blur();
    stop();
    step();
    const again = () => { if (button.disabled || !button.isConnected) return stop(); step(); timer = setTimeout(again, 70); };
    timer = setTimeout(again, 420);
  });
  for (const t of ["pointerup", "pointercancel", "pointerleave", "blur"]) button.addEventListener(t, stop);
  button.addEventListener("click", (e) => { if (e.detail === 0) step(); });
  button.addEventListener("contextmenu", (e) => { e.preventDefault(); e.stopPropagation(); });
  return stop;
}
