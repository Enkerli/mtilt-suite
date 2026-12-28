// SPDX-License-Identifier: CC0-1.0
// "Write a role", the page: the text is the role. Everything else (menus, buttons, picture, sound) reads or writes it.
import {
  BAR, BEAT, END, CODE_TARGETS, FIRST_ROLE, PARTS, SHIPPED, STEPS, WORDS, canRule, check, codeFile, codeFor, consortLink,
  frames, idFrom, noteName, playRole, roleFromHash, roleText, sentence, why, withField, withKind,
} from "./lesson.js";
import { makePlayer } from "./sound.js";

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const option = (label, value, selected = false) => el("option", { textContent: label, value, selected });
const KEPT = "mtilt.write-a-role.v1";

let role = FIRST_ROLE;       // the last role that could be read: what is playing
let parts = playRole(role);
let before = null;           // the bass before the last change, drawn as outlines
let picked = -1;             // the bass note asked about
let step = 0;
const past = [];             // texts to go back to
const text = $("text");
const bass = () => parts.find((p) => p.id === "bass").notes;

// ── Sound ──
const player = makePlayer({
  beat: BEAT, end: END,
  notes: () => parts.flatMap((p) => (p.id === "bass" ? p.notes.map((n) => ({ ...n, bass: true, loud: 0.3 }))
    : $("others").checked ? p.notes.map((n) => ({ ...n, loud: p.id === "soprano" ? 0.1 : 0.05 })) : [])),
});
async function togglePlay() {
  if (player.playing) player.stop(); else await player.start();
  $("play").textContent = player.playing ? "Stop" : "Play";
  if (player.playing) requestAnimationFrame(movePlayhead); else $("playhead")?.setAttribute("visibility", "hidden");
}
function movePlayhead() {
  const t = player.tick(), line = $("playhead");
  if (t === null || !line) return;
  line.setAttribute("visibility", "visible");
  line.setAttribute("transform", `translate(${x(t)} 0)`);
  bassRects.forEach((r, i) => { const n = bass()[i]; r.classList.toggle("now", !!n && t >= n.startTick && t < n.startTick + n.durationTicks); });
  requestAnimationFrame(movePlayhead);
}

// ── The picture ──
const SVG = "http://www.w3.org/2000/svg";
const LOW = 36, HIGH = 80, ROW = 6, TOP = 26, WIDTH = 1120, HEIGHT = TOP + (HIGH - LOW + 1) * ROW;
const x = (tick) => (tick / END) * WIDTH;
const y = (pitch) => TOP + (HIGH - pitch) * ROW;
let bassRects = [];
function shape(tag, attrs, words) {
  const e = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (words !== undefined) e.textContent = words;
  return e;
}
const noteShape = (n, cls) => shape("rect", { x: x(n.startTick) + 0.5, y: y(n.pitch) - 1, width: Math.max(3, x(n.durationTicks) - 1.5), height: ROW + 2, rx: 2, class: cls });
function draw() {
  const svg = $("roll");
  svg.setAttribute("viewBox", `0 0 ${WIDTH} ${HEIGHT}`);
  svg.replaceChildren();
  for (let t = 0; t < END; t += BEAT) svg.append(shape("line", { x1: x(t), x2: x(t), y1: t % BAR ? TOP : 0, y2: HEIGHT, class: t % BAR ? "beat" : "bar" }));
  for (const f of frames) svg.append(shape("text", { x: x(f.start) + 5, y: 18, class: "chord" }, f.chord.symbol));
  for (const p of parts) if (p.id !== "bass") for (const n of p.notes) svg.append(noteShape(n, p.id === "soprano" ? "melody" : "other"));
  for (const n of before ?? []) svg.append(noteShape(n, "before"));
  bassRects = bass().map((n, i) => {
    const r = noteShape(n, i === picked ? "bass picked" : "bass");
    r.addEventListener("click", () => ask(i));
    svg.append(r);
    return r;
  });
  svg.append(shape("line", { id: "playhead", x1: 0, x2: 0, y1: 0, y2: HEIGHT, class: "playhead", visibility: "hidden" }));
}
function ask(i) {
  picked = i;
  bassRects.forEach((r, k) => r.classList.toggle("picked", k === i));
  const box = $("why");
  if (i < 0 || !bass()[i]) { picked = -1; box.replaceChildren(el("p", { className: "quiet", textContent: "Click a bass note to see why it is there. On a keyboard: go to the picture, then use the left and right arrows." })); return; }
  const w = why(role, bass(), i);
  box.replaceChildren(el("h3", { textContent: w.what }), ...[["When", w.when], ["Which", w.which], ["How long", w.long]].map(([k, v]) => el("p", {}, el("b", { textContent: `${k}. ` }), v)));
}
$("rollbox").addEventListener("keydown", (e) => {
  const n = bass().length, to = { ArrowRight: picked + 1, ArrowLeft: picked < 0 ? n - 1 : picked - 1, Home: 0, End: n - 1, Escape: -1 }[e.key];
  if (to === undefined || !n) return;
  e.preventDefault();
  ask(e.key === "Escape" ? -1 : Math.min(n - 1, Math.max(0, to)));
  const box = $("rollbox"), note = bass()[picked];
  if (note) box.scrollLeft = (x(note.startTick) / WIDTH) * box.scrollWidth - box.clientWidth / 2;
});

// ── The words, as menus that write the text ──
let shownKinds = "";
function words() {
  const kinds = PARTS.map((p) => role[p].kind).join();
  if (kinds !== shownKinds) buildWords();
  shownKinds = kinds;
  // The controls say what the text says, but never change under the hand that is using them.
  for (const c of document.querySelectorAll("[data-field]")) {
    if (c === document.activeElement && c.type === "text") continue;
    const [part, field] = c.dataset.field.split("."), f = WORDS[part].kinds[role[part].kind].fields[field];
    const v = role[part][field] ?? f.fallback;
    if (f.choices && ![...c.options].some((o) => o.value === JSON.stringify(v))) c.append(option(String(v), JSON.stringify(v)));
    c.value = f.choices ? JSON.stringify(v) : Array.isArray(v) ? v.join(" ") : v ?? "";
    const n = c.parentElement.querySelector("output");
    if (n) n.textContent = v;
  }
}
function buildWords() {
  $("words").replaceChildren(...PARTS.map((part) => {
    const kind = el("select", { ariaLabel: WORDS[part].question });
    kind.dataset.kind = part;
    for (const [id, k] of Object.entries(WORDS[part].kinds)) kind.append(option(`${id}: ${k.words}`, id, id === role[part].kind));
    kind.addEventListener("change", () => { write(withKind(role, part, kind.value)); document.querySelector(`[data-kind="${part}"]`).focus(); });
    const box = el("fieldset", {}, el("legend", { textContent: WORDS[part].question }), kind);
    for (const [field, f] of Object.entries(WORDS[part].kinds[role[part].kind].fields)) {
      const c = f.choices ? el("select") : el("input", f.range ? { type: "range", min: f.range[0], max: f.range[1], step: f.range[2] } : { type: "text", spellcheck: false, autocomplete: "off" });
      if (f.choices) for (const [v, w] of f.choices) c.append(option(w, JSON.stringify(v)));
      c.dataset.field = `${part}.${field}`;
      const help = `help-${part}-${field}`;
      c.setAttribute("aria-describedby", help);
      c.addEventListener(f.choices ? "change" : "input", () => {
        const v = f.choices ? JSON.parse(c.value) : f.range ? Number(c.value) : f.list ? c.value.trim().split(/[\s,]+/).filter(Boolean)
          : f.number ? (Number.isFinite(Number(c.value)) && c.value.trim() ? Number(c.value) : c.value) : c.value;
        write(withField(role, part, field, v), `${part}.${field}`);
      });
      box.append(el("label", {}, el("code", { textContent: field }), c, ...(f.range ? [el("output")] : [])), el("p", { id: help, className: "quiet", textContent: `${f.words}.` }));
    }
    return box;
  }));
}

// ── The text ──
let run = null; // consecutive changes from one control are one step back
function remember(from) {
  if (from && from === run) return;
  run = from ?? null;
  if (past.at(-1) !== current) past.push(current);
  if (past.length > 100) past.shift();
}
let current = "";
/** A role from a button or a menu, written out as text. */
function write(next, from) {
  remember(from);
  text.value = roleText(next);
  read();
}
/** The text as it is now: played when it can be read, and otherwise the last one that could goes on playing. */
function read() {
  current = text.value;
  try { localStorage.setItem(KEPT, current); } catch { /* private window */ }
  $("undo").disabled = !past.length;
  const r = check(current), box = $("problems");
  text.setAttribute("aria-invalid", String(!r.ok));
  $("save").disabled = !r.ok;
  if (r.ok) $("use").href = consortLink(r.role); else $("use").removeAttribute("href");
  $("use").setAttribute("aria-disabled", String(!r.ok));
  if (!r.ok) {
    box.replaceChildren(...r.errors.slice(0, 4).map((e) => el("p", {},
      ...(e.field ? [el("code", { textContent: e.field }), " needs "] : []), e.field ? e.message.replace(/^required$/, "to be there") : e.message, ". ",
      ...(e.line ? [el("button", { type: "button", className: "link", textContent: `Go to line ${e.line}`, onclick: () => goTo(e.line) })] : []))),
    el("p", { className: "quiet", textContent: "The last version that worked is still the one playing." }));
    return;
  }
  box.replaceChildren();
  const was = bass();
  role = r.role;
  parts = playRole(role);
  if (JSON.stringify(was) !== JSON.stringify(bass())) { before = was; picked = -1; }
  $("sentence").textContent = sentence(role);
  if (document.activeElement !== $("name")) $("name").value = role.name;
  $("count").textContent = `${bass().length} notes`;
  words(); draw(); ask(picked); showCode();
}
function goTo(line) {
  const lines = text.value.split("\n"), from = lines.slice(0, line - 1).join("\n").length + (line > 1 ? 1 : 0);
  text.focus();
  text.setSelectionRange(from, from + (lines[line - 1]?.length ?? 0));
}
text.addEventListener("input", () => { remember("typing"); read(); });
text.addEventListener("blur", () => { run = null; });
$("undo").addEventListener("click", () => { if (!past.length) return; text.value = past.pop(); run = null; read(); });
$("again").addEventListener("click", () => write(FIRST_ROLE));

// ── The steps ──
function showStep(i, focus) {
  step = i;
  $("steps").replaceChildren(...STEPS.map((s, k) => {
    const b = el("button", { type: "button", textContent: `${k + 1}. ${s.title}`, onclick: () => showStep(k, true) });
    if (k === step) b.setAttribute("aria-current", "step");
    return el("li", {}, b);
  }));
  const s = STEPS[i];
  $("step").replaceChildren(
    el("h2", { id: "step-title", tabIndex: -1, textContent: s.title }),
    ...s.text.map((t) => el("p", { textContent: t })),
    ...(s.tries.length ? [el("div", { className: "row" }, el("span", { className: "quiet", textContent: "Or try:" }),
      ...s.tries.map(([label, fn]) => el("button", { type: "button", textContent: label, onclick: () => write(fn(role)) })))] : []),
    el("div", { className: "row" }, ...(i + 1 < STEPS.length ? [el("button", { type: "button", className: "primary", textContent: `Next: ${STEPS[i + 1].title.toLowerCase()}`, onclick: () => showStep(i + 1, true) })] : [])),
  );
  $("yours").classList.toggle("lit", i === STEPS.length - 1);
  if (focus) $("step-title").focus();
}

// ── Yours ──
for (const r of SHIPPED) $("shipped").append(option(r.name, r.id));
$("shipped").addEventListener("change", (e) => {
  const r = SHIPPED.find((s) => s.id === e.target.value);
  if (r) write({ ...r, id: `my-${r.id}`, name: `My ${r.name}` });
  e.target.value = "";
});
$("name").addEventListener("input", (e) => { if (e.target.value.trim()) write({ ...role, id: idFrom(e.target.value), name: e.target.value }, "name"); });
$("save").addEventListener("click", () => {
  const a = el("a", { href: URL.createObjectURL(new Blob([roleText(role)], { type: "application/json" })), download: `${role.id}.role.json` });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  $("saved").textContent = `Saved ${role.id}.role.json. In Consort, open it with Open, or from Section, More.`;
});
$("play").addEventListener("click", togglePlay);

// ── Take it to code ──
for (const t of CODE_TARGETS) $("code-target").append(option(t.name, t.id));
const codeForm = () => document.querySelector('input[name="code-form"]:checked')?.value ?? "rule";
function showCode() {
  const target = $("code-target").value || CODE_TARGETS[0].id, rule = canRule(role);
  const ruleBox = document.querySelector('input[name="code-form"][value="rule"]');
  ruleBox.disabled = !rule.ok;
  const c = codeFor(role, target, rule.ok ? codeForm() : "notes");
  $("code").value = c.text;
  $("code-how").textContent = CODE_TARGETS.find((t) => t.id === target).how;
  $("code-why").textContent = c.why ?? (c.form === "rule" ? "Consort also places each note in its register and follows the chords: the rule keeps every note on one root, over one chord, so it stays short enough to read." : "");
  $("code-said").textContent = "";
}
$("code-target").addEventListener("change", showCode);
for (const r of document.querySelectorAll('input[name="code-form"]')) r.addEventListener("change", showCode);
$("code-copy").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText($("code").value); $("code-said").textContent = "Copied."; }
  catch { $("code").select(); $("code-said").textContent = "Selected: copy it with your keyboard."; }
});
$("code-save").addEventListener("click", () => {
  const name = codeFile(role, $("code-target").value);
  const a = el("a", { href: URL.createObjectURL(new Blob([$("code").value], { type: "text/plain" })), download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  $("code-said").textContent = `Saved ${name}.`;
});

let kept = null;
try { kept = localStorage.getItem(KEPT); } catch { /* private window */ }
text.value = roleText(FIRST_ROLE);
read();
if (kept && kept !== text.value) { past.push(current); text.value = kept; read(); }
// A role from Consort's "Take it to code": taken once, then the address is cleaned so a reload doesn't take it again.
const handed = roleFromHash(location.hash);
if (handed) {
  write(handed);
  history.replaceState(null, "", location.pathname + location.search);
  requestAnimationFrame(() => $("as-code").scrollIntoView({ block: "start" }));
}
before = null;
draw(); ask(-1); showStep(0);
