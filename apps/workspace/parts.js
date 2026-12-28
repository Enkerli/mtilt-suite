/**
 * What the modules are built from: the suite's own controls (packages/ui), each as { el, value }, so that a module can
 * read a setting at the moment it needs it and set one from a message. Nothing here knows what a module does.
 */
import { createSlider } from "@enkerli/ui/slider";
import { createSegmented } from "@enkerli/ui/segmented";
import { createToggle } from "@enkerli/ui/toggle";
import { createTransport } from "@enkerli/ui/transport";
import { initialPlayState, isPlaying, playReducer } from "@enkerli/ui/playback";

export const el = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") e.className = v;
    else if (k === "text") e.textContent = v;
    else if (k.startsWith("on") && typeof v === "function") e.addEventListener(k.slice(2), v);
    else if (v != null) e.setAttribute(k, v);
  }
  for (const kid of kids) if (kid != null) e.append(kid);
  return e;
};

export const row = (...kids) => el("div", { class: "es-row" }, ...kids);
/** Sliders side by side where there is room. */
export const sliders = (...parts) => el("div", { class: "ws-sliders" }, ...parts.map((p) => p.el));

/** A button. kind: "es-primary" for the one thing a module is for, "es-quiet" for what is rarely needed. */
export const button = (text, onclick, { title, label, kind } = {}) =>
  el("button", { type: "button", class: `es-btn${kind ? ` ${kind}` : ""}`, text, title, "aria-label": label, onclick });

/** A number, on the suite's slider: drag, arrows, − and +, or type it. */
export function number(label, value, { min, max, step = 1, onChange, ...more }) {
  const box = el("div", { class: "ws-number" });
  const whole = Number.isInteger(step) && Number.isInteger(min);
  const slider = createSlider(box, { label, min, max, step, curve: whole ? "int" : "lin", ...more, value, default: more.default ?? value, onChange });
  return { el: box, get value() { return slider.value; }, set value(v) { slider.update({ value: Number(v) }); } };
}
/** A share, 0 to 1, read and typed as a percentage. */
export const share = (label, value, more = {}) => number(label, value, { min: 0, max: 1, step: 0.05, format: (v) => `${Math.round(v * 100)}%`,
  parse: (text) => { const n = parseFloat(String(text).replace(",", ".")); return Number.isFinite(n) ? (/%/.test(text) || Math.abs(n) > 1 ? n / 100 : n) : null; }, ...more });

/** Two to five choices, all in view. options: values, or [value, words]. */
export function strip(label, options, value, onChange) {
  const box = el("div", { class: "ws-strip" });
  const seg = createSegmented(box, { label, showLabel: true, value, onChange,
    options: options.map((o) => (Array.isArray(o) ? { value: o[0], label: o[1], title: o[2] } : { value: o, label: o })) });
  return { el: box, get value() { return seg.value; }, set value(v) { seg.update({ value: v }); } };
}

/** A longer list, or one whose choices come and go. */
export function menu(label, options, value, onChange) {
  const select = el("select", { class: "es-control", onchange: () => onChange?.(select.value) });
  const box = el("label", { class: "es-field ws-menu" }, el("span", { text: label }), select);
  const part = {
    el: box, select,
    get value() { return select.value; }, set value(v) { select.value = v; },
    get words() { return select.selectedOptions[0]?.textContent ?? ""; },
    fill(next, want = select.value) {
      select.replaceChildren(...next.map((o) => { const [v, words] = Array.isArray(o) ? o : [o, o]; return el("option", { value: v, text: words }); }));
      if ([...select.options].some((o) => o.value === want)) select.value = want;
    },
    has: (v) => [...select.options].some((o) => o.value === v),
  };
  part.fill(options, value);
  return part;
}

export function onOff(label, pressed, onChange, words) {
  const box = el("span", { class: "ws-toggle" });
  const toggle = createToggle(box, { label, pressed, onChange, ...(words ? { words } : {}) });
  return { el: box, toggle, get value() { return toggle.pressed; }, set value(v) { toggle.update({ pressed: Boolean(v) }); } };
}

/** Words typed by a musicker. mono: a rhythm, chords or a seed. */
export function text(label, value, { mono = false, placeholder, hint } = {}) {
  const input = el("input", { class: `es-control${mono ? " es-num" : ""}`, type: "text", spellcheck: "false", autocomplete: "off", placeholder, "aria-label": label, title: hint });
  input.value = value ?? "";
  return input;
}

/**
 * What a module last did, in words, inside the module. `tell` is for what the musicker just asked for: it is also said
 * in the frame's foot, the page's one live region. Setting textContent alone is silent: a module that hears twenty
 * messages a second must not read them all aloud.
 */
export function readout(ctx, words = "") {
  const box = el("p", { class: "es-note ws-readout", text: words });
  return Object.assign(box, { tell(now) { box.textContent = now; ctx.say?.(now); } });
}

/**
 * The suite's Play and Pause, for a module that keeps its own time. Pause holds the place; Back to the start lets it go.
 * `start` returns false when there is nothing to play. The page's Space bar reaches whichever player was used last.
 */
export function player(ctx, { label, start, hold, resume, back }) {
  const box = el("div", { class: "ws-player" });
  let state = initialPlayState(), held = false;
  const transport = createTransport(box, { directions: ["forward"], state, clock: null, label, onToggle: () => toggle() });
  const rewind = button("Back to the start", () => restart(), { kind: "es-quiet es-small", title: "Shift and Space" });
  box.append(rewind);
  const draw = () => { transport.update({ state }); rewind.disabled = !isPlaying(state) && !held; };
  function toggle() {
    ctx.players?.used(handle);
    if (isPlaying(state)) { state = playReducer(state, { type: "toggle" }); held = true; hold(); }
    else if (held) { state = playReducer(state, { type: "toggle" }); held = false; resume(); }
    else if (start() !== false) state = playReducer(state, { type: "toggle" });
    draw();
  }
  function restart() {
    const was = isPlaying(state);
    back(); held = false; state = initialPlayState({ playing: false });
    if (was && start() !== false) state = playReducer(state, { type: "toggle" });
    draw();
  }
  const handle = {
    el: box, label, toggle, restart,
    /** It came to its end by itself, or something else stopped it. */
    ended() { held = false; state = initialPlayState(); draw(); },
    /** Something else set it going. */
    going() { held = false; if (!isPlaying(state)) state = playReducer(initialPlayState(), { type: "toggle" }); draw(); },
    get playing() { return isPlaying(state); },
    destroy() { ctx.players?.gone(handle); transport.destroy(); },
  };
  ctx.players?.here(handle);
  draw();
  return handle;
}

/** The page's players, for the Space bar: the one used last, or the first there is. */
export function createPlayers() {
  const all = []; let last = null;
  return {
    here: (p) => { all.push(p); },
    gone: (p) => { all.splice(all.indexOf(p), 1); if (last === p) last = null; },
    used: (p) => { last = p; },
    get current() { return last ?? all[0] ?? null; },
  };
}
