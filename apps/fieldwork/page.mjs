// SPDX-License-Identifier: CC0-1.0
// Fieldwork's page, in the suite's frame (docs/UX_MODEL.md): the study you can play first (its name in the head,
// the transport first), where it was heard, two ribbons to play it and its six controls, with where it comes from
// always beside it; then the work in tabs: What it heard, Bring a sound (files, a probe of a synth), the Sound lab
// (lab.mjs: sounds from a recording on Menagerie's engines, and breeding), and Keep.
//
// The same page runs in a browser (app.js: the voice in an AudioWorklet, downloads, WebMIDI probes) and inside the
// plugin and app (plugins/fieldwork-dpf/page/main.mjs: the voice in C++, played through the host, files through
// the shell's dialogs, studies kept in the suite library). What differs comes in as `env`:
//   makeVoice(audioContext) → { post(message) }   message: { study } { midi } { control } { legato } { useShape } { schedule } { stop }
//   voiceNeedsContext                               false where the voice lives elsewhere (the shell's C++): made at once
//   save(name, data, type)                          a download, or the shell's save dialog
//   sampleStudy()                                   the sample study's JSON
//   canProbe                                        WebMIDI and an audio input are here (a browser)
//   openFiles(onFile)?                              the shell's open dialog, where a file input can't be used
//   keepInLibrary(item)?                            a study into the suite library (only a shell can write there)
//   autoSample                                      false: don't open the sample study at once (the shell waits for its session)
//   lab: { worker(), makeVoice(ac)?, keepPreset(item)?, pickFile(patterns, fn)?, where }   the Sound lab's (lab.mjs)
import { listen, learnStudy, representativeZone } from "../../packages/fieldwork/src/study.js";
import { renderStudy, articulationDemo, CONTROLS } from "../../packages/fieldwork/src/voice.js";
import { explainStudy, toClair } from "../../packages/fieldwork/src/words.js";
import { closeness } from "../../packages/fieldwork/src/compare.js";
import { makeItem, routeFor, rate, guessAbout } from "../../packages/fieldwork/src/catalogue.js";
import { probePlan } from "../../packages/fieldwork/src/probe-plan.js";
import { studyFromProbe, wrapStudy } from "../../packages/fieldwork/src/learn.js";
import { writeWav } from "../../packages/fieldwork/src/wav.js";
import { BANDS } from "../../packages/fieldwork/src/analyze.js";
import { withShapeModel, predictShape, zoneShape, fillInCheck } from "../../packages/fieldwork/src/articulate.js";
import { mountPluginFrame } from "../../packages/ui/components/plugin-frame.js";
import * as handoff from "../../packages/ui/handoff.js";
import { bindPlayKey, createTransport } from "../../packages/ui/components/transport.js";
import { createRibbons } from "../../packages/ui/components/ribbons.js";
import { createMeter } from "../../packages/ui/components/meter.js";
import { createTabs } from "../../packages/ui/components/tabs.js";
import { createSetPill, namedSet } from "../../packages/ui/components/set-pill.js";
import { sliderField, suiteFields } from "../../packages/ui/components/form-fields.js";
import { initialPlayState, isPlaying, playReducer } from "../../packages/ui/playback.js";
import { startLab } from "./lab.mjs";

const NAMES = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
export const noteName = (n) => NAMES[((Math.round(n) % 12) + 12) % 12] + (Math.floor(Math.round(n) / 12) - 1);

/**
 * A short phrase within the study's range, around the note it heard most: a scale up and back, then a long note
 * (where a learned vibrato shows). With legato (a sustained study, Slur on), the notes overlap and slur into each
 * other, as a bowed or blown line does.
 */
export function phraseFor(study, { legato = false } = {}) {
  const low = study.range.low, high = study.range.high;
  const home = Math.max(low, Math.min(high - 7, representativeZone(study).note));
  const slur = legato && study.kind === "sustained";
  const notes = [];
  let t = 0.05;
  for (const [i, d] of [0, 2, 4, 5, 7, 4, 2].entries()) {
    const n = Math.min(high, home + d);
    notes.push({ t, end: t + (slur ? 0.38 : 0.34), n, vel: 70 + d * 4, ...(slur ? { legato: i > 0 } : {}) });
    t += 0.36;
  }
  notes.push({ t, end: t + 1.4, n: home, vel: 96, ...(slur ? { legato: true } : {}) });
  return notes;
}

/**
 * Notes as a direction plays them: reverse turns the line around, its last note first (a slur stays between the same
 * two notes, a swell runs backwards), and ping-pong goes there and back. Every note still starts with its attack.
 */
export function directed(notes, dir) {
  if (dir === "forward" || !notes.length) return notes;
  const whole = Math.max(...notes.map((n) => n.end)), order = [...notes].sort((a, b) => a.t - b.t);
  const back = order.map((n, i) => ({
    ...n, t: whole - n.end, end: whole - n.t,
    ...(n.legato !== undefined ? { legato: Boolean(order[i + 1]?.legato) } : {}),
    ...(n.press ? { press: n.press.map((p) => ({ t: n.end - n.t - p.t, v: p.v })).reverse() } : {}),
  })).reverse();
  return dir === "reverse" ? back : [...notes, ...back.map((n) => ({ ...n, t: n.t + whole, end: n.end + whole }))];
}
const turned = (x, dir) => {
  if (dir === "forward") return x;
  const back = Float32Array.from(x).reverse();
  if (dir === "reverse") return back;
  const both = new Float32Array(2 * x.length); both.set(x); both.set(back, x.length); return both;
};

/** How long Start over stays armed after its first press. */
export const START_OVER_ARMED_MS = 4000;

/** How the sample study opens: the solo violin, slurred, so its legato and vibrato are heard from the first phrase. */
export const SAMPLE_SETTINGS = { legato: true };

/** Notes in the suite's shape → MIDI events with times, for the voice's own clock. */
export function eventsFor(notes) {
  const ev = [];
  for (const n of notes) {
    if (n.legato !== undefined) ev.push({ t: n.t - 0.001, midi: [0xb0, 68, n.legato ? 127 : 0] });
    if (!n.press) ev.push({ t: n.t - 0.001, midi: [0xb0, 11, 127] });
    ev.push({ t: n.t, midi: [0x90, Math.round(n.n), n.vel ?? 100] });
    ev.push({ t: n.end, midi: [0x80, Math.round(n.n), 0] });
    for (const p of n.press ?? []) ev.push({ t: n.t + p.t, midi: [0xb0, 11, Math.round(p.v * 127)] });
  }
  return ev.sort((a, b) => a.t - b.t);
}

const valueText = (v) => (v === 0 ? "as heard" : `${v > 0 ? "+" : "−"}${Math.abs(v).toFixed(2)}`);

export function startPage(env) {
const $ = (id) => document.getElementById(id);
const frame = mountPluginFrame({ app: "fieldwork", idle: "Choose a study, then press play or touch a ribbon." });
const shell = frame.shell;
$("studySlot").className = "fw-slot"; $("studySlot").removeAttribute("id");
frame.slot.append(document.querySelector(".fw-slot"));
// the suite's sliders, pill toggles and strips over the page's own fields, which keep the values (form-fields.js)
suiteFields($("fieldwork"), {
  hear: "strip", probeRange: "strip", labBudget: "strip", labNote: false,
  exNote: { format: (v) => noteName(v) }, exVel: { format: (v) => String(Math.round(v)) }, exTime: { format: (v) => `${v.toFixed(2)} s` },
});

const say = (t) => frame.say(t);
const status = (t) => { $("status").textContent = t; say(t); };
let ac = null, voice = null, study = null, sources = [], entries = [], probeWav = null, probePlanUsed = null, firstSource = null;
let midiAccess = null, sourceKind = null, dirty = false, playing = null;
const studies = [];   // the studies opened or learned here, for the head's chooser: { id, study, label, kind }
const download = (name, data, type) => env.save(name, data, type);

// ── Sound: the study's voice ────────────────────────────────────────────────

async function audio() {
  if (ac) { if (ac.state === "suspended") await ac.resume(); return ac; }
  ac = new AudioContext();
  if (!voice) { voice = await env.makeVoice(ac); syncVoice(); }
  return ac;
}
/** The voice, made where it lives: in the browser after a gesture (it needs the page's audio), in a shell at once. */
async function ensureVoice() {
  if (voice) { if (ac?.state === "suspended") await ac.resume(); return voice; }
  if (env.voiceNeedsContext === false) { voice = await env.makeVoice(null); syncVoice(); }
  else await audio();
  return voice;
}
function syncVoice() {
  if (!voice) return;
  if (study) voice.post({ study });
  for (const [k, v] of Object.entries(currentControls())) if (v) voice.post({ control: [k, v] });
  if ($("legato").checked) voice.post({ legato: true });
  if (!$("useShape").checked) voice.post({ useShape: false });
}
const send = (midi) => voice?.post({ midi });
async function schedule(notes) { await ensureVoice(); voice.post({ stop: true }); voice.post({ schedule: eventsFor(notes) }); }
function stopAll() {
  voice?.post({ stop: true });
  try { playing?.stop(); } catch { /* already ended */ }
  playing = null; clearTimeout(endTimer); showPlaying(false); lab.stop();
}

// ── The frame: the study in the head, where sound comes from, Continue with… ─

const slug = () => (study?.name ?? "study").replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-").toLowerCase() || "study";
const studyDetail = () => (study ? `${study.heard.notes} notes · ${noteName(study.range.low)}–${noteName(study.range.high)}` : "");
function showCurrent() {
  if (!study) { frame.setCurrent({ label: "No study open", detail: "", changed: false }); return; }
  frame.setCurrent({ label: study.name, detail: studyDetail(), changed: dirty });
}
function markChanged(on = true) { dirty = on; showCurrent(); }
function showStatus(extra = null) {
  if (shell) { frame.setStatus({ input: "Host MIDI", output: "Host audio" }); return; }
  const input = extra ?? ({ sample: "Sample study", file: "Study file", audio: `Audio file${sources.length === 1 ? "" : "s"}`, probe: "Probe recording", handoff: "From another piece" }[sourceKind] ?? "Computer keys");
  frame.setStatus({ input: midiAccess && !extra ? `${input} · MIDI in` : input, output: "This browser" });
}
function saveFile(name, type, data) { download(name, data, type); }
frame.setContinue([
  {
    label: "Play this study in Menagerie", note: "A copy opens there as a study sound; this study stays here",
    shellLabel: env.handoffs ? "Keep this study for Menagerie" : "Export this study for Menagerie…",
    shellNote: env.handoffs ? "Kept in the suite library; Menagerie offers it when it next opens" : "Saves a study file to open in Menagerie",
    unavailable: () => (study ? null : "Open or learn a study first"),
    run: () => handoff.offer("menagerie", { from: "fieldwork", kind: "fieldwork-study", name: study.name, detail: `${studyDetail()} · ${study.route === "open" ? "open" : "private"}`, filename: `${slug()}.study.json`, mime: "application/json", text: JSON.stringify(studyForExport()) }, { saveFile, library: env.handoffs ?? null }),
  },
  {
    label: "Export the study", note: "A .study.json file, with its route", shellLabel: "Export the study…",
    unavailable: () => (study ? null : "Open or learn a study first"),
    run: () => exportStudy(),
  },
]);

// ── The head's chooser: the studies here, and Open… ─────────────────────────

function remember(s, label, kind) {
  let entry = studies.find((x) => x.study === s);
  if (!entry) { entry = { id: `s${studies.length + 1}-${Date.now().toString(36)}`, study: s, label: label ?? s.name, kind }; studies.push(entry); }
  fillChooser(entry.id);
}
function fillChooser(selected) {
  const sel = $("studyPick");
  sel.replaceChildren(...studies.map((x) => Object.assign(document.createElement("option"), { value: x.id, textContent: x.label })));
  if (!studies.length) sel.append(Object.assign(document.createElement("option"), { value: "", textContent: "None open" }));
  if (selected) sel.value = selected;
  $("studyList").replaceChildren(...studies.map((x) => {
    const li = document.createElement("li"), b = document.createElement("button"), name = document.createElement("span");
    b.type = "button"; b.className = "es-list-row"; b.dataset.id = x.id; b.setAttribute("aria-current", String(x.id === sel.value));
    name.textContent = x.label; b.append(name);
    b.onclick = () => { $("studyPick").value = x.id; $("studyPick").onchange(); };
    li.append(b); return li;
  }));
}
$("studyPick").onchange = () => {
  const entry = studies.find((x) => x.id === $("studyPick").value);
  if (!entry || entry.study === study) return;
  if (study) study.controls = currentControls();
  stopAll();
  showStudy(entry.study, { kind: entry.kind ?? "file" });
  say(`Opened ${entry.study.name}: ${studyDetail()}.`);
};
$("newStudy").onclick = () => showTab("bring", true);
$("openStudyBtn").onclick = () => $("studyFile").click();
$("studyFile").addEventListener("change", async (e) => { const f = e.target.files[0]; if (f) openFile(f, await f.text()); e.target.value = ""; });

/** A file someone opened as a study: a study opens; anything else says what it is and changes nothing. */
async function openFile(f, text) {
  const kind = handoff.sniffKind(text);
  if (kind === "fieldwork-study") {
    try { const j = JSON.parse(text); return await openStudy(j.envelope ? j.payload : j); } catch (e) { say(`${f.name} didn't open: ${e.message}`); return false; }
  }
  if (kind === "menagerie-preset") {
    frame.confirm(`${f.name} is a Menagerie sound, not a study · nothing changed`, [{ label: "Breed from it in the Sound lab", run: () => { lab.receive(JSON.parse(text), { from: f.name }); } }]);
    return false;
  }
  say(`${f.name} isn't a Fieldwork study (it reads as ${kind === "unknown" ? "something else" : kind}) · nothing changed.`);
  return false;
}

// ── Bring a sound ───────────────────────────────────────────────────────────

const drop = $("drop");
drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("over"); });
drop.addEventListener("dragleave", () => drop.classList.remove("over"));
drop.addEventListener("drop", (e) => { e.preventDefault(); drop.classList.remove("over"); learnFromFiles([...e.dataTransfer.files]); });
$("files").addEventListener("change", (e) => learnFromFiles([...e.target.files]));

function declared() {
  const url = $("sourceUrl").value.trim() || null;
  return { licence: $("licence").value, source: { name: $("sourceName").value.trim() || null, url }, instrument: $("instrument").value.trim() || null };
}
/** The route what you bring will take, said beside the claim before anything is learned (audit F3). */
function showDeclaredRoute() {
  const d = declared();
  const { route } = routeFor({ kind: "audio", title: "a recording", licence: d.licence, source: d.source, about: { description: d.instrument ?? "a recording" } });
  setRoute($("declaredRoute"), route);
}
for (const id of ["licence", "sourceName", "sourceUrl", "instrument"]) { $(id).addEventListener("input", showDeclaredRoute); $(id).addEventListener("change", showDeclaredRoute); }
function setRoute(el, route) { el.textContent = route ?? "none"; el.className = `route ${route ?? ""}`.trim(); }

async function learnFromFiles(files) {
  if (!files.length) return;
  const ctx = await audio();
  status(`Listening to ${files.length} file${files.length === 1 ? "" : "s"}…`);
  await new Promise((r) => setTimeout(r, 20));
  const d = declared();
  sources = []; entries = []; probeWav = null; probePlanUsed = null;
  for (const f of files) {
    try {
      const bytes = await f.arrayBuffer();
      const buf = await ctx.decodeAudioData(bytes.slice(0));
      const mono = toMono(buf);
      const about = { ...guessAbout(f.name), ...(d.instrument ? { instrument: d.instrument } : {}), description: f.name };
      const fields = { kind: "audio", title: f.name, licence: d.licence, source: d.source, about, bytes: f.size, mediaType: f.type || null, gathered: { by: "fieldwork page" } };
      const { route, reasons } = routeFor(fields);
      const item = makeItem({ ...fields, route, sha256: await sha256(bytes) });
      if (reasons.length) item.about.privateBecause = reasons;
      entries.push(item);
      sources.push(listen(mono, buf.sampleRate, { id: item.id, title: f.name, licence: item.licence, route, ...about }));
    } catch (e) { status(`Couldn't read ${f.name}: ${e.message}`); }
  }
  sourceKind = "audio";
  finishLearning(files[0].name.replace(/\.[^.]+$/, ""));
}

function toMono(buf) {
  const n = buf.length, out = new Float32Array(n);
  for (let c = 0; c < buf.numberOfChannels; c++) { const ch = buf.getChannelData(c); for (let i = 0; i < n; i++) out[i] += ch[i] / buf.numberOfChannels; }
  return out;
}
async function sha256(bytes) {
  const h = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function finishLearning(name) {
  let learned;
  try { learned = learnStudy(sources, { name }); } catch (e) { status(e.message); return; }
  const allOpen = entries.length > 0 && entries.every((x) => x.route === "open");
  learned.route = allOpen ? "open" : "private";
  learned.licence = allOpen ? "CC0-1.0" : "NOASSERTION";
  learned.localOnly = !allOpen;
  learned.clair = toClair(learned);
  learned.words = explainStudy(learned);
  learned.ratings = [];
  firstSource = sources.find((s) => !s.meta.articulation || s.meta.articulation === "note") ?? sources[0];
  const notes = sourceNotes(firstSource);
  if (notes.length) learned.check = closeness(firstSource.samples, renderStudy(learned, notes, { sampleRate: firstSource.sampleRate, tail: 0.5 }), firstSource.sampleRate);
  showStudy(learned, { kind: sourceKind, keepSources: true });
  markChanged(true);   // learned here, not saved anywhere yet
  status(`Learned ${learned.name} from ${learned.heard.notes} note${learned.heard.notes === 1 ? "" : "s"}. Teaching the shape model…`);
  // the shape model takes a second or two: let the page draw first
  setTimeout(() => {
    if (study !== learned) return;
    try {
      withShapeModel(learned, sources);
      if (learned.zones.length >= 3) learned.shape.fillIn = fillInCheck(sources, { epochs: 20 });
      voice?.post({ study: learned });
      show();
      status(`Learned ${learned.name} from ${learned.heard.notes} note${learned.heard.notes === 1 ? "" : "s"}, with a shape model.`);
    } catch (e) { status(`Learned ${learned.name}; no shape model (${e.message}).`); }
  }, 50);
}
const sourceNotes = (s) => s.notes.filter((n) => n.pitch !== null).map((n) => ({ t: n.t0, end: n.t1, n: n.pitch, vel: s.meta.velocity ?? 100 }));

/** Show a study: everything on the page follows it. keepSources: the recordings it was just learned from are here. */
function showStudy(s, { kind = "file", keepSources = false } = {}) {
  study = s;
  if (!keepSources) { sources = []; entries = []; probeWav = null; firstSource = null; }
  study.ratings ??= []; study.words ??= explainStudy(study); study.clair ??= toClair(study);
  sourceKind = kind;
  zone = Math.max(0, study.zones.indexOf(representativeZone(study)));
  setSettings(study.controls ?? {}, { toVoice: false });
  voice?.post({ study });
  for (const [k, v] of Object.entries(currentControls())) voice?.post({ control: [k, v] });
  remember(study, kind === "sample" ? `${study.name} (sample)` : study.name, kind);
  dirty = false;
  show();
}

/** A study kept earlier: shown and played; with no source to compare against unless it was just learned here. */
async function openStudy(json, { kind = "file" } = {}) {
  if (json?.format !== "fieldwork-study") { say("That file isn't a Fieldwork study · nothing changed."); return false; }
  showStudy(json, { kind });
  // the voice gets the study when it is made (in the browser, at the first sound: a page may not start audio on its own)
  if (env.voiceNeedsContext === false) await ensureVoice();
  say(`Opened ${study.name}: ${studyDetail()}. Press play, or touch a ribbon.`);
  return true;
}
async function openSample() {
  const ok = await openStudy(await env.sampleStudy(), { kind: "sample" });
  if (ok) setSettings({ ...(study.controls ?? {}), ...SAMPLE_SETTINGS }, { toVoice: true });
  return ok;
}
$("sample").onclick = () => openSample();

// Start over asks twice (Alex's answer E17): the first press arms it ("Press again to start over") for a few seconds,
// the second clears the study and what it was learned from. Leaving it alone, or moving away, disarms it.
let picked = [], startOverTimer = null;
function disarmStartOver() {
  clearTimeout(startOverTimer); startOverTimer = null;
  $("startOver").textContent = "Start over"; $("startOver").classList.remove("armed");
}
$("startOver").onclick = () => {
  if (!study) { picked = []; say("Nothing to clear: bring a sound to start."); return; }
  if (!startOverTimer) {
    $("startOver").textContent = "Press again to start over"; $("startOver").classList.add("armed");
    startOverTimer = setTimeout(() => { disarmStartOver(); say("Start over cancelled: nothing was cleared."); }, START_OVER_ARMED_MS);
    say(`Press Start over again within ${START_OVER_ARMED_MS / 1000} seconds to clear ${study.name}${dirty ? " and its changes not kept" : ""}.`);
    return;
  }
  disarmStartOver();
  const was = study.name, changes = dirty;
  const idx = studies.findIndex((x) => x.study === study);
  if (idx >= 0) studies.splice(idx, 1);
  voice?.post({ stop: true });
  study = null; sources = []; entries = []; probeWav = null; firstSource = null; picked = []; dirty = false;
  fillChooser(); show();
  frame.confirm(`Cleared ${was}${changes ? ", with changes not kept" : ""} · bring a sound, or open the sample study, to start again`, [{ label: "Open the sample study", run: () => openSample() }]);
};
$("startOver").addEventListener("blur", () => { if (startOverTimer) disarmStartOver(); });

// ── The deck and What it heard ──────────────────────────────────────────────

function show() {
  const has = Boolean(study);
  $("saveStudy").disabled = !has;
  transport.update({ unavailable: has ? null : "Open a study first" });
  $("heardAt").hidden = !has; ribbons.update({ hidden: !has });
  $("saveEntries").disabled = !entries.length;
  showCurrent(); showStatus(); lab.studyChanged(study);
  if (!has) {
    $("studyName").textContent = "No study open";
    $("summary").textContent = "Open the sample study, open a study file, or bring a sound.";
    $("noSource").hidden = true; $("sourceRouteWords").textContent = "";
    fillHear(false);
    setRoute($("sourceRoute"), null); $("sourceLine").textContent = ""; $("check").textContent = ""; $("credits").textContent = "";
    setRoute($("route"), null); $("routeWhy").textContent = ""; $("travels").textContent = "";
    $("words").replaceChildren(); $("explore").hidden = true; $("rateClose").hidden = true; $("saveProbe").hidden = true;
    for (const id of ["rateClose", "rateSound"]) $(id).querySelectorAll("button").forEach((b) => b.remove());
    return;
  }
  $("studyName").textContent = study.name;
  $("summary").textContent = `Study · a ${study.kind} sound, learned from ${study.heard.notes} notes (${noteName(study.range.low)} to ${noteName(study.range.high)})`;
  showHeard(); showRibbons();
  // the source: compare when it is here, say so plainly when it isn't (audit F1, F2)
  const hasSource = Boolean(firstSource);
  fillHear(hasSource); $("noSource").hidden = hasSource;
  $("rateClose").hidden = !hasSource;
  const from = study.learnedFrom ?? [], titles = [...new Set(from.map((x) => x.title ?? x.id))];
  setRoute($("sourceRoute"), study.route === "open" ? "open" : "private");
  $("sourceRouteWords").textContent = study.route === "open" ? "May be shared." : "Stays on this computer.";
  $("sourceLine").textContent = hasSource ? `${sources.length} recording${sources.length === 1 ? "" : "s"} here` : titles.length ? `Learned from ${titles.slice(0, 2).join(", ")}${titles.length > 2 ? ` and ${titles.length - 2} more` : ""}` : "";
  $("credits").textContent = study.credits?.length ? study.credits.join("; ") : "";
  $("check").textContent = study.check ? `${study.check.score}/100` : "";
  $("check").title = study.check ? `Colour off by ${study.check.colour} dB on average, level by ${study.check.envelope} dB.` : "";
  const w = $("words"); w.replaceChildren();
  for (const x of study.words) {
    const p = document.createElement("p");
    p.innerHTML = `<b></b>: <span></span> <span></span><br><span class="try"></span>`;
    p.children[0].textContent = x.about;
    p.children[1].textContent = x.heard;
    p.children[2].textContent = x.lesson;
    p.querySelector(".try").textContent = `Try it: ${x.tryIt}`;
    w.append(p);
  }
  explore();
  stars("rateClose", "fit"); stars("rateSound", "sound");
  // the route, again where things leave (audit F3)
  const open = study.route === "open";
  setRoute($("route"), open ? "open" : "private");
  const why = entries.flatMap((x) => x.about?.privateBecause ?? []);
  $("routeWhy").textContent = open ? "Every source is public domain or CC0, with its source named: what was learned may be shared." : why.length ? `Because ${[...new Set(why)].slice(0, 2).join("; ")}.` : "It stays on this computer.";
  $("travels").textContent = `What travels: the study (${study.zones?.length ?? 0} zones${study.shape ? ", its shape model" : ""}, its words and Clair patch)${entries.length ? `; catalogue entries for ${entries.length} recording${entries.length === 1 ? "" : "s"}` : ""}. Recordings stay where they are.`;
  $("saveProbe").hidden = !probeWav;
}

// ── Where it was heard ──────────────────────────────────────────────────────

let zone = 0;
/** Every note it learned from: a tick at its pitch, and a button with its name and how loud it was heard. */
function showHeard() {
  const zs = study.zones, lo = study.range.low - 2, hi = study.range.high + 2, levels = zs.map((z) => z.levelDb ?? 0), quiet = Math.min(...levels), loud = Math.max(...levels);
  $("heardNotes").textContent = `${zs.length} note${zs.length === 1 ? "" : "s"}, ${noteName(study.range.low)} to ${noteName(study.range.high)}`;
  $("heardLow").textContent = noteName(lo); $("heardHigh").textContent = noteName(hi);
  $("heardLine").replaceChildren(...zs.map((z) => { const i = document.createElement("i"); i.style.left = `${(((z.pitch ?? z.note) - lo) / (hi - lo)) * 100}%`; return i; }));
  const order = zs.map((_, i) => i).sort((a, b) => zs[a].note - zs[b].note);
  $("heardMap").replaceChildren(...order.map((i) => {
    const z = zs[i], b = document.createElement("button"), name = document.createElement("span"), bar = document.createElement("i");
    b.type = "button"; b.className = "fw-note"; b.dataset.i = String(i);
    name.textContent = noteName(z.note);
    bar.style.setProperty("--lv", `${Math.round(15 + (((z.levelDb ?? 0) - quiet) / Math.max(1, loud - quiet)) * 85)}%`);
    b.setAttribute("aria-label", `${noteName(z.note)}${z.levelDb === undefined ? "" : `, heard at ${Math.round(z.levelDb)} dB`}`);
    b.append(name, bar);
    b.onclick = () => chooseHeard(i, true);
    return b;
  }));
  chooseHeard(zone, false);
}
/** One heard note, on the line, among the buttons and in the portrait; pressed, it sounds too. */
function chooseHeard(i, sound) {
  zone = Math.max(0, Math.min(study.zones.length - 1, i));
  [...$("heardLine").children].forEach((t, k) => t.classList.toggle("on", k === zone));
  for (const b of $("heardMap").children) { const on = Number(b.dataset.i) === zone; b.setAttribute("aria-pressed", String(on)); b.tabIndex = on ? 0 : -1; }
  if (study.shape) $("exNote").value = String(study.zones[zone].note);
  if (!sound) return;
  draw();
  stopAll();
  schedule([{ t: 0.02, end: 0.9, n: study.zones[zone].note, vel: Math.round(study.zones[zone].velocity ?? 90) }]);
}
$("heardMap").onkeydown = (e) => {
  const bs = [...$("heardMap").children], i = bs.indexOf(document.activeElement);
  const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: bs.length - 1 }[e.key];
  if (i < 0 || to === undefined) return;
  e.preventDefault();
  const b = bs[Math.max(0, Math.min(bs.length - 1, to))]; b.focus(); b.click();
};

/** Set up the explorer for this study and draw. Without a shape model, the drawing is the study's most-heard zone. */
function explore() {
  const box = $("explore");
  box.hidden = !study.shape;
  if (study.shape) {
    const n = $("exNote");
    n.min = String(study.range.low - 12); n.max = String(study.range.high + 12);
    n.value = String(study.zones[zone].note);
    const fi = study.shape.fillIn;
    $("fillIn").textContent = fi?.rows.length ? `Tested on notes it never heard: the shape model's colour was ${fi.model} dB off on average, the study's blend ${fi.study} dB off.` : "";
  }
  draw();
}
for (const id of ["exNote", "exVel", "exTime"]) $(id).addEventListener("input", () => draw());
$("useShape").addEventListener("change", async (e) => { await ensureVoice(); voice.post({ useShape: e.target.checked }); });

function draw() {
  const cv = $("harmonics");
  let g = null;
  try { g = cv.getContext?.("2d") ?? null; } catch { g = null; }
  if (!study) return;
  let z = study.zones[zone] ?? representativeZone(study), title = `Harmonics at ${noteName(z.note)}, in dB.`;
  if (study.shape) {
    const pitch = Number($("exNote").value), vel = Number($("exVel").value), t = Number($("exTime").value);
    const p = predictShape(study.shape, { pitch, velocity: vel, t, loudness: 0 });
    const top = Math.max(...p.harm);
    const blend = zoneShape(study, pitch), btop = Math.max(...blend);
    // both drawn with their strongest harmonic at the same height: only the shape is compared
    z = { harm: Array.from(p.harm, (v) => v - top), attackDelta: Array.from(blend, (v, k) => v - btop - (p.harm[k] - top)), noise: Array.from(p.noise, (v) => v - top), noiseAttack: new Array(BANDS.length).fill(-120) };
    title = `${noteName(pitch)}, velocity ${Math.round(vel)}, ${t.toFixed(2)} s in: the shape model (filled), the study's blend (outline).`;
  }
  cv.setAttribute("aria-label", `Harmonics and noise of ${study.name}: ${title}`);
  $("portrait").textContent = title;
  const W = cv.clientWidth, H = cv.clientHeight, dpr = globalThis.devicePixelRatio || 1;
  if (!g || !W || !H) return;
  // drawn at the size it is shown, so its numbers keep their size on a phone
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const css = getComputedStyle(cv), tok = (n) => css.getPropertyValue(n).trim(), fg = tok("--es-fg-muted") || css.color;
  const ink = tok("--es-ink-expr") || fg, noiseInk = tok("--es-ink-breath") || fg;
  const top = 6, floor = -66, y = (d) => H - 20 - ((Math.max(floor, Math.min(top, d)) - floor) / (top - floor)) * (H - 40);
  const n = 40, bw = (W * 0.72) / n;
  g.font = `500 11px ${tok("--es-font-mono") || "monospace"}`; g.fillStyle = fg; g.fillText("harmonics", 6, 14);
  for (let k = 0; k < n; k++) {
    const v = z.harm[k];
    if (v > -110) { g.fillStyle = ink; g.fillRect(6 + k * bw, y(v), bw - 2, H - 20 - y(v)); }
    const a = v + (z.attackDelta[k] ?? 0);
    if (v > -110) { g.strokeStyle = fg; g.strokeRect(6 + k * bw, y(a), bw - 2, 1); }
    if ((k + 1) % (bw < 12 ? 10 : 5) === 0 || k === 0) { g.fillStyle = fg; g.fillText(String(k + 1), 6 + k * bw, H - 6); }
  }
  const x0 = W * 0.76, nb = BANDS.length, nbw = (W * 0.23) / nb, every = Math.ceil(34 / nbw);
  g.fillStyle = fg; g.fillText("noise", x0, 14);
  for (let b = 0; b < nb; b++) {
    const v = z.noise[b], a = z.noiseAttack[b];
    if (v > -110) { g.fillStyle = noiseInk; g.fillRect(x0 + b * nbw, y(v), nbw - 2, H - 20 - y(v)); }
    if (a > -110) { g.strokeStyle = fg; g.strokeRect(x0 + b * nbw, y(a), nbw - 2, 1); }
    if (b % every === 0 && b + every <= nb + 1) { g.fillStyle = fg; g.fillText(BANDS[b] >= 1000 ? `${BANDS[b] / 1000}k` : String(BANDS[b]), x0 + b * nbw, H - 6); }
  }
}
globalThis.addEventListener?.("resize", () => draw());

/** Five stars in their own named group (the group says what is rated; each star says "3 of 5"). */
function stars(id, on) {
  const box = $(id);
  box.querySelectorAll("button").forEach((b) => b.remove());
  const now = study.ratings.find((r) => r.on === on)?.value ?? 0;
  for (let v = 1; v <= 5; v++) {
    const b = document.createElement("button");
    b.className = "es-btn es-small";
    b.textContent = "★".repeat(v); b.setAttribute("aria-label", `${v} of 5`); b.setAttribute("aria-pressed", String(v === now));
    b.onclick = () => {
      study.ratings = study.ratings.filter((r) => r.on !== on);
      study.ratings.push({ on, value: v, by: "you", at: new Date().toISOString() });
      entries = entries.map((x) => rate(x, on === "fit" ? "labels" : "sound", v));
      box.querySelectorAll("button").forEach((q, i) => q.setAttribute("aria-pressed", String(i + 1 === v)));
      markChanged(true);
    };
    box.append(b);
  }
}

async function playBuffer(samples, sampleRate) {
  const ctx = await audio();
  const b = ctx.createBuffer(1, samples.length, sampleRate);
  b.copyToChannel(samples, 0);
  try { playing?.stop(); } catch { /* ended */ }
  const s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(); playing = s;
}
// ── Hearing it: the suite's transport over what the strip chooses ───────────

const HEAR = { phrase: "A phrase", demo: "Its articulations", clair: "As Clair", source: "The source", study: "The study on its notes" };
/** What can be heard: the source and the study beside it only while the source recording is here (audit F1, F2). */
function fillHear(hasSource) {
  const now = $("hear").value, list = Object.keys(HEAR).filter((k) => hasSource || !["source", "study"].includes(k));
  $("hear").replaceChildren(...list.map((k) => Object.assign(document.createElement("option"), { value: k, textContent: HEAR[k] })));
  $("hear").value = list.includes(now) ? now : "phrase";
  sayHear();
}
const HEAR_WORDS = {
  phrase: "A short phrase around the note it heard most.", demo: "Soft to loud, slurred, staccato, a swell, a long note.",
  clair: "The same articulations on Clair, with the patch this study suggests.", source: "The recording it was learned from.",
  study: "The study playing the source's own notes, to compare.",
};
function sayHear() { $("hearWords").textContent = study ? HEAR_WORDS[$("hear").value] : ""; }
$("hear").onchange = () => { sayHear(); if (isPlaying(pstate)) hearNow(); };

let direction = "forward", pstate = initialPlayState(), endTimer = null, hearing = 0;
const transport = createTransport($("transport"), {
  direction, state: pstate, loop: null, clock: null, label: "Hear the study",
  onDirection: (d) => { direction = d; transport.update({ direction }); if (isPlaying(pstate)) hearNow(); },
  onToggle: () => toggle(),
});
function showPlaying(on) { if (isPlaying(pstate) !== on) { pstate = playReducer(pstate, { type: "toggle" }); transport.update({ state: pstate }); } }
function toggle() {
  if (isPlaying(pstate)) { hearing++; stopAll(); say("Paused."); return; }
  if (!study) { say("Open a study first."); return; }
  hearNow();
}
bindPlayKey(() => toggle());
async function hearNow() {
  const what = $("hear").value, turn = ++hearing, way = { forward: "", reverse: ", turned around", pingpong: ", there and back" }[direction];
  stopAll(); showPlaying(true);
  let seconds = 0, words = "";
  if (what === "phrase" || what === "demo") {
    const legato = $("legato").checked && study.kind === "sustained";
    const notes = directed(what === "phrase" ? phraseFor(study, { legato }) : articulationDemo(study), direction);
    seconds = Math.max(...notes.map((n) => n.end)) + 0.4;
    await schedule(notes);
    words = what === "phrase" ? `Playing a ${legato ? "slurred " : ""}phrase on ${study.name}${way}.` : `Playing ${study.name}'s articulations: soft to loud, slurred, staccato, a swell, a long note${way}.`;
  } else if (what === "clair") {
    const ctx = await audio();
    const { playClair } = await import("@enkerli/clair");
    if (turn !== hearing) return;
    const demo = directed(articulationDemo(study), direction).map(({ t, end, n, vel }) => ({ t, end, n, vel }));
    seconds = Math.max(...demo.map((n) => n.end)) + 0.4;
    playing = await playClair(ctx, demo, { patch: study.clair });
    words = `Playing ${study.name}'s articulations on Clair${way}.`;
  } else if (firstSource) {
    const x = what === "source" ? firstSource.samples : renderStudy(study, sourceNotes(firstSource), { sampleRate: firstSource.sampleRate, controls: currentControls() });
    const played = turned(x, direction);
    seconds = played.length / firstSource.sampleRate;
    await playBuffer(played, firstSource.sampleRate);
    words = what === "source" ? `Playing the source${way}.` : `Playing the study on the source's notes${way}.`;
  }
  if (turn !== hearing) return;
  endTimer = setTimeout(() => { if (turn === hearing) { playing = null; showPlaying(false); } }, seconds * 1000);
  say(words);
}
$("noSourceDemo").onclick = () => { if (!study) return; $("hear").value = "demo"; sayHear(); hearNow(); };

// ── Playing it: two ribbons, and the computer's keyboard ────────────────────

// what a controller sends, each shown only while it does; a glide on a ribbon is a bend, so it shows there too
const meters = Object.fromEntries([["breath", { dimension: "breath" }], ["expression", { dimension: "expression" }], ["vibrato", { label: "Vibrato", cc: 1 }], ["slide", { dimension: "slide" }], ["bend", { dimension: "bend" }]]
  .map(([k, o]) => { const cell = document.createElement("div"); $("meters").append(cell); return [k, createMeter(cell, { ...o, whenSent: true })]; }));
const METER_OF = { 1: "vibrato", 2: "breath", 11: "expression", 74: "slide" };
function showSent([st, a, b]) {
  if ((st & 0xf0) === 0xb0 && METER_OF[a]) meters[METER_OF[a]].update({ value: b });
  else if ((st & 0xf0) === 0xe0) { const v = ((((b << 7) | a) - 8192) / 8192) * 2; meters.bend.update({ value: Math.abs(v) < 0.005 ? null : v }); }
}

const bendTo = (semis) => { const v = Math.max(0, Math.min(16383, Math.round(8192 + (semis / 2) * 8192))), m = [0xe0, v & 127, v >> 7]; send(m); showSent(m); };
const held = new Map();   // a finger or a key on a ribbon: the note it holds
/**
 * A ribbon's note on the study's voice. The voice bends every note together, two semitones each way, so one note alone
 * bends as it glides; past that, or with others held, it slurs into the next note, as a legato player does.
 */
async function ribbonNote(e) {
  if (!study) return;
  if (e.type === "on") {
    const n = Math.round(e.pitch);
    held.set(e.id, n);
    await ensureVoice();
    if (held.get(e.id) !== n) return;   // let go before the voice was ready
    if (held.size === 1) bendTo(e.pitch - n);
    send([0x90, n, 100]);
  } else if (e.type === "move") {
    const n = held.get(e.id); if (n === undefined || !voice) return;
    const off = e.pitch - n;
    if (held.size === 1 && Math.abs(off) <= 2) { bendTo(off); return; }
    const to = Math.round(e.pitch); if (to === n) return;
    held.set(e.id, to);
    send([0xb0, 68, 127]); if (held.size === 1) bendTo(e.pitch - to);
    send([0x90, to, 100]); send([0x80, n, 0]); send([0xb0, 68, $("legato").checked ? 127 : 0]);
  } else {
    const n = held.get(e.id); if (n === undefined) return;
    held.delete(e.id); send([0x80, n, 0]);
    if (!held.size) bendTo(0);
  }
}
let playSet = namedSet("chromatic", 0);
const setPill = createSetPill($("playSet"), { label: "The ribbons hold", set: playSet, title: "The notes the ribbons hold", hint: "A ribbon glides between them, and rests on each.",
  onChange: (set) => { if (!set.pcs.length) return; playSet = set; showRibbons(); } });
const stability = [80, 40];
const ribbons = createRibbons($("surface"), { ribbons: [], bend: 0, label: "Play the study", onNote: ribbonNote, onStability: (k, v) => { stability[k] = v; } });
/** Two ribbons, an octave each, side by side around the note it heard most. */
function showRibbons() {
  const { low, high } = study.range, mid = Math.max(low + Math.min(12, (high - low) / 2), Math.min(high - Math.min(12, (high - low) / 2), representativeZone(study).note)) | 0;
  const lane = (k, name, a, b) => ({ name, tag: `${noteName(a)} to ${noteName(b)}`, set: playSet, low: a, high: Math.max(a + 5, b), stability: stability[k] });
  ribbons.update({ label: `Play ${study.name}`, ribbons: [lane(0, "Lower", Math.round(Math.max(low, mid - 12)), mid), lane(1, "Upper", mid, Math.round(Math.min(Math.max(high, mid + 5), mid + 12)))] });
}

const KEYS = { a: 0, w: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, y: 8, h: 9, u: 10, j: 11, k: 12 };
let octave = 0; const down = new Set();
const typing = (el) => el?.closest?.("input:not([type=range]):not([type=checkbox]):not([type=radio]), select, textarea");
addEventListener("keydown", async (e) => {
  if (!study || e.repeat || e.metaKey || e.ctrlKey || e.altKey || typing(e.target)) return;
  const key = e.key.toLowerCase();
  if (key === "z") { octave = Math.max(-36, octave - 12); return; } if (key === "x") { octave = Math.min(36, octave + 12); return; }
  if (!(key in KEYS)) return;
  await ensureVoice(); const n = 60 + octave + KEYS[key]; down.add(key + n); send([0x90, n, 100]);
});
addEventListener("keyup", (e) => {
  const key = e.key.toLowerCase();
  if (!(key in KEYS)) return;
  for (const d of [...down]) if (d.startsWith(key)) { down.delete(d); send([0x80, Number(d.slice(key.length)), 0]); }
});

// ── Play: the six controls ──────────────────────────────────────────────────

const CONTROL_ENDS = { brightness: ["darker", "brighter"], breath: ["less noise", "more noise"], attack: ["shorter", "longer"], release: ["shorter", "longer"], vibrato: ["none", "twice as deep"], stretch: ["less", "bell-like"] };
const CONTROL_INKS = { brightness: "slide", breath: "breath", attack: "pressure", release: "pressure", vibrato: "bend", stretch: "expr" };
for (const [k, c] of Object.entries(CONTROLS)) {
  const input = Object.assign(document.createElement("input"), { type: "range", min: "-1", max: "1", step: "0.01", value: "0", id: `ctl-${k}`, title: c.what });
  $("controls").append(input);
  input.oninput = async () => {
    const v = Number(input.value);
    if (study) { study.controls = currentControls(); markChanged(true); }
    await ensureVoice(); voice.post({ control: [k, v] });
  };
  sliderField(input, { label: c.label, default: 0, bipolar: true, format: valueText, hue: `var(--es-ink-${CONTROL_INKS[k]})`, ends: CONTROL_ENDS[k],
    parse: (t) => { const x = t.trim().toLowerCase(); if (x === "as heard") return 0; const v = Number(x.replace("−", "-").replace(",", ".")); return x === "" || !Number.isFinite(v) ? null : v; } });
}
const currentControls = () => Object.fromEntries(Object.keys(CONTROLS).map((k) => [k, Number($(`ctl-${k}`)?.value ?? 0)]));
$("legato").onchange = async (e) => { await ensureVoice(); voice.post({ legato: e.target.checked }); };

// ── Devices: MIDI in and out, audio in ──────────────────────────────────────

$("midiAsk").onclick = async () => {
  try {
    midiAccess = await navigator.requestMIDIAccess();
    fill($("midiOut"), [...midiAccess.outputs.values()].map((o) => [o.id, o.name]));
    fill($("midiIn"), [["", "All inputs"], ...[...midiAccess.inputs.values()].map((o) => [o.id, o.name])]);
    listenMidi();
  } catch { status("This browser didn't give access to MIDI. Brave and other Chromium browsers do."); }
  try {
    const tmp = await navigator.mediaDevices.getUserMedia({ audio: true });
    tmp.getTracks().forEach((t) => t.stop());
    const ins = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === "audioinput");
    fill($("audioIn"), ins.map((d) => [d.deviceId, d.label || "Audio input"]));
  } catch { status("No access to an audio input, so a probe can't record."); }
  const ready = Boolean($("midiOut").options.length && $("audioIn").options.length);
  $("probe").disabled = !ready; $("inputCheck").disabled = !ready;
  showStatus();
};
function fill(sel, opts) { sel.replaceChildren(...opts.map(([v, t]) => Object.assign(document.createElement("option"), { value: v, textContent: t }))); sel.disabled = !opts.length; }
function listenMidi() {
  for (const input of midiAccess.inputs.values()) {
    input.onmidimessage = async (m) => {
      const want = $("midiIn").value;
      if (want && input.id !== want) return;
      if (!study) return;
      if ((m.data[0] & 0xf0) === 0xf0) return;
      showSent(m.data);
      await ensureVoice(); send(Array.from(m.data));
    };
  }
}

// ── Probe a synth: play the plan out, record what comes back ────────────────

/** Play notes to the MIDI out while recording the audio in (after a 0.4 s lead). */
async function recordWhile(notes, seconds, label) {
  const ctx = await audio();
  const out = midiAccess.outputs.get($("midiOut").value);
  const deviceName = $("audioIn").selectedOptions[0]?.textContent ?? "audio input";
  showStatus(`Microphone · ${deviceName}`);
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { deviceId: { exact: $("audioIn").value }, echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  const src = ctx.createMediaStreamSource(stream);
  const rec = new AudioWorkletNode(ctx, "fieldwork-recorder");
  const chunks = [];
  rec.port.onmessage = (e) => chunks.push(e.data);
  src.connect(rec);
  rec.port.postMessage({ on: true });
  const t0 = performance.now() + 400;
  for (const n of notes) {
    const at = t0 + n.t * 1000;
    out.send([0x90, n.n, n.vel], at);
    for (const p of n.press ?? []) out.send([0xb0, 11, Math.round(p.v * 127)], at + p.t * 1000);
    out.send([0x80, n.n, 0], t0 + n.end * 1000);
    if (n.press) out.send([0xb0, 11, 127], t0 + n.end * 1000 + 50);
  }
  for (let left = Math.ceil(seconds); left > 0; left--) { $("status").textContent = `${label}: ${left} s left…`; await new Promise((r) => setTimeout(r, 1000)); }
  rec.port.postMessage({ on: false });
  stream.getTracks().forEach((t) => t.stop());
  src.disconnect();
  showStatus();
  const total = chunks.reduce((s, c) => s + c.length, 0), raw = new Float32Array(total);
  let p = 0; for (const c of chunks) { raw.set(c, p); p += c.length; }
  return { raw, sr: ctx.sampleRate };
}

const inputLevel = createMeter($("inputLevel"), { label: "Check note", min: -60, max: 0, cc: null, value: null, format: (v) => `${v.toFixed(0)} dB` });
// one note first: is anything coming back, and how loud? (audit F3)
$("inputCheck").onclick = async () => {
  const { raw } = await recordWhile([{ t: 0, end: 0.8, n: 60, vel: 100 }], 1.6, "Checking the input");
  let peak = 0; for (const v of raw) peak = Math.max(peak, Math.abs(v));
  const dbfs = peak > 0 ? Math.max(-60, 20 * Math.log10(peak)) : -60;
  inputLevel.update({ value: dbfs });
  const words = peak < 0.003 ? "Silent: check that the synth's sound reaches this input." : dbfs > -1 ? `Peak ${dbfs.toFixed(0)} dB: too hot, it may clip. Turn the synth or input down.` : dbfs < -40 ? `Peak ${dbfs.toFixed(0)} dB: very quiet. Turn the synth up if you can.` : `Peak ${dbfs.toFixed(0)} dB: good. Ready to probe.`;
  $("inputLevelText").textContent = words;
  say(`Input check: ${words}`);
};

$("probe").onclick = async () => {
  const [low, high, step] = $("probeRange").value.split(",").map(Number);
  const plan = probePlan({ low, high, step, velocities: [45, 85, 120] });
  const synthName = $("midiOut").selectedOptions[0].textContent;
  say(`Probing ${synthName}: about ${Math.ceil(plan.seconds)} s.`);
  const { raw: rawRec, sr } = await recordWhile(plan.notes, plan.seconds + 0.6, `Probing ${synthName}`);
  // line the recording up with the plan: the first sound heard is the first note
  const lead = Math.round(0.4 * sr);
  let onset = lead, peak = 0;
  for (const v of rawRec) peak = Math.max(peak, Math.abs(v));
  if (peak < 0.003) { status("The audio input stayed silent: check that the synth's sound reaches it."); return; }
  for (let i = 0; i < rawRec.length; i++) if (Math.abs(rawRec[i]) > peak * 0.05) { onset = i; break; }
  const shift = onset - Math.round(plan.notes[0].t * sr);
  const aligned = rawRec.subarray(Math.max(0, shift));
  status("Listening to the probe…");
  await new Promise((r) => setTimeout(r, 20));
  const d = declared();
  const fields = { kind: "probe", title: `${synthName}: probe`, licence: d.licence, source: { name: d.source.name ?? synthName, url: d.source.url }, about: { synth: synthName, ...(d.instrument ? { instrument: d.instrument } : {}), plan: "probe plan (default)" }, gathered: { by: "fieldwork page probe" } };
  const { route, reasons } = routeFor(fields);
  const item = makeItem({ ...fields, route });
  if (reasons.length) item.about.privateBecause = reasons;
  entries = [item];
  const learned = studyFromProbe(aligned, sr, plan, { id: item.id, title: item.title, licence: item.licence, route, synth: synthName, name: synthName });
  sources = learned.sources;
  probeWav = writeWav(aligned, sr); probePlanUsed = plan;
  sourceKind = "probe";
  finishLearning(synthName);
};

// ── Keep ────────────────────────────────────────────────────────────────────

const studyForExport = () => ({ ...study, controls: currentControls() });
function exportStudy() {
  if (!study) return null;
  const file = `${slug()}.study.json`;
  download(file, JSON.stringify(studyForExport(), null, 1), "application/json");
  markChanged(false);
  const text = `Exported ${study.name} as ${file} · route ${study.route === "open" ? "open (CC0)" : "private (stays on this computer)"}`;
  frame.confirm(text);
  return { text };
}
$("saveStudy").onclick = () => exportStudy();
$("saveEntries").onclick = () => { download(`${slug()}.catalogue.jsonl`, entries.map((x) => JSON.stringify(x)).join("\n") + "\n", "application/x-ndjson"); frame.confirm(`Exported ${entries.length} catalogue entr${entries.length === 1 ? "y" : "ies"} · ${slug()}.catalogue.jsonl`); };
$("saveProbe").onclick = () => { if (!probeWav) return; download(`${slug()}.probe.wav`, probeWav, "audio/wav"); setTimeout(() => download(`${slug()}.probe.plan.json`, JSON.stringify(probePlanUsed), "application/json"), 400); };

// ── Tabs: one step away ─────────────────────────────────────────────────────

const TABS = [["heard", "What it heard"], ["bring", "Bring a sound"], ["lab", "Sound lab"], ["keep", "Keep"]];
const tabs = createTabs($("tabs"), { label: "Work on the study", selected: "heard", tabs: TABS.map(([id, label]) => ({ id, label, panel: $(`panel-${id}`) })) });
function showTab(id, focus = false) {
  tabs.update({ selected: id });
  if (focus) { tabs.el.querySelector("[aria-selected=true]")?.focus(); $("tabs").scrollIntoView?.({ block: "start" }); }
}

// ── The Sound lab ───────────────────────────────────────────────────────────

const lab = startLab({
  $, frame, shell, env: env.lab ?? {}, audio, say, save: download,
  getStudy: () => study, getControls: currentControls,
  showLab: () => showTab("lab"),
  /** A bred study's settings, put on the open study (Apply: undoable). */
  applyControls(controls, name) {
    if (!study) return;
    const before = currentControls();
    const put = (c) => { setSettings(c, { toVoice: true }); study.controls = currentControls(); markChanged(true); };
    put(controls);
    frame.confirm(`Applied ${name}'s settings to ${study.name} · the ribbons and the phrase use them now`, [{ label: "Undo", run: () => { put(before); say(`Put back ${study.name}'s settings.`); } }]);
  },
});

// ── What only some places can do ────────────────────────────────────────────

$("probeBox").hidden = !env.canProbe;
$("midiInRow").hidden = !env.canProbe;
if (env.openFiles) {
  // a shell's dialog, one file at a time: each sound joins those already brought, and the study is learned again
  $("filesLabel").hidden = true; $("chooseSound").hidden = false;
  $("chooseSound").onclick = () => env.openFiles((file) => { picked.push(file); learnFromFiles([...picked]); });
}
if (env.keepInLibrary) {
  $("keepLibrary").hidden = false;
  $("keepLibrary").onclick = async () => {
    if (!study) return;
    try {
      const name = await env.keepInLibrary(wrapStudy(studyForExport()));
      markChanged(false);
      frame.confirm(`Kept ${study.name} in the suite library${name ? ` as ${name}` : ""} · a study, route ${study.route === "open" ? "open" : "private"}`);
    } catch (e) { say(`Couldn't keep it in the suite library: ${e.message}.`); }
  };
}

/** For a shell restoring its session (and a study opened): the settings a study is played with. */
function setSettings(s = {}, { toVoice = true } = {}) {
  for (const k of Object.keys(CONTROLS)) {
    const v = typeof s[k] === "number" ? s[k] : 0, input = $(`ctl-${k}`);
    input.value = String(v);
    if (toVoice) voice?.post({ control: [k, v] });
  }
  if (typeof s.legato === "boolean") { $("legato").checked = s.legato; if (toVoice) voice?.post({ legato: s.legato }); }
  if (typeof s.useShape === "boolean") { $("useShape").checked = s.useShape; if (toVoice) voice?.post({ useShape: s.useShape }); }
}

// ── Start: what arrived from another piece, else the sample study ───────────

showDeclaredRoute(); fillChooser(); show();
if (env.voiceNeedsContext === false) ensureVoice();
const arrived = shell ? null : handoff.receive("fieldwork");
const ready = (async () => {
  if (arrived) await takeArrival(arrived);
  if (!study && env.autoSample !== false && !(arrived && arrived.kind === "fieldwork-study")) await openSample();
})();

async function takeArrival(got) {
  const text = await got.file.text();
  if (got.kind === "fieldwork-study") {
    let ok = false;
    try { const j = JSON.parse(text); ok = await openStudy(j.envelope ? j.payload : j, { kind: "handoff" }); } catch { ok = false; }
    frame.arrival(ok ? `From ${got.fromName}: ${got.name} · a study${got.detail ? ` · ${got.detail}` : ""}` : `From ${got.fromName}: ${got.name} didn't read as a study · nothing changed`);
    return;
  }
  if (got.kind === "menagerie-preset") {
    let p = null;
    try { p = JSON.parse(text); } catch { p = null; }
    if (!p || handoff.sniffKind(text) !== "menagerie-preset") { frame.arrival(`From ${got.fromName}: ${got.name} didn't read as a sound · nothing changed`); return; }
    lab.receive(p, { from: got.fromName, arrival: true });
    return;
  }
  if (got.kind === "audio") {
    frame.arrival(`From ${got.fromName}: ${got.name} · a recording`, [{ label: "Learn a study from it", run: () => { showTab("bring"); learnFromFiles([{ name: got.filename, size: got.file.size, type: got.mime, arrayBuffer: () => got.file.arrayBuffer() }]); } }]);
    return;
  }
  frame.arrival(`From ${got.fromName}: ${got.name} (${got.kind}) · Fieldwork can't read that · nothing changed`);
}

return {
  openStudy, openSample, setSettings, ready, frame, lab, openFile,
  /** In a plugin or an app, once its session is in: offer what another piece left for Fieldwork in the suite library. */
  checkArrivals: () => handoff.arrivals("fieldwork", { library: env.handoffs ?? null, frame, take: (got) => takeArrival(got) }),
  showTab: (id) => showTab(id),
  /** The open study, and whether it changed since it was opened, kept or exported (tests, a shell's session). */
  study: () => study, changed: () => dirty,
};
}
