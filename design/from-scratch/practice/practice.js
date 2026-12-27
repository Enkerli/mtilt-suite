// SPDX-License-Identifier: CC0-1.0
/**
 * Practice, laid out from scratch around the turn (design/from-scratch/README.md, "Practice").
 *
 * The ring is the clock: one arc per bar, coloured by whose turn it is (the line or call, yours, the reply),
 * with the phase in words in the middle, large enough to read from across a room, and the suite's transport under it
 * (reverse, ping-pong, forward: the direction is how the line plays each round; your turn always runs forward). The
 * line runs as a lane beside the ring, pitch up and time across, with no keyboard drawn on its side. You play on
 * the set surface; with the chord's scale shown, its marks follow the chords. What you played is listed by bar
 * and beat, as played (unquantized), to keep or leave.
 *
 * Real partner: the line, the chords and the reply come from Practice's own pure code (docs/excerpts/practice.mjs:
 * starterLine, answer); the sound is Menagerie's Clair through the shared worklet.
 */
import { mountPluginFrame } from "../../../packages/ui/components/plugin-frame.js";
import { createTransport, bindPlayKey } from "../../../packages/ui/components/transport.js";
import { initialPlayState, playReducer, isPlaying } from "../../../packages/ui/playback.js";
import { makePreset } from "../../../packages/menagerie/src/preset.js";
import { getEngine } from "../../../packages/menagerie/src/engines/index.js";
import { STARTERS, starterLine, answer, placeOf, chordAt, parseChord, chordScale } from "../../../docs/excerpts/practice.mjs";
import { openVoice, createMpe } from "../shared/audio.js";
import { createRibbons } from "../shared/ribbon.js";
import { makeSet, pitchWords, PC_NAMES } from "../shared/set.js";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const COL = { line: "--es-dim-expr", you: "--es-dim-pressure", reply: "--es-dim-slide", count: "--es-border-strong" };

const frame = mountPluginFrame({ app: "practice", idle: "Choose how to practise, then press play: forward, reversed or ping-pong." });
frame.setStatus({ input: "Touch and computer keys", output: "Sound starts when you press play", clock: "Own, 92 BPM" });

// the way in, in the head
const slot = document.createElement("div");
slot.className = "fs";
slot.innerHTML = `<fieldset class="seg" id="pr-mode"><legend>How to practise</legend>
  <label><input type="radio" name="mode" value="along" checked>Play along</label>
  <label><input type="radio" name="mode" value="trade">Trade phrases</label></fieldset>`;
frame.slot.append(slot);

$("pr-starter").innerHTML = STARTERS.filter((s) => s.kind === "line").map((s) => `<option value="${s.id}">${esc(s.title)}</option>`).join("");
let line = starterLine("melody");
let mode = "along";

// ── the cycle: what each bar is for ───────────────────────────────────────
const BPB = () => line.beatsPerBar;
function plan() {
  const bar = BPB();
  if (mode === "along") return { beats: line.bars * bar, bars: Array.from({ length: line.bars }, () => "line") };
  return { beats: 6 * bar, bars: ["line", "line", "you", "you", "reply", "reply"] };
}
const PHASE_WORDS = { count: "Count in", line: "Listen", you: "Your turn", reply: "Reply" };

// ── the ring ──────────────────────────────────────────────────────────────
const TAU = Math.PI * 2;
function arc(r, a0, a1) {
  const p = (a) => [120 + r * Math.sin(a), 120 - r * Math.cos(a)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `M ${x0} ${y0} A ${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1} ${y1}`;
}
function drawRing(pos = null) {
  const pl = plan(), n = pl.bars.length, gap = 0.05, svg = $("pr-ring");
  const cur = pos == null || pos.count ? -1 : Math.floor(pos.beat / BPB());
  let html = `<circle cx="120" cy="120" r="104" fill="none" stroke="var(--es-border)" stroke-width="1"/>`;
  pl.bars.forEach((role, i) => {
    const a0 = (i / n) * TAU + gap, a1 = ((i + 1) / n) * TAU - gap, on = i === cur;
    html += `<path d="${arc(104, a0, a1)}" fill="none" stroke="var(${COL[role]})" stroke-width="${on ? 18 : 10}" stroke-linecap="round" ${role === "reply" ? 'stroke-dasharray="2 5"' : ""} opacity="${cur < 0 || on ? 1 : 0.55}"/>`;
    const [lx, ly] = [120 + 84 * Math.sin((a0 + a1) / 2), 120 - 84 * Math.cos((a0 + a1) / 2)];
    html += `<text x="${lx}" y="${ly + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--es-fg-muted)" font-family="var(--es-font-mono)">${i + 1}</text>`;
  });
  if (pos && !pos.count) {
    const a = (pos.beat / pl.beats) * TAU;
    html += `<line x1="120" y1="120" x2="${120 + 116 * Math.sin(a)}" y2="${120 - 116 * Math.cos(a)}" stroke="var(--es-fg)" stroke-width="2" stroke-linecap="round"/>`;
  }
  svg.innerHTML = html;
  const roles = [...new Set(pl.bars)];
  $("pr-legend").innerHTML = roles.map((r) => `<span class="${r === "reply" ? "dash" : ""}" style="--c: var(${COL[r]})">${r === "line" ? (mode === "trade" ? "The call" : "The line") : r === "you" ? "Your turn" : "The reply"}</span>`).join("") + (mode === "along" ? `<span style="--c: var(${COL.you})">Your notes</span>` : "");
  $("pr-beats").innerHTML = Array.from({ length: BPB() }, (_, i) => `<i class="${pos && Math.floor(pos.beat % BPB()) === i ? "on" : ""}"></i>`).join("");
}

// ── the lane ──────────────────────────────────────────────────────────────
const cv = $("pr-canvas");
const css = (n) => getComputedStyle(cv).getPropertyValue(n).trim() || "#888";
let mine = [], reply = [], passMine = [];
function drawLane(beat = null) {
  const dpr = devicePixelRatio || 1, w = cv.clientWidth || 600, h = cv.clientHeight || 200, pl = plan();
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  const g = cv.getContext("2d");
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.fillStyle = css("--es-bg-sunken"); g.fillRect(0, 0, w, h);
  const all = [...line.notes, ...mine, ...reply].map((n) => n.pitch);
  const lo = Math.min(...all, 60) - 2, hi = Math.max(...all, 72) + 2;
  const X = (b) => (b / pl.beats) * w, Y = (p) => h - 16 - ((p - lo) / (hi - lo)) * (h - 24);
  // bars and chords
  g.font = `500 13px ${css("--es-font-mono")}`;
  for (let b = 0; b <= pl.beats; b += BPB()) { g.strokeStyle = css("--es-border-strong"); g.lineWidth = 1; g.beginPath(); g.moveTo(X(b) + 0.5, 0); g.lineTo(X(b) + 0.5, h); g.stroke(); }
  // which line notes sound where in the cycle
  const shown = lineFor(curCycle);
  const chordsShown = mode === "along" ? line.chords : line.chords.filter((c) => c.start < 2 * BPB());
  for (const c of chordsShown) { g.fillStyle = css("--es-fg-2"); g.fillText(c.name, X(c.start) + 4, 12); }
  // the line's set as quiet lines (the first chord's scale), named on the left
  const sc = chordScale(parseChord(line.chords[0]?.name));
  for (let p = Math.ceil(lo); p <= hi; p++) if (sc.includes(((p % 12) + 12) % 12)) { g.strokeStyle = css("--es-border"); g.beginPath(); g.moveTo(0, Y(p) + 0.5); g.lineTo(w, Y(p) + 0.5); g.stroke(); }
  const bar = (n, color, dash = false, off = 0) => {
    g.fillStyle = color; g.strokeStyle = color;
    const x = X(n.start + off), y = Y(n.pitch), ww = Math.max(4, X(n.len) - 2);
    if (dash) { g.lineWidth = 2; g.setLineDash([3, 3]); g.strokeRect(x, y - 4, ww, 8); g.setLineDash([]); } else { g.beginPath(); g.roundRect ? g.roundRect(x, y - 4, ww, 8, 4) : g.rect(x, y - 4, ww, 8); g.fill(); }
  };
  for (const n of shown) bar(n, css(COL.line));
  for (const n of reply) bar(n, css(COL.reply), true);
  for (const n of mine) bar(n, css(COL.you));
  if (beat != null) { g.strokeStyle = css("--es-fg"); g.lineWidth = 2; g.beginPath(); g.moveTo(X(beat), 0); g.lineTo(X(beat), h); g.stroke(); }
}
new ResizeObserver(() => drawLane()).observe(cv);

// ── sound and clock ───────────────────────────────────────────────────────
let curCycle = 0, direction = "forward", pstate = initialPlayState();
let countIn = 0, voice = null, mpe = null, running = false, t0 = 0, timer = 0, scheduled = new Set(), lastPhase = "", cycleN = 0;
const bpm = () => Math.max(40, Math.min(200, Number($("pr-bpm").value) || 92));
const spb = () => 60 / bpm();
async function ensureVoice() {
  if (voice) return voice;
  voice = await openVoice();
  mpe = createMpe(voice);
  const e = getEngine("clair");
  voice.load(makePreset({ engine: "clair", params: e.presets.Clearwater, name: "Clair: Clearwater" }));
  return voice;
}
function position() {
  const beatsIn = (voice.ctx.currentTime - t0) / spb(), count = countIn;
  if (beatsIn < count) return { count: true, beat: beatsIn, raw: beatsIn };
  const b = beatsIn - count, L = plan().beats;
  return { count: false, beat: b % L, cycle: Math.floor(b / L), raw: beatsIn };
}
/** The line as it plays in a given round: as written going forward; turned around (its last note first) going in
 *  reverse, and on every second round in ping-pong. Only the line turns: the count-in, your turn, the reply and the
 *  chords keep going forward. */
function lineFor(cycle = 0) {
  const span = mode === "along" ? plan().beats : 2 * BPB();
  const base = mode === "along" ? line.notes : line.notes.filter((n) => n.start < 2 * BPB());
  const back = direction === "reverse" || (direction === "pingpong" && cycle % 2 === 1);
  return back ? base.map((n) => ({ ...n, start: Math.max(0, span - n.start - n.len) })) : base.map((n) => ({ ...n }));
}
function cycleNotes(cycle = 0) {
  const ln = lineFor(cycle).map((n) => ({ ...n, role: "line" }));
  return mode === "along" ? ln : [...ln, ...reply.map((n) => ({ ...n, role: "reply" }))];
}
function tick() {
  const pos = position(), pl = plan(), now = voice.ctx.currentTime, count = countIn;
  // schedule what falls in the next quarter second: the clicks and the partner's notes
  const ahead = 0.25, beatAt = (cycle, b) => t0 + (count + cycle * pl.beats + b) * spb();
  for (let k = Math.ceil((now - t0) / spb()); (t0 + k * spb()) < now + ahead; k++) {
    const key = `c${k}`;
    if (scheduled.has(key) || k < 0) continue;
    scheduled.add(key);
    if ($("pr-click").checked) voice.click(t0 + k * spb() - now, (k - count) % BPB() === 0);
  }
  if (!pos.count) {
    for (const cyc of [pos.cycle, pos.cycle + 1]) {
      for (const [i, n] of cycleNotes(cyc).entries()) {
        const at = beatAt(cyc, n.start), key = `n${cyc}:${n.role}:${i}`;
        if (at < now - 0.08 || at > now + ahead || scheduled.has(key)) continue;
        scheduled.add(key);
        const t = Math.max(0, at - now - 0.05);
        voice.schedule([{ t, midi: [0x90, Math.round(n.pitch), n.vel ?? 90] }, { t: t + n.len * spb() * 0.95, midi: [0x80, Math.round(n.pitch), 64] }]);
      }
    }
  }
  // the phase, announced once when it changes
  const role = pos.count ? "count" : pl.bars[Math.floor(pos.beat / BPB())];
  const barIn = pos.count ? 1 : Math.floor(pos.beat / BPB()) - pl.bars.indexOf(role) + 1, barsOf = pos.count ? 1 : pl.bars.filter((r) => r === role).length;
  const phase = mode === "along" && role === "line" ? "Play along" : PHASE_WORDS[role];
  if (phase !== lastPhase) {
    if (lastPhase === "Your turn") endTurn();
    lastPhase = phase;
    $("pr-phase").setAttribute("aria-live", $("pr-announce").checked ? "polite" : "off");
    $("pr-phase").textContent = phase;
    if ($("pr-speak").checked && globalThis.speechSynthesis) speechSynthesis.speak(new SpeechSynthesisUtterance(phase));
  }
  if (mode === "along" && pos.cycle > (tick.lastCycle ?? 0)) { endPass(); }
  tick.lastCycle = pos.cycle ?? 0;
  curCycle = pos.cycle ?? 0;
  $("pr-where").textContent = `bar ${barIn} of ${barsOf} · beat ${Math.floor(pos.beat % BPB()) + 1}`;
  drawRing(pos);
  drawLane(pos.count ? null : pos.beat);
  if (!pos.count) followChord(pos.beat);
}
async function start() {
  await ensureVoice();
  running = true; scheduled.clear(); cycleN = 0; countIn = $("pr-count").checked ? BPB() : 0; lastPhase = ""; tick.lastCycle = 0; mine = []; passMine = []; reply = mode === "trade" ? [] : reply;
  t0 = voice.ctx.currentTime + 0.15; curCycle = 0;
  setPlaying(true);
  frame.setStatus({ input: "Touch and computer keys", output: { text: voice.outputWords, on: true }, clock: `Own, ${bpm()} BPM` });
  timer = setInterval(tick, 40);
}
function stop() {
  running = false; clearInterval(timer); voice?.stop(); mpe?.allOff();
  setPlaying(false); curCycle = 0; $("pr-phase").textContent = "Paused"; $("pr-where").textContent = "Press play to go again from the count-in";
  drawRing(); drawLane();
}
// The suite's transport: the lit direction plays and pauses, another direction changes how the line plays.
const transport = createTransport($("pr-transport"), {
  directions: ["reverse", "pingpong", "forward"], direction, state: pstate, loop: null, clock: null, label: "Play the line",
  onDirection: (d) => { direction = d; transport.update({ direction }); drawLane(); frame.say(d === "forward" ? "The line plays as written." : d === "reverse" ? "The line plays turned around, last note first. Your turn still runs forward." : "The line plays as written, then turned around, round after round."); },
  onToggle: () => toggle(),
});
function setPlaying(on) { if (isPlaying(pstate) !== on) { pstate = playReducer(pstate, { type: "toggle" }); transport.update({ state: pstate }); } }
function toggle() { if (running) stop(); else start().catch((e) => { setPlaying(false); frame.say(`No sound: ${e.message}`); }); }
bindPlayKey(() => toggle());
const nudge = (d) => { $("pr-bpm").value = bpm() + d; frame.setStatus({ input: "Touch and computer keys", output: voice ? voice.outputWords : "Sound starts when you press play", clock: `Own, ${bpm()} BPM` }); };
$("pr-slower").onclick = () => nudge(-4); $("pr-faster").onclick = () => nudge(4);

// ── what you play ─────────────────────────────────────────────────────────
const held = new Map();
let surface = null;
function handle(ev) {
  if (!mpe) { ensureVoice().then(() => handle(ev)).catch((e) => frame.say(`No sound: ${e.message}`)); return; }
  mpe[ev.type](ev.id, ev.pitch, ev);
  if (!running) return;
  const pos = position();
  if (pos.count) return;
  if (ev.type === "on") held.set(ev.id, { start: pos.beat, pitch: ev.pitch, vel: 96 });
  else if (ev.type === "move" && held.has(ev.id)) held.get(ev.id).pitch = ev.pitch;
  else if (ev.type === "off" && held.has(ev.id)) {
    const n = held.get(ev.id); held.delete(ev.id);
    n.len = Math.max(0.1, pos.beat - n.start);
    mine.push(n); passMine.push(n);
  }
}
function endTurn() {
  const pl = plan(), from = pl.bars.indexOf("you") * BPB();
  const own = mine.filter((n) => n.start >= from).map((n) => ({ ...n, start: n.start - from, pitch: Math.round(n.pitch) }));
  reply = answer(own, line, { from: 0, to: 0, turn: 2 * BPB(), seed: ++cycleN }).map((n) => ({ ...n, start: n.start + pl.bars.indexOf("reply") * BPB() }));
  listHeard(mine.filter((n) => n.start >= from), "your turn");
  mine = [];
}
function endPass() {
  if (!passMine.length) return;
  listHeard(passMine, "that time round");
  passMine = []; mine = [];
}
let heard = [];
function listHeard(ns, when) {
  heard = ns.map((n) => ({ ...n }));
  $("pr-heard").innerHTML = heard.map((n, i) => `<li><div class="item"><span><b>${pitchWords(n.pitch)}</b> on ${placeOf(n.start, BPB())}</span><span class="acts"><button type="button" class="btn" data-i="${i}" data-act="keep">Keep</button>${mode === "along" ? `<button type="button" class="btn" data-i="${i}" data-act="add">Add to line</button>` : ""}</span></div></li>`).join("") || `<li class="note" style="padding:6px 10px">Nothing played ${when}.</li>`;
  $("pr-keep-all").disabled = !heard.length;
}
$("pr-heard").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-act]");
  if (!b) return;
  const n = heard[Number(b.dataset.i)];
  if (b.dataset.act === "add") {
    line.notes.push({ start: n.start, len: n.len, pitch: Math.round(n.pitch), vel: 90 });
    frame.confirm(`Added your ${pitchWords(n.pitch, { cents: false })} on ${placeOf(n.start, BPB())} to the line.`, [{ label: "Undo", run: () => { line.notes.pop(); drawLane(); frame.say("The line is back as it was."); } }]);
    drawLane();
  } else frame.confirm(`Kept your ${pitchWords(n.pitch)} on ${placeOf(n.start, BPB())} as a take · in this browser (prototype: nothing is saved).`);
  b.disabled = true;
});
$("pr-keep-all").onclick = () => frame.confirm(`Kept ${heard.length} notes as a take · in this browser · MIDI with bends (prototype: nothing is saved).`, [{ label: "Open in Take Player", run: () => frame.say("Prototype: the Take Player would open on it.") }]);

// Four ribbons, following the chords (the lanes Swoop offers): guide tones, chord tones, the chord's scale, the next chord's tones
let chordShown = "";
const stab = [100, 80, 30, 80];
const setOf = (root, pcs) => makeSet(root, pcs.map((p) => (p - root + 12) % 12));
function ribbonsFor(span) {
  const c = parseChord(span?.name) ?? parseChord("C");
  const i = Math.max(0, line.chords.indexOf(span)), nextSpan = line.chords[(i + 1) % Math.max(1, line.chords.length)];
  const n = parseChord(nextSpan?.name) ?? c;
  const third = c.tones.find((t) => [3, 4].includes((t - c.root + 12) % 12)), seventh = c.tones.find((t) => [10, 11, 9].includes((t - c.root + 12) % 12));
  const guides = [third, seventh].filter((t) => t != null), gpc = guides.map((t) => ((t % 12) + 12) % 12);
  return [
    { name: "Guides", tag: c.name, set: setOf(c.root, guides.length ? guides : [c.root]), low: 55, high: 79, stability: stab[0] },
    { name: "Chord", tag: c.name, set: setOf(c.root, c.tones), low: 55, high: 79, stability: stab[1], guides: gpc },
    { name: "Scale", tag: c.name, set: setOf(c.root, chordScale(c)), low: 55, high: 79, stability: stab[2], guides: gpc },
    { name: `→ ${n.name}`, tag: "next", set: setOf(n.root, n.tones), low: 55, high: 79, stability: stab[3] },
  ];
}
function followChord(beat) {
  if (!$("pr-scale").checked || !surface) return;
  const lb = mode === "along" ? beat : beat % (2 * BPB());
  const span = chordAt(line.chords, lb);
  if (!span || span.name === chordShown) return;
  chordShown = span.name;
  surface.update({ ribbons: ribbonsFor(span) });
}
function drawSurface() {
  chordShown = line.chords[0]?.name ?? "";
  surface = createRibbons($("pr-surface"), { ribbons: ribbonsFor(line.chords[0]), bend: 1, label: "Your part", onNote: handle, onStability: (k, v) => { stab[k] = v; } });
}

// ── settings ──────────────────────────────────────────────────────────────
function setMode(m) {
  mode = m; reply = []; mine = []; heard = [];
  $("pr-heard").innerHTML = `<li class="note" style="padding:6px 10px">${m === "along" ? "What you play appears here, by bar and beat, after each time round." : "What you played in your turn appears here when the reply starts."}</li>`;
  frame.setCurrent({ label: line.title, detail: m === "along" ? `${line.bars} bars, looping` : "Listen 2 bars · your turn 2 · reply 2", changed: false });
  $("pr-line-name").textContent = line.title;
  drawRing(); drawLane();
}
document.querySelectorAll("#pr-mode input").forEach((r) => (r.onchange = () => { if (running) stop(); setMode(r.value); frame.say(r.value === "along" ? "Play along: the line loops, and what you play sits beside it." : "Trade phrases: listen for two bars, answer for two, hear the reply."); }));
$("pr-starter").onchange = () => { if (running) stop(); line = starterLine($("pr-starter").value); drawSurface(); setMode(mode); };
$("pr-scale").onchange = () => { chordShown = ""; if (!$("pr-scale").checked) surface.update({ ribbons: ribbonsFor(line.chords[0]) }); };
frame.setContinue([
  { label: "Play this line in Menagerie", note: "With your additions, as MIDI", run: () => ({ text: "Prototype: Menagerie would open with this line." }) },
  { label: "Trace a take of it", unavailable: "Trace reads recordings; keep a take first", run: () => {} },
]);

drawSurface();
setMode("along");
