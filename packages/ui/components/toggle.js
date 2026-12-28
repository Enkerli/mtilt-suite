// SPDX-License-Identifier: CC0-1.0
/**
 * Pill toggle: one setting, on or off. Filled with ink when on, and the state is a word in its name ("Follow the
 * chords, on"), so it never rests on colour. It replaces checkboxes and pressed buttons across the suite.
 *
 *   createToggle(el, { label: "Follow the chords", pressed: true, onChange: (on) => … });
 *
 * Space or Enter presses it. The look is in tokens/components.css (.es-toggle*).
 */

/** @param {Element} host emptied @param {object} [opts] see toggle.d.ts */
export function createToggle(host, opts = {}) {
  const s = { label: "", pressed: false, words: ["off", "on"], disabled: false, hidden: false, onChange: null, ...opts };
  const root = document.createElement("button");
  root.type = "button";
  root.className = "es-toggle";
  const label = document.createElement("span");
  const state = document.createElement("span");
  state.className = "es-toggle-state";
  root.append(label, state);
  host.replaceChildren(root);
  function render() {
    root.hidden = !!s.hidden;
    root.disabled = !!s.disabled;
    root.setAttribute("aria-pressed", String(!!s.pressed));
    root.setAttribute("aria-label", `${s.label}, ${s.words[s.pressed ? 1 : 0]}`);
    label.textContent = s.label;
    state.textContent = s.words[s.pressed ? 1 : 0];
    // as wide as its longer word, so pressing it never moves its neighbours
    state.style.minWidth = `${Math.max(...s.words.map((w) => w.length))}ch`;
  }
  root.addEventListener("click", () => { s.pressed = !s.pressed; render(); s.onChange?.(s.pressed); });
  render();
  return {
    el: root,
    get pressed() { return !!s.pressed; },
    /** Change any option. Setting pressed here doesn't call onChange. */
    update(next) { Object.assign(s, next); render(); },
    destroy() { root.remove(); },
  };
}
