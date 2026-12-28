// SPDX-License-Identifier: CC0-1.0
// "Write a role" (docs/ROLES.md): what the lesson knows, without the page. A fixed tune, the words a role can use,
// the check on what was typed (the engine's own), and the reason for each note. The notes come from Consort's engine
// (@enkerli/arrange), so what is heard here is what Consort plays.
import { arrange, applyRoles, framesFromLeadsheet, readRole, degreeOf, SATB, ROLE_LIBRARY, roleAsCode, ruleOf, CODE_TARGETS } from "@enkerli/arrange";
import { degreePc } from "@enkerli/theory";

export const BEAT = 480;
export const BAR = 4 * BEAT;
export const CHORDS = "C F | C G | Am D7 | G G7 | C Am | Dm G7 | C";
const MELODY = [[76, 2], [77, 2], [76, 2], [74, 2], [72, 2], [74, 1], [72, 1], [71, 4], [72, 2], [72, 2], [69, 2], [71, 2], [72, 4]];

export const frames = framesFromLeadsheet(CHORDS);
export const END = frames[frames.length - 1].end;
let at = 0;
const melody = MELODY.map(([pitch, beats]) => { const n = { pitch, startTick: at, durationTicks: beats * BEAT }; at += beats * BEAT; return n; });
const voiced = arrange(melody, frames, { section: SATB });

/** The four parts with the bass playing `role`: [{ id, name, notes }]. */
export function playRole(role) {
  // Under an id of its own, so a role named like one of Consort's is still the one on the page.
  const r = applyRoles(voiced, { bass: "on-the-page" }, { frames, ticksPerBeat: BEAT, beatsPerBar: 4, extra: [{ ...role, id: "on-the-page" }] });
  return r.parts.map((p) => ({ id: p.part.id, name: p.part.name, notes: p.notes }));
}
export const bassOf = (role) => playRole(role).find((p) => p.id === "bass").notes;

// ── The role as text ──

/** Laid out to be read: one line for each of the role's parts. */
export function roleText(role) {
  const value = (v) => (Array.isArray(v) ? `[${v.map(value).join(", ")}]`
    : v && typeof v === "object" ? `{ ${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${value(x)}`).join(", ")} }`
      : JSON.stringify(v));
  return `{\n${Object.entries(role).map(([k, v]) => `  ${JSON.stringify(k)}: ${value(v)}`).join(",\n")}\n}\n`;
}

/** The 1-based line of `text` a path such as $.rhythm.every is on (the nearest thing there, when the field is missing). */
export function lineOf(text, path) {
  let from = 0;
  for (const key of path.replace(/^\$\.?/, "").split(/[.[]/).filter((k) => k && !/^\d+\]$/.test(k))) {
    const i = text.indexOf(JSON.stringify(key), from);
    if (i < 0) break;
    from = i;
  }
  return text.slice(0, from).split("\n").length;
}

/** What was typed: { ok, role }, or { ok: false, errors: [{ field, message, line }] }. */
export function check(text) {
  let x;
  try { x = JSON.parse(text); } catch (e) {
    const position = /position (\d+)/.exec(e.message), line = /line (\d+)/.exec(e.message);
    return { ok: false, errors: [{
      field: "", line: line ? Number(line[1]) : position ? text.slice(0, Number(position[1])).split("\n").length : null,
      message: "This can't be read yet. Look for a missing comma, quote or bracket, there or just before",
    }] };
  }
  const r = readRole(x);
  if (r.ok) return r;
  return { ok: false, errors: r.errors.map((e) => ({ field: e.path.replace(/^\$\.?/, ""), message: e.message, line: lineOf(text, e.path) })) };
}

// ── The words a role can use ──
// Fields: `choices` [value, words] for a menu, `range` [low, high, step] for a slider, `text` for typing (`list`: words
// with spaces between). `start` is what a kind begins with when it is picked. lesson.test.js holds the kinds to the engine's.

const swing = { range: [0.5, 0.8, 0.01], fallback: 0.67, words: "Swing: where an offbeat falls in its beat. 0.5 is straight, 0.67 a triplet swing" };
const degrees = "Degrees of the chord: R is the root, then 2 ♭3 3 4 5 ♯5 6 ♭7 7 9, and 8 for the root an octave up";

export const WORDS = {
  rhythm: {
    question: "When does it play?",
    kinds: {
      beats: { words: "on the beats", start: { every: 1 }, fields: {
        every: { choices: [[0.5, "every half beat"], [1, "every beat"], [2, "every 2 beats"], [4, "every 4 beats"]], fallback: 1, words: "How many beats apart" }, swing } },
      pattern: { words: "in a rhythm you write", start: { upi: "E(3,8)", cycleBeats: 4 }, fields: {
        upi: { text: true, words: "The rhythm. E(3,8) spreads 3 notes evenly over 8 steps; 10010110 writes each step, 1 for a note and 0 for none" },
        cycleBeats: { choices: [[1, "1 beat"], [2, "2 beats"], [4, "4 beats"]], words: "How long the whole rhythm lasts before it comes round" },
        phase: { range: [0, 15, 1], fallback: 0, words: "Start this many steps into the rhythm" } } },
      changes: { words: "when its note changes", start: {}, fields: {} },
      lead: { words: "with the melody", start: {}, fields: {} },
      answer: { words: "answering the melody, where it holds", start: {}, fields: { swing } },
      voiced: { words: "as Consort voiced it", start: {}, fields: {} },
    },
  },
  duration: {
    question: "How long does each note last?",
    kinds: {
      gate: { words: "a share of the time to the next note", start: { fraction: 0.5 }, fields: {
        fraction: { range: [0.05, 1, 0.05], words: "The share: 0.1 is very short, 1 fills it" } } },
      beats: { words: "a fixed length", start: { beats: 0.5 }, fields: {
        beats: { choices: [[0.25, "a quarter of a beat"], [0.5, "half a beat"], [1, "1 beat"], [2, "2 beats"]], words: "The length, never past the next note" } } },
      untilNext: { words: "until the next note", start: {}, fields: {} },
      untilChord: { words: "until the chord changes", start: {}, fields: {} },
      hold: { words: "held while the note stays the same", start: {}, fields: {} },
    },
  },
  pitch: {
    question: "Which notes?",
    kinds: {
      degrees: { words: "degrees of the chord, taking turns", start: { cycle: ["R", "5"] }, fields: {
        cycle: { text: true, list: true, words: degrees } } },
      walk: { words: "walking to the next chord", start: { approach: "chromatic" }, fields: {
        approach: { choices: [["chromatic", "from a half step away"], ["scale", "from the next note of the scale"], ["dominant", "from its fifth"]], fallback: "chromatic", words: "How the last note leads into the next chord" },
        tones: { text: true, list: true, fallback: ["R", "3", "5"], words: `The notes in between. ${degrees}` } } },
      parallel: { words: "moving with the melody", start: { interval: -3, scale: "diatonic" }, fields: {
        interval: { choices: [[-12, "-12"], [-6, "-6"], [-3, "-3"], [0, "0, the same note"], [3, "3"], [6, "6"]], words: "How far from the melody. In the key, -3 is a third below; by half steps, -12 is an octave below. The bass then moves it by octaves to where it can play" },
        scale: { choices: [["diatonic", "in the key"], ["chromatic", "by half steps"]], fallback: "diatonic", words: "What the distance is counted in" } } },
      pcs: { words: "from a set of notes", start: { mask: 1193, relative: "chord" }, fields: {
        mask: { text: true, number: true, words: "The set, as one number: 1 for the root, 2 for a half step up, 4 for the next, doubling each time, all added. 1193 is a minor pentatonic" },
        relative: { choices: [["chord", "the chord's root"], ["tonic", "the key's tonic"], ["absolute", "C"]], fallback: "chord", words: "Where the set is counted from" } } },
      voiced: { words: "the notes Consort voiced", start: {}, fields: {} },
    },
  },
};
export const PARTS = Object.keys(WORDS);

/** `role` with another kind for one of its parts, starting from that kind's own example. */
export const withKind = (role, part, kind) => ({ ...role, [part]: { kind, ...structuredClone(WORDS[part].kinds[kind].start) } });
export const withField = (role, part, field, value) => ({ ...role, [part]: { ...role[part], [field]: value } });

const said = (part, spec, field) => {
  const f = WORDS[part].kinds[spec.kind].fields[field], v = spec[field] ?? f?.fallback;
  return f?.choices?.find(([x]) => x === v)?.[1] ?? (Array.isArray(v) ? v.join(", ") : String(v));
};
const plain = (d) => ({ R: "root", 8: "octave" })[d] ?? d;
/** The role as a sentence. */
export function sentence({ rhythm: r, duration: d, pitch: p }) {
  const when = r.kind === "beats" ? said("rhythm", r, "every") : r.kind === "pattern" ? `in the rhythm ${r.upi}, over ${r.cycleBeats} beat${r.cycleBeats === 1 ? "" : "s"}` : WORDS.rhythm.kinds[r.kind].words;
  const which = p.kind === "degrees" ? (p.cycle.length === 1 ? `always the chord's ${plain(p.cycle[0])}` : `the chord's ${p.cycle.map(plain).join(", then ")}, taking turns`)
    : p.kind === "walk" ? `walking to each new chord ${said("pitch", p, "approach")}` : WORDS.pitch.kinds[p.kind].words;
  const long = d.kind === "gate" ? `for ${Math.round(d.fraction * 100)}% of the time to the next note` : d.kind === "beats" ? `for ${d.beats} beat${d.beats === 1 ? "" : "s"}` : WORDS.duration.kinds[d.kind].words;
  return `The bass plays ${when}: ${which}, each note ${long}.`;
}

// ── Why this note ──

const NAMES = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
export const noteName = (pitch) => NAMES[pitch % 12];
const short = (x) => String(Math.round(x * 100) / 100);
const ordinal = (n) => ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth"][n - 1] ?? `${n}th`;
const frameAt = (tick) => Math.max(0, frames.findIndex((f) => tick >= f.start && tick < f.end));

/** Where a tick is, in words: "bar 2, beat 3", "bar 1, beat 2 and a half". */
export function whereIs(tick) {
  const beat = (tick % BAR) / BEAT, whole = Math.floor(beat + 1e-6), rest = beat - whole;
  return `bar ${Math.floor(tick / BAR) + 1}, beat ${whole + 1}${rest < 0.01 ? "" : Math.abs(rest - 0.5) < 0.01 ? " and a half" : ` and ${short(rest)}`}`;
}

/** Note `i` of the bass, explained from the role: { what, when, which, long }. */
export function why(role, notes, i) {
  const n = notes[i], fi = frameAt(n.startTick), chord = frames[fi].chord;
  const nth = notes.slice(0, i + 1).filter((x) => frameAt(x.startTick) === fi).length;
  const next = notes[i + 1], nextFrame = next ? frameAt(next.startTick) : fi;
  const { rhythm: r, duration: d, pitch: p } = role;
  const degree = degreeOf(n.pitch, chord).degree;
  const own = `${noteName(n.pitch)} is the ${degree} of ${chord.symbol}`;
  let which = `${own}.`;
  if (p.kind === "degrees") {
    const turn = p.cycle[(nth - 1) % p.cycle.length];
    // The engine's word is final: the turn is only given as the reason when it is the note that sounded.
    if (degreePc(turn, chord) === n.pitch % 12) {
      which = p.cycle.length === 1 ? `The role always takes ${turn}, and the ${turn} of ${chord.symbol} is ${noteName(n.pitch)}.`
        : `It is the ${ordinal(nth)} note over ${chord.symbol}, so it is ${turn}'s turn: the ${turn} of ${chord.symbol} is ${noteName(n.pitch)}.`;
    }
  } else if (p.kind === "walk") {
    which = nth === 1 ? `The chord has just changed, so it lands on the root of ${chord.symbol}.`
      : nextFrame !== fi ? `It is the last note before ${frames[nextFrame].chord.symbol}, so it leads there: ${noteName(n.pitch)} goes to ${noteName(next.pitch)}.`
        : `It is on the way: ${own}.`;
  } else if (p.kind === "parallel") which = `It follows the melody's note at the distance you gave. ${own}.`;
  else if (p.kind === "pcs") which = `It is the nearest note of your set to the one Consort voiced. ${own}.`;
  else if (p.kind === "voiced") which = `It is the note Consort chose for the bass here. ${own}.`;
  const beats = n.durationTicks / BEAT;
  return {
    what: `${noteName(n.pitch)}, ${whereIs(n.startTick)}`,
    when: r.kind === "pattern" ? `The rhythm ${r.upi} has a note at this step.` : `The rhythm is “${WORDS.rhythm.kinds[r.kind].words}”${r.kind === "beats" ? `, ${said("rhythm", r, "every")}` : ""}.`,
    which,
    long: `It lasts ${short(beats)} beat${Math.abs(beats - 1) < 0.005 ? "" : "s"}: ${WORDS.duration.kinds[d.kind].words}.`,
  };
}

// ── The steps ──
// Do first, explain after. Each try is one change to the role on the page; nothing is scored, and any order works.

export const FIRST_ROLE = {
  schemaVersion: 1, id: "my-bass", name: "My bass",
  rhythm: { kind: "pattern", upi: "E(3,8)", cycleBeats: 4 },
  duration: { kind: "gate", fraction: 0.5 },
  pitch: { kind: "degrees", cycle: ["R"] },
};
const change = (part, value) => (role) => ({ ...role, [part]: value });

export const STEPS = [
  { title: "Hear it", text: [
    "Press Play. A choir sings a short tune, and the bass does what the text says. That text is a role: when to play, how long, and which notes.",
    "Click any bass note in the picture to ask why it is there.",
  ], tries: [] },
  { title: "Change when it plays", text: [
    "In the text, find E(3,8): 3 notes spread over 8 steps. Change the 3 to a 5 and listen. You don't need to stop the music.",
    "The outlines in the picture are the notes from before your change.",
  ], tries: [
    ["E(5,8)", change("rhythm", { kind: "pattern", upi: "E(5,8)", cycleBeats: 4 })],
    ["Write each step: 10010110", change("rhythm", { kind: "pattern", upi: "10010110", cycleBeats: 4 })],
    ["Every beat", change("rhythm", { kind: "beats", every: 1 })],
  ] },
  { title: "Change which notes", text: [
    "The bass only takes R, the root of each chord. Add a second degree: [\"R\", \"5\"]. They take turns, starting again when the chord changes.",
    "Then let it walk, and click the last note before a chord changes.",
  ], tries: [
    ["Root, then fifth", change("pitch", { kind: "degrees", cycle: ["R", "5"] })],
    ["Up the chord", change("pitch", { kind: "degrees", cycle: ["R", "3", "5", "8"] })],
    ["Walk", (role) => ({ ...role, rhythm: { kind: "beats", every: 1 }, pitch: { kind: "walk", approach: "chromatic" } })],
  ] },
  { title: "Change how long", text: [
    "Same notes, same places, only shorter or longer. Move the share slider under “How long does each note last?” while it plays.",
  ], tries: [
    ["Very short", change("duration", { kind: "gate", fraction: 0.15 })],
    ["Joined up", change("duration", { kind: "untilNext" })],
  ] },
  { title: "Make it yours", text: [
    "Change anything until you like it, or start from one of Consort's own roles and see how it is written.",
    "Give it a name, then save the file, or take it straight to Consort to use with your own tune. A role file is all it takes to add a new way of playing to Consort.",
  ], tries: [] },
];

export const SHIPPED = ROLE_LIBRARY.filter((r) => r.id !== "voiced");

/** A file-friendly id from a name ("Ma basse d'été" → "ma-basse-d-ete"). */
export const idFrom = (name) => name.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "my-role";

/** Consort's address with the role in it (apps/arranger/src/roles.js reads it). */
export const consortLink = (role) => `../arranger/#role=${encodeURIComponent(JSON.stringify(role))}`;

// ── The role as code ──
// The same role in Sonic Pi, Pd, MNodes or Noemi (packages/arrange/src/roles/code.ts): the rule over one chord when the
// role stands on its own, otherwise the notes the bass played here. After the CC0 study "One change in a Consort role".

export { CODE_TARGETS };
/** Whether `role` can be written as a rule: { ok } or { ok: false, why }. */
export const canRule = (role) => ruleOf(role);
/** `role` as code: { form, text, why? }. */
export const codeFor = (role, target, form = "rule") =>
  roleAsCode(role, target, { form, notes: bassOf(role), ticksPerBeat: BEAT, bpm: 100, tune: "the tune in Write a role", chords: CHORDS });
/** A file name for the code: my-bass.rb, my-bass.pd… */
export const codeFile = (role, target) => `${role.id}.${CODE_TARGETS.find((t) => t.id === target)?.file ?? "txt"}`;

/** A role handed over in the address (#role=…, from Consort's "Take it to code"): the role, or null. */
export function roleFromHash(hash) {
  if (!hash?.startsWith("#role=")) return null;
  let text;
  try { text = decodeURIComponent(hash.slice(6)); } catch { return null; }
  const r = check(text);
  return r.ok ? r.role : null;
}
