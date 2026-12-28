// SPDX-License-Identifier: CC0-1.0
/**
 * Meter: what a controller is sending right now, for one dimension of touch or breath. A dot in the dimension's
 * colour, its name, a bar and the value, and the MIDI controller number where it has one. From Vane's meters.
 *
 *   const pressure = createMeter(el, { dimension: "pressure", whenSent: true });
 *   pressure.update({ value: 64 });    // appears on the first value; read out as "Pressure, 64"
 *   pressure.update({ value: null });  // nothing sent any more (the controller left): hidden again
 *
 * With whenSent it stays hidden until a value arrives, then stays put, even at rest: a meter that came and went with
 * each note would move the page while someone plays. Put meters under the playing surface or beside it, never above,
 * for the same reason. A finger on the screen sends no pressure of its own, so only feed it what a controller sent.
 *
 * `target` puts a tick on the bar where something else asked for the value to be, for a page that measures what it made
 * against a setting; the words say both.
 *
 * It only shows. To change a value, use createSlider. Several go in one element with the class es-meters.
 * The look is in tokens/components.css (.es-meter*).
 */
import { autoFormat } from "./value-field.js";

const signed = (v, digits) => {
  const text = Math.abs(v).toFixed(digits);
  return Number(text) === 0 ? text : (v > 0 ? "+" : "−") + text; // never "−0.0"
};

/** What each dimension is called and sends, as MIDI controllers usually have it. Any option can be given instead. */
const DIMENSIONS = {
  breath: { label: "Breath", token: "breath", cc: 2 },
  expression: { label: "Expression", token: "expr", cc: 11 },
  pressure: { label: "Pressure", token: "pressure" },
  slide: { label: "Slide", token: "slide", cc: 74 },
  bend: {
    label: "Bend", token: "bend", min: -2, max: 2, centre: 0, // semitones; two each way is MIDI's own starting range
    format: (v) => `${signed(v, 1)} st`,
    words: (v) => {
      const by = Math.abs(v).toFixed(1);
      return by === "0.0" ? "none" : `${by.replace(".0", "")} ${by === "1.0" ? "semitone" : "semitones"} ${v > 0 ? "up" : "down"}`;
    },
  },
  velocity: { label: "Velocity", token: "vel" },
};
const DEFAULTS = { min: 0, max: 127, centre: null, target: null, cc: null, value: null, format: null, words: null, whenSent: false, hidden: false };

/** @param {Element} host emptied @param {object} [opts] see meter.d.ts */
export function createMeter(host, opts = {}) {
  const dimension = DIMENSIONS[opts.dimension];
  const s = { label: "", ...DEFAULTS, ...dimension, ...opts };
  const part = (cls) => { const e = document.createElement("span"); e.className = cls; return e; };
  const root = document.createElement("div");
  root.className = "es-meter";
  root.setAttribute("role", "meter");
  if (dimension) {
    root.style.setProperty("--es-meter-dot", `var(--es-dim-${dimension.token})`);
    root.style.setProperty("--es-meter-ink", `var(--es-ink-${dimension.token})`);
  }
  const name = part("es-meter-name"), label = part("es-meter-label");
  const bar = part("es-meter-bar"), fill = part("es-meter-fill"), mark = part("es-meter-centre"), aim = part("es-meter-target");
  const value = part("es-meter-value"), cc = part("es-meter-cc");
  name.append(part("es-meter-dot"), label);
  bar.append(fill, mark, aim);
  root.append(name, bar, value, cc);
  host.replaceChildren(root);

  const sent = () => typeof s.value === "number" && Number.isFinite(s.value);
  const show = (v) => (s.format ? s.format(v) : s.max - s.min >= 10 ? String(Math.round(v)).replace("-", "−") : autoFormat(v));
  const place = (v) => (s.max === s.min ? 0 : ((Math.min(s.max, Math.max(s.min, v)) - s.min) / (s.max - s.min)) * 100);

  function renderValue() {
    root.hidden = !!s.hidden || (!!s.whenSent && !sent());
    const v = sent() ? s.value : null;
    const text = v === null ? "–" : show(v);
    if (value.textContent !== text) value.textContent = text;
    const aimed = s.target === null ? "" : `, asked for ${s.words ? s.words(s.target) : show(s.target)}`;
    const words = (v === null ? "nothing sent yet" : s.words ? s.words(v) : text) + aimed;
    if (root.getAttribute("aria-valuetext") !== words) root.setAttribute("aria-valuetext", words);
    const from = s.centre === null ? 0 : place(s.centre), to = v === null ? from : place(v);
    root.setAttribute("aria-valuenow", String(v === null ? s.centre ?? s.min : Math.min(s.max, Math.max(s.min, v))));
    fill.style.left = `${Math.min(from, to)}%`;
    fill.style.width = `${Math.abs(to - from)}%`;
  }
  function render() {
    label.textContent = s.label;
    root.setAttribute("aria-label", s.label);
    root.setAttribute("aria-valuemin", String(s.min));
    root.setAttribute("aria-valuemax", String(s.max));
    cc.textContent = s.cc === null ? "" : `CC ${s.cc}`;
    if (s.cc === null) root.removeAttribute("aria-description"); else root.setAttribute("aria-description", `CC ${s.cc}`);
    mark.hidden = s.centre === null;
    mark.style.left = `${s.centre === null ? 0 : place(s.centre)}%`;
    aim.hidden = s.target === null;
    aim.style.left = `${s.target === null ? 0 : place(s.target)}%`;
    // as wide as its longest value, so the bar never changes length while someone plays; 7 at least, so bars line up
    value.style.minWidth = `${Math.max(7, show(s.min).length, show(s.max).length)}ch`;
    renderValue();
  }
  render();
  return {
    el: root,
    get value() { return sent() ? s.value : null; },
    /** What a screen reader says: "Pressure, 64". For a status line that wants the same words. */
    get text() { return `${s.label}, ${root.getAttribute("aria-valuetext")}`; },
    /** Change any option. A value on its own, many times a second, touches only what the value moves. */
    update(next) {
      Object.assign(s, next);
      if (Object.keys(next).every((k) => k === "value")) renderValue(); else render();
    },
    destroy() { root.remove(); },
  };
}
