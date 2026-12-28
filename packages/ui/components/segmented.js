// SPDX-License-Identifier: CC0-1.0
/**
 * Segmented strip: two to five choices of one setting, side by side on a sunken well with the chosen one raised
 * (Vane's .seg). A menu is only for longer lists.
 *
 * Real radio buttons underneath, so the arrow keys, Tab and screen readers work as they do for any radio group:
 * one stop for the strip, arrows inside it.
 *
 *   createSegmented(el, { label: "Surface", options: ["Pads", "Ribbons", "Keys"], value: "Pads", onChange: (v) => … });
 *
 * The look is in tokens/components.css (.es-seg*).
 */
let uid = 0;

/** @param {Element} host emptied @param {object} [opts] see segmented.d.ts */
export function createSegmented(host, opts = {}) {
  const s = { label: "", showLabel: false, oneRow: false, options: [], value: null, disabled: false, hidden: false, onChange: null, ...opts };
  const id = `es-seg-${++uid}`;
  const root = document.createElement("div");
  root.className = "es-seg-field";
  const legend = document.createElement("span");
  legend.id = id;
  const strip = document.createElement("div");
  strip.className = "es-seg";
  strip.setAttribute("role", "radiogroup");
  strip.setAttribute("aria-labelledby", id);
  root.append(legend, strip);
  strip.addEventListener("scroll", () => ends(), { passive: true });
  const watch = typeof ResizeObserver === "function" ? new ResizeObserver(() => show()) : null;
  watch?.observe(strip);
  host.replaceChildren(root);

  const items = () => s.options.map((o) => (typeof o === "object" ? o : { value: o, label: String(o) }));
  let inputs = [];

  /** One row: the end that hides more choices fades. */
  function ends() {
    if (!s.oneRow) return;
    const left = strip.scrollLeft > 1, right = strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 1;
    strip.dataset.more = left && right ? "both" : left ? "left" : right ? "right" : "";
  }
  /** One row: the chosen one is in view, without moving the page itself. */
  function show() {
    if (!s.oneRow) return;
    const face = inputs.find((n) => n.checked)?.parentElement;
    if (face && strip.scrollWidth > strip.clientWidth) {
      const from = face.offsetLeft - 28, to = face.offsetLeft + face.offsetWidth + 28;
      if (from < strip.scrollLeft) strip.scrollLeft = from;
      else if (to > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = to - strip.clientWidth;
    }
    ends();
  }

  function build() {
    inputs = items().map((o, i) => {
      const label = document.createElement("label");
      label.className = "es-seg-item";
      const input = document.createElement("input");
      input.type = "radio";
      input.name = id;
      input.value = String(i);
      const face = document.createElement("span");
      face.className = "es-seg-face";
      face.textContent = o.label ?? String(o.value);
      if (o.title) label.title = o.title;
      input.addEventListener("change", () => {
        if (!input.checked || o.value === s.value) return;
        s.value = o.value;
        show();
        s.onChange?.(s.value);
      });
      label.append(input, face);
      return input;
    });
    strip.replaceChildren(...inputs.map((n) => n.parentElement));
  }
  function render() {
    root.hidden = !!s.hidden;
    legend.textContent = s.label;
    legend.className = s.showLabel ? "es-seg-label" : "es-sr-only";
    if (s.disabled) strip.setAttribute("aria-disabled", "true"); else strip.removeAttribute("aria-disabled");
    strip.classList.toggle("es-one-row", !!s.oneRow);
    items().forEach((o, i) => { inputs[i].checked = o.value === s.value; inputs[i].disabled = !!(s.disabled || o.disabled); });
    show();
  }
  build();
  render();
  return {
    el: root,
    get value() { return s.value; },
    /** Change any option. Setting the value here doesn't call onChange. */
    update(next) {
      const had = inputs.indexOf(document.activeElement);
      Object.assign(s, next);
      if (next.options) build();
      render();
      if (next.options && had >= 0) (inputs.find((n) => n.checked) ?? inputs[0])?.focus();
    },
    destroy() { watch?.disconnect(); root.remove(); },
  };
}
