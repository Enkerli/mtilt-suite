// SPDX-License-Identifier: CC0-1.0
/**
 * Trace, laid out from scratch as an editor (design/from-scratch/README.md, "Trace").
 *
 * The suite's transport at the top (createTransport: reverse, ping-pong, forward); the traced line as the stage, drawn as unquantized pitch over time against the set's
 * pitch classes (or every semitone, or nothing), with no piano strip beside it; the phrases as a strip under the
 * stage that doubles as navigation; an inspector that corrects the marked passage. Everything a pointer does on
 * the stage has a key and a field: the cursor moves with arrows, [ and ] mark the passage, R reads the cursor.
 *
 * Real tracking: the test lines are packages/trace's synthetic bench (render), traced by packages/trace's track.
 * Corrections here act on the curve directly (the shipped page re-traces with hints); the layout is the point.
 */
import { mountPluginFrame } from "../../../packages/ui/components/plugin-frame.js";
import { scenes, render } from "../../../packages/trace/src/bench.js";
import { track, asMidi } from "../../../packages/trace/src/track.js";
import { vibrato } from "../../../packages/trace/src/describe.js";
import { parsePitch } from "../../../apps/trace/editor.mjs";
import { createTransport, bindPlayKey } from "../../../packages/ui/components/transport.js";
import { initialPlayState, playReducer, isPlaying } from "../../../packages/ui/playback.js";
import { createSetPicker } from "../shared/set-picker.js";
import { createRange } from "../shared/range.js";
import { makeSet, membersBetween, nearestInSet, pitchWords, hz, PC_NAMES } from "../shared/set.js";

const $ = (id) => document.getElementById(id);
const frame = mountPluginFrame({ app: "trace", idle: "Press the lit direction to hear, or focus the line and use the arrow keys." });

// head slot: which line
const slot = document.createElement("div");
slot.className = "fs row tight";
slot.innerHTML = `<label class="sr-only" for="tr-line">Line</label><select id="tr-line"></select>
  <label class="btn">Open a recording…<input type="file" id="tr-file" accept="audio/*" class="sr-only"></label>`;
frame.slot.append(slot);
const SC = scenes().filter((s) => ["sax", "voice", "bass", "lead-saw"].includes(s.id));
$("tr-line").innerHTML = SC.map((s) => `<option value="${s.id}">${s.label.replace(/ \(.*\)$/, "")} test line</option>`).join("");

// ── state ─────────────────────────────────────────────────────────────────
let audio = null;            // { x, sampleRate, name, kind }
let curve = null, pitch = null, step = 0.005;
let view = [0, 1], yr = [48, 72];
let cursor = 0, passage = null, fix = null, candidate = null;
const undo = [];
let set = makeSet(7, [0, 2, 3, 5, 7, 9, 10], "dorian");
const picker = createSetPicker($("tr-set"), { set, label: "Reference", title: "The set the lines show", hint: "Trace draws these pitch classes behind the line, as a reference, not a score.", onChange: (s) => { set = s; draw(); facts(); } });

function load(a, preset) {
  audio = a;
  frame.say(`Tracing ${a.name}…`);
  setTimeout(() => {
    const t0 = performance.now();
    curve = track(a.x, a.sampleRate, { preset });
    pitch = asMidi(curve);
    step = curve.hop / curve.sampleRate;
    const voiced = [...pitch].filter((m) => m === m).sort((p, q) => p - q);
    yr = voiced.length ? [Math.floor(voiced[Math.floor(voiced.length * 0.02)]) - 3, Math.ceil(voiced[Math.floor(voiced.length * 0.98)]) + 3] : [48, 72];
    view = [0, a.x.length / a.sampleRate];
    range.update({ max: Math.max(0.05, a.x.length / a.sampleRate), values: [0, 0] });
    cursor = 0; passage = null; undo.length = 0; candidate = null;
    $("tr-took").textContent = `Traced in ${Math.round(performance.now() - t0)} ms`;
    frame.setCurrent({ label: a.name, detail: `${view[1].toFixed(1)} s`, changed: false });
    frame.setStatus({ input: a.kind === "file" ? `Audio file · ${a.name}` : "Test line · made by Trace's bench", output: "This browser", clock: "Own" });
    frame.say(`${a.name}: ${phrases().length} phrases traced. Press Hear, or choose a phrase.`);
    refresh();
  }, 20);
}
function loadScene(id) {
  const s = SC.find((v) => v.id === id);
  const r = render(s.ph, s.timbre, s.opts);
  $("tr-preset").value = s.preset;
  load({ x: r.x, sampleRate: r.sampleRate, name: `${s.label.replace(/ \(.*\)$/, "")} test line`, kind: "demo" }, s.preset);
}
$("tr-line").onchange = () => loadScene($("tr-line").value);
$("tr-file").onchange = async () => {
  const f = $("tr-file").files[0];
  if (!f) return;
  try {
    ctx ??= new AudioContext();
    const buf = await ctx.decodeAudioData(await f.arrayBuffer());
    const x = new Float32Array(buf.length);
    for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < x.length; i++) x[i] += d[i] / buf.numberOfChannels; }
    load({ x, sampleRate: buf.sampleRate, name: f.name.replace(/\.[^.]+$/, ""), kind: "file" }, $("tr-preset").value);
  } catch (e) { frame.say(`Couldn't open ${f.name}: ${e.message}. Trace reads WAV, MP3, AAC and FLAC where this browser does.`); }
};
$("tr-retrace").onclick = () => audio && load(audio, $("tr-preset").value);

// ── phrases from the working line ─────────────────────────────────────────
function phrases(src = pitch) {
  const out = [];
  if (!src) return out;
  const gap = Math.round(0.08 / step);
  for (let k = 0; k < src.length;) {
    if (src[k] !== src[k]) { k++; continue; }
    let j = k, silent = 0;
    while (j < src.length && silent <= gap) { if (src[j] === src[j]) silent = 0; else silent++; j++; }
    const end = j - silent, ms = [];
    for (let i = k; i < end; i++) if (src[i] === src[i]) ms.push(src[i]);
    if (end - k > 4) { ms.sort((a, b) => a - b); out.push({ n: out.length + 1, t0: k * step, t1: end * step, low: ms[Math.floor(ms.length * 0.05)], high: ms[Math.floor(ms.length * 0.95)] }); }
    k = j;
  }
  return out;
}
const phraseWords = (p) => `Phrase ${p.n}, ${p.t0.toFixed(2)} to ${p.t1.toFixed(2)} s, ${Math.round(p.low) === Math.round(p.high) ? `around ${pitchWords(p.low, { cents: false })}` : `${pitchWords(p.low, { cents: false })} to ${pitchWords(p.high, { cents: false })}`}`;

// ── the stage ─────────────────────────────────────────────────────────────
const cv = $("tr-canvas");
const css = (name) => getComputedStyle(cv).getPropertyValue(name).trim() || "#888";
const X = (t, w) => ((t - view[0]) / (view[1] - view[0])) * w;
const T = (x, w) => view[0] + (x / w) * (view[1] - view[0]);
const Y = (m, h) => h - ((m - yr[0]) / (yr[1] - yr[0])) * h;
let playhead = null;
function draw() {
  if (!curve) return;
  const dpr = devicePixelRatio || 1, w = cv.clientWidth || 800, h = cv.clientHeight || 300;
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  const g = cv.getContext("2d");
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, w, h);
  g.fillStyle = css("--es-bg-raised"); g.fillRect(0, 0, w, h);
  g.font = `500 13px ${css("--es-font-mono")}`;
  // reference
  const ref = document.querySelector("#tr-ref input:checked").value;
  if (ref !== "none") {
    const names = []; // labels wait until every line is drawn, then only those with room are written
    for (let m = Math.ceil(yr[0]); m <= Math.floor(yr[1]); m++) {
      const member = set.pcs.includes(((m % 12) + 12) % 12);
      if (ref === "set" && !member) continue;
      const y = Math.round(Y(m, h)) + 0.5;
      g.strokeStyle = member ? css("--es-border-strong") : css("--es-border");
      g.lineWidth = ((m % 12) + 12) % 12 === set.tonic ? 2 : 1;
      g.setLineDash(member ? [] : [2, 4]);
      g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
      if (member || (yr[1] - yr[0]) < 30) names.push({ m, y, rank: ((m % 12) + 12) % 12 === set.tonic ? 0 : member ? 1 : 2 });
    }
    g.setLineDash([]);
    // a name every 20 px at most: the tonic first, then the set's notes, then the rest
    const kept = [];
    for (const n of names.sort((a, b) => a.rank - b.rank || a.m - b.m)) if (kept.every((k) => Math.abs(k.y - n.y) >= 20)) kept.push(n);
    g.fillStyle = css("--es-fg-muted");
    for (const n of kept) g.fillText(pitchWords(n.m), 6, n.y - 3);
  }
  // passage
  if (passage) {
    const a = X(passage[0], w), b = X(passage[1], w);
    g.fillStyle = css("--es-fg") + "14";
    g.fillRect(a, 0, b - a, h);
    g.strokeStyle = css("--es-fg-2"); g.lineWidth = 2;
    for (const x of [a, b]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  }
  // the line, then a change waiting to be applied
  line(g, pitch, w, h, css("--es-accent"), 2.5, []);
  if (candidate) line(g, candidate, w, h, css("--es-dim-slide"), 2.5, [6, 4], passage);
  // cursor and playhead
  g.strokeStyle = css("--es-fg"); g.lineWidth = 1.5;
  const cx = X(cursor, w); g.beginPath(); g.moveTo(cx, 0); g.lineTo(cx, h); g.stroke();
  if (playhead != null) { g.strokeStyle = css("--es-dim-bend"); g.lineWidth = 2; const px = X(playhead, w); g.beginPath(); g.moveTo(px, 0); g.lineTo(px, h); g.stroke(); }
  $("tr-read").textContent = readWords();
}
function line(g, src, w, h, color, width, dash, only = null) {
  g.strokeStyle = color; g.lineWidth = width; g.setLineDash(dash); g.lineJoin = "round";
  const k0 = Math.max(0, Math.floor((only ? only[0] : view[0]) / step) - 1), k1 = Math.min(src.length, Math.ceil((only ? only[1] : view[1]) / step) + 1);
  let open = false;
  g.beginPath();
  for (let k = k0; k < k1; k++) {
    const m = src[k];
    if (m !== m) { open = false; continue; }
    const x = X(k * step, w), y = Y(m, h);
    if (open) g.lineTo(x, y); else g.moveTo(x, y);
    open = true;
  }
  g.stroke(); g.setLineDash([]);
}
function readWords() {
  const k = Math.min(pitch.length - 1, Math.round(cursor / step)), m = pitch[k];
  const ph = phrases().find((p) => cursor >= p.t0 && cursor <= p.t1);
  const near = m === m ? nearestInSet(set, m) : null;
  return `${cursor.toFixed(2)} s · ${m === m ? `${pitchWords(m)} · ${Math.round((m - near) * 100) >= 0 ? "+" : "−"}${Math.abs(Math.round((m - near) * 100))}¢ from ${PC_NAMES[((near % 12) + 12) % 12]}` : "silent"}${ph ? ` · phrase ${ph.n}` : ""}`;
}
const total = () => (audio ? audio.x.length / audio.sampleRate : 1);

// pointer on the stage: a tap sets the cursor, a drag marks the passage (keys and fields do the same)
let down = null;
cv.addEventListener("pointerdown", (e) => { const r = cv.getBoundingClientRect(); down = { x: e.clientX - r.left, t: T(e.clientX - r.left, r.width) }; cv.setPointerCapture?.(e.pointerId); cursor = down.t; draw(); });
cv.addEventListener("pointermove", (e) => {
  if (!down) return;
  const r = cv.getBoundingClientRect(), x = e.clientX - r.left;
  if (Math.abs(x - down.x) < 6) return;
  const t = T(x, r.width);
  setPassage(Math.min(down.t, t), Math.max(down.t, t), false);
});
cv.addEventListener("pointerup", () => { if (down && passage) announcePassage(); down = null; });
cv.addEventListener("keydown", (e) => {
  const big = e.shiftKey ? 0.1 : 0.01;
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); cursor = Math.max(0, Math.min(total(), cursor + (e.key === "ArrowRight" ? big : -big))); follow(); draw(); }
  else if (e.key === "[") { setPassage(cursor, passage ? Math.max(cursor + 0.02, passage[1]) : Math.min(total(), cursor + 0.5)); }
  else if (e.key === "]") { setPassage(passage ? Math.min(passage[0], cursor - 0.02) : Math.max(0, cursor - 0.5), cursor); }
  else if (e.key === "Enter") { e.preventDefault(); hear(true); }
  else if (e.key.toLowerCase() === "r") { $("tr-live").textContent = ""; $("tr-live").textContent = readWords(); }
});
function follow() { const span = view[1] - view[0]; if (cursor < view[0] || cursor > view[1]) { view = [Math.max(0, cursor - span / 2), Math.max(0, cursor - span / 2) + span]; } }
function zoom(f) { const span = Math.min(total(), Math.max(0.2, (view[1] - view[0]) * f)), c = passage ? (passage[0] + passage[1]) / 2 : cursor; const a = Math.max(0, Math.min(total() - span, c - span / 2)); view = [a, a + span]; draw(); strip(); }
$("tr-zin").onclick = () => zoom(0.5);
$("tr-zout").onclick = () => zoom(2);
$("tr-zall").onclick = () => { view = [0, total()]; draw(); strip(); };
new ResizeObserver(() => draw()).observe(cv);

// ── the passage and the inspector ─────────────────────────────────────────
function setPassage(a, b, say = true) {
  a = Math.max(0, a); b = Math.min(total(), b);
  if (b - a < 0.02) return;
  passage = [a, b];
  candidate = null;
  range.update({ max: Math.max(0.05, total()), values: [a, b] });
  inspector(); draw(); strip();
  if (say) announcePassage();
}
const announcePassage = () => frame.say(`Passage ${passage[0].toFixed(2)} to ${passage[1].toFixed(2)} s marked. Choose what sounds there.`);
const range = createRange($("tr-range"), { label: "Passage", min: 0, max: 1, step: 0.01, values: [0, 0], names: ["Start", "End"],
  format: (v) => `${v.toFixed(2)} s`, parse: (t) => Number(String(t).replace(",", ".").replace(/s$/, "")),
  onChange: (a, b) => { if (!passage || Math.abs(a - passage[0]) > 1e-6 || Math.abs(b - passage[1]) > 1e-6) setPassage(a, b, false); } });
$("tr-t0c").onclick = () => setPassage(cursor, passage?.[1] ?? cursor + 0.5);
$("tr-t1c").onclick = () => setPassage(passage?.[0] ?? cursor - 0.5, cursor);
for (const r of $("tr-fixes").querySelectorAll("input")) r.onchange = () => { fix = r.value; $("tr-pitch-row").hidden = fix !== "pitch"; if (fix === "pitch") $("tr-pitch").focus(); propose(); };
$("tr-pitch").oninput = propose;
function propose() {
  candidate = null;
  if (passage && fix) {
    const c = Float64Array.from(pitch), k0 = Math.round(passage[0] / step), k1 = Math.round(passage[1] / step);
    const p = fix === "pitch" ? parsePitch($("tr-pitch").value) : null;
    if (fix !== "pitch" || p) {
      const before = [...pitch.slice(Math.max(0, k0 - 40), k0)].reverse().find((m) => m === m), after = [...pitch.slice(k1, k1 + 40)].find((m) => m === m);
      for (let k = k0; k < k1 && k < c.length; k++) {
        if (fix === "down") c[k] -= 12; else if (fix === "up") c[k] += 12; else if (fix === "silent") c[k] = NaN;
        else if (fix === "pitch") c[k] = p.midi;
        else if (fix === "fill") { const a = before ?? after ?? 60, b = after ?? a; c[k] = a + ((k - k0) / Math.max(1, k1 - k0)) * (b - a); }
      }
      candidate = c;
    }
  }
  inspector(); draw();
}
function inspector() {
  $("tr-state").textContent = !passage ? "Nothing marked" : candidate ? "Change waiting" : `${(passage[1] - passage[0]).toFixed(2)} s marked`;
  $("tr-preview").disabled = !candidate; $("tr-apply").disabled = !candidate; $("tr-undo").disabled = !undo.length;
}
$("tr-preview").onclick = () => hear(true, candidate);
$("tr-apply").onclick = () => {
  undo.push(pitch); pitch = candidate; candidate = null;
  const what = { down: "an octave lower", up: "an octave higher", silent: "nothing sounds", pitch: `this pitch, ${$("tr-pitch").value}`, fill: "a note fills the gap" }[fix];
  frame.setCurrent({ label: audio.name, detail: `${total().toFixed(1)} s`, changed: true });
  frame.confirm(`Applied to this line: ${what}, ${passage[0].toFixed(2)} to ${passage[1].toFixed(2)} s.`, [{ label: "Undo", run: () => $("tr-undo").click() }]);
  refresh();
};
$("tr-undo").onclick = () => { if (!undo.length) return; pitch = undo.pop(); candidate = null; frame.say("The line is back as it was before that change."); refresh(); };

// ── the phrase strip ──────────────────────────────────────────────────────
function strip() {
  const ps = phrases(), host = $("tr-phr"), tt = total();
  $("tr-phr-n").textContent = `${ps.length} traced`;
  host.innerHTML = ps.map((p) => `<button type="button" class="tr-pill" data-n="${p.n}" style="left:${(p.t0 / tt) * 100}%;width:max(28px, ${((p.t1 - p.t0) / tt) * 100}%)" aria-label="${phraseWords(p)}" aria-pressed="${passage && Math.abs(passage[0] - p.t0) < 0.01 && Math.abs(passage[1] - p.t1) < 0.01}">${p.n}</button>`).join("") +
    `<span class="win" aria-hidden="true" style="left:${(view[0] / tt) * 100}%;width:${((view[1] - view[0]) / tt) * 100}%"></span>`;
  host.querySelectorAll("button").forEach((b) => {
    b.onclick = () => { const p = ps[Number(b.dataset.n) - 1]; cursor = p.t0; const pad = (p.t1 - p.t0) * 0.25; view = [Math.max(0, p.t0 - pad), Math.min(tt, p.t1 + pad)]; setPassage(p.t0, p.t1, false); frame.say(`${phraseWords(p)}. Marked as the passage.`); };
    b.onkeydown = (e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); const bs = [...host.querySelectorAll("button")], i = bs.indexOf(b); bs[(i + (e.key === "ArrowRight" ? 1 : -1) + bs.length) % bs.length].focus(); } };
  });
}

// ── what it heard ─────────────────────────────────────────────────────────
function facts() {
  if (!pitch) return;
  const v = [...pitch].filter((m) => m === m).sort((a, b) => a - b);
  const near = v.filter((m) => Math.abs(m - nearestInSet(set, m)) <= 0.25).length;
  const vib = (() => { try { return vibrato({ ...curve, hz: Float64Array.from(pitch, (m) => (m === m ? hz(m) : 0)) }); } catch { return null; } })();
  const rows = [
    ["Lowest to highest", v.length ? `${pitchWords(v[Math.floor(v.length * 0.02)], { cents: false })}–${pitchWords(v[Math.floor(v.length * 0.98)], { cents: false })}` : "—"],
    ["Phrases", String(phrases().length)],
    ["Vibrato", vib ? `${vib.rate.toFixed(1)} Hz, ${Math.round(vib.depth)}¢` : "none steady"],
    [`Within 25¢ of the set`, v.length ? `${Math.round((near / v.length) * 100)}%` : "—"],
    ["Length", `${total().toFixed(2)} s`],
  ];
  $("tr-facts").innerHTML = rows.map(([k, val]) => `<div><dt>${k}</dt><dd>${val}</dd></div>`).join("");
}
function refresh() { draw(); strip(); facts(); inspector(); }
document.querySelectorAll("#tr-ref input").forEach((r) => (r.onchange = draw));

// ── hearing it: the suite's transport; the lit direction plays and pauses, another direction changes it ──
let ctx = null, playing = [], raf = 0, endTimer = 0, direction = "forward", pstate = initialPlayState();
const transport = createTransport($("tr-transport"), {
  directions: ["reverse", "pingpong", "forward"], direction, state: pstate, loop: null, clock: null, label: "Hear the line",
  onDirection: (d) => { direction = d; transport.update({ direction }); if (isPlaying(pstate)) play(); },
  onToggle: () => toggle(),
});
function setPlaying(on) { if (isPlaying(pstate) !== on) { pstate = playReducer(pstate, { type: "toggle" }); transport.update({ state: pstate }); } }
function toggle() { if (isPlaying(pstate)) { setPlaying(false); stop(); frame.say("Paused."); } else { setPlaying(true); play(); } }
bindPlayKey(() => toggle());
/** Hear from a key or a button outside the transport (Enter on the line, Hear the change): the transport shows it. */
function hear(passageOnly, src) { setPlaying(true); play(passageOnly, src); }
function stop() { clearTimeout(endTimer); for (const n of playing) { try { n.stop(); } catch { /* already stopped */ } } playing = []; cancelAnimationFrame(raf); playhead = null; draw(); }
function play(passageOnly = $("tr-only").checked, src = pitch) {
  if (!audio) return;
  stop();
  ctx ??= new AudioContext();
  ctx.resume?.();
  const what = document.querySelector("#tr-what input:checked").value;
  const [a, b] = passageOnly && passage ? passage : [0, total()];
  const one = b - a, cycle = direction === "pingpong" ? 2 * one : one, loop = $("tr-loop").checked, at = ctx.currentTime + 0.05;
  if (what !== "trace") {
    const sr = audio.sampleRate, fwd = audio.x.subarray(Math.round(a * sr), Math.round(b * sr)), n = Math.max(1, fwd.length);
    const data = new Float32Array(direction === "pingpong" ? 2 * n : n);
    if (direction === "forward") data.set(fwd);
    else if (direction === "reverse") for (let i = 0; i < n; i++) data[i] = fwd[n - 1 - i] ?? 0;
    else { data.set(fwd); for (let i = 0; i < n; i++) data[n + i] = fwd[n - 1 - i] ?? 0; }
    const buf = ctx.createBuffer(1, data.length, sr);
    buf.copyToChannel(data, 0);
    const s = ctx.createBufferSource(), gn = ctx.createGain();
    gn.gain.value = what === "both" ? 0.6 : 0.9;
    s.buffer = buf; s.loop = loop; s.connect(gn).connect(ctx.destination); s.start(at); playing.push(s);
  }
  if (what !== "sound") {
    const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), gn = ctx.createGain();
    o.type = "triangle"; f.type = "lowpass"; f.frequency.value = 2400; gn.gain.value = 0;
    o.connect(f).connect(gn).connect(ctx.destination);
    const ks = [];
    for (let k = Math.round(a / step); k < Math.round(b / step) && k < src.length; k++) ks.push(k);
    const order = direction === "forward" ? ks : direction === "reverse" ? [...ks].reverse() : [...ks, ...[...ks].reverse()];
    const reps = loop ? 8 : 1;
    for (let r = 0; r < reps; r++) {
      order.forEach((k, j) => {
        const t = at + r * cycle + j * step, m = src[k];
        if (m === m) { o.frequency.setValueAtTime(hz(m), t); gn.gain.setTargetAtTime(what === "both" ? 0.14 : 0.22, t, 0.01); } else gn.gain.setTargetAtTime(0, t, 0.01);
      });
    }
    gn.gain.setTargetAtTime(0, at + reps * cycle, 0.02);
    o.start(at); o.stop(at + reps * cycle + 0.2); playing.push(o);
  }
  if (!loop) endTimer = setTimeout(() => { setPlaying(false); stop(); }, (cycle + 0.1) * 1000);
  const where = (e) => { const p = ((e % cycle) + cycle) % cycle; return direction === "forward" ? a + p : direction === "reverse" ? b - p : p < one ? a + p : b - (p - one); };
  const tick = () => { const e = ctx.currentTime - at; if (e > cycle && !loop) { playhead = null; draw(); return; } playhead = where(Math.max(0, e)); draw(); raf = requestAnimationFrame(tick); };
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) raf = requestAnimationFrame(tick);
  const dirWords = { forward: "", reverse: ", backwards", pingpong: ", there and back" }[direction];
  frame.say(`Hearing ${what === "both" ? "the recording and the trace" : what === "sound" ? "the recording" : "the trace"}, ${a.toFixed(2)} to ${b.toFixed(2)} s${dirWords}${loop ? ", looping" : ""}.`);
}

// ── keeping and handing on ────────────────────────────────────────────────
$("tr-keep").onclick = () => frame.confirm(`Kept ${total().toFixed(1)} s as a take · in this browser · MIDI with bends (prototype: nothing is saved).`, [{ label: "Open in Take Player", run: () => frame.say("Prototype: the Take Player would open on it.") }]);
$("tr-export").onclick = () => frame.confirm(`Prototype: "${audio.name}.mid" would be saved as MPE MIDI with bends, the whole line.`);
frame.setContinue([
  { label: "Play this line in Menagerie", note: "The passage if one is marked, else the whole line, as MPE MIDI", run: () => ({ text: `Prototype: Menagerie would open with ${passage ? `the passage ${passage[0].toFixed(2)}–${passage[1].toFixed(2)} s` : "the whole line"}.` }) },
  { label: "Practise with this line", note: "Practice plays it as the line to play along with", run: () => ({ text: "Prototype: Practice would open with this line." }) },
]);

loadScene("sax");
