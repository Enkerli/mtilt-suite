// SPDX-License-Identifier: CC0-1.0
/**
 * Fieldwork, laid out from scratch as a field notebook (design/from-scratch/README.md, "Fieldwork").
 *
 * The study is the page: what it is and a phrase to hear at the top; where it was heard as a map of the notes it
 * learned from, each at the pitch it actually heard (not rounded), with the harmonics and noise of the chosen one;
 * the study to play on the set surface; its six controls. Where it comes from (route, licence, recordings,
 * credits) stays in view beside it, because that decides where a study may go. Making a study is a sequence of
 * steps, and the sound lab (morph, breed) sits here now, as the decisions list chose.
 *
 * Real studies: packages/fieldwork/examples, played on Menagerie's study engine through the shared worklet.
 */
import { mountPluginFrame } from "../../../packages/ui/components/plugin-frame.js";
import { createSlider } from "../shared/slider.js";
import { studyPreset } from "../../../packages/menagerie/src/sounds.js";
import { openVoice, createMpe, phraseEvents } from "../shared/audio.js";
import { createRibbons } from "../shared/ribbon.js";
import { STUDIES } from "../shared/studies.js";
import { makeSet, pitchWords } from "../shared/set.js";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const CONTROL_ENDS = { brightness: ["darker", "brighter"], breath: ["less noise", "more noise"], attack: ["shorter", "longer"], release: ["shorter", "longer"], vibrato: ["none", "twice as deep"], stretch: ["less", "bell-like"] };
const CONTROL_HUES = ["var(--ink-expr)", "var(--ink-breath)", "var(--ink-pressure)", "var(--ink-pressure)", "var(--ink-slide)", "var(--ink-bend)"];

const frame = mountPluginFrame({ app: "fieldwork", idle: "Hear a phrase, or choose a note it heard." });
frame.setStatus({ input: "Study file", output: "Sound starts when you press Hear", clock: "Own" });

// on a narrow screen the catalogue becomes a menu in the head
const slot = document.createElement("div");
slot.className = "fs fw-slot";
slot.innerHTML = `<label class="sr-only" for="fw-pick">Study</label><select id="fw-pick">${STUDIES.map((s) => `<option value="${s.file}">${esc(s.name)}</option>`).join("")}</select>`;
frame.slot.append(slot);
const wide = matchMedia("(min-width: 1240px)");
const slotVis = () => { slot.hidden = wide.matches; };
wide.addEventListener?.("change", slotVis); slotVis();

let study = null, preset = null, zone = 0, voice = null, mpe = null;
const cache = new Map();

async function open(file) {
  const s = cache.get(file) ?? await (await fetch(new URL(`../../../packages/fieldwork/examples/${file}.study.json`, import.meta.url))).json();
  cache.set(file, s);
  study = s; preset = studyPreset(s, { id: `study:${file}` });
  zone = Math.floor(s.zones.length / 2);
  $("fw-pick").value = file;
  paint();
  voice?.load(preset);
  frame.setCurrent({ label: s.name, detail: `${s.zones.length} notes heard`, changed: false });
}

function paint() {
  const s = study;
  $("fw-kind").textContent = `Study · ${s.kind === "struck" ? "struck, then fades" : "sustained"} · learned from ${s.heard.notes} notes in ${Math.round(s.heard.seconds)} s of recordings`;
  $("fw-name").textContent = s.name;
  $("fw-lesson").textContent = s.words?.[0]?.lesson ?? "";
  $("fw-heard").textContent = `${s.zones.length} notes, ${pitchWords(s.range.low, { cents: false })} to ${pitchWords(s.range.high, { cents: false })}`;
  // catalogue
  $("fw-cat").innerHTML = STUDIES.map((x) => `<li><button type="button" class="list-row" data-file="${x.file}" aria-current="${x.file === $("fw-pick").value}"><span>${esc(x.name)}</span><span></span><small>${x.file.startsWith("vsco") ? "From recordings" : "From a Clair probe"}</small></button></li>`).join("");
  // map: each note it learned from, at the pitch it heard
  const lo = s.range.low - 2, hi = s.range.high + 2, levels = s.zones.map((z) => z.levelDb), lmin = Math.min(...levels), lmax = Math.max(...levels);
  const order = s.zones.map((z, i) => i).sort((a, b) => s.zones[a].pitch - s.zones[b].pitch);
  $("fw-line").innerHTML = s.zones.map((z, i) => `<i data-i="${i}" style="left:${((z.pitch - lo) / (hi - lo)) * 100}%"${i === zone ? ' class="on"' : ""}></i>`).join("");
  $("fw-map").innerHTML = order.map((i) => { const z = s.zones[i]; return `<button type="button" class="fw-note" data-i="${i}" aria-pressed="${i === zone}" aria-label="${pitchWords(z.pitch)}, heard in ${z.notes} recording${z.notes === 1 ? "" : "s"}, ${Math.round(z.levelDb)} dB"><span>${pitchWords(z.note, { cents: false })}</span><i style="--lv:${Math.round(15 + ((z.levelDb - lmin) / Math.max(1, lmax - lmin)) * 85)}%"></i></button>`; }).join("");
  $("fw-lo").textContent = pitchWords(lo, { cents: false }); $("fw-hi").textContent = pitchWords(hi, { cents: false });
  portrait();
  // play surface across its range
  const low = Math.max(24, Math.round(s.range.low)), span = Math.min(24, Math.max(12, Math.round(s.range.high - s.range.low)));
  // two ribbons across the range it was heard in, every semitone a target, held still (a study can't slide yet)
  const all12 = makeSet(0, [...Array(12).keys()], "all"), mid = Math.round((s.range.low + s.range.high) / 2);
  createRibbons($("fw-surface"), {
    ribbons: [
      { name: "Lower", tag: `${pitchWords(low, { cents: false })} up`, set: all12, low: Math.max(low, mid - 12), high: mid, stability: 100 },
      { name: "Upper", tag: `to ${pitchWords(Math.min(low + span, mid + 12), { cents: false })}`, set: all12, low: mid, high: Math.min(low + span, mid + 12), stability: 100 },
    ],
    bend: 0, showStability: false, label: `Play ${s.name}`, onNote: handle,
  });
  // the six controls
  const host = $("fw-knobs");
  host.replaceChildren();
  Object.keys(s.controls).forEach((k, i) => {
    const cell = document.createElement("div");
    host.append(cell);
    createSlider(cell, { min: -1, max: 1, step: 0.01, value: preset.params[k] ?? 0, default: 0, label: k[0].toUpperCase() + k.slice(1), hue: CONTROL_HUES[i % CONTROL_HUES.length],
      ends: CONTROL_ENDS[k] ?? null, bipolar: true,
      format: (v) => (Math.abs(v) < 0.005 ? "as heard" : `${v > 0 ? "+" : "−"}${Math.round(Math.abs(v) * 100)}`),
      onChange: (v) => { preset.params[k] = v; voice?.params({ ...preset.params }); frame.setCurrent({ label: s.name, detail: `${s.zones.length} notes heard`, changed: true }); } });
  });
  // where it comes from
  const open_ = s.route === "open";
  $("fw-route").innerHTML = `<span class="route ${open_ ? "open" : "private"}">${open_ ? "Open" : "Private"}</span> <span class="note">${open_ ? "May go anywhere in the suite and be shared" : "Stays on this device"}</span>`;
  $("fw-licence").textContent = s.licence;
  const titles = [...new Set((s.learnedFrom ?? []).map((f) => f.title))];
  $("fw-from").textContent = `${titles.length} recording${titles.length === 1 ? "" : "s"}, ${s.heard.notes} notes`;
  $("fw-credits").textContent = s.credits?.join(" ") ?? "Made from a probe of the suite's own Clair engine.";
  $("fw-src").innerHTML = titles.map((t) => `<li>${esc(t)}</li>`).join("");
  // what it heard, in its own words
  $("fw-words").innerHTML = (s.words ?? []).map((w) => `<li><b>${esc(w.heard)}</b> ${esc(w.lesson ?? "")}${w.tryIt ? `<br><span class="note">Try it: ${esc(w.tryIt)}</span>` : ""}</li>`).join("");
}

function portrait() {
  const z = study.zones[zone], fl = -60;
  const top = Math.max(...z.harm.filter((v) => v != null));
  $("fw-harm").innerHTML = z.harm.map((v) => `<i style="height:${Math.max(1, ((Math.max(fl, v ?? fl) - fl) / (top - fl)) * 100)}%"></i>`).join("");
  const ntop = Math.max(top, ...z.noise);
  $("fw-noise").innerHTML = z.noise.map((v) => `<i style="height:${Math.max(1, ((Math.max(fl, v) - fl) / (ntop - fl)) * 100)}%"></i>`).join("");
  $("fw-harm-cap").textContent = `Harmonics of ${pitchWords(z.pitch)}, the first 40`;
  for (const b of $("fw-map").querySelectorAll("button")) b.setAttribute("aria-pressed", String(Number(b.dataset.i) === zone));
  for (const t of $("fw-line").querySelectorAll("i")) t.classList.toggle("on", Number(t.dataset.i) === zone);
  const strongest = z.harm.map((v, i) => [v, i + 1]).sort((a, b) => b[0] - a[0]).slice(0, 3).map((x) => x[1]);
  $("fw-portrait-words").textContent = `${pitchWords(z.pitch)}: strongest harmonics ${strongest.join(", ")}.`;
}

// ── sound ─────────────────────────────────────────────────────────────────
async function ensureVoice() {
  if (voice) return voice;
  voice = await openVoice();
  mpe = createMpe(voice);
  voice.load(preset);
  frame.setStatus({ input: "Study file", output: { text: voice.outputWords, on: true }, clock: "Own" });
  return voice;
}
const pending = [];
function handle(ev) {
  if (!mpe) { pending.push(ev); ensureVoice().then(() => { for (const e of pending.splice(0)) e.type === "off" ? setTimeout(() => mpe.off(e.id), 300) : mpe[e.type](e.id, e.pitch, e); }).catch((e) => frame.say(`No sound: ${e.message}`)); return; }
  mpe[ev.type](ev.id, ev.pitch, ev);
}
$("fw-phrase").onclick = async () => {
  await ensureVoice();
  const ns = study.zones.map((z) => z.note).sort((a, b) => a - b), mid = ns[Math.floor(ns.length / 2)];
  const line = [0, 2, 4, 5, 4, 2, 7, 4, 0].map((d) => mid + d);
  voice.schedule(phraseEvents(line.map((pitch, i) => ({ t: i * 0.36, pitch, dur: i === line.length - 1 ? 1.2 : 0.32, velocity: 88 }))));
  frame.say(`Playing a phrase on ${study.name}, around ${pitchWords(mid, { cents: false })}.`);
};
$("fw-soft").onclick = async () => {
  await ensureVoice();
  const p = study.zones[zone].note;
  voice.schedule(phraseEvents([{ t: 0, pitch: p, dur: 0.9, velocity: 30 }, { t: 1.1, pitch: p, dur: 0.9, velocity: 70 }, { t: 2.2, pitch: p, dur: 1.2, velocity: 120 }]));
  frame.say(`${pitchWords(p, { cents: false })} softly, middling, then loudly.`);
};
$("fw-map").addEventListener("click", async (e) => {
  const b = e.target.closest("button[data-i]");
  if (!b) return;
  zone = Number(b.dataset.i); portrait();
  await ensureVoice();
  const z = study.zones[zone];
  voice.schedule(phraseEvents([{ t: 0, pitch: z.note, dur: 0.8, velocity: z.velocity }]));
});
$("fw-map").addEventListener("keydown", (e) => {
  if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
  const bs = [...$("fw-map").querySelectorAll("button")], i = bs.indexOf(document.activeElement);
  if (i < 0) return;
  e.preventDefault();
  bs[Math.max(0, Math.min(bs.length - 1, i + (e.key === "ArrowRight" ? 1 : -1)))].focus();
});
$("fw-cat").addEventListener("click", (e) => { const b = e.target.closest("button[data-file]"); if (b) open(b.dataset.file); });
$("fw-pick").onchange = () => open($("fw-pick").value);

// ── tabs, steps, the lab's placeholders, keeping ──────────────────────────
const tabs = [...document.querySelectorAll(".fw-more [role=tab]")];
function pickTab(t) { for (const x of tabs) { const on = x === t; x.setAttribute("aria-selected", String(on)); x.tabIndex = on ? 0 : -1; $(x.getAttribute("aria-controls")).hidden = !on; } }
tabs.forEach((t, i) => { t.onclick = () => pickTab(t); t.onkeydown = (e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const n = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length]; n.focus(); pickTab(n); } }; });
$("fw-new").onclick = () => { pickTab($("t-make")); $("t-make").focus(); };
const STEPS = [
  `<p>Bring recordings of one instrument, one note per file is best, or probe a synth through MIDI and an audio input.</p><div class="row"><label class="labelled">Recordings <input type="file" accept="audio/*" multiple disabled></label><button type="button" class="btn" disabled>Probe a synth…</button></div><p class="note">Prototype: the steps are laid out; the shipped page does the work.</p>`,
  `<p>Say where the sound comes from before anything else: the licence and the source decide whether the study may be shared (open) or stays on this device (private).</p><div class="row"><label class="labelled">Licence <select disabled><option>CC0-1.0</option></select></label><label class="labelled">Source <input type="text" disabled placeholder="Where you found it"></label></div>`,
  `<p>Fieldwork listens to each note: its harmonics, its noise, how it starts and fades, its vibrato.</p>`,
  `<p>Hear the study beside the recordings, note by note, and see how close it came.</p>`,
  `<p>Save the study in the suite library, export it, or hand it to Menagerie to play.</p>`,
];
const stepBtns = [...$("fw-steps").querySelectorAll("button")];
stepBtns.forEach((b, i) => (b.onclick = () => { stepBtns.forEach((x, j) => (j === i ? x.setAttribute("aria-current", "step") : x.removeAttribute("aria-current"))); $("fw-step").innerHTML = STEPS[i]; }));
$("fw-step").innerHTML = STEPS[0];
$("fw-kids").innerHTML = Array.from({ length: 6 }, (_, i) => `<button type="button" class="btn" disabled>Child ${i + 1}</button>`).join("");
const proto = (t) => () => frame.confirm(`${t} (prototype: nothing is saved).`);
$("fw-save").onclick = () => frame.confirm(`Saved “${study.name}” in the suite library · study · ${study.route} route (prototype: nothing is saved).`, [{ label: "Play it in Menagerie", run: () => frame.say("Prototype: Menagerie would open it as a study sound.") }]);
$("fw-export").onclick = proto(`“${study?.name}.study.json” would be saved`);
$("fw-entries").onclick = proto("Catalogue entries would be saved");
frame.setContinue([
  { label: "Play this study in Menagerie", note: "As a study sound, with its six controls", run: () => ({ text: `Prototype: Menagerie would open ${study.name} as a study sound.` }) },
  { label: "Trace a recording of it", note: "Trace opens on its pitch reference", unavailable: "The recordings it learned from aren't in this browser", run: () => {} },
]);

open(STUDIES[0].file);
