// SPDX-License-Identifier: CC0-1.0
// The Lab's workbench: new sounds from old ones, on Menagerie's engines. Three ways to make them:
//  * From a recording: Menagerie's matcher (packages/menagerie/src/match.js) tries every engine on a recording, or
//    on a Fieldwork study, in a worker (work.js), and gives the closest four as sounds.
//  * Breed a family: from one sound (any sound here, one handed over from Menagerie or a file, a study as a "study"
//    engine sound), rate the members one to five stars and ask for the next generation
//    (packages/menagerie/src/evolve.js).
//  * Morph pair: two sounds, A and B; on one engine a glide, across engines through a bridge (B's engine taught to
//    sound like A, in the worker). Hear it along a slider, make the steps between them, keep any point as a sound.
// Everything made here is an ordinary Menagerie sound: Continue with Menagerie, Save as a file, or keep it in the
// library. The backend is Menagerie's package, imported, not copied (docs/LAB.md). This file was Fieldwork's
// Sound lab until 2026-12-27, when the Lab became a piece of its own (Alex's decision).
//
// startLab(o) wires the Lab's panels (index.html). o: { $, frame, shell, env, voice, say, save, bench, getBench,
// getStudy, showTab }:
//   voice()              the voice (Menagerie's worklet in a browser, Menagerie's C++ in the plugin and app), once
//                        made: { post(message) }, message: { preset } { plan, t } { t } { midi } { schedule } { stop }
//   bench(p, from?, { toVoice }?)   put a sound on the bench (the head shows it; the keys and Hear a phrase play it)
//   getBench()           the sound on the bench, or null
//   getStudy()           the Fieldwork study opened here, or null
// env (the page's own, from app.js or the plugin's main.mjs):
//   worker()             a Worker running work.js
//   keepPreset(item)?    a preset library item into the library → { ok, error?, where? }
//   pickFile(patterns, fn)?   the shell's open dialog, where a file input can't be used
//   handoffs?            the suite library, for copies carried to other pieces in a plugin or an app (handoff.js)
import { getEngine } from "../../packages/menagerie/src/engines/index.js";
import { fill } from "../../packages/menagerie/src/engine.js";
import { makePreset, wrapPreset, inherit } from "../../packages/menagerie/src/preset.js";
import { describe } from "../../packages/menagerie/src/words.js";
import { mutate, nextGeneration as breed } from "../../packages/menagerie/src/evolve.js";
import { stateAt, morphSeries } from "../../packages/menagerie/src/morph.js";
import { Rng } from "../../packages/menagerie/src/dsp.js";
import * as handoff from "../../packages/ui/handoff.js";

const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const baseName = (n) => String(n).replace(/ \((varied|wandered|edited)\)$/, "");
export const fileSlug = (n) => String(n).replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-").toLowerCase() || "sound";
const newFamilyId = () => globalThis.crypto?.randomUUID?.() ?? `fam-${Date.now().toString(36)}`;

/** A phrase to audition a sound with (Menagerie's own): an arpeggio up and down from C4, then a chord. */
export const PHRASE = [0, 4, 7, 12, 7, 4, 0].flatMap((d, i) => [{ t: i * 0.3, midi: [0x90, 60 + d, 80 + i * 5] }, { t: i * 0.3 + 0.26, midi: [0x80, 60 + d, 0] }])
  .concat([48, 64, 67].flatMap((n) => [{ t: 2.2, midi: [0x90, n, 85] }, { t: 3.8, midi: [0x80, n, 0] }]));

/** Where a study came from, as a preset's sources: one per recording, with its route; nothing private opens. */
export function studySources(study) {
  const seen = new Map();
  for (const s of study.learnedFrom ?? []) {
    const key = s.id ?? s.title;
    if (seen.has(key)) continue;
    const open = s.route === "open" && study.route === "open";
    seen.set(key, { name: s.title ?? s.id ?? "recording", licence: s.licence ?? "NOASSERTION", route: open ? "open" : "private", ...(open ? { evidence: `Fieldwork catalogue entry ${s.id ?? s.title}` } : {}) });
  }
  return [...seen.values()];
}

/** A Fieldwork study as a Menagerie sound: the study engine, its six controls as settings, the study beside it. */
export function studyAsPreset(study, controls = study.controls ?? {}) {
  return makePreset({
    engine: "study", params: controls, name: study.name, sources: studySources(study), route: study.route === "open" ? "open" : "private",
    assets: { study }, lineage: { op: "made", parents: [], note: "a Fieldwork study" },
  });
}

/** The first family from one sound: the sound itself and five variations, a little further each. */
export function firstFamily(parent, { size = 6, seed = Date.now() & 0xffff } = {}) {
  const rng = new Rng(seed);
  const base = { ...parent, params: fill(getEngine(parent.engine), parent.params) };
  return [{ preset: base }, ...Array.from({ length: size - 1 }, (_, i) => ({ preset: mutate(base, { amount: 0.06 + i * 0.03, rng }) }))];
}

/** One point along a morph pair, as a sound of its own (the louder engine where two cross-fade). */
export function pointOf(plan, t) {
  const st = stateAt(plan, t), main = st.reduce((x, y) => (y.gain > x.gain ? y : x));
  return makePreset({
    engine: main.engine, params: main.params, name: `${plan.a.name} → ${plan.b.name} ${Math.round(t * 100)}%`, ...inherit([plan.a, plan.b]),
    ...(main.assets ? { assets: main.assets } : {}),
    lineage: { op: "morphed", parents: [plan.a.id, plan.b.id], amount: t, ...(st.length > 1 ? { note: "a crossfade of two engines; the sound holds the louder one" } : {}) },
  });
}

export function startLab(o) {
  const { $, frame, shell, env, say } = o;
  let worker = null, chosenAudio = null;
  let parent = null, family = [], familyId = null, generation = 0, results = [];
  let morphA = null, morphB = null, plan = null, steps = [], held = false;

  // ── Hearing a sound ───────────────────────────────────────────────────────
  async function hear(p) {
    o.bench(p, null, { toVoice: false });   // the voice gets it next, after the stop
    const v = await o.voice();
    v.post({ stop: true });
    v.post({ preset: p });
    v.post({ schedule: PHRASE });
    say(`Playing ${p.name} on ${getEngine(p.engine).name}.`);
  }
  async function stop() { const v = await o.voice(); v.post({ stop: true }); }

  // ── What every sound can do ───────────────────────────────────────────────
  async function continueWithMenagerie(p) {
    // in a plugin or an app, a copy kept in the suite library for Menagerie (decision 16); on the site, a new tab
    const r = await handoff.offer("menagerie", {
      from: "lab", kind: "menagerie-preset", name: p.name, detail: `${getEngine(p.engine).name} · ${p.route === "open" ? "open" : "private"}`,
      filename: `${fileSlug(p.name)}.preset.json`, mime: "application/json", text: JSON.stringify(p),
    }, { saveFile: (name, type, data) => o.save(name, data, type), library: env.handoffs ?? null });
    if (r.ok) frame.confirm(r.text); else say(r.text);
    return r;
  }
  function saveAsFile(p) {
    const file = `${fileSlug(p.name)}.preset.json`;
    o.save(file, JSON.stringify(p, null, 1), "application/json");
    frame.confirm(`${shell ? "Saved" : "Exported"} ${p.name} as ${file} · a Menagerie sound · route ${p.route === "open" ? "open (CC0)" : "private"}`);
  }
  async function keep(p, opts = {}) {
    if (!env.keepPreset) throw new Error("there is no library here");
    const named = opts.name ? { ...p, name: opts.name } : p;
    const item = wrapPreset(named, { facets: { madeIn: "lab", ...(opts.facets ?? {}) }, tags: ["lab", ...(opts.tags ?? [])] });
    const res = await env.keepPreset(item);
    if (!res?.ok) throw new Error(res?.error || "the library didn't take it");
    return { item, where: res.where ?? "your library" };
  }
  async function keepOne(p) {
    const { item, where } = await keep(p);
    frame.confirm(`Kept ${item.title} in ${where} · a Menagerie sound · route ${p.route}`, [{ label: "Continue with Menagerie", run: () => continueWithMenagerie(p) }]);
    return item;
  }

  function card(p, { stars = null, onStar = null, index = null } = {}) {
    const c = document.createElement("div");
    c.className = "card"; c.setAttribute("role", "listitem");
    const d = describe(p), e = getEngine(p.engine);
    const made = p.lineage?.op ?? "made";
    c.innerHTML = `<h4></h4><p class="note"></p><p class="note standouts"></p><p><span class="route ${esc(p.route)}">${esc(p.route)}</span></p>
      <div class="row"></div>${onStar ? `<div class="row stars" role="group"></div>` : ""}`;
    c.querySelector("h4").textContent = p.name;
    c.querySelector(".note").textContent = [e.name, made, d.fit ? `match: ${d.fit}` : null].filter(Boolean).join(" · ");
    c.querySelector(".standouts").textContent = d.standouts.slice(0, 2).join("; ");
    const row = c.querySelector(".row");
    const btn = (label, run, extra = {}) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = `es-btn es-small${extra.primary ? " es-primary" : ""}`; b.textContent = label;
      if (extra.aria) b.setAttribute("aria-label", extra.aria);
      b.onclick = () => run(b);
      row.append(b);
      return b;
    };
    btn("Hear it", () => hear(p), { primary: true, aria: `Hear ${p.name}` });
    btn(index === 0 && family.length ? "New family from it" : "Breed from it", () => { setParent(p, "this Lab"); startFamily(); }, { aria: `Breed a family from ${p.name}` });
    btn("Morph from it", () => setMorph("a", p), { aria: `Use ${p.name} as A, where the morph starts` });
    btn("Morph to it", () => setMorph("b", p), { aria: `Use ${p.name} as B, where the morph ends` });
    btn("Continue with Menagerie", () => continueWithMenagerie(p), { aria: `Continue with Menagerie: ${p.name}` });
    btn(shell ? "Save as a file…" : "Save as a file", () => saveAsFile(p), { aria: `Save ${p.name} as a file` });
    if (env.keepPreset) btn("Keep", async (b) => {
      try { await keepOne(p); b.textContent = "Kept"; b.disabled = true; }
      catch (err) { say(`Not kept: ${err.message}.`); }
    }, { aria: `Keep ${p.name} in your library` });
    if (onStar) {
      const g = c.querySelector(".stars");
      g.setAttribute("aria-label", `Stars for ${p.name}`);
      for (let s = 1; s <= 5; s++) {
        const b = document.createElement("button");
        b.type = "button"; b.className = "es-btn es-small"; b.textContent = `${s}★`;
        b.setAttribute("aria-label", `${s} star${s > 1 ? "s" : ""}`); b.setAttribute("aria-pressed", String(stars === s));
        b.onclick = () => onStar(s);
        g.append(b);
      }
    }
    return c;
  }

  // ── The worker ────────────────────────────────────────────────────────────
  function useWorker(onMessage, statusId) {
    worker?.terminate();
    worker = env.worker();
    $("labCancel").hidden = false;
    worker.onmessage = (e) => { if (onMessage(e.data)) endWorker(); };
    worker.onerror = (e) => { $(statusId).textContent = `The work stopped: ${e.message ?? "an error"}.`; endWorker(); };
    return worker;
  }
  function endWorker() { worker?.terminate(); worker = null; $("labCancel").hidden = true; $("labProgress").hidden = true; }
  $("labCancel").onclick = () => { endWorker(); $("labMatchStatus").textContent = "Stopped matching."; say("Stopped matching."); };

  // ── From a recording, or from a study ─────────────────────────────────────
  function claimed(fallbackName) {
    const open = $("labIsOpen").checked && $("labSrcEvidence").value.trim();
    return [{ name: $("labSrcName").value.trim() || fallbackName, licence: open ? "CC0-1.0" : "NOASSERTION", evidence: open ? $("labSrcEvidence").value.trim() : undefined, route: open ? "open" : "private" }];
  }
  function showClaimRoute() {
    const open = $("labIsOpen").checked && $("labSrcEvidence").value.trim();
    $("labRoute").textContent = open ? "open" : "private"; $("labRoute").className = `route ${open ? "open" : "private"}`;
  }
  for (const id of ["labIsOpen", "labSrcEvidence", "labSrcName"]) { $(id).addEventListener("input", showClaimRoute); $(id).addEventListener("change", showClaimRoute); }

  function runMatch(message, label) {
    const budget = Number($("labBudget").value), engines = 14;
    $("labProgress").hidden = false; $("labProgress").value = 0; $("labMatches").replaceChildren();
    let tries = 0;
    say(`Making sounds from ${label}: every engine is tried, then the closest four settle.`);
    useWorker((m) => {
      if (m.note != null) $("labMatchStatus").textContent = `Heard as MIDI note ${m.note.toFixed(1)}. Trying every engine…`;
      else if (m.note === null) $("labMatchStatus").textContent = `Playing ${label} at three notes and two loudnesses. Trying every engine…`;
      if (m.step) { tries++; $("labProgress").value = Math.min(1, tries / (engines * 30 + 4 * budget)); }
      if (m.error) { $("labMatchStatus").textContent = m.error; say(m.error); return true; }
      if (m.matched) { showMatches(m.matched, m.glimpsed ?? [], label); return true; }
      return false;
    }, "labMatchStatus").postMessage(message);
  }
  function showMatches(presets, glimpsed, label) {
    results = presets;
    const box = $("labMatches"); box.replaceChildren(...presets.map((p) => card(p)));
    const n = presets.length, sounds = `${n} sound${n === 1 ? "" : "s"}`;
    const text = `${sounds} from ${label}, closest first.${glimpsed.length ? ` Only glimpsed: ${glimpsed.map((g) => `${getEngine(g.engine).name} ${g.distance.toFixed(1)}`).join(", ")}.` : ""}`;
    $("labMatchStatus").textContent = text;
    frame.confirm(`Made ${sounds} from ${label} · in the Lab · route ${presets[0]?.route ?? "private"}`, presets[0] ? [{ label: "Hear the closest", run: () => hear(presets[0]) }] : []);
  }

  /** A recording to make sounds from (a file, or one handed over by another piece). */
  function chooseRecording(f) { chosenAudio = f; $("labMatchStatus").textContent = `Chosen: ${f.name}`; }
  $("labAudio").onchange = () => { chosenAudio = null; };
  $("labAudio").onclick = (ev) => { if (env.pickFile) { ev.preventDefault(); env.pickFile("*.wav;*.aif;*.aiff;*.flac;*.m4a;*.mp3;*.ogg;*.caf", chooseRecording); } };
  if (env.pickFile) { $("labAudio").hidden = true; $("labChoose").hidden = false; $("labChoose").onclick = () => $("labAudio").onclick(new Event("click")); }
  async function fromRecording(f) {
    if (!f) { $("labMatchStatus").textContent = "Choose a recording first."; say("Choose a recording first."); return; }
    let mono, sampleRate;
    try {
      const tmp = new OfflineAudioContext(1, 1, 44100), buf = await tmp.decodeAudioData(await f.arrayBuffer());
      mono = new Float32Array(buf.length); sampleRate = buf.sampleRate;
      for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < d.length; i++) mono[i] += d[i] / buf.numberOfChannels; }
    } catch (e) { $("labMatchStatus").textContent = `${f.name} didn't read as audio: ${e.message}`; say(`${f.name} didn't read as audio.`); return; }
    if ($("labIsOpen").checked && !$("labSrcEvidence").value.trim()) $("labMatchStatus").textContent = "Saying why you believe it's open is what makes it open; without that it stays private.";
    const label = f.name.replace(/\.[^.]+$/, "");
    runMatch({ match: { samples: mono, sampleRate, note: $("labNote").value === "" ? null : Number($("labNote").value), label, sources: claimed(f.name), budget: Number($("labBudget").value) } }, label);
  }
  $("labMatch").onclick = () => fromRecording(chosenAudio ?? $("labAudio").files?.[0]);
  $("labMatchStudy").onclick = () => {
    const study = o.getStudy();
    if (!study) return;
    runMatch({ matchStudy: { study, controls: study.controls ?? {}, label: study.name, sources: studySources(study), budget: Number($("labBudget").value) } }, study.name);
  };

  // ── Breed a family ────────────────────────────────────────────────────────
  function setParent(p, from) {
    parent = p;
    $("labParent").textContent = `Parent: ${p.name} · ${getEngine(p.engine).name} · route ${p.route}${from ? ` · from ${from}` : ""}`;
    $("labFromParent").hidden = false; $("labFromParent").textContent = `Start a family from ${p.name}`;
  }
  function drawFamily() {
    $("labNextGen").disabled = family.length < 2;
    $("labKeepFamily").disabled = family.length === 0;
    $("labFamily").replaceChildren(...family.map((f, i) => card(f.preset, { stars: f.stars ?? null, index: i, onStar: (s) => rate(i, s) })));
  }
  function startFamily(p = parent, { seed } = {}) {
    if (!p) { say("Choose a sound to breed from first."); return []; }
    if (p !== parent) setParent(p);
    familyId = newFamilyId(); generation = 0;
    family = firstFamily(p, { seed });
    drawFamily();
    o.showTab?.("breed");
    $("labFamilyStatus").textContent = `A family from ${p.name}: rate them, then ask for the next generation.`;
    say(`Started a family of ${family.length} from ${p.name}.`);
    return family;
  }
  function rate(i, s) {
    if (!family[i]) return;
    family[i].stars = Math.max(1, Math.min(5, s));
    // only the stars of that card change; focus stays where it was
    const g = $("labFamily").children[i]?.querySelector(".stars");
    g?.querySelectorAll("button").forEach((b, k) => b.setAttribute("aria-pressed", String(k + 1 === family[i].stars)));
  }
  function nextGeneration({ seed = Date.now() & 0xffff } = {}) {
    if (family.length < 2) return family;
    const gen = breed(family, { size: 6, keep: 2, seed });
    generation++;
    family = gen.map((p) => ({ preset: p }));
    drawFamily();
    $("labFamilyStatus").textContent = `Generation ${generation}: the two you liked most stayed; the rest are their children.`;
    say(`Generation ${generation}: ${family.length} sounds.`);
    return family;
  }
  async function keepFamily() {
    const name = `${baseName(family[0]?.preset.name ?? "Family")} family`;
    let n = 0;
    try {
      for (const f of family) {
        await keep(f.preset, { name: `${baseName(f.preset.name)}${f.stars ? ` ${"★".repeat(f.stars)}` : ""}`, facets: { family: familyId, familyName: name, generation, ...(f.stars ? { rating: f.stars } : {}) }, tags: ["family"] });
        n++;
      }
      frame.confirm(`Kept all ${n} in your library, together as "${name}" · Menagerie sounds, generation ${generation}`);
    } catch (e) { say(`Kept ${n} of ${family.length}: ${e.message}.`); }
    return n;
  }
  $("labFromBench").onclick = () => { const p = o.getBench(); if (p) { setParent(p, "the bench"); startFamily(); } };
  $("labFromParent").onclick = () => startFamily();
  $("labNextGen").onclick = () => nextGeneration();
  $("labKeepFamily").onclick = () => keepFamily();
  $("labKeepFamily").hidden = !env.keepPreset;

  // ── Morph pair ────────────────────────────────────────────────────────────
  function showPair() {
    $("labMorphA").textContent = morphA ? `${morphA.name} · ${getEngine(morphA.engine).name}` : "Choose one";
    $("labMorphB").textContent = morphB ? `${morphB.name} · ${getEngine(morphB.engine).name}` : "Choose one";
    $("labMorphBuild").disabled = !(morphA && morphB);
    for (const id of ["labMorphT", "labMorphHold", "labMorphSteps", "labMorphPoint", "labMorphStop"]) $(id).disabled = !plan;
  }
  function setMorph(which, p) {
    const sound = { ...p, params: fill(getEngine(p.engine), p.params) };
    if (which === "a") morphA = sound; else morphB = sound;
    plan = null; steps = []; $("labMorphCards").replaceChildren();
    showPair();
    o.showTab?.("morph");
    say(`${which === "a" ? "A, where the morph starts" : "B, where it ends"}: ${p.name}.`);
  }
  function showT() {
    const pct = Math.round(Number($("labMorphT").value) * 100);
    $("labMorphOut").textContent = `${pct}%`;
    $("labMorphT").setAttribute("aria-valuetext", plan ? `${pct}% from ${plan.a.name} toward ${plan.b.name}` : `${pct}%`);
  }
  async function ready(p) {
    plan = p; showPair();
    const v = await o.voice();
    v.post({ plan, t: Number($("labMorphT").value) });
  }
  async function buildMorph() {
    if (!morphA || !morphB) { $("labMorphStatus").textContent = "Choose A and B first."; return null; }
    const A = morphA, B = morphB;
    if (A.engine === B.engine) {
      await ready({ kind: "glide", a: A, b: B });
      $("labMorphStatus").textContent = `A glide on ${getEngine(A.engine).name}. Move the slider, hold a chord, then make the steps or keep a point.`;
      say(`Morph pair ready: ${A.name} to ${B.name}`);
      return plan;
    }
    $("labMorphStatus").textContent = `Teaching ${getEngine(B.engine).name} to sound like ${A.name}…`;
    return new Promise((done) => {
      useWorker((m) => {
        if (m.step) $("labMorphStatus").textContent = `Teaching ${getEngine(B.engine).name} to sound like ${A.name}: ${m.step.evals} tries, closest ${m.step.best.toFixed(1)}`;
        if (m.bridge) {
          ready({ kind: "bridge", a: A, bridge: m.bridge, b: B }).then(() => done(plan));
          $("labMorphStatus").textContent = `Ready: ${describe(m.bridge).fit}. The first half crossfades into its look-alike on ${getEngine(B.engine).name}; the second half glides to ${B.name}.`;
          say(`Morph pair ready: ${A.name} to ${B.name}, across engines`);
          return true;
        }
        if (m.error) { $("labMorphStatus").textContent = m.error; say(`The morph pair didn't build: ${m.error}`); done(null); return true; }
        return false;
      }, "labMorphStatus").postMessage({ bridge: { from: A, to: B.engine, budget: 40 } });
    });
  }
  function makeSteps(n = 5) {
    if (!plan) return [];
    steps = morphSeries(plan, n);
    $("labMorphCards").replaceChildren(...steps.map((p) => card(p)));
    frame.confirm(`Made ${steps.length} steps from ${plan.a.name} to ${plan.b.name} · Menagerie sounds, in the Lab`);
    return steps;
  }
  function keepPoint() {
    if (!plan) return null;
    const p = pointOf(plan, Number($("labMorphT").value));
    steps.push(p);
    $("labMorphCards").append(card(p));
    frame.confirm(`Made ${p.name} · a Menagerie sound, not kept yet`, env.keepPreset ? [{ label: "Keep", run: () => keepOne(p).catch((e) => say(`Not kept: ${e.message}.`)) }] : []);
    return p;
  }
  async function holdChord() {
    held = !held;
    const v = await o.voice();
    for (const n of [55, 60, 64]) v.post({ midi: held ? [0x90, n, 90] : [0x80, n, 0] });
    $("labMorphHold").textContent = held ? "Let go of the chord" : "Hold a chord";
    $("labMorphHold").setAttribute("aria-pressed", String(held));
  }
  async function stopMorph() {
    plan = null; steps = []; showPair();
    if (held) await holdChord();
    const v = await o.voice(), b = o.getBench();
    v.post({ stop: true });
    if (b) v.post({ preset: b });
    $("labMorphStatus").textContent = "";
    say("Morph stopped: the sound on the bench plays again.");
  }
  $("labMorphFromBench").onclick = () => { const p = o.getBench(); if (p) setMorph("a", p); };
  $("labMorphToBench").onclick = () => { const p = o.getBench(); if (p) setMorph("b", p); };
  $("labMorphBuild").onclick = () => buildMorph();
  $("labMorphT").oninput = async () => { showT(); if (plan) (await o.voice()).post({ t: Number($("labMorphT").value) }); };
  $("labMorphHold").onclick = () => holdChord();
  $("labMorphSteps").onclick = () => makeSteps();
  $("labMorphPoint").onclick = () => keepPoint();
  $("labMorphStop").onclick = () => stopMorph();

  /** A sound handed over (from Menagerie, or a file): on the bench, and the parent for Breed. */
  function receive(p, { from = "Menagerie", arrival = false } = {}) {
    const preset = makePreset(p);
    o.bench(preset, from);
    setParent(preset, from);
    const text = `From ${from}: ${preset.name} · a sound on ${getEngine(preset.engine).name} · route ${preset.route}`;
    const next = [{ label: "Breed from it", run: () => startFamily(preset) }, { label: "Morph from it", run: () => setMorph("a", preset) }];
    if (arrival) frame.arrival(text, next); else frame.confirm(text, next);
    return preset;
  }

  function benchChanged(p) {
    $("labFromBench").disabled = !p; $("labMorphFromBench").disabled = !p; $("labMorphToBench").disabled = !p;
    $("labFromBench").textContent = p ? `Start a family from ${p.name}` : "Start a family from the sound on the bench";
  }
  function studyChanged(study) {
    $("labMatchStudy").disabled = !study;
    $("labMatchStudy").textContent = study ? `Match ${study.name} on the engines` : "Match a Fieldwork study on the engines";
  }

  showClaimRoute(); showPair(); showT(); benchChanged(null); studyChanged(null);
  return {
    receive, startFamily, rate, nextGeneration, keepFamily, studyChanged, benchChanged, stop, hear, continueWithMenagerie, saveAsFile,
    setMorph, buildMorph, makeSteps, keepPoint, stopMorph, chooseRecording,
    family: () => family, parent: () => parent, results: () => results, generation: () => generation,
    plan: () => plan, steps: () => steps,
    /** For tests: show results as the worker would. */
    showMatches,
  };
}
