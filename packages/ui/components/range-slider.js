/**
 * Range slider — the suite's dual-thumb output-range control (the
 * DrawnQurve / PitchFold pattern; HANDOFF "slideable touch targets").
 * Framework-agnostic: createRangeSlider(el, opts) → handle, matching the
 * create*(el, opts) convention of the other shared components.
 *
 * Visual style lives in components.css (.es-range*); this module is
 * behavior only. Design notes:
 *  - 44px touch targets on every thumb (hit area 44px, visible knob
 *    smaller) so it stays comfortable on iPad.
 *  - Elastic rubber-band: drag a thumb past the track edge and it follows
 *    with damping, then springs back on release (iOS overscroll feel).
 *  - Drag the band to slide the whole range; shove it into a wall and the
 *    range compresses (pins that end), restoring width when pulled back.
 *  - Thumbs can meet but never cross; the band between them is the range.
 *  - Pointer (mouse + touch) AND keyboard (arrows / shift-arrows / Page Up
 *    and Down / Home / End / Backspace for the default), with role="slider"
 *    + aria-value* on each thumb.
 *  - steppers: true (off by default) gives each end its own value field and
 *    its own − and +, as on the single slider (slider.js), and a line under
 *    the track that says the span in words (from DrawnQurve):
 *
 *      createRangeSlider(el, { label: "Passage", names: ["Start", "End"], steppers: true,
 *        min: 0, max: 12, step: 0.01, values: [1, 3], format: (v) => `${v.toFixed(2)} s`,
 *        span: (d) => `${d.toFixed(2)} s long` });
 *
 * This module imports octaveOf from "@enkerli/theory". Apps get it through
 * the workspace build; a page served without a build maps it in an import
 * map (apps/style-gallery/index.html does, with a one-line stand-in).
 */

import { octaveOf } from "@enkerli/theory";
import { parseTyped, plainNumber, wireStepper, wireValueField } from "./value-field.js";

const SHARP = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];

/** MIDI note number → name, e.g. 60 → "C4" (middle C is C4; see CONVENTIONS.md). */
export function midiName(m) {
  return SHARP[((m % 12) + 12) % 12] + octaveOf(m);
}

/** A distance in semitones, in words: 24 → "2 octaves", 29 → "2 octaves and 5 semitones". */
export function semitoneSpan(n) {
  const some = (k, word) => `${k} ${word}${k === 1 ? "" : "s"}`;
  const oct = Math.floor(n / 12), semi = n % 12;
  if (!oct) return some(semi, "semitone");
  return some(oct, "octave") + (semi ? ` and ${some(semi, "semitone")}` : "");
}

/**
 * @param {Element} el host element (emptied)
 * @param {object} [opts]
 * @param {number} [opts.min] @param {number} [opts.max] @param {number} [opts.step]
 * @param {[number, number]} [opts.values] [low, high]
 * @param {(v:number)=>string} [opts.format] value → label (track ends + aria)
 * @param {(lo:number, hi:number)=>void} [opts.onChange]
 * @param {string} [opts.label] names the whole range ("Passage")
 * @param {[string, string]} [opts.names] names the ends ("Start", "End"); default "Range low", "Range high"
 * @param {[number, number]} [opts.defaults] where Backspace puts each end back (default: the first values)
 * @param {boolean} [opts.steppers] a value field and − + for each end, and the readout
 * @param {(text:string)=>number|null} [opts.parse] typed text → value; default: numbers
 * @param {(d:number)=>string} [opts.span] the distance between the ends, in words (semitoneSpan for notes)
 * @param {false|((lo:number, hi:number)=>string)} [opts.readout] the line under the track; false for none
 * @param {boolean} [opts.disabled] @param {boolean} [opts.hidden]
 * @param {(text:string)=>void} [opts.onUnreadable] typed text that couldn't be read; nothing changed
 */
export function createRangeSlider(el, opts = {}) {
  const s = {
    min: 0, max: 100, step: 1,
    values: [25, 75],
    format: (v) => String(v),
    onChange: null,
    label: "", names: null, steppers: false, parse: null, span: null, readout: null,
    disabled: false, hidden: false, onUnreadable: null,
    ...opts,
  };
  s.values = [...s.values];
  s.defaults = [...(s.defaults ?? s.values)];

  const root = document.createElement("div");
  root.className = "es-range";
  const track = document.createElement("div");
  track.className = "es-range-track";
  const band = document.createElement("div");
  band.className = "es-range-band";
  const thumbs = [0, 1].map((i) => {
    const t = document.createElement("button");
    t.type = "button";
    t.className = "es-range-thumb";
    t.dataset.i = String(i);
    t.setAttribute("role", "slider");
    return t;
  });
  track.append(band, ...thumbs);
  const scale = document.createElement("div");
  scale.className = "es-range-scale";
  scale.append(document.createElement("span"), document.createElement("span"));
  root.append(track, scale);
  el.replaceChildren(root);

  const pct = (v) => ((v - s.min) / (s.max - s.min)) * 100;
  const snap = (v) => Number((Math.round(v / s.step) * s.step).toPrecision(12)); // no 0.30000000000000004
  const clamp = (v) => Math.min(s.max, Math.max(s.min, v));

  /** Move one end, never past the other. */
  function setEnd(i, v, exact = false) {
    if (s.disabled) return;
    const loLimit = i === 1 ? s.values[0] : s.min;
    const hiLimit = i === 0 ? s.values[1] : s.max;
    const next = Math.min(hiLimit, Math.max(loLimit, exact ? v : snap(clamp(v))));
    if (next === s.values[i]) return;
    s.values[i] = next;
    commit();
  }

  const ends = s.steppers ? createEnds() : null;

  function render() {
    const [lo, hi] = s.values;
    root.hidden = !!s.hidden;
    root.classList.toggle("es-disabled", !!s.disabled);
    scale.children[0].textContent = s.format(s.min);
    scale.children[1].textContent = s.format(s.max);
    thumbs[0].style.left = pct(lo) + "%";
    thumbs[1].style.left = pct(hi) + "%";
    band.style.left = pct(lo) + "%";
    band.style.width = pct(hi) - pct(lo) + "%";
    thumbs.forEach((t, i) => {
      t.setAttribute("aria-label", s.names?.[i] ?? (i === 0 ? "Range low" : "Range high"));
      t.setAttribute("aria-valuemin", String(s.min));
      t.setAttribute("aria-valuemax", String(s.max));
      if (s.disabled) t.setAttribute("aria-disabled", "true"); else t.removeAttribute("aria-disabled");
      t.setAttribute("aria-valuenow", String(s.values[i]));
      t.setAttribute("aria-valuetext", s.format(s.values[i]));
    });
    if (s.label) { root.setAttribute("role", "group"); root.setAttribute("aria-label", s.label); }
    ends?.paint();
  }
  function commit() { render(); s.onChange?.(s.values[0], s.values[1]); }

  // ── Pointer drag with elastic edge ──────────────────────────────────
  thumbs.forEach((thumb, i) => {
    thumb.addEventListener("pointerdown", (e) => {
      if (s.disabled) return;
      e.preventDefault();
      thumb.focus({ preventScroll: true });
      try { thumb.setPointerCapture(e.pointerId); } catch { /* no-op */ }
      thumb.classList.remove("releasing");
      thumb.classList.add("grab");
      root.classList.add("dragging");

      const move = (ev) => {
        const r = track.getBoundingClientRect();
        const frac = (ev.clientX - r.left) / r.width;
        const raw = s.min + frac * (s.max - s.min);
        // neighbour limit so thumbs don't cross
        const loLimit = i === 1 ? s.values[0] : s.min;
        const hiLimit = i === 0 ? s.values[1] : s.max;
        s.values[i] = snap(Math.min(hiLimit, Math.max(loLimit, raw)));
        // elastic overshoot only at the OUTER track edges
        let ovr = 0;
        if (raw < s.min) ovr = ((raw - s.min) / (s.max - s.min)) * r.width * 0.32;
        else if (raw > s.max) ovr = ((raw - s.max) / (s.max - s.min)) * r.width * 0.32;
        ovr = Math.max(-26, Math.min(26, ovr));
        thumb.style.setProperty("--ovr", ovr + "px");
        commit();
      };
      const up = () => {
        try { thumb.releasePointerCapture?.(e.pointerId); } catch { /* no-op */ }
        thumb.removeEventListener("pointermove", move);
        thumb.removeEventListener("pointerup", up);
        thumb.removeEventListener("pointercancel", up);
        thumb.classList.remove("grab");
        root.classList.remove("dragging");
        // spring the overshoot back
        thumb.classList.add("releasing");
        thumb.style.setProperty("--ovr", "0px");
        setTimeout(() => thumb.classList.remove("releasing"), 520);
      };
      thumb.addEventListener("pointermove", move);
      thumb.addEventListener("pointerup", up);
      thumb.addEventListener("pointercancel", up);
    });

    // ── Keyboard ──────────────────────────────────────────────────────
    thumb.addEventListener("keydown", (e) => {
      const big = s.step * 12;
      let v = s.values[i];
      if (e.key === "ArrowRight" || e.key === "ArrowUp") v += e.shiftKey ? big : s.step;
      else if (e.key === "ArrowLeft" || e.key === "ArrowDown") v -= e.shiftKey ? big : s.step;
      else if (e.key === "PageUp") v += s.step * 10;
      else if (e.key === "PageDown") v -= s.step * 10;
      else if (e.key === "Backspace" || e.key === "Delete") v = s.defaults[i];
      else if (e.key === "Home") v = s.min;
      else if (e.key === "End") v = s.max;
      else return;
      e.preventDefault();
      setEnd(i, v);
    });
  });

  // ── Band drag: slide the whole range; compress against either wall ──
  band.addEventListener("pointerdown", (e) => {
    if (s.disabled) return;
    e.preventDefault();
    try { band.setPointerCapture(e.pointerId); } catch { /* no-op */ }
    band.classList.add("grab");
    root.classList.add("dragging");
    const r = track.getBoundingClientRect();
    const startX = e.clientX;
    const [lo0, hi0] = s.values;

    const move = (ev) => {
      const dv = ((ev.clientX - startX) / r.width) * (s.max - s.min);
      // Recompute from the originals so pulling back off a wall restores
      // the original width; clamp BOTH ends so neither runs past a wall.
      let lo = clamp(snap(lo0 + dv));
      let hi = clamp(snap(hi0 + dv));
      lo = Math.min(lo, hi);
      hi = Math.max(lo, hi);
      s.values[0] = lo;
      s.values[1] = hi;
      commit();
    };
    const up = () => {
      try { band.releasePointerCapture?.(e.pointerId); } catch { /* no-op */ }
      band.removeEventListener("pointermove", move);
      band.removeEventListener("pointerup", up);
      band.removeEventListener("pointercancel", up);
      band.classList.remove("grab");
      root.classList.remove("dragging");
    };
    band.addEventListener("pointermove", move);
    band.addEventListener("pointerup", up);
    band.addEventListener("pointercancel", up);
  });

  // ── Steppers: the label, a value field and − + for each end, the readout ──
  function createEnds() {
    root.classList.add("es-range-stepped");
    const make = (tag, cls, text = "") => { const n = document.createElement(tag); n.className = cls; n.textContent = text; return n; };
    const title = make("div", "es-slider-label");
    title.setAttribute("aria-hidden", "true"); // the group carries the same name
    const row = make("div", "es-range-ends");
    const readout = make("p", "es-range-readout");
    const parts = [0, 1].map((i) => {
      const end = make("div", "es-range-end"), name = make("span", "es-range-name"), wrap = make("span", "es-slider-valwrap");
      name.setAttribute("aria-hidden", "true"); // so do the field and the buttons
      const input = make("input", "es-slider-val");
      Object.assign(input, { type: "text", autocomplete: "off", spellcheck: false });
      const [less, more] = [[-1, "−"], [1, "+"]].map(([d, glyph]) => {
        const b = make("button", "es-stepper", glyph);
        b.type = "button";
        // a hundredth of the range or one step, whichever is more, as on the single slider
        wireStepper(b, () => setEnd(i, s.values[i] + d * Math.max(s.step, snap((s.max - s.min) / 100))));
        return b;
      });
      wrap.append(less, input, more);
      end.append(name, wrap);
      row.append(end);
      const field = wireValueField(input, {
        shown: () => s.format(s.values[i]),
        editable: () => (s.parse ? s.format(s.values[i]) : plainNumber(s.values[i])),
        commit(text) {
          const v = s.parse ? s.parse(text) : parseTyped(text)?.value;
          if (v === null || v === undefined || !Number.isFinite(v)) return false;
          setEnd(i, v, !Number.isInteger(s.step)); // notes and counts stay whole; seconds may be exact
          return true;
        },
        leave: () => thumbs[i].focus({ preventScroll: true }),
        onUnreadable: (text) => s.onUnreadable?.(text),
      });
      return { name, input, less, more, field };
    });
    root.prepend(title);
    root.append(row, readout);
    return {
      paint() {
        const [lo, hi] = s.values;
        const names = s.names ?? ["Low", "High"];
        const inTime = names[0] === "Start" && names[1] === "End";
        const longest = Math.max(...[s.min, s.max, lo, hi].map((v) => s.format(v).length));
        title.textContent = s.label;
        title.hidden = !s.label;
        parts.forEach((p, i) => {
          p.name.textContent = names[i];
          p.input.setAttribute("aria-label", `${names[i]}, type a value`);
          p.input.style.width = `calc(${longest + 0.5}ch + 12px)`;
          p.input.readOnly = !!s.disabled;
          p.less.setAttribute("aria-label", `${names[i]} ${inTime ? "earlier" : "lower"}`);
          p.more.setAttribute("aria-label", `${names[i]} ${inTime ? "later" : "higher"}`);
          // still focusable at the end of its travel, so a keyboard doesn't lose its place
          const atLeast = i === 0 ? s.min : lo, atMost = i === 0 ? hi : s.max;
          p.less.setAttribute("aria-disabled", String(!!s.disabled || s.values[i] <= atLeast));
          p.more.setAttribute("aria-disabled", String(!!s.disabled || s.values[i] >= atMost));
          p.field.paint();
        });
        readout.hidden = s.readout === false;
        readout.textContent = s.readout === false ? "" : s.readout ? s.readout(lo, hi)
          : `${s.format(lo)} to ${s.format(hi)}${s.span ? `, ${s.span(hi - lo)}` : ""}`;
      },
    };
  }

  render();
  s.onChange?.(s.values[0], s.values[1]);

  return {
    el: root,
    get values() { return [...s.values]; },
    update(next) {
      Object.assign(s, next);
      if (next.values) s.values = [...next.values];
      render();
    },
    destroy() { root.remove(); },
  };
}
