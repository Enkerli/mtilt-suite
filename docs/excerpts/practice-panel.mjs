// Practise with a partner: the Take Player's practice space, on the page (the pure part is practice.mjs; why it
// looks the way it does is docs/PRACTICE.md). The same panel runs in the Take Player plugin and app
// (plugins/takeplayer-dpf/page/main.mjs, notes coming in from the host or the app's MIDI inputs) and in the
// excerpts lab page in a browser (lab.html: Web MIDI, where the browser has it). The computer keyboard plays
// too, everywhere.
//
// What the musicker sees: a grid with the line, a tempo slider, Start, and two ways to play: Play along (the
// line loops; after each pass their notes sit on the grid beside it) and Trade turns (they play a bar or two,
// the partner answers from what they played). Beat and Scale snapping are separate toggles. Nothing is scored:
// notes of their own are marked, not corrected, and a tap keeps one in the line. At most one quiet hint a pass,
// only for something that keeps happening. When they keep making the same change, the line takes it on.
//
// The clock is the page's audio clock (AudioContext.currentTime). A note coming in is placed on it from its own
// time stamp (performance clock), less the output latency, since the musicker plays to what they hear.
import {
  starterLine, STARTERS, lineFromTake, loopBeats, snapNotes, comparePass, nextHint, adoptions, adopt, keepNote,
  answer, placeOf, practiceSmf,
} from "./practice.mjs";

const NOTE_NAMES = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
const noteName = (p) => `${NOTE_NAMES[((p % 12) + 12) % 12]}${Math.floor(p / 12) - 1}`;
const KIT = { 35: "Kick", 36: "Kick", 37: "Rim", 38: "Snare", 39: "Clap", 40: "Snare", 41: "Low tom", 42: "Hat", 43: "Low tom", 44: "Pedal hat", 45: "Mid tom", 46: "Open hat", 47: "Mid tom", 48: "High tom", 49: "Crash", 50: "High tom", 51: "Ride" };
const kitName = (p) => KIT[p] || `Drum ${p}`;
const DIVISIONS = [["0.25", "sixteenths"], ["0.5", "eighths"], ["0.3333333333", "triplet eighths"], ["1", "beats"]];
const KEYS = "awsedftgyhujkolp;";   // the computer keyboard, from C: white keys on the home row, black above

function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") e.className = v; else if (k === "text") e.textContent = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (v === true) e.setAttribute(k, ""); else if (v !== false && v != null) e.setAttribute(k, v);
  }
  for (const c of kids) if (c != null) e.append(c);
  return e;
}

/** The panel's styles, once per page (the lab page's .lab rules give the buttons and fields their look). */
function addStyles() {
  if (document.getElementById("pr-styles")) return;
  const s = el("style", { id: "pr-styles" });
  s.textContent = `
.pr { background: var(--raised); border: 1px solid var(--border); border-radius: 12px; padding: 12px 14px; margin: 14px 0; }
.pr h2 { margin-top: 2px; }
.pr .row { display: flex; flex-wrap: wrap; gap: 8px 14px; align-items: center; margin: 8px 0; }
.pr fieldset { border: 0; margin: 0; padding: 0; display: inline-flex; gap: 6px; align-items: center; }
.pr legend { float: left; margin-right: 6px; font-size: 13px; color: var(--ink2); }
.pr label { font-size: 13px; color: var(--ink2); display: inline-flex; gap: 6px; align-items: center; }
.pr input[type=range] { width: 160px; accent-color: var(--accent); }
.pr input[type=checkbox], .pr input[type=radio] { width: 18px; height: 18px; accent-color: var(--accent); }
.pr output { font: 600 14px var(--mono); color: var(--ink); min-width: 3.5ch; }
.pr-grid { width: 100%; height: 260px; display: block; border-radius: 10px; background: var(--vp-plot); border: 1px solid var(--border); touch-action: manipulation; cursor: default; }
.pr-say { min-height: 1.4em; color: var(--ink); font-size: 14px; margin: 6px 0; }
.pr-hint { color: var(--ink2); font-size: 14px; margin: 2px 0 6px; }
.pr-lean { display: inline-grid; grid-template-columns: auto 160px auto; gap: 6px; align-items: center; font-size: 12px; color: var(--muted); }
.pr details { margin-top: 6px; }
.pr summary { cursor: pointer; font-size: 13px; color: var(--ink2); }
.pr .pr-key { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; color: var(--muted); }
.pr .pr-sw { display: inline-block; width: 18px; height: 10px; border-radius: 3px; }
`;
  document.head.append(s);
}

/**
 * Mounts the panel in `root`. getTake(): the take that is open, as player.js holds it ({ title, midi }), or
 * null. keepTake(bytes, { title, parts }): keeps the practice as a take (the plugin: in the library; the lab
 * page: a download). Returns { heard(events), source(name) }: heard takes notes coming in from outside
 * ([{ ms, status, d1, d2 }], ms on the page's performance clock); source names where they come from.
 */
export function mountPractice(root, { getTake = () => null, keepTake = null, store = globalThis.localStorage } = {}) {
  addStyles();
  const saved = (() => { try { return JSON.parse(store?.getItem("tp-practice") || "{}"); } catch { return {}; } })();
  const keep = () => { try { store?.setItem("tp-practice", JSON.stringify(settings)); } catch {} };
  const settings = {
    source: "melody", bpm: 84, click: true, hearLine: true, mode: "along", turnBars: 1, lean: 35,
    beat: false, division: "0.5", scale: false, hints: true, follow: true, hearMine: true, offsetMs: 0, ...saved,
  };

  // ── The panel ──
  const $ = {};
  const id = (k) => `pr-${k}`;
  const select = (k, label, options, value) => {
    $[k] = el("select", { id: id(k) }, ...options.map(([v, t]) => el("option", { value: v, text: t })));
    $[k].value = String(value);
    return el("label", {}, label, $[k]);
  };
  const check = (k, label, on, title = null) => {
    $[k] = el("input", { type: "checkbox", id: id(k) });
    $[k].checked = !!on;
    return el("label", title ? { title } : {}, $[k], label);
  };
  $.start = el("button", { type: "button", class: "primary", id: id("start"), text: "Start" });
  $.bpm = el("input", { type: "range", min: "40", max: "200", step: "1", id: id("bpm"), "aria-describedby": id("bpm-out") });
  $.bpm.value = String(settings.bpm);
  $.bpmOut = el("output", { id: id("bpm-out"), for: id("bpm"), text: String(settings.bpm) });
  $.along = el("input", { type: "radio", name: "pr-mode", value: "along" });
  $.trade = el("input", { type: "radio", name: "pr-mode", value: "trade" });
  ($[settings.mode === "trade" ? "trade" : "along"]).checked = true;
  $.lean = el("input", { type: "range", min: "0", max: "100", step: "1", id: id("lean"), "aria-label": "How far the partner goes from what you played: echo, answer, wander" });
  $.lean.value = String(settings.lean);
  $.grid = el("canvas", { class: "pr-grid", id: id("grid"), role: "img", "aria-label": "The line on a grid" });
  $.say = el("p", { class: "pr-say", id: id("say"), role: "status" });
  $.hint = el("p", { class: "pr-hint", id: id("hint"), "aria-live": "polite" });
  $.keepMine = el("button", { type: "button", id: id("keep-mine"), text: "Keep my own notes from the last pass", disabled: true });
  $.undo = el("button", { type: "button", id: id("undo"), text: "Undo the last change to the line", disabled: true });
  $.reset = el("button", { type: "button", id: id("reset"), text: "Back to the starting line" });
  $.keep = el("button", { type: "button", id: id("keep"), text: keepTake ? "Keep this practice as a take" : "Download this practice (.mid)", disabled: true });
  $.input = el("p", { class: "lab-hint", id: id("input") });
  $.offset = el("input", { type: "range", min: "-150", max: "150", step: "5", id: id("offset"), "aria-describedby": id("offset-out") });
  $.offset.value = String(settings.offsetMs);
  $.offsetOut = el("output", { id: id("offset-out"), for: id("offset"), text: `${settings.offsetMs} ms` });

  const sources = [["take", "The take that's open"], ...STARTERS.map((s) => [s.id, s.title])];
  const panel = el("section", { class: "pr lab", "aria-labelledby": id("h") },
    el("h2", { id: id("h"), text: "Practise" }),
    el("p", { class: "lab-hint", text: "Play along with a line, a bass line, a comping pattern or a groove, or trade turns with a partner that answers what you play. Nothing is scored: notes of your own are marked, not corrected, and you can keep any of them in the line." }),
    el("div", { class: "row" }, select("source", "Start from", sources, settings.source), $.start,
      el("label", {}, "Tempo", $.bpm, $.bpmOut), check("click", "Click", settings.click), check("hearLine", "Hear the line", settings.hearLine)),
    el("div", { class: "row" },
      el("fieldset", {}, el("legend", { text: "Play" }), el("label", {}, $.along, "Along with the line"), el("label", {}, $.trade, "Trading turns with a partner")),
      select("turnBars", "Turns of", [["1", "1 bar"], ["2", "2 bars"], ["4", "4 bars"]], settings.turnBars),
      el("span", { class: "pr-lean", id: id("lean-wrap") }, el("span", { text: "Echo" }), $.lean, el("span", { text: "Wander" }))),
    el("div", { class: "row" },
      check("beat", "Snap to the beat", settings.beat, "Snaps the time of what you play to the grid, for what's marked and kept (what you played stays whole too)"),
      select("division", "in", DIVISIONS, settings.division),
      check("scale", "Snap to the scale of each chord", settings.scale, "Snaps each note into the scale that goes with the chord under it"),
      check("hints", "Hints", settings.hints), check("follow", "Let the line follow my changes", settings.follow)),
    $.grid,
    el("div", { class: "row", "aria-hidden": "true" },
      el("span", { class: "pr-key" }, el("span", { class: "pr-sw", style: "background: color-mix(in srgb, var(--vp-note) 40%, transparent)" }), "the line"),
      el("span", { class: "pr-key" }, el("span", { class: "pr-sw", style: "border: 2px solid var(--vp-note2)" }), "what you played"),
      el("span", { class: "pr-key" }, "◆ a note of your own (tap to keep it)"),
      el("span", { class: "pr-key" }, el("span", { class: "pr-sw", style: "background: color-mix(in srgb, var(--accent) 55%, transparent)" }), "the partner")),
    $.say, $.hint,
    el("div", { class: "row" }, $.keepMine, $.undo, $.reset, $.keep),
    $.input,
    el("details", {}, el("summary", { text: "Timing and sound" }),
      el("div", { class: "row" }, el("label", {}, "If your notes sit late or early on the grid, move this", $.offset, $.offsetOut),
        check("hearMine", "Sound the notes I play here (off when your instrument makes its own sound)", settings.hearMine))),
  );
  root.append(panel);

  // ── State ──
  let line = null, start = null;           // the line now, and as it started
  const undo = [];
  let history = [], playedPasses = [];     // comparePass results and what was compared, per round, oldest first
  let lastRound = null;                    // { compared, notes, marks } of the round just ended, for the grid
  let partner = [];                        // the partner's notes in the current or coming turn: [{ start (absolute beats) … }]
  let session = [];                        // every round: { at, line, you, partner } in absolute beats
  let ctx = null, master = null, t0 = 0, timer = null, until = 0, roundNow = -1, running = false, countIn = 0;
  const open = new Map();                  // notes held now: pitch → { start (absolute beats), vel }
  let heardNow = [];                       // this round's notes: { start (absolute), len, pitch, vel }
  const answered = new Set();
  let inputs = new Set(), octave = 4;

  function loadLine() {
    if (settings.source === "take") {
      const t = getTake();
      const midi = t?.midi;
      if (!midi?.notes?.length) {
        line = starterLine("melody");
        $.say.textContent = "The take that's open has no notes to practise with, so here is a short melody instead.";
      } else {
        const lane = globalThis.EnkerliChords?.chordLane?.(midi);
        const drums = midi.notes.every((n) => n.ch === 9);
        line = lineFromTake(midi.notes, { bpm: midi.bpm, beatsPerBar: midi.meter?.numerator || 4, bars: 4, part: midi.parts?.length ? 0 : null, chordSpans: lane?.spans || [], drums, title: t.title || "The take" })
          || starterLine("melody");
        if (midi.bpm > 0) { settings.bpm = clampBpm(Math.round(midi.bpm)); $.bpm.value = String(settings.bpm); $.bpmOut.textContent = String(settings.bpm); }
      }
    } else line = starterLine(settings.source);
    start = line;
    undo.length = 0;
    history = []; playedPasses = []; lastRound = null; partner = []; session = [];
    refresh();
  }
  const clampBpm = (v) => Math.max(40, Math.min(200, v));

  // ── Sound: a soft guide voice for the line, a brighter one for the partner, a plain one for the musicker ──
  function audio() {
    if (ctx) return ctx;
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.6;
    master.connect(ctx.destination);
    return ctx;
  }
  function tone(at, pitch, len, vel, voice) {
    if (!ctx) return;
    const f = 440 * 2 ** ((pitch - 69) / 12), g = ctx.createGain(), o = ctx.createOscillator(), lp = ctx.createBiquadFilter();
    o.type = voice === "partner" ? "sawtooth" : voice === "line" ? "triangle" : "square";
    o.frequency.value = f;
    lp.type = "lowpass";
    lp.frequency.value = voice === "partner" ? 2200 : voice === "line" ? 1600 : 1200;
    const peak = (voice === "line" ? 0.12 : 0.16) * (vel / 127) + 0.02, end = at + Math.max(0.08, len);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(peak, at + 0.008);
    g.gain.setTargetAtTime(peak * 0.5, at + 0.01, 0.15);
    g.gain.setTargetAtTime(0, end, 0.06);
    o.connect(lp).connect(g).connect(master);
    o.start(at);
    o.stop(end + 0.4);
  }
  let noise = null;
  function drum(at, pitch, vel) {
    if (!ctx) return;
    const v = 0.25 + 0.5 * (vel / 127), g = ctx.createGain();
    g.connect(master);
    if (pitch <= 36 || pitch === 41 || pitch === 43 || pitch === 45 || pitch === 47 || pitch === 48 || pitch === 50) {
      const o = ctx.createOscillator(), hi = pitch <= 36 ? 140 : 120 + (pitch - 40) * 12, lo = pitch <= 36 ? 42 : hi / 2;
      o.frequency.setValueAtTime(hi, at);
      o.frequency.exponentialRampToValueAtTime(lo, at + 0.12);
      g.gain.setValueAtTime(v, at);
      g.gain.exponentialRampToValueAtTime(0.001, at + 0.35);
      o.connect(g); o.start(at); o.stop(at + 0.4);
      return;
    }
    if (!noise) {
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter();
    src.buffer = noise;
    const hat = pitch === 42 || pitch === 44 || pitch === 46 || pitch >= 49;
    f.type = hat ? "highpass" : "bandpass";
    f.frequency.value = hat ? 7000 : 1800;
    const dur = pitch === 46 || pitch >= 49 ? 0.35 : hat ? 0.06 : 0.18;
    g.gain.setValueAtTime(v * (hat ? 0.5 : 0.9), at);
    g.gain.exponentialRampToValueAtTime(0.001, at + dur);
    src.connect(f).connect(g); src.start(at); src.stop(at + dur + 0.05);
  }
  function play(at, n, voice) {
    if (line.kind === "groove") drum(at, n.pitch, n.vel || 90);
    else tone(at, n.pitch, n.len * spb(), n.vel || 90, voice);
  }
  function click(at, strong) {
    if (!ctx || !settings.click) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = strong ? 1600 : 1100;
    g.gain.setValueAtTime(strong ? 0.08 : 0.05, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.04);
    o.connect(g).connect(master); o.start(at); o.stop(at + 0.05);
  }

  // ── The clock ──
  const spb = () => 60 / settings.bpm;
  const beatAt = (t) => (t - t0) / spb();
  const timeOf = (b) => t0 + b * spb();
  const L = () => loopBeats(line);
  const turnBeats = () => Math.min(L(), settings.turnBars * line.beatsPerBar);
  // A round: one time round the loop when playing along; your turn and the partner's when trading.
  const roundBeats = () => (settings.mode === "trade" ? 2 * turnBeats() : L());
  const roundOf = (b) => Math.floor(b / roundBeats());
  // In a trade, is beat b (absolute) in the partner's turn?
  const partnersTurn = (b) => settings.mode === "trade" && Math.floor(b / turnBeats()) % 2 === 1;

  function begin() {
    if (!audio()) { $.say.textContent = "This page can't make sound, so practice can't start here."; return; }
    ctx.resume?.();
    running = true;
    countIn = line.beatsPerBar;
    t0 = ctx.currentTime + 0.15 + countIn * spb();
    until = -countIn;
    roundNow = -1;
    heardNow = []; partner = []; answered.clear(); open.clear();
    $.start.textContent = "Stop";
    $.say.textContent = settings.mode === "trade"
      ? `One bar to count in, then your turn. The partner answers after ${settings.turnBars === 1 ? "each bar" : `every ${settings.turnBars} bars`} you play.`
      : "One bar to count in, then the line loops. Play along whenever you like.";
    $.hint.textContent = "";
    startWebMidi();
    timer = setInterval(tick, 25);
    tick();
    draw();
  }
  function end() {
    running = false;
    clearInterval(timer);
    timer = null;
    if (roundNow >= 0) finishRound(roundNow);
    $.start.textContent = "Start";
    $.keep.disabled = !session.length;
    draw();
  }

  function tick() {
    if (!running) return;
    const now = ctx.currentTime, b = beatAt(now), ahead = beatAt(now + 0.12);
    // Clicks: the count-in always; then on every beat while Click is on.
    for (let k = Math.ceil(until - 1e-9); k < ahead; k++) {
      if (k < until - 1e-9) continue;
      if (k < 0) clickCountIn(timeOf(k), (k + countIn) % line.beatsPerBar === 0);
      else click(timeOf(k), k % line.beatsPerBar === 0);
    }
    // The line, and the partner's turns.
    if (ahead > 0) {
      const from = Math.max(0, until), to = ahead;
      for (let r = Math.floor(from / L()); r * L() < to; r++) {
        for (const n of line.notes) {
          const at = r * L() + n.start;
          if (at < from - 1e-9 || at >= to - 1e-9) continue;
          if (partnersTurn(at)) continue;
          if (settings.hearLine && settings.mode === "along") play(timeOf(at), n, "line");
          else if (settings.hearLine && settings.mode === "trade") play(timeOf(at), { ...n, vel: Math.round((n.vel || 90) * 0.6) }, "line");
        }
      }
      if (settings.mode === "trade") {
        // The partner answers each of your turns, once, just before its own turn starts.
        for (let k = Math.floor(from / turnBeats()); k * turnBeats() < to; k++) {
          if (k % 2 !== 1 || answered.has(k)) continue;
          answered.add(k);
          makeAnswer(k);
        }
        for (const n of partner) if (n.start >= from - 1e-9 && n.start < to - 1e-9) play(timeOf(n.start), n, "partner");
      }
    }
    until = ahead;
    // Rounds: when one ends, look at it.
    if (b >= 0) {
      const r = roundOf(b);
      if (r !== roundNow) { if (roundNow >= 0) finishRound(roundNow); roundNow = r; heardNow = heardNow.filter((n) => roundOf(n.start) >= r); }
    }
    draw();
  }
  function clickCountIn(at, strong) {
    const was = settings.click;
    settings.click = true;
    click(at, strong);
    settings.click = was;
  }

  /** The partner's answer to your turn k - 1, played in turn k (absolute beats). */
  function makeAnswer(k) {
    const tb = turnBeats(), yourStart = (k - 1) * tb, theirStart = k * tb;
    const mine = snapLoop(heardNow.filter((n) => n.start >= yourStart - 0.15 && n.start < theirStart - 0.05));
    const a = answer(mine, line, { lean: settings.lean / 100, from: yourStart % L(), to: theirStart % L(), turn: tb, seed: 1 + k + session.length * 31 });
    partner = a.map((n) => ({ ...n, start: n.start - (theirStart % L()) + theirStart }));
  }

  // ── What the musicker plays ──
  // Notes placed on the loop (beats from its start), then snapped as the toggles say.
  const onLoop = (b) => ((b % L()) + L()) % L();
  const snapLoop = (notes) => snapNotes(notes.map((n) => ({ ...n, start: onLoop(n.start) })),
    { beat: settings.beat ? Number(settings.division) : 0, scale: settings.scale, chords: line.chords, kind: line.kind })
    .map((n) => ({ ...n, start: onLoop(n.start) }));

  function noteOn(pitch, vel, t) {
    if (!running) return;
    const b = beatAt(t);
    if (b < -0.5) return;                                  // during the count-in: heard, not kept
    open.set(pitch, { start: Math.max(0, b), vel });
  }
  function noteOff(pitch, t) {
    const o = open.get(pitch);
    if (!o) return;
    open.delete(pitch);
    heardNow.push({ start: o.start, len: Math.max(0.05, beatAt(t) - o.start), pitch, vel: o.vel });
  }
  /** Where a time stamp (performance clock, ms) falls on the audio clock, less what the musicker hears late. */
  function audioTime(ms) {
    if (!ctx) return 0;
    const ts = ctx.getOutputTimestamp?.();
    const ctxNow = ts && ts.performanceTime ? ts.contextTime + (ms - ts.performanceTime) / 1000 : ctx.currentTime - (performance.now() - ms) / 1000;
    return ctxNow - (ctx.outputLatency || 0) - (settings.offsetMs || 0) / 1000;
  }
  function message(ms, status, d1, d2, from) {
    const kind = status & 0xf0;
    const t = audioTime(ms);
    if (kind === 0x90 && d2 > 0) {
      noteOn(d1, d2, t);
      if (from !== "host" && settings.hearMine && ctx && running) {
        if (line.kind === "groove") drum(ctx.currentTime, d1, d2); else tone(ctx.currentTime, d1, 0.3, d2, "mine");
      }
    } else if (kind === 0x80 || kind === 0x90) noteOff(d1, t);
    if (!inputs.has(from)) { inputs.add(from); showInputs(); }
  }

  // Web MIDI, where the browser has it (Brave, Chrome, Edge; not WKWebView, where the shell sends the notes).
  let midiAsked = false;
  function startWebMidi() {
    if (midiAsked || !navigator.requestMIDIAccess) return;
    midiAsked = true;
    navigator.requestMIDIAccess().then((acc) => {
      const hook = () => {
        const names = [];
        for (const inp of acc.inputs.values()) {
          inp.onmidimessage = (e) => { const d = e.data; if (d.length >= 3) message(e.timeStamp, d[0], d[1], d[2], "midi"); };
          names.push(inp.name);
        }
        midiNames = names;
        showInputs();
      };
      hook();
      acc.onstatechange = hook;
    }).catch(() => { midiNames = []; showInputs(); });
  }
  let midiNames = [], hostSeen = false;
  function showInputs() {
    const parts = [];
    if (hostSeen) parts.push("the notes coming into the Take Player");
    if (midiNames.length) parts.push(`MIDI from ${midiNames.join(", ")}`);
    parts.push("the computer keyboard (A to K, with W E T Y U for the black keys; Z and X move an octave)");
    $.input.textContent = `Listening to ${parts.length > 1 ? parts.slice(0, -1).join(", ") + " and " + parts.at(-1) : parts[0]}.`;
  }

  // The computer keyboard, while practising, unless a field has the focus.
  const down = new Set();
  function key(e, on) {
    if (!running || e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = (e.target?.tagName || "").toLowerCase();
    if (tag === "input" && e.target.type !== "checkbox" && e.target.type !== "radio" && e.target.type !== "range") return;
    if (tag === "textarea" || tag === "select") return;
    const k = e.key.toLowerCase();
    if (on && (k === "z" || k === "x")) { octave = Math.max(1, Math.min(7, octave + (k === "z" ? -1 : 1))); e.preventDefault(); return; }
    const i = KEYS.indexOf(k);
    if (i < 0) return;
    e.preventDefault();
    const pitch = line.kind === "groove" ? [36, 38, 42, 46, 37, 39, 41, 45, 48, 49, 51][i % 11] : (octave + 1) * 12 + i;
    if (on) { if (down.has(k)) return; down.add(k); message(e.timeStamp, 0x90, pitch, 96, "keys"); }
    else { down.delete(k); message(e.timeStamp, 0x80, pitch, 0, "keys"); }
  }
  addEventListener("keydown", (e) => key(e, true));
  addEventListener("keyup", (e) => key(e, false));

  // ── A round ends: how it sat, maybe one hint, maybe a change the line takes on ──
  function finishRound(r) {
    const R = roundBeats(), base = r * R;
    // Notes still held count to now.
    const now = ctx ? beatAt(ctx.currentTime) : base + R;
    const mine = heardNow.filter((n) => n.start >= base - 0.15 && n.start < base + R - 0.15);
    for (const [pitch, o] of open) if (o.start >= base && o.start < base + R) mine.push({ start: o.start, len: Math.max(0.05, now - o.start), pitch, vel: o.vel });
    const raw = mine.map((n) => ({ ...n }));
    // Your turn only, when trading; placed on the loop.
    const yours = settings.mode === "trade" ? raw.filter((n) => !partnersTurn(n.start + 0.15)) : raw;
    const placed = snapLoop(yours);
    const cmp = comparePass(line, placed);
    if (settings.mode === "trade") {
      // Line notes in the partner's turn aren't yours to play this round.
      for (const m of cmp.marks) {
        const at = base + ((line.notes[m.index].start - (base % L()) + L()) % L());
        if (partnersTurn(at) || at >= base + R) m.status = "theirs";
      }
    }
    session.push({ at: base, line: line.notes.map((n) => ({ ...n })), you: raw, partner: partner.filter((n) => n.start >= base && n.start < base + R).map((n) => ({ ...n })) });
    if (session.length > 200) session.shift();
    const anything = yours.length > 0;
    lastRound = { notes: placed, cmp };
    if (anything) { history.push(cmp); playedPasses.push(placed); }
    if (history.length > 12) { history.shift(); playedPasses.shift(); }
    $.keepMine.disabled = !cmp.extras.length;
    // One quiet hint at most, and only about timing when the beat isn't snapped.
    $.hint.textContent = "";
    if (anything && settings.hints && !settings.beat) {
      const h = nextHint(history, line);
      if (h) { $.hint.textContent = h.text; lastRound.hint = h; }
    }
    // The line follows: a change made again and again becomes part of it.
    let took = null;
    if (anything && settings.follow) {
      const ch = adoptions(history, playedPasses, line);
      if (ch.length) {
        const c = ch[0];
        change(adopt(line, c));
        took = c;
      }
    }
    const theirs = settings.mode === "trade";
    $.say.textContent = took
      ? `The line now has your ${line.kind === "groove" ? kitName(took.pitch) : noteName(took.pitch)} on ${placeOf(took.start, line.beatsPerBar)}, since you've played it there more than once.${took.replaces != null ? " It takes the place of a note you left open." : ""}`
      : !anything ? (theirs ? "Your turn comes round again. Anything you play, the partner answers." : "The line goes round again, whenever you want to join in.")
      : cmp.extras.length ? `${cmp.extras.length === 1 ? "A note of your own is" : "Notes of your own are"} marked with ◆. Tap one on the grid to keep it in the line.`
      : theirs ? "The partner answers what you just played." : "Round again.";
    $.keep.disabled = !session.length;
    $.grid.setAttribute("aria-label", describe());
  }

  function change(next) {
    undo.push(line);
    if (undo.length > 40) undo.shift();
    line = next;
    history = []; playedPasses = [];   // the line changed: start listening for habits afresh
    $.undo.disabled = false;
    refresh();
  }

  // ── The grid ──
  function rows() {
    const ps = new Set(line.notes.map((n) => n.pitch));
    for (const n of lastRound?.notes || []) ps.add(n.pitch);
    for (const n of heardNow) ps.add(n.pitch);
    for (const n of partner) ps.add(n.pitch);
    if (line.kind === "groove") return [...ps].sort((a, b) => a - b);
    let lo = Math.min(...ps), hi = Math.max(...ps);
    if (!Number.isFinite(lo)) { lo = 60; hi = 72; }
    lo -= 2; hi += 2;
    while (hi - lo < 12) { lo--; hi++; }
    if (hi - lo > 40) { const mid = Math.round((hi + lo) / 2); lo = mid - 20; hi = mid + 20; }
    const out = [];
    for (let p = lo; p <= hi; p++) out.push(p);
    return out;
  }
  function draw() {
    if (!line) return;
    const cv = $.grid, dpr = globalThis.devicePixelRatio || 1, W = cv.clientWidth || 600, H = cv.clientHeight || 260;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const g = cv.getContext("2d");
    if (!g) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const css = getComputedStyle(cv), v = (k, d) => css.getPropertyValue(k).trim() || d;
    const C = { grid: v("--vp-grid", "#ddd4c4"), note: v("--vp-note", "#2f6c70"), mine: v("--vp-note2", "#5b5f9e"), accent: v("--accent", "#9c4423"),
      ink: v("--ink", "#2a2620"), muted: v("--muted", "#7a7266"), sunken: v("--sunken", "#ece5d8"), plot: v("--vp-plot", "#fbf8f1") };
    g.clearRect(0, 0, W, H);
    const left = line.kind === "groove" ? 64 : 36, top = 20, beats = L(), rs = rows(), rh = (H - top - 4) / rs.length;
    const x = (b) => left + (b / beats) * (W - left - 6), y = (p) => top + (rs.length - 1 - rs.indexOf(p)) * rh;
    // Partner's turns, shaded.
    if (settings.mode === "trade") {
      g.fillStyle = C.sunken;
      const tb = turnBeats(), base = running && roundNow >= 0 ? roundNow * roundBeats() : 0;
      for (let k = 0; k < 2; k++) {
        const s = base + tb * k;
        if (!partnersTurn(s)) continue;
        const a = ((s % beats) + beats) % beats;
        g.fillRect(x(a), top, x(Math.min(beats, a + tb)) - x(a), H - top - 4);
        if (a + tb > beats) g.fillRect(x(0), top, x(a + tb - beats) - x(0), H - top - 4);
      }
    }
    // Rows and beats.
    g.font = "11px system-ui, sans-serif";
    g.textBaseline = "middle";
    for (const p of rs) {
      const yy = y(p);
      if (line.kind !== "groove" && [1, 3, 6, 8, 10].includes(((p % 12) + 12) % 12)) { g.fillStyle = C.grid; g.globalAlpha = 0.25; g.fillRect(left, yy, W - left - 6, rh); g.globalAlpha = 1; }
      if (line.kind === "groove" || p % 12 === 0 || rs.length <= 18) { g.fillStyle = C.muted; g.fillText(line.kind === "groove" ? kitName(p) : noteName(p), 2, yy + rh / 2); }
    }
    const div = settings.beat ? Number(settings.division) : 0;
    if (div) { g.strokeStyle = C.grid; g.globalAlpha = 0.4; g.lineWidth = 1; for (let b = 0; b <= beats + 1e-9; b += div) { g.beginPath(); g.moveTo(x(b), top); g.lineTo(x(b), H - 4); g.stroke(); } g.globalAlpha = 1; }
    for (let b = 0; b <= beats; b++) {
      g.strokeStyle = C.grid; g.lineWidth = b % line.beatsPerBar === 0 ? 2 : 1;
      g.beginPath(); g.moveTo(x(b), top); g.lineTo(x(b), H - 4); g.stroke();
    }
    // Chords along the top.
    g.fillStyle = C.ink;
    g.font = "600 12px system-ui, sans-serif";
    for (const c of line.chords) g.fillText(c.name, x(c.start) + 3, 10);
    // The line: soft, with a dot on each note played with it last round.
    const marks = lastRound?.cmp?.marks || [];
    line.notes.forEach((n, i) => {
      const xx = x(n.start), ww = Math.max(4, x(n.start + n.len) - xx - 1), yy = y(n.pitch);
      if (yy == null || rs.indexOf(n.pitch) < 0) return;
      g.fillStyle = C.note; g.globalAlpha = 0.35;
      round(g, xx, yy + 1, ww, rh - 2, 3); g.fill();
      g.globalAlpha = 1;
      if (marks[i]?.status === "with") { g.beginPath(); g.arc(xx + 4, yy + rh / 2, Math.min(3, rh / 3), 0, 7); g.fillStyle = C.note; g.fill(); }
    });
    // The hint: where that note has been arriving, dashed.
    const h = lastRound?.hint;
    if (h && line.notes[h.index]) {
      const n = line.notes[h.index], xx = x(n.start + h.offset), yy = y(n.pitch);
      g.setLineDash([3, 3]); g.strokeStyle = C.muted; g.lineWidth = 1.5;
      round(g, xx, yy + 1, Math.max(4, x(n.start + n.len) - x(n.start) - 1), rh - 2, 3); g.stroke(); g.setLineDash([]);
    }
    // What you played last round: outlined; your own notes get a diamond.
    const extras = new Set((lastRound?.cmp?.extras || []).map((e) => e.played));
    (lastRound?.notes || []).forEach((n, k) => {
      if (rs.indexOf(n.pitch) < 0) return;
      const xx = x(n.start), ww = Math.max(4, x(n.start + n.len) - xx - 1), yy = y(n.pitch);
      g.strokeStyle = C.mine; g.lineWidth = 2;
      round(g, xx, yy + 2, Math.min(ww, W - xx - 6), rh - 4, 3); g.stroke();
      if (extras.has(k)) diamond(g, xx + 2, yy + rh / 2, Math.min(5, rh / 2.4), C.mine);
    });
    // What you're playing now, as it comes.
    const base = running && roundNow >= 0 ? roundNow * roundBeats() : 0;
    for (const n of heardNow) {
      if (n.start < base - 0.2) continue;
      const s = ((n.start % beats) + beats) % beats, yy = y(n.pitch);
      if (rs.indexOf(n.pitch) < 0) continue;
      g.fillStyle = C.mine; g.globalAlpha = 0.45;
      round(g, x(s), yy + 2, Math.max(4, x(s + n.len) - x(s) - 1), rh - 4, 3); g.fill(); g.globalAlpha = 1;
    }
    // The partner.
    for (const n of partner) {
      const s = ((n.start % beats) + beats) % beats, yy = y(n.pitch);
      if (rs.indexOf(n.pitch) < 0) continue;
      g.fillStyle = C.accent; g.globalAlpha = 0.55;
      round(g, x(s), yy + 2, Math.max(4, x(s + n.len) - x(s) - 1), rh - 4, 3); g.fill(); g.globalAlpha = 1;
    }
    // Where the music is.
    if (running && ctx) {
      const b = beatAt(ctx.currentTime);
      if (b >= 0) { const xx = x(((b % beats) + beats) % beats); g.strokeStyle = C.accent; g.lineWidth = 2; g.beginPath(); g.moveTo(xx, top - 4); g.lineTo(xx, H - 4); g.stroke(); }
    }
    hit = { x, y, rs, rh, W };
  }
  let hit = null;
  function round(g, x0, y0, w, h, r) { g.beginPath(); g.moveTo(x0 + r, y0); g.arcTo(x0 + w, y0, x0 + w, y0 + h, r); g.arcTo(x0 + w, y0 + h, x0, y0 + h, r); g.arcTo(x0, y0 + h, x0, y0, r); g.arcTo(x0, y0, x0 + w, y0, r); g.closePath(); }
  function diamond(g, cx, cy, r, color) { g.beginPath(); g.moveTo(cx, cy - r); g.lineTo(cx + r, cy); g.lineTo(cx, cy + r); g.lineTo(cx - r, cy); g.closePath(); g.fillStyle = color; g.fill(); }

  function describe() {
    const kind = line.kind === "groove" ? "groove" : "line";
    const ex = lastRound?.cmp?.extras?.length || 0;
    return `The ${kind}, ${line.notes.length} notes over ${line.bars} bars${line.chords.length ? `, chords ${line.chords.map((c) => c.name).join(", ")}` : ""}.` +
      (lastRound ? ` Last round: ${lastRound.notes.length} notes played${ex ? `, ${ex} of your own` : ""}.` : "");
  }

  // Tapping a note of your own keeps it in the line.
  $.grid.addEventListener("click", (e) => {
    if (!hit || !lastRound) return;
    const r = $.grid.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
    for (const x of lastRound.cmp.extras) {
      const n = lastRound.notes[x.played];
      const x0 = hit.x(n.start), x1 = Math.max(x0 + 10, hit.x(n.start + n.len)), y0 = hit.y(n.pitch);
      if (px >= x0 - 4 && px <= x1 + 2 && py >= y0 - 2 && py <= y0 + hit.rh + 2) {
        change(keepNote(line, n));
        $.say.textContent = `Kept your ${line.kind === "groove" ? kitName(n.pitch) : noteName(n.pitch)} on ${placeOf(n.start, line.beatsPerBar)} in the line.`;
        lastRound.cmp.extras = lastRound.cmp.extras.filter((y) => y !== x);
        draw();
        return;
      }
    }
  });

  // ── Controls ──
  function refresh() {
    $.lean.disabled = settings.mode !== "trade";
    $.turnBars.disabled = settings.mode !== "trade";
    $.division.disabled = !settings.beat;
    $.undo.disabled = !undo.length;
    $.reset.disabled = line === start;
    $.grid.setAttribute("aria-label", describe());
    draw();
  }
  const on = (k, f) => $[k].addEventListener("change", f);
  $.start.addEventListener("click", () => (running ? end() : begin()));
  on("source", () => { settings.source = $.source.value; keep(); if (running) end(); loadLine(); });
  $.bpm.addEventListener("input", () => {
    const b = ctx && running ? beatAt(ctx.currentTime) : 0;
    settings.bpm = clampBpm(Number($.bpm.value));
    $.bpmOut.textContent = String(settings.bpm);
    if (ctx && running) { t0 = ctx.currentTime - b * spb(); until = beatAt(ctx.currentTime); }   // the music goes on from where it is
    keep();
  });
  for (const k of ["click", "hearLine", "beat", "scale", "hints", "follow", "hearMine"]) on(k, () => { settings[k] = $[k].checked; keep(); refresh(); });
  on("division", () => { settings.division = $.division.value; keep(); refresh(); });
  on("turnBars", () => { settings.turnBars = Number($.turnBars.value); keep(); if (running) { end(); } refresh(); });
  for (const r of [$.along, $.trade]) r.addEventListener("change", () => { settings.mode = $.trade.checked ? "trade" : "along"; keep(); if (running) end(); history = []; playedPasses = []; lastRound = null; partner = []; refresh(); });
  $.lean.addEventListener("input", () => { settings.lean = Number($.lean.value); keep(); });
  $.offset.addEventListener("input", () => { settings.offsetMs = Number($.offset.value); $.offsetOut.textContent = `${settings.offsetMs} ms`; keep(); });
  $.keepMine.addEventListener("click", () => {
    if (!lastRound?.cmp?.extras?.length) return;
    let next = line;
    for (const x of lastRound.cmp.extras) next = keepNote(next, lastRound.notes[x.played]);
    const n = lastRound.cmp.extras.length;
    change(next);
    lastRound.cmp.extras = [];
    $.keepMine.disabled = true;
    $.say.textContent = `Kept ${n === 1 ? "your note" : `your ${n} notes`} in the line.`;
  });
  $.undo.addEventListener("click", () => { if (!undo.length) return; line = undo.pop(); history = []; playedPasses = []; $.say.textContent = "The line is back as it was before that change."; refresh(); });
  $.reset.addEventListener("click", () => { if (line === start) return; undo.push(line); line = start; history = []; playedPasses = []; $.say.textContent = "Back to the starting line. Undo brings the changes back."; refresh(); });
  $.keep.addEventListener("click", async () => {
    if (!session.length) return;
    const parts = [
      { name: "The line", notes: session.flatMap((s) => s.line.filter((n) => settings.mode !== "trade" || !partnersTurn(s.at + n.start)).map((n) => ({ ...n, start: n.start + s.at }))) },
      { name: "You", notes: session.flatMap((s) => s.you) },
      { name: "The partner", notes: session.flatMap((s) => s.partner) },
    ].filter((p) => p.notes.length);
    const reps = Math.ceil((session.at(-1).at + roundBeats()) / L());
    const chords = [];
    for (let r = 0; r < reps; r++) for (const c of line.chords) chords.push({ ...c, start: c.start + r * L() });
    const bytes = practiceSmf(parts.map((p, i) => ({ ...p, channel: line.kind === "groove" ? 9 : i })), { bpm: settings.bpm, beatsPerBar: line.beatsPerBar, chords });
    const title = `Practice: ${line.title || "a line"}`;
    try {
      $.keep.disabled = true;
      const where = await (keepTake || download)(bytes, { title, parts: parts.map((p) => p.name) });
      $.say.textContent = where || "Kept.";
    } catch (err) { $.say.textContent = `Couldn't keep it (${err.message}). Nothing is lost here: try again.`; }
    $.keep.disabled = false;
  });
  function download(bytes, { title }) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([bytes], { type: "audio/midi" }));
    a.download = `${title.replace(/[\\/:*?"<>|]/g, "-")}.mid`;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    return `${a.download} is in your downloads.`;
  }
  globalThis.addEventListener?.("resize", () => draw());

  loadLine();
  showInputs();

  return {
    /** Notes coming in from outside the page: [{ ms, status, d1, d2 }], ms on this page's performance clock. */
    heard(events) {
      if (!hostSeen) { hostSeen = true; showInputs(); }
      const now = performance.now();
      for (const e of events) if (now - e.ms < 3000) message(e.ms, e.status, e.d1, e.d2, "host");
    },
    /** For tests: the line now, and the panel's settings. */
    state: () => ({ line, settings: { ...settings }, running, rounds: session.length, partner: partner.map((n) => ({ ...n })), lastRound }),
  };
}
