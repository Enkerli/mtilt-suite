// SPDX-License-Identifier: CC0-1.0
// Fieldwork's Sound lab: new sounds from old ones, on Menagerie's engines. Two ways in:
//  * Make sounds from a recording: Menagerie's matcher (packages/menagerie/src/match.js) tries every engine on a
//    recording, or on the open study, in a worker (work.js), and gives the closest four as sounds.
//  * Breed a family: from one sound (the open study as a "study" engine sound, a sound handed over from Menagerie,
//    or any result here), rate the members one to five stars and ask for the next generation
//    (packages/menagerie/src/evolve.js).
// Everything made here is an ordinary Menagerie preset: Continue with Menagerie, Save as a file, or keep it in the
// library. The backend is Menagerie's package, imported, not copied (docs/UX_MODEL.md, "Two sides of the suite").
//
// startLab(o) wires the lab's panel (index.html, #panel-lab). o: { $, frame, shell, env, audio, say, save, getStudy,
// getControls, showLab, applyControls }. env (the lab's own, from app.js or the plugin's main.mjs):
//   worker()          a Worker running work.js
//   makeVoice(ac)?    a voice that plays Menagerie presets ({ post({ preset } | { schedule } | { stop }) }); without
//                     it (the plugin and app, whose C++ plays studies only) results can't be heard here
//   keepPreset(item)? a preset library item into the library → { ok, error?, where? }
//   pickFile(patterns, fn)?   the shell's open dialog, where a file input can't be used
import { getEngine } from "../../packages/menagerie/src/engines/index.js";
import { fill } from "../../packages/menagerie/src/engine.js";
import { makePreset, wrapPreset, unwrapPreset } from "../../packages/menagerie/src/preset.js";
import { describe } from "../../packages/menagerie/src/words.js";
import { mutate, nextGeneration as breed } from "../../packages/menagerie/src/evolve.js";
import { Rng } from "../../packages/menagerie/src/dsp.js";
import * as handoff from "../../packages/ui/handoff.js";

const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const baseName = (n) => String(n).replace(/ \((varied|wandered|edited)\)$/, "");
const fileSlug = (n) => String(n).replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-").toLowerCase() || "sound";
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

/** The open study as a Menagerie sound: the study engine, its six controls as settings, the study beside it. */
export function studyAsPreset(study, controls = {}) {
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

export function startLab(o) {
  const { $, frame, shell, env, say } = o;
  let worker = null, labVoice = null, chosenAudio = null;
  let parent = null, family = [], familyId = null, generation = 0, results = [];
  const canHear = typeof env.makeVoice === "function";

  $("labHearing").textContent = canHear
    ? "Hear it plays a sound here in this browser, on Menagerie's engines."
    : `${shell ? "Here in the plugin or the app" : "Here"}, the lab's sounds can't be heard: Fieldwork's own voice plays studies only. Continue with Menagerie to play them; a sound bred from the study can be applied to it and heard with the transport or the ribbons.`;

  // ── Hearing a result ──────────────────────────────────────────────────────
  async function hear(p) {
    if (!canHear) return;
    const ac = await o.audio();
    labVoice ??= await env.makeVoice(ac);
    labVoice.post({ stop: true });
    labVoice.post({ preset: p });
    labVoice.post({ schedule: PHRASE });
    say(`Playing ${p.name} on ${getEngine(p.engine).name}.`);
  }
  function stop() { labVoice?.post({ stop: true }); }

  // ── What every result can do ──────────────────────────────────────────────
  function continueWithMenagerie(p) {
    const r = handoff.offer("menagerie", {
      from: "fieldwork", kind: "menagerie-preset", name: p.name, detail: `${getEngine(p.engine).name} · ${p.route === "open" ? "open" : "private"}`,
      filename: `${fileSlug(p.name)}.preset.json`, mime: "application/json", text: JSON.stringify(p),
    }, { saveFile: (name, type, data) => o.save(name, data, type) });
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
    const item = wrapPreset(named, { facets: { madeIn: "fieldwork", ...(opts.facets ?? {}) }, tags: ["fieldwork-lab", ...(opts.tags ?? [])] });
    const res = await env.keepPreset(item);
    if (!res?.ok) throw new Error(res?.error || "the library didn't take it");
    return { item, where: res.where ?? "your library" };
  }

  function card(p, { stars = null, onStar = null, index = null } = {}) {
    const c = document.createElement("div");
    c.className = "es-card fw-made"; c.setAttribute("role", "listitem");
    const d = describe(p), e = getEngine(p.engine);
    const made = p.lineage?.op ?? "made";
    c.innerHTML = `<h4></h4><p class="es-note"></p><p class="es-note standouts"></p><p><span class="route ${esc(p.route)}">${esc(p.route)}</span></p>
      <div class="es-row"></div>${onStar ? `<div class="es-row stars" role="group"></div>` : ""}`;
    c.querySelector("h4").textContent = p.name;
    c.querySelector(".es-note").textContent = [e.name, made, d.fit ? `match: ${d.fit}` : null].filter(Boolean).join(" · ");
    c.querySelector(".standouts").textContent = d.standouts.slice(0, 2).join("; ");
    const row = c.querySelector(".es-row");
    const btn = (label, run, extra = {}) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = `es-btn es-small${extra.primary ? " es-primary" : ""}`; b.textContent = label;
      if (extra.aria) b.setAttribute("aria-label", extra.aria);
      if (extra.disabled) { b.disabled = true; b.title = extra.disabled; }
      b.onclick = () => run(b);
      row.append(b);
      return b;
    };
    btn("Hear it", () => hear(p), { primary: true, aria: `Hear ${p.name}`, disabled: canHear ? null : "Can't be heard here: continue with Menagerie" });
    if (p.engine === "study" && o.getStudy()) btn("Apply to the study", () => o.applyControls(p.params, p.name), { aria: `Apply ${p.name}'s settings to the open study` });
    btn(index === 0 && family.length ? "New family from it" : "Breed from it", () => { setParent(p, "this lab"); startFamily(); }, { aria: `Breed a family from ${p.name}` });
    btn("Continue with Menagerie", () => continueWithMenagerie(p), { aria: `Continue with Menagerie: ${p.name}` });
    btn(shell ? "Save as a file…" : "Save as a file", () => saveAsFile(p), { aria: `Save ${p.name} as a file` });
    if (env.keepPreset) btn("Save in your library", async (b) => {
      try { const { item, where } = await keep(p); b.textContent = "Saved"; b.disabled = true; frame.confirm(`Saved ${item.title} in ${where} · a Menagerie sound · route ${p.route}`, [{ label: "Continue with Menagerie", run: () => continueWithMenagerie(p) }]); }
      catch (err) { say(`Not saved: ${err.message}.`); }
    }, { aria: `Save ${p.name} in your library` });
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

  // ── Make sounds from a recording, or from the study ───────────────────────
  function useWorker(onMessage) {
    worker?.terminate();
    worker = env.worker();
    $("labCancel").hidden = false;
    worker.onmessage = (e) => { if (onMessage(e.data)) endWorker(); };
    worker.onerror = (e) => { $("labMatchStatus").textContent = `The matcher stopped: ${e.message ?? "an error"}.`; endWorker(); };
    return worker;
  }
  function endWorker() { worker?.terminate(); worker = null; $("labCancel").hidden = true; $("labProgress").hidden = true; }
  $("labCancel").onclick = () => { endWorker(); $("labMatchStatus").textContent = "Stopped matching."; say("Stopped matching."); };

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
    }).postMessage(message);
  }
  function showMatches(presets, glimpsed, label) {
    results = presets;
    const box = $("labMatches"); box.replaceChildren(...presets.map((p) => card(p)));
    const n = presets.length, sounds = `${n} sound${n === 1 ? "" : "s"}`;
    const text = `${sounds} from ${label}, closest first.${glimpsed.length ? ` Only glimpsed: ${glimpsed.map((g) => `${getEngine(g.engine).name} ${g.distance.toFixed(1)}`).join(", ")}.` : ""}`;
    $("labMatchStatus").textContent = text;
    frame.confirm(`Made ${sounds} from ${label} · in the Sound lab · route ${presets[0]?.route ?? "private"}`, presets[0] ? [{ label: "Hear the closest", run: () => hear(presets[0]) }] : []);
  }

  $("labAudio").onchange = () => { chosenAudio = null; $("labAudioName").textContent = $("labAudio").files?.[0]?.name ?? "None chosen"; };
  $("labAudio").onclick = (ev) => { if (env.pickFile) { ev.preventDefault(); env.pickFile("*.wav;*.aif;*.aiff;*.flac;*.m4a;*.mp3;*.ogg;*.caf", (f) => { chosenAudio = f; $("labMatchStatus").textContent = `Chosen: ${f.name}`; }); } };
  if (env.pickFile) { $("labAudioLabel").hidden = true; $("labAudioName").hidden = true; $("labChoose").hidden = false; $("labChoose").onclick = () => $("labAudio").onclick(new Event("click")); }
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
    runMatch({ matchStudy: { study, controls: o.getControls(), label: study.name, sources: studySources(study), budget: Number($("labBudget").value) } }, study.name);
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
      frame.confirm(`Saved all ${n} in your library, together as "${name}" · Menagerie sounds, generation ${generation}`);
    } catch (e) { say(`Saved ${n} of ${family.length}: ${e.message}.`); }
    return n;
  }
  $("labFromStudy").onclick = () => { const s = o.getStudy(); if (s) { setParent(studyAsPreset(s, o.getControls()), "this study"); startFamily(); } };
  $("labFromParent").onclick = () => startFamily();
  $("labNextGen").onclick = () => nextGeneration();
  $("labKeepFamily").onclick = () => keepFamily();
  $("labKeepFamily").hidden = !env.keepPreset;

  // a Menagerie sound opened here (a file of another kind says what it is and changes nothing)
  async function openSoundFile(f) {
    const text = await f.text(), kind = handoff.sniffKind(text);
    if (kind === "menagerie-preset") { receive(JSON.parse(text), { from: f.name }); return; }
    say(`${f.name} isn't a Menagerie sound (it reads as ${kind === "fieldwork-study" ? "a Fieldwork study: open it with Open… in the head" : kind}) · nothing changed.`);
  }
  $("labOpen").onchange = () => { const f = $("labOpen").files[0]; if (f) openSoundFile(f); $("labOpen").value = ""; };
  $("labOpen").onclick = (ev) => { if (env.pickFile) { ev.preventDefault(); env.pickFile("*.json", openSoundFile); } };

  /** A sound handed over (from Menagerie, or a file): the parent for Breed; the lab opens on it. */
  function receive(x, { from = "Menagerie", arrival = false } = {}) {
    const p = unwrapPreset(x);
    if (!p) { say(`${from}: that isn't a Menagerie sound · nothing changed.`); return null; }
    const preset = makePreset(p);
    setParent(preset, from);
    o.showLab();
    const text = `From ${from}: ${preset.name} · a sound on ${getEngine(preset.engine).name} · route ${preset.route}`;
    if (arrival) frame.arrival(text, [{ label: "Breed from it", run: () => startFamily(preset) }]);
    else frame.confirm(text, [{ label: "Breed from it", run: () => startFamily(preset) }]);
    return preset;
  }

  function studyChanged(study) {
    $("labFromStudy").disabled = !study; $("labMatchStudy").disabled = !study;
    $("labFromStudy").textContent = study ? `Start a family from ${study.name}` : "Start a family from this study";
    $("labMatchStudy").textContent = study ? `Match ${study.name} on the engines` : "Match this study on the engines";
  }

  showClaimRoute();
  return {
    receive, startFamily, rate, nextGeneration, keepFamily, studyChanged, stop, hear, continueWithMenagerie, saveAsFile,
    family: () => family, parent: () => parent, results: () => results, generation: () => generation,
    /** For tests: show results as the worker would. */
    showMatches,
  };
}
