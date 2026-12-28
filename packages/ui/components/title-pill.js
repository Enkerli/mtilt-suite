// SPDX-License-Identifier: CC0-1.0
/**
 * Title pill, ‹ name ● ›: the thing that is open (a sound, a clip, a chart, a study, a take), with its neighbours
 * one press away (Vane's preset pill). The dot, in the piece's accent, appears once it differs from what was saved.
 *
 *   const t = createTitlePill(el, { kind: "sound", name: "Clearwater", onPrev, onNext, onOpen });
 *   t.update({ name: "Reed choir", changed: true, atEnd: true });
 *
 * Names: the group is "The sound", the arrows "Previous sound" and "Next sound", the dot "changed". With onOpen the
 * name is a button that opens the list. The look is in tokens/components.css (.es-title*).
 */

/** @param {Element} host emptied @param {object} [opts] see title-pill.d.ts */
export function createTitlePill(host, opts = {}) {
  const s = {
    kind: "sound", name: "", changed: false, atStart: false, atEnd: false, disabled: false, hidden: false, level: 2,
    onPrev: null, onNext: null, onOpen: null, ...opts,
  };
  const root = document.createElement("div");
  root.className = "es-title";
  root.setAttribute("role", "group");
  const arrow = (glyph, run) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "es-title-arrow";
    b.textContent = glyph;
    b.addEventListener("click", run);
    return b;
  };
  const prev = arrow("‹", () => s.onPrev?.());
  const next = arrow("›", () => s.onNext?.());
  const heading = document.createElement("div");
  heading.className = "es-title-name";
  heading.setAttribute("role", "heading");
  const open = document.createElement("button");
  open.type = "button";
  open.className = "es-title-open";
  open.setAttribute("aria-haspopup", "true");
  open.addEventListener("click", () => s.onOpen?.());
  const text = document.createElement("span");
  text.className = "es-title-text";
  const dot = document.createElement("span");
  dot.className = "es-title-dot";
  dot.setAttribute("role", "img");
  dot.setAttribute("aria-label", "changed");
  dot.title = "Changed since it was saved";
  root.append(prev, heading, next);
  host.replaceChildren(root);

  function render() {
    const had = document.activeElement;
    root.hidden = !!s.hidden;
    root.classList.toggle("es-disabled", !!s.disabled);
    root.setAttribute("aria-label", `The ${s.kind}`);
    heading.setAttribute("aria-level", String(s.level));
    prev.setAttribute("aria-label", `Previous ${s.kind}`);
    next.setAttribute("aria-label", `Next ${s.kind}`);
    prev.disabled = !!(s.disabled || s.atStart);
    next.disabled = !!(s.disabled || s.atEnd);
    open.disabled = !!s.disabled;
    text.textContent = s.name;
    dot.hidden = !s.changed;
    if (s.onOpen) { if (text.parentElement !== open) { open.replaceChildren(text, dot); heading.replaceChildren(open); } }
    else if (text.parentElement !== heading) heading.replaceChildren(text, dot);
    // an arrow that has just reached the end of the list hands focus to the other, so the keyboard keeps its place
    if (had === next && next.disabled && !prev.disabled) prev.focus();
    else if (had === prev && prev.disabled && !next.disabled) next.focus();
  }
  render();
  return {
    el: root,
    update(nextOpts) { Object.assign(s, nextOpts); render(); },
    destroy() { root.remove(); },
  };
}
