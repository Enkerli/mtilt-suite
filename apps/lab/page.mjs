// SPDX-License-Identifier: CC0-1.0
// The Lab's page, in the suite's frame (docs/UX_MODEL.md, docs/LAB.md): the sound on the bench first (its name in
// the head, Hear a phrase and the keys on the first screen), then one step away in tabs: From a recording, Breed a
// family, Morph pair (lab.mjs). A plain working layout; the suite's design channel draws the final one.
//
// The same page runs in a browser (app.js: Menagerie's worklet, a module Worker, downloads, this browser's kept
// sounds) and inside the plugin and app (plugins/lab-dpf/page/main.mjs: Menagerie's C++ plays, played through the
// host; files through the shell's dialogs; sounds kept in the suite library). What differs comes in as `env`:
//   makeVoice(audioContext) → { post(message) }   Menagerie's voice messages: { preset } { plan, t } { t } { midi } { schedule } { stop }
//   voiceNeedsContext                               false where the voice lives elsewhere (the shell's C++): made at once
//   worker()                                        a Worker running work.js
//   save(name, data, type)                          a download, or the shell's save dialog
//   keepPreset(item)?                               a sound into a library → { ok, error?, where? }
//   pickFile(patterns, fn)?                         the shell's open dialog, where a file input can't be used
//   receive?                                        what another piece handed over (handoff.receive), on the site
//   handoffs?                                       the suite library, where pieces leave copies for each other in a plugin or an app
import { mountPluginFrame } from "../../packages/ui/components/plugin-frame.js";
import { getEngine } from "../../packages/menagerie/src/engines/index.js";
import { makePreset, unwrapPreset } from "../../packages/menagerie/src/preset.js";
import * as handoff from "../../packages/ui/handoff.js";
import { startLab, studyAsPreset, PHRASE, fileSlug } from "./lab.mjs";

const NAMES = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
const SPOKEN = ["C", "C sharp", "D", "E flat", "E", "F", "F sharp", "G", "A flat", "A", "B flat", "B"];
const noteName = (n) => NAMES[n % 12] + (Math.floor(n / 12) - 1);

/** A file's text as a Lab can take it: a Menagerie sound, a Fieldwork study (also inside a library item), or neither. */
export function readSoundFile(text) {
  const kind = handoff.sniffKind(text);
  let j = null;
  try { j = JSON.parse(text); } catch { return { kind: "unknown" }; }
  if (kind === "menagerie-preset") return { kind, preset: unwrapPreset(j) ?? j };
  if (j?.envelope && j.payload) {
    if (j.format === "menagerie-preset" || j.payload?.engine) return { kind: "menagerie-preset", preset: unwrapPreset(j) };
    if (j.format === "fieldwork-study") return { kind: "fieldwork-study", study: j.payload };
  }
  if (kind === "fieldwork-study") return { kind, study: j.study && j.notes ? j : (j.payload ?? j) };
  return { kind };
}

export function startPage(env) {
  const $ = (id) => document.getElementById(id);
  const frame = mountPluginFrame({ app: "lab", idle: "Make a sound from a recording, or open one, then Hear a phrase or play the keys." });
  const shell = frame.shell;
  const say = (t) => frame.say(t);
  let ac = null, voice = null, bench = null, study = null;

  // ── Sound: Menagerie's voice ──────────────────────────────────────────────
  async function audio() {
    if (ac) { if (ac.state === "suspended") await ac.resume(); return ac; }
    ac = new AudioContext();
    if (!voice) { voice = await env.makeVoice(ac); if (bench) voice.post({ preset: bench }); }
    return ac;
  }
  /** The voice, made where it lives: in the browser after a gesture (it needs the page's audio), in a shell at once. */
  async function ensureVoice() {
    if (voice) { if (ac?.state === "suspended") await ac.resume(); return voice; }
    if (env.voiceNeedsContext === false) { voice = await env.makeVoice(null); if (bench) voice.post({ preset: bench }); }
    else await audio();
    return voice;
  }
  const send = (midi) => voice?.post({ midi });

  // ── The bench: the sound being heard ──────────────────────────────────────
  function putOnBench(p, from = null, { toVoice = true } = {}) {
    bench = p;
    frame.setCurrent({ label: p.name, detail: `${getEngine(p.engine).name} · ${p.route === "open" ? "open" : "private"}`, changed: false });
    $("summary").textContent = `On the bench: ${p.name}, a sound on ${getEngine(p.engine).name}${from ? `, from ${from}` : ""}. Route ${p.route}.`;
    $("hearPhrase").disabled = false;
    if (toVoice) voice?.post({ preset: p });
    lab?.benchChanged(p);
    return p;
  }
  function openStudy(s, from = null) {
    study = s;
    lab.studyChanged(s);
    putOnBench(studyAsPreset(s), from ?? "a Fieldwork study");
    return s;
  }

  frame.setStatus(shell ? { input: "Host MIDI", output: "Host audio" } : { input: "Computer keys", output: "This browser" });
  frame.setContinue([
    {
      label: "Continue with Menagerie", note: "A copy of the sound on the bench opens there; it stays here",
      shellLabel: env.handoffs ? "Keep the sound for Menagerie" : "Export the sound for Menagerie…",
      shellNote: env.handoffs ? "Kept in the suite library; Menagerie offers it when it next opens" : "Saves a sound file to open in Menagerie",
      unavailable: () => (bench ? null : "Put a sound on the bench first"),
      run: () => lab.continueWithMenagerie(bench),
    },
    {
      label: "Export the sound", note: "A .preset.json file, with its route", shellLabel: "Export the sound…",
      unavailable: () => (bench ? null : "Put a sound on the bench first"),
      run: () => lab.saveAsFile(bench),
    },
  ]);

  // ── Opening a file: a sound or a study ────────────────────────────────────
  async function openFile(f) {
    const got = readSoundFile(await f.text());
    if (got.kind === "menagerie-preset" && got.preset) { lab.receive(got.preset, { from: f.name }); return true; }
    if (got.kind === "fieldwork-study" && got.study?.zones) {
      openStudy(got.study, f.name);
      frame.confirm(`Opened ${got.study.name} · a Fieldwork study, now a sound on the bench`, [{ label: "Match it on the engines", run: () => { showTab($("tab-make")); $("labMatchStudy").click(); } }, { label: "Breed from it", run: () => lab.startFamily(bench) }]);
      return true;
    }
    say(`${f.name} isn't a Menagerie sound or a Fieldwork study (it reads as ${got.kind}) · nothing changed.`);
    return false;
  }
  $("openSound").onclick = () => { if (env.pickFile) env.pickFile("*.json", openFile); else $("soundFile").click(); };
  $("soundFile").onchange = () => { const f = $("soundFile").files[0]; if (f) openFile(f); $("soundFile").value = ""; };

  // ── Hear it ───────────────────────────────────────────────────────────────
  $("hearPhrase").onclick = async () => {
    if (!bench) return;
    const v = await ensureVoice();
    v.post({ stop: true }); v.post({ preset: bench }); v.post({ schedule: PHRASE });
    say(`Playing ${bench.name} on ${getEngine(bench.engine).name}.`);
  };
  $("stopAll").onclick = async () => { (await ensureVoice()).post({ stop: true }); say("Stopped."); };

  // ── The keys, on screen and on the computer's keyboard ────────────────────
  function drawKeys() {
    const box = $("keys"); box.replaceChildren();
    for (let n = 48; n <= 72; n++) {
      const b = document.createElement("button"), black = [1, 3, 6, 8, 10].includes(n % 12);
      b.type = "button"; b.className = black ? "black" : ""; b.dataset.n = String(n);
      b.setAttribute("aria-label", `${SPOKEN[n % 12]} ${Math.floor(n / 12) - 1}`);
      if (n % 12 === 0) b.textContent = noteName(n);
      const on = async () => { if (!bench || b.classList.contains("down")) return; b.classList.add("down"); await ensureVoice(); send([0x90, n, 100]); };
      const off = () => { if (!b.classList.contains("down")) return; b.classList.remove("down"); send([0x80, n, 0]); };
      b.onpointerdown = (e) => { try { b.setPointerCapture?.(e?.pointerId); } catch { /* fine */ } return on(); };
      b.onpointerup = off; b.onpointercancel = off;
      b.onkeydown = (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); on(); } };
      b.onkeyup = (e) => { if (e.key === " " || e.key === "Enter") off(); };
      b.onblur = off;
      box.append(b);
    }
  }
  const KEYS = { a: 0, w: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, y: 8, h: 9, u: 10, j: 11, k: 12 };
  let octave = 0; const down = new Set();
  const typing = (el) => el?.closest?.("input:not([type=range]):not([type=checkbox]), select, textarea");
  addEventListener("keydown", async (e) => {
    if (!bench || e.repeat || e.metaKey || e.ctrlKey || e.altKey || typing(e.target)) return;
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

  // ── Tabs: one step away ───────────────────────────────────────────────────
  const TABS = [...document.querySelectorAll('#lab [role="tab"]')];
  function showTab(tab, focus = false) {
    for (const t of TABS) {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1;
      $(t.getAttribute("aria-controls")).hidden = !on;
    }
    if (focus) tab.focus();
  }
  for (const t of TABS) {
    t.onclick = () => showTab(t);
    t.onkeydown = (e) => {
      const i = TABS.indexOf(t), j = e.key === "ArrowRight" ? (i + 1) % TABS.length : e.key === "ArrowLeft" ? (i - 1 + TABS.length) % TABS.length : e.key === "Home" ? 0 : e.key === "End" ? TABS.length - 1 : -1;
      if (j >= 0) { e.preventDefault(); showTab(TABS[j], true); }
    };
  }

  // ── The workbench ─────────────────────────────────────────────────────────
  const lab = startLab({
    $, frame, shell, env, say, save: (name, data, type) => env.save(name, data, type),
    voice: ensureVoice, bench: (p, from, opts) => putOnBench(p, from, opts), getBench: () => bench, getStudy: () => study,
    showTab: (id) => showTab($(`tab-${id}`)),
  });

  // ── Start: what arrived from another piece ────────────────────────────────
  drawKeys();
  if (env.voiceNeedsContext === false) ensureVoice();
  const arrived = shell ? null : (env.receive ?? handoff.receive)("lab");
  const ready = (async () => { if (arrived) await takeArrival(arrived); })();

  async function takeArrival(got) {
    if (got.kind === "audio") {
      lab.chooseRecording({ name: got.filename ?? got.name, arrayBuffer: () => got.file.arrayBuffer() });
      showTab($("tab-make"));
      frame.arrival(`From ${got.fromName}: ${got.name} · a recording`, [{ label: "Make sounds from it", run: () => $("labMatch").click() }]);
      return;
    }
    const text = await got.file.text(), read = readSoundFile(text);
    if (got.kind === "menagerie-preset" && read.preset) { lab.receive(read.preset, { from: got.fromName, arrival: true }); return; }
    if (got.kind === "fieldwork-study" && read.study?.zones) {
      openStudy(read.study, got.fromName);
      frame.arrival(`From ${got.fromName}: ${read.study.name} · a study, now a sound on the bench${got.detail ? ` · ${got.detail}` : ""}`, [
        { label: "Match it on the engines", run: () => { showTab($("tab-make")); $("labMatchStudy").click(); } },
        { label: "Breed from it", run: () => lab.startFamily(bench) },
      ]);
      return;
    }
    frame.arrival(`From ${got.fromName}: ${got.name} (${got.kind}) · the Lab can't read that · nothing changed`);
  }

  return {
    frame, lab, ready, openFile, openStudy,
    /** In a plugin or an app, once its session is in: offer what another piece left for the Lab in the suite library. */
    checkArrivals: () => handoff.arrivals("lab", { library: env.handoffs ?? null, frame, take: (got) => takeArrival(got) }),
    /** Put a sound on the bench (a shell restoring its session: the voice already has it). */
    bench: (p, from, opts) => putOnBench(makePreset(p), from, opts),
    sound: () => bench, study: () => study,
    showTab: (id) => showTab($(`tab-${id}`)),
    fileName: (p) => `${fileSlug(p.name)}.preset.json`,
  };
}
