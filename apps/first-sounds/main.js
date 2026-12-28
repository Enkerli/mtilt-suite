// SPDX-License-Identifier: CC0-1.0
// First sounds: the page's behaviour. The parts with no page in them are in core.js.
import {
  noteAt, hz, band, voiceOfMove, isScribble, loopBeats, notesBetween, nextBeat, beatSeconds,
  wavBytes, describeSheet, wordsFor, pickLanguage, ROOTS, ROWS, VOICES, DIRECTION_OF,
} from "./core.js";
import { mountPluginFrame } from "../../packages/ui/components/plugin-frame.js";
import { createTransport, bindPlayKey } from "../../packages/ui/components/transport.js";
import { initialPlayState } from "../../packages/ui/playback.js";
import { ICONS } from "../../packages/ui/components/frame-assets.js";
import { motionLevel, onPrefsChange } from "../../packages/ui/prefs.js";

/* ── 0. Words and settings ─────────────────────────────────────────────── */
const $ = (id) => document.getElementById(id);
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: the page still works */ } },
};
const SAVE_KEY = "mtilt:first-sounds:v1";
/* Pieces of the suite read this to stop pointing newcomers here once they've been. */
const SEEN_KEY = "mtilt:first-sounds:seen";
let lang = pickLanguage(location.search, store.get("mtilt:first-sounds:lang"), navigator.languages || [navigator.language || "en"]);
let t = wordsFor(lang);
const motion = () => motionLevel();   // full | reduced | still
const SHAPES = { pluck: "●", bell: "○", blip: "▲", drum: "■", shaker: "◆" };
const BPM = 96;

/* The suite's frame around the page: its head has Play, the language, and Display and play; its foot says what
   just happened, and is the one line a screen reader is told. */
const frame = mountPluginFrame({ app: "first-sounds", shell: false });
document.body.prepend($("skip"));   // the skip link comes before the frame's head
const css = (name) => getComputedStyle(document.querySelector(".fs")).getPropertyValue(name).trim();
const playWords = () => ({ play: t("play"), pause: t("pause"), ready: t("soundOff"), playing: t("soundOn"), paused: t("soundOff") });
const playState = (playing) => ({ ...initialPlayState({ playing }) });
const transport = createTransport($("playSlot"), { directions: ["forward"], clock: null, state: playState(false), words: playWords(), onToggle: () => toggleSound() });
frame.slot.append($("playSlot"), $("langBtn"));
bindPlayKey(() => toggleSound());

/* ── 1. The sheet's data ───────────────────────────────────────────────── */
// A loop: what you drew (points, 0..1 across and down the sheet, ms from the
// start of the line) and the notes it plays (seconds into a pass). Moving a
// loop only changes dy, so its notes keep their shape and move in pitch.
const saved = store.get(SAVE_KEY) || {};
const sheet = {
  root: ROOTS.includes(saved.root) ? saved.root : ROOTS[Math.floor(Math.random() * ROOTS.length)],
  loops: Array.isArray(saved.loops) ? saved.loops.filter((l) => l && Array.isArray(l.events)).slice(-8) : [],
  found: new Set(Array.isArray(saved.found) ? saved.found.filter((v) => VOICES.includes(v)) : []),
  step: Number.isInteger(saved.step) ? Math.min(5, Math.max(0, saved.step)) : 0,
  done: new Set(Array.isArray(saved.done) ? saved.done : []),
  taps: 0,
};
let uid = sheet.loops.reduce((m, l) => Math.max(m, l.id || 0), 0);
let saveTimer = 0;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => store.set(SAVE_KEY, {
    v: 1, root: sheet.root, step: sheet.step, found: [...sheet.found], done: [...sheet.done],
    loops: sheet.loops.map(({ id, pts, events, beats, dy, muted, voice }) => ({ id, pts, events, beats, dy, muted, voice })),
  }), 250);
}

/* ── 2. Sound ──────────────────────────────────────────────────────────── */
// Five small voices made from oscillators and noise, written against any
// BaseAudioContext so Keep can play the same sheet again offline, faster
// than real time, and hand back exactly what was heard.
let ctx = null, master = null, origin = 0, soundOn = false;
const noiseOf = new WeakMap();
function noise(ac) {
  if (!noiseOf.has(ac)) {
    const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    noiseOf.set(ac, b);
  }
  return noiseOf.get(ac);
}
function env(ac, at, peak, attack, decay) {
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(peak, at + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);
  return g;
}
function play(ac, out, voice, at, midi, vel = 0.8, pan = 0) {
  const p = ac.createStereoPanner ? ac.createStereoPanner() : null;
  if (p) { p.pan.value = Math.max(-0.7, Math.min(0.7, pan)); p.connect(out); }
  const dest = p || out, v = 0.25 + 0.75 * vel;
  const osc = (type, f, g, t0, t1) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t0); o.connect(g); o.start(t0); o.stop(t1); return o; };
  if (voice === "pluck") {
    const g = env(ac, at, 0.32 * v, 0.004, 0.5), f = ac.createBiquadFilter();
    f.type = "lowpass"; f.frequency.setValueAtTime(5200, at); f.frequency.exponentialRampToValueAtTime(700, at + 0.4); f.Q.value = 1.2;
    g.connect(f).connect(dest);
    osc("triangle", hz(midi), g, at, at + 0.6); osc("sawtooth", hz(midi) * 1.003, g, at, at + 0.6);
  } else if (voice === "bell") {
    const g = env(ac, at, 0.26 * v, 0.006, 1.9), g2 = env(ac, at, 0.08 * v, 0.004, 0.7);
    g.connect(dest); g2.connect(dest);
    osc("sine", hz(midi + 12), g, at, at + 2.1); osc("sine", hz(midi + 12) * 2.756, g2, at, at + 0.8);
  } else if (voice === "blip") {
    const g = env(ac, at, 0.16 * v, 0.003, 0.13), f = ac.createBiquadFilter();
    f.type = "lowpass"; f.frequency.value = 3200; g.connect(f).connect(dest);
    osc("square", hz(midi + 12), g, at, at + 0.2);
  } else if (voice === "drum") {
    const g = env(ac, at, 0.6 * v, 0.002, 0.32), f0 = Math.max(48, Math.min(170, hz(midi - 24)));
    g.connect(dest);
    const o = osc("sine", f0 * 2.6, g, at, at + 0.4); o.frequency.exponentialRampToValueAtTime(f0, at + 0.09);
    const c = ac.createBufferSource(), cg = env(ac, at, 0.12 * v, 0.001, 0.025);
    c.buffer = noise(ac); c.connect(cg).connect(dest); c.start(at); c.stop(at + 0.05);
  } else { // shaker
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = env(ac, at, 0.22 * v, 0.008, 0.07);
    f.type = "bandpass"; f.frequency.value = 5200 + (midi % 12) * 140; f.Q.value = 1.4;
    s.buffer = noise(ac); s.playbackRate.value = 0.8 + Math.random() * 0.4;
    s.connect(f).connect(g).connect(dest); s.start(at, Math.random() * 0.5); s.stop(at + 0.12);
  }
}
function makeOut(ac) {
  const comp = ac.createDynamicsCompressor();
  comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 4;
  const g = ac.createGain(); g.gain.value = 0.9;
  g.connect(comp).connect(ac.destination);
  return g;
}
async function startSound() {
  if (ctx) { if (ctx.state !== "running") await ctx.resume(); setSound(true); return; }
  // iPhone and iPad: let the page play even with the ring switch on silent.
  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch { /* older Safari */ }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC({ latencyHint: "interactive" });
  master = makeOut(ctx);
  origin = ctx.currentTime;
  const now = ctx.currentTime;
  for (const l of sheet.loops) { l.start = nextBeat(now + 0.05, BPM, origin); l.len = l.beats * beatSeconds(BPM); l.until = 0; }
  if (ctx.state !== "running") await ctx.resume();
  setSound(true);
  store.set(SEEN_KEY, new Date().toISOString().slice(0, 10));
  setInterval(schedule, 25);
}
function setSound(on) {
  soundOn = on;
  transport.update({ state: playState(on) });
  $("invite").hidden = on || sheet.loops.length > 0;
}
async function toggleSound() {
  if (!ctx || !soundOn) { await startSound(); return; }
  await ctx.suspend(); setSound(false);
}

/* ── 3. Playing the loops on one clock ─────────────────────────────────── */
const flashes = [];      // {x, y, voice, at}: drawn when the sound arrives
const midiOf = (ev, l) => noteAt(Math.min(1, Math.max(0, ev.y + (l?.dy || 0))), sheet.root);
function schedule() {
  if (!ctx || !soundOn) return;
  const now = ctx.currentTime, to = now + 0.14;
  for (const l of sheet.loops) {
    if (!l.len) continue;
    const from = Math.max(now, l.until || 0);
    for (const n of notesBetween(l, from, to)) {
      if (!l.muted) {
        play(ctx, master, n.event.voice, n.time, midiOf(n.event, l), n.event.vel, (n.event.x - 0.5) * 1.2);
        flashes.push({ x: n.event.x, y: n.event.y + (l.dy || 0), voice: n.event.voice, at: n.time, loop: l.id });
      }
    }
    l.until = to;
  }
  if (flashes.length > 200) flashes.splice(0, flashes.length - 200);
}

/* ── 4. Drawing on the sheet ───────────────────────────────────────────── */
const stage = $("stage"), canvas = $("sheet"), g2 = canvas.getContext("2d");
let W = 0, H = 0;
function fit() {
  const r = stage.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  W = r.width; H = r.height; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  g2.setTransform(dpr, 0, 0, dpr, 0, 0);
}
new ResizeObserver(fit).observe(stage); fit();

const STRIDE = 34;      // px of line between two notes
let stroke = null;      // the line being drawn: {pts, events, t0, last, moved, fromKey}
let drag = null;        // a loop being moved: {loop, y0, dy0, moved}
let hold = 0;           // timer that turns a press on a loop into a move
let cursor = { x: 0.5, y: 0.5 }, cursorShown = false, selected = -1;
let lastCaption = 0;

/** The line under the sheet: the note that sounds now. */
function caption(html) { $("caption").innerHTML = html; }
/** What just happened, in the frame's foot. */
function say(text) { frame.say(text); }
function sayNote(voice, y, announce = false) {
  const now = performance.now();
  if (!announce && now - lastCaption < 220) return;
  lastCaption = now;
  const what = t("noteWords", { voice: `<b>${t("v_" + voice)}</b> ${SHAPES[voice]}`, band: t("b_" + band(y)) });
  caption(t("youHear", { what }));
  if (announce) say(t("youHear", { what: t("noteWords", { voice: t("v_" + voice), band: t("b_" + band(y)) }) }));
}
function sound(voice, x, y, vel = 0.8) {
  if (!ctx || !soundOn) return;
  const at = ctx.currentTime + 0.005;
  play(ctx, master, voice, at, noteAt(y, sheet.root), vel, (x - 0.5) * 1.2);
  flashes.push({ x, y, voice, at });
}
function discover(voice) {
  if (sheet.found.has(voice)) return;
  sheet.found.add(voice); save();
  if (sheet.step === 2) renderCoach();
}
const toUnit = (e) => { const r = stage.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; };

function hitLoop(p) {
  let best = -1, bd = 22;
  sheet.loops.forEach((l, i) => {
    for (const q of l.pts) {
      const d = Math.hypot((q.x - p.x) * W, (q.y + (l.dy || 0) - p.y) * H);
      if (d < bd) { bd = d; best = i; }
    }
  });
  return best;
}
function begin(p, ms, fromKey = false) {
  stroke = { pts: [{ ...p, t: ms }], events: [], t0: ms, moved: false, fromKey, startAt: p, lastNote: { ...p, t: ms } };
  sheet.taps++;
  sound("bell", p.x, p.y, 0.8);
  stroke.events.push({ at: 0, x: r4(p.x), y: r4(p.y), voice: "bell", vel: 0.8 });
  sayNote("bell", p.y, true);
  advanceWhen(0);
}
const r4 = (v) => Math.round(v * 1e4) / 1e4;
function extend(p, ms) {
  if (!stroke) return;
  stroke.pts.push({ ...p, t: ms });
  if (Math.hypot((p.x - stroke.startAt.x) * W, (p.y - stroke.startAt.y) * H) > 8) stroke.moved = true;
  const px = stroke.pts.map((q) => ({ x: q.x * W, y: q.y * H, t: q.t }));
  const last = stroke.lastNote;
  const dist = Math.hypot((p.x - last.x) * W, (p.y - last.y) * H);
  const scribble = !stroke.fromKey && isScribble(px);
  if (scribble ? ms - last.t > 70 : dist >= STRIDE) {
    // the direction of the last stretch picks the sound
    const back = stroke.pts[Math.max(0, stroke.pts.length - 6)];
    const voice = scribble ? "shaker" : voiceOfMove((p.x - back.x) * W, (p.y - back.y) * H);
    const speed = Math.min(1, dist / Math.max(1, ms - last.t) / 1.2);
    const vel = scribble ? 0.6 : 0.55 + 0.4 * speed;
    addNote(p, ms, voice, vel);
  }
}

/** One note of the line being drawn: heard now, kept for the loop. */
function addNote(p, ms, voice, vel) {
  stroke.events.push({ at: (ms - stroke.t0) / 1000, x: r4(p.x), y: r4(p.y), voice, vel: r4(vel) });
  stroke.lastNote = { ...p, t: ms };
  if (ctx && soundOn) { play(ctx, master, voice, ctx.currentTime + 0.005, noteAt(p.y, sheet.root), vel, (p.x - 0.5) * 1.2); flashes.push({ x: p.x, y: p.y, voice, at: ctx.currentTime }); }
  discover(voice);
  sayNote(voice, p.y);
}
function finish(ms) {
  const s = stroke; stroke = null;
  if (!s) return;
  if (!s.moved || s.events.length < 2) { advanceWhen(0); return; }   // a tap: one note, no loop
  const drawn = ms - s.t0;
  const beats = loopBeats(drawn, BPM);
  const counts = {};
  for (const e of s.events) counts[e.voice] = (counts[e.voice] || 0) + 1;
  // the first note is the touch-down; the line's own sound is what it mostly did
  const voice = Object.entries(counts).filter(([v]) => v !== "bell" || Object.keys(counts).length === 1)
    .sort((a, b) => b[1] - a[1])[0]?.[0] || "bell";
  if (s.events[0].voice === "bell" && s.events.length > 1) s.events[0].voice = s.events[1].voice;
  const pts = simplify(s.pts.map((q) => ({ x: r4(q.x), y: r4(q.y), t: Math.round(q.t - s.t0) })));
  const loop = { id: ++uid, pts, events: s.events, beats, dy: 0, muted: false, voice };
  if (ctx) { loop.len = beats * beatSeconds(BPM); loop.start = nextBeat(ctx.currentTime + 0.02, BPM, origin); loop.until = 0; }
  sheet.loops.push(loop);
  let extra = "";
  if (sheet.loops.length > 8) { sheet.loops.shift(); extra = " " + t("tooMany"); }
  save();
  caption("");
  say(t("loopMade", { voice: `${t("v_" + voice)} ${SHAPES[voice]}`, sheet: describeSheet(sheet.loops, t) }) + extra);
  $("invite").hidden = true;
  advanceWhen(1);
  if (sheet.step === 2 || sheet.step === 4) renderCoach();
}
/** Fewer points, same shape (keeps the saved sheet small). */
function simplify(pts) {
  if (pts.length < 3) return pts;
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const a = out[out.length - 1], b = pts[i];
    if (Math.hypot((b.x - a.x) * W, (b.y - a.y) * H) >= 4) out.push(b);
  }
  out.push(pts[pts.length - 1]);
  return out;
}

stage.addEventListener("pointerdown", async (e) => {
  if (e.button > 0) return;
  stage.setPointerCapture(e.pointerId);
  cursorShown = false;
  if (!ctx || !soundOn) await startSound();
  const p = toUnit(e), i = hitLoop(p);
  if (i >= 0) {
    // a press on a loop: a quick tap quiets it, holding picks it up to move
    drag = { loop: sheet.loops[i], y0: p.y, dy0: sheet.loops[i].dy || 0, moved: false, held: false, at: performance.now(), p };
    hold = setTimeout(() => { if (drag) { drag.held = true; selected = sheet.loops.indexOf(drag.loop); } }, 380);
    return;
  }
  begin(p, performance.now());
});
stage.addEventListener("pointermove", (e) => {
  const p = toUnit(e);
  if (drag) {
    if (!drag.held) {
      // moving before the hold: it was the start of a line, not a press on a loop
      if (Math.hypot((p.x - drag.p.x) * W, (p.y - drag.p.y) * H) > 10) { clearTimeout(hold); const start = drag.p; drag = null; begin(start, performance.now() - 20); extend(p, performance.now()); }
      return;
    }
    drag.loop.dy = Math.max(-1, Math.min(1, drag.dy0 + p.y - drag.y0)); drag.moved = true;
    return;
  }
  if (stroke && !stroke.fromKey) extend(p, performance.now());
});
function pointerEnd(e) {
  clearTimeout(hold);
  if (drag) {
    const d = drag; drag = null;
    if (d.held && d.moved) {
      const mid = d.loop.pts[Math.floor(d.loop.pts.length / 2)];
      say(t("loopMoved", { band: t("b_" + band(mid.y + d.loop.dy)) }));
      sheet.done.add(3); save(); renderCoach();
    } else if (!d.held) {
      // a quick tap on a loop quiets it or wakes it; a hold that didn't move only picks it
      d.loop.muted = !d.loop.muted;
      say(d.loop.muted ? t("loopQuiet") : t("loopAwake"));
      sheet.done.add(3); save(); renderCoach();
    }
    return;
  }
  if (stroke && !stroke.fromKey) finish(performance.now());
}
stage.addEventListener("pointerup", pointerEnd);
stage.addEventListener("pointercancel", pointerEnd);

/* Keyboard: everything the pointer does. */
let spaceDown = false;
// the keyboard cursor shows only when the sheet was reached by keyboard, not after a touch or click
stage.addEventListener("focus", () => { try { cursorShown = stage.matches(":focus-visible"); } catch { cursorShown = false; } });
stage.addEventListener("keydown", async (e) => {
  const step = e.shiftKey ? 3 : 1, dy = 1 / ROWS, dx = 0.04;
  const k = e.key;
  if ([" ", "Enter", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(k)) e.preventDefault();
  cursorShown = true;
  if ((k === " " || k === "Enter") && !e.repeat) {
    if (!ctx || !soundOn) await startSound();
    if (k === " ") { spaceDown = true; selected = -1; }
    begin({ ...cursor }, performance.now(), true);
    if (k === "Enter") finish(performance.now());
    return;
  }
  if (k.startsWith("Arrow")) {
    if (selected >= 0 && sheet.loops[selected] && !spaceDown) {
      const l = sheet.loops[selected];
      if (k === "ArrowUp") l.dy = Math.max(-1, (l.dy || 0) - dy * step);
      if (k === "ArrowDown") l.dy = Math.min(1, (l.dy || 0) + dy * step);
      const mid = l.pts[Math.floor(l.pts.length / 2)];
      say(t("loopMoved", { band: t("b_" + band(mid.y + l.dy)) }));
      sheet.done.add(3); save(); renderCoach();
      return;
    }
    const before = { ...cursor };
    if (k === "ArrowUp") cursor.y = Math.max(0.02, cursor.y - dy * step);
    if (k === "ArrowDown") cursor.y = Math.min(0.98, cursor.y + dy * step);
    if (k === "ArrowLeft") cursor.x = Math.max(0.02, cursor.x - dx * step);
    if (k === "ArrowRight") cursor.x = Math.min(0.98, cursor.x + dx * step);
    if (spaceDown && stroke) {
      // drawing with keys: each move is a stretch of line in that direction, and a note
      const ms = performance.now();
      stroke.pts.push({ ...cursor, t: ms }); stroke.moved = true;
      addNote({ ...cursor }, ms, voiceOfMove((cursor.x - before.x) * W, (cursor.y - before.y) * H), 0.75);
    }
    return;
  }
  const key = k.toLowerCase();
  if (key === "l" && sheet.loops.length) {
    selected = (selected + 1) % sheet.loops.length;
    const l = sheet.loops[selected], mid = l.pts[Math.floor(l.pts.length / 2)];
    say(t("loopPicked", { i: selected + 1, n: sheet.loops.length, voice: t("v_" + l.voice), band: t("b_" + band(mid.y + (l.dy || 0))) }));
  } else if (key === "escape") { selected = -1; }
  else if (key === "m" && sheet.loops.length) {
    const l = sheet.loops[selected >= 0 ? selected : sheet.loops.length - 1];
    l.muted = !l.muted; say(l.muted ? t("loopQuiet") : t("loopAwake")); sheet.done.add(3); save(); renderCoach();
  } else if ((k === "Delete" || k === "Backspace") && sheet.loops.length) {
    sheet.loops.splice(selected >= 0 ? selected : sheet.loops.length - 1, 1); selected = -1;
    say(t("loopGone") + " " + describeSheet(sheet.loops, t)); save();
  }
});
stage.addEventListener("keyup", (e) => {
  if (e.key === " ") { spaceDown = false; finish(performance.now()); }
});

/* ── 5. Drawing the sheet ──────────────────────────────────────────────── */
const voiceColour = () => Object.fromEntries(VOICES.map((v) => [v, css("--v-" + v)]));
let colours = voiceColour();
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { colours = voiceColour(); });
onPrefsChange(() => { colours = voiceColour(); renderDoors(); });   // Display and play: the scheme, and whether clips may move
function shape(x, y, r, voice, fill) {
  g2.beginPath();
  if (voice === "blip") { g2.moveTo(x, y - r); g2.lineTo(x + r * 0.95, y + r * 0.7); g2.lineTo(x - r * 0.95, y + r * 0.7); g2.closePath(); }
  else if (voice === "drum") g2.rect(x - r * 0.85, y - r * 0.85, r * 1.7, r * 1.7);
  else if (voice === "shaker") { g2.moveTo(x, y - r); g2.lineTo(x + r, y); g2.lineTo(x, y + r); g2.lineTo(x - r, y); g2.closePath(); }
  else g2.arc(x, y, r, 0, Math.PI * 2);
  if (voice === "bell" || !fill) { g2.lineWidth = 2.5; g2.stroke(); } else g2.fill();
}
function pathOf(l) {
  g2.beginPath();
  l.pts.forEach((q, i) => { const x = q.x * W, y = (q.y + (l.dy || 0)) * H; i ? g2.lineTo(x, y) : g2.moveTo(x, y); });
}
/** Where a loop's playhead is: its point at this moment of the pass. */
function headOf(l, now) {
  if (!l.len || !l.pts.length) return null;
  const into = ((now - l.start) % l.len + l.len) % l.len * 1000;
  if (now < l.start) return null;
  const last = l.pts[l.pts.length - 1];
  if (into > last.t) return null;                       // resting after the line, until the next pass
  let i = 1; while (i < l.pts.length && l.pts[i].t < into) i++;
  const a = l.pts[i - 1], b = l.pts[Math.min(i, l.pts.length - 1)], f = b.t > a.t ? (into - a.t) / (b.t - a.t) : 0;
  return { x: (a.x + (b.x - a.x) * f) * W, y: (a.y + (b.y - a.y) * f + (l.dy || 0)) * H };
}
function draw() {
  requestAnimationFrame(draw);
  const m = motion();
  g2.clearRect(0, 0, W, H);
  // rows: one line for each note, a stronger one at each octave
  for (let r = 1; r < ROWS; r++) {
    g2.strokeStyle = r % 5 === 0 ? css("--row-strong") : css("--row");
    g2.lineWidth = 1; const y = Math.round(H - (r / ROWS) * H) + 0.5;
    g2.beginPath(); g2.moveTo(0, y); g2.lineTo(W, y); g2.stroke();
  }
  const now = ctx ? ctx.currentTime : 0;
  sheet.loops.forEach((l, i) => {
    g2.globalAlpha = l.muted ? 0.3 : 1;
    g2.strokeStyle = colours[l.voice] || css("--es-fg-2");
    g2.lineWidth = i === selected || (drag && drag.loop === l && drag.held) ? 6 : 3.5;
    g2.lineCap = "round"; g2.lineJoin = "round";
    if (l.muted) g2.setLineDash([6, 8]);
    pathOf(l); g2.stroke(); g2.setLineDash([]);
    // its notes, as small shapes, so the line shows what it plays
    for (const e of l.events) { g2.fillStyle = g2.strokeStyle = colours[e.voice]; shape(e.x * W, (e.y + (l.dy || 0)) * H, 4.5, e.voice, true); }
    if (ctx && soundOn && m !== "still" && !l.muted) {
      const h = headOf(l, now);
      if (h) { g2.fillStyle = css("--es-fg"); g2.beginPath(); g2.arc(h.x, h.y, 6, 0, Math.PI * 2); g2.fill(); }
    }
    g2.globalAlpha = 1;
  });
  if (stroke && stroke.pts.length > 1) {
    g2.strokeStyle = css("--es-fg-2"); g2.lineWidth = 3.5; g2.lineCap = "round";
    g2.beginPath(); stroke.pts.forEach((q, i) => (i ? g2.lineTo(q.x * W, q.y * H) : g2.moveTo(q.x * W, q.y * H))); g2.stroke();
  }
  // a mark where each sound arrives: a ring that grows (full), a still mark (reduced, still)
  for (let i = flashes.length - 1; i >= 0; i--) {
    const f = flashes[i], age = now - f.at;
    if (age < 0) continue;
    if (age > 0.6) { flashes.splice(i, 1); continue; }
    g2.globalAlpha = 1 - age / 0.6; g2.strokeStyle = g2.fillStyle = colours[f.voice];
    const r = m === "full" ? 8 + age * 60 : 10;
    shape(f.x * W, f.y * H, r, f.voice, false);
    g2.globalAlpha = 1;
  }
  if (cursorShown && document.activeElement === stage) {
    g2.strokeStyle = css("--es-accent"); g2.lineWidth = 3;
    g2.beginPath(); g2.arc(cursor.x * W, cursor.y * H, 14, 0, Math.PI * 2); g2.stroke();
  }
}
requestAnimationFrame(draw);

/* ── 6. Play me something: a sheet to start from ───────────────────────── */
// For anyone who'd rather listen first, or can't draw just now: three loops
// in the sheet's key, the same three kinds a fresh Twirl sheet starts with.
function line(points, voiceFor, msPer) {
  const pts = points.map(([x, y], i) => ({ x, y, t: i * msPer }));
  const events = [];
  let lastAt = -1;
  pts.forEach((p, i) => {
    if (i % 2 && i !== pts.length - 1) return;
    const voice = voiceFor(i, p);
    const at = p.t / 1000; if (at - lastAt < 0.12) return; lastAt = at;
    events.push({ at, x: p.x, y: p.y, voice, vel: 0.7 });
  });
  return { pts, events };
}
function playForMe() {
  const arc = []; for (let i = 0; i <= 12; i++) arc.push([0.12 + i * 0.03, 0.42 - Math.sin(i / 12 * Math.PI) * 0.26]);
  const walk = []; for (let i = 0; i <= 12; i++) walk.push([0.45 + i * 0.035, 0.62 - (i % 4) * 0.04]);
  const shake = []; for (let i = 0; i <= 8; i++) shake.push([0.78 + (i % 2) * 0.03, 0.82 + (i % 3) * 0.01]);
  const made = [
    { ...line(arc, () => "bell", 120), beats: 4, voice: "bell" },
    { ...line(walk, () => "pluck", 100), beats: 2, voice: "pluck" },
    { ...line(shake, (i) => (i === 0 ? "drum" : "shaker"), 55), beats: 1, voice: "shaker" },
  ];
  for (const m of made) {
    const l = { id: ++uid, dy: 0, muted: false, ...m };
    if (ctx) { l.len = l.beats * beatSeconds(BPM); l.start = nextBeat(ctx.currentTime + 0.05, BPM, origin); l.until = 0; }
    sheet.loops.push(l);
  }
  while (sheet.loops.length > 8) sheet.loops.shift();
  $("invite").hidden = true;
  save();
  say(t("played") + " " + describeSheet(sheet.loops, t));
}

/* ── 7. Keep ───────────────────────────────────────────────────────────── */
// Plays the sheet again offline for two passes of its longest loop (at least
// eight seconds) and hands back a WAV: listen, save, or send it.
let keptUrl = null;
async function keep() {
  const playing = sheet.loops.filter((l) => !l.muted);
  if (!playing.length) { say(t("s5Empty")); return; }
  const beat = beatSeconds(BPM), longest = Math.max(...playing.map((l) => l.beats)) * beat;
  const secs = Math.min(24, Math.max(8, longest * 2)) + 1.5, rate = 44100;
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!OAC) return;
  if (sheet.step !== 4) go(4, false);
  const btn = $("keepBtn"); btn.disabled = true; btn.textContent = t("keeping");
  const off = new OAC(2, Math.ceil(secs * rate), rate), out = makeOut(off);
  for (const l of playing) {
    const loop = { ...l, start: 0.05, len: l.beats * beat };
    for (const n of notesBetween(loop, 0, secs - 1.5)) play(off, out, n.event.voice, n.time, midiOf(n.event, l), n.event.vel, (n.event.x - 0.5) * 1.2);
  }
  const buf = await off.startRendering();
  const wav = wavBytes(buf.getChannelData(0), buf.getChannelData(1), rate);
  if (keptUrl) URL.revokeObjectURL(keptUrl);
  const blob = new Blob([wav], { type: "audio/wav" });
  keptUrl = URL.createObjectURL(blob);
  const name = `first-sounds-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-")}.wav`;
  const box = $("kept");
  if (!box) { btn.disabled = false; return; }
  box.hidden = false; box.innerHTML = "";
  const label = para(t("kept", { secs: Math.round(secs) }));
  const audio = document.createElement("audio"); audio.src = keptUrl;
  const player = document.createElement("div");
  // the kept sound, played by the suite's own Play and Pause; the sheet falls quiet for it
  const listen = createTransport(player, { directions: ["forward"], clock: null, state: playState(false), label: t("listenBack"),
    words: { play: t("listenBack"), pause: t("pause"), ready: t("listenBack"), playing: t("listening"), paused: t("listenBack") },
    onToggle: async () => {
      if (!audio.paused) { audio.pause(); return; }
      if (soundOn) await toggleSound();
      audio.play().catch(() => {});
    } });
  for (const [type, on] of [["play", true], ["pause", false], ["ended", false]]) audio.addEventListener(type, () => listen.update({ state: playState(on) }));
  const row = document.createElement("div"); row.className = "es-row";
  const a = document.createElement("a"); a.className = "es-btn"; a.href = keptUrl; a.download = name; a.textContent = t("save");
  row.append(a);
  const file = new File([blob], name, { type: "audio/wav" });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    const s = document.createElement("button"); s.className = "es-btn"; s.type = "button"; s.textContent = t("share");
    s.addEventListener("click", () => navigator.share({ files: [file], title: t("title") }).catch(() => {}));
    row.append(s);
  }
  box.append(label, player, audio, row);
  btn.disabled = false; btn.textContent = t("keep");
  sheet.done.add(4); save(); renderSteps();
  say(t("kept", { secs: Math.round(secs) }));
}

/* ── 8. The coach: six short steps, in any order ───────────────────────── */
const STEPS = ["s1", "s2", "s3", "s4", "s5", "s6"];
function advanceWhen(i) {
  // a step counts as done once its thing has happened; nothing moves on by itself
  if (i === 0 && sheet.taps >= 1 && !sheet.done.has(0)) { sheet.done.add(0); save(); if (sheet.step === 0) renderCoach(); else renderSteps(); }
  if (i === 1 && !sheet.done.has(1)) { sheet.done.add(1); save(); renderCoach(); }
}
function go(i, focus = true) {
  sheet.step = Math.max(0, Math.min(STEPS.length - 1, i)); save(); renderCoach();
  if (sheet.step === 5) { $("doors").focus(); $("doors").scrollIntoView({ behavior: motion() === "full" ? "smooth" : "auto" }); return; }
  if (focus) $("coachTitle").focus();
}
function renderSteps() {
  const ol = $("steps"); ol.innerHTML = "";
  STEPS.forEach((s, i) => {
    const li = document.createElement("li"), b = document.createElement("button");
    b.type = "button"; b.className = "es-btn es-small"; b.textContent = String(i + 1);
    b.setAttribute("aria-label", `${t("stepOf", { n: i + 1, total: STEPS.length })}: ${t(s + "Title")}${sheet.done.has(i) ? `, ${t("stepDone")}` : ""}`);
    if (i === sheet.step) b.setAttribute("aria-current", "step");
    if (sheet.done.has(i)) b.classList.add("done");
    b.addEventListener("click", () => go(i));
    li.append(b); ol.append(li);
  });
  $("stepOf").textContent = t("stepOf", { n: sheet.step + 1, total: STEPS.length });
}
function pill(text, primary, onClick, id) {
  const b = document.createElement("button"); b.type = "button"; b.className = "es-btn" + (primary ? " es-primary" : ""); b.textContent = text;
  if (id) b.id = id; b.addEventListener("click", onClick); return b;
}
function para(text, cls) { const p = document.createElement("p"); p.textContent = text; if (cls) p.className = cls; return p; }
function renderCoach() {
  renderSteps();
  const s = STEPS[sheet.step], body = $("coachBody"), row = $("coachRow");
  $("coachTitle").textContent = t(s + "Title");
  body.innerHTML = ""; row.innerHTML = "";
  const did = sheet.done.has(sheet.step);
  if (s === "s1") {
    body.append(para(did ? t("s1After") : t("s1Text")), para(t("s1Keys"), "es-note"));
    row.append(pill(t("next"), did, () => go(1)), pill(t("playForMe"), false, async () => { if (!ctx || !soundOn) await startSound(); playForMe(); sheet.done.add(0); go(1, false); }));
  } else if (s === "s2") {
    body.append(para(did ? t("s2After") : t("s2Text")), para(t("s2Keys"), "es-note"));
    row.append(pill(t("back"), false, () => go(0)), pill(t("next"), did, () => go(2)));
    if (!sheet.loops.length) row.append(pill(t("playForMe"), false, async () => { if (!ctx || !soundOn) await startSound(); playForMe(); }));
  } else if (s === "s3") {
    body.append(para(t("s3Text")));
    const ul = document.createElement("ul"); ul.className = "found";
    for (const v of VOICES) {
      const li = document.createElement("li"), yes = sheet.found.has(v);
      li.className = "es-well" + (yes ? " yes" : "");
      // the sound comes first: its name shows only once you've heard it
      li.innerHTML = `<span class="shape" style="color:var(--v-${v})" aria-hidden="true">${yes ? SHAPES[v] : "·"}</span><span>${t("d_" + DIRECTION_OF[v])}</span><b>${yes ? t("v_" + v) : "?"}</b>`;
      ul.append(li);
    }
    body.append(ul, para(sheet.found.size >= 5 ? t("s3All") : t("s3Found", { n: sheet.found.size })));
    if (sheet.found.size >= 3) sheet.done.add(2);
    row.append(pill(t("back"), false, () => go(1)), pill(t("next"), sheet.found.size >= 3, () => go(3)));
  } else if (s === "s4") {
    body.append(para(t("s4Text")), para(t("s4Keys"), "es-note"));
    row.append(pill(t("back"), false, () => go(2)), pill(t("next"), did, () => go(4)));
    if (sheet.loops.length) row.append(pill(t("clear"), false, () => { sheet.loops.length = 0; selected = -1; save(); say(t("cleared")); renderCoach(); }));
  } else if (s === "s5") {
    body.append(para(sheet.loops.length ? t("s5Text") : t("s5Empty")));
    const box = document.createElement("div"); box.id = "kept"; box.className = "kept"; box.hidden = true;
    body.append(box, para(t("s5Everywhere"), "es-note"));
    row.append(pill(t("keep"), true, keep, "keepBtn"), pill(t("back"), false, () => go(3)), pill(t("next"), did, () => go(5)));
  } else {
    body.append(para(t("s6Text")));
    row.append(pill(t("back"), false, () => go(4)), pill(t("startAgain"), false, () => { sheet.loops.length = 0; sheet.found.clear(); sheet.done.clear(); sheet.taps = 0; go(0); say(t("cleared")); }));
  }
}

/* ── 9. Where next: the doors, with silent captioned clips ─────────────── */
const DOORS = [
  { id: "twirl", name: "doorTwirl", text: "doorTwirlText", href: "../twirl/", icon: "twirl" },
  { id: "proggenie", name: "doorProgGenie", text: "doorProgGenieText", href: "../proggenie/", icon: "proggenie" },
  { id: "serpe", name: "doorSerpe", text: "doorSerpeText", href: "../serpe/", icon: "mtilt" },
];
function renderDoors() {
  const box = $("cards"); box.innerHTML = "";
  const still = motion() !== "full";
  $("motionNote").hidden = !still;
  for (const d of DOORS) {
    const card = document.createElement("article"); card.className = "card es-card";
    const v = document.createElement("video");
    v.muted = true; v.loop = true; v.playsInline = true; v.controls = true; v.preload = "none";
    v.poster = `media/${d.id}.jpg`;
    v.setAttribute("aria-label", t("watch", { name: t(d.name) }) + ". " + t("videoCaption"));
    const src = document.createElement("source"); src.src = `media/${d.id}.mp4`; src.type = "video/mp4"; v.append(src);
    for (const l of ["en", "fr"]) {
      const tr = document.createElement("track"); tr.kind = "captions"; tr.srclang = l; tr.label = l === "fr" ? "Français" : "English";
      tr.src = `media/${d.id}.${l}.vtt`; if (l === lang) tr.default = true; v.append(tr);
    }
    if (!still) { v.autoplay = true; v.preload = "metadata"; }
    const body = document.createElement("div"); body.className = "body";
    body.innerHTML = `<h3><span class="icon" aria-hidden="true">${ICONS[d.icon] ?? ""}</span>${t(d.name)}</h3>`;
    body.append(para(t(d.text)));
    const a = document.createElement("a"); a.className = "es-btn es-primary"; a.href = d.href; a.textContent = t("open", { name: t(d.name) });
    body.append(a);
    card.append(v, body); box.append(card);
  }
  // play a clip only while it's on screen, and never when motion is reduced
  if (!still && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((en) => { const v = en.target; if (en.isIntersecting) v.play().catch(() => {}); else v.pause(); }), { threshold: 0.4 });
    box.querySelectorAll("video").forEach((v) => { v.autoplay = false; io.observe(v); });
  }
}

/* ── 10. Language ──────────────────────────────────────────────────────── */
function applyWords() {
  document.documentElement.lang = lang;
  document.title = `${t("title")} · MTILT`;
  document.querySelectorAll("[data-w]").forEach((n) => { n.textContent = t(n.dataset.w); });
  frame.head.querySelector(".nm").textContent = t("title");
  frame.head.querySelector(".k").textContent = t("kind");
  frame.head.querySelector(".mtf-cluster").lang = "en";   // Display and play has only English words so far
  transport.update({ words: playWords(), label: t("sound") });
  stage.setAttribute("aria-label", t("stageLabel"));
  const other = lang === "en" ? "fr" : "en";
  $("langBtn").textContent = t("other"); $("langBtn").lang = other;
  renderCoach(); renderDoors();
  frame.foot.querySelector(".mtf-msg").dataset.idle = describeSheet(sheet.loops, t);
  caption("");
}
$("langBtn").addEventListener("click", () => {
  lang = lang === "en" ? "fr" : "en"; t = wordsFor(lang); store.set("mtilt:first-sounds:lang", lang); applyWords();
});

applyWords();
$("invite").hidden = sheet.loops.length > 0;
if (location.hash === "#doors") $("doors").scrollIntoView();
// For tests and captures: the page's state, read only.
window.firstSounds = { sheet, get ctx() { return ctx; }, playForMe, keep, go };
