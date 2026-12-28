/**
 * A role as code a musicker can read and change (docs/ROLES.md, "Roles as code"):
 * Sonic Pi, Pd vanilla, an MNodes Script and Noemi LiveCode.
 *
 * Two forms:
 *  - **the rule**, over one chord: the role's own fields (rhythm, duration, degrees)
 *    turned into a few lines that compute the notes while they play. Only roles that
 *    stand on their own can be written this way: a rhythm of their own (pattern or
 *    beats), a duration from the gaps (gate, beats, until next) and chord degrees.
 *  - **the notes**: what Consort's engine played for a tune, as data, with the role
 *    written above it. Any role can be shown this way, including the ones that
 *    listen to the melody, the voicing or the next chord.
 *
 * Consort also places each note in its register and follows the chords; the rule form
 * keeps every note on the root it is given, over one chord, so the rule stays readable.
 * Adapted from the CC0 study "One change in a Consort role".
 */
import { degreePc, type ChordLike } from "@enkerli/theory";
import { parseUPI } from "@enkerli/upi";
import type { RoleDuration, RoleSpec } from "./schema.js";

export type CodeTarget = "sonic-pi" | "pd" | "mnodes" | "noemi";
export type CodeForm = "rule" | "notes";

export const CODE_TARGETS: readonly { id: CodeTarget; name: string; file: string; how: string }[] = [
  { id: "sonic-pi", name: "Sonic Pi", file: "rb",
    how: "Paste it into a Sonic Pi buffer and press Run. Change a value and Run again: the next pass takes the change." },
  { id: "pd", name: "Pd or plugdata", file: "pd",
    how: "Save it as a .pd file and open it in Pd or plugdata. Click the first message to play; MIDI goes out on channel 1. Click the text box to edit the notes." },
  { id: "mnodes", name: "MNodes", file: "js",
    how: "In MNodes 1.1.6 or later, add a Script, set MIDI Outputs to 1 and paste this. An Event on In 1 plays it; a MIDI note number on In 2 sets the root." },
  { id: "noemi", name: "Noemi", file: "txt",
    how: "In Noemi's LiveCode, paste one line into one state and press Play line. Set Cycle Length as the first lines say." },
];

/** A note as the engine gives it (MelodyNote). */
export interface CodeNote { startTick: number; durationTicks: number; pitch: number; velocity?: number }

export interface RuleAttack { attack: number; beat: number; degree: string; offset: number; length: number; gap: number }

/** The role read as a rule over one chord, everything in beats. */
export interface RuleCell {
  mask: number[];
  cycleBeats: number;
  phase: number;
  chordBeats: number;
  /** Where an attack half a beat into its beat falls: 0.5 is straight. */
  swing: number;
  duration: RoleDuration;
  degrees: string[];
  /** Semitones above the root for each degree of `degrees`, over `chord`. */
  offsets: number[];
  chord: string;
  attacks: RuleAttack[];
}

const C_MAJOR: ChordLike & { symbol: string } = { symbol: "C", rootPc: 0, pcs: [0, 4, 7] };
const EPS = 1e-6;
const mod12 = (n: number) => ((n % 12) + 12) % 12;
const round = (x: number, d = 4) => Math.round(x * 10 ** d) / 10 ** d;

/** How long a note lasts, from the gap to the next attack: the engine's rule (realize.ts durationsOf), in beats. */
export function lengthOf(d: RoleDuration, gap: number): number {
  switch (d.kind) {
    case "gate": return Math.max(1 / 8, gap * d.fraction);
    case "beats": return Math.min(gap, d.beats);
    case "untilNext": return Math.max(1 / 8, gap - 1 / 32);
    default: return gap;
  }
}

/** The rule form of `role` over one chord, or why it can't be written that way. */
export function ruleOf(role: RoleSpec, opts: { chord?: ChordLike & { symbol?: string }; chordBeats?: number; swing?: number } = {}):
  { ok: true; cell: RuleCell } | { ok: false; why: string } {
  const { rhythm: r, duration: d, pitch: p } = role;
  if (r.kind !== "pattern" && r.kind !== "beats")
    return { ok: false, why: r.kind === "lead" || r.kind === "answer"
      ? "This role plays when the melody does, so it needs the melody: the notes below are what it played with this tune."
      : "This role takes its rhythm from the voicing, so the notes below are what it played with this tune." };
  if (d.kind !== "gate" && d.kind !== "beats" && d.kind !== "untilNext")
    return { ok: false, why: "This role's notes last until the chord or the note changes, which depends on the tune: the notes below are what it played." };
  if (p.kind !== "degrees")
    return { ok: false, why: p.kind === "walk" ? "A walking line needs to know the next chord: the notes below are what it played with this tune."
      : p.kind === "parallel" ? "This role follows the melody's notes: the notes below are what it played with this tune."
        : "This role takes its notes from the voicing or a set of notes near it: the notes below are what it played." };
  const chord = opts.chord ?? C_MAJOR;
  const chordBeats = opts.chordBeats ?? 4;
  let mask: number[], cycleBeats: number, phase = 0, swing = 0.5;
  if (r.kind === "pattern") {
    const u = parseUPI(r.upi);
    if (!u.ok || !u.steps.length) return { ok: false, why: `The rhythm ${r.upi} can't be read.` };
    mask = u.steps.map((s: number) => (s ? 1 : 0));
    cycleBeats = r.cycleBeats;
    phase = r.phase ?? 0;
  } else {
    mask = [1];
    cycleBeats = r.every ?? 1;
    swing = r.swing ?? opts.swing ?? 2 / 3;
  }
  const stepBeats = cycleBeats / mask.length;
  const hits: number[] = [];
  for (let k = 0; k * stepBeats < chordBeats - EPS; k++) {
    if (!mask[(k + phase) % mask.length]) continue;
    let beat = k * stepBeats;
    if (Math.abs((beat % 1) - 0.5) < EPS) beat = Math.floor(beat) + swing;
    hits.push(beat);
  }
  if (!hits.length) return { ok: false, why: "This rhythm has no note over one chord." };
  const degrees = [...p.cycle];
  const offsets = degrees.map((g) => (g === "8" ? 12 : mod12(degreePc(g, chord) - chord.rootPc)));
  const attacks = hits.map((beat, i) => {
    const gap = (i + 1 < hits.length ? hits[i + 1]! : hits[0]! + chordBeats) - beat;
    return { attack: i + 1, beat, degree: degrees[i % degrees.length]!, offset: offsets[i % offsets.length]!, length: lengthOf(d, gap), gap };
  });
  return { ok: true, cell: { mask, cycleBeats, phase, chordBeats, swing, duration: d, degrees, offsets, chord: chord.symbol ?? "C", attacks } };
}

export interface CodeOptions {
  form?: CodeForm;
  /** The notes the engine played, for the notes form. */
  notes?: readonly CodeNote[];
  ticksPerBeat?: number;
  bpm?: number;
  /** The root for the rule form (default 36, C2). */
  root?: number;
  chord?: ChordLike & { symbol?: string };
  /** Where the notes came from, for the notes form's comment ("the tune in Write a role"). */
  tune?: string;
  /** The chords of that tune, for the notes form's comment. */
  chords?: string;
}

/** `role` as code for `target`. The rule form falls back to the notes when the role can't be written as a rule. */
export function roleAsCode(role: RoleSpec, target: CodeTarget, opts: CodeOptions = {}): { form: CodeForm; text: string; why?: string } {
  const rule = ruleOf(role, opts.chord ? { chord: opts.chord } : {});
  const form: CodeForm = opts.form === "notes" || !rule.ok ? "notes" : "rule";
  const why = rule.ok ? undefined : rule.why;
  const head = describe(role);
  if (form === "rule" && rule.ok) {
    const c = rule.cell, root = opts.root ?? 36, bpm = opts.bpm ?? 100;
    const text = target === "sonic-pi" ? sonicRule(role, c, root, bpm, head)
      : target === "mnodes" ? mnodesRule(role, c, root, head)
        : target === "pd" ? pdRule(role, c, root, bpm, head)
          : noemiRule(role, c, root, head);
    return { form, text };
  }
  const tpb = opts.ticksPerBeat ?? 480;
  const notes = [...(opts.notes ?? [])].sort((a, b) => a.startTick - b.startTick);
  const events = notes.map((n) => ({ beat: n.startTick / tpb, pitch: n.pitch, length: n.durationTicks / tpb, velocity: n.velocity ?? 90 }));
  const nopts = { bpm: opts.bpm ?? 100, tpb, tune: opts.tune ?? "the tune", chords: opts.chords ?? "", notes };
  const text = target === "sonic-pi" ? sonicNotes(role, events, nopts, head, why)
    : target === "mnodes" ? mnodesNotes(role, events, nopts, head, why)
      : target === "pd" ? pdNotes(role, events, nopts, head, why)
        : noemiNotes(role, notes, nopts, head, why);
  return { form: "notes", text, ...(why ? { why } : {}) };
}

// ── Shared words ──

/** The role's three parts, one line each, as the file writes them. */
function describe(role: RoleSpec): string[] {
  const j = (x: unknown) => JSON.stringify(x);
  return [`rhythm   ${j(role.rhythm)}`, `duration ${j(role.duration)}`, `pitch    ${j(role.pitch)}`];
}
const num = (x: number) => String(round(x));
const fixed1 = (x: number) => (Number.isInteger(x) ? `${x}.0` : num(x));
const DEGREE_WORDS: Record<string, string> = { R: "root", "8": "octave" };

function lengthLine(d: RoleDuration, lang: "rb" | "js"): { setup: string; expr: string } {
  const max = lang === "rb" ? (a: string, b: string) => `[${a}, ${b}].max` : (a: string, b: string) => `Math.max(${a}, ${b})`;
  const min = lang === "rb" ? (a: string, b: string) => `[${a}, ${b}].min` : (a: string, b: string) => `Math.min(${a}, ${b})`;
  switch (d.kind) {
    case "gate": return { setup: `gate = ${num(d.fraction)}`, expr: max("gap * gate", "0.125") };
    case "beats": return { setup: `fixed = ${num(d.beats)}`, expr: min("gap", "fixed") };
    default: return { setup: "", expr: max("gap - 0.03125", "0.125") };
  }
}
const lengthWords = (d: RoleDuration) => d.kind === "gate" ? "share of the time to the next attack"
  : d.kind === "beats" ? "length in beats, never past the next attack" : "the note lasts until the next attack";

// ── Sonic Pi ──

function sonicRule(role: RoleSpec, c: RuleCell, root: number, bpm: number, head: string[]): string {
  const pad = (code: string, words: string) => `  ${code.padEnd(30)}# ${words}`;
  const L = lengthLine(c.duration, "rb");
  const rhythm = role.rhythm.kind === "pattern" ? `rhythm "${role.rhythm.upi}": 1 plays, 0 rests` : `on the beats, every ${num(c.cycleBeats)}`;
  return [
    `# Consort role: ${role.name}  •  MTILT, CC0`,
    ...head.map((h) => `#   ${h}`),
    `# The rule over one ${c.chord} chord of ${c.chordBeats} beats. Change a value and Run again.`,
    `# Consort also picks each note's octave and follows the chords; here every note`,
    `# sits on the root you give. The log shows attack, beat, MIDI pitch and length.`,
    `use_bpm ${bpm}`,
    `live_loop :role do`,
    pad(`mask = [${c.mask.join(", ")}]`, rhythm),
    pad(`cycle_beats = ${fixed1(c.cycleBeats)}`, "the whole mask lasts this long"),
    pad(`phase = ${c.phase}`, "start this many steps into the mask"),
    pad(`chord_beats = ${fixed1(c.chordBeats)}`, "one chord: the degrees start again on each"),
    pad(`swing = ${num(c.swing)}`, "an attack half a beat in falls here (0.5 is straight)"),
    pad(`degrees = [${c.offsets.join(", ")}]`, `${c.degrees.join(" ")} over ${c.chord}, semitones above the root`),
    ...(L.setup ? [pad(L.setup, lengthWords(c.duration))] : [`  # ${lengthWords(c.duration)}`]),
    pad(`root = ${root}`, `try (ring ${root}, ${root + 5}).tick for two chords in turn`),
    ``,
    `  step_beats = cycle_beats / mask.length`,
    `  hits = []`,
    `  k = 0`,
    `  while k * step_beats < chord_beats - 0.0001`,
    `    if mask[(k + phase) % mask.length] == 1`,
    `      at = k * step_beats`,
    `      at = at.floor + swing if ((at % 1) - 0.5).abs < 0.0001`,
    `      hits.push at`,
    `    end`,
    `    k += 1`,
    `  end`,
    `  t_now = 0`,
    `  hits.each_with_index do |at, i|`,
    `    sleep at - t_now`,
    `    t_now = at`,
    `    gap = (i + 1 < hits.length ? hits[i + 1] : hits[0] + chord_beats) - at`,
    `    length = ${L.expr}`,
    `    pitch = root + degrees[i % degrees.length]`,
    `    puts [i + 1, at, pitch, length]`,
    `    synth :tri, note: pitch, attack: 0, sustain: length * 0.9, release: length * 0.1, amp: 0.5`,
    `  end`,
    `  sleep chord_beats - t_now`,
    `end`,
    ``,
  ].join("\n");
}

interface Ev { beat: number; pitch: number; length: number; velocity: number }
interface NotesOpts { bpm: number; tpb: number; tune: string; chords: string; notes: readonly CodeNote[] }

function rows(events: readonly Ev[], perLine: number, open: string, close: string, cell: (e: Ev) => string): string[] {
  const out: string[] = [];
  for (let i = 0; i < events.length; i += perLine) {
    out.push(`  ${events.slice(i, i + perLine).map(cell).join(", ")}${i + perLine < events.length ? "," : ""}`);
  }
  return [open, ...out, close];
}

function notesHead(c: string, role: RoleSpec, o: NotesOpts, head: string[], why?: string): string[] {
  return [
    `${c} Consort role: ${role.name}  •  MTILT, CC0`,
    ...head.map((h) => `${c}   ${h}`),
    `${c} The notes Consort played in this role for ${o.tune}${o.chords ? ` (${o.chords})` : ""}.`,
    ...(why ? [`${c} ${why}`] : []),
  ];
}

function sonicNotes(role: RoleSpec, events: readonly Ev[], o: NotesOpts, head: string[], why?: string): string {
  return [
    ...notesHead("#", role, o, head, why),
    `# Each row: beat, MIDI pitch, length in beats, velocity. Change one and Run again.`,
    `use_bpm ${o.bpm}`,
    ...rows(events, 4, "notes = [", "]", (e) => `[${num(e.beat)}, ${e.pitch}, ${num(e.length)}, ${e.velocity}]`),
    `t_now = 0`,
    `notes.each do |at, pitch, length, velocity|`,
    `  sleep at - t_now`,
    `  t_now = at`,
    `  synth :tri, note: pitch, attack: 0, sustain: length * 0.9, release: length * 0.1, amp: velocity / 200.0`,
    `end`,
    ``,
  ].join("\n");
}

// ── MNodes ──

function mnodesRule(role: RoleSpec, c: RuleCell, root: number, head: string[]): string {
  const L = lengthLine(c.duration, "js");
  const offsets = Object.fromEntries(c.degrees.map((g, i) => [g, c.offsets[i]]));
  return [
    `// Consort role: ${role.name}  •  MTILT, CC0. MNodes 1.1.6+ Script: set MIDI Outputs to 1, no Tick needed.`,
    ...head.map((h) => `//   ${h}`),
    `// In 1 plays one ${c.chordBeats}-beat cell over one ${c.chord} chord. In 2 takes a MIDI root note.`,
    `// Out 1 gives the whole plan before it sounds. Consort also picks octaves and follows the chords.`,
    `const mask = [${c.mask.join(", ")}];   // ${role.rhythm.kind === "pattern" ? `rhythm "${role.rhythm.upi}"` : `every ${num(c.cycleBeats)} beat${c.cycleBeats === 1 ? "" : "s"}`}`,
    `const cycleBeats = ${num(c.cycleBeats)};`,
    `const phase = ${c.phase};`,
    `const chordBeats = ${c.chordBeats};`,
    `const swing = ${num(c.swing)};   // where an attack half a beat in falls; 0.5 is straight`,
    `const degrees = ${JSON.stringify(c.degrees)};`,
    `const offsets = ${JSON.stringify(offsets)};   // semitones above the root, over ${c.chord}`,
    ...(L.setup ? [`const ${L.setup};   // ${lengthWords(c.duration)}`] : [`// ${lengthWords(c.duration)}`]),
    `let root = ${root};`,
    `let busyUntil = -1;`,
    ``,
    `function plan(base) {`,
    `  const stepBeats = cycleBeats / mask.length;`,
    `  const hits = [];`,
    `  for (let k = 0; k * stepBeats < chordBeats - 1e-6; k++) {`,
    `    if (!mask[(k + phase) % mask.length]) continue;`,
    `    let beat = k * stepBeats;`,
    `    if (Math.abs((beat % 1) - 0.5) < 1e-6) beat = Math.floor(beat) + swing;`,
    `    hits.push(beat);`,
    `  }`,
    `  return hits.map((beat, i) => {`,
    `    const gap = (i + 1 < hits.length ? hits[i + 1] : hits[0] + chordBeats) - beat;`,
    `    const degree = degrees[i % degrees.length];`,
    `    const midi = Math.min(127, Math.max(0, base + offsets[degree]));`,
    `    return { attack: i + 1, beat, degree, midi, length: ${L.expr} };`,
    `  });`,
    `}`,
    ``,
    `function onInput(n, value) {`,
    `  if (n === 2) { if (Number.isInteger(value) && value >= 0 && value <= 127) root = value; return; }`,
    `  if (n !== 1 || value === false || value === 0 || now() < busyUntil) return;`,
    `  const events = plan(root);`,
    `  const seconds = 60 / (transport().bpm || 100);`,
    `  const start = now() + 0.06;`,
    `  busyUntil = start + chordBeats * seconds - 0.06;`,
    `  out(1, events);`,
    `  print(events);`,
    `  for (const e of events) note(1, e.midi, 90, e.length * seconds, { at: start + e.beat * seconds });`,
    `}`,
    ``,
  ].join("\n");
}

function mnodesNotes(role: RoleSpec, events: readonly Ev[], o: NotesOpts, head: string[], why?: string): string {
  const total = events.reduce((m, e) => Math.max(m, e.beat + e.length), 0);
  return [
    `// MNodes 1.1.6+ Script: set MIDI Outputs to 1, no Tick needed. In 1 plays the notes once.`,
    ...notesHead("//", role, o, head, why),
    `// Each row: beat, MIDI pitch, length in beats, velocity.`,
    ...rows(events, 4, "const notes = [", "];", (e) => `[${num(e.beat)}, ${e.pitch}, ${num(e.length)}, ${e.velocity}]`),
    `const totalBeats = ${num(total)};`,
    `let busyUntil = -1;`,
    ``,
    `function onInput(n, value) {`,
    `  if (n !== 1 || value === false || value === 0 || now() < busyUntil) return;`,
    `  const seconds = 60 / (transport().bpm || 100);`,
    `  const start = now() + 0.06;`,
    `  busyUntil = start + totalBeats * seconds;`,
    `  out(1, notes.length);`,
    `  for (const [beat, midi, length, velocity] of notes) note(1, midi, velocity, length * seconds, { at: start + beat * seconds });`,
    `}`,
    ``,
  ].join("\n");
}

// ── Pd ──

/** Text for a Pd box: commas, semicolons and dollars escaped. */
const pdEsc = (s: string) => s.replace(/\\/g, "").replace(/\$/g, "\\$").replace(/,/g, " \\,").replace(/;/g, " \\;");

/** One self-contained patch: the notes as lines of a text, played by text sequence, looping if asked. */
function pdPatch(title: string, comments: string[], lines: number[][], tailMs: number): string {
  const data = lines.map((l) => `${l.join(" ")} \\;`).join(" ");
  const y0 = 40 + comments.length * 22;
  const objs = [
    `#X text 20 14 ${pdEsc(title)};`,
    ...comments.map((t, i) => `#X text 20 ${40 + i * 22} ${pdEsc(t)};`),
  ];
  const base = objs.length;
  objs.push(
    `#X obj 20 ${y0 + 10} text define -k \\$0-notes;`,
    `#A set ${data};`,
    `#X msg 20 ${y0 + 50} line 0 \\, auto;`,
    `#X msg 150 ${y0 + 50} stop;`,
    `#X obj 20 ${y0 + 95} text sequence \\$0-notes -w 1;`,
    `#X obj 20 ${y0 + 140} makenote 90 250;`,
    `#X obj 20 ${y0 + 180} noteout 1;`,
    `#X obj 300 ${y0 + 140} spigot 0;`,
    `#X obj 300 ${y0 + 180} delay ${Math.max(0, Math.round(tailMs))};`,
    `#X msg 300 ${y0 + 95} 1;`,
    `#X msg 340 ${y0 + 95} 0;`,
    `#X text 300 ${y0 + 60} loop: on and off;`,
    `#X text 20 ${y0 + 220} ${pdEsc("Each line of the text: wait in ms since the last note, MIDI pitch, velocity, length in ms. Click the text box to edit it.")};`,
  );
  // Indices: the "#A" line belongs to the text define and has no index of its own.
  const define = base, play = base + 1, stop = base + 2, seq = base + 3, make = base + 4, out = base + 5,
    gate = base + 6, delay = base + 7, on = base + 8, off = base + 9;
  void define;
  const connects = [
    [play, 0, seq, 0], [stop, 0, seq, 0], [stop, 0, delay, 0], [seq, 0, make, 0], [make, 0, out, 0], [make, 1, out, 1],
    [seq, 2, gate, 0], [gate, 0, delay, 0], [delay, 0, play, 0], [on, 0, gate, 1], [off, 0, gate, 1],
  ].map(([a, o, b, i]) => `#X connect ${a} ${o} ${b} ${i};`);
  return [`#N canvas 60 60 760 ${y0 + 270} 12;`, ...objs, ...connects, ""].join("\n");
}

function pdLines(events: readonly Ev[], msPerBeat: number): number[][] {
  let last = 0;
  return events.map((e) => {
    const at = Math.round(e.beat * msPerBeat);
    const l = [at - last, e.pitch, e.velocity, Math.max(1, Math.round(e.length * msPerBeat))];
    last = at;
    return l;
  });
}

function pdRule(role: RoleSpec, c: RuleCell, root: number, bpm: number, head: string[]): string {
  const ms = 60000 / bpm;
  const events = c.attacks.map((a) => ({ beat: a.beat, pitch: root + a.offset, length: a.length, velocity: 90 }));
  const tail = (c.chordBeats - c.attacks[c.attacks.length - 1]!.beat) * ms;
  return pdPatch(`CONSORT ROLE / ${role.name} / PD VANILLA`, [
    ...head,
    `One ${c.chordBeats}-beat cell over ${c.chord} at ${bpm} BPM, root MIDI ${root}. Degrees ${c.degrees.join(" ")} are ${c.offsets.join(" ")} semitones up.`,
    `Click 1 for loop, then the first message. Consort also picks octaves and follows the chords.`,
  ], pdLines(events, ms), tail);
}

function pdNotes(role: RoleSpec, events: readonly Ev[], o: NotesOpts, head: string[], why?: string): string {
  const ms = 60000 / o.bpm;
  const lastEv = events[events.length - 1];
  const end = events.reduce((m, e) => Math.max(m, e.beat + e.length), 0);
  return pdPatch(`CONSORT ROLE / ${role.name} / PD VANILLA`, [
    ...head,
    `The notes Consort played for ${o.tune} at ${o.bpm} BPM${o.chords ? `: ${o.chords}` : ""}.`,
    ...(why ? [why] : []),
  ], pdLines(events, ms), lastEv ? (end - lastEv.beat) * ms : 0);
}

// ── Noemi ──

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));

interface Seg { start: number; len: number; pitch: number }

/** One LiveCode line: each note `pitch@w` then a rest `~@w`, weights in the smallest unit that fits. */
export function noemiLine(segs: readonly Seg[], cycle: number): string {
  const parts: [string, number][] = [];
  let at = 0;
  segs.forEach((s, i) => {
    const next = i + 1 < segs.length ? segs[i + 1]!.start : cycle;
    if (s.start > at) parts.push(["~", s.start - at]);
    const len = Math.max(1, Math.min(s.len, next - s.start));
    parts.push([String(s.pitch), len]);
    if (next - s.start - len > 0) parts.push(["~", next - s.start - len]);
    at = next;
  });
  if (!segs.length) parts.push(["~", cycle]);
  const unit = parts.reduce((g, [, w]) => gcd(g, w), 0) || 1;
  return parts.map(([x, w]) => (w === unit ? x : `${x}@${w / unit}`)).join(" ");
}

function noemiRule(role: RoleSpec, c: RuleCell, root: number, head: string[]): string {
  const T = 960; // ticks per beat, for exact weights
  const segs = c.attacks.map((a) => ({ start: Math.round(a.beat * T), len: Math.round(a.length * T), pitch: root + a.offset }));
  return [
    `NOEMI  /  LIVE CODE     Consort role: ${role.name}  •  MTILT, CC0`,
    ...head.map((h) => `  ${h}`),
    `Set Cycle Length to ${c.chordBeats} beats, Transpose 0, Swing 0, Speed 1:1. Paste the line into a LiveCode state and press Play line.`,
    `One cell over ${c.chord}, root MIDI ${root}: degrees ${c.degrees.map((g) => DEGREE_WORDS[g] ?? g).join(", ")} taking turns.`,
    `Each note shares its weight with the rest after it, so the two add up to the time to the next attack.`,
    ``,
    noemiLine(segs, c.chordBeats * T),
    ``,
    `Consort also picks each note's octave and follows the chords. To hear another chord, transpose the line.`,
    ``,
  ].join("\n");
}

function noemiNotes(role: RoleSpec, notes: readonly CodeNote[], o: NotesOpts, head: string[], why?: string): string {
  const bar = 4 * o.tpb;
  const end = notes.reduce((m, n) => Math.max(m, n.startTick + n.durationTicks), 0);
  const bars = Math.max(1, Math.ceil(end / bar));
  const lines: string[] = [];
  let held = false;
  for (let b = 0; b < bars; b++) {
    const inBar = notes.filter((n) => n.startTick >= b * bar && n.startTick < (b + 1) * bar)
      .map((n) => ({ start: n.startTick - b * bar, len: Math.min(n.durationTicks, (b + 1) * bar - n.startTick), pitch: n.pitch }));
    if (notes.some((n) => n.startTick >= b * bar && n.startTick < (b + 1) * bar && n.startTick + n.durationTicks > (b + 1) * bar + 1)) held = true;
    lines.push(`${String(b + 1).padStart(2)}   ${noemiLine(inBar, bar)}`);
  }
  return [
    `NOEMI  /  LIVE CODE     Consort role: ${role.name}  •  MTILT, CC0`,
    ...head.map((h) => `  ${h}`),
    `The notes Consort played for ${o.tune}${o.chords ? ` (${o.chords})` : ""}, one line per bar.`,
    ...(why ? [why] : []),
    `Set Cycle Length to 4 beats, Transpose 0, Swing 0, Speed 1:1. Paste each line, without its bar number, into a LiveCode state, and switch states at each bar.`,
    ...(held ? [`A note held over a bar line stops at the bar line here.`] : []),
    ``,
    ...lines,
    ``,
  ].join("\n");
}
