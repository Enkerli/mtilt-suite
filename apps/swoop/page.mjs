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
// The ribbons and the chart are the suite's own parts (packages/ui: createRibbons, createChordPads). What is Swoop's
// goes in through their hooks: its colour pairs (`look`), its swoops (`backdrop`), the notes as the chord spells them
// (`names`) and its gesture, packages/swoop's, the same as its hardware's (`feel`).
// Returns { restore(session), heard({ mask, bass }), midiOnly(on), state() } for the shell, and for tests.
// midiOnly(true): the plugin's MIDI-effect version (Swoop MIDI), which has no sound of its own.
import * as S from "../../packages/swoop/src/index.js";
import { detectChordFromPcs, progressionChordText } from "@enkerli/theory";
import { Reassembler } from "@enkerli/protocol";
import { builtinSounds, SOUND_KINDS } from "../../packages/menagerie/src/sounds.js";
import { getEngine } from "../../packages/menagerie/src/engines/index.js";
import { makePreset } from "../../packages/menagerie/src/preset.js";
import { createPcsRing } from "../../packages/ui/components/pcs-ring.js";
import { createChordPads } from "../../packages/ui/components/chord-pads.js";
import { createRibbons } from "../../packages/ui/components/ribbons.js";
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
  line: true, harmony: S.DEFAULT_HARMONY, group: "",
});
// group: Swoop's Group in the plugin (LIBRARY_SPEC §8.5): when Cushion, Vane or Frankensax keeps a take in the same
// group, Swoop adds its part to it (plugins/swoop-dpf/core/SwoopTakes.hpp). Empty: Swoop joins no group's takes.
// line: the line's ribbons make one line, one voice (Alex, 2026-12-27: Swoop is mainly monophonic); off, every finger
// is its own note, as 0.3.0 played. harmony: up to two ribbons alongside the line (packages/swoop's harmony), whose
// fingers sound with it on occasion, free or following it by steps in their set.
// The ribbons' colours: Swoop 0.2's pairs, paper and ink. In the dark theme index.html swaps each pair.
const COLOURS = [["#c7c1ff", "#37286c"], ["#d7f58e", "#254b31"], ["#ffb39a", "#772923"], ["#a8def7", "#164572"]];
const LANE_WORDS = ["Guides", "Penta", "Tensions", "Next"];
// The ribbons alongside the line: quieter colours, so the line's four stay what the eye goes to.
const ALONG_COLOURS = [["#e6e1d6", "#3b362c"], ["#dde3e6", "#2e3a40"]];
const SOURCE_WORDS = { chord: "Chord tones", guides: "Guides", penta: "Penta", tensions: "Tensions", next: "Next chord" };

/**
 * Swoop's swoops, behind each ribbon's targets: 19 curves that meet at every target and swing out between them, to
 * one side and then the other. Only Swoop draws these.
 */
export function swoops(lane, layer) {
  const count = lane.vt.length;
  for (const [k, v] of Object.entries({ viewBox: "0 0 200 400", preserveAspectRatio: "none", fill: "none", stroke: "currentColor", "stroke-width": ".8", opacity: ".54" })) layer.setAttribute(k, v);
  for (let j = -9; j <= 9; j++) {
    let d = "";
    for (let b = 0; b <= count; b++) {
      const y = ((b - 0.5) * 400) / count, z = 400 / count, x = 100 + (j * 7 + 32) * (b % 2 ? 1 : -1);
      if (!b) d = "M100 " + y;
      d += ` C${x} ${y + z * 0.35} ${x} ${y + z * 0.65} 100 ${y + z}`;
    }
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    layer.append(path);
  }
}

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
  const board = id("board"), dialog = id("dialog"), panel = id("panel"), warn = id("warn");
  let s = { ...DEFAULTS, ...(readStore(env.store) ?? {}) };
  s.layout = S.layout(s.layout);
  s.harmony = S.harmony(s.harmony);
  let chords = [], index = 0, sets = [], live = null, surface = null, sound = null, starting = null, held = new Map(), chordVoices = [];
  let rec = null, take = null, takeSeconds = 0, webOut = null, access = null, setupSent = false, pending = [], changed = false, midiOnly = false;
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
    s.chart = S.chartText(chords); save();
    if (!shared) follower.adopt(chords);   // the host may play these changes: their order says what comes next
    select(0);
  }
  const pads = createChordPads(id("pads"), {
    label: "Chords",
    onChoose: (i) => { start(); live = null; select(i); soundPad(); },
    onRelease: () => { if (!s.latch) releasePad(); },
  });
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
    chordVoices = S.padNotes(c).map((n) => mpe.voice(n, { velocity: 65, pressure: 48, tag })).filter(Boolean);
  }
  function releasePad() { chordVoices.forEach((v) => v.off()); chordVoices = []; }

  // ── The ribbons ─────────────────────────────────────────────────────────
  // Ribbons 0–3 are the line's lanes (0 guides, 1 penta, 2 tensions, 3 next); 4 and 5 sit alongside the line.
  /** The ribbons on the board, left to right: the line's, in the musicker's order, then those alongside. */
  const onBoard = () => [...S.shownLanes(s.layout), ...s.harmony.map((_, j) => 4 + j)];
  const along = (k) => (k >= 4 ? s.harmony[k - 4] ?? null : null);
  const isFollow = (k) => !!along(k)?.follow;
  /** A ribbon's stability: a lane's, or a ribbon alongside's (a following one has only its steps: null, all hold). */
  const stabOf = (k) => (k < 4 ? s.stable[k] : isFollow(k) ? null : along(k)?.stable ?? 100);
  const ownerOf = (k) => (k === 3 || along(k)?.source === "next" ? nextChord() : current());

  // One gesture on a ribbon, as Swoop reads it: packages/swoop's model, which the hardware shares. Its targets run
  // from the top down, and a bend's reach is Swoop's own.
  function feel(g, lane) {
    const k = onBoard()[lane.k];
    if (isFollow(k)) return followed(g, lane, k);
    const notes = [...lane.vt].reverse(), n = notes.length;
    const out = S.gesture({
      y: (n - 1 - g.place + 0.5) / n, x: g.across, pen: g.pen, pressure: g.pressure,
      dx: g.keys ? g.side : g.dx / Math.min(90, g.width * 0.39),
    }, notes, lane.r.stability, +s.bend);
    return { base: out.base, pitch: out.note, timbre: out.bright, press: out.pressure };
  }
  /** A following ribbon's gesture: its place picks a step, and the note is the line's parallel in its set. */
  function followed(g, lane, k) {
    const step = lane.vt[Math.round(S.clamp(g.place, 0, lane.vt.length - 1))];
    return { base: step, pitch: S.followNote(linePitch ?? 67, sets[k], step), timbre: S.clamp(g.across), press: g.pen ? S.clamp(g.pressure) : 0.5 };
  }

  const full = () => status("All fifteen MPE channels are in use: lift a finger.");
  const inLine = (f) => s.line && f.k < 4;
  function onNote(e) {
    if (e.type === "off") {
      const f = held.get(e.id);
      f?.voice?.off();
      held.delete(e.id);
      if (f && inLine(f)) sing();
      return;
    }
    if (e.type === "on") { start(); held.set(e.id, { k: onBoard()[e.ribbon], at: ++touches, voice: null }); }
    const f = held.get(e.id);
    if (!f) return;
    // locked: only the targets sound, with no glide between them. A following ribbon glides with its line.
    f.out = { note: e.pitch, bright: e.timbre, pressure: e.press, locked: !isFollow(f.k) && stabOf(f.k) >= 100 };
    if (inLine(f)) { sing(); return; }
    if (f.out.note === null) { f.voice?.off(); f.voice = null; return; }   // a following ribbon with no note there
    if (!f.voice) f.voice = mpe.voice(f.out.note, { tag: "lead" });
    if (f.voice) f.voice.set(f.out.note, f.out.bright, f.out.pressure, f.out.locked);
    else full();
  }
  /**
   * The line: one voice for every finger on the line's ribbons. The latest finger down leads (packages/swoop's
   * lineLeader); the voice glides to it, and back to the one before when it lifts, with no new attack. The other
   * fingers' dots fade. Ribbons that follow the line move with it.
   */
  function sing() {
    const lead = S.lineLeader([...held.values()].filter(inLine));
    surface?.quiet([...held].filter(([, f]) => inLine(f) && f !== lead).map(([key]) => key));
    if (!lead) { lineVoice?.off(); lineVoice = null; return; }
    const o = lead.out;
    if (!lineVoice) lineVoice = mpe.voice(o.note, { tag: "lead" });
    if (!lineVoice) { full(); return; }
    lineVoice.set(o.note, o.bright, o.pressure, o.locked);
    if (linePitch === o.note) return;
    linePitch = o.note;
    onBoard().forEach((k, i) => { if (isFollow(k)) surface?.refresh(i); });
  }

  const laneName = (k) => (k >= 4 ? `Alongside ${k - 3}` : k === 0 ? (s.full ? "Chord" : "Guides") : LANE_WORDS[k]);
  const laneTitle = (k) => {
    const h = along(k);
    if (h) return `+ ${h.source === "next" ? `Next: ${nextChord().symbol}` : SOURCE_WORDS[h.source]}${h.follow ? ", following" : ""}`;
    return k === 3 ? (live && !follower.next() ? "Next (listening)" : `Next: ${nextChord().symbol}`) : laneName(k);
  };
  /** A ribbon's set for the pad (live: the host's chord). */
  function maskFor(k, all, at, next) {
    if (k < 4) return k === 3 && live ? next.masks.chord : S.laneMask(all, at, k, { full: s.full });
    const h = along(k);
    if (!h) return 0;
    return h.source === "next" && live ? next.masks.chord : S.harmonyMask(all, at, h.source);
  }
  /** The ribbons on the board over the chord that leads: a line's lane, a free ribbon alongside, or one that follows. */
  const lanes = () => onBoard().map((k) => {
    const owner = ownerOf(k), [bg, fg] = [...COLOURS, ...ALONG_COLOURS][k], members = S.bits(sets[k]).map((p) => S.spell(owner, p)).join(", ");
    const base = { name: laneTitle(k), tag: `PCS ${sets[k]} ↗`, stability: stabOf(k), look: { bg, fg }, aside: k >= 4 };
    if (isFollow(k)) {
      return {
        ...base, targets: [...S.FOLLOW_STEPS].reverse(), words: `steps from the line in set ${sets[k]}, ${members}`,
        names: (step) => [S.stepText(step), step > 0 ? "above" : "below"],
      };
    }
    const notes = S.laneNotes(sets[k]);
    return {
      ...base, words: `set ${sets[k]}, ${members}`,
      set: { pcs: S.bits(sets[k]), tonic: owner.root }, low: notes.at(-1), high: notes[0],
      guides: S.bits(owner.masks.guides), names: (p) => [S.spell(owner, p), S.degreeOf(owner, p)],
    };
  });
  function drawRibbons() {
    if (surface) { surface.update({ ribbons: lanes() }); return; }
    // glide 0: Swoop's own glide (MpeOut) smooths what goes to the sound and out
    surface = createRibbons(board, {
      label: "Ribbons", ribbons: lanes(), bend: +s.bend, glide: 0, backdrop: swoops, feel, onNote,
      onStability: (i, v) => {
        const k = onBoard()[i];
        if (k < 4) s.stable = s.stable.map((x, j) => (j === k ? v : x));
        else s.harmony = s.harmony.map((h, j) => (j === k - 4 ? { ...h, stable: v } : h));
        save();
      },
      onHead: (i) => editSet(onBoard()[i]),
    });
  }

  function select(i) {
    if (!live) index = i;
    const next = nextChord(), host = id("hostChord");
    // while another piece leads, its chord's place in the chart shows on that pad
    pads.update({ chords: chords.map((x) => (live && S.sameChord(x, live) ? { symbol: x.symbol, detail: "playing now" } : x.symbol)), value: live ? null : index });
    host.hidden = !live;
    host.textContent = live ? `${live.symbol} from ${liveFrom ?? "the host"}` : "";
    const all = live ? [live] : chords;
    const at = live ? 0 : index;
    sets = [0, 1, 2, 3, 4, 5].map((k) => maskFor(k, all, at, next));
    drawRibbons();
    status();
  }

  function panic() { releasePad(); surface?.release(); lineVoice?.off(); lineVoice = null; }

  // ── The frame's head and status row: what is open, where sound and MIDI go, what leads the chords ──────
  function status(note) {
    const name = builtinSounds().find((x) => x.id === s.sound)?.name ?? "";
    const host = env.out === "host";
    const mpeOut = host ? "MPE on the host's MIDI output" : webOut ? `MPE to ${webOut.name}` : null;
    frame.setCurrent({ label: live ? `${live.symbol} (from ${liveFrom ?? "the host"})` : S.chartText(chords), detail: live ? "" : `pad ${index + 1} of ${chords.length}`, changed });
    frame.setStatus({
      input: { text: live ? `Your fingers and keys · chords from ${liveFrom ? liveFrom : "the host's track"} (${live.symbol}; ${nextWhy()})` : (env.hostChords || suiteSeen) && s.follow ? `Your fingers and keys · the chart until ${env.hostChords ? "the host's track holds a chord" : "another piece sends its chords"}` : "Your fingers and keys · chords from the chart", on: held.size > 0 },
      output: { text: (midiOnly ? `No sound of its own · ${mpeOut}${s.includePads ? ", pads too" : ""}` : `${host ? "Host 1–2" : "This browser's audio"}: ${name} on the ribbons and the pads${sounding() ? "" : " (touch to start)"}${mpeOut ? " · " + mpeOut + (s.includePads ? ", pads too" : "") : ""}`)
        + (host ? (s.group ? ` · joins ${s.group}'s group takes` : " · no Group: joins no group takes") : ""), open: () => id("midi").click() },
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
  id("bend").value = String(s.bend); id("bend").onchange = (e) => { s.bend = +e.target.value; surface.update({ bend: s.bend }); save(); };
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
    if (surface) { surface.release(); drawRibbons(); }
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
    panic(); s.harmony = S.harmony(h); select(index); arrange(); save(); drawLayout();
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
    more.replaceChildren();
    s.harmony.forEach((h, j) => {
      const li = document.createElement("li"), name = `Alongside ${j + 1}`, change = (x) => s.harmony.map((y, i) => (i === j ? { ...y, ...x } : y));
      const sel = document.createElement("select");
      sel.setAttribute("aria-label", `${name}: its set`);
      for (const src of S.HARMONY_SOURCES) sel.append(new Option(SOURCE_WORDS[src], src));
      sel.value = h.source;
      sel.onchange = () => setHarmony(change({ source: sel.value }), `${name} offers ${SOURCE_WORDS[sel.value].toLowerCase()}`);
      const fl = document.createElement("label");
      fl.innerHTML = `<input type="checkbox" style="width:auto;min-height:0"> Follows the line`;
      const cb = fl.querySelector("input");
      cb.setAttribute("aria-label", `${name} follows the line`);
      cb.checked = h.follow;
      cb.onchange = () => setHarmony(change({ follow: cb.checked }), cb.checked ? `${name} follows the line: its places are steps above or below it` : `${name} plays its own notes`);
      const rm = document.createElement("button");
      rm.type = "button"; rm.textContent = "Remove"; rm.setAttribute("aria-label", `Remove ${name}`);
      rm.onclick = () => { setHarmony(S.removeHarmony(s.harmony, j), `${name} removed`); id("addAlong").focus(); };
      const tag = document.createElement("span"); tag.textContent = name;
      li.append(tag, sel, fl, rm);
      more.append(li);
    });
    id("addAlong").disabled = s.harmony.length >= S.HARMONY_MAX;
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
      ${host ? `<p><label>Group <input id="group" class="es-control" type="text" maxlength="40" autocomplete="off" spellcheck="false" placeholder="No group"></label></p>
      <p class="hint">When Cushion, Vane or Frankensax keeps a take in this group, Swoop adds its part to it: its MPE as it went out${midiOnly ? "" : ", its sound"} and its session. Use the same name as theirs (Horns and horns meet). Empty: Swoop joins no group's takes.</p>` : ""}
      <p class="hint">MPE's lower zone: master channel 1, a note on each of channels 2 to 16, bends of ±48 semitones. Each finger sends its own bend, brightness (CC74) and pressure: sideways motion brightens, a pen's pressure presses, a finger presses harder the further it bends. Fifteen fingers at most, pads included when they go out.</p>
      <p class="hint">Record before playing, then Finish and save the take: real time at 120 bpm, a millisecond a tick, the chords as markers.</p>`);
    id("padMidi").checked = s.includePads;
    id("padMidi").onchange = (e) => { releasePad(); s.includePads = e.target.checked; save(); status(); };
    if (host) {
      const g = id("group");
      g.value = s.group;
      g.onchange = () => {
        s.group = groupName(g.value); g.value = s.group; save(); status();
        frame.confirm(s.group ? `Swoop now adds its part to takes kept in the group ${s.group}` : "Swoop joins no group's takes now");
      };
      return;
    }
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
    <p><b>With the keyboard:</b> Tab to a ribbon, Up and Down choose a target, hold Space (or Enter) to sound it. While it sounds, Up and Down glide to the next target and Left and Right bend, Escape lets go. Number keys 1 to 9 pick pads.</p>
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
    panic();
    s = fromSession(session);
    id("sound").value = s.sound; id("level").value = Math.round(s.level * 100);
    if (sound) { sound.post({ preset: presetFor(s.sound) }); env.level?.("lead", s.level); }
    id("lag").value = s.glide; id("bend").value = String(s.bend); latchShow(); modeShow(); lineShow();
    surface.update({ bend: +s.bend });
    try { loadChart(s.chart, s.edits); } catch { loadChart(DEFAULTS.chart); }
    arrange();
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
  /** The plugin added Swoop's part to a group take (swoopTakeAnswered). */
  function answered({ take: folder, group, lanes } = {}) {
    const what = Array.isArray(lanes) && lanes.includes("audio") ? "notes and sound" : "notes";
    frame.confirm(`Added Swoop's ${what} to ${group ? "the " + group + " group's take" : "a group take"}${folder ? ", " + folder : ""}`);
  }

  return { frame, restore, heard, suite, suiteFrame, checkArrivals, answered, midiOnly: setMidiOnly, state: () => ({ ...snapshot(), index, live: live?.symbol ?? null, next: live ? follower.next()?.chord.symbol ?? null : null, nextFrom: live ? follower.next()?.source ?? null : null, held: held.size, sounding: sounding(), setupSent, midiOnly }), start, select: (i) => { live = null; select(i); soundPad(); }, panic };
}

/**
 * A kept session as this version reads it. Sessions from before 0.3.0's single sound (v 1: two sounds, two levels)
 * keep their ribbons' level; their sounds give way to the lead.
 */
export function fromSession(session) {
  const o = session && typeof session === "object" ? session : {};
  const level = typeof o.level === "number" ? o.level : typeof o.level?.lead === "number" ? o.level.lead : DEFAULTS.level;
  const out = { ...DEFAULTS, ...o, v: DEFAULTS.v, level: Math.max(0, Math.min(1, level)), sound: typeof o.sound === "string" ? o.sound : DEFAULTS.sound, layout: S.layout(o.layout),
    line: typeof o.line === "boolean" ? o.line : DEFAULTS.line, harmony: S.harmony(o.harmony), group: groupName(o.group) };
  delete out.sounds;
  return out;
}

/** A Group as typed: trimmed, spaces gathered, 40 characters at most ("" for none). */
export function groupName(g) {
  return typeof g === "string" ? g.replace(/\s+/g, " ").trim().slice(0, 40) : "";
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
