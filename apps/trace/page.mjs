// SPDX-License-Identifier: CC0-1.0
/**
 * Trace's page: bring a recording, hear its pitch line beside it, correct a passage by ear and by keys, take it
 * elsewhere. It sits in the suite's plugin frame (packages/ui/components/plugin-frame.js, docs/UX_MODEL.md).
 * The same page runs in a browser (app.js) and inside the plugin and app (plugins/trace-dpf/page/main.mjs),
 * which give it these hooks:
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
 *   frame?                       a frame already mounted (tests); otherwise the page mounts its own
 *
 * The editing model (the audit of 26 December, "Trace redesign"): a cursor that owns the curve's focus (its arrow-key
 * steps are a hundredth of the view, so they get finer as it zooms in), a passage set by keys, fields, phrases, two
 * taps or a drag, a correction previewed in a loop with a little context (recording, before, after, at the same
 * place), then applied to this line, with Undo that keeps the zoom.
 */
import { track, PRESETS } from "../../packages/trace/src/track.js";
import { vibrato, range } from "../../packages/trace/src/describe.js";
import { toCsv, toJson, toMidi, toMpe, toSvg, fromJson } from "../../packages/trace/src/export.js";
import { toNotes } from "../../packages/trace/src/notes.js";
import { traceTake } from "../../packages/trace/src/take.js";
import { learnFromCorrections, newProfile } from "../../packages/trace/src/learn.js";
import { writeWav } from "../../packages/trace/src/wav.js";
import { renderClair, bank } from "../../packages/clair/suite.mjs";
import { hzToMidi } from "../../packages/trace/src/dsp.js";
import { scenes, render } from "../../packages/trace/src/bench.js";
import { mountPluginFrame } from "../../packages/ui/components/plugin-frame.js";
import { bindPlayKey, createTransport } from "../../packages/ui/components/transport.js";
import { createRangeSlider } from "../../packages/ui/components/range-slider.js";
import { createSegmented } from "../../packages/ui/components/segmented.js";
import { createSetPill, nameSet } from "../../packages/ui/components/set-pill.js";
import { suiteFields } from "../../packages/ui/components/form-fields.js";
import { initialPlayState, isPlaying, playReducer } from "../../packages/ui/playback.js";
import { offer, receive } from "../../packages/ui/handoff.js";
import { noteName, parsePitch, checkPassage, phrasesOf, phraseWords, cursorWords, sliceCurve, nearGrid, nearSet, spanWords, hintWords, frameAt, MIN_PASSAGE,
  linePitchClasses, pitchClassWords, cursorStep, stepWords } from "./editor.mjs";

export { noteName };

const CONTEXT = 0.3;           // seconds of context either side of a previewed passage
const HEAR = ["sound", "trace", "both"]; // what Play sounds: the recording, the trace, or both

export function startPage(env) {
  const $ = (id) => document.getElementById(id);

  // ── the frame ──
  const frame = env.frame ?? mountPluginFrame({ app: "trace", idle: "Open a recording or pick a test line to begin." });
  const shell = !!frame.shell;
  frame.slot.append($("source"));
  // the suite's sliders, pill toggles and strips over the page's own fields, which keep the values (form-fields.js)
  const hz = { format: (v) => `${v} Hz` };
  suiteFields($("result"), { what: "strip", reference: "strip", compare: "strip", fmin: hz, fmax: hz });

  let audio = null;       // { x: Float32Array, sampleRate, name }
  let lineName = "";      // what the head shows: "Saxophone test line", the file's name, "The track"
  let curve = null, truth = null, untouched = null;
  let view = { t0: 0, t1: 1 };
  let cursor = 0, sel = null, tapStart = null;
  let hints = [], undoStack = [], fixKind = null, proposal = null, busy = false, direction = "forward", held = null, playTurn = 0;
  // what Play sounds opens on what the musicker chose last (this browser's or the plug-in's memory; the host's
  // project, when it kept one, wins: see setHear below)
  let what = "both", span = "whole", looping = false, compare = "after";
  try { const w = globalThis.localStorage?.getItem("trace.hear"); if (HEAR.includes(w)) what = w; } catch { /* no storage: both */ }
  // the reference the line is read against: by default the set's pitch classes, found in the line (auto) until
  // the musicker types a set of their own
  let reference = { kind: "set", midi: null, pcs: [], auto: true };
  let ctx = null, playing = [], playhead = { start: 0, from: 0, len: 0, loop: false, offset: 0, on: false };
  let lastPlay = null;
  let source = "none", trackSeconds = 0, capturing = false;
  let profile = null;
  try { profile = JSON.parse(globalThis.localStorage?.getItem("trace.profile") ?? "null"); } catch { profile = null; }

  const announce = (s) => { $("cursorSay").textContent = ""; $("cursorSay").textContent = s; };
  const status = (s) => {
    $("status").textContent = s;
    $("emptyStatus").textContent = $("result").hidden ? s : "";
  };
  const total = () => (audio ? audio.x.length / audio.sampleRate : curve ? curve.t[curve.t.length - 1] + curve.hop / curve.sampleRate : 1);
  const opts = () => {
    const fMin = Number($("fmin").value) || undefined, fMax = Number($("fmax").value) || undefined;
    const o = { preset: $("preset").value, fMin, fMax };
    if ($("useProfile").checked && profile) { o.profile = profile; delete o.fMin; delete o.fMax; }
    return o;
  };

  // ── where sound and time come from ──
  function showStatus() {
    if (shell) {
      const input = capturing ? { text: "The track · recording", on: true }
        : source === "file" ? { text: `Audio file · ${audio?.name ?? ""}` }
        : source === "track" || trackSeconds > 0 ? { text: `The track · ${(audio && source === "track" ? total() : trackSeconds).toFixed(1)} s recorded` }
        : source === "demo" ? { text: `Test line · ${lineName}` }
        : { text: "The track · press Record the track" };
      frame.setStatus({ input, output: "Passes audio through", clock: "Host" });
    } else {
      frame.setStatus({
        input: source === "file" ? `Audio file · ${audio?.name ?? ""}` : source === "demo" ? `Test line · ${lineName}` : source === "kept" ? `Kept curve · ${lineName}` : "No recording yet",
        output: "This browser",
      });
    }
  }
  function showCurrent() {
    if (!curve) { frame.setCurrent({ label: "", detail: "" }); return; }
    const n = phrasesOf(curve).length;
    frame.setCurrent({ label: lineName, detail: `${total().toFixed(1)} s · ${n} phrase${n === 1 ? "" : "s"}${hints.length ? ` · ${hints.length} correction${hints.length === 1 ? "" : "s"}` : ""}`, changed: hints.length > 0 });
  }

  // ── settings ──
  const setRange = (preset) => { const r = PRESETS[preset]; $("fmin").value = r.fMin; $("fmax").value = r.fMax; };
  setRange("any");
  function showSettings() {
    const sp = $("preset"), p = sp.options[sp.selectedIndex]?.textContent.replace(/ \(.*\)$/, "") ?? "";
    const learned = $("useProfile").checked && profile;
    $("settingsSum").textContent = learned ? `${p}, learned settings “${profile.name}”` : `${p}, ${$("fmin").value} to ${$("fmax").value} Hz`;
    $("profileName").textContent = learned ? profile.name : "the defaults";
    $("profileName2").textContent = profile ? `“${profile.name}”` : "none yet";
  }
  $("preset").onchange = () => { setRange($("preset").value); showSettings(); if (audio) traceNow(); };
  $("fmin").onchange = $("fmax").onchange = showSettings;

  // ── bringing a line ──
  const sc = scenes();
  for (const s of sc) { const o = document.createElement("option"); o.value = s.id; o.textContent = s.label; $("demo").append(o); }
  $("demo").onchange = () => {
    const s = sc.find((v) => v.id === $("demo").value);
    if (!s) return;
    const r = render(s.ph, s.timbre, s.opts);
    $("preset").value = s.preset; setRange(s.preset);
    useAudio({ x: r.x, sampleRate: r.sampleRate, name: `${s.id}.wav` }, r.truth, `${s.label.replace(/ \(.*\)$/, "")} test line`, "demo");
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
    try { const a = await decode(file); $("demo").value = ""; useAudio(a, null, a.name.replace(/\.[^.]+$/, ""), "file"); }
    catch (e) { status(`Couldn't open ${file.name}: ${e.message}`); }
  }
  $("files").onchange = () => { if ($("files").files[0]) openFile($("files").files[0]); };
  if (env.openFiles) {
    $("filesLabel").hidden = true; $("chooseSound").hidden = false;
    $("chooseSound").onclick = () => env.openFiles(openFile);
  }
  const dropZone = frame.body;
  dropZone.addEventListener("dragover", (e) => { e.preventDefault(); ($("result").hidden ? $("empty") : $("view")).classList.add("over"); });
  dropZone.addEventListener("dragleave", () => { $("empty").classList.remove("over"); $("view").classList.remove("over"); });
  dropZone.addEventListener("drop", (e) => {
    e.preventDefault(); $("empty").classList.remove("over"); $("view").classList.remove("over");
    if (e.dataTransfer?.files?.[0]) openFile(e.dataTransfer.files[0]);
  });

  if (env.capture) {
    $("captureBox").hidden = false; $("captureNote").hidden = false;
    $("capture").onclick = async () => {
      capturing = !capturing;
      $("capture").setAttribute("aria-pressed", String(capturing));
      $("capture").textContent = capturing ? "Stop and trace" : "Record the track";
      showStatus();
      if (capturing) { env.capture.start(); frame.say("Recording the track… play it in the host, then press Stop and trace."); return; }
      const got = await env.capture.stop();
      if (!got || !got.channels?.length || !got.channels[0].length) { frame.say("Nothing reached the plug-in while it recorded."); showStatus(); return; }
      const n = got.channels[0].length, x = new Float32Array(n);
      for (const ch of got.channels) for (let i = 0; i < n; i++) x[i] += ch[i] / got.channels.length;
      trackSeconds = n / got.sampleRate;
      useAudio({ x, sampleRate: got.sampleRate, name: "track.wav" }, null, "The track", "track");
    };
  }

  function useAudio(a, truthFn, name, from) {
    stop();
    audio = a; truth = truthFn; lineName = name ?? a.name; source = from ?? "file";
    hints = []; undoStack = []; untouched = null; sel = null; tapStart = null; proposal = null; fixKind = null; cursor = 0;
    reference = { ...reference, auto: true }; // a new line: its own set
    $("selMsg").textContent = ""; $("compareRow").hidden = true; $("previewNote").textContent = "";
    fixes.update({ value: null }); $("pitchRow").hidden = true; setSpan("whole");
    $("retrace").disabled = false;
    showStatus();
    traceNow({ fresh: true });
  }
  $("retrace").onclick = () => { untouched = null; traceNow(); };

  function traceNow({ fresh = false } = {}) {
    if (!audio) return;
    const seconds = audio.x.length / audio.sampleRate;
    busy = true; updateControls();
    status(`Tracing ${lineName} (${seconds.toFixed(1)} s)…`);
    setTimeout(() => {
      const t0 = performance.now();
      const o = opts();
      if (!hints.length || !untouched) untouched = track(audio.x, audio.sampleRate, o);
      curve = hints.length ? track(audio.x, audio.sampleRate, { ...o, hints }) : untouched;
      busy = false;
      if (fresh) view = { t0: 0, t1: Math.max(0.5, seconds) };
      showResult();
      status(`Traced ${lineName}: ${seconds.toFixed(1)} s in ${((performance.now() - t0) / 1000).toFixed(1)} s.`);
      rememberNow();
    }, 30);
  }

  function showResult() {
    $("empty").hidden = true; $("result").hidden = false;
    $("legend").textContent = truth
      ? "The coloured line is the trace; the wide dashed one, the test line's true pitch. Shaded with edges: the passage; hatched: corrections applied; the upright line with a notch is the cursor."
      : "The coloured line is the trace. Shaded with edges: the passage; hatched: corrections applied; the upright line with a notch is the cursor.";
    describe(); showPhrases(); showFixes(); showCurrent(); showStatus(); showSettings(); updateControls(); setContinue(); draw(); showReadout();
  }

  // what the host keeps with its project: the curve, and the settings learned from fixes
  function rememberNow() { if (curve) env.remember?.({ name: audio?.name ?? lineName ?? "kept take", preset: $("preset").value, hear: what, curve: toJson(curve, { source: audio?.name }), profile }); }

  // A curve the host kept with its project (no audio: drawing, reading and saving only).
  function showCurve(json, name = "kept take") {
    stop();
    curve = fromJson(json); truth = null; audio = null; untouched = null;
    hints = []; undoStack = []; sel = null; proposal = null; cursor = 0;
    reference = { ...reference, auto: true };
    lineName = name; source = "kept";
    view = { t0: 0, t1: Math.max(0.5, total()) };
    setSpan("whole");
    showResult();
    status(`Showing ${name}, kept with the project. Bring the recording again to hear it or correct it.`);
  }

  // ── what it heard ──
  function describe() {
    findSet();
    const rg = range(curve), vib = vibrato(curve), ph = phrasesOf(curve);
    const w = [];
    if (!rg) {
      w.push("<p>Nothing pitched was found. Open <b>Tracking settings</b> to choose another <b>What is it?</b> or widen the range.</p>");
      $("found").textContent = "Nothing pitched found.";
    } else {
      const spn = `from ${noteName(Math.round(rg.low))} to ${noteName(Math.round(rg.high))}`;
      $("found").textContent = `${ph.length} phrase${ph.length === 1 ? "" : "s"} · ${spn}.`;
      w.push(`<p><b>${ph.length} phrase${ph.length === 1 ? "" : "s"}</b>, ${spn}, centred on ${noteName(rg.middle)}.</p>`);
      if (vib) w.push(`<p><b>Vibrato</b>, clearest from ${vib.t0.toFixed(1)} to ${vib.t1.toFixed(1)} s: ${vib.rate.toFixed(1)} times a second, about ±${vib.depth.toFixed(0)} cents.</p>`);
      else w.push("<p>No steady vibrato anywhere.</p>");
      if (reference.kind === "set" && reference.pcs.length) {
        const near = nearSet(curve, reference.pcs);
        w.push(`<p>Against the set's pitch classes, <b>${pitchClassWords(reference.pcs)}</b>${reference.auto ? " (the ones this line dwells on)" : ""}: <b>${Math.round(near * 100)}%</b> of the time it sits within 10 cents of one of them, in equal temperament; the rest is movement between them, or another tuning. A reference, not a score.</p>`);
      } else if (reference.kind === "grid") {
        const near = nearGrid(curve);
        w.push(`<p>Against the semitone grid: <b>${Math.round(near * 100)}%</b> of the time it sits within 10 cents of an equal-tempered note; the rest is movement between notes, or another tuning. A reference, not a score.</p>`);
      } else if (reference.kind === "drone") {
        w.push(`<p>Read against a drone on ${Number.isFinite(reference.midi) ? noteName(Math.round(reference.midi)) : "(type a note)"}: the dashed lines mark the drone in each octave, and the cursor reads cents above it.</p>`);
      }
    }
    $("words").innerHTML = w.join("");
  }
  // the set: found in the line (the pitch classes it dwells on, the first its tonic) until the musicker chooses one in
  // the pill's ring; From the line goes back
  function findSet() {
    if (reference.auto && curve) reference.pcs = linePitchClasses(curve);
    if (reference.pcs.length) setPill.update({ set: nameSet(reference.pcs, reference.pcs[0]) });
  }
  const setPill = createSetPill($("setPill"), {
    label: "Read against", title: "The set the line is read against", hint: "Its notes are the lines behind the pitch. Nothing in the line moves.",
    onChange: (set) => {
      if (!set.pcs.length) return;
      reference = { ...reference, pcs: [set.tonic, ...set.pcs.filter((p) => p !== set.tonic)].filter((p) => set.pcs.includes(p)), auto: false };
      reread();
      frame.say(`The reference is now the set ${pitchClassWords(reference.pcs)}.`);
    },
  });
  const reread = () => { if (curve) { describe(); draw(); showReadout(); } };
  $("reference").onchange = () => {
    const k = $("reference").value;
    $("droneBox").hidden = k !== "drone";
    $("setBox").hidden = k !== "set";
    reference = { ...reference, kind: k, midi: parsePitch($("drone").value)?.midi ?? null };
    reread();
  };
  $("setFromLine").onclick = () => {
    reference = { ...reference, auto: true };
    reread();
    frame.say(curve ? `The reference is the set this line dwells on: ${pitchClassWords(reference.pcs)}.` : "The set will come from the line once one is traced.");
  };
  $("drone").onchange = () => { reference.midi = parsePitch($("drone").value)?.midi ?? null; if (curve) { describe(); draw(); showReadout(); } };

  // ── phrases ──
  let phrases = [], activePhrase = -1;
  function showPhrases() {
    phrases = phrasesOf(curve);
    const box = $("phrases"), whole = total();
    box.replaceChildren();
    for (const p of phrases) {
      const o = document.createElement("button");
      o.type = "button"; o.id = `ph-${p.n}`; o.textContent = String(p.n);
      o.setAttribute("aria-label", phraseWords(p));
      o.style.left = `min(${(p.t0 / whole) * 100}%, 100% - var(--tr-pill, 28px))`;
      o.style.width = `max(var(--tr-pill, 28px), ${((p.t1 - p.t0) / whole) * 100}%)`;
      o.addEventListener("click", () => { const again = activePhrase === p.n - 1 && isChosen(p); choosePhrase(p.n - 1); if (again) auditionPhrase(); });
      box.append(o);
    }
    if (phrases.length) { const w = document.createElement("span"); w.className = "win"; w.setAttribute("aria-hidden", "true"); box.append(w); }
    else { const e = document.createElement("p"); e.className = "es-note"; e.textContent = "No phrases: nothing pitched was found."; box.append(e); }
    activePhrase = -1;
    markPhrases();
  }
  const isChosen = (p) => !!sel && Math.abs(sel.t0 - p.t0) < 1e-6 && Math.abs(sel.t1 - p.t1) < 1e-6;
  /** Which phrase is the passage, and which one Tab comes to: one stop for the strip, arrows inside it. */
  function markPhrases() {
    const chosen = phrases.find(isChosen), at = chosen ? chosen.n - 1 : Math.max(0, activePhrase);
    for (const p of phrases) {
      const o = $(`ph-${p.n}`); if (!o) continue;
      o.setAttribute("aria-pressed", String(p === chosen));
      o.tabIndex = p.n - 1 === at ? 0 : -1;
    }
    $("phraseWords").textContent = chosen ? phraseWords(chosen) : phrases.length ? `${phrases.length} traced` : "";
    showWindow();
  }
  /** The part of the line in view, framed on the strip. */
  function showWindow() {
    const w = $("phrases").querySelector(".win"); if (!w) return;
    w.style.left = `${(view.t0 / total()) * 100}%`; w.style.width = `${((view.t1 - view.t0) / total()) * 100}%`;
  }
  function choosePhrase(i) {
    if (!phrases.length) return;
    activePhrase = Math.max(0, Math.min(phrases.length - 1, i));
    const p = phrases[activePhrase];
    cursor = p.t0;
    setPassage(p.t0, p.t1, { quiet: true });
    announce(phraseWords(p));
  }
  function auditionPhrase() {
    const p = phrases[activePhrase]; if (!p) return;
    play({ which: what, from: p.t0, to: p.t1, loop: looping });
  }
  $("phrases").addEventListener("keydown", (e) => {
    const at = phrases.findIndex((p) => $(`ph-${p.n}`) === e.target); if (at < 0) return;
    const to = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: phrases.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    choosePhrase(to);
    $(`ph-${activePhrase + 1}`).focus();
  });

  // ── the passage ──
  function setPassage(t0, t1, { quiet = false } = {}) {
    const c = checkPassage(t0, t1, total());
    if (!c.ok) { $("selMsg").textContent = c.message; return false; }
    $("selMsg").textContent = "";
    if (proposal) cancelPreview({ quiet: true });
    sel = { t0: c.t0, t1: c.t1 }; tapStart = null;
    setSpan("selection");
    // keep the passage in view
    if (sel.t0 < view.t0 || sel.t1 > view.t1) {
      const w = Math.min(total(), Math.max(view.t1 - view.t0, (sel.t1 - sel.t0) * 1.2));
      const a = Math.max(0, Math.min(total() - w, (sel.t0 + sel.t1) / 2 - w / 2));
      view = { t0: a, t1: a + w };
    }
    markPhrases(); showFixes(); updateControls(); setContinue(); draw();
    if (!quiet) announce(`Passage ${spanWords(sel.t0, sel.t1)}`);
    return true;
  }
  function clearPassage() {
    if (proposal) cancelPreview({ quiet: true });
    sel = null; tapStart = null; $("selMsg").textContent = "";
    setSpan("whole"); markPhrases(); showFixes(); updateControls(); setContinue(); draw();
    announce("No passage: playback and export use the whole line.");
  }
  const playRange = () => (span === "selection" && sel ? [sel.t0, sel.t1] : [0, total()]);
  // the passage as two ends on the whole line, each with a value field and steppers; with nothing marked, the ends
  // stand at the line's own
  const passage = createRangeSlider($("passage"), { label: "Passage", names: ["Start", "End"], steppers: true, min: 0, max: 1, step: 0.01, values: [0, 1],
    format: (v) => `${v.toFixed(2)} s`, readout: (a, b) => `${(b - a).toFixed(2)} s long`,
    parse: (t) => { const v = Number(String(t).trim().replace(",", ".").replace(/\s*s$/i, "")); return String(t).trim() === "" || !Number.isFinite(v) ? null : v; },
    onUnreadable: () => frame.say("Type the time in seconds: 0.58."),
    onChange: (a, b) => { if (!curve) return; if (!setPassage(a, b, { quiet: true })) draw(); } });
  function showPassage() {
    const end = Math.max(MIN_PASSAGE, Number(total().toFixed(3)));
    const [a, b] = sel ? [sel.t0, sel.t1] : [0, end];
    passage.update({ max: end, values: [a, b], disabled: !curve });
    $("passState").textContent = proposal ? "Change waiting" : sel ? `${(b - a).toFixed(2)} s marked` : tapStart != null ? `From ${tapStart.toFixed(2)} s…` : "Nothing marked";
  }
  $("startFromCursor").onclick = () => fromCursor("start");
  $("endFromCursor").onclick = () => fromCursor("end");
  function fromCursor(which) {
    if (!curve) return;
    if (which === "start" && (!sel || sel.t1 <= cursor)) {
      tapStart = cursor; $("selMsg").textContent = "";
      announce(`Start at ${cursor.toFixed(3)} s. Now set the end.`); draw(); showPassage(); return;
    }
    const start = which === "start" ? cursor : tapStart ?? sel?.t0, end = which === "start" ? sel.t1 : cursor;
    if (start == null) { $("selMsg").textContent = "Set the start too."; return; }
    setPassage(start, end);
  }
  $("selClear").onclick = clearPassage;
  const setMarkMode = (on) => { $("markMode").checked = on; };

  // ── what plays ──
  function setSpan(v) { span = v === "selection" && sel ? "selection" : "whole"; $("only").checked = span === "selection"; showRange(); }
  function showRange() {
    const [a, b] = playRange();
    $("rangeText").textContent = curve || audio ? `${span === "selection" ? "Passage" : "Whole line"} · ${spanWords(a, b)}` : "";
    $("outScope").textContent = span === "selection" ? `The passage, ${spanWords(a, b)}` : "The whole line";
  }
  /** Choose what Play sounds; a musicker's choice (keep) is remembered here and with the host's project. */
  function setHear(v, { keep = true } = {}) {
    if (!HEAR.includes(v)) return;
    what = v; $("what").value = what;
    if (!keep) return;
    try { globalThis.localStorage?.setItem("trace.hear", v); } catch { /* private mode: kept for now only */ }
    rememberNow();
  }
  $("what").value = what;
  $("what").onchange = () => setHear($("what").value);
  $("only").onchange = () => {
    if ($("only").checked && !sel) { frame.say("Choose a passage first: a phrase, a start and end, or two taps on the line."); $("only").checked = false; return; }
    setSpan($("only").checked ? "selection" : "whole"); setContinue();
  };
  $("loop").onchange = () => { looping = $("loop").checked; };

  // the suite's transport: the lit direction plays and pauses, another one changes how the line runs
  let pstate = initialPlayState();
  const transport = createTransport($("transport"), {
    direction, state: pstate, loop: null, clock: null, label: "Hear the line",
    onDirection: (d) => { const on = playhead.on; direction = d; held = null; transport.update({ direction }); if (on) playChosen(); },
    onToggle: () => toggle(),
  });
  function showPlaying() { if (isPlaying(pstate) !== playhead.on) { pstate = playReducer(pstate, { type: "toggle" }); transport.update({ state: pstate }); } }
  function playChosen() {
    const [from, to] = playRange(), key = `${from} ${to} ${direction}`;
    play({ which: what, from, to, loop: looping, offset: held?.key === key ? held.at : 0 });
  }
  function toggle({ again = false } = {}) {
    if (!curve) return;
    if (playhead.on && !again) {
      const at = elapsed(); held = { key: `${playhead.from} ${playhead.from + playhead.len} ${direction}`, at: at % cycle() };
      stop(); frame.say("Paused."); return;
    }
    if (again) held = null;
    playChosen();
  }
  bindPlayKey(() => toggle(), { onRestart: () => toggle({ again: true }) });

  // ── the view ──
  const canvas = $("curve");
  const accent = () => getComputedStyle(frame.root).getPropertyValue("--es-accent").trim() || getComputedStyle(document.body).color;
  let geom = null;
  function draw(hoverT = null) {
    if (!curve) return;
    showStep();
    const dpr = window.devicePixelRatio || 1, W = canvas.clientWidth, H = canvas.clientHeight;
    if (!W || !H) return;
    const g = canvas.getContext?.("2d");
    if (!g) return; // no canvas (a test's DOM)
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    const cs = getComputedStyle(frame.root), tok = (n) => cs.getPropertyValue(n).trim();
    const ink = tok("--es-fg") || getComputedStyle(document.body).color, soft = tok("--es-fg-muted") || ink, acc = accent();
    const ks = []; for (let k = 0; k < curve.t.length; k++) if (curve.t[k] >= view.t0 && curve.t[k] <= view.t1) ks.push(k);
    const ms = ks.filter((k) => curve.hz[k] > 0).map((k) => hzToMidi(curve.hz[k])).sort((a, b) => a - b);
    let lo = 57, hi = 69;
    if (ms.length) { lo = Math.floor(ms[Math.floor(ms.length * 0.01)]) - 1; hi = Math.ceil(ms[Math.floor(ms.length * 0.99)]) + 1; }
    if (hi - lo < 6) { const c = (hi + lo) / 2; lo = Math.floor(c - 3); hi = Math.ceil(c + 3); }
    const left = 56, top = 8, bottom = 22;
    const X = (t) => left + ((t - view.t0) / (view.t1 - view.t0)) * (W - left - 8);
    const Y = (m) => top + ((hi - m) / (hi - lo)) * (H - top - bottom);
    geom = { left, right: 8 };
    const dash = (d) => g.setLineDash?.(d);
    g.font = `500 12px ${tok("--es-font-mono") || "monospace"}`; g.textBaseline = "middle";
    // the lines behind it, one per pitch in view: solid for the set's notes, dashed for the rest, the tonic heavier; or
    // every semitone, or the octaves labelled in hertz. Names keep 20 px apart: the tonic first, then the set's notes.
    const names = [];
    for (let m = lo; m <= hi; m++) {
      const p = ((m % 12) + 12) % 12, y = Math.round(Y(m)) + 0.5;
      const inSet = reference.kind === "set" ? reference.pcs.includes(p) : reference.kind === "grid" || p === 0;
      const home = p === (reference.kind === "set" ? reference.pcs[0] : 0);
      if (!inSet && reference.kind !== "set") continue;
      dash(inSet ? [] : [2, 4]);
      g.strokeStyle = soft; g.globalAlpha = home ? 0.75 : inSet ? 0.45 : 0.3; g.lineWidth = home && inSet && reference.kind !== "drone" ? 2 : 1;
      g.beginPath(); g.moveTo(left, y); g.lineTo(W - 8, y); g.stroke();
      names.push({ m, y, rank: home ? 0 : inSet ? 1 : 2 });
    }
    dash([]); g.globalAlpha = 1; g.fillStyle = soft;
    const kept = [];
    for (const n of names.sort((a, b) => a.rank - b.rank || a.m - b.m)) if (kept.every((k) => Math.abs(k.y - n.y) >= 20)) kept.push(n);
    for (const n of kept) g.fillText(reference.kind === "set" || reference.kind === "grid" ? noteName(n.m) : `${Math.round(midiToHz(n.m))} Hz`, 4, n.y);
    if (reference.kind === "drone" && Number.isFinite(reference.midi)) {
      g.strokeStyle = ink; g.lineWidth = 1.2; dash([6, 4]);
      for (let m = reference.midi - 12 * Math.ceil((reference.midi - lo) / 12); m <= hi; m += 12) {
        if (m < lo) continue;
        g.globalAlpha = 0.6; g.beginPath(); g.moveTo(left, Y(m)); g.lineTo(W - 8, Y(m)); g.stroke();
        g.globalAlpha = 0.9; g.fillStyle = ink; g.fillText(`drone ${noteName(Math.round(m))}`, left + 4, Y(m) - 8);
      }
      dash([]);
    }
    // corrections applied: hatched
    g.globalAlpha = 0.4; g.strokeStyle = soft; g.lineWidth = 1;
    for (const h of hints) {
      const a = X(h.t0), b = X(h.t1), hh = H - top - bottom;
      g.save(); g.beginPath(); g.rect(a, top, b - a, hh); g.clip();
      for (let x = a - hh; x < b; x += 7) { g.beginPath(); g.moveTo(x, H - bottom); g.lineTo(x + hh, top); g.stroke(); }
      g.restore();
    }
    // the passage: shaded, with solid edges; a first tap: a dashed edge
    if (sel) {
      g.globalAlpha = 0.08; g.fillStyle = ink; g.fillRect(X(sel.t0), top, X(sel.t1) - X(sel.t0), H - top - bottom);
      g.globalAlpha = 1; g.strokeStyle = soft; g.lineWidth = 2;
      for (const t of [sel.t0, sel.t1]) { g.beginPath(); g.moveTo(X(t), top); g.lineTo(X(t), H - bottom); g.stroke(); }
    }
    if (tapStart != null) { g.globalAlpha = 1; g.strokeStyle = ink; g.lineWidth = 2; dash([4, 3]); g.beginPath(); g.moveTo(X(tapStart), top); g.lineTo(X(tapStart), H - bottom); g.stroke(); dash([]); }
    // time axis
    g.fillStyle = soft; g.textBaseline = "alphabetic";
    const spanS = view.t1 - view.t0, step = [0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10, 30, 60].find((s) => spanS / s <= Math.min(12, (W - left) / 62)) ?? 120;
    for (let t = Math.ceil(view.t0 / step) * step; t <= view.t1; t += step) g.fillText(`${+t.toFixed(2)} s`, X(t) - 10, H - 6);
    g.globalAlpha = 1;
    const line = (c, f, colour, width, d) => {
      g.strokeStyle = colour; g.lineWidth = width; g.lineJoin = g.lineCap = "round"; dash(d);
      g.beginPath(); let pen = false, first = null;
      for (const k of ks) { const v = f(k); if (v > 0) { const x = X(c.t[k]), y = Y(hzToMidi(v)); if (!first) first = [x, y]; pen ? g.lineTo(x, y) : g.moveTo(x, y); pen = true; } else pen = false; }
      g.stroke(); dash([]);
      return first;
    };
    // the reference contour (a test line's true pitch): wide and dashed, labelled where it starts
    if (truth) {
      g.globalAlpha = 0.45;
      const first = line(curve, (k) => truth(curve.t[k]), soft, 6, [10, 6]);
      g.globalAlpha = 1;
      if (first) { g.fillStyle = ink; g.textBaseline = "bottom"; g.fillText("true pitch", Math.min(W - 70, first[0] + 4), first[1] - 6); }
    }
    line(curve, (k) => curve.hz[k], acc, 2.5, []);
    // a previewed change: the proposed line around the passage, in ink, dashed
    if (proposal) {
      const pc = proposal.curve, k0 = frameAt(curve, Math.max(view.t0, proposal.hint.t0 - CONTEXT)), k1 = frameAt(curve, Math.min(view.t1, proposal.hint.t1 + CONTEXT));
      g.strokeStyle = ink; g.lineWidth = 3; dash([6, 4]); g.beginPath(); let pen = false;
      for (let k = k0; k <= k1; k++) { const f = pc.hz[k]; if (f > 0) { const x = X(pc.t[k]), y = Y(hzToMidi(f)); pen ? g.lineTo(x, y) : g.moveTo(x, y); pen = true; } else pen = false; }
      g.stroke(); dash([]);
    }
    // the cursor (ink, with a notch) and the playhead (in the ink of time)
    g.strokeStyle = ink; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(cursor), top); g.lineTo(X(cursor), H - bottom); g.stroke();
    g.fillStyle = ink; g.beginPath(); g.moveTo(X(cursor) - 5, top); g.lineTo(X(cursor) + 5, top); g.lineTo(X(cursor), top + 7); g.fill();
    if (playhead.on && ctx) { const t = playheadTime(); g.strokeStyle = tok("--es-dim-bend") || ink; g.lineWidth = 2; g.beginPath(); g.moveTo(X(t), top); g.lineTo(X(t), H - bottom); g.stroke(); }
    if (hoverT != null) { g.strokeStyle = ink; g.globalAlpha = 0.4; g.lineWidth = 1; g.beginPath(); g.moveTo(X(hoverT), top); g.lineTo(X(hoverT), H - bottom); g.stroke(); g.globalAlpha = 1; }
  }
  function showReadout(t = cursor) {
    if (!curve) return;
    $("readout").textContent = `${t === cursor ? "Cursor" : "Pointer"} · ${cursorWords(curve, t, reference, truth)}`;
    // the cursor as a slider: its time only, so a step says the time; hertz and pitch come with Enter
    canvas.setAttribute("aria-valuemax", total().toFixed(3));
    canvas.setAttribute("aria-valuenow", cursor.toFixed(3));
    canvas.setAttribute("aria-valuetext", `${cursor.toFixed(2)} s`);
  }
  const tAt = (clientX) => {
    const r = canvas.getBoundingClientRect(), l = geom?.left ?? 56, rr = geom?.right ?? 8;
    return Math.max(0, Math.min(total(), view.t0 + ((clientX - r.left - l) / Math.max(1, r.width - l - rr)) * (view.t1 - view.t0)));
  };
  const setView = (t0, spanS) => { spanS = Math.min(total(), Math.max(0.05, spanS)); t0 = Math.max(0, Math.min(total() - spanS, t0)); view = { t0, t1: t0 + spanS }; draw(); showWindow(); };
  const zoom = (factor, at = (view.t0 + view.t1) / 2) => { const s = Math.min(total(), Math.max(0.05, (view.t1 - view.t0) * factor)); setView(at - (at - view.t0) * (s / (view.t1 - view.t0)), s); };
  const pan = (dt) => setView(view.t0 + dt, view.t1 - view.t0);
  $("zoomIn").onclick = () => zoom(0.5, cursor >= view.t0 && cursor <= view.t1 ? cursor : undefined);
  $("zoomOut").onclick = () => zoom(2);
  $("panLeft").onclick = () => pan(-(view.t1 - view.t0) / 4);
  $("panRight").onclick = () => pan((view.t1 - view.t0) / 4);
  $("zoomAll").onclick = () => setView(0, total());
  $("zoomSel").onclick = () => { if (sel) { const pad = Math.max(CONTEXT, (sel.t1 - sel.t0) * 0.25); setView(sel.t0 - pad, sel.t1 - sel.t0 + 2 * pad); } };
  canvas.onwheel = (e) => { e.preventDefault(); if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) pan((e.deltaX / canvas.clientWidth) * (view.t1 - view.t0)); else zoom(e.deltaY > 0 ? 1.2 : 1 / 1.2, tAt(e.clientX)); };

  // the arrow keys' step follows the zoom: a hundredth of the view (Shift: a tenth), said in the curve's help
  function showStep() {
    const s = view.t1 - view.t0;
    $("stepNow").textContent = `${stepWords(cursorStep(s))} (Shift: ${stepWords(cursorStep(s, true))})`;
  }
  function moveCursor(t) {
    cursor = Math.max(0, Math.min(total(), Math.round(t * 1000) / 1000));
    const s = view.t1 - view.t0;
    if (cursor < view.t0) setView(cursor - s * 0.1, s);
    else if (cursor > view.t1) setView(cursor - s * 0.9, s);
    else draw();
    showReadout();
  }
  const readCursor = () => { if (curve) announce(cursorWords(curve, cursor, reference, truth)); };
  $("readCursor").onclick = readCursor;

  // pointer: a tap sets the cursor and, two at a time, the passage's start and end; a drag scrolls;
  // Shift-drag or Drag to mark marks by dragging
  const pointers = new Map();
  let press = null, pinch = null, marking = null;
  canvas.onpointerdown = (e) => {
    try { canvas.setPointerCapture?.(e.pointerId); } catch { /* a synthetic pointer */ }
    if (e.shiftKey || $("markMode").checked) { marking = tAt(e.clientX); return; }
    pointers.set(e.pointerId, e.clientX);
    press = { x: e.clientX, t0: view.t0, moved: false };
    if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = { d: Math.abs(a - b), span: view.t1 - view.t0, at: tAt((a + b) / 2) }; press = null; }
  };
  canvas.onpointermove = (e) => {
    if (marking !== null) { const t = tAt(e.clientX); tapStart = null; sel = { t0: Math.min(marking, t), t1: Math.max(marking, t) }; draw(t); return; }
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, e.clientX);
    if (pinch && pointers.size === 2) { const [a, b] = [...pointers.values()]; const d = Math.max(10, Math.abs(a - b)); zoom((pinch.span * pinch.d) / d / (view.t1 - view.t0), pinch.at); return; }
    if (press && pointers.size === 1) {
      if (Math.abs(e.clientX - press.x) > 5) press.moved = true;
      if (press.moved) { const r = canvas.getBoundingClientRect(); setView(press.t0 + ((press.x - e.clientX) / Math.max(1, r.width - 64)) * (view.t1 - view.t0), view.t1 - view.t0); }
    }
    if (e.pointerType !== "touch" && curve) { draw(tAt(e.clientX)); showReadout(tAt(e.clientX)); }
  };
  canvas.onpointerup = (e) => {
    if (marking !== null) {
      const a = marking, b = tAt(e.clientX); marking = null;
      if (Math.abs(b - a) < MIN_PASSAGE) { sel = null; setSpan("whole"); $("selMsg").textContent = "That mark was shorter than 20 ms, so it was taken as a stray tap. Drag further, or type a start and end."; draw(); updateControls(); return; }
      setPassage(Math.min(a, b), Math.max(a, b));
      return;
    }
    const wasTap = !!press && !press.moved && pointers.size === 1;
    pointers.delete(e.pointerId); if (pointers.size < 2) pinch = null;
    press = null;
    if (wasTap) tap(tAt(e.clientX));
  };
  canvas.onpointercancel = (e) => { pointers.delete(e.pointerId); press = null; pinch = null; marking = null; };
  canvas.onpointerleave = () => { if (!pointers.size && curve) { draw(); showReadout(); } };
  function tap(t) {
    if (!curve) return;
    cursor = Math.round(t * 1000) / 1000; showReadout();
    if (tapStart == null) { tapStart = cursor; $("selMsg").textContent = ""; announce(`Start at ${cursor.toFixed(3)} s. Tap again for the end.`); draw(); showPassage(); return; }
    const a = tapStart; tapStart = null;
    if (!setPassage(Math.min(a, cursor), Math.max(a, cursor))) draw();
  }

  canvas.onkeydown = (e) => {
    if (!curve) return;
    const s = view.t1 - view.t0;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") moveCursor(cursor + (e.key === "ArrowRight" ? 1 : -1) * cursorStep(s, e.shiftKey));
    else if (e.key === "Home") moveCursor(0);
    else if (e.key === "End") moveCursor(total());
    else if (e.key === "PageDown") pan(s / 2);
    else if (e.key === "PageUp") pan(-s / 2);
    else if (e.key === "+" || e.key === "=") zoom(0.5, cursor);
    else if (e.key === "-" || e.key === "_") zoom(2, cursor);
    else if (e.key === "Enter") readCursor();
    else if (e.key === "[") fromCursor("start");
    else if (e.key === "]") fromCursor("end");
    else return;
    e.preventDefault();
  };
  addEventListener("resize", () => draw());

  // ── listening ──
  const audioOk = () => typeof globalThis.AudioContext === "function";
  function stop() {
    playTurn++;
    for (const n of playing) try { n.stop(); } catch { /* already stopped */ }
    playing = []; playhead.on = false; showPlaying(); draw();
  }
  const cycle = () => playhead.len * (playhead.dir === "pingpong" ? 2 : 1);
  const elapsed = () => Math.max(0, ctx.currentTime - playhead.start + playhead.offset);
  function playheadTime() {
    const el = playhead.loop ? elapsed() % cycle() : Math.min(elapsed(), cycle());
    if (playhead.dir === "reverse") return playhead.from + playhead.len - el;
    return playhead.from + (el > playhead.len ? 2 * playhead.len - el : el);
  }
  /** A buffer as the direction runs it: turned around, or there and then back. */
  function turned(b, dir) {
    if (dir === "forward") return b;
    const n = b.length, out = ctx.createBuffer(b.numberOfChannels, dir === "pingpong" ? 2 * n : n, b.sampleRate);
    for (let c = 0; c < b.numberOfChannels; c++) {
      const x = b.getChannelData(c), back = Float32Array.from(x).reverse();
      if (dir === "pingpong") { out.copyToChannel(x, c); out.copyToChannel(back, c, n); } else out.copyToChannel(back, c);
    }
    return out;
  }
  function traceBuffer(c, from, to) {
    const sr = ctx.sampleRate, n = Math.max(1, Math.round((to - from) * sr)), out = new Float32Array(n);
    let ph = 0, amp = 0, peak = -120;
    for (const d of c.db) peak = Math.max(peak, d);
    for (let i = 0; i < n; i++) {
      const t = from + i / sr, k = Math.min(c.hz.length - 1, Math.floor((t * c.sampleRate) / c.hop));
      const f = c.hz[k];
      const target = f > 0 ? 0.25 * 10 ** ((c.db[k] - peak) / 40) : 0;
      amp += (target - amp) * 0.002;
      if (f > 0) ph += (2 * Math.PI * f) / sr;
      out[i] = amp * (Math.sin(ph) + 0.3 * Math.sin(2 * ph) + 0.12 * Math.sin(3 * ph));
    }
    const b = ctx.createBuffer(1, n, sr); b.copyToChannel(out, 0); return b;
  }
  // The trace on Clair: its notes (toNotes, the same the MIDI file carries) within the range.
  async function clairBuffer(c, from, to, sound) {
    const notes = toNotes(c).filter((x) => x.end > from && x.t < to).map((x) => ({
      ...x, t: Math.max(0, x.t - from), end: Math.min(to, x.end) - from,
      bend: x.bend.map((p) => ({ t: p.t - from, v: p.v })), press: x.press.map((p) => ({ t: p.t - from, v: p.v })),
    }));
    return renderClair(notes, { patch: bank[sound], sampleRate: ctx.sampleRate, length: to - from });
  }
  /** Play a range: which is "sound", "trace" or "both"; line is the trace to sound (the current one by default); dir is how it runs. */
  async function play({ which, from, to, loop = false, offset = 0, line = curve, dir = direction }) {
    lastPlay = { which, from, to, loop, dir };
    if (!curve) return;
    if (!audio && which !== "trace") which = "trace";
    if (!audioOk()) { frame.say("There is no audio output here."); return; }
    ctx ??= new AudioContext(); ctx.resume?.();
    stop();
    const turn = playTurn, sound = $("voice").value;
    let traced = null;
    if ((which === "trace" || which === "both") && sound !== "tone") {
      try { traced = await clairBuffer(line, from, to, sound); } catch (e) { frame.say(`Clair couldn't play here (${e.message}); playing a plain tone.`); }
    }
    if (turn !== playTurn) return;   // paused, or something else asked for, while Clair worked
    const when = ctx.currentTime + 0.05, len = to - from;
    const start = (made, gain) => {
      const buf = turned(made, dir);
      const s = ctx.createBufferSource(); s.buffer = buf; s.loop = loop;
      const gn = ctx.createGain(); gn.gain.value = gain; s.connect(gn).connect(ctx.destination);
      s.start(when, Math.min(offset, Math.max(0, buf.duration - 0.01))); playing.push(s);
      s.onended = () => { if (playing[0] === s) { playhead.on = false; held = null; showPlaying(); draw(); } };
    };
    if ((which === "sound" || which === "both") && audio) {
      const a0 = Math.floor(from * audio.sampleRate), a1 = Math.min(audio.x.length, Math.ceil(to * audio.sampleRate));
      const b = ctx.createBuffer(1, Math.max(1, a1 - a0), audio.sampleRate); b.copyToChannel(audio.x.subarray(a0, a1), 0);
      start(b, which === "both" ? 0.6 : 1);
    }
    if (which === "trace" || which === "both") start(traced ?? traceBuffer(line, from, to), which === "both" ? 0.8 : 1);
    playhead = { start: when, from, len, loop, offset, dir, on: true };
    showPlaying();
    const tick = () => { if (!playhead.on) return; if (!loop && elapsed() > cycle()) { playhead.on = false; held = null; showPlaying(); draw(); return; } draw(); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }

  // ── correcting a passage ──
  const FIXES = [{ value: "down", label: "An octave lower" }, { value: "up", label: "An octave higher" }, { value: "silent", label: "Nothing sounds" }, { value: "sound", label: "Something sounds" }, { value: "pitch", label: "This pitch…" }];
  const fixes = createSegmented($("fixKind"), { label: "What is it there?", showLabel: true, options: FIXES, value: null, onChange: (v) => {
    fixKind = v;
    $("pitchRow").hidden = fixKind !== "pitch";
    if (fixKind === "pitch" && !$("fixPitch").value && curve) fillPitchFromCursor();
    if (proposal) cancelPreview({ quiet: true });
    updateControls();
  } });
  function fillPitchFromCursor() {
    const f = curve.hz[frameAt(curve, cursor)];
    if (f > 0) $("fixPitch").value = noteName(hzToMidi(f)).replace("¢", "");
  }
  $("pitchFromCursor").onclick = () => { if (curve) { fillPitchFromCursor(); if (proposal) cancelPreview({ quiet: true }); updateControls(); } };
  $("fixPitch").oninput = () => { if (proposal) cancelPreview({ quiet: true }); updateControls(); };
  function proposedHint() {
    if (!sel || !fixKind) return null;
    const h = { t0: sel.t0, t1: sel.t1 };
    if (fixKind === "down") h.octave = -1;
    else if (fixKind === "up") h.octave = 1;
    else if (fixKind === "silent") h.silent = true;
    else if (fixKind === "sound") h.sound = true;
    else if (fixKind === "pitch") { const p = parsePitch($("fixPitch").value); if (!p) return null; h.midi = Number(p.midi.toFixed(2)); }
    return h;
  }
  const sameHint = (a, b) => !!a && !!b && JSON.stringify(a) === JSON.stringify(b);
  function compute(h, done) {
    busy = true; updateControls();
    setTimeout(() => {
      let pc = null;
      try { pc = track(audio.x, audio.sampleRate, { ...opts(), hints: [...hints, h] }); }
      finally { busy = false; }
      done(pc);
      updateControls();
    }, 20);
  }
  function previewNow() {
    const h = proposedHint();
    if (!h || !audio) return;
    $("previewNote").textContent = `Working out ${hintWords(h)}…`;
    compute(h, (pc) => {
      proposal = { hint: h, curve: pc };
      $("compareRow").hidden = false; compare = "after"; $("compare").value = "after";
      $("previewNote").textContent = `Previewing ${hintWords(h)}. Apply to this line keeps it; Cancel or Escape drops it.`;
      announce(`Previewing ${hintWords(h)}. Compare the recording, before and after; then Apply or Cancel.`);
      updateControls(); draw();
      playCompare(false);
    });
  }
  function playCompare(keepPlace) {
    if (!proposal) return;
    const from = Math.max(0, proposal.hint.t0 - CONTEXT), to = Math.min(total(), proposal.hint.t1 + CONTEXT);
    const offset = keepPlace && playhead.on && ctx ? playheadTime() - from : 0;
    const which = compare === "sound" ? "sound" : "trace";
    play({ which, from, to, loop: true, offset: Math.max(0, offset), dir: "forward", line: compare === "before" ? curve : proposal.curve });
  }
  $("compare").onchange = () => { compare = $("compare").value; playCompare(true); };
  function cancelPreview({ quiet = false } = {}) {
    if (!proposal) return;
    proposal = null; stop();
    $("compareRow").hidden = true; $("previewNote").textContent = "";
    if (!quiet) frame.say("Cancelled the preview: the line is as it was.");
    updateControls(); draw();
  }
  function applyNow() {
    const h = proposedHint();
    if (!h || !audio) return;
    const commit = (pc) => {
      undoStack.push({ hints: hints.slice(), curve, label: hintWords(h) });
      hints.push(h); curve = pc; proposal = null; stop();
      $("compareRow").hidden = true; $("previewNote").textContent = "";
      fixKind = null; fixes.update({ value: null }); $("pitchRow").hidden = true;
      if (!$("pinMark").checked) setMarkMode(false);
      describe(); showPhrases(); showFixes(); showCurrent(); updateControls(); setContinue(); draw(); showReadout();
      const hear = () => { if (sel) play({ which: what, from: Math.max(0, sel.t0 - CONTEXT), to: Math.min(total(), sel.t1 + CONTEXT), loop: looping }); };
      if (canvas.isConnected && document.activeElement?.closest?.("#editSection")) canvas.focus({ preventScroll: true });
      frame.confirm(`Applied to this line: ${hintWords(h)}`, [{ label: "Undo", run: undo }, { label: "Hear the passage", once: false, run: hear }]);
      rememberNow();
    };
    if (proposal && sameHint(proposal.hint, h)) commit(proposal.curve);
    else { frame.say(`Applying ${hintWords(h)}…`); compute(h, commit); }
  }
  function undo() {
    const last = undoStack.pop();
    if (!last) return;
    if (proposal) cancelPreview({ quiet: true });
    hints = last.hints; curve = last.curve;
    if (!$("pinMark").checked) setMarkMode(false);
    describe(); showPhrases(); showFixes(); showCurrent(); updateControls(); setContinue(); draw(); showReadout(); // the view stays as it was
    if (document.activeElement === $("fixUndo")) canvas.focus({ preventScroll: true });
    frame.say(`Undid: ${last.label}`);
    rememberNow();
  }
  $("preview").onclick = previewNow;
  $("apply").onclick = applyNow;
  $("cancel").onclick = () => cancelPreview();
  $("fixUndo").onclick = undo;
  document.addEventListener("keydown", (e) => {
    const inField = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName ?? "") && e.target.type !== "checkbox";
    if (e.key === "Escape") {
      if (proposal) { cancelPreview(); e.preventDefault(); }
      else if (tapStart != null) { tapStart = null; announce("Start cleared."); draw(); showPassage(); e.preventDefault(); }
      else if (playhead.on) { stop(); e.preventDefault(); }
      return;
    }
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && (e.key === "z" || e.key === "Z") && !inField && undoStack.length) { e.preventDefault(); undo(); }
  });

  function showFixes() {
    $("fixList").replaceChildren(...hints.map((h) => { const li = document.createElement("li"); li.textContent = hintWords(h); return li; }));
    $("fixHint").textContent = !audio && curve ? "Bring the recording again to correct this line."
      : sel ? `Passage ${spanWords(sel.t0, sel.t1)}. Say what it is there, then hear the change or apply it.`
      : "Choose a phrase, move the ends, tap the line twice, or drag to mark (Shift-drag, or Drag to mark).";
  }
  function updateControls() {
    const can = !!(proposedHint() && audio && !busy);
    $("preview").disabled = !can;
    $("apply").disabled = !can;
    $("cancel").disabled = !proposal;
    $("fixUndo").disabled = !undoStack.length || busy;
    $("fixLearn").disabled = !hints.length || !audio;
    $("zoomSel").disabled = !sel;
    $("selClear").disabled = !sel;
    fixes.update({ disabled: !audio });
    for (const o of $("what").options) o.disabled = !!curve && !audio && o.value !== "trace";
    showPassage();
    showRange();
  }

  // ── learning ──
  $("fixLearn").onclick = () => {
    const base = profile ?? newProfile(lineName || "My source", $("preset").value);
    const { profile: next, lessons } = learnFromCorrections(base, untouched ?? curve, hints);
    profile = next;
    try { globalThis.localStorage?.setItem("trace.profile", JSON.stringify(profile)); } catch { /* private mode: kept for now only */ }
    env.keepProfile?.(profile); rememberNow();
    $("useProfile").checked = true; showSettings();
    $("fixLessons").innerHTML = lessons.length ? lessons.map((l) => `<li>${l.replace(/</g, "&lt;")}</li>`).join("") : "<li>These corrections didn't teach it anything new: the trace already agreed with them.</li>";
    frame.confirm(`Learned settings “${profile.name}” from ${hints.length} correction${hints.length === 1 ? "" : "s"} · kept ${shell ? "with the project" : "in this browser"} · later lines are traced with them`, [{ label: "Forget them", run: forget }]);
  };
  function forget() {
    profile = null; try { globalThis.localStorage?.removeItem("trace.profile"); } catch { /* */ }
    env.keepProfile?.(null); rememberNow();
    $("useProfile").checked = false; $("fixLessons").innerHTML = ""; showSettings();
    frame.say("Forgot the learned settings: later lines are traced with the defaults.");
  }
  $("profileSave").onclick = () => {
    if (profile) save(`${(profile.name || "trace").replace(/[^\w .-]+/g, "_")}.trace-profile.json`, JSON.stringify(profile, null, 2) + "\n", "application/json", "Trace settings (JSON)");
    else frame.say("No learned settings yet: correct a line, then Learn settings for future lines.");
  };
  $("profileForget").onclick = forget;
  $("useProfile").checked = !!profile;
  $("useProfile").onchange = () => { untouched = null; showSettings(); traceNow(); };
  showSettings();

  // ── export and Continue with… ──
  const base = () => (audio?.name ?? lineName ?? "take").replace(/\.[^.]+$/, "");
  function scoped() {
    if (span === "selection" && sel) {
      return { curve: sliceCurve(curve, sel.t0, sel.t1), suffix: `-${sel.t0.toFixed(2)}-${sel.t1.toFixed(2)}s`, words: spanWords(sel.t0, sel.t1) };
    }
    return { curve, suffix: "", words: `whole line, ${total().toFixed(1)} s` };
  }
  function save(name, data, type, kind) {
    env.save(name, data, type);
    frame.confirm(shell ? `${name} · ${kind} · choose where to keep it in the save dialog` : `Saved ${name} · ${kind} · in your downloads`);
  }
  $("saveCsv").onclick = () => { const s = scoped(); save(`${base()}${s.suffix}.trace.csv`, toCsv(s.curve), "text/csv", `CSV, sampled values (${s.words})`); };
  $("saveJson").onclick = () => {
    const s = scoped();
    save(`${base()}${s.suffix}.trace.json`, toJson(s.curve, { source: audio?.name, preset: $("preset").value, ...(s.curve.offset ? { from: Number(s.curve.offset.toFixed(4)) } : {}) }), "application/json", `JSON, sampled values (${s.words})`);
  };
  $("saveMidi").onclick = () => {
    const s = scoped(), mpe = $("bend").value === "mpe";
    save(`${base()}${s.suffix}.trace.mid`, mpe ? toMpe(s.curve) : toMidi(s.curve, { bendRange: Number($("bend").value) }), "audio/midi", `${mpe ? "MPE MIDI" : `MIDI, bend ±${$("bend").value}`} with bends (${s.words})`);
  };
  $("saveSvg").onclick = () => { const s = scoped(); save(`${base()}${s.suffix}.trace.svg`, toSvg(s.curve, { title: lineName }), "image/svg+xml", `SVG drawing (${s.words})`); };
  if (env.keepTake) {
    $("keepTake").hidden = false;
    $("keepTake").onclick = async () => {
      const wav = audio ? writeWav(audio.x, audio.sampleRate) : null;
      const plan = traceTake(curve, { title: audio?.name ?? lineName ?? "Trace", wav });
      frame.say("Keeping the whole line as a take…");
      try {
        const r = await env.keepTake(plan);
        frame.confirm(r.ok ? `Kept ${lineName} as a take · Takes/Trace/${plan.folder} · MPE MIDI, the recording and the curve · the Take Player can play it into your host`
          : r.already ? "That line is already kept as a take." : `Couldn't keep it as a take: ${r.error}`);
      } catch (e) { frame.say(`Couldn't keep it as a take: ${e.message}`); }
    };
  }
  const saveFile = (name, mime, data) => env.save(name, data, mime);
  function handOff(to) {
    const s = scoped();
    return offer(to, { from: "trace", kind: "midi", name: lineName, detail: s.words, filename: `${base()}${s.suffix}.mid`, mime: "audio/midi", bytes: toMpe(s.curve) }, { saveFile, shell, library: env.handoffs ?? null });
  }
  function setContinue() {
    const why = () => (!curve ? "Trace a line first" : null);
    const scope = span === "selection" && sel ? `MPE MIDI · the passage, ${spanWords(sel.t0, sel.t1)}` : "MPE MIDI · the whole line";
    frame.setContinue([
      { label: "Play this line in Menagerie", note: scope, shellLabel: env.handoffs ? "Keep for Menagerie" : "Export MIDI for Menagerie…", shellNote: env.handoffs ? `${scope} · kept in the suite library; Menagerie offers it when it next opens` : `${scope} · open the file in Menagerie`, unavailable: why, run: () => handOff("menagerie") },
      { label: "Practise these bars in Practice", note: scope, shellLabel: env.handoffs ? "Keep for Practice" : "Export MIDI for Practice…", shellNote: env.handoffs ? `${scope} · kept in the suite library; Practice offers it when it next opens` : `${scope} · open the file in Practice`, unavailable: why, run: () => handOff("practice") },
    ]);
  }
  setContinue();

  // something another piece left for Trace (a recording)
  try {
    const got = receive("trace");
    if (got) {
      frame.arrival(`From ${got.fromName}: ${got.name}${got.detail ? ` · ${got.detail}` : ""}`);
      if (got.kind === "audio") openFile(got.file);
      else frame.say(`Trace reads recordings; this is ${got.kind}, so nothing changed.`);
    }
  } catch { /* nothing waiting */ }

  showStatus();
  showFixes();
  updateControls();

  return {
    frame,
    showCurve,
    setProfile(p) { profile = p; $("useProfile").checked = !!p; showSettings(); },
    /** What Play sounds ("sound", "trace" or "both"), as the host's project kept it. */
    setHear(v) { setHear(v, { keep: false }); },
    get hear() { return what; },
    openAudio: (a) => useAudio(a, null, "The track", "track"),
    /** The shell's word on what reaches the plug-in: { peak, rms } in dBFS, shown beside Input (core/TraceCore.hpp). */
    setInputLevel(l) { frame.setLevel(l); },
    /** The shell's word on the plug-in's recording: how long it is (0: none yet). */
    setTrackSeconds(s) { trackSeconds = s || 0; showStatus(); },
    get curve() { return curve; },
    get selection() { return sel ? { ...sel } : null; },
    get cursor() { return cursor; },
    get view() { return { ...view }; },
    get proposal() { return proposal; },
    get hints() { return hints.slice(); },
    get busy() { return busy; },
    /** What the last play asked for ({ which, from, to, loop, dir }), heard or not. */
    get lastPlay() { return lastPlay; },
  };
}
