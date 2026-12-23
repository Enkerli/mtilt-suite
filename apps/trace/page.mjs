// SPDX-License-Identifier: CC0-1.0
/**
 * Trace's page: bring a recording, see and hear its pitch line, save it.
 * The same page runs in a browser (app.js) and inside the plugin and app
 * (plugins/trace-dpf/page/main.mjs), which give it these hooks:
 *
 *   save(name, data, type)       a download here, a save dialog there
 *   openFiles(onFile)?           the shell's open dialog, where a file input can't be used
 *   capture?: { start(), stop() → Promise<{ sampleRate, channels: Float32Array[] }> }
 *                                record what reaches the plug-in (the host's track)
 *   remember?(state)             keep the take's curve with the host's project
 *   keepProfile?(profile)        told when learned settings change (they also go to remember, and the browser keeps them)
 *   keepTake?(plan) → Promise<{ ok, path?, already?, error? }>
 *                                keep the line as a suite take (TakeMessages.hpp,
 *                                enkerliTakeImport), where the Take Player finds it
 */
import { track, runs, PRESETS } from "../../packages/trace/src/track.js";
import { vibrato, range } from "../../packages/trace/src/describe.js";
import { toCsv, toJson, toMidi, toMpe, toSvg, fromJson } from "../../packages/trace/src/export.js";
import { toNotes } from "../../packages/trace/src/notes.js";
import { traceTake } from "../../packages/trace/src/take.js";
import { learnFromCorrections, newProfile } from "../../packages/trace/src/learn.js";
import { writeWav } from "../../packages/trace/src/wav.js";
import { renderClair, bank } from "../../packages/clair/suite.mjs";
import { hzToMidi } from "../../packages/trace/src/dsp.js";
import { scenes, render } from "../../packages/trace/src/bench.js";

const NAMES = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
export const noteName = (m) => {
  const n = Math.round(m), c = Math.round((m - n) * 100);
  return `${NAMES[((n % 12) + 12) % 12]}${Math.floor(n / 12) - 1}${c ? (c > 0 ? ` +${c}¢` : ` −${-c}¢`) : ""}`;
};

export function startPage(env) {
  const $ = (id) => document.getElementById(id);
  let audio = null;       // { x: Float32Array, sampleRate, name }
  let curve = null, truth = null;
  let view = { t0: 0, t1: 1 };
  let ctx = null, playing = [];
  let playhead = { start: 0, from: 0, on: false };
  // corrections (hints.js) and the settings learned from them (learn.js)
  let hints = [], marked = null, wantPitch = false, untouched = null;
  let profile = null;
  try { profile = JSON.parse(globalThis.localStorage?.getItem("trace.profile") ?? "null"); } catch { profile = null; }

  const status = (s) => { $("status").textContent = s; };
  const setRange = (preset) => { const r = PRESETS[preset]; $("fmin").value = r.fMin; $("fmax").value = r.fMax; };
  setRange("any");
  $("preset").onchange = () => { setRange($("preset").value); if (audio) traceNow(); };

  // test lines
  const sc = scenes();
  for (const s of sc) { const o = document.createElement("option"); o.value = s.id; o.textContent = s.label; $("demo").append(o); }
  $("demo").onchange = () => {
    const s = sc.find((v) => v.id === $("demo").value);
    if (!s) return;
    const r = render(s.ph, s.timbre, s.opts);
    $("preset").value = s.preset; setRange(s.preset);
    useAudio({ x: r.x, sampleRate: r.sampleRate, name: `${s.id}.wav` }, r.truth);
  };

  async function decode(file) {
    ctx ??= new AudioContext();
    const buf = await ctx.decodeAudioData(await file.arrayBuffer());
    const x = new Float32Array(buf.length);
    for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < x.length; i++) x[i] += d[i] / buf.numberOfChannels; }
    return { x, sampleRate: buf.sampleRate, name: file.name || "recording" };
  }
  async function openFile(file) {
    status(`Opening ${file.name}…`);
    try { useAudio(await decode(file), null); } catch (e) { status(`Couldn't open ${file.name}: ${e.message}`); }
  }
  $("files").onchange = () => { if ($("files").files[0]) openFile($("files").files[0]); };
  if (env.openFiles) {
    $("files").hidden = true; $("chooseSound").hidden = false;
    $("chooseSound").onclick = () => env.openFiles(openFile);
  }
  const drop = $("drop");
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("over"); };
  drop.ondragleave = () => drop.classList.remove("over");
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("over"); if (e.dataTransfer.files[0]) openFile(e.dataTransfer.files[0]); };

  if (env.capture) {
    $("captureBox").hidden = false;
    let on = false;
    $("capture").onclick = async () => {
      on = !on;
      $("capture").setAttribute("aria-pressed", String(on));
      $("capture").textContent = on ? "Stop and trace" : "Listen to the track";
      if (on) { env.capture.start(); status("Listening to the track… play it in the host, then press Stop and trace."); return; }
      const got = await env.capture.stop();
      if (!got || !got.channels?.length || !got.channels[0].length) { status("Nothing reached the plug-in while it listened."); return; }
      const n = got.channels[0].length, x = new Float32Array(n);
      for (const ch of got.channels) for (let i = 0; i < n; i++) x[i] += ch[i] / got.channels.length;
      useAudio({ x, sampleRate: got.sampleRate, name: "track.wav" }, null);
    };
  }

  function useAudio(a, truthFn) {
    audio = a; truth = truthFn; hints = []; marked = null; untouched = null; showFixes();
    $("retrace").disabled = false;
    traceNow();
  }
  $("retrace").onclick = () => { untouched = null; traceNow(); };

  function traceNow() {
    if (!audio) return;
    const seconds = audio.x.length / audio.sampleRate;
    status(`Tracing ${audio.name} (${seconds.toFixed(1)} s)…`);
    setTimeout(() => {
      const t0 = performance.now();
      const fMin = Number($("fmin").value) || undefined, fMax = Number($("fmax").value) || undefined;
      const opts = { preset: $("preset").value, fMin, fMax };
      if ($("useProfile").checked && profile) { opts.profile = profile; delete opts.fMin; delete opts.fMax; }
      if (!hints.length || !untouched) untouched = track(audio.x, audio.sampleRate, opts);
      curve = hints.length ? track(audio.x, audio.sampleRate, { ...opts, hints }) : untouched;
      status(`Traced ${audio.name}: ${seconds.toFixed(1)} s in ${((performance.now() - t0) / 1000).toFixed(1)} s.`);
      view = { t0: 0, t1: Math.max(0.5, seconds) };
      for (const id of ["lineSection", "heardSection", "outSection"]) $(id).hidden = false;
      $("legend").textContent = truth ? "Dark: the trace. Wide gold: the test line's true pitch." : "The trace in ink; the gold line marks where you point or play.";
      describe(); draw();
      rememberNow();
    }, 30);
  }

  // what the host keeps with its project: the curve, and the settings learned from fixes
  function rememberNow() { if (curve) env.remember?.({ name: audio?.name ?? "kept take", preset: $("preset").value, curve: toJson(curve, { source: audio?.name }), profile }); }

  // A curve the host kept with its project (no audio: drawing and saving only).
  function showCurve(json, name = "kept take") {
    curve = fromJson(json); truth = null;
    audio = null;
    view = { t0: 0, t1: Math.max(0.5, curve.t[curve.t.length - 1] ?? 1) };
    for (const id of ["lineSection", "heardSection", "outSection"]) $(id).hidden = false;
    status(`Showing ${name}, kept with the project. Bring the recording again to hear it.`);
    describe(); draw();
  }

  function describe() {
    const rg = range(curve), vib = vibrato(curve), rs = runs(curve);
    const w = [];
    if (!rg) w.push("<p>Nothing pitched was found. Try another <b>What is it?</b> or widen the range.</p>");
    else {
      w.push(`<p><b>${rs.length} phrase${rs.length === 1 ? "" : "s"}</b>, from ${noteName(rg.low)} to ${noteName(rg.high)}, centred on ${noteName(rg.middle)}.</p>`);
      if (vib) w.push(`<p><b>Vibrato</b>, clearest from ${vib.t0.toFixed(1)} to ${vib.t1.toFixed(1)} s: ${vib.rate.toFixed(1)} times a second, about ±${vib.depth.toFixed(0)} cents.</p>`);
      else w.push("<p>No steady vibrato anywhere.</p>");
      const ms = []; for (const f of curve.hz) if (f > 0) ms.push(hzToMidi(f));
      const offs = ms.map((m) => (m - Math.round(m)) * 100);
      const near = offs.filter((c) => Math.abs(c) < 10).length / Math.max(1, offs.length);
      w.push(`<p><b>${Math.round(near * 100)}%</b> of the time it sits within 10 cents of an equal-tempered note; the rest is movement between them, or another tuning.</p>`);
    }
    $("words").innerHTML = w.join("");
  }

  // drawing
  const canvas = $("curve");
  let pitchAt = () => 60;
  function draw(hoverT = null) {
    if (!curve) return;
    const dpr = window.devicePixelRatio || 1, W = canvas.clientWidth, H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const g = canvas.getContext("2d");
    if (!g) return; // no canvas (a test's DOM)
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    const ink = getComputedStyle(document.body).color;
    const ks = []; for (let k = 0; k < curve.t.length; k++) if (curve.t[k] >= view.t0 && curve.t[k] <= view.t1) ks.push(k);
    const ms = ks.filter((k) => curve.hz[k] > 0).map((k) => hzToMidi(curve.hz[k])).sort((a, b) => a - b);
    let lo = 57, hi = 69;
    if (ms.length) { lo = Math.floor(ms[Math.floor(ms.length * 0.01)]) - 1; hi = Math.ceil(ms[Math.floor(ms.length * 0.99)]) + 1; }
    if (hi - lo < 6) { const c = (hi + lo) / 2; lo = Math.floor(c - 3); hi = Math.ceil(c + 3); }
    const left = 52, top = 8, bottom = 22;
    const X = (t) => left + ((t - view.t0) / (view.t1 - view.t0)) * (W - left - 8);
    const Y = (m) => top + ((hi - m) / (hi - lo)) * (H - top - bottom);
    g.font = "12px system-ui, sans-serif"; g.textBaseline = "middle";
    const px = (H - top - bottom) / (hi - lo);
    for (let m = lo; m <= hi; m++) {
      const isC = ((m % 12) + 12) % 12 === 0;
      g.strokeStyle = ink; g.globalAlpha = isC ? 0.28 : 0.1; g.lineWidth = 1;
      g.beginPath(); g.moveTo(left, Y(m)); g.lineTo(W - 8, Y(m)); g.stroke();
      if (isC || px >= 13) { g.globalAlpha = isC ? 0.8 : 0.45; g.fillStyle = ink; g.fillText(noteName(m), 4, Y(m)); }
    }
    // corrections: each hint's stretch, faint; the stretch being marked, stronger
    for (const h of hints) { g.fillStyle = "#c39529"; g.globalAlpha = 0.12; g.fillRect(X(h.t0), top, X(h.t1) - X(h.t0), H - top - bottom); }
    if (marked) { g.fillStyle = "#c39529"; g.globalAlpha = 0.25; g.fillRect(X(marked.t0), top, X(marked.t1) - X(marked.t0), H - top - bottom); }
    pitchAt = (clientY) => { const r = canvas.getBoundingClientRect(); return hi - ((clientY - r.top - top) / (H - top - bottom)) * (hi - lo); };
    g.globalAlpha = 0.6; g.fillStyle = ink; g.textBaseline = "alphabetic";
    const span = view.t1 - view.t0, step = [0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10, 30, 60].find((s) => span / s <= 12) ?? 120;
    for (let t = Math.ceil(view.t0 / step) * step; t <= view.t1; t += step) g.fillText(`${+t.toFixed(2)} s`, X(t) - 10, H - 6);
    g.globalAlpha = 1;
    if (truth) {
      g.strokeStyle = "#c39529"; g.globalAlpha = 0.55; g.lineWidth = 6; g.lineJoin = g.lineCap = "round";
      g.beginPath(); let pen = false;
      for (const k of ks) { const f = truth(curve.t[k]); if (f > 0) { const x = X(curve.t[k]), y = Y(hzToMidi(f)); pen ? g.lineTo(x, y) : g.moveTo(x, y); pen = true; } else pen = false; }
      g.stroke(); g.globalAlpha = 1;
    }
    g.strokeStyle = ink; g.lineWidth = 1.6; g.lineJoin = g.lineCap = "round";
    g.beginPath(); let pen = false;
    for (const k of ks) { const f = curve.hz[k]; if (f > 0) { const x = X(curve.t[k]), y = Y(hzToMidi(f)); pen ? g.lineTo(x, y) : g.moveTo(x, y); pen = true; } else pen = false; }
    g.stroke();
    const mark = (t) => { g.strokeStyle = "#c39529"; g.lineWidth = 2; g.beginPath(); g.moveTo(X(t), top); g.lineTo(X(t), H - bottom); g.stroke(); };
    if (playhead.on) mark(playhead.from + (ctx.currentTime - playhead.start));
    if (hoverT != null) {
      mark(hoverT);
      const k = Math.max(0, Math.min(curve.t.length - 1, Math.round((hoverT * curve.sampleRate) / curve.hop)));
      const f = curve.hz[k];
      $("readout").textContent = f > 0 ? `${hoverT.toFixed(3)} s · ${f.toFixed(2)} Hz · ${noteName(hzToMidi(f))}${truth && truth(curve.t[k]) > 0 ? ` (true: ${noteName(hzToMidi(truth(curve.t[k])))})` : ""}` : `${hoverT.toFixed(3)} s · silent`;
    }
  }
  const tAt = (clientX) => { const r = canvas.getBoundingClientRect(); return view.t0 + ((clientX - r.left - 52) / (r.width - 60)) * (view.t1 - view.t0); };
  const total = () => (audio ? audio.x.length / audio.sampleRate : curve ? curve.t[curve.t.length - 1] : 1);
  const zoom = (factor, at = (view.t0 + view.t1) / 2) => {
    const span = Math.min(total(), Math.max(0.05, (view.t1 - view.t0) * factor));
    let t0 = at - (at - view.t0) * (span / (view.t1 - view.t0));
    t0 = Math.max(0, Math.min(total() - span, t0));
    view = { t0, t1: t0 + span }; draw();
  };
  const scroll = (dt) => { const span = view.t1 - view.t0; const t0 = Math.max(0, Math.min(total() - span, view.t0 + dt)); view = { t0, t1: t0 + span }; draw(); };
  $("zoomIn").onclick = () => zoom(0.5); $("zoomOut").onclick = () => zoom(2);
  $("zoomAll").onclick = () => { view = { t0: 0, t1: total() }; draw(); };
  canvas.onwheel = (e) => { e.preventDefault(); if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) scroll((e.deltaX / canvas.clientWidth) * (view.t1 - view.t0)); else zoom(e.deltaY > 0 ? 1.2 : 1 / 1.2, tAt(e.clientX)); };
  const pointers = new Map();
  let dragFrom = null, pinch = null;
  let marking = null;
  canvas.onpointerdown = (e) => {
    if (wantPitch && marked) { wantPitch = false; addHint({ ...marked, midi: Number(pitchAt(e.clientY).toFixed(2)) }); return; }
    if (e.shiftKey || $("markMode").getAttribute("aria-pressed") === "true") { canvas.setPointerCapture(e.pointerId); marking = tAt(e.clientX); marked = { t0: marking, t1: marking }; draw(); return; }
    canvas.setPointerCapture(e.pointerId); pointers.set(e.pointerId, e.clientX); dragFrom = { x: e.clientX, t0: view.t0 }; if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = { d: Math.abs(a - b), span: view.t1 - view.t0, at: tAt((a + b) / 2) }; }
  };
  canvas.onpointermove = (e) => {
    if (marking !== null) { const t = tAt(e.clientX); marked = { t0: Math.max(0, Math.min(marking, t)), t1: Math.max(marking, t) }; draw(t); return; }
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, e.clientX);
    if (pinch && pointers.size === 2) { const [a, b] = [...pointers.values()]; const d = Math.max(10, Math.abs(a - b)); zoom((pinch.span * pinch.d) / d / (view.t1 - view.t0), pinch.at); return; }
    if (dragFrom && pointers.size === 1) { const r = canvas.getBoundingClientRect(); const dt = ((dragFrom.x - e.clientX) / (r.width - 60)) * (view.t1 - view.t0); const span = view.t1 - view.t0; const t0 = Math.max(0, Math.min(total() - span, dragFrom.t0 + dt)); view = { t0, t1: t0 + span }; }
    draw(tAt(e.clientX));
  };
  canvas.onpointerup = canvas.onpointercancel = (e) => {
    if (marking !== null) { marking = null; if (marked && marked.t1 - marked.t0 < 0.02) marked = null; showFixes(); draw(); return; }
    pointers.delete(e.pointerId); if (pointers.size < 2) pinch = null; if (!pointers.size) dragFrom = null; };
  canvas.onkeydown = (e) => {
    const span = view.t1 - view.t0;
    if (e.key === "ArrowRight") scroll(span / 8); else if (e.key === "ArrowLeft") scroll(-span / 8);
    else if (e.key === "+" || e.key === "=") zoom(0.5); else if (e.key === "-") zoom(2); else return;
    e.preventDefault();
  };
  addEventListener("resize", () => draw());

  // listening: the recording, the trace as a soft tone, or both
  function stop() { for (const n of playing) try { n.stop(); } catch { /* already stopped */ } playing = []; playhead.on = false; draw(); }
  function traceBuffer(from, to) {
    const sr = ctx.sampleRate, n = Math.max(1, Math.round((to - from) * sr)), out = new Float32Array(n);
    let ph = 0, amp = 0, peak = -120;
    for (const d of curve.db) peak = Math.max(peak, d);
    for (let i = 0; i < n; i++) {
      const t = from + i / sr, k = Math.min(curve.hz.length - 1, Math.floor((t * curve.sampleRate) / curve.hop));
      const f = curve.hz[k];
      const target = f > 0 ? 0.25 * 10 ** ((curve.db[k] - peak) / 40) : 0;
      amp += (target - amp) * 0.002;
      if (f > 0) ph += (2 * Math.PI * f) / sr;
      out[i] = amp * (Math.sin(ph) + 0.3 * Math.sin(2 * ph) + 0.12 * Math.sin(3 * ph));
    }
    const b = ctx.createBuffer(1, n, sr); b.copyToChannel(out, 0); return b;
  }
  // The trace on Clair: its notes (toNotes, the same the MIDI file carries) from the view's start.
  async function clairBuffer(from, to, sound) {
    const notes = toNotes(curve).filter((x) => x.end > from && x.t < to).map((x) => ({
      ...x, t: x.t - from, end: Math.min(to, x.end) - from,
      bend: x.bend.map((p) => ({ t: p.t - from, v: p.v })), press: x.press.map((p) => ({ t: p.t - from, v: p.v })),
    }));
    return renderClair(notes, { patch: bank[sound], sampleRate: ctx.sampleRate, length: to - from });
  }
  async function play(which) {
    ctx ??= new AudioContext(); ctx.resume();
    stop();
    const from = view.t0, to = view.t1;
    const sound = $("voice").value;
    let traced = null;
    if ((which === "trace" || which === "both") && sound !== "tone") {
      status(`Playing the trace on Clair (${sound})…`);
      try { traced = await clairBuffer(from, to, sound); } catch (e) { status(`Clair couldn't play here (${e.message}); playing a plain tone.`); }
    }
    const when = ctx.currentTime + 0.05;
    const start = (buf, gain) => { const s = ctx.createBufferSource(); s.buffer = buf; const g = ctx.createGain(); g.gain.value = gain; s.connect(g).connect(ctx.destination); s.start(when); playing.push(s); s.onended = () => { if (playing[0] === s) { playhead.on = false; draw(); } }; };
    if ((which === "sound" || which === "both") && audio) {
      const a0 = Math.floor(from * audio.sampleRate), a1 = Math.min(audio.x.length, Math.ceil(to * audio.sampleRate));
      const b = ctx.createBuffer(1, Math.max(1, a1 - a0), audio.sampleRate); b.copyToChannel(audio.x.subarray(a0, a1), 0);
      start(b, which === "both" ? 0.6 : 1);
    }
    if (which === "trace" || which === "both") start(traced ?? traceBuffer(from, to), which === "both" ? 0.8 : 1);
    playhead = { start: when, from, on: true };
    const tick = () => { if (!playhead.on) return; if (ctx.currentTime - playhead.start > to - from) { playhead.on = false; draw(); return; } draw(); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
  $("playSound").onclick = () => play("sound"); $("playTrace").onclick = () => play("trace"); $("playBoth").onclick = () => play("both"); $("stop").onclick = stop;

  // fixing the trace: mark a stretch, say what it is, and the line is traced again around what you said
  function showFixes() {
    const has = !!marked;
    for (const id of ["fixDown", "fixUp", "fixSilent", "fixSound", "fixPitch"]) $(id).disabled = !has || !audio;
    $("fixUndo").disabled = !hints.length; $("fixLearn").disabled = !hints.length || !audio;
    $("fixList").textContent = hints.length ? hints.map((h) => `${h.t0.toFixed(2)}–${h.t1.toFixed(2)} s: ${h.silent ? "nothing sounds" : h.sound ? "something sounds" : h.octave ? `an octave ${h.octave < 0 ? "lower" : "higher"}` : `around ${noteName(h.midi)}`}`).join(" · ") : "";
    $("fixHint").textContent = has ? `Marked ${marked.t0.toFixed(2)}–${marked.t1.toFixed(2)} s. What is it there?` : "Shift-drag on the line (or press Mark, then drag) to mark a stretch the trace got wrong.";
  }
  function addHint(h) { hints.push(h); marked = null; showFixes(); traceNow(); }
  $("markMode").onclick = () => { const on = $("markMode").getAttribute("aria-pressed") !== "true"; $("markMode").setAttribute("aria-pressed", String(on)); };
  $("fixDown").onclick = () => addHint({ ...marked, octave: -1 });
  $("fixUp").onclick = () => addHint({ ...marked, octave: 1 });
  $("fixSilent").onclick = () => addHint({ ...marked, silent: true });
  $("fixSound").onclick = () => addHint({ ...marked, sound: true });
  $("fixPitch").onclick = () => { wantPitch = true; $("fixHint").textContent = "Now tap the line's pitch inside the marked stretch."; };
  $("fixUndo").onclick = () => { hints.pop(); showFixes(); traceNow(); };
  $("fixLearn").onclick = () => {
    const base = profile ?? newProfile(audio?.name ?? "My source", $("preset").value);
    const { profile: next, lessons } = learnFromCorrections(base, untouched ?? curve, hints);
    profile = next;
    try { globalThis.localStorage?.setItem("trace.profile", JSON.stringify(profile)); } catch { /* private mode: kept for now only */ }
    env.keepProfile?.(profile); rememberNow();
    $("useProfile").checked = true; $("profileName").textContent = profile.name;
    $("fixLessons").innerHTML = lessons.length ? lessons.map((l) => `<li>${l.replace(/</g, "&lt;")}</li>`).join("") : "<li>These fixes didn't teach it anything new: the trace already agreed with them.</li>";
  };
  $("profileSave").onclick = () => profile && env.save(`${(profile.name || "trace").replace(/[^\w .-]+/g, "_")}.trace-profile.json`, JSON.stringify(profile, null, 2) + "\n", "application/json");
  $("profileForget").onclick = () => { profile = null; try { globalThis.localStorage?.removeItem("trace.profile"); } catch { /* */ } env.keepProfile?.(null); rememberNow(); $("useProfile").checked = false; $("profileName").textContent = "none yet"; $("fixLessons").innerHTML = ""; };
  $("profileName").textContent = profile?.name ?? "none yet";
  $("useProfile").checked = !!profile;
  $("useProfile").onchange = () => { untouched = null; traceNow(); };
  showFixes();

  // saving
  const base = () => (audio?.name ?? "take").replace(/\.[^.]+$/, "");
  $("saveCsv").onclick = () => env.save(`${base()}.trace.csv`, toCsv(curve), "text/csv");
  $("saveJson").onclick = () => env.save(`${base()}.trace.json`, toJson(curve, { source: audio?.name, preset: $("preset").value }), "application/json");
  $("saveMidi").onclick = () => env.save(`${base()}.trace.mid`, $("bend").value === "mpe" ? toMpe(curve) : toMidi(curve, { bendRange: Number($("bend").value) }), "audio/midi");
  if (env.keepTake) {
    $("keepTake").hidden = false;
    $("keepTake").onclick = async () => {
      const wav = audio ? writeWav(audio.x, audio.sampleRate) : null;
      const plan = traceTake(curve, { title: audio?.name ?? "Trace", wav });
      status("Keeping the line as a take…");
      try {
        const r = await env.keepTake(plan);
        status(r.ok ? `Kept as a take in Takes/Trace/${plan.folder}: the Take Player can play it into your host.` : r.already ? "That line is already kept as a take." : `Couldn't keep it as a take: ${r.error}`);
      } catch (e) { status(`Couldn't keep it as a take: ${e.message}`); }
    };
  }
  $("saveSvg").onclick = () => env.save(`${base()}.trace.svg`, toSvg(curve, { title: audio?.name ?? "" }), "image/svg+xml");

  return {
    showCurve,
    setProfile(p) { profile = p; $("profileName").textContent = p?.name ?? "none yet"; $("useProfile").checked = !!p; },
    openAudio: (a) => useAudio(a, null),
    get curve() { return curve; },
  };
}
