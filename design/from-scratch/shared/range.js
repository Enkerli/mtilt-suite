// SPDX-License-Identifier: CC0-1.0
/**
 * A range with a pair of steppers at each end: the suite's createRangeSlider (DrawnQurve, PitchFold) for the
 * dragging, and for each end a value field with − and + beside it, as on the single slider.
 *
 *   const r = createRange(el, { label: "Passage", min: 0, max: 12, step: 0.01, values: [1, 3], names: ["Start", "End"],
 *     format: (v) => `${v.toFixed(2)} s`, onChange: (lo, hi) => … });
 *   r.update({ max: 20, values: [0, 4] });
 *
 * Pages that use it map "@enkerli/theory" (which range-slider.js imports) in an import map.
 */
import { createRangeSlider } from "../../../packages/ui/components/range-slider.js";

let uid = 0;

export function createRange(host, opts = {}) {
  const s = { label: "Range", min: 0, max: 1, step: 0.01, values: [0, 1], names: ["Low", "High"], stepWords: ["earlier", "later"], format: (v) => String(v), parse: (t) => Number(String(t).replace(",", ".")), onChange: null, ...opts };
  const id = `rng${++uid}`;
  const root = document.createElement("div");
  root.className = "rng";
  root.innerHTML = `<div class="rng-top"><span class="vs-label" id="${id}-l"></span></div><div class="rng-slider"></div>
    <div class="rng-ends">${[0, 1].map((i) => `<span class="rng-end"><span id="${id}-n${i}"></span>
      <button type="button" class="vs-step" data-i="${i}" data-d="-1" aria-label="">−</button>
      <input class="vs-val" type="text" inputmode="decimal" data-i="${i}" aria-labelledby="${id}-l ${id}-n${i}" spellcheck="false" autocomplete="off">
      <button type="button" class="vs-step" data-i="${i}" data-d="1" aria-label="">+</button></span>`).join("")}</div>`;
  host.replaceChildren(root);
  const fields = [...root.querySelectorAll(".vs-val")];
  let quiet = true;
  const rs = createRangeSlider(root.querySelector(".rng-slider"), {
    min: s.min, max: s.max, step: s.step, values: s.values, format: s.format,
    onChange: (lo, hi) => { s.values = [lo, hi]; paint(); if (!quiet) s.onChange?.(lo, hi); },
  });
  quiet = false;
  function paint() {
    root.querySelector(`#${id}-l`).textContent = s.label;
    s.names.forEach((n, i) => { root.querySelector(`#${id}-n${i}`).textContent = n; });
    root.querySelectorAll(".es-range-thumb").forEach((t, i) => t.setAttribute("aria-label", `${s.label}, ${s.names[i].toLowerCase()}`));
    root.querySelectorAll(".vs-step").forEach((b) => b.setAttribute("aria-label", `${s.names[b.dataset.i]} ${b.dataset.d < 0 ? s.stepWords[0] : s.stepWords[1]}`));
    const longest = Math.max(...[s.min, s.max, ...s.values].map((v) => s.format(v).length));
    fields.forEach((f, i) => { f.style.width = `calc(${longest + 0.5}ch + 12px)`; if (document.activeElement !== f) f.value = s.format(s.values[i]); });
  }
  function setEnd(i, v) {
    const vals = [...s.values];
    vals[i] = Math.round(Math.min(s.max, Math.max(s.min, v)) / s.step) * s.step;
    if (vals[0] > vals[1]) vals[i] = vals[1 - i];
    rs.update({ values: vals });
    s.values = vals; paint(); s.onChange?.(vals[0], vals[1]);
  }
  root.querySelectorAll(".vs-step").forEach((b) => b.addEventListener("click", () => {
    const i = Number(b.dataset.i), big = (s.max - s.min) / 100;
    setEnd(i, s.values[i] + Number(b.dataset.d) * Math.max(s.step, big));
  }));
  fields.forEach((f, i) => {
    f.addEventListener("focus", () => { f.value = String(Number(s.values[i].toPrecision(6))); f.select?.(); });
    f.addEventListener("change", () => { const v = s.parse(f.value); if (Number.isFinite(v)) setEnd(i, v); else paint(); });
    f.addEventListener("blur", paint);
    f.addEventListener("keydown", (e) => { if (e.key === "Enter") f.blur(); if (e.key === "Escape") { paint(); f.blur(); } });
  });
  paint();
  return {
    el: root,
    get values() { return [...s.values]; },
    update(next) { Object.assign(s, next); rs.update({ min: s.min, max: s.max, step: s.step, values: s.values }); paint(); },
  };
}
