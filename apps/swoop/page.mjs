// SPDX-License-Identifier: CC0-1.0
// Swoop's page: four ribbons that follow a chord chart, played with fingers, a pen, a mouse or the keyboard, heard
// through one of Menagerie's sounds (a synth lead for now, the same for the ribbons and the pads), out as MPE.
//
// startPage(env) runs it. In the browser (app.js) the sound is one of Menagerie's AudioWorklets, MPE goes out
// through Web MIDI and a take is a download; in the plugin and the app (plugins/swoop-dpf/page/main.mjs) the same
// sound plays in C++ through the host, MPE goes out on the plugin's MIDI output, and the host's chords lead.
//
// env: {
//   connect(part) → Promise<{ post(m) }>   the sound (part "lead": one sound for the ribbons and the pads),
//                                           taking the Menagerie worklet's messages ({ preset }, { midi }, { stop })
//   level(part, v)                          its level, 0–1
//   out: "web" | "host"                     where MPE goes: Web MIDI (a port the musicker picks) or the host
//   send(bytes)                             (out: "host") a message for the plugin's MIDI output
//   saveBytes(name, bytes)                  save a take
//   openFile() → Promise<{ name, bytes }|null>
//   store: { getItem, setItem } | null      where the session lives in a browser (the plugin keeps it with the project)
//   keep(session)                           (plugin) the session, whenever it changes
//   hostChords: boolean                     the host's chords can lead (the plugin's MIDI input)
//   frame                                   the suite's plugin frame, when the shell has mounted it already
//   suiteBus                                the browser's channel for the suite's messages ("enkerli-workspace",
//                                           where ProgGenie and the Workspace publish progressions and bar plans)
// }
// Another piece's chords: held on the plugin's MIDI input (heard), or as the suite's messages (suite: a shared
// progression, a bar plan, a chord; from the browser's channel or as SysEx frames on the plugin's input, suiteFrame).
// What comes next is packages/swoop's ChordFollower: a bar plan's next chord, the chord's place in a shared
// progression (or Swoop's own chart), or the loop it has learned from the chords heard so far.
// The page sits in the suite's plugin frame (packages/ui/components/plugin-frame.js, docs/UX_MODEL.md): the head
// names the chart and holds the sound choosers, the status row says where sound and MIDI go and what leads the
// chords, the foot confirms what happened (a take kept, a chart read), and "Continue with…" hands a take on.
// Returns { restore(session), heard({ mask, bass }), midiOnly(on), state() } for the shell, and for tests.
// midiOnly(true): the plugin's MIDI-effect version (Swoop MIDI), which has no sound of its own.
import * as S from "../../packages/swoop/src/index.js";
import { detectChordFromPcs, progressionChordText } from "@enkerli/theory";
import { Reassembler } from "@enkerli/protocol";
import { builtinSounds, SOUND_KINDS } from "../../packages/menagerie/src/sounds.js";
import { getEngine } from "../../packages/menagerie/src/engines/index.js";
import { makePreset } from "../../packages/menagerie/src/preset.js";
import { createPcsRing } from "../../packages/ui/components/pcs-ring.js";
import { mountPluginFrame } from "../../packages/ui/components/plugin-frame.js";
import { offer, receive, arrivals } from "../../packages/ui/handoff.js";

const $ = (s) => document.querySelector(s), id = (s) => document.getElementById(s);

// Swoop's sound: one synth lead for now (Alex, 2026-12-27: E26), Menagerie's Hollow lead, which plays the ribbons
// and the pads alike (E27: one sound, lighter on the CPU than two). Every other sound follows, by kind.
export const SWOOP_SOUNDS = [
  { label: "Hollow lead", id: "builtin:subtractive/Hollow lead" },
];
// follow: the host's held chords become the pad (E28), on from the start; a browser has no host, so it changes nothing there.
// layout: which ribbons show, in what order (packages/swoop's layout; E31), the board as built by default.
export const DEFAULTS = Object.freeze({
  v: 2, chart: S.STARTERS.Turnaround, edits: [], stable: [100, 55, 18, 80], full: false, latch: true, glide: 32, bend: 1,
  level: 0.7, sound: SWOOP_SOUNDS[0].id, includePads: true, follow: true, layout: S.DEFAULT_LAYOUT,
  line: true, harmony: S.DEFAULT_HARMONY,
});
// line: the line's ribbons make one line, one voice (Alex, 2026-12-27: Swoop is mainly monophonic); off, every finger
// is its own note, as 0.3.0 played. harmony: up to two ribbons alongside the line (packages/swoop's harmony), whose
// fingers sound with it on occasion, free or following it by steps in their set.
// The ribbons' colours: Swoop 0.2's, light (paper and ink) and dark (ink and paper).
const COLOURS = [["#c7c1ff", "#37286c"], ["#d7f58e", "#254b31"], ["#ffb39a", "#772923"], ["#a8def7", "#164572"]];
const LANE_WORDS = ["Guides", "Penta", "Tensions", "Next"];
// The ribbons alongside the line: quieter colours, so the line's four stay what the eye goes to.
const ALONG_COLOURS = [["#e6e1d6", "#3b362c"], ["#dde3e6", "#2e3a40"]];
const SOURCE_WORDS = { chord: "Chord tones", guides: "Guides", penta: "Penta", tensions: "Tensions", next: "Next chord" };

/** A sound's preset, as Menagerie's page makes one. */
export function presetFor(soundId) {
  const s = builtinSounds().find((x) => x.id === soundId) ?? builtinSounds()[0];
  const e = getEngine(s.engine);
  return { ...makePreset({ engine: e.id, params: e.presets[s.preset], name: s.name, id: s.id }), soundId: s.id };
}

export function startPage(env = {}) {
  const frame = env.frame ?? mountPluginFrame({ app: "swoop", shell: env.out === "host", idle: "Touch a ribbon, or Tab to one and hold Space. Pads change the chord." });
  frame.slot.append(...id("toSlot").children);
  id("toSlot").remove();
  const nav = $("nav"), board = id("board"), dialog = id("dialog"), panel = id("panel"), warn = id("warn");
  let s = { ...DEFAULTS, ...(readStore(env.store) ?? {}) };
  s.layout = S.layout(s.layout);
  let chords = [], index = 0, sets = [], live = null, ribbons = [], sound = null, starting = null, held = new Map(), pads = [];
  let rec = null, take = null, takeSeconds = 0, webOut = null, access = null, setupSent = false, pending = [], changed = false, midiOnly = false;
  s.harmony = S.harmony(s.harmony);
  let lineVoice = null, linePitch = null, touches = 0;
  const follower = new S.ChordFollower(), frames = new Reassembler(10_000);
  let liveFrom = null, shared = null, suiteSeen = false;   // who leads the chords; a progression another piece shared

  // ── Sound and MIDI out ──────────────────────────────────────────────────
  // One allocator, so the ribbons and the pads never share a channel in the one sound. Pads kept home ("pad-home":
  // when they don't go out) sound here and nowhere else.
  const route = (bytes, tag) => {
    if (sound) sound.post({ midi: bytes });
    else pending.push(bytes);   // the sound is still starting: it hears these once it has

    if (tag === "pad-home") return;
    if (rec) rec.events.push([Math.round(performance.now() - rec.start), bytes]);
    if (env.out === "host") env.send?.(bytes);
    else if (webOut) { try { webOut.send(bytes); } catch { webOut = null; status(); } }
  };
  const mpe = new S.MpeOut(route, { glide: () => s.glide });

  function start() {
    if (starting) return starting;
    // the zone and bend ranges, for the sound and whatever listens to the output, ahead of any note
    mpe.setup("lead"); setupSent = true;
    starting = (async () => {
      const port = await env.connect("lead");
      port.post({ preset: presetFor(s.sound) });
      for (const bytes of pending) port.post({ midi: bytes });
      pending = [];
      sound = port;
      env.level?.("lead", s.level);
      status();
    })().catch((err) => {
      // Never silent about being silent: say it, drop what was waiting, and let the next touch try again.
      console.error("Swoop's sound didn't start:", err);
      pending = []; starting = null;
      status("Swoop's sound couldn't start, so you won't hear anything yet. Touch a pad to try again, or reload the page. MIDI out still works.");
    });
    return starting;
  }
  const sounding = () => !!sound;

  // ── The chart and the pads ──────────────────────────────────────────────
  function loadChart(text, edits = []) {
    const next = S.parseChart(text);
    panic();
    chords = next;
    chords.forEach((c, i) => Object.assign(c.edits, edits[i] ?? {}));
    nav.replaceChildren();
    chords.forEach((c, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = c.symbol; b.setAttribute("aria-pressed", "false");
      b.setAttribute("aria-label", `Pad ${i + 1}: ${c.symbol}`);
      const k = document.createElement("small"); k.textContent = String(i + 1).padStart(2, "0"); b.append(k);
      b.onpointerdown = (e) => { if (e.button !== 0) return; start(); live = null; select(i); soundPad(); b.setPointerCapture(e.pointerId); b.owner = e.pointerId; };
      b.onlostpointercapture = (e) => { if (!s.latch && i === index && b.owner === e.pointerId) releasePad(); };
      // keyboard and switch access: a click without a pointer
      b.onclick = (e) => { if (e.detail || e.pointerType === "touch") return; start(); live = null; select(i); soundPad(); if (!s.latch) { const prev = pads; setTimeout(() => { if (prev === pads) releasePad(); }, 650); } };
      nav.append(b);
    });
    s.chart = S.chartText(chords); save();
    if (!shared) follower.adopt(chords);   // the host may play these changes: their order says what comes next
    select(0);
  }
  const current = () => live ?? chords[index];
  const nextChord = () => (live ? follower.next()?.chord ?? live : chords[(index + 1) % chords.length]);
  /** Where the next chord comes from while another piece leads, in a few words (or why there is none yet). */
  const nextWhy = () => {
    const n = live && follower.next();
    if (!live) return "";
    if (!n) return "next chord: listening for the loop";
    return `next ${n.chord.symbol}, ${n.source === "plan" ? "from its bar plan" : n.source === "progression" ? (shared ? "from its progression" : "from the chart") : "learned from the loop"}`;
  };

  function soundPad() {
    releasePad();
    const c = current();
    if (rec) rec.events.push([Math.round(performance.now() - rec.start), S.marker(c.symbol)]);
    if (live) return; // the host's own track sounds the host's chord
    const tag = s.includePads ? "pad" : "pad-home";
    pads = S.padNotes(c).map((n) => mpe.voice(n, { velocity: 65, pressure: 48, tag })).filter(Boolean);
  }
  function releasePad() { pads.forEach((v) => v.off()); pads = []; }

  // ── The ribbons ─────────────────────────────────────────────────────────
  /** A ribbon's stability: a lane's, or a ribbon alongside's (a following one has only its steps: 100). */
  function stabOf(k) { if (k < 4) return s.stable[k]; const h = s.harmony[k - 4]; return !h || h.follow ? 100 : h.stable; }
  // Ribbons 0–3 are the line's lanes (0 guides, 1 penta, 2 tensions, 3 next); 4 and 5 sit alongside the line.
  ribbons = [...COLOURS, ...ALONG_COLOURS].map(([bg, fg], k) => {
    const a = document.createElement("article");
    a.style.cssText = `--bg:${bg};--fg:${fg}`;
    if (k >= 4) a.className = "along";
    const head = document.createElement("button");
    head.type = "button"; head.className = "head"; head.setAttribute("aria-haspopup", "dialog");
    head.onclick = () => editSet(k);
    const el = document.createElement("div");
    el.className = "surface"; el.tabIndex = 0; el.setAttribute("role", "slider");
    el.setAttribute("aria-orientation", "vertical");
    const stab = document.createElement("label");
    stab.className = "stab";
    stab.innerHTML = `<span>Stability</span><input type="range" min="0" max="100" aria-label="${k < 4 ? LANE_WORDS[k] : "Alongside " + (k - 3)} stability"><output></output>`;
    const range = stab.querySelector("input"), shown = stab.querySelector("output");
    range.value = stabOf(k); shown.textContent = stabOf(k) + "%";
    range.oninput = () => {
      if (k < 4) s.stable[k] = +range.value; else if (s.harmony[k - 4]) s.harmony[k - 4].stable = +range.value;
      shown.textContent = range.value + "%"; save();
      el.querySelectorAll(".note").forEach((d) => (d.style.height = noteHeight(k) + "px"));
      held.forEach((v) => { if (v.k === k) move(v); });
    };
    a.append(head, el, stab);
    board.append(a);
    el.onpointerdown = (e) => {
      if (e.button !== 0) return;
      e.preventDefault(); start(); el.setPointerCapture(e.pointerId);
      const dot = document.createElement("div"); dot.className = "finger"; dot.innerHTML = "<span></span>"; el.append(dot);
      const v = { dot, k, at: ++touches, x: e.clientX, y: e.clientY, origin: e.clientX, offset: 0, pen: e.pointerType === "pen", pressure: e.pressure };
      held.set(e.pointerId, v); move(v, true);
    };
    el.onpointermove = (e) => { const v = held.get(e.pointerId); if (v) { v.x = e.clientX; v.y = e.clientY; v.pressure = e.pressure; move(v); } };
    el.onlostpointercapture = el.onpointerup = el.onpointercancel = (e) => end(e.pointerId);
    el.onkeydown = (e) => keyOn(k, e);
    el.onkeyup = (e) => keyOff(k, e);
    el.onblur = () => end("key" + k);
    return { box: a, el, head, stab, notes: [] };
  });

  const noteHeight = (k) => Math.max(22, (stabOf(k) * (ribbons[k].el.clientHeight || 400)) / Math.max(1, ribbons[k].notes.length) / 100);
  const along = (k) => (k >= 4 ? s.harmony[k - 4] ?? null : null);
  const isFollow = (k) => !!along(k)?.follow;
  const inLine = (v) => s.line && v.k < 4;
  const laneName = (k) => (k >= 4 ? `Alongside ${k - 3}` : k === 0 ? (s.full ? "Chord" : "Guides") : LANE_WORDS[k]);
  const laneTitle = (k) => {
    if (k >= 4) { const h = along(k); return h ? `+ ${h.source === "next" ? "→ " + nextChord().symbol : SOURCE_WORDS[h.source]}${h.follow ? ", following" : ""}` : laneName(k); }
    return k === 0 ? (s.full ? "Chord" : "Guides") : k === 3 ? (live && !follower.next() ? "Next (listening)" : "→ " + nextChord().symbol) : LANE_WORDS[k];
  };
  /** A ribbon's set for the pad (live: the host's chord). */
  const maskFor = (k, all, at, next) => {
    if (k < 4) return k === 3 && live ? next.masks.chord : S.laneMask(all, at, k, { full: s.full });
    const h = along(k);
    if (!h) return 0;
    return h.source === "next" && live ? next.masks.chord : S.harmonyMask(all, at, h.source);
  };

  function select(i) {
    if (!live) index = i;
    const c = current(), next = nextChord();
    Array.from(nav.children).forEach((b, k) => {
      const on = !live && k === index;
      b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on));
      b.classList.toggle("here", !!live && S.sameChord(chords[k], live));   // where the other piece is in the chart
    });
    nav.querySelector(".host")?.remove();
    if (live) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "host on"; b.setAttribute("aria-pressed", "true"); b.textContent = live.symbol;
      const k = document.createElement("small"); k.textContent = liveFrom ?? "host"; b.append(k); nav.prepend(b);
    }
    const all = live ? [live] : chords;
    const at = live ? 0 : index;
    sets = ribbons.map((_, k) => maskFor(k, all, at, next));
    ribbons.forEach((r, k) => {
      const m = sets[k], owner = k === 3 || along(k)?.source === "next" ? next : c;
      if (k >= 4 && !along(k)) { r.notes = []; return; }
      const follows = isFollow(k);
      r.notes = follows ? [...S.FOLLOW_STEPS] : S.laneNotes(m);
      r.head.textContent = laneTitle(k);
      const tag = document.createElement("code"); tag.textContent = "PCS " + m + " ↗"; r.head.append(tag);
      r.head.setAttribute("aria-label", `${laneTitle(k)}: set ${m}, ${S.describeMask(m)}. Change this pad's set`);
      const count = r.notes.length;
      r.el.querySelectorAll("svg,.note").forEach((e) => e.remove());
      let svg = '<svg viewBox="0 0 200 400" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width=".8" opacity=".54" aria-hidden="true">';
      for (let j = -9; j <= 9; j++) {
        let path = "";
        for (let b = 0; b <= count; b++) {
          const y = ((b - 0.5) * 400) / count, z = 400 / count, x = 100 + (j * 7 + 32) * (b % 2 ? 1 : -1);
          if (!b) path = "M100 " + y;
          path += ` C${x} ${y + z * 0.35} ${x} ${y + z * 0.65} 100 ${y + z}`;
        }
        svg += `<path d="${path}"/>`;
      }
      r.el.insertAdjacentHTML("afterbegin", svg + "</svg>");
      r.notes.forEach((n, i) => {
        const d = document.createElement("div");
        d.className = "note"; d.style.top = ((i + 0.5) * 100) / count + "%"; d.style.height = noteHeight(k) + "px";
        d.textContent = follows ? S.stepText(n) : S.spell(owner, n);
        const sm = document.createElement("small"); sm.textContent = follows ? (n > 0 ? "above" : "below") : S.degreeOf(owner, n); d.append(sm);
        r.el.append(d);
      });
      r.stab.hidden = follows;
      r.el.setAttribute("aria-label", follows
        ? `${laneTitle(k)}: ${SOURCE_WORDS[along(k).source].toLowerCase()} over ${owner.symbol}, a step or more from the line: ${r.notes.map((n) => S.stepText(n)).join(", ")}. Space holds it with the line, the up and down arrows change the step.`
        : `${laneTitle(k)} ribbon over ${owner.symbol}: ${r.notes.map((n) => S.spell(owner, n)).join(", ")}. Space holds a note, the up and down arrows move it, left and right bend it.`);
      r.el.setAttribute("aria-valuemin", "0"); r.el.setAttribute("aria-valuemax", String(Math.max(0, count - 1)));
    });
    // held fingers glide to their nearest new target, then move from there
    for (const v of held.values()) {
      if (isFollow(v.k)) { move(v); continue; }   // its places are steps from the line, whatever the chord
      const r = ribbons[v.k], box = r.el.getBoundingClientRect();
      v.offset = v.keys ? 0 : S.landing(v.base ?? 60, box.height ? (v.y - box.top) / box.height : 0.5, r.notes);
      if (v.keys) v.pos = Math.max(0, r.notes.reduce((best, n, i) => (Math.abs(n - v.base) < Math.abs(r.notes[best] - v.base) ? i : best), 0));
      move(v);
    }
    status();
  }

  function move(v, first = false) {
    const r = ribbons[v.k], box = r.el.getBoundingClientRect();
    const w = box.width || 1, h = box.height || 1;
    const g = v.keys
      ? { y: (v.pos + 0.5) / Math.max(1, r.notes.length), x: 0.5, dx: v.dx ?? 0 }
      : { y: (v.y - box.top) / h, x: (v.x - box.left) / w, dx: (v.x - v.origin) / Math.min(90, w * 0.39), offset: v.offset, pen: v.pen, pressure: v.pressure };
    const out = isFollow(v.k) ? followed(v, g, r) : S.gesture(g, r.notes, stabOf(v.k), +s.bend);
    v.base = out.base; v.out = out;
    if (inLine(v)) sing();
    else if (out.note == null) { v.voice?.off(); v.voice = null; }   // a following ribbon with no note there
    else {
      if (first || !v.voice) v.voice = mpe.voice(out.note, { tag: "lead" });
      v.voice?.set(out.note, out.bright, out.pressure, out.locked);
      if (!v.voice) status("All fifteen MPE channels are in use: lift a finger.");
    }
    if (v.dot) {
      v.dot.style.left = S.clamp(g.x) * 100 + "%"; v.dot.style.top = S.clamp(g.y) * 100 + "%";
      v.dot.firstChild.textContent = out.note == null ? "—" : S.tunerText(out.note);
    }
    v.hit = r.el.querySelectorAll(".note")[out.index];
    r.el.setAttribute("aria-valuenow", String(out.index));
    r.el.setAttribute("aria-valuetext", out.note == null ? "no note" : S.tunerText(out.note));
    highlight();
  }
  /** A following ribbon's gesture: its place picks a step, and the note is the line's parallel in its set. */
  function followed(v, g, r) {
    const index = v.keys ? v.pos : Math.round(S.placeAt(g.y, r.notes.length, 0));
    const note = S.followNote(linePitch ?? 67, sets[v.k], r.notes[index]);
    return { note, base: note, index, locked: false, bright: S.clamp(g.x ?? 0.5), pressure: v.pen ? S.clamp(v.pressure ?? 0.5) : 0.5 };
  }
  /**
   * The line: one voice for every finger on the line's ribbons. The latest finger down leads (packages/swoop's
   * lineLeader); the voice glides to it, and back to the one before when it lifts, with no new attack. The other
   * fingers' dots go quiet. Ribbons that follow the line move with it.
   */
  function sing() {
    const lead = S.lineLeader([...held.values()].filter(inLine));
    for (const f of held.values()) if (inLine(f)) f.dot?.classList.toggle("quiet", f !== lead);
    if (!lead) { lineVoice?.off(); lineVoice = null; return; }
    const o = lead.out;
    if (!lineVoice) {
      lineVoice = mpe.voice(o.note, { tag: "lead" });
      if (!lineVoice) { status("All fifteen MPE channels are in use: lift a finger."); return; }
    }
    lineVoice.set(o.note, o.bright, o.pressure, o.locked);
    if (linePitch !== o.note) { linePitch = o.note; for (const f of held.values()) if (isFollow(f.k)) move(f); }
  }
  function highlight() {
    document.querySelectorAll(".hit,.kbd").forEach((e) => e.classList.remove("hit", "kbd"));
    held.forEach((v) => v.hit?.classList.add(v.keys ? "kbd" : "hit"));
  }
  function end(key) {
    const v = held.get(key);
    if (!v) return;
    v.voice?.off(); v.dot?.remove(); held.delete(key);
    if (inLine(v)) sing();
    highlight();
  }
  function panic() { releasePad(); Array.from(held.keys()).forEach(end); lineVoice?.off(); lineVoice = null; }

  // The keyboard plays a ribbon too (WCAG 2.1.1, and 2.5.7: no dragging needed): Space or Enter holds a note on the
  // focused ribbon, the arrows glide it from target to target, left and right bend it (or move the tone).
  function keyOn(k, e) {
    const key = "key" + k, r = ribbons[k];
    let v = held.get(key);
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (v) return;
      start();
      v = { k, at: ++touches, keys: true, pos: Math.floor((r.notes.length - 1) / 2), dx: 0 };
      held.set(key, v); move(v, true); return;
    }
    if (e.key === "Escape") { end(key); return; }
    if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    if (!v) { // not holding: show where the next note would start
      const n = r.notes.length;
      r.cursor = S.clamp((r.cursor ?? Math.floor((n - 1) / 2)) + (e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0), 0, n - 1);
      r.el.setAttribute("aria-valuenow", String(r.cursor));
      const owner = k === 3 || along(k)?.source === "next" ? nextChord() : current();
      r.el.setAttribute("aria-valuetext", isFollow(k) ? `${S.stepText(r.notes[r.cursor])} from the line` : `${S.spell(owner, r.notes[r.cursor])} ${S.degreeOf(owner, r.notes[r.cursor])}`);
      return;
    }
    const n = r.notes.length;
    if (e.key === "ArrowUp") v.pos = Math.max(0, v.pos - 1);
    if (e.key === "ArrowDown") v.pos = Math.min(n - 1, v.pos + 1);
    if (e.key === "Home") v.pos = 0;
    if (e.key === "End") v.pos = n - 1;
    if (e.key === "ArrowRight") v.dx = S.clamp(v.dx + 0.25, -1, 1);
    if (e.key === "ArrowLeft") v.dx = S.clamp(v.dx - 0.25, -1, 1);
    move(v);
  }
  function keyOff(k, e) {
    if (e.key === " " || e.key === "Enter") end("key" + k);
    else if (e.key === "ArrowLeft" || e.key === "ArrowRight") { const v = held.get("key" + k); if (v) { v.dx = 0; move(v); } }
  }
  // Number keys pick pads (with a ribbon or a pad focused, so they never fight a text field).
  board.addEventListener("keydown", padKeys); nav.addEventListener("keydown", padKeys);
  function padKeys(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || !/^[1-9]$/.test(e.key)) return;
    const i = +e.key - 1;
    if (i < chords.length) { e.preventDefault(); start(); live = null; select(i); soundPad(); }
  }

  // ── The frame's head and status row: what is open, where sound and MIDI go, what leads the chords ──────
  function status(note) {
    const name = builtinSounds().find((x) => x.id === s.sound)?.name ?? "";
    const host = env.out === "host";
    const mpeOut = host ? "MPE on the host's MIDI output" : webOut ? `MPE to ${webOut.name}` : null;
    frame.setCurrent({ label: live ? `${live.symbol} (from the host)` : S.chartText(chords), detail: live ? "" : `pad ${index + 1} of ${chords.length}`, changed });
    frame.setStatus({
      input: { text: live ? `Your fingers and keys · chords from ${liveFrom ? liveFrom : "the host's track"} (${live.symbol}; ${nextWhy()})` : (env.hostChords || suiteSeen) && s.follow ? `Your fingers and keys · the chart until ${env.hostChords ? "the host's track holds a chord" : "another piece sends its chords"}` : "Your fingers and keys · chords from the chart", on: held.size > 0 },
      output: { text: midiOnly ? `No sound of its own · ${mpeOut}${s.includePads ? ", pads too" : ""}` : `${host ? "Host 1–2" : "This browser's audio"}: ${name} on the ribbons and the pads${sounding() ? "" : " (touch to start)"}${mpeOut ? " · " + mpeOut + (s.includePads ? ", pads too" : "") : ""}`, open: () => id("midi").click() },
      clock: "Free: Swoop follows your hands, not a tempo",
    });
    const f = id("follow");
    f.hidden = !env.hostChords && !suiteSeen;
    f.setAttribute("aria-pressed", String(!!s.follow));
    f.textContent = env.hostChords ? (s.follow ? "Following the host's chords" : "Follow the host's chords") : (s.follow ? "Following other pieces' chords" : "Follow other pieces' chords");
    if (note) frame.say(note);
    takeEntries();
  }
  id("follow").onclick = () => {
    s.follow = !s.follow;
    if (!s.follow && live) { live = null; liveFrom = null; select(index); }
    save();
    status(s.follow ? `Swoop now follows the chords another piece plays${env.hostChords ? " (held on its MIDI input: they become the pad and aren't passed on)" : ""}. Your pads come back when you turn this off.` : "Swoop follows its own chart again.");
  };

  // Continue with…: a take is MPE with its chords as markers, which Practice and Menagerie read.
  function takeEntries() {
    if (!take) { frame.setContinue([]); return; }
    const item = () => ({ from: "swoop", kind: "midi", name: `Swoop take (${takeSeconds.toFixed(1)} s)`, detail: S.chartText(chords), filename: takeName(), mime: "audio/midi", bytes: take });
    const saveFile = (name, _mime, bytes) => env.saveBytes?.(name, bytes);
    frame.setContinue([
      { label: "Play along with this take in Practice", note: "Its notes and chords, as MIDI",
        shellLabel: env.handoffs ? "Keep the take for Practice" : "Export the take for Practice…", shellNote: env.handoffs ? "Kept in the suite library; Practice offers it when it next opens" : undefined,
        run: () => offer("practice", item(), { saveFile, shell: env.out === "host", library: env.handoffs ?? null }) },
      { label: "Play this take in Menagerie", note: "With any of its sounds, bends and all",
        shellLabel: env.handoffs ? "Keep the take for Menagerie" : "Export the take for Menagerie…", shellNote: env.handoffs ? "Kept in the suite library; Menagerie offers it when it next opens" : undefined,
        run: () => offer("menagerie", item(), { saveFile, shell: env.out === "host", library: env.handoffs ?? null }) },
    ]);
  }
  const takeName = () => `Swoop-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.mid`;

  // ── Recording a take ─────────────────────────────────────────────────────
  id("record").onclick = () => {
    panic();
    const btn = id("record");
    if (rec) {
      takeSeconds = (performance.now() - rec.start) / 1000;
      take = S.smf(rec.events); rec = null;
      btn.textContent = "● Record a take"; btn.classList.remove("rec"); btn.setAttribute("aria-pressed", "false");
      id("get").hidden = false;
      status();
      frame.confirm(`Kept a take of ${takeSeconds.toFixed(1)} s in this page · MPE, the chords as markers · export it before you record another`, [{ label: "Export as MIDI…", run: () => id("get").click() }]);
      return;
    }
    rec = { start: performance.now(), events: [] };
    start().then(() => mpe.setup("lead"));
    btn.textContent = "■ Finish the take"; btn.classList.add("rec"); btn.setAttribute("aria-pressed", "true");
    frame.say("Recording a take: play, then Finish the take.");
  };
  id("get").onclick = () => {
    if (!take) return;
    const name = takeName();
    env.saveBytes?.(name, take);
    frame.confirm(`Exported the take as ${name} · ${env.out === "host" ? "where you chose to save it" : "in your downloads"}`);
  };

  // ── Settings ────────────────────────────────────────────────────────────
  const fillSounds = (sel) => {
    sel.replaceChildren();
    const g0 = document.createElement("optgroup"); g0.label = "Swoop's lead";
    for (const x of SWOOP_SOUNDS) g0.append(new Option(x.label, x.id));
    sel.append(g0);
    const all = builtinSounds();
    for (const kind of SOUND_KINDS) {
      const list = all.filter((x) => x.kind === kind);
      if (!list.length) continue;
      const g = document.createElement("optgroup"); g.label = kind;
      for (const x of list) g.append(new Option(x.name, x.id));
      sel.append(g);
    }
    sel.value = s.sound;
    sel.onchange = () => { s.sound = sel.value; save(); if (sound) sound.post({ preset: presetFor(sel.value) }); status(); };
  };
  fillSounds(id("sound"));
  id("level").value = Math.round(s.level * 100);
  id("level").oninput = (e) => { s.level = e.target.value / 100; env.level?.("lead", s.level); save(); };
  id("lag").value = s.glide; id("lag").oninput = (e) => { s.glide = +e.target.value; save(); };
  id("bend").value = String(s.bend); id("bend").onchange = (e) => { s.bend = +e.target.value; save(); };
  const latchShow = () => { id("latch").setAttribute("aria-pressed", String(s.latch)); id("latch").classList.toggle("on", s.latch); };
  latchShow();
  id("latch").onclick = () => { s.latch = !s.latch; latchShow(); if (!s.latch) releasePad(); save(); };
  const modeShow = () => { id("mode").textContent = s.full ? "First ribbon: every chord tone" : "First ribbon: guides"; id("mode").setAttribute("aria-pressed", String(s.full)); };
  modeShow();
  id("mode").onclick = () => { s.full = !s.full; modeShow(); save(); select(index); arrange(); };
  id("stop").onclick = panic;
  window.addEventListener("blur", panic);
  document.addEventListener("visibilitychange", () => { if (document.hidden) panic(); });
  id("close").onclick = () => dialog.close();

  function show(title, html) { $("dialog h2").textContent = title; panel.innerHTML = html; warn.textContent = ""; dialog.showModal(); }

  // A ribbon's set for this pad, on the suite's PCS ring. The decimal is the suite's: C is 1, C♯ 2, D 4 … B 2048.
  function editSet(k) {
    const c = current(), key = k >= 4 ? S.harmonyEditKey(along(k).source) : S.editKey(k, s.full);
    let m = sets[k];
    show(`${laneTitle(k)} over ${c.symbol}`, `<p>Choose the pitch classes this ribbon offers over this pad. Tap a segment of the ring, or type the set's number.</p>
      <div class="ring-row"><div id="ring"></div><div><p id="notation"></p>
      <label>Number <input id="num" type="number" min="1" max="4095" style="width:7em"></label>
      <p class="hint">The number adds C = 1, C♯ = 2, D = 4, E♭ = 8 … B = 2048 (the suite's way: C is the lowest bit). Cmaj7 is 2193.</p></div></div>
      <p><button type="button" id="hear">Hear the set</button> <button type="button" id="apply">Use it on this pad</button> <button type="button" id="reset">Back to the suggestion</button></p>`);
    const ring = createPcsRing(id("ring"), { pcs: m, root: c.root, labels: "note", size: 220, onToggle: (p) => { m ^= 1 << p; draw(); } });
    function draw() {
      ring.update({ pcs: m });
      id("num").value = m;
      id("notation").textContent = m ? S.describeMask(m) : "No pitch classes: choose at least one.";
      id("apply").disabled = !Number.isInteger(m) || m < 1 || m > 4095;
    }
    id("num").oninput = (e) => { m = Math.trunc(+e.target.value) || 0; draw(); };
    id("hear").onclick = async () => {
      await start();
      const notes = S.laneNotes(m).reverse();
      notes.forEach((n, i) => setTimeout(() => { const v = mpe.voice(n, { velocity: 80, tag: "pad-home" }); setTimeout(() => v?.off(), 260); }, i * 280));
    };
    const apply = (val) => {
      if (live) { if (val == null) delete live.edits[key]; else live.edits[key] = val; }
      else { if (val == null) delete c.edits[key]; else c.edits[key] = val; }
      changed = true; save(); select(index); dialog.close();
      frame.confirm(`Applied ${val == null ? "the suggestion" : "set " + val} to ${laneTitle(k)} over ${c.symbol}`);
    };
    id("reset").onclick = () => apply(null);
    id("apply").onclick = () => apply(m);
    draw();
  }

  // ── The board's layout: which ribbons show, in what order (packages/swoop's layout, kept with the session) ──
  function arrange() {
    s.layout = S.layout(s.layout);
    const shown = S.shownLanes(s.layout);
    for (const k of s.layout.order) {
      const r = ribbons[k];
      board.append(r.box);   // the order on screen is the order for Tab too
      r.box.hidden = !shown.includes(k);
      if (r.box.hidden) for (const [key, v] of held) if (v.k === k) end(key);
    }
    // the ribbons alongside the line come after it, a little narrower
    s.harmony = S.harmony(s.harmony);
    for (let j = 0; j < 2; j++) {
      const r = ribbons[4 + j];
      board.append(r.box);
      r.box.hidden = j >= s.harmony.length;
      if (r.box.hidden) for (const [key, v] of held) if (v.k === 4 + j) end(key);
    }
    board.style.gridTemplateColumns = `repeat(${shown.length}, minmax(0, 1fr))` + (s.harmony.length ? ` repeat(${s.harmony.length}, minmax(0, .72fr))` : "");
    const b = id("layout");
    const words = S.isDefaultLayout(s.layout) ? [] : shown.map(laneName);
    if (s.harmony.length) words.push(s.harmony.length === 1 ? "one alongside" : "two alongside");
    b.textContent = words.length ? `Ribbons: ${words.join(", ")}…` : "Ribbons…";
  }
  /** One line or a note per finger (packages/swoop's lineLeader). Every finger lets go when it changes. */
  const lineShow = () => {
    const b = id("line");
    b.setAttribute("aria-pressed", String(s.line));
    b.textContent = s.line ? "One line" : "A note per finger";
    b.title = s.line ? "Fingers on the line's ribbons share one voice: the latest one sounds" : "Every finger is its own note";
  };
  id("line").onclick = () => {
    panic(); s.line = !s.line; lineShow(); save();
    frame.say(s.line ? "One line: fingers on the ribbons share one voice, the latest one sounding. Ribbons alongside still add their own notes." : "A note per finger: every finger on every ribbon sounds.");
  };
  lineShow();
  /** The ribbons alongside changed: every finger lets go, the board and the sets follow. */
  function setHarmony(h, note) {
    panic(); s.harmony = S.harmony(h); arrange(); select(index); save(); drawLayout();
    if (note) frame.say(note);
  }
  function setLayout(l, note) {
    s.layout = S.layout(l); arrange(); save(); drawLayout();
    if (note) frame.say(note);
  }
  function drawLayout() {
    const list = id("lanes");
    if (!list || !dialog.open) return;
    const shown = S.shownLanes(s.layout);
    list.replaceChildren();
    s.layout.order.forEach((k) => {
      const li = document.createElement("li"), on = shown.includes(k), at = shown.indexOf(k), name = laneName(k);
      const box = document.createElement("label");
      box.innerHTML = `<input type="checkbox" style="width:auto;min-height:0"> ${name}`;
      const cb = box.querySelector("input");
      cb.checked = on; cb.disabled = on && shown.length === 1;
      cb.onchange = () => setLayout(S.toggleLane(s.layout, k), `${name} ${cb.checked ? "shown" : "hidden"}`);
      const btn = (label, aria, fn, off) => { const b = document.createElement("button"); b.type = "button"; b.textContent = label; b.setAttribute("aria-label", aria); b.disabled = off; b.onclick = fn; return b; };
      li.append(box,
        btn("Earlier", `Move ${name} earlier`, () => setLayout(S.moveLane(s.layout, k, -1), `${name} moved earlier`), !on || at === 0),
        btn("Later", `Move ${name} later`, () => setLayout(S.moveLane(s.layout, k, 1), `${name} moved later`), !on || at === shown.length - 1),
        btn(shown.length === 1 && on ? "Show all" : "Only this one", shown.length === 1 && on ? "Show every ribbon" : `Show only ${name}`, () => setLayout(S.focusLane(s.layout, k), shown.length === 1 && on ? "Every ribbon shown" : `Only ${name} shown`), false));
      list.append(li);
    });
    const more = id("alongside");
    if (!more) return;
    more.replaceChildren();
    s.harmony.forEach((h, j) => {
      const li = document.createElement("li"), name = `Alongside ${j + 1}`;
      const sel = document.createElement("select");
      sel.setAttribute("aria-label", `${name}: its set`);
      for (const src of S.HARMONY_SOURCES) sel.append(new Option(SOURCE_WORDS[src], src));
      sel.value = h.source;
      sel.onchange = () => setHarmony(s.harmony.map((x, i) => (i === j ? { ...x, source: sel.value } : x)), `${name} offers ${SOURCE_WORDS[sel.value].toLowerCase()}`);
      const fl = document.createElement("label");
      fl.innerHTML = `<input type="checkbox" style="width:auto;min-height:0"> Follows the line`;
      const cb = fl.querySelector("input");
      cb.checked = h.follow;
      cb.onchange = () => setHarmony(s.harmony.map((x, i) => (i === j ? { ...x, follow: cb.checked } : x)), cb.checked ? `${name} follows the line: its places are steps above or below it` : `${name} plays its own notes`);
      const rm = document.createElement("button");
      rm.type = "button"; rm.textContent = "Remove"; rm.setAttribute("aria-label", `Remove ${name}`);
      rm.onclick = () => setHarmony(S.removeHarmony(s.harmony, j), `${name} removed`);
      const tag = document.createElement("span"); tag.textContent = name;
      li.append(tag, sel, fl, rm);
      more.append(li);
    });
    const add = id("addAlong");
    add.disabled = s.harmony.length >= S.HARMONY_MAX;
  }
  id("layout").onclick = () => {
    show("Ribbons", `<p>Show the ribbons you play, in the order that suits your gestures: which one sits under which finger, which one a slide crosses into. Hidden ribbons stay set; they come back as they were.</p>
      <ol id="lanes" class="lanes"></ol>
      <p><button type="button" id="asBuilt">All four, as built</button></p>
      <h3>Alongside the line</h3>
      <p>One or two more ribbons, after the others, add a note now and then while the line plays, without taking it over. One can offer its own notes, or follow the line: then its places are steps in its set above or below the line (a chord tone below, two above…), and a held finger moves with the line.</p>
      <ol id="alongside" class="lanes"></ol>
      <p><button type="button" id="addAlong">Add a ribbon alongside</button></p>
      <p class="hint">Kept with the session. The Cardenza and the FM-1 have the same choice of ribbons on their own keys (docs/SWOOP.md).</p>`);
    id("asBuilt").onclick = () => setLayout(S.DEFAULT_LAYOUT, "All four ribbons, as built");
    id("addAlong").onclick = () => setHarmony(S.addHarmony(s.harmony), "A ribbon alongside the line, after the others");
    drawLayout();
  };

  id("chart").onclick = () => {
    show("Changes", `<p>Write chord symbols, or open a MIDI file with chord markers (from ProgGenie or GloriArp). Each chord becomes a pad.</p>
      <textarea rows="3" aria-label="Chord symbols"></textarea>
      <p>${Object.keys(S.STARTERS).map((k) => `<button type="button" data-starter="${k}">${k}</button>`).join(" ")} <button type="button" id="open">Open a MIDI file…</button></p>
      <p id="msg" class="hint" role="status"></p><p><button type="button" id="go">Use these chords</button></p>`);
    const area = $("dialog textarea");
    area.value = S.chartText(chords);
    panel.querySelectorAll("[data-starter]").forEach((b) => (b.onclick = () => (area.value = S.STARTERS[b.dataset.starter])));
    id("open").onclick = async () => {
      try {
        const f = await (env.openFile ?? openFileHere)();
        if (!f) return;
        if (f.bytes.length > 5e6) throw new Error("Choose a MIDI file under 5 MB.");
        const { chords: found, skipped } = S.chordsFromMarkers(S.markersFromSmf(f.bytes));
        if (!found.length) throw new Error("No chord markers there. Write the chord symbols instead.");
        area.value = S.chartText(found);
        id("msg").textContent = `${found.length} pads from ${f.name.split(/[\\/]/).pop()}${skipped ? `, ${skipped} other markers left out` : ""}. Check them, then use them.`;
        warn.textContent = "";
      } catch (err) { warn.textContent = err.message; }
    };
    id("go").onclick = () => { try { const before = S.chartText(chords); loadChart(area.value); changed = true; dialog.close(); frame.confirm(`Now playing ${chords.length} pads: ${S.chartText(chords)}`, [{ label: "Undo", run: () => { loadChart(before); status(); } }]); } catch (err) { warn.textContent = err.message; } };
  };

  id("midi").onclick = () => {
    const host = env.out === "host";
    show("MPE out", `${host
      ? (midiOnly
        ? "<p>Swoop MIDI sends MPE on its MIDI output and has no sound of its own: put an instrument after it (Vane, Menagerie, any MPE synth), or route the track's MIDI to one.</p>"
        : "<p>Swoop sends MPE on its MIDI output: route the track's MIDI to another instrument (Vane, Menagerie, any MPE synth) to play it there. Its own sound keeps playing; turn its level down for silent control, or use Swoop MIDI, the MIDI-effect version.</p>")
      : `<p id="mstatus"></p><button type="button" id="connect">Use Web MIDI</button> <select id="ports" aria-label="MIDI output"></select>`}
      <p><label><input type="checkbox" id="padMidi" style="width:auto;min-height:0"> Send the pads too, and keep them in takes</label></p>
      <p class="hint">MPE's lower zone: master channel 1, a note on each of channels 2 to 16, bends of ±48 semitones. Each finger sends its own bend, brightness (CC74) and pressure: sideways motion brightens, a pen's pressure presses, a finger presses harder the further it bends. Fifteen fingers at most, pads included when they go out.</p>
      <p class="hint">Record before playing, then Finish and save the take: real time at 120 bpm, a millisecond a tick, the chords as markers.</p>`);
    id("padMidi").checked = s.includePads;
    id("padMidi").onchange = (e) => { releasePad(); s.includePads = e.target.checked; save(); status(); };
    if (host) return;
    const ports = id("ports"), connect = id("connect"), mstatus = id("mstatus");
    const refresh = () => {
      ports.replaceChildren(new Option("No live output", ""));
      for (const p of access?.outputs.values() ?? []) if (p.state === "connected") ports.add(new Option(p.name || p.id, p.id));
      ports.value = webOut?.id ?? ""; ports.hidden = !access; connect.hidden = !!access || !navigator.requestMIDIAccess;
      mstatus.textContent = webOut ? "Sending to " + webOut.name : access ? "Choose a MIDI destination." : navigator.requestMIDIAccess ? "Turn on Web MIDI to list destinations." : "This browser has no Web MIDI (Brave, Chrome and Edge have it). Record and save a take instead.";
    };
    ports.onchange = () => { panic(); webOut = access.outputs.get(ports.value) ?? null; if (webOut) mpe.setup("out-only"); refresh(); status(); };
    connect.onclick = async () => {
      try { access = await navigator.requestMIDIAccess(); access.onstatechange = () => { if (webOut?.state === "disconnected") { webOut = null; panic(); status(); } if (ports.isConnected) refresh(); }; refresh(); }
      catch (err) { warn.textContent = err.message; }
    };
    refresh();
  };

  id("help").onclick = () => show("How to play Swoop", `
    <p><b>Play between pitches.</b> Higher on a ribbon is higher in pitch. Each printed target holds still; between two targets your finger draws a continuous curve. Each ribbon has its own stability: at 0% there is no plateau, at 100% only the targets sound, with no glide or sideways bend.</p>
    <p><b>Follow the changes.</b> Tap a pad (or press its number). Guides favours thirds and sevenths, Penta offers five notes, Tensions colour tones such as ♯11 over major, and the last ribbon previews every tone of the next pad. A held finger glides to its nearest new target, then moves from there.</p>
    <p><b>Try a bendy enclosure.</b> Lower Guides to 55%. Tap Dm7, put a finger on F, slide right towards G♭, sweep left to E, settle back. Keep it down, add a finger on C, tap G7: F stays put while C falls to B. Tap Cmaj7: F falls to E.</p>
    <p><b>Sideways motion</b> bends from where you touched, by one or two semitones, and brightens. Choose "tone only" to brighten without bending. A pen's pressure presses.</p>
    <p><b>With the keyboard:</b> Tab to a ribbon, hold Space (or Enter) to sound its middle target, Up and Down glide to the next target, Left and Right bend, Escape lets go. Number keys 1 to 9 pick pads.</p>
    <p><b>Change a ribbon's set</b> with its heading: the suite's PCS ring, and the set's number (C = 1 … B = 2048).</p>
    <p><b>One line.</b> Fingers on the ribbons share one voice: the latest one down sounds, and when it lifts the line glides back to the one still held. That is how a line crosses from ribbon to ribbon. Choose "A note per finger" for every finger to sound.</p>
    <p><b>Ribbons…</b> shows only the ribbons you play (one, to focus on it) and puts them in the order that suits your gestures. It also adds one or two ribbons <b>alongside the line</b>, for a note now and then with it: their own notes, or following the line a step or more above or below it in their set.</p>
    <p><b>Latch</b> keeps a pad sounding until the next one or Stop; turn it off for chords that last while you hold. Stop also lets every finger go.</p>
    <p class="hint">Swoop ${S.VERSION} · the suite's chord dictionary and PCS ring · Menagerie's Hollow lead · MPE out. 12 equal steps for now.</p>`);

  // ── The session ──────────────────────────────────────────────────────────
  function snapshot() { return { ...s, chart: S.chartText(chords), edits: chords.map((c) => ({ ...c.edits })) }; }
  let saveTimer = 0;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      const snap = snapshot();
      if (env.store) try { env.store.setItem("swoop.session", JSON.stringify(snap)); } catch { /* storage full or refused */ }
      env.keep?.(snap);
    }, 150);
  }
  function restore(session) {
    if (!session || typeof session !== "object") return;
    s = fromSession(session);
    id("sound").value = s.sound; id("level").value = Math.round(s.level * 100);
    if (sound) { sound.post({ preset: presetFor(s.sound) }); env.level?.("lead", s.level); }
    id("lag").value = s.glide; id("bend").value = String(s.bend); latchShow(); modeShow(); lineShow(); panic(); arrange();
    ribbons.forEach((r, k) => { const inp = r.stab.querySelector("input"); inp.value = stabOf(k); inp.nextElementSibling.textContent = stabOf(k) + "%"; });
    try { loadChart(s.chart, s.edits); } catch { loadChart(DEFAULTS.chart); }
  }

  /** The host's chord track: a mask of held pitch classes and the lowest one. */
  function heard({ mask, bass }) {
    if (!s.follow) return;
    const c = S.chordFromHeld(mask, bass, detectChordFromPcs);
    if (!c || (live && live.symbol === c.symbol)) return;
    lead(c, null);
  }
  /** Another piece's chord leads now (from its notes, or its own word with what comes next). */
  function lead(c, next, from = null) {
    const same = live && S.sameChord(live, c);
    live = c; liveFrom = from;
    if (next) follower.planned(c, next); else follower.heard(c);
    if (same && !next) return;
    if (rec) rec.events.push([Math.round(performance.now() - rec.start), S.marker(c.symbol)]);
    releasePad(); select(index);
  }

  /**
   * A suite message from another piece (packages/protocol's SuiteMessage): a progression becomes Swoop's pads (with
   * Undo) and what the follower places chords in; a bar plan or a chord leads, as held notes do, with its next chord.
   */
  function suite(m) {
    const got = S.fromSuiteMessage(m, progressionChordText);
    if (!got) return false;
    const first = !suiteSeen;
    suiteSeen = true;
    if (!s.follow) { if (first) status(); return false; }
    const who = appName(got.from);
    if (got.progression) {
      const before = S.chartText(chords), was = shared;
      shared = got.progression;
      follower.adopt(shared);
      if (S.chartText(shared) !== before) {
        loadChart(S.chartText(shared)); changed = true;
        frame.arrival(`From ${who}: its progression, ${shared.length} chords · now Swoop's pads, followed while ${who} plays`, [{ label: "Undo", run: () => { shared = was; loadChart(before); status(); } }]);
      }
      status();
      return true;
    }
    lead(got.now, got.next, who);
    return true;
  }
  /** SysEx on the plugin's MIDI input: the suite's frames, put back together into messages. */
  function suiteFrame(bytes) { const m = frames.push(bytes instanceof Uint8Array ? bytes : Uint8Array.from(bytes)); return m ? suite(m) : false; }
  if (env.suiteBus && typeof BroadcastChannel !== "undefined") {
    try { new BroadcastChannel(env.suiteBus).onmessage = (e) => suite(e.data); } catch { /* no channel here */ }
  }

  // A copy another piece left for Swoop (Continue with… on the site, or in the suite library in a plugin or an app):
  // its chord markers become the pads.
  async function arrive(got = env.out === "host" ? null : receive("swoop")) {
    if (!got) return;
    try {
      const bytes = new Uint8Array(await got.file.arrayBuffer());
      const { chords: found, skipped } = S.chordsFromMarkers(S.markersFromSmf(bytes));
      if (!found.length) { frame.arrival(`From ${got.fromName}: ${got.name}. It has no chord markers for Swoop to follow; nothing changed here.`); return; }
      const before = S.chartText(chords);
      loadChart(S.chartText(found)); changed = true;
      frame.arrival(`From ${got.fromName}: ${got.name} · ${found.length} pads${skipped ? `, ${skipped} other markers left out` : ""}`, [{ label: "Undo", run: () => { loadChart(before); status(); } }]);
    } catch (err) { frame.arrival(`From ${got.fromName}: ${got.name}. Swoop couldn't read it (${err.message}); nothing changed here.`); }
  }

  /** The plugin's MIDI-effect version: no sound of its own, so no sound to choose or level to set. */
  function setMidiOnly(on) {
    midiOnly = !!on;
    id("sound").hidden = midiOnly;
    id("level").closest("label").hidden = midiOnly;
    const nm = document.querySelector(".mtf-head .nm");
    if (nm) nm.textContent = midiOnly ? "Swoop MIDI" : "Swoop";
    status();
  }

  // phones and tablets: sound starts on the first touch
  window.addEventListener("touchstart", () => start(), { passive: true, once: true });
  arrange();
  try { loadChart(s.chart, s.edits); } catch { loadChart(DEFAULTS.chart); }
  arrive();
  /** In a plugin or an app, once its session is in: offer what another piece left for Swoop in the suite library. */
  const checkArrivals = () => (env.handoffs ? arrivals("swoop", { library: env.handoffs, frame, take: (g) => arrive(g) }) : Promise.resolve([]));
  return { frame, restore, heard, suite, suiteFrame, checkArrivals, midiOnly: setMidiOnly, state: () => ({ ...snapshot(), index, live: live?.symbol ?? null, next: live ? follower.next()?.chord.symbol ?? null : null, nextFrom: live ? follower.next()?.source ?? null : null, held: held.size, sounding: sounding(), setupSent, midiOnly }), start, select: (i) => { live = null; select(i); soundPad(); }, panic };
}

/**
 * A kept session as this version reads it. Sessions from before 0.3.0's single sound (v 1: two sounds, two levels)
 * keep their ribbons' level; their sounds give way to the lead.
 */
export function fromSession(session) {
  const o = session && typeof session === "object" ? session : {};
  const level = typeof o.level === "number" ? o.level : typeof o.level?.lead === "number" ? o.level.lead : DEFAULTS.level;
  const out = { ...DEFAULTS, ...o, v: DEFAULTS.v, level: Math.max(0, Math.min(1, level)), sound: typeof o.sound === "string" ? o.sound : DEFAULTS.sound, layout: S.layout(o.layout),
    line: typeof o.line === "boolean" ? o.line : DEFAULTS.line, harmony: S.harmony(o.harmony) };
  delete out.sounds;
  return out;
}

function readStore(store) {
  try { const t = store?.getItem("swoop.session"); return t ? fromSession(JSON.parse(t)) : null; } catch { return null; }
}
function openFileHere() {
  const input = document.getElementById("file");
  return new Promise((ok) => {
    input.value = "";
    input.onchange = async () => { const f = input.files?.[0]; ok(f ? { name: f.name, bytes: new Uint8Array(await f.arrayBuffer()) } : null); };
    input.click();
  });
}

/** A suite app id as a musicker reads it ("proggenie" → "ProgGenie"). */
const APP_NAMES = { proggenie: "ProgGenie", gloriarp: "GloriArp", workspace: "the Workspace", consort: "Consort", arranger: "Consort", "chord-dictionary": "the Chord Dictionary", menagerie: "Menagerie", practice: "Practice", serpe: "Serpe" };
function appName(id) { return APP_NAMES[id] ?? (id ? String(id) : "another piece"); }
