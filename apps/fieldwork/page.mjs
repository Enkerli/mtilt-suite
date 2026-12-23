// SPDX-License-Identifier: CC0-1.0
// Fieldwork's page: bring a sound (files or a probe of a synth), see and hear what was learned, play it, keep it.
// The same page runs in a browser (app.js: the voice in an AudioWorklet, downloads, WebMIDI probes) and inside the
// plugin and app (plugins/fieldwork-dpf/page/main.mjs: the voice in C++, played through the host, files through
// the shell's dialogs, studies kept in the suite library). What differs comes in as `env`:
//   makeVoice(audioContext) → { post(message) }   message: { study } { midi } { control } { legato } { useShape } { schedule } { stop }
//   save(name, data, type)                          a download, or the shell's save dialog
//   sampleStudy()                                   the sample study's JSON
//   canProbe                                        WebMIDI and an audio input are here (a browser)
//   openFiles(onFile)?                              the shell's open dialog, where a file input can't be used
//   keepInLibrary(study)?                           into the suite library (only a shell can write there)
import { listen, learnStudy, representativeZone } from "../../packages/fieldwork/src/study.js";
import { renderStudy, articulationDemo, CONTROLS } from "../../packages/fieldwork/src/voice.js";
import { explainStudy, toClair } from "../../packages/fieldwork/src/words.js";
import { closeness } from "../../packages/fieldwork/src/compare.js";
import { makeItem, routeFor, rate, guessAbout } from "../../packages/fieldwork/src/catalogue.js";
import { probePlan } from "../../packages/fieldwork/src/probe-plan.js";
import { studyFromProbe } from "../../packages/fieldwork/src/learn.js";
import { writeWav } from "../../packages/fieldwork/src/wav.js";
import { BANDS } from "../../packages/fieldwork/src/analyze.js";
import { withShapeModel, predictShape, zoneShape, fillInCheck } from "../../packages/fieldwork/src/articulate.js";

import { wrapStudy } from "../../packages/fieldwork/src/learn.js";

export function startPage(env) {
const $ = (id) => document.getElementById(id);
const status = (t) => { $("status").textContent = t; };
let ac = null, voice = null, study = null, sources = [], entries = [], probeWav = null, probePlanUsed = null, firstSource = null;
let midiAccess = null;
const download = (name, data, type) => env.save(name, data, type);

async function audio() {
  if (ac) { if (ac.state === "suspended") await ac.resume(); return ac; }
  ac = new AudioContext();
  voice = await env.makeVoice(ac);
  if (study) voice.post({ study });
  return ac;
}
const send = (midi) => voice?.post({ midi });

// ── 1. Bring a sound ──────────────────────────────────────────────────────────

const drop = $("drop");
drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("over"); });
drop.addEventListener("dragleave", () => drop.classList.remove("over"));
drop.addEventListener("drop", (e) => { e.preventDefault(); drop.classList.remove("over"); learnFromFiles([...e.dataTransfer.files]); });
$("files").addEventListener("change", (e) => learnFromFiles([...e.target.files]));

function declared() {
  return {
    licence: $("licence").value,
    source: { name: $("sourceName").value.trim() || null, url: $("sourceUrl").value.trim() || null, evidence: $("sourceUrl").value.trim() ? null : null },
    instrument: $("instrument").value.trim() || null,
  };
}

async function learnFromFiles(files) {
  if (!files.length) return;
  const ctx = await audio();
  status(`Listening to ${files.length} file${files.length === 1 ? "" : "s"}…`);
  await new Promise((r) => setTimeout(r, 20));
  const d = declared();
  sources = []; entries = []; probeWav = null; probePlanUsed = null;
  for (const f of files) {
    try {
      const buf = await ctx.decodeAudioData(await f.arrayBuffer());
      const mono = toMono(buf);
      const about = { ...guessAbout(f.name), ...(d.instrument ? { instrument: d.instrument } : {}), description: f.name };
      const fields = { kind: "audio", title: f.name, licence: d.licence, source: d.source, about, bytes: f.size, mediaType: f.type || null, gathered: { by: "fieldwork page" } };
      const { route, reasons } = routeFor(fields);
      const item = makeItem({ ...fields, route, sha256: await sha256(await f.arrayBuffer()) });
      if (reasons.length) item.about.privateBecause = reasons;
      entries.push(item);
      sources.push(listen(mono, buf.sampleRate, { id: item.id, title: f.name, licence: item.licence, route, ...about }));
    } catch (e) { status(`Couldn't read ${f.name}: ${e.message}`); }
  }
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
  try {
    study = learnStudy(sources, { name });
  } catch (e) { status(e.message); return; }
  const allOpen = entries.length > 0 && entries.every((x) => x.route === "open");
  study.route = allOpen ? "open" : "private";
  study.licence = allOpen ? "CC0-1.0" : "NOASSERTION";
  study.localOnly = !allOpen;
  study.clair = toClair(study);
  study.words = explainStudy(study);
  study.ratings = [];
  firstSource = sources.find((s) => !s.meta.articulation || s.meta.articulation === "note") ?? sources[0];
  const notes = sourceNotes(firstSource);
  if (notes.length) study.check = closeness(firstSource.samples, renderStudy(study, notes, { sampleRate: firstSource.sampleRate, tail: 0.5 }), firstSource.sampleRate);
  voice?.post({ study });
  show();
  status(`Learned ${study.name} from ${study.heard.notes} note${study.heard.notes === 1 ? "" : "s"}. Teaching the shape model…`);
  // the shape model takes a second or two: let the page draw first
  setTimeout(() => {
    try {
      withShapeModel(study, sources);
      if (study.zones.length >= 3) study.shape.fillIn = fillInCheck(sources, { epochs: 20 });
      voice?.post({ study });
      show();
      status(`Learned ${study.name} from ${study.heard.notes} note${study.heard.notes === 1 ? "" : "s"}, with a shape model.`);
    } catch (e) { status(`Learned ${study.name}; no shape model (${e.message}).`); }
  }, 50);
}
const sourceNotes = (s) => s.notes.filter((n) => n.pitch !== null).map((n) => ({ t: n.t0, end: n.t1, n: n.pitch, vel: s.meta.velocity ?? 100 }));

// A study kept earlier: shown and played, with no source to compare against.
async function openStudy(json) {
  if (json.format !== "fieldwork-study") { status("That file isn't a Fieldwork study."); return; }
  study = json; sources = []; entries = []; probeWav = null; firstSource = null;
  study.ratings ??= []; study.words ??= explainStudy(study); study.clair ??= toClair(study);
  await audio(); voice.post({ study });
  show();
  $("hearSource").disabled = true; $("hearStudy").disabled = true;
  status(`Opened ${study.name}.`);
}
$("studyFile").addEventListener("change", async (e) => { const f = e.target.files[0]; if (f) openStudy(JSON.parse(await f.text())); });
$("sample").onclick = async () => openStudy(await env.sampleStudy());

// ── 2. What it heard ─────────────────────────────────────────────────────────

function show() {
  for (const id of ["studyBox", "playBox", "keepBox"]) $(id).hidden = false;
  $("hearSource").disabled = !firstSource; $("hearStudy").disabled = !firstSource;
  const names = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"], nn = (n) => names[n % 12] + (Math.floor(n / 12) - 1);
  $("summary").textContent = `${study.name}: a ${study.kind} sound, learned from ${study.heard.notes} notes (${nn(study.range.low)} to ${nn(study.range.high)}).`;
  $("check").textContent = study.check ? `Listening check: ${study.check.score}/100` : "";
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
  const allOpen = study.route === "open";
  $("route").textContent = allOpen ? "open" : "private";
  $("route").className = allOpen ? "route-open" : "route-private";
  const why = entries.flatMap((x) => x.about?.privateBecause ?? []);
  $("routeWhy").textContent = allOpen ? "Every source is public domain or CC0, with its source named: what was learned may be shared." : why.length ? `Because ${[...new Set(why)].slice(0, 2).join("; ")}.` : "It stays on this computer.";
  $("saveProbe").hidden = !probeWav;
}

const noteName = (n) => ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"][Math.round(n) % 12] + (Math.floor(Math.round(n) / 12) - 1);

/** Set up the explorer for this study and draw. Without a shape model, the drawing is the study's most-heard zone. */
function explore() {
  const box = $("explore");
  box.hidden = !study.shape;
  if (study.shape) {
    const n = $("exNote");
    n.min = String(study.range.low - 12); n.max = String(study.range.high + 12);
    if (!n.dataset.set) { n.value = String(representativeZone(study).note); n.dataset.set = "1"; }
    const fi = study.shape.fillIn;
    $("fillIn").textContent = fi?.rows.length ? `Tested on notes it never heard: the shape model's colour was ${fi.model} dB off on average, the study's blend ${fi.study} dB off.` : "";
  }
  draw();
}
for (const id of ["exNote", "exVel", "exTime"]) $(id).addEventListener("input", () => draw());
$("useShape").addEventListener("change", async (e) => { await audio(); voice.post({ useShape: e.target.checked }); });

function draw() {
  const cv = $("harmonics"), g = cv.getContext("2d"), W = cv.width, H = cv.height;
  g.clearRect(0, 0, W, H);
  const fg = getComputedStyle(document.body).color;
  let z = representativeZone(study), title = `harmonics at ${noteName(z.note)} (dB)`;
  if (study.shape) {
    const pitch = Number($("exNote").value), vel = Number($("exVel").value), t = Number($("exTime").value);
    $("exNoteName").textContent = noteName(pitch); $("exVelVal").textContent = String(vel); $("exTimeVal").textContent = `${t.toFixed(2)} s`;
    const p = predictShape(study.shape, { pitch, velocity: vel, t, loudness: 0 });
    const top = Math.max(...p.harm);
    const blend = zoneShape(study, pitch), btop = Math.max(...blend);
    // both drawn with their strongest harmonic at the same height: only the shape is compared
    z = { harm: Array.from(p.harm, (v) => v - top), attackDelta: Array.from(blend, (v, k) => v - btop - (p.harm[k] - top)), noise: Array.from(p.noise, (v) => v - top), noiseAttack: new Array(BANDS.length).fill(-120) };
    title = `${noteName(pitch)}, velocity ${vel}, ${t.toFixed(2)} s in: the shape model (filled), the study's blend (outline)`;
  }
  const top = 6, floor = -66, y = (d) => H - 18 - ((Math.max(floor, Math.min(top, d)) - floor) / (top - floor)) * (H - 30);
  const n = 40, bw = (W * 0.72) / n;
  g.font = "11px system-ui"; g.fillStyle = fg; g.fillText(title, 4, 12);
  for (let k = 0; k < n; k++) {
    const v = z.harm[k];
    if (v > -110) { g.fillStyle = "#b4532a"; g.fillRect(4 + k * bw, y(v), bw - 2, H - 18 - y(v)); }
    const a = v + (z.attackDelta[k] ?? 0);
    if (v > -110) { g.strokeStyle = fg; g.strokeRect(4 + k * bw, y(a), bw - 2, 1); }
    if ((k + 1) % 5 === 0 || k === 0) { g.fillStyle = fg; g.fillText(String(k + 1), 4 + k * bw, H - 4); }
  }
  const x0 = W * 0.76, nb = BANDS.length, nbw = (W * 0.23) / nb;
  g.fillStyle = fg; g.fillText("noise per octave", x0, 12);
  for (let b = 0; b < nb; b++) {
    const v = z.noise[b], a = z.noiseAttack[b];
    if (v > -110) { g.fillStyle = "#2a6db4"; g.fillRect(x0 + b * nbw, y(v), nbw - 2, H - 18 - y(v)); }
    if (a > -110) { g.strokeStyle = fg; g.strokeRect(x0 + b * nbw, y(a), nbw - 2, 1); }
    g.fillStyle = fg; g.fillText(BANDS[b] >= 1000 ? `${BANDS[b] / 1000}k` : String(BANDS[b]), x0 + b * nbw, H - 4);
  }
}

function stars(id, on) {
  const box = $(id);
  box.querySelectorAll("button").forEach((b) => b.remove());
  for (let v = 1; v <= 5; v++) {
    const b = document.createElement("button");
    b.textContent = "★".repeat(v); b.setAttribute("aria-label", `${v} of 5`); b.setAttribute("aria-pressed", "false");
    b.onclick = () => {
      study.ratings = study.ratings.filter((r) => r.on !== on);
      study.ratings.push({ on, value: v, by: "you", at: new Date().toISOString() });
      entries = entries.map((x) => rate(x, on === "fit" ? "labels" : "sound", v));
      box.querySelectorAll("button").forEach((q, i) => q.setAttribute("aria-pressed", String(i + 1 === v)));
    };
    box.append(b);
  }
}

async function playBuffer(samples, sampleRate) {
  const ctx = await audio();
  const b = ctx.createBuffer(1, samples.length, sampleRate);
  b.copyToChannel(samples, 0);
  const s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start();
}
$("hearSource").onclick = () => firstSource && playBuffer(firstSource.samples, firstSource.sampleRate);
$("hearStudy").onclick = () => { if (!firstSource) return; const notes = sourceNotes(firstSource); playBuffer(renderStudy(study, notes, { sampleRate: firstSource.sampleRate, controls: currentControls() }), firstSource.sampleRate); };
$("hearDemo").onclick = async () => { await audio(); voice.post({ schedule: eventsFor(articulationDemo(study)) }); };
$("hearClair").onclick = async () => {
  const ctx = await audio();
  const { playClair } = await import("@enkerli/clair");
  const demo = articulationDemo(study).map(({ t, end, n, vel }) => ({ t, end, n, vel }));
  playClair(ctx, demo, { patch: study.clair });
};

/** Notes in the suite's shape → MIDI events with times, for the voice's own clock. */
function eventsFor(notes) {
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

// ── 3. Play it ───────────────────────────────────────────────────────────────

const controlsBox = $("controls");
for (const [k, c] of Object.entries(CONTROLS)) {
  const l = document.createElement("label");
  l.innerHTML = `<span></span><input type="range" min="-1" max="1" step="0.01" value="0"><small></small>`;
  l.children[0].textContent = c.label; l.children[2].textContent = c.what;
  const input = l.querySelector("input");
  input.id = `ctl-${k}`;
  input.oninput = async () => { await audio(); voice.post({ control: [k, Number(input.value)] }); };
  input.ondblclick = () => { input.value = "0"; input.oninput(); };
  controlsBox.append(l);
}
const currentControls = () => Object.fromEntries(Object.keys(CONTROLS).map((k) => [k, Number($(`ctl-${k}`).value)]));
$("legato").onchange = async (e) => { await audio(); voice.post({ legato: e.target.checked }); };

const KEYS = { a: 0, w: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, y: 8, h: 9, u: 10, j: 11, k: 12 };
let octave = 0; const down = new Set();
addEventListener("keydown", async (e) => {
  if (!study || e.repeat || e.target.closest("input, select, textarea")) return;
  const key = e.key.toLowerCase();
  if (key === "z") { octave -= 12; return; } if (key === "x") { octave += 12; return; }
  if (!(key in KEYS)) return;
  await audio(); const n = 60 + octave + KEYS[key]; down.add(key + n); send([0x90, n, 100]);
});
addEventListener("keyup", (e) => {
  const key = e.key.toLowerCase();
  if (!(key in KEYS)) return;
  for (const d of [...down]) if (d.startsWith(key)) { down.delete(d); send([0x80, Number(d.slice(key.length)), 0]); }
});

// ── Devices: MIDI in and out, audio in ───────────────────────────────────────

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
  $("probe").disabled = !($("midiOut").options.length && $("audioIn").options.length);
};
function fill(sel, opts) { sel.replaceChildren(...opts.map(([v, t]) => Object.assign(document.createElement("option"), { value: v, textContent: t }))); sel.disabled = !opts.length; }
function listenMidi() {
  for (const input of midiAccess.inputs.values()) {
    input.onmidimessage = async (m) => {
      const want = $("midiIn").value;
      if (want && input.id !== want) return;
      if (!study) return;
      if ((m.data[0] & 0xf0) === 0xf0) return;
      await audio(); send(Array.from(m.data));
    };
  }
}

// ── Probe a synth: play the plan out, record what comes back ─────────────────

$("probe").onclick = async () => {
  const ctx = await audio();
  const out = midiAccess.outputs.get($("midiOut").value);
  const [low, high, step] = $("probeRange").value.split(",").map(Number);
  const plan = probePlan({ low, high, step, velocities: [45, 85, 120] });
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { deviceId: { exact: $("audioIn").value }, echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  const src = ctx.createMediaStreamSource(stream);
  const rec = new AudioWorkletNode(ctx, "fieldwork-recorder");
  const chunks = [];
  rec.port.onmessage = (e) => chunks.push(e.data);
  src.connect(rec);
  rec.port.postMessage({ on: true });
  const t0 = performance.now() + 400;
  for (const n of plan.notes) {
    const ch = 0x90, at = t0 + n.t * 1000;
    out.send([ch, n.n, n.vel], at);
    for (const p of n.press ?? []) out.send([0xb0, 11, Math.round(p.v * 127)], at + p.t * 1000);
    out.send([0x80, n.n, 0], t0 + n.end * 1000);
    if (n.press) out.send([0xb0, 11, 127], t0 + n.end * 1000 + 50);
  }
  const seconds = plan.seconds + 0.6;
  for (let left = Math.ceil(seconds); left > 0; left--) { status(`Probing ${$("midiOut").selectedOptions[0].textContent}: ${left} s left…`); await new Promise((r) => setTimeout(r, 1000)); }
  rec.port.postMessage({ on: false });
  stream.getTracks().forEach((t) => t.stop());
  src.disconnect();
  const total = chunks.reduce((s, c) => s + c.length, 0), rawRec = new Float32Array(total);
  let p = 0; for (const c of chunks) { rawRec.set(c, p); p += c.length; }
  // line the recording up with the plan: the first sound heard is the first note
  const sr = ctx.sampleRate, lead = Math.round(0.4 * sr);
  let onset = lead;
  let peak = 0; for (const v of rawRec) peak = Math.max(peak, Math.abs(v));
  if (peak < 0.003) { status("The audio input stayed silent: check that the synth's sound reaches it."); return; }
  for (let i = 0; i < rawRec.length; i++) if (Math.abs(rawRec[i]) > peak * 0.05) { onset = i; break; }
  const shift = onset - Math.round(plan.notes[0].t * sr);
  const aligned = rawRec.subarray(Math.max(0, shift));
  status("Listening to the probe…");
  await new Promise((r) => setTimeout(r, 20));
  const synthName = $("midiOut").selectedOptions[0].textContent;
  const d = declared();
  const fields = { kind: "probe", title: `${synthName}: probe`, licence: d.licence, source: { name: d.source.name ?? synthName, url: d.source.url }, about: { synth: synthName, ...(d.instrument ? { instrument: d.instrument } : {}), plan: "probe plan (default)" }, gathered: { by: "fieldwork page probe" } };
  const { route, reasons } = routeFor(fields);
  const item = makeItem({ ...fields, route });
  if (reasons.length) item.about.privateBecause = reasons;
  entries = [item];
  const learned = studyFromProbe(aligned, sr, plan, { id: item.id, title: item.title, licence: item.licence, route, synth: synthName, name: synthName });
  sources = learned.sources;
  probeWav = writeWav(aligned, sr); probePlanUsed = plan;
  finishLearning(synthName);
};

// ── 4. Keep it ───────────────────────────────────────────────────────────────

const slug = () => (study?.name ?? "study").replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-").toLowerCase();
$("saveStudy").onclick = () => download(`${slug()}.study.json`, JSON.stringify({ ...study, controls: currentControls() }, null, 1), "application/json");
$("saveEntries").onclick = () => download(`${slug()}.catalogue.jsonl`, entries.map((x) => JSON.stringify(x)).join("\n") + "\n", "application/x-ndjson");
$("saveProbe").onclick = () => { if (!probeWav) return; download(`${slug()}.probe.wav`, probeWav, "audio/wav"); setTimeout(() => download(`${slug()}.probe.plan.json`, JSON.stringify(probePlanUsed), "application/json"), 400); };

// ── What only some places can do ─────────────────────────────────────────────

$("probeBox").hidden = !env.canProbe;
if (env.openFiles) {
  // a shell's dialog, one file at a time: each sound joins those already brought, and the study is learned again
  const picked = [];
  $("files").hidden = true; $("chooseSound").hidden = false; $("startOver").hidden = false;
  $("chooseSound").onclick = () => env.openFiles((file) => { picked.push(file); learnFromFiles([...picked]); });
  $("startOver").onclick = () => { picked.length = 0; status("Bring a sound to start again."); };
}
if (env.keepInLibrary) {
  $("keepLibrary").hidden = false;
  $("keepLibrary").onclick = async () => {
    if (!study) return;
    try { const name = await env.keepInLibrary(wrapStudy({ ...study, controls: currentControls() })); status(`Kept ${study.name} in the suite library${name ? ` as ${name}` : ""}.`); }
    catch (e) { status(`Couldn't keep it in the suite library: ${e.message}.`); }
  };
}

/** For a shell restoring its session: a study and the settings it was played with. */
function setSettings(s = {}) {
  for (const k of Object.keys(CONTROLS)) if (typeof s[k] === "number") $(`ctl-${k}`).value = String(s[k]);
  if (typeof s.legato === "boolean") $("legato").checked = s.legato;
  if (typeof s.useShape === "boolean") $("useShape").checked = s.useShape;
}
return { openStudy, setSettings };
}
