// SPDX-License-Identifier: CC0-1.0
// What a musicker plays Menagerie with: the suite's pads (packages/ui/components/pitch-grid.js), ribbons, a piano's
// keys, or their own controller, over one set of notes. Whatever is played goes out as MIDI bytes, the pads and the
// ribbons as MPE when the sound listens to it, so the sound hears the same thing it would from a controller.
import { createPitchGrid, PAD_LAYOUTS } from "../../packages/ui/components/pitch-grid.js";
import { createRibbons } from "../../packages/ui/components/ribbons.js";
import { createMeter } from "../../packages/ui/components/meter.js";
import { createSegmented } from "../../packages/ui/components/segmented.js";
import { createSetPill, namedSet } from "../../packages/ui/components/set-pill.js";
import { createPlayedNotes } from "../../packages/ui/played-notes.js";
import { NOTE_NAMES, setWords, spokenPitch } from "../../packages/ui/components/pitch-words.js";

const $ = (id) => document.getElementById(id);
const isBlack = (n) => [1, 3, 6, 8, 10].includes(n % 12);
const narrow = () => Boolean(globalThis.matchMedia?.("(max-width: 600px)")?.matches);
const SURFACES = [{ value: "pads", label: "Pads" }, { value: "ribbons", label: "Ribbons" }, { value: "keys", label: "Keys" }, { value: "controller", label: "My controller" }];

/**
 * @param {object} o
 * @param {(bytes: number[]) => void} o.midi where the playing goes
 * @param {object} o.rig the controller's settings (packages/menagerie/src/play.js): MPE and the bend ranges
 * @param {boolean} o.shell in a plugin or an app, where the host's MIDI reaches the sound without passing here
 * @param {(key: string, fallback: any) => any} o.stored @param {(key: string, value: any) => void} o.store
 * @param {(text: string) => void} o.say
 */
export function createSurface({ midi, rig, shell, stored, store, say }) {
  const host = $("surface"), notes = createPlayedNotes(midi, rig);
  let set = goodSet(stored("menagerie.set", null)) ?? namedSet("major-pentatonic", 2);
  let kind = "pads", bend = 1, part = null, sent = false, inputs = "";
  let layout = PAD_LAYOUTS[stored("menagerie.padLayout", "")] ? stored("menagerie.padLayout", "") : "chromatic-square";

  const picker = createSetPill($("set"), { set, title: "The notes you play", hint: "The pads and ribbons mark these notes. Touch the ring to put one in or take it out.",
    onChange: (next) => { set = next; store("menagerie.set", { pcs: [...set.pcs], tonic: set.tonic, name: set.name }); if (kind === "pads") part?.update({ set }); else if (kind === "ribbons") part?.update({ ribbons: ribbons() }); else draw(); } });
  createSegmented($("surfaces"), { label: "Playing surface", options: SURFACES, value: kind, onChange: (v) => { kind = v; draw(); } });
  createSegmented($("side"), { label: "Side motion", options: [{ value: 1, label: "Bends ± 1" }, { value: 2, label: "Bends ± 2" }, { value: 0, label: "Tone only" }], value: bend,
    onChange: (v) => { bend = v; if (kind === "ribbons") part?.update({ bend }); } });
  createSegmented($("padLayouts"), { label: "Pad layout", oneRow: true, options: Object.entries(PAD_LAYOUTS).map(([value, l]) => ({ value, label: l.name, title: l.hint })), value: layout,
    onChange: (v) => { layout = v; store("menagerie.padLayout", v); part?.update({ pads: v }); say(`Pad layout: ${PAD_LAYOUTS[v].name}, ${PAD_LAYOUTS[v].hint}.`); } });

  // Hidden until something sends them: a touch on a pad or a key is always the same, so it has nothing to show.
  const meters = Object.fromEntries(["pressure", "slide", "bend", "breath"].map((dimension) => {
    const cell = document.createElement("div");
    $("meters").append(cell);
    return [dimension, createMeter(cell, { dimension, whenSent: true })];
  }));
  const clearMeters = () => { for (const m of Object.values(meters)) m.update({ value: null }); };

  /** Three ribbons over the set, each a register; the higher, the freer. */
  const ribbons = () => [
    { name: "Low", set, low: 43, high: 60, stability: 85 },
    { name: "Middle", set, low: 55, high: 72, stability: 55 },
    { name: "High", set, low: 67, high: 84, stability: 25 },
  ];
  const nearest = (pitch) => { for (let d = 0; d < 12; d++) for (const m of [Math.round(pitch) + d, Math.round(pitch) - d]) if ([...set.pcs].includes(((m % 12) + 12) % 12)) return m; return Math.round(pitch); };

  function draw() {
    notes.release();
    part?.destroy?.();
    part = null;
    host.replaceChildren();
    host.className = `mg-surface ${kind}`;
    $("padsBar").hidden = kind !== "pads";
    $("ribbonsBar").hidden = kind !== "ribbons";
    if (!sent) clearMeters();
    if (kind === "pads") {
      const box = document.createElement("div");
      host.append(box);
      part = createPitchGrid(box, { pads: layout, set, baseMidi: 48, onNote: notes.play, onLayout: (l) => { $("padWords").textContent = `${l.words} ${PAD_LAYOUTS[l.shown].inSet ? `Every pad is a note of ${setWords(set)}, ${NOTE_NAMES[set.tonic]} filled.` : `The notes of ${setWords(set)} are the full, named pads, ${NOTE_NAMES[set.tonic]} filled.`}`; } });
    } else if (kind === "ribbons") {
      const box = document.createElement("div");
      host.append(box);
      part = createRibbons(box, { ribbons: ribbons(), bend, label: "Ribbons", onHead: () => picker.open(),
        onNote: (e) => {
          notes.play(e);
          const on = e.type !== "off";
          meters.pressure.update({ value: on ? e.press * 127 : 0 });
          meters.slide.update({ value: on ? e.timbre * 127 : 64 });
          meters.bend.update({ value: on ? e.pitch - nearest(e.pitch) : 0 });
        } });
    } else if (kind === "keys") drawKeys();
    else drawController();
  }

  /** Two octaves from C3 (one, from C4, on a narrow screen): white keys in a row, black ones over them. One Tab stop; arrows move. */
  function drawKeys() {
    const box = document.createElement("div"), lo = narrow() ? 60 : 48, hi = 72;
    box.className = "mg-keys";
    box.id = "keys";
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", "Keys");
    const whites = []; for (let n = lo; n <= hi; n++) if (!isBlack(n)) whites.push(n);
    const all = [], down = new Map();
    const on = (id, b) => { off(id); down.set(id, b); b.classList.add("down"); notes.play({ type: "on", id, pitch: Number(b.dataset.n), timbre: 0.5, press: 0.6 }); };
    const off = (id) => { const b = down.get(id); if (!b) return; down.delete(id); b.classList.remove("down"); notes.play({ type: "off", id, pitch: Number(b.dataset.n) }); };
    for (let n = lo; n <= hi; n++) {
      const b = document.createElement("button"), black = isBlack(n), marked = [...set.pcs].includes(n % 12);
      b.type = "button"; b.className = black ? "black" : ""; b.dataset.n = n; b.tabIndex = n === 60 ? 0 : -1;
      if (black) { const k = whites.filter((w) => w < n).length; b.style.left = `${(k / whites.length) * 100}%`; b.style.width = `${(62 / whites.length).toFixed(2)}%`; }
      b.textContent = marked ? "•" : "";
      b.setAttribute("aria-label", `${spokenPitch(n)}${marked ? ", in the set" : ""}`);
      all.push(b);
    }
    box.append(...all);
    const at = (e) => e.target.closest?.("button");
    box.addEventListener("pointerdown", (e) => { const b = at(e); if (!b) return; e.preventDefault(); b.focus({ preventScroll: true }); on(`p${e.pointerId}`, b); });
    // a finger drawn along the keys plays each one it reaches
    box.addEventListener("pointermove", (e) => { const id = `p${e.pointerId}`; if (!down.has(id)) return; const b = document.elementFromPoint(e.clientX, e.clientY)?.closest?.(".mg-keys button"); if (b && b !== down.get(id)) on(id, b); });
    for (const type of ["pointerup", "pointercancel"]) box.addEventListener(type, (e) => off(`p${e.pointerId}`));
    box.addEventListener("pointerleave", (e) => off(`p${e.pointerId}`));
    box.addEventListener("keydown", (e) => {
      const b = at(e), i = all.indexOf(b);
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) on("key", b); return; }
      const j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: all.length - 1 }[e.key];
      if (j === undefined) return;
      e.preventDefault();
      if (all[j]) { b.tabIndex = -1; all[j].tabIndex = 0; all[j].focus(); }
    });
    box.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") off("key"); });
    box.addEventListener("focusout", () => off("key"));
    const words = document.createElement("p");
    words.className = "es-note";
    words.textContent = `The notes of ${setWords(set)} carry a dot.`;
    host.append(box, words);
  }

  function drawController() {
    const box = document.createElement("div");
    box.className = "es-well es-empty";
    box.innerHTML = `<p></p>`;
    box.firstChild.textContent = shell
      ? "Play from your controller: the host's MIDI reaches this sound directly, with MPE, breath, pressure and slide."
      : `Play from your controller: MPE, breath (CC2), pressure and slide. ${inputs || "Start sound, and the browser asks to hear your MIDI inputs."}`;
    host.append(box);
  }

  globalThis.matchMedia?.("(max-width: 600px)")?.addEventListener?.("change", () => { if (kind === "keys") draw(); });
  draw();
  return {
    /** What a controller just sent (the browser's Web MIDI): the meters show from then on, whatever the surface. */
    heard(d) {
      const type = d[0] & 0xf0, show = (m, value) => { sent = true; meters[m].update({ value }); };
      if (type === 0xd0) show("pressure", d[1]);
      else if (type === 0xe0) show("bend", ((((d[2] << 7) | d[1]) - 8192) / 8192) * (rig.mpe && (d[0] & 15) > 0 ? rig.memberBend : rig.bend));
      else if (type === 0xb0 && d[1] === 74) show("slide", d[2]);
      else if (type === 0xb0 && d[1] === (rig.breath === "cc11" ? 11 : 2)) show("breath", d[2]);
    },
    /** The MIDI inputs in words, for My controller. */
    inputs(words) { inputs = words; if (kind === "controller") draw(); },
    rig(next) { rig = next; notes.update(next); },
    release: () => (kind === "ribbons" && part ? part.release() : notes.release()),
  };
}

function goodSet(s) {
  return s && Array.isArray(s.pcs) && s.pcs.length && s.pcs.every((p) => Number.isInteger(p) && p >= 0 && p < 12) && Number.isInteger(s.tonic) && s.tonic >= 0 && s.tonic < 12 ? s : null;
}
