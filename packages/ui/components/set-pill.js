// SPDX-License-Identifier: CC0-1.0
/**
 * The set a piece plays or listens in, as one button that names it, "D major pentatonic", with its number beside it
 * (C = 1 … B = 2048, as everywhere in the suite). It opens the pitch-class ring, where any note goes in or out, with
 * the named sets and the tonic beside it.
 *
 *   const pill = createSetPill(host, { set: namedSet("major-pentatonic", 2), onChange: (set) => surface.update({ set }) });
 *
 * A set is { pcs, tonic, name }, as the pads and the ribbons take it. A set nobody named has name undefined.
 */
import { createPcsRing, pcsToMask } from "./pcs-ring.js";
import { NOTE_NAMES, setWords, spokenNote } from "./pitch-words.js";

/** Pitch classes counted from the tonic. */
export const NAMED_SETS = [
  { id: "major-pentatonic", name: "Major pentatonic", steps: [0, 2, 4, 7, 9] },
  { id: "minor-pentatonic", name: "Minor pentatonic", steps: [0, 3, 5, 7, 10] },
  { id: "blues", name: "Blues", steps: [0, 3, 5, 6, 7, 10] },
  { id: "major", name: "Major", steps: [0, 2, 4, 5, 7, 9, 11] },
  { id: "dorian", name: "Dorian", steps: [0, 2, 3, 5, 7, 9, 10] },
  { id: "mixolydian", name: "Mixolydian", steps: [0, 2, 4, 5, 7, 9, 10] },
  { id: "natural-minor", name: "Natural minor", steps: [0, 2, 3, 5, 7, 8, 10] },
  { id: "harmonic-minor", name: "Harmonic minor", steps: [0, 2, 3, 5, 7, 8, 11] },
  { id: "whole-tone", name: "Whole tone", steps: [0, 2, 4, 6, 8, 10] },
  { id: "chromatic", name: "Chromatic", steps: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] },
];

/** One of NAMED_SETS on a tonic (a pitch class). */
export function namedSet(id, tonic = 0) {
  const s = NAMED_SETS.find((x) => x.id === id);
  return { pcs: s.steps.map((d) => (d + tonic) % 12).sort((a, b) => a - b), tonic, name: s.name };
}
/** The same notes with the name they have on that tonic, if they have one. */
export function nameSet(pcs, tonic) {
  const mask = pcsToMask(pcs);
  const known = NAMED_SETS.find((s) => pcsToMask(s.steps.map((d) => (d + tonic) % 12)) === mask);
  return { pcs: [...pcs].sort((a, b) => a - b), tonic, name: known?.name };
}
const idOf = (set) => NAMED_SETS.find((s) => s.name === set.name)?.id ?? "";

let uid = 0;

/** @param {Element} host emptied @param {object} [opts] see set-pill.d.ts */
export function createSetPill(host, opts = {}) {
  const s = { label: "Set", title: "The set you play in", hint: "Touch the ring to put a note in or take it out.", disabled: false, hidden: false, onChange: null, set: namedSet("major-pentatonic", 0), ...opts };
  const id = `es-set-${++uid}`;
  const root = document.createElement("div");
  root.className = "es-set";
  root.innerHTML = `
    <button type="button" class="es-set-btn" aria-haspopup="dialog"><span class="es-set-name"></span><span class="es-set-num"></span></button>
    <dialog class="es-dialog es-set-dialog" aria-labelledby="${id}">
      <h2 id="${id}"></h2>
      <p class="es-note es-set-hint"></p>
      <div class="es-set-body">
        <div class="es-set-ring"></div>
        <div>
          <label class="es-field">Named set <select class="es-control es-set-named">${NAMED_SETS.map((n) => `<option value="${n.id}">${n.name}</option>`).join("")}<option value="">Your own</option></select></label>
          <label class="es-field">Tonic <select class="es-control es-set-tonic">${NOTE_NAMES.map((n, i) => `<option value="${i}">${n}</option>`).join("")}</select></label>
          <p class="es-note es-set-words" role="status"></p>
        </div>
      </div>
      <div class="es-row"><button type="button" class="es-btn es-primary es-big es-set-done">Done</button></div>
    </dialog>`;
  host.replaceChildren(root);
  const $ = (c) => root.querySelector(c);
  const button = $(".es-set-btn"), dialog = $("dialog"), named = $(".es-set-named"), tonic = $(".es-set-tonic");
  const ring = createPcsRing($(".es-set-ring"), {
    size: 220,
    onToggle: (pc, on) => {
      const pcs = new Set(s.set.pcs);
      if (on) pcs.add(pc); else pcs.delete(pc);
      if (pcs.size) change(nameSet(pcs, s.set.tonic)); // an empty set would leave nothing to play
    },
  });
  named.addEventListener("change", () => (named.value ? change(namedSet(named.value, s.set.tonic)) : render()));
  tonic.addEventListener("change", () => {
    const to = Number(tonic.value), by = to - s.set.tonic;
    change({ ...s.set, tonic: to, pcs: [...s.set.pcs].map((p) => (p + by + 12) % 12).sort((a, b) => a - b) });
  });
  button.addEventListener("click", open);
  $(".es-set-done").addEventListener("click", () => dialog.close());

  function open() { if (!dialog.open && !s.disabled) { if (dialog.showModal) dialog.showModal(); else dialog.setAttribute("open", ""); } }
  function change(set) { s.set = set; render(); s.onChange?.(set); }
  function render() {
    const mask = pcsToMask(s.set.pcs), words = setWords(s.set);
    const notes = [...s.set.pcs].map((p) => NOTE_NAMES[p]).join(", ");
    root.hidden = !!s.hidden;
    button.disabled = !!s.disabled;
    $(".es-set-name").textContent = words;
    $(".es-set-num").textContent = `PCS ${mask}`;
    button.setAttribute("aria-label", `${s.label}: ${spokenNote(words)}, set number ${mask}. Change`);
    $("h2").textContent = s.title;
    $(".es-set-hint").textContent = s.hint;
    named.value = idOf(s.set);
    tonic.value = String(s.set.tonic);
    $(".es-set-words").textContent = `${notes} · set number ${mask}`;
    ring.update({ pcs: s.set.pcs, root: s.set.tonic });
  }
  render();
  return {
    el: root,
    get set() { return s.set; },
    /** Change any option. A set given here doesn't call onChange. */
    update(next) { Object.assign(s, next); render(); },
    open,
    destroy() { ring.destroy(); root.remove(); },
  };
}
