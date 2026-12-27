// SPDX-License-Identifier: CC0-1.0
/**
 * MIDIcurator, a first layout sketch on the shared frame (design/from-scratch/README.md, "MIDIcurator"). Not a
 * rebuild: the real piece (apps/MIDIcurator) keeps its piano roll, chord finder, player, library and generators.
 * This page shows where each would sit and which shared parts replace its own:
 *  - the clip that is open in a title pill, stepped with ‹ ›, the dot once it differs from what was saved;
 *  - the suite's transport (createTransport: reverse, ping-pong, forward) in place of its own ▶ ❚❚ ■;
 *  - Vane's slider with steppers (shared/slider.js) in place of its five knobs and its number boxes;
 *  - segmented strips and tabs in place of rows of small buttons; the library as list rows.
 * The clip is made up and nothing sounds.
 */
import { mountPluginFrame } from "../../../packages/ui/components/plugin-frame.js";
import { createTransport, bindPlayKey } from "../../../packages/ui/components/transport.js";
import { initialPlayState, playReducer, isPlaying, travelToBeat } from "../../../packages/ui/playback.js";
import { createSlider } from "../shared/slider.js";

const $ = (id) => document.getElementById(id);
const css = (v) => getComputedStyle(document.querySelector(".fs") ?? document.documentElement).getPropertyValue(v).trim() || "#888";
const frame = mountPluginFrame({ app: "midicurator", name: "MIDIcurator", kind: "MIDI clips", idle: "Open a clip, play it, then make variants or a groove from it." });

// ── a made-up library ────────────────────────────────────────────────────
const NAMES = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
const pw = (m) => `${NAMES[((m % 12) + 12) % 12]}${Math.floor(m / 12) - 1}`;
function comp(chords) { // four bars of comping: a voicing on 1 and the and of 2, a bass note on each beat
  const notes = [];
  chords.forEach(([, root, tones], bar) => {
    const b0 = bar * 4;
    for (const t of [0, 1.5]) for (const iv of tones) notes.push({ start: b0 + t, len: t ? 2 : 1.2, pitch: 60 + ((root + iv) % 12), vel: t ? 70 : 92 });
    for (let k = 0; k < 4; k++) notes.push({ start: b0 + k, len: 0.9, pitch: 36 + root + (k === 2 ? 7 : 0), vel: 84 });
  });
  return notes;
}
const CLIPS = [
  { name: "ii–V–I in C, comping", kind: "Clip · from the samples", bpm: 112, tags: ["comping", "jazz"], chords: [["Dm7", 2, [3, 5, 10]], ["G7", 7, [4, 10, 14]], ["Cmaj7", 0, [4, 7, 11]], ["Cmaj7", 0, [4, 7, 11]]] },
  { name: "Minor vamp", kind: "Clip · imported", bpm: 96, tags: ["vamp"], chords: [["Am7", 9, [3, 7, 10]], ["D7", 2, [4, 10, 14]], ["Am7", 9, [3, 7, 10]], ["E7", 4, [4, 10, 13]]] },
  { name: "Bossa turnaround", kind: "Clip · a GloriArp take", bpm: 128, tags: ["bossa", "take"], chords: [["Cmaj7", 0, [4, 7, 11]], ["A7", 9, [4, 10, 13]], ["Dm7", 2, [3, 5, 10]], ["G7", 7, [4, 10, 14]]] },
].map((c) => ({ ...c, notes: comp(c.chords), beats: 16 }));
let ci = 0, clip = CLIPS[0], changed = false, zoom = 1;

// ── the clip that is open ────────────────────────────────────────────────
function open(i) {
  ci = (i + CLIPS.length) % CLIPS.length; clip = CLIPS[ci]; changed = false;
  $("mc-name").textContent = clip.name; $("mc-kind").textContent = clip.kind; $("mc-dot").hidden = true;
  $("mc-facts").textContent = `${clip.beats / 4} bars · ${clip.bpm} BPM · ${clip.notes.length} notes`;
  $("mc-prev").disabled = false; $("mc-next").disabled = false;
  frame.setCurrent({ label: clip.name, detail: `${clip.beats / 4} bars`, changed: false });
  drawChords(); draw(); list(); tags();
  stopPlay();
}
$("mc-prev").onclick = () => open(ci - 1);
$("mc-next").onclick = () => open(ci + 1);
function markChanged(what) { changed = true; $("mc-dot").hidden = false; frame.setCurrent({ label: clip.name, detail: `${clip.beats / 4} bars`, changed: true }); if (what) frame.say(what); }

// ── piano roll and chord bar ─────────────────────────────────────────────
const cv = $("mc-canvas");
let head = null;
function draw() {
  const dpr = devicePixelRatio || 1, w = cv.clientWidth || 700, h = cv.clientHeight || 260;
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.fillStyle = css("--es-bg-sunken"); g.fillRect(0, 0, w, h);
  const ps = clip.notes.map((n) => n.pitch), lo = Math.min(...ps) - 2, hi = Math.max(...ps) + 2;
  const span = clip.beats / zoom, X = (b) => (b / span) * w, Y = (p) => h - ((p - lo + 0.5) / (hi - lo + 1)) * h, rowH = h / (hi - lo + 1);
  for (let p = lo; p <= hi; p++) if ([1, 3, 6, 8, 10].includes(((p % 12) + 12) % 12)) { g.fillStyle = css("--es-border-soft"); g.fillRect(0, Y(p) - rowH / 2, w, rowH); }
  g.font = `500 12px ${css("--es-font-mono")}`;
  for (let b = 0; b <= span; b++) { g.strokeStyle = b % 4 ? css("--es-border") : css("--es-border-strong"); g.lineWidth = b % 4 ? 1 : 1.5; g.beginPath(); g.moveTo(Math.round(X(b)) + 0.5, 0); g.lineTo(Math.round(X(b)) + 0.5, h); g.stroke(); }
  for (let p = lo; p <= hi; p++) if (p % 12 === 0) { g.fillStyle = css("--es-fg-muted"); g.fillText(pw(p), 4, Y(p) + 4); }
  for (const n of clip.notes) {
    if (n.start > span) continue;
    g.fillStyle = css("--es-fg-2"); g.globalAlpha = 0.45 + (n.vel / 127) * 0.55;
    g.fillRect(X(n.start) + 1, Y(n.pitch) - rowH / 2 + 1, Math.max(3, X(n.len) - 2), Math.max(3, rowH - 2));
  }
  g.globalAlpha = 1;
  if (head != null) { g.strokeStyle = css("--es-fg"); g.lineWidth = 2; g.beginPath(); g.moveTo(X(head), 0); g.lineTo(X(head), h); g.stroke(); }
}
function drawChords(active = -1) {
  $("mc-chords").innerHTML = clip.chords.map(([name], k) => `<button type="button" data-k="${k}" aria-label="Bar ${k + 1}: ${name}"${k === active ? ' aria-current="true"' : ""}>${name}<small>bar ${k + 1}</small></button>`).join("");
  $("mc-chords").querySelectorAll("button").forEach((b) => (b.onclick = () => frame.say(`Bar ${Number(b.dataset.k) + 1}: ${clip.chords[b.dataset.k][0]}. In the real piece this opens the chord inspector.`)));
}
$("mc-zin").onclick = () => { zoom = Math.min(4, zoom * 2); draw(); };
$("mc-zout").onclick = () => { zoom = Math.max(1, zoom / 2); draw(); };
addEventListener("resize", () => draw());

// ── the suite's transport ────────────────────────────────────────────────
let direction = "forward", pstate = initialPlayState(), t0 = 0, raf = 0;
const transport = createTransport($("mc-transport"), {
  directions: ["reverse", "pingpong", "forward"], direction, state: pstate, loop: null, clock: null, label: "Play the clip",
  onDirection: (d) => { direction = d; transport.update({ direction }); },
  onToggle: () => (isPlaying(pstate) ? stopPlay() : startPlay()),
});
function setPlaying(on) { if (isPlaying(pstate) !== on) { pstate = playReducer(pstate, { type: "toggle" }); transport.update({ state: pstate }); } }
function startPlay() {
  setPlaying(true); t0 = performance.now();
  const step = () => {
    const travel = ((performance.now() - t0) / 60000) * clip.bpm;
    head = travelToBeat(travel, clip.beats, direction);
    $("mc-read").textContent = `Bar ${Math.floor(head / 4) + 1}, beat ${Math.floor(head % 4) + 1}`;
    drawChords(Math.floor(head / 4)); draw();
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
}
function stopPlay() { cancelAnimationFrame(raf); setPlaying(false); head = null; draw(); drawChords(); }
bindPlayKey(() => (isPlaying(pstate) ? stopPlay() : startPlay()));

// ── variants, groove, tags ───────────────────────────────────────────────
const pct = (v) => `${Math.round(v * 100)} %`;
createSlider($("mc-var-sliders"), { label: "Density", min: 0.25, max: 2, step: 0.05, value: 1, default: 1, hue: "var(--ink-vel)", ends: ["sparser", "denser"], format: (v) => `×${(Math.round(v * 100) / 100).toString()}`, onChange: () => markChanged() });
const vs2 = document.createElement("div"); $("mc-var-sliders").append(vs2);
createSlider(vs2, { label: "Intensity", min: 0, max: 1, step: 0.01, value: 0.5, default: 0.5, hue: "var(--ink-pressure)", ends: ["softer", "harder"], format: pct, onChange: () => markChanged() });
const MORPH = [["Notes", "--ink-vel", "steady", "re-rolled"], ["Pocket", "--ink-pressure", "tight", "loose"], ["Rests", "--ink-expr", "as written", "re-rolled"], ["Accents", "--ink-bend", "as written", "re-rolled"], ["Slide", "--ink-slide", "never", "always"]];
for (const [label, hue, lo, hi] of MORPH) {
  const h = document.createElement("div"); $("mc-morph").append(h);
  createSlider(h, { label, min: 0, max: 1, step: 0.01, value: 0, default: 0, hue: `var(${hue})`, ends: [lo, hi], format: pct });
}
const gl = document.createElement("div"); $("mc-morph").append(gl);
createSlider(gl, { label: "Glide", min: 0, max: 2000, step: 10, value: 120, default: 120, hue: "var(--ink-slide)", ends: ["instant", "slow"], format: (v) => `${Math.round(v)} ms` });
$("mc-make").onclick = () => { const fam = document.querySelector('input[name="fam"]:checked').value === "family"; frame.confirm(fam ? `Made five variants of ${clip.name}, ×¼ to ×1½ (sketch: nothing saved).` : `Made a variant of ${clip.name} (sketch: nothing saved).`, [{ label: "Undo", run: () => frame.say("Sketch: nothing to undo.") }]); };
$("mc-export").onclick = () => frame.say("Sketch: the real piece downloads the clip as MIDI here.");
$("mc-groove").onclick = () => frame.confirm(`Made a ${$("mc-style").value.toLowerCase()} groove over ${$("mc-prog").value.trim()} (sketch: nothing saved).`);
function tags() {
  $("mc-tags").innerHTML = clip.tags.map((t) => `<button type="button" class="chip" aria-label="Show clips tagged ${t}">${t}</button>`).join("") || '<p class="note">No tags yet.</p>';
}
$("mc-newtag").onkeydown = (e) => { if (e.key === "Enter" && e.target.value.trim()) { clip.tags.push(e.target.value.trim()); e.target.value = ""; tags(); markChanged("Tag added."); } };
const tabs = [...document.querySelectorAll(".mc-work .tab")];
tabs.forEach((t, i) => {
  t.onclick = () => { tabs.forEach((u) => { const on = u === t; u.setAttribute("aria-selected", String(on)); u.tabIndex = on ? 0 : -1; $(u.getAttribute("aria-controls")).hidden = !on; }); };
  t.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); n.click(); };
});

// ── library ──────────────────────────────────────────────────────────────
function list() {
  const q = $("mc-search").value.trim().toLowerCase();
  const shown = CLIPS.map((c, i) => [c, i]).filter(([c]) => !q || c.name.toLowerCase().includes(q) || c.tags.some((t) => t.includes(q)));
  $("mc-count").textContent = `${shown.length} of ${CLIPS.length}`;
  $("mc-list").innerHTML = shown.map(([c, i]) => `<button type="button" class="list-row" data-i="${i}"${i === ci ? ' aria-current="true"' : ""}><span><b>${c.name}</b><small>${c.chords.map((x) => x[0]).join(" · ")} · ${c.bpm} BPM</small></span></button>`).join("") || '<p class="empty">No clip matches. Import MIDI files, or clear the search.</p>';
  const rows = [...$("mc-list").querySelectorAll("button")];
  rows.forEach((b, k) => {
    b.onclick = () => open(Number(b.dataset.i));
    b.onkeydown = (e) => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); rows[(k + d + rows.length) % rows.length]?.focus(); };
  });
}
$("mc-search").oninput = list;
$("mc-import").onclick = () => frame.say("Sketch: the real piece opens a file picker for .mid files, or takes them dropped anywhere on the page.");

open(0);
