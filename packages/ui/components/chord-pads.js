// SPDX-License-Identifier: CC0-1.0
/**
 * Chord pads, from Swoop's chart: one pad a chord, all the same size, in a sunken well. Each shows the number key
 * that plays it, large, beside the chord. The chosen pad is filled with ink.
 *
 *   createChordPads(el, { label: "Chords", chords: ["Dm7", "G7", "Cmaj7"], value: 0, onChoose: (i) => play(i) });
 *
 * A chord given as { symbol, detail } shows its detail small under the symbol: its degree, say.
 *
 * A pad answers as it goes down, so a chord sounds when it's touched, and answers again when it's already chosen.
 * onRelease says when the finger or key comes up, for a piece whose chords last only as long as they're held.
 *
 * Keys: 1 to 9 choose from anywhere on the page, unless someone is typing, a dialog is open, or single-key
 * shortcuts are off (keyboard.js); then the pads show no digits. The pads are one Tab stop, the arrows move between
 * them, and Space or Enter plays.
 *
 * The look is in tokens/components.css (.es-chords*).
 */
import { hasCommandModifier, isActivateKey, nextIndex, setRovingTabindex, singleKeyShortcutAllowed, singleKeyShortcutsEnabled } from "../keyboard.js";

/** The digit of a key press, 1 to 9, or 0. By place too, since some layouts (French AZERTY) need Shift for a digit. */
function digitOf(e) {
  if (/^[1-9]$/.test(e.key)) return Number(e.key);
  const place = !e.shiftKey && /^Digit([1-9])$/.exec(e.code ?? "");
  return place ? Number(place[1]) : 0;
}

/** A click with no press behind it (switch or voice control) can't be held, so its chord lasts this long. */
const CLICK_MS = 650;

/** @param {Element} host emptied @param {object} [opts] see chord-pads.d.ts */
export function createChordPads(host, opts = {}) {
  const s = { label: "Chords", chords: [], value: null, numberKeys: true, disabled: false, hidden: false, onChoose: null, onRelease: null, ...opts };
  const root = document.createElement("div");
  root.className = "es-chords";
  root.setAttribute("role", "group");
  host.replaceChildren(root);

  const symbols = (chords = s.chords) => chords.map((c) => (typeof c === "string" ? c : c.symbol));
  const sameAsDrawn = (list) => !!drawn && list.length === drawn.length && list.every((t, i) => t === drawn[i]);
  let pads = [], drawn = null, stop = 0, clickTimer = 0;
  const held = new Map(); // a pointer or a key, and the pad it holds

  function press(source, i) {
    if (s.disabled || !pads[i] || held.has(source)) return;
    held.set(source, i);
    if (s.value !== i) { s.value = i; stop = i; render(); }
    s.onChoose?.(i);
  }
  function release(source) {
    if (!held.has(source)) return;
    const i = held.get(source);
    held.delete(source);
    // Not when another finger still holds it, nor when a later chord has already taken over.
    if (i === s.value && ![...held.values()].includes(i)) s.onRelease?.(i);
  }
  const releaseAll = () => { clearTimeout(clickTimer); [...held.keys()].forEach(release); };

  function build(list) {
    const focused = pads.indexOf(document.activeElement);
    pads = list.map((symbol, i) => {
      const pad = document.createElement("button");
      pad.type = "button";
      pad.className = "es-chord";
      const key = document.createElement("span");
      key.className = "es-chord-key";
      key.setAttribute("aria-hidden", "true");
      const name = document.createElement("span");
      name.className = "es-chord-name";
      name.textContent = symbol;
      const detail = document.createElement("span");
      detail.className = "es-chord-detail";
      name.append(detail);
      pad.append(key, name);
      let pressed = false; // the click that follows a press adds nothing
      pad.addEventListener("pointerdown", (e) => {
        if (e.button) return;
        pressed = true;
        try { pad.setPointerCapture(e.pointerId); } catch { /* not a live pointer */ }
        press(`pointer ${e.pointerId}`, i);
      });
      pad.addEventListener("pointercancel", () => { pressed = false; });
      for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) pad.addEventListener(type, (e) => release(`pointer ${e.pointerId}`));
      pad.addEventListener("click", () => {
        if (pressed) { pressed = false; return; }
        release("click"); clearTimeout(clickTimer);
        press("click", i);
        clickTimer = setTimeout(() => release("click"), CLICK_MS);
      });
      pad.addEventListener("focus", () => { stop = i; setRovingTabindex(pads, stop); });
      return pad;
    });
    root.replaceChildren(...pads);
    // Wide enough for the longest chord, so none is cut short and all are one size.
    root.style.setProperty("--es-chords-ch", String(Math.min(14, Math.max(4, ...list.map((t) => [...t].length)))));
    stop = Math.max(0, Math.min(pads.length - 1, pads[s.value] ? s.value : stop));
    if (focused >= 0) pads[Math.min(focused, pads.length - 1)]?.focus();
  }

  function render() {
    const list = symbols();
    if (!sameAsDrawn(list)) { drawn = list; build(list); }
    root.hidden = !!s.hidden;
    root.setAttribute("aria-label", s.label);
    const digits = s.numberKeys && singleKeyShortcutsEnabled();
    root.classList.toggle("es-chords-plain", !digits);
    pads.forEach((pad, i) => {
      const digit = digits && i < 9 ? String(i + 1) : "";
      pad.disabled = !!s.disabled;
      pad.setAttribute("aria-pressed", String(i === s.value));
      const detail = s.chords[i].detail ?? "";
      const small = pad.lastChild.lastChild;
      small.textContent = detail;
      small.hidden = !detail;
      pad.setAttribute("aria-label", [list[i], detail, digit && `key ${digit}`].filter(Boolean).join(", "));
      pad.firstChild.textContent = digit;
      pad.firstChild.hidden = !digit;
    });
    setRovingTabindex(pads, stop);
  }

  /** How many pads stand in the first row, for Up and Down. */
  const columns = () => { const n = pads.findIndex((p) => p.offsetTop > pads[0].offsetTop); return n < 0 ? 0 : n; };
  root.addEventListener("keydown", (e) => {
    const i = pads.indexOf(e.target);
    if (i < 0 || hasCommandModifier(e)) return;
    if (isActivateKey(e)) {
      e.preventDefault(); // or the button would click too
      if (!e.repeat) press(`key ${e.key}`, i);
      return;
    }
    const to = nextIndex(e.key, i, pads.length, { cols: columns() });
    if (to === null) return;
    e.preventDefault();
    pads[to].focus();
  });
  const onKeyDown = (e) => {
    const n = digitOf(e);
    if (!n || n > pads.length || !s.numberKeys || s.hidden || s.disabled || e.defaultPrevented || !root.isConnected) return;
    if (!singleKeyShortcutAllowed(e) || e.target?.closest?.("dialog[open], [role='dialog']")) return;
    e.preventDefault();
    if (!e.repeat) press(`digit ${e.code || n}`, n - 1);
  };
  const onKeyUp = (e) => {
    if (isActivateKey(e) && pads.includes(e.target)) e.preventDefault(); // Firefox clicks as Space comes up
    release(`key ${e.key}`);
    release(`digit ${e.code || digitOf(e)}`);
  };
  document.addEventListener("keydown", onKeyDown);
  document.addEventListener("keyup", onKeyUp);
  globalThis.addEventListener("blur", releaseAll); // the key may come up in another window
  globalThis.addEventListener("enkerli:prefs", render);

  render();
  return {
    el: root,
    get value() { return s.value; },
    /** Change any option. Setting value here doesn't call onChoose. */
    update(next) {
      // Before anything changes, so what was held is let go under its own number.
      if (next.hidden || next.disabled || (next.chords && !sameAsDrawn(symbols(next.chords)))) releaseAll();
      Object.assign(s, next);
      if (next.value != null && !pads.includes(document.activeElement)) stop = Math.max(0, Math.min(symbols().length - 1, next.value));
      render();
    },
    destroy() {
      releaseAll();
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("keyup", onKeyUp);
      globalThis.removeEventListener("blur", releaseAll);
      globalThis.removeEventListener("enkerli:prefs", render);
      root.remove();
    },
  };
}
