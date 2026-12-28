// SPDX-License-Identifier: CC0-1.0
/**
 * Pill tabs: the sections of one panel (Vane's tabs). With bar: true they become a bar along the bottom of the
 * window on a phone, where a thumb reaches them; the page then keeps room for the bar, so it never covers the
 * control that has focus, and the plugin frame's foot sits just above it.
 *
 *   createTabs(el, { label: "Sound", tabs: [{ id: "all", label: "All settings", panel: allEl }, …], selected: "all" });
 *
 * Keys: one Tab stop; arrows move and choose, Home and End go to the ends. Each tab shows its panel and hides the
 * others. A page that draws its own sections leaves `panel` out and listens to onChange.
 * One bar per page. The look is in tokens/components.css (.es-tabs, .es-tab, .es-tabs-bar).
 */
import { nextIndex } from "../keyboard.js";

let uid = 0;

/** @param {Element} host emptied @param {object} [opts] see tabs.d.ts */
export function createTabs(host, opts = {}) {
  const s = { label: "", tabs: [], selected: null, bar: false, hidden: false, onChange: null, ...opts };
  const id = `es-tabs-${++uid}`;
  const root = document.createElement("div");
  root.setAttribute("role", "tablist");
  host.replaceChildren(root);
  let buttons = [];

  const usable = () => s.tabs.filter((t) => !t.disabled);
  function build() {
    if (!usable().some((t) => t.id === s.selected)) s.selected = usable()[0]?.id ?? null;
    buttons = s.tabs.map((t) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "es-tab";
      b.id = `${id}-${t.id}`;
      b.textContent = t.label;
      b.disabled = !!t.disabled;
      b.setAttribute("role", "tab");
      b.addEventListener("click", () => choose(t.id));
      if (t.panel) {
        t.panel.id ||= `${b.id}-panel`;
        t.panel.setAttribute("role", "tabpanel");
        t.panel.setAttribute("aria-labelledby", b.id);
        b.setAttribute("aria-controls", t.panel.id);
      }
      return b;
    });
    root.replaceChildren(...buttons);
  }
  function render() {
    root.className = `es-tabs es-tabs-wrap${s.bar ? " es-tabs-bar" : ""}`;
    root.hidden = !!s.hidden;
    root.setAttribute("aria-label", s.label);
    s.tabs.forEach((t, i) => {
      const on = t.id === s.selected;
      buttons[i].setAttribute("aria-selected", String(on));
      buttons[i].tabIndex = on ? 0 : -1;
      if (t.panel) t.panel.hidden = !on;
    });
  }
  function choose(next) {
    if (next === s.selected) return;
    s.selected = next;
    render();
    s.onChange?.(next);
  }
  root.addEventListener("keydown", (e) => {
    const list = buttons.filter((b) => !b.disabled), i = list.indexOf(document.activeElement);
    const j = i < 0 ? null : nextIndex(e.key, i, list.length, { axis: "horizontal" });
    if (j === null) return;
    e.preventDefault();
    choose(s.tabs[buttons.indexOf(list[j])].id);
    list[j].focus();
  });
  build();
  render();
  return {
    el: root,
    get selected() { return s.selected; },
    /** Change any option. Selecting a tab here doesn't call onChange. */
    update(next) {
      const had = root.contains(document.activeElement);
      Object.assign(s, next);
      if (next.tabs || "selected" in next) build();
      render();
      if (had) buttons.find((b) => b.tabIndex === 0)?.focus();
    },
    destroy() { root.remove(); },
  };
}
