/**
 * Piano roll — read-only clip/progression display with playhead.
 * Canvas-based (MIDIcurator's renderer informed the look); the layout is
 * a pure function so it tests without a canvas. Editing stays app-level
 * (MIDIcurator keeps its own interactive roll); this component is for
 * SHOWING shapes: ProgGenie's progression view, clip previews, gallery.
 *
 * Notes are in beats: { startBeat, lengthBeats, pitch, velocity? }.
 *
 * A canvas is a picture to a screen reader, and a dense one for anyone
 * reading it at a glance. So the roll carries its notes as text too: a list
 * under a "Notes" disclosure, grouped by onset ("Bar 1, beat 1: C4 E4 G4,
 * 2 beats"), that a screen reader reads, a keyboard reaches, and anyone
 * can open to check what's sounding.
 *
 * Given the chords, it also shows what each note does in its chord, as
 * MIDIcurator labels them: root, chord tone or non-chord tone. Each has a
 * texture of its own as well as a colour, so the three read apart in
 * greyscale. A chord is the shape @enkerli/theory's realized chords have,
 * { symbol, rootPc, pcs }, pcs being sounding pitch classes (0 = C).
 */
import { createToggle } from "./toggle.js";

const SHARP = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
// Context-free pitch display (no chord/scale to spell from): chromatic names
// are correct here, per CONVENTIONS.md. Middle C (MIDI 60) is C4.
const noteName = (m) => SHARP[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1);

const num = (x) => String(Math.round(x * 100) / 100);
const beats = (x) => `${num(x)} beat${x === 1 ? "" : "s"}`;

const mod12 = (n) => ((n % 12) + 12) % 12;
const EPS = 1e-6; // a note that ends on the bar line is not in the next bar

/** What a note does in a chord: "root", "chord" (a chord tone), "nct" (a non-chord tone), "none" (no chord). */
export function roleOf(pitch, chord) {
  if (!chord) return "none";
  const pc = mod12(pitch);
  if (pc === mod12(chord.rootPc)) return "root";
  return chord.pcs.some((c) => mod12(c) === pc) ? "chord" : "nct";
}

/**
 * Pure: the stretches of time each chord holds. An entry of `chords` is a bar:
 * one chord, several (they share the bar evenly, unless each says its `beat`,
 * 0 at the bar line), or null where there is none.
 */
export function chordSpans(chords, { beatsPerBar = 4 } = {}) {
  return (chords ?? []).flatMap((entry, bar) => {
    const inBar = Array.isArray(entry) ? entry : [entry];
    if (!inBar.length) inBar.push(null);
    const at = inBar.map((c, i) => c?.beat ?? (i / inBar.length) * beatsPerBar);
    return inBar.map((chord, i) => ({
      bar, beat: at[i], chord: chord?.pcs ? chord : null,   // { beat } alone: no chord from there on
      start: bar * beatsPerBar + at[i],
      end: bar * beatsPerBar + (at[i + 1] ?? beatsPerBar),
    }));
  });
}

/**
 * Pure: a note cut where the chord changes, with its role in each. A note held
 * over a bar line takes each bar's role. Past the last chord there is none.
 */
export function noteRoles(note, spans) {
  const start = note.startBeat, end = start + Math.max(0, note.lengthBeats);
  const parts = [];
  const add = (from, to, span) =>
    parts.push({ start: from, end: to, role: roleOf(note.pitch, span?.chord), span: span ?? null });
  let at = start;
  for (const s of spans) {
    if (s.end <= at + EPS || s.start >= Math.max(end, start + 2 * EPS) - EPS) continue;
    if (s.start > at + EPS) add(at, s.start, null);
    const to = Math.min(end, s.end);
    add(Math.max(at, s.start), to, s);
    at = Math.max(at, to);
  }
  if (!parts.length || end > at + EPS) add(at, end, null);
  parts.at(-1).end = end;
  return parts;
}

const plural = (n, one) => `${n} ${one}${n === 1 ? "" : "s"}`;
const countWords = (c) => `${plural(c.root, "root")}, ${plural(c.chord, "chord tone")}, ${plural(c.nct, "non-chord tone")}`;
const ROLE_WORDS = { root: "root", chord: "chord tone", nct: "non-chord tone", none: "no chord" };

/** Pure: what sounds under each chord, counted. A held note counts under every chord it sounds in. */
export function countRoles(notes, chords, { beatsPerBar = 4 } = {}) {
  const spans = chordSpans(chords, { beatsPerBar });
  const counts = spans.map((s) => ({ ...s, root: 0, chord: 0, nct: 0, symbol: s.chord?.symbol ?? null, chordGiven: !!s.chord }));
  for (const n of notes)
    for (const p of noteRoles(n, spans)) if (p.role !== "none") counts[spans.indexOf(p.span)][p.role]++;
  return counts.map(({ bar, beat, symbol, chordGiven, root, chord, nct }) => ({ bar, beat, symbol, chordGiven, root, chord, nct }));
}

/** "Bar 1, Dm7: 2 roots, 6 chord tones, 0 non-chord tones" — one line for each chord. */
const countLine = (c) => {
  const where = `Bar ${c.bar + 1}${c.beat ? `, beat ${num(c.beat + 1)}` : ""}`;
  return c.chordGiven ? `${where}${c.symbol ? `, ${c.symbol}` : ""}: ${countWords(c)}` : `${where}: no chord`;
};

/**
 * Pure: the notes as lines of text, grouped by onset, in time order. With
 * `chords`, each chord's counts come first, then its notes with what they do.
 * @param {Array<{startBeat:number,lengthBeats:number,pitch:number}>} notes
 * @param {{ beatsPerBar?: number, chords?: Array|null }} [opts]
 * @returns {string[]}
 */
export function describeNotes(notes, { beatsPerBar = 4, chords = null } = {}) {
  const spans = chords ? chordSpans(chords, { beatsPerBar }) : null;
  const name = (n) => {
    if (!spans) return noteName(n.pitch);
    const [first, ...later] = noteRoles(n, spans);
    const turns = later.filter((p, i) => p.role !== (later[i - 1] ?? first).role)
      .map((p) => `, then ${ROLE_WORDS[p.role]}${p.span?.chord?.symbol ? ` in ${p.span.chord.symbol}` : ""}`);
    return `${noteName(n.pitch)} (${ROLE_WORDS[first.role]}${turns.join("")})`;
  };
  const groups = new Map();
  for (const n of notes) {
    const k = Math.round(n.startBeat * 1000) / 1000;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(n);
  }
  const lines = [...groups.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([start, group]) => {
      group.sort((a, b) => a.pitch - b.pitch);
      const bar = Math.floor(start / beatsPerBar) + 1;
      const beat = (start % beatsPerBar) + 1;
      const where = `Bar ${bar}, beat ${num(beat)}`;
      const lengths = new Set(group.map((n) => n.lengthBeats));
      const names = lengths.size === 1
        ? `${group.map(name).join(spans ? ", " : " ")}, ${beats(group[0].lengthBeats)}`
        : group.map((n) => `${name(n)} ${beats(n.lengthBeats)}`).join(", ");
      return { start, text: `${where}: ${names}` };
    });
  if (!spans) return lines.map((l) => l.text);
  const heads = countRoles(notes, chords, { beatsPerBar }).map((c, i) => ({ start: spans[i].start - EPS, text: countLine(c) }));
  return [...heads, ...lines].sort((a, b) => a.start - b.start).map((l) => l.text);
}

// One held note reads as one: it is cut only where its role changes, and the pieces touch.
function drawnParts(parts, pxPerBeat) {
  const runs = [];
  for (const p of parts) {
    if (runs.at(-1)?.role === p.role) runs.at(-1).end = p.end;
    else runs.push({ ...p });
  }
  return runs.map((p, i) => {
    const w = (p.end - p.start) * pxPerBeat;
    return { x: p.start * pxPerBeat, w: i < runs.length - 1 ? w : Math.max(2, w - 1), role: p.role };
  });
}

/**
 * Pure layout: note rectangles in unit space (x: beats→px, y: pitch rows).
 * With `chords`, each carries `parts`: { x, w, role }, one for each role it takes in turn.
 */
export function layoutNotes(notes, { width, height, lengthBeats, padSemitones = 2, chords = null, beatsPerBar = 4 } = {}) {
  if (!notes.length) return { rects: [], lo: 48, hi: 72, pxPerBeat: 0, rowH: 0 };
  let lo = Math.min(...notes.map((n) => n.pitch)) - padSemitones;
  let hi = Math.max(...notes.map((n) => n.pitch)) + padSemitones;
  if (hi - lo < 12) {
    const extra = 12 - (hi - lo);
    lo -= Math.floor(extra / 2);
    hi += Math.ceil(extra / 2);
  }
  const span = lengthBeats || Math.max(...notes.map((n) => n.startBeat + n.lengthBeats));
  const pxPerBeat = width / span;
  const rowH = height / (hi - lo + 1);
  const spans = chords ? chordSpans(chords, { beatsPerBar }) : null;
  const rects = notes.map((n) => ({
    x: n.startBeat * pxPerBeat,
    y: (hi - n.pitch) * rowH,
    w: Math.max(2, n.lengthBeats * pxPerBeat - 1),
    h: Math.max(2, rowH - 1),
    velocity: n.velocity ?? 96,
    pitch: n.pitch,
    ...(spans && { parts: drawnParts(noteRoles(n, spans), pxPerBeat) }),
  }));
  return { rects, lo, hi, pxPerBeat, rowH };
}

/**
 * One stretch of a note, by role. Colour is never alone: a chord tone is solid;
 * a root is solid with a flag, cut off from it by a sliver of background so the
 * flag shows in greyscale; a non-chord tone is hatched and outlined; a note with
 * no chord is an empty outline.
 */
function drawPart(ctx, { x, w, role }, { y, h, velocity }, ink) {
  const loud = 0.6 + 0.4 * (velocity / 127); // quiet notes stay readable
  const outline = (colour) => {
    const lw = Math.min(h < 7 ? 1 : 1.5, h / 3, w / 3);
    ctx.strokeStyle = colour; ctx.lineWidth = lw;
    ctx.strokeRect(x + lw / 2, y + lw / 2, w - lw, h - lw);
  };
  if (role === "nct") {
    ctx.fillStyle = ink.ground; ctx.fillRect(x, y, w, h);
    if (h >= 5) { // a thinner row has no room for hatching: the hollow outline carries it
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
      ctx.strokeStyle = ink.accent; ctx.lineWidth = 1; ctx.beginPath();
      for (let d = -h; d < w; d += 4) { ctx.moveTo(x + d, y + h); ctx.lineTo(x + d + h, y); }
      ctx.stroke(); ctx.restore();
    }
    outline(ink.accent);
  } else if (role === "none") {
    ctx.fillStyle = ink.ground; ctx.fillRect(x, y, w, h);
    outline(ink.soft);
  } else {
    const flag = role === "root" ? Math.min(4, w / 2) : 0;
    const gap = flag >= 2 ? 1.5 : 0;
    if (flag) {
      ctx.fillStyle = ink.accent; ctx.fillRect(x, y, flag, h);
      ctx.fillStyle = ink.ground; ctx.fillRect(x + flag, y, gap, h);
    }
    ctx.globalAlpha = loud;
    ctx.fillStyle = role === "root" ? ink.full : ink.soft;
    ctx.fillRect(x + flag + gap, y, Math.max(0, w - flag - gap), h);
    ctx.globalAlpha = 1;
  }
}

// Longer than this and the picture's name gives the totals; the counts by bar stay in the notes list.
const NAMED_BARS = 8;

/**
 * @param {Element} el host element (emptied)
 * @param {object} [opts]
 * @param {Array} [opts.notes]
 * @param {number} [opts.lengthBeats] clip length (0 = derive from notes)
 * @param {number} [opts.beatsPerBar]
 * @param {number} [opts.playheadBeat] negative = hidden
 * @param {number} [opts.height] CSS px
 * @param {"details"|"hidden"|"none"} [opts.noteList] the notes as text:
 *   "details" (default) a closed "Notes" disclosure under the roll;
 *   "hidden" read by screen readers only; "none" off (the host already
 *   lists the notes some other way)
 * @param {Array|null} [opts.chords] the chord of each bar, { symbol, rootPc, pcs }:
 *   notes are then marked by what they do. A bar with several chords is an array
 *   of them; a bar without one is null.
 * @param {boolean} [opts.roles] whether the marks show (default true; needs `chords`)
 * @param {boolean} [opts.rolesSwitch] the switch for them, over the roll (default true)
 * @param {(on:boolean)=>void} [opts.onRoles] the switch was pressed
 */
export function createPianoRoll(el, opts = {}) {
  const state = {
    notes: [],
    lengthBeats: 0,
    beatsPerBar: 4,
    playheadBeat: -1,
    height: 160,
    noteList: "details",
    chords: null,
    roles: true,
    rolesSwitch: true,
    onRoles: null,
    ...opts,
  };
  const marked = () => !!state.chords && state.roles;

  // The switch and the key, over the roll; only there once there are chords.
  const bar = document.createElement("div");
  bar.className = "es-piano-roll-bar";
  const rolesToggle = createToggle(bar, {
    label: "What each note does", pressed: state.roles,
    onChange: (on) => { state.roles = on; render(); state.onRoles?.(on); },
  });
  const key = document.createElement("ul");
  key.className = "es-piano-roll-key";
  key.setAttribute("aria-label", "Key");
  const keyItems = Object.fromEntries(Object.entries(ROLE_WORDS).map(([role, words]) => {
    const li = document.createElement("li"), mark = document.createElement("span");
    mark.className = "es-piano-roll-mark"; mark.dataset.role = role; mark.setAttribute("aria-hidden", "true");
    li.append(mark, words);
    return [role, li];
  }));
  bar.append(key);

  const canvas = document.createElement("canvas");
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "Piano roll");

  // The notes as text (see the header comment).
  const list = document.createElement("ol");
  list.className = "es-piano-roll-list";
  list.setAttribute("aria-label", "Notes");
  let listHost = null;
  let summary = null;
  if (state.noteList === "details") {
    listHost = document.createElement("details");
    listHost.className = "es-piano-roll-notes";
    summary = document.createElement("summary");
    listHost.append(summary, list);
  } else if (state.noteList === "hidden") {
    listHost = list;
    list.style.cssText =
      "position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0";
  }
  el.replaceChildren(...(listHost ? [bar, canvas, listHost] : [bar, canvas]));
  // Read from the roll's own place, so it takes the accent of the piece it sits in.
  const cssVar = (name) =>
    getComputedStyle(el.isConnected ? el : document.documentElement).getPropertyValue(name).trim();

  let listed = null;
  function renderList() {
    const on = marked();
    const now = [state.notes, state.beatsPerBar, state.chords, on, state.rolesSwitch];
    if (listed && now.every((v, i) => v === listed[i])) return;
    listed = now;
    const chords = on ? state.chords : null, beatsPerBar = state.beatsPerBar;

    rolesToggle.update({ pressed: state.roles, hidden: !state.rolesSwitch });
    bar.hidden = !state.chords || (!state.rolesSwitch && !on);
    key.hidden = !on;
    const spans = chordSpans(chords, { beatsPerBar });
    const unchorded = state.notes.some((n) => noteRoles(n, spans).some((p) => p.role === "none"));
    key.replaceChildren(...(on ? Object.keys(keyItems) : []).filter((k) => k !== "none" || unchorded).map((k) => keyItems[k]));

    const count = state.notes.length;
    let name = `Piano roll, ${plural(count, "note")}`;
    if (on) {
      const counts = countRoles(state.notes, chords, { beatsPerBar });
      if (state.chords.length <= NAMED_BARS || !listHost) name += `. ${counts.map(countLine).join(". ")}`;
      else {
        const sum = (k) => counts.reduce((t, c) => t + c[k], 0);
        name += `. Over ${state.chords.length} bars: ${countWords({ root: sum("root"), chord: sum("chord"), nct: sum("nct") })}`;
      }
    }
    canvas.setAttribute("aria-label", name);

    if (!listHost) return;
    list.replaceChildren(...describeNotes(state.notes, { beatsPerBar, chords }).map((t) => {
      const li = document.createElement("li");
      li.textContent = t;
      return li;
    }));
    if (summary) summary.textContent = `Notes (${count})`;
  }

  function render() {
    renderList();
    const width = el.clientWidth || 480;
    const dpr = globalThis.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = state.height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${state.height}px`;
    const ctx = canvas.getContext("2d");
    if (!ctx) return; // non-browser environment: layout still testable
    ctx.scale(dpr, dpr);

    ctx.fillStyle = cssVar("--es-bg-sunken");
    ctx.fillRect(0, 0, width, state.height);
    if (!state.notes.length) return;

    const { rects, lo, hi, pxPerBeat, rowH } = layoutNotes(state.notes, {
      width,
      height: state.height,
      lengthBeats: state.lengthBeats,
      chords: marked() ? state.chords : null,
      beatsPerBar: state.beatsPerBar,
    });

    // Octave guides (C rows) then bar/beat grid.
    ctx.fillStyle = cssVar("--es-border-soft");
    for (let p = lo; p <= hi; p++)
      if (p % 12 === 0) ctx.fillRect(0, (hi - p) * rowH, width, 1);
    const span = state.lengthBeats || Math.max(...state.notes.map((n) => n.startBeat + n.lengthBeats));
    for (let b = 0; b <= span; b++) {
      ctx.fillStyle = cssVar(b % state.beatsPerBar === 0 ? "--es-border-strong" : "--es-border");
      ctx.fillRect(b * pxPerBeat, 0, 1, state.height);
    }

    // Notes: by what they do in the chord, or accent fill, velocity → alpha.
    const accent = cssVar("--es-accent");
    const ink = { accent, full: cssVar("--es-fg"), soft: cssVar("--es-fg-2"), ground: cssVar("--es-bg-sunken") };
    for (const r of rects) {
      if (r.parts) { for (const p of r.parts) drawPart(ctx, p, r, ink); continue; }
      ctx.globalAlpha = 0.45 + 0.55 * (r.velocity / 127);
      ctx.fillStyle = accent;
      ctx.fillRect(r.x, r.y, r.w, r.h);
    }
    ctx.globalAlpha = 1;

    if (state.playheadBeat >= 0) {
      ctx.fillStyle = cssVar("--es-fg");
      ctx.fillRect(state.playheadBeat * pxPerBeat - 1, 0, 2, state.height);
    }
  }

  render();
  const onResize = () => render();
  globalThis.addEventListener?.("resize", onResize);
  // A canvas keeps the colours it was drawn in, so a change of theme redraws it.
  const themes = typeof MutationObserver === "function" ? new MutationObserver(onResize) : null;
  themes?.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  const dark = globalThis.matchMedia?.("(prefers-color-scheme: dark)");
  dark?.addEventListener?.("change", onResize);

  return {
    get roles() { return state.roles; },
    update(next) {
      Object.assign(state, next);
      render();
    },
    /** Cheap path for 10 Hz transport streams. */
    setPlayhead(beat) {
      state.playheadBeat = beat;
      render();
    },
    destroy() {
      globalThis.removeEventListener?.("resize", onResize);
      themes?.disconnect();
      dark?.removeEventListener?.("change", onResize);
      rolesToggle.destroy();
      bar.remove();
      canvas.remove();
      listHost?.remove();
    },
  };
}
