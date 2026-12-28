/**
 * Pitch grid — hex (Exquis-style offset rows) or square (pad-style)
 * isomorphic note grid. Generalized from exquisite-fingerings'
 * GridRenderer; framework-agnostic SVG.
 *
 * createPitchGrid(el, opts) → handle. Cells are pitched by row/column
 * intervals from baseMidi (defaults give the Exquis thirds/fourths
 * layout for hex and a fourths "string" layout for square).
 *
 * As a playing surface:
 *
 *   createPitchGrid(el, { pads: "chromatic-square", set: { pcs, tonic, name }, baseMidi: 48,
 *     onNote: (e) => synth[e.type](e.id, e.pitch), onLayout: (l) => { note.textContent = l.words; } });
 *
 * pads picks one of PAD_LAYOUTS and fits it to the host's width. Pads never scroll, since nobody can play while
 * scrolling: they are about 55 px where they fit and shrink to 44 px to keep every note; where even that won't fit,
 * the next layout that does shows instead and onLayout says so. set marks a set by shape and words as well as tone:
 * its notes are full size and named, the tonic filled; other notes are smaller, dashed and unnamed.
 *
 * Keys: one Tab stop; arrows move between pads, Home and End to the lowest and highest; Enter or Space plays, for as
 * long as it is held.
 */
import { NOTE_NAMES } from "./pitch-words.js";

const SVG_NS = "http://www.w3.org/2000/svg";

/** Chord-scale role styling (Q5) — texture + glyph, not colour alone. */
const ROLE_STYLE = {
  chord: { fill: "var(--es-accent)", stroke: "var(--es-accent)", width: 1.5, text: "var(--es-accent-fg)", glyph: "" },
  scale: { fill: "var(--es-bg-raised)", stroke: "var(--es-border-strong)", width: 1.5, text: "var(--es-fg-2)", glyph: "" },
  tension: { fill: "var(--es-bg-raised)", stroke: "var(--es-border-strong)", width: 1.5, dash: "2 2", text: "var(--es-fg-2)", glyph: "•" },
  avoid: { fill: "var(--es-bg-sunken)", stroke: "var(--es-danger)", width: 1.5, dash: "3 2", text: "var(--es-fg-muted)", glyph: "⊘" },
  off: { fill: "var(--es-bg)", stroke: "var(--es-border)", width: 1, text: "var(--es-fg-muted)", glyph: "" },
};

/** Cell centers + pitches for a layout (pure — unit cell size).
 *
 * "exquis": Exquis's default layout (Intuitive Instruments; as in apps/exquisite-fingerings/src/core/grid.js):
 * hex pads, a semitone to the right, a minor third up-left and a major third up-right (`diagonals`, default
 * [3, 4]), so every second row starts a fifth up. The bottom row is the long one; the rows above it alternate
 * one pad shorter, offset half a pad. Isomorphic across every row.
 * turned: a quarter turn to the right, as a controller stands on its side: the bottom row goes to the left edge.
 * "hex" and "square": rows `rowStep` apart and columns `colStep` apart. ("hex" offsets every second row from
 * the top, so its diagonals hold between one row pair only; use "exquis" for the Exquis layout.) */
export function layoutCells({ turned = false, ...geometry }) {
  const cells = placeCells(geometry);
  if (!turned) return cells;
  const right = Math.max(...cells.map((c) => c.y));
  return cells.map((c) => ({ ...c, x: right - c.y, y: c.x }));
}

function placeCells({ layout, rows, cols, baseMidi, rowStep, colStep, diagonals = [3, 4], scale = null }) {
  const cells = [];
  // With `scale` (pitch classes), every step counts degrees of that scale instead of semitones: the next pad is the
  // next note of the scale, and rows (or diagonals) move by a fixed number of degrees. The bottom-left pad is the
  // lowest scale note at or above baseMidi.
  const at = stepper(baseMidi, scale);
  if (layout === "exquis") {
    const [nw, ne] = diagonals;
    for (let row = 0; row < rows; row++) {
      const up = rows - 1 - row, odd = up % 2;
      for (let col = 0; col < cols - odd; col++) {
        const x = col + odd * 0.5;
        const midi = at(Math.round(up * (nw + ne) / 2 + x * (ne - nw)));
        cells.push({ row, col, x, y: row * 0.866, midi, pc: ((midi % 12) + 12) % 12 });
      }
    }
    return cells;
  }
  for (let row = 0; row < rows; row++) {
    const rowLen = layout === "hex" ? cols - (row % 2) : cols;
    for (let col = 0; col < rowLen; col++) {
      const x = layout === "hex" ? col + (row % 2) * 0.5 : col;
      const y = layout === "hex" ? row * 0.866 : row; // hex rows interlock
      const midi = at((rows - 1 - row) * rowStep + col * colStep);
      cells.push({ row, col, x, y, midi, pc: ((midi % 12) + 12) % 12 });
    }
  }
  return cells;
}

/** n steps up from baseMidi: semitones, or degrees of `scale` (pitch classes) from the lowest scale note at or above it. */
function stepper(baseMidi, scale) {
  const pcs = scale ? [...new Set([...scale].map((p) => ((p % 12) + 12) % 12))].sort((a, b) => a - b) : null;
  if (!pcs || !pcs.length) return (n) => baseMidi + n;
  const len = pcs.length, oct = Math.floor(baseMidi / 12);
  let d0 = pcs.findIndex((p) => oct * 12 + p >= baseMidi);
  d0 = d0 < 0 ? len : d0;
  return (n) => { const d = d0 + n, o = Math.floor(d / len); return (oct + o) * 12 + pcs[((d % len) + len) % len]; };
}

/** The fewest pads a row needs so that no note between rows is skipped: a square grid needs rowStep / colStep
 *  columns; the Exquis layout needs its up-right step (with a step of one to the right). Same counting with a scale. */
export function minColumns({ layout, rowStep = 5, colStep = 1, diagonals = [3, 4] }) {
  if (layout === "exquis") return Math.max(diagonals[1], diagonals[0] + 1) / Math.max(1, diagonals[1] - diagonals[0]);
  // "hex" has a row one pad shorter between every two, and that row has to reach the next one too
  return Math.ceil(rowStep / Math.max(1, colStep)) + (layout === "hex" ? 1 : 0);
}

/** The suite's pad layouts, in the order they stand in for each other. None skips a note between rows. */
export const PAD_LAYOUTS = {
  "chromatic-square": { name: "Chromatic square", hint: "rows a fourth apart", layout: "square", rowStep: 5, colStep: 1 },
  exquis: { name: "Exquis", hint: "a semitone across, thirds up", layout: "exquis", diagonals: [3, 4] },
  "scale-square": { name: "Scale square", hint: "the set’s notes in order, rows three notes apart", layout: "square", rowStep: 3, colStep: 1, inSet: true },
  "scale-hex": { name: "Scale hex", hint: "the set’s notes in order, thirds of the set up", layout: "exquis", diagonals: [2, 3], inSet: true },
};
const PAD_BEST = 55, PAD_MIN = 44, PADS_MOST = 18, PAD_MARGIN = 0.1, WIDE = 600;
/** How much of its step a pad fills: across the flats for a hexagon. */
const fillOf = (layout) => (layout === "square" ? 0.92 : 0.95);

/** Columns for a layout in a host this wide: never fewer than minColumns. On a phone, as many as stay about 55 px. In a
 *  wide host a pad is 55 px at most: more columns fill the width, up to 18, and past that there is room at the sides.
 *  @returns {{ cols: number, unit: number, px: number }} unit: one step; px: one pad across */
export function fitColumns(geometry, width, margin = PAD_MARGIN) {
  const fill = fillOf(geometry.layout);
  const exact = (fill * width) / PAD_BEST - 2 * margin, wide = width >= WIDE;
  const roomy = Math.min(PADS_MOST, wide ? Math.ceil(exact) : Math.min(Math.round(width / 64), Math.floor(exact)));
  const cols = Math.max(minColumns(geometry), roomy), spread = width / (cols + 2 * margin);
  const unit = wide ? Math.min(spread, PAD_BEST / fill) : spread;
  return { cols, unit, px: fill * unit };
}

/** The layout asked for, or the next one whose fewest columns fit at 44 px a pad. The last resort is the one that
 *  comes closest: a playing surface shrinks before it scrolls. */
export function fitPads(wanted, width, margin = PAD_MARGIN) {
  const ids = Object.keys(PAD_LAYOUTS), from = Math.max(0, ids.indexOf(wanted));
  const tried = [...ids.slice(from), ...ids.slice(0, from)].map((id) => ({ id, ...fitColumns(PAD_LAYOUTS[id], width, margin) }));
  return tried.find((t) => t.px >= PAD_MIN) ?? tried.reduce((a, b) => (b.px > a.px ? b : a));
}

function hexPoints(cx, cy, r, turned) {
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i + (turned ? 0 : Math.PI / 6);
    pts.push(`${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`);
  }
  return pts.join(" ");
}

/**
 * @param {Element} el host element (emptied)
 * @param {object} [opts]
 * @param {"hex"|"square"|"exquis"} [opts.layout] "exquis": Exquis's default (see layoutCells)
 * @param {[number, number]} [opts.diagonals] "exquis" only: semitones up-left and up-right, default [3, 4]
 * @param {number} [opts.rows] @param {number} [opts.cols]
 * @param {number} [opts.baseMidi] bottom-left pitch
 * @param {number} [opts.rowStep] semitones per row up
 * @param {number} [opts.colStep] semitones per column right
 * @param {Iterable<number>} [opts.scale] pitch classes: steps count degrees of this scale instead of semitones
 * @param {boolean} [opts.turned] a quarter turn to the right; not with pads or fit
 * @param {number} [opts.margin] room around the grid, in cells (default 0.6)
 * @param {Iterable<number>} [opts.highlight] pitch classes to mark
 * @param {Iterable<number>} [opts.highlight2] second set (e.g. chord vs scale)
 * @param {"note"|"pc"|"midi"|"none"} [opts.labels]
 * @param {Map<number,string>} [opts.names] spelled names per pc
 * @param {number} [opts.cellSize] CSS px per cell
 * @param {(cell:{row,col,midi,pc})=>void} [opts.onTap]
 * @param {keyof PAD_LAYOUTS} [opts.pads] one of PAD_LAYOUTS, fitted to the host's width
 * @param {boolean} [opts.fit] fit the layout given by hand to the host's width instead
 * @param {{pcs:Iterable<number>, tonic:number, name?:string}} [opts.set] the set to mark
 * @param {(e:{type:"on"|"off", id:string, pitch:number, press:number, timbre:number})=>void} [opts.onNote]
 *        as the ribbons send them (ribbons.js); a pad sounds while it is held
 * @param {(l:{wanted, shown, cols, px, words})=>void} [opts.onLayout] after pads are fitted; words: a line to show
 * @param {string} [opts.label] the group's name
 */
let uid = 0;

export function createPitchGrid(el, opts = {}) {
  const id = `pads${++uid}`;
  const state = {
    layout: "hex",
    rows: 7,
    cols: 6,
    baseMidi: 48,
    rowStep: 5,
    colStep: 2,
    highlight: new Set(),
    highlight2: new Set(),
    labels: "note",
    names: null,
    cellSize: 44, // touch target
    onTap: null,
    // colorByPc: paint EVERY cell by its pitch class with the canonical
    // Exquis pad colours (the Exquis grid look); labels use the per-pad
    // ink. highlight/highlight2 still draw a ring on top.
    colorByPc: false,
    // roles: a chord-scale overlay (design Q5) — Map<pc, "chord"|"scale"|
    // "tension"|"avoid">. Role is read by fill + edge texture + glyph, never
    // colour alone: chord = solid, scale = solid outline, tension = dotted edge
    // + dot, avoid = dashed edge + ⊘. PCs with no role read faint (off-scale).
    roles: null,
    // now: sounding pitch classes (playback) — a pulsing accent ring.
    now: new Set(),
    pads: null, fit: false, turned: false, set: null, scale: null, onNote: null, onLayout: null, label: null,
    ...(opts.pads ? { rows: 5 } : {}),
    ...opts,
  };
  state.highlight = new Set(state.highlight);
  state.highlight2 = new Set(state.highlight2);
  state.now = new Set(state.now);

  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("role", "group");
  el.replaceChildren(svg);

  /** @type {Map<string, {cell: object}>} what sounds: pointer or key → pad */
  const held = new Map();
  let cells = [], shapes = [], current = -1, goalX = 0, width = 0, shownPx = 0, shown = null, byKeys = true, arrow = false;
  const plays = () => !!(state.onTap || state.onNote);
  const fits = () => !!(state.pads || state.fit);
  // The focus ring is its own shape, drawn last: an outline on a pad would go under the pads after it.
  const ring = document.createElementNS(SVG_NS, "path");
  ring.setAttribute("class", "es-pg-ring");
  ring.setAttribute("aria-hidden", "true");

  /** The geometry to draw: the one given, or a layout fitted to the host. */
  function geometry() {
    if (!fits()) return { ...state };
    width = el.clientWidth || 360;
    const margin = state.margin ?? PAD_MARGIN;
    const got = state.pads ? fitPads(state.pads, width, margin) : { id: null, ...fitColumns(state, width, margin) };
    const L = got.id ? PAD_LAYOUTS[got.id] : {};
    const g = { ...state, ...L, scale: L.inSet ? state.set?.pcs ?? null : got.id ? null : state.scale, cols: got.cols, cellSize: got.unit, margin };
    // A wide row of a small set can climb past the last MIDI note: it stops there, and the pads keep their size.
    while (g.cols > minColumns(g) && Math.max(...layoutCells(g).map((c) => c.midi)) > 127) g.cols--;
    shownPx = got.px;
    shown = { wanted: state.pads, shown: got.id, cols: g.cols, px: got.px };
    return g;
  }
  /** "Exquis: a semitone across, thirds up." and, when it stands in for another, why. */
  function layoutWords() {
    const L = PAD_LAYOUTS[shown.shown], asked = PAD_LAYOUTS[state.pads];
    const why = shown.shown === state.pads || !asked ? "" : `${asked.name} needs more room than there is here, so the pads show ${L.name} instead. `;
    return `${why}${L.name}: ${L.hint}.`;
  }

  function render() {
    // Rebuilding the cells would drop keyboard focus after every tap, so
    // remember which cell (by row and column, since one pitch can sit on
    // several cells) had focus and give it back after the rebuild.
    const active = svg.ownerDocument?.activeElement;
    const hadFocus = !!active && active !== svg && svg.contains(active);
    const was = cells[current];
    const g = geometry();
    cells = layoutCells(g);
    shapes = [];
    const setPcs = state.set ? new Set(state.set.pcs) : null;
    svg.setAttribute("aria-label", state.label ?? (state.set
      ? `Pads, ${state.set.name ?? [...setPcs].map((pc) => NOTE_NAMES[pc]).join(", ")} on ${NOTE_NAMES[state.set.tonic]} marked` : "Pitch grid"));
    svg.classList.toggle("es-pg-plays", !!state.onNote);
    const unit = g.cellSize;
    const maxX = Math.max(...cells.map((c) => c.x)) + 1;
    const maxY = Math.max(...cells.map((c) => c.y)) + 1;
    const m = g.margin ?? 0.6; // room around the grid, in cells
    svg.setAttribute("viewBox", `-${unit * m} -${unit * m} ${maxX * unit + unit * 2 * m} ${maxY * unit + unit * 2 * m}`);
    svg.style.width = fits() ? "100%" : `${maxX * unit}px`;
    svg.style.maxWidth = fits() && width >= WIDE ? `${Math.ceil(maxX * unit + unit * 2 * m)}px` : "";
    svg.style.marginInline = fits() ? "auto" : "";
    svg.style.height = fits() ? "auto" : "";
    svg.style.display = fits() ? "block" : "";

    const children = [];
    for (const cell of cells) {
      const cx = cell.x * unit + unit / 2;
      const cy = cell.y * unit + unit / 2;
      const on = state.highlight.has(cell.pc);
      const on2 = state.highlight2.has(cell.pc);

      const hex = g.layout !== "square";
      // a pad outside the set draws at 80 %, but never under 44 px, the least a finger needs
      const out = !!setPcs && !setPcs.has(cell.pc);
      const size = out ? Math.min(1, Math.max(0.8, PAD_MIN / (fillOf(g.layout) * unit))) : 1;
      const shape = hex
        ? document.createElementNS(SVG_NS, "polygon")
        : document.createElementNS(SVG_NS, "rect");
      if (hex) {
        shape.setAttribute("points", hexPoints(cx, cy, unit * 0.55 * size, g.turned));
      } else {
        shape.setAttribute("x", cx - unit * 0.46 * size);
        shape.setAttribute("y", cy - unit * 0.46 * size);
        shape.setAttribute("width", unit * 0.92 * size);
        shape.setAttribute("height", unit * 0.92 * size);
        shape.setAttribute("rx", unit * 0.18);
      }
      const role = state.roles?.get(cell.pc) ?? null;
      if (setPcs) {
        const tonic = cell.pc === state.set.tonic;
        shape.setAttribute("fill", out ? "var(--es-bg)" : tonic ? "var(--es-accent)" : "var(--es-bg-raised)");
        shape.setAttribute("stroke", out ? "var(--es-border-strong)" : tonic ? "var(--es-accent)" : "var(--es-fg-2)");
        shape.setAttribute("stroke-width", out ? "1" : "2");
        if (out) shape.setAttribute("stroke-dasharray", "4 3");
      } else if (state.roles) {
        // Chord-scale role overlay — texture + glyph carry the meaning.
        const r = ROLE_STYLE[role] ?? ROLE_STYLE.off;
        shape.setAttribute("fill", r.fill);
        shape.setAttribute("stroke", r.stroke);
        shape.setAttribute("stroke-width", String(r.width));
        if (r.dash) shape.setAttribute("stroke-dasharray", r.dash);
      } else if (state.colorByPc) {
        shape.setAttribute("fill", `var(--es-pc-pad-${cell.pc})`);
        shape.setAttribute("stroke", on || on2 ? "var(--es-fg)" : "var(--es-border-strong)");
        shape.setAttribute("stroke-width", on || on2 ? "3" : "1");
      } else {
        shape.setAttribute("fill", on ? "var(--es-dim-breath)" : on2 ? "var(--es-dim-pressure)" : "var(--es-bg-raised)");
        shape.setAttribute("stroke", on || on2 ? "var(--es-border-strong)" : "var(--es-border)");
        shape.setAttribute("stroke-width", "1");
      }
      if (state.now.has(cell.pc)) shape.classList.add("es-pg-now"); // sounding (pulse)
      shape.dataset.midi = String(cell.midi);
      shape.dataset.cell = `${cell.row},${cell.col}`;
      if (plays()) {
        shape.setAttribute("role", "button");
        shape.setAttribute("tabindex", "-1");
        // The visible label is a separate <text>, so name the button itself:
        // the note plus its octave (C4 = MIDI 60, the suite's default).
        shape.setAttribute("aria-label", accessibleName(cell));
        if (state.onTap) shape.setAttribute("aria-pressed", String(on || on2));
        shape.style.cursor = "pointer";
      }
      shapes.push(shape);
      children.push(shape);

      if (state.labels !== "none" && !out) {
        const text = document.createElementNS(SVG_NS, "text");
        text.setAttribute("x", cx);
        text.setAttribute("y", cy);
        text.setAttribute("text-anchor", "middle");
        text.setAttribute("dominant-baseline", "central");
        text.setAttribute("font-size", String(unit * 0.32));
        text.setAttribute("font-family", "var(--es-font-sans)");
        text.setAttribute("fill", setPcs ? (cell.pc === state.set.tonic ? "var(--es-accent-fg)" : "var(--es-fg)") : state.roles
          ? (ROLE_STYLE[role] ?? ROLE_STYLE.off).text
          : state.colorByPc ? `var(--es-pc-pad-ink-${cell.pc})`
            : on || on2 ? "var(--es-accent-fg)" : "var(--es-fg-2)");
        text.setAttribute("pointer-events", "none");
        text.textContent = labelFor(cell);
        children.push(text);
      }

      // Role glyph (tension •, avoid ⊘) — a non-colour cue in the corner.
      const glyph = state.roles && !setPcs ? (ROLE_STYLE[role] ?? ROLE_STYLE.off).glyph : "";
      if (glyph) {
        const g = document.createElementNS(SVG_NS, "text");
        g.setAttribute("x", cx + unit * 0.28);
        g.setAttribute("y", cy - unit * 0.24);
        g.setAttribute("text-anchor", "middle");
        g.setAttribute("dominant-baseline", "central");
        g.setAttribute("font-size", String(unit * 0.26));
        g.setAttribute("fill", glyph === "⊘" ? "var(--es-danger)" : "var(--es-fg-muted)");
        g.setAttribute("pointer-events", "none");
        g.textContent = glyph;
        children.push(g);
      }
    }
    svg.replaceChildren(...children, ring);
    if (plays()) {
      // the same pad if it is still there, else the lowest tonic (the first pad when no set is marked)
      const same = was ? cells.findIndex((c) => c.row === was.row && c.col === was.col) : -1;
      current = same >= 0 ? same : start();
      shapes[current]?.setAttribute("tabindex", "0");
      if (hadFocus) shapes[current]?.focus();
    }
    showHeld();
    showRing();
    if (shown && state.pads) state.onLayout?.({ ...shown, words: layoutWords() });
  }

  function start() {
    if (!state.set) return 0;
    return Math.max(0, cells.reduce((b, c, i) => (c.pc === state.set.tonic && (b < 0 || c.midi < cells[b].midi) ? i : b), -1));
  }
  const indexOf = (target) => shapes.indexOf(target);
  function showHeld() {
    const on = new Set([...held.values()].map((c) => `${c.row},${c.col}`));
    for (const shape of shapes) shape.classList.toggle("es-pg-held", on.has(shape.dataset.cell));
  }
  /** Around the pad with the keyboard's focus: 3 px, 2 px clear of the pad. Never after a finger or the mouse. */
  function showRing() {
    const shape = byKeys && shapes.includes(document.activeElement) ? document.activeElement : null;
    if (!shape) { ring.removeAttribute("d"); return; }
    const pts = shape.getAttribute("points")?.split(" ").map((p) => p.split(",").map(Number)) ?? (() => {
      const [x, y, w, h] = ["x", "y", "width", "height"].map((k) => Number(shape.getAttribute(k)));
      return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
    })();
    const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
    const r = Math.max(...pts.map(([x, y]) => Math.hypot(x - cx, y - cy))), k = (r + 5) / r;
    ring.setAttribute("d", `M${pts.map(([x, y]) => `${cx + (x - cx) * k} ${cy + (y - cy) * k}`).join("L")}Z`);
  }

  // ── playing ─────────────────────────────────────────────────────────────
  function noteOn(key, cell, press) {
    noteOff(key);
    held.set(key, cell);
    showHeld();
    state.onNote?.({ type: "on", id: `${id}-${key}`, pitch: cell.midi, press, timbre: 0.5 });
  }
  function noteOff(key) {
    const cell = held.get(key);
    if (!cell) return;
    held.delete(key);
    showHeld();
    state.onNote?.({ type: "off", id: `${id}-${key}`, pitch: cell.midi, press: 0, timbre: 0.5 });
    if (!held.size) settle();
  }
  function goTo(i) {
    if (i < 0 || i === current || !shapes[i]) return;
    shapes[current]?.setAttribute("tabindex", "-1");
    current = i;
    shapes[i].setAttribute("tabindex", "0");
    shapes[i].focus();
  }
  /** How far along its row a pad stands. */
  const across = (c) => (state.turned ? c.y : c.x);
  /** Up and down go to the nearest pad in the next row, and remember the column they set out from. */
  function rowFrom(cell, d) {
    let best = -1;
    cells.forEach((c, i) => {
      if (c.row !== cell.row + d) return;
      const gap = Math.abs(across(c) - goalX), least = best < 0 ? Infinity : Math.abs(across(cells[best]) - goalX);
      if (gap < least + 1e-9) best = i;
    });
    return best;
  }
  const extreme = (sign) => cells.reduce((b, c, i) => (sign * c.midi > sign * cells[b].midi ? i : b), 0);

  svg.addEventListener("keydown", (e) => {
    const i = indexOf(e.target);
    if (i < 0 || !plays() || e.altKey || e.ctrlKey || e.metaKey) return;
    byKeys = true;
    const cell = cells[i];
    // Turned, up the page is along a row and right is up a row.
    const name = state.turned ? { ArrowLeft: "ArrowDown", ArrowRight: "ArrowUp", ArrowUp: "ArrowLeft", ArrowDown: "ArrowRight" }[e.key] ?? e.key : e.key;
    const to = { ArrowLeft: () => (cells[i - 1]?.row === cell.row ? i - 1 : i), ArrowRight: () => (cells[i + 1]?.row === cell.row ? i + 1 : i),
      ArrowUp: () => rowFrom(cell, -1), ArrowDown: () => rowFrom(cell, 1), Home: () => extreme(-1), End: () => extreme(1) }[name];
    if (to) {
      e.preventDefault();
      arrow = name === "ArrowUp" || name === "ArrowDown";
      goTo(to());
      arrow = false;
      showRing();
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (state.onNote && !e.repeat && !held.has("key")) noteOn("key", cell, 0.6);
      state.onTap?.(cell);
    }
  });
  svg.addEventListener("keyup", (e) => { if (e.key === "Enter" || e.key === " ") noteOff("key"); });
  // On the host: Chromium makes an <svg> with focus listeners of its own a Tab stop, before the pads.
  const onFocusIn = (e) => {
    const i = indexOf(e.target);
    if (i < 0) return;
    if (i !== current) { shapes[current]?.setAttribute("tabindex", "-1"); current = i; shapes[i].setAttribute("tabindex", "0"); }
    if (!arrow) goalX = across(cells[i]);
    showRing();
  };
  const onFocusOut = () => { noteOff("key"); byKeys = true; ring.removeAttribute("d"); };
  el.addEventListener("focusin", onFocusIn);
  el.addEventListener("focusout", onFocusOut);

  let lastPointer = -Infinity, pressed = null;
  svg.addEventListener("pointerdown", (e) => {
    byKeys = false;
    const i = indexOf(e.target);
    if (i < 0 || e.button > 0 || !state.onNote) return;
    lastPointer = performance.now();
    pressed = cells[i];
    // captured by the grid, not the pad: a new set can redraw the pads under a finger that is still down
    try { svg.setPointerCapture?.(e.pointerId); } catch { /* the pointer is already gone */ }
    noteOn(`p${e.pointerId}`, cells[i], e.pointerType === "pen" && e.pressure > 0 ? e.pressure : 0.6);
  });
  for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) svg.addEventListener(ev, (e) => { lastPointer = performance.now(); noteOff(`p${e.pointerId}`); });
  svg.addEventListener("click", (e) => {
    const cell = cells[indexOf(e.target)] ?? pressed; // a captured pointer's click lands on the grid itself
    pressed = null;
    if (!cell) return;
    state.onTap?.(cell);
    // a screen reader presses without a pointer or a key: give the pad a short note of its own
    if (state.onNote && performance.now() - lastPointer > 500) { noteOn("press", cell, 0.6); setTimeout(() => noteOff("press"), 400); }
  });

  function accessibleName(cell) {
    const octave = Math.floor(cell.midi / 12) - 1;
    const name = state.names?.get(cell.pc) ?? NOTE_NAMES[cell.pc];
    if (state.set) return `${name}${octave}, ${cell.pc === state.set.tonic ? "the tonic" : new Set(state.set.pcs).has(cell.pc) ? "in the set" : "outside the set"}`;
    const role = state.roles?.get(cell.pc);
    return role ? `${name}${octave}, ${role} tone` : `${name}${octave}`;
  }

  function labelFor(cell) {
    if (state.labels === "midi") return String(cell.midi);
    if (state.names?.has(cell.pc)) return state.names.get(cell.pc);
    return state.labels === "pc" ? String(cell.pc) : NOTE_NAMES[cell.pc];
  }

  // Refit when the width changes: by more than a scrollbar's width, so the two can't chase each other, or as soon as
  // the pads would drop under 44 px. Not while someone plays: the note's end does it (settle).
  function settle() {
    if (!fits() || held.size) return;
    const w = el.clientWidth;
    if (w && (Math.abs(w - width) > 20 || (w < width && (shownPx * w) / width < PAD_MIN))) render();
  }
  const watch = typeof ResizeObserver === "function" ? new ResizeObserver(settle) : null;
  watch?.observe(el);

  render();

  return {
    el: svg,
    /** The layout on show, which may stand in for the one asked for: { wanted, shown, cols, px }. */
    get layout() { return shown && { ...shown }; },
    update(next) {
      Object.assign(state, next);
      if (next.highlight !== undefined) state.highlight = new Set(next.highlight);
      if (next.highlight2 !== undefined) state.highlight2 = new Set(next.highlight2);
      if (next.now !== undefined) state.now = new Set(next.now);
      render();
    },
    destroy() {
      watch?.disconnect();
      for (const key of [...held.keys()]) noteOff(key);
      el.removeEventListener("focusin", onFocusIn);
      el.removeEventListener("focusout", onFocusOut);
      svg.remove();
    },
  };
}
