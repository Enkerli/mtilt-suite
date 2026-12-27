// Practise with a partner, on the page (the pure part is practice.mjs; why it looks the way it does is
// docs/PRACTICE.md). It is the suite piece Practice (since 2026-12-24; it began inside the Take Player): its
// plugin and app (plugins/practice-dpf/page/main.mjs: notes coming in from the host or the app's MIDI inputs)
// and its browser page (apps/practice: Web MIDI where the browser has it). The computer keyboard plays too.
//
// Two ways to play:
//   Along with the line   the line loops; after each pass what was played sits beside it on the grid
//   Exchange phrases      Motifs Exchange's conversation: a count-in, the call, your turn, the reply. Keep
//                         trading makes the reply the next call. Silence ends an exchange, and keeps nothing.
// Nothing is scored. Colours, not grades: the call or line in green, your part in ochre, the reply in purple
// (the player's own --vp-note, --vp-cc and --vp-note2, so they follow light and dark). Hints are one possible
// hearing of the differences, and can be hidden. The guides (Beat, Chord scale) shape what is heard back and
// the reply, never what was played, which is kept as played.
//
// The clock is the page's audio clock (AudioContext.currentTime). A note coming in is placed on it from its own
// time stamp (performance clock), less the output latency, since the musicker plays to what they hear.
import {
  starterLine, STARTERS, lineFromTake, loopBeats, comparePass, nextHint, adoptions, adopt, keepNote,
  answer, placeOf, practiceSmf, roleOf, ROLES, parseChart, simpleCall, rhythmCall, hearings, nameOf,
  emptyFeel, teachFeel, loadFeel, describeFeel, guide, expressFeel,
  takeBarCount, relayCells, relayBar, closestTake, borrowEnding, guideChords, vocabularyEntry, fromVocabulary, readVocabulary, mergeVocabulary, vocabularyJson,
  chordAt, parseChord, nearestIn, chordScale, spell, prefersFlats,
} from "./practice.mjs";
import { parseUPI } from "../../packages/upi/src/index.js";
import { GLYPHS, STAFF_SPACE, STEM, ENGRAVING } from "./staff-glyphs.mjs";

const STEPS = [["0.25", "sixteenths"], ["0.3333333333", "triplet eighths"], ["0.5", "eighths"]];
const KEYS = "awsedftgyhujkolp;";   // the computer keyboard, from C: white keys on the home row, black above
const PHASE = { count: "Count in", call: "Listen", turn: "Your turn", reply: "Reply" };

function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") e.className = v; else if (k === "text") e.textContent = v;
    else if (v === true) e.setAttribute(k, ""); else if (v !== false && v != null) e.setAttribute(k, v);
  }
  for (const c of kids) if (c != null) e.append(c);
  return e;
}

/** The panel's styles, once per page (the lab page's .lab rules give the buttons and fields their look). */
function addStyles() {
  if (document.getElementById("pr-styles")) return;
  const s = el("style", { id: "pr-styles" });
  s.textContent = `
.pr { background: var(--raised); border: 1px solid var(--border); border-radius: 12px; padding: 12px 14px; margin: 14px 0; }
.pr h2 { margin-top: 2px; }
.pr .row { display: flex; flex-wrap: wrap; gap: 8px 14px; align-items: center; margin: 8px 0; }
.pr fieldset { border: 0; margin: 0; padding: 0; display: inline-flex; flex-wrap: wrap; gap: 6px 12px; align-items: center; }
.pr legend { float: left; margin-right: 6px; font-size: 13px; color: var(--ink2); }
.pr label { font-size: 13px; color: var(--ink2); display: inline-flex; gap: 6px; align-items: center; }
.pr input[type=range] { width: 140px; accent-color: var(--accent); }
.pr input[type=checkbox], .pr input[type=radio] { width: 18px; height: 18px; accent-color: var(--accent); }
.pr input[type=number] { font: inherit; width: 5.5ch; min-height: 36px; padding: 4px 8px; border-radius: 8px; border: 1px solid var(--border-strong); background: var(--bg); color: var(--ink); }
.pr input[type=text] { font: inherit; min-height: 36px; padding: 4px 10px; border-radius: 8px; border: 1px solid var(--border-strong); background: var(--bg); color: var(--ink); }
.pr output { font: 600 14px var(--mono); color: var(--ink); min-width: 3.5ch; }
.pr-iso, .pr-staff { width: 100%; display: block; margin-top: 8px; border-radius: 10px; background: var(--vp-plot); border: 1px solid var(--border); }
.pr-views { display: flex; gap: 8px; align-items: flex-start; } .pr-views > .pr-grid { flex: 1 1 auto; min-width: 0; }
.pr-views.pr-under { flex-direction: column; align-items: stretch; } .pr-views .pr-iso { margin-top: 0; flex: 0 0 auto; }
.pr-iso { height: 200px; touch-action: manipulation; } .pr-staff { height: 230px; }
.pr-grid { width: 100%; height: 260px; display: block; border-radius: 10px; background: var(--vp-plot); border: 1px solid var(--border); touch-action: manipulation; }
.pr-say { min-height: 1.4em; color: var(--ink); font-size: 14px; margin: 6px 0; }
.pr-hearing { display: flex; flex-wrap: wrap; gap: 6px 10px; align-items: center; color: var(--ink2); font-size: 14px; margin: 2px 0 6px; }
.pr-hearing p { margin: 0; flex: 1 1 260px; }
.pr-lean { display: inline-grid; grid-template-columns: auto 140px auto; gap: 6px; align-items: center; font-size: 12px; color: var(--muted); }
.pr details { margin-top: 8px; border-top: 1px solid var(--border); padding-top: 6px; }
.pr summary { cursor: pointer; font: 600 14px var(--sans); color: var(--ink); min-height: 32px; padding: 6px 0; box-sizing: border-box; }
.pr summary:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; border-radius: 4px; }
.pr .pr-key { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; color: var(--muted); }
.pr .pr-sw { display: inline-block; width: 18px; height: 10px; border-radius: 3px; }
.pr .lab-chip { min-height: 32px; padding: 4px 12px; font-size: 13px; font-weight: 500; }
.pr h3 { font: 600 15px var(--sans); margin: 2px 0 4px; }
.pr-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; margin: 0; }
.pr-label { font-size: 13px; color: var(--ink2); }
.pr-choose { display: grid !important; grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr)); gap: 10px; width: 100%; }
.pr-choose legend { float: none; font: 600 15px var(--sans); color: var(--ink); margin: 0 0 6px; padding: 0; }
.pr .pr-choice { display: flex; gap: 10px; align-items: flex-start; padding: 12px 14px; min-height: 44px; border: 2px solid var(--border-strong); border-radius: 12px; background: var(--bg); cursor: pointer; color: var(--ink); font-size: 14px; }
.pr .pr-choice b { display: block; font: 700 17px var(--sans); margin-bottom: 2px; }
.pr .pr-choice span span { color: var(--ink2); }
.pr .pr-choice:has(input:checked) { border-color: var(--accent); box-shadow: inset 0 0 0 1px var(--accent); }
.pr .pr-choice:has(input:focus-visible) { outline: 3px solid var(--accent); outline-offset: 2px; }
.pr .pr-choice input { margin-top: 3px; flex: none; }
.pr-from { border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); padding: 4px 0 6px; margin: 10px 0; }
.pr-from details { margin-top: 2px; border-top: 0; padding-top: 0; }
.pr-transport { display: flex; flex-wrap: wrap; gap: 8px 14px; align-items: center; padding: 8px 10px; margin: 8px 0; border-radius: 12px;
  background: var(--raised); border: 1px solid var(--border-strong); position: sticky; top: var(--pr-sticky-top, 0px); z-index: 5; }
.pr .pr-transport #pr-start { min-height: 44px; min-width: 88px; font-size: 16px; }
.pr-turn { display: inline-flex; align-items: center; gap: 10px; min-height: 44px; min-width: min(17rem, 100%); padding: 4px 14px; border-radius: 999px;
  border: 2px solid var(--border-strong); background: var(--bg); font: 700 16px var(--sans); color: var(--ink); font-variant-numeric: tabular-nums; }
.pr-turn[data-phase="turn"] { border-color: var(--accent); background: var(--accent); color: var(--accent-fg); }
.pr-turn[data-phase="call"], .pr-turn[data-phase="reply"], .pr-turn[data-phase="count"] { border-style: dashed; }
.pr-turn[data-phase="along"] { border-color: var(--accent); }
.pr-pulse { width: 14px; height: 14px; border-radius: 50%; border: 2px solid currentColor; flex: none; box-sizing: border-box; }
.pr-pulse.on { background: currentColor; animation: pr-beat .18s ease-out; }
.pr-pulse.down { box-shadow: 0 0 0 3px color-mix(in srgb, currentColor 35%, transparent); }
@keyframes pr-beat { from { transform: scale(1.5); } to { transform: scale(1); } }
@media (prefers-reduced-motion: reduce) { .pr-pulse.on { animation: none; } }
.pr-keys-hint { display: flex; flex-wrap: wrap; gap: 6px 12px; align-items: center; padding: 6px 10px; border-radius: 10px; border: 1px dashed var(--border-strong); font-size: 14px; color: var(--ink); }
.pr-local { margin: 2px 0 6px; }
.pr-window { padding-left: 2px; }
.pr-adds-box { margin: 10px 0; padding: 8px 10px; border: 1px solid var(--border); border-radius: 10px; background: var(--bg); }
.pr-adds { list-style: none; margin: 4px 0; padding: 0; }
.pr-adds li { display: flex; flex-wrap: wrap; gap: 6px 10px; align-items: center; padding: 4px 6px; border-radius: 8px; }
.pr-adds li[aria-current="true"] { background: var(--sunken); outline: 1px solid var(--border-strong); }
.pr-adds li b { font: 600 14px var(--mono); min-width: 13ch; color: var(--ink); }
.pr-adds li span { flex: 1 1 10rem; color: var(--ink2); font-size: 14px; }
.pr [hidden] { display: none !important; }
`;
  document.head.append(s);
}

/**
 * Mounts the panel in `root`. getTake(): the take to start from, as player.js holds it ({ title, midi }), or
 * null; takeLabel names it in the Start from list. keepTake(bytes, { title, parts }): keeps the practice as a take (the plugin: in the library; otherwise
 * a download). saveFile(blob, name) and openFile(patterns) → { name, bytes }: the shell's dialogs, where there
 * is a shell. Returns { heard(events), useTake(), state() }: heard takes notes and breath (CC2) coming in from
 * outside ([{ ms, status, d1, d2 }], ms on the page's performance clock); useTake starts from getTake()'s take
 * (after the page chose one).
 */
export function mountPractice(root, { getTake = () => null, takeLabel = "The take that's open", keepTake = null, saveFile = null, openFile = null, models = null, band = null, store = globalThis.localStorage,
  startExtras = null, onChange = null, tell = null, shell = false } = {}) {
  addStyles();
  const read = (k, d) => { try { return JSON.parse(store?.getItem(k) || "null") ?? d; } catch { return d; } };
  const write = (k, v) => { try { store?.setItem(k, JSON.stringify(v)); } catch {} };
  const settings = {
    source: "melody", bpm: 84, click: true, hearLine: true, mode: "along", phraseBars: 0, lean: 35, iStart: false, keepTrading: true,
    beat: false, step: "0.5", strength: 100, pocket: false, scale: false, hints: true, follow: true, hearMine: true, offsetMs: 0,
    role: "lead", chart: "Dm7 | G7 | Cmaj7 | A7", rhythm: "", replyWith: "scale",
    showGrid: false, gridLayout: "exquis", gridPlace: "side", gridScale: true, showStaff: false, keyboard: false,
    relaySolo: "bass", relayShift: false, relayFill: false, relayBorrow: false, relayBed: false, relayBand: true, keepVocabulary: false,
    announceTurns: true, speakTurns: true, speakChosen: false, sections: {}, ...read("tp-practice", {}),
  };
  // Turns are spoken aloud by default (Alex, 2026-12-27). Settings kept before then hold speakTurns: false only
  // because that was the default; it stays off only for a musicker who turned it off themselves.
  if (!settings.speakChosen) settings.speakTurns = true;
  if (!STEPS.some(([v]) => v === settings.step)) settings.step = "0.5";
  const keep = () => write("tp-practice", settings);
  let feel = (() => { try { return loadFeel(read("tp-practice-feel", emptyFeel())); } catch { return emptyFeel(); } })();

  // ── The panel ──
  const $ = {};
  const id = (k) => `pr-${k}`;
  const select = (k, label, options, value) => {
    $[k] = el("select", { id: id(k) }, ...options.map(([v, t]) => el("option", { value: v, text: t })));
    $[k].value = String(value);
    return el("label", {}, label, $[k]);
  };
  const check = (k, label, on, title = null) => {
    $[k] = el("input", { type: "checkbox", id: id(k) });
    $[k].checked = !!on;
    return el("label", title ? { title } : {}, $[k], label);
  };
  const button = (k, text, primary = false) => ($[k] = el("button", { type: "button", id: id(k), class: primary ? "primary" : "lab-chip", text }));
  const range = (k, min, max, step, value, label) => { $[k] = el("input", { type: "range", min, max, step, id: id(k), "aria-label": label }); $[k].value = String(value); return $[k]; };
  const text = (k, value, placeholder, label) => { $[k] = el("input", { type: "text", id: id(k), placeholder, spellcheck: "false", autocomplete: "off", "aria-label": label }); $[k].value = value; return $[k]; };

  button("start", "Start", true);
  range("bpm", "36", "200", "1", settings.bpm, "Tempo");
  $.bpmOut = el("output", { id: id("bpm-out"), for: id("bpm"), text: String(settings.bpm) });
  $.along = el("input", { type: "radio", name: "pr-mode", value: "along", id: id("along") });
  $.exchange = el("input", { type: "radio", name: "pr-mode", value: "exchange", id: id("exchange") });
  ($[settings.mode === "exchange" ? "exchange" : "along"]).checked = true;
  range("lean", "0", "100", "1", settings.lean, "How far the reply goes from what you played: echo, answer, wander");
  range("strength", "0", "100", "5", settings.strength, "How far the beat guide pulls");
  range("offset", "-150", "150", "5", settings.offsetMs, "Timing offset");
  $.offsetOut = el("output", { id: id("offset-out"), for: id("offset"), text: `${settings.offsetMs} ms` });
  $.grid = el("canvas", { class: "pr-grid", id: id("grid"), role: "img", "aria-label": "The line on a grid" });
  // The player's grid (player.js: an isomorphic layout, as on a controller) and a Grand Staff, each optional.
  const VP = () => globalThis.VanePlayer;
  const hasGrids = !!(VP()?.gridLayout && VP()?.gridGeometry && VP()?.GRIDS);
  $.iso = el("canvas", { class: "pr-iso", id: id("iso"), role: "img", "aria-label": "The line on the grid", hidden: true });
  $.staff = el("canvas", { class: "pr-staff", id: id("staff"), role: "img", "aria-label": "The line on a Grand Staff", hidden: true });
  $.say = el("p", { class: "pr-say", id: id("say"), role: "status" });
  $.hearingText = el("p", { id: id("hearing"), "aria-live": "polite" });
  $.hearingBox = el("div", { class: "pr-hearing", id: id("hearing-box"), hidden: true }, $.hearingText, button("hear-prev", "‹"), button("hear-next", "›"), button("hear-both", "Hear both"));
  $["hear-prev"].setAttribute("aria-label", "The hearing before");
  $["hear-next"].setAttribute("aria-label", "The next hearing");
  $.input = el("p", { class: "lab-hint", id: id("input") });
  $.feelOut = el("span", { class: "lab-hint", id: id("feel-out"), role: "status" });
  $.feelFile = el("input", { type: "file", accept: ".json,application/json", hidden: true });

  const sources = [["take", takeLabel], ...STARTERS.map((s) => [s.id, s.title]), ["written", "The call I wrote"]];
  // The turn, always in view beside Start: what is happening now, in words, with a pulse on each beat. The words
  // change with the count; a phase change is announced once (pr-turn-say), and can be spoken aloud as well.
  $.turnText = el("span", { class: "pr-turn-text", id: id("turn-text"), text: "Ready" });
  $.pulse = el("span", { class: "pr-pulse", id: id("pulse"), "aria-hidden": "true" });
  $.turn = el("div", { class: "pr-turn", id: id("turn"), "data-phase": "ready" }, $.pulse, $.turnText);
  $.turnSay = el("p", { class: "pr-sr", id: id("turn-say"), "aria-live": "assertive" });
  // Spoken turns: the computer's voice (speechSynthesis) says Listen, Your turn or Reply as the turn changes.
  // Where there is no voice (some plugin windows), the turn goes to the screen reader instead, and the note says so.
  $.speakNote = el("p", { class: "lab-hint", id: id("speak-note") });
  $.local = el("p", { class: "lab-hint pr-local", id: id("local"), hidden: true,
    text: "Local preview · own tempo: the sound comes from this window, not from the host's track, and the tempo is its own, not the host's." });
  $.keysHint = el("div", { class: "pr-keys-hint", id: id("keys-hint"), hidden: true },
    el("span", { text: "No instrument has sent a note yet." }), button("use-keys", "Play with the computer keyboard"));
  $.keysHelp = el("p", { class: "lab-hint", id: id("keys-help"), hidden: true,
    text: "Computer keyboard: A to K play, W E T Y U are the black keys, Z and X change the octave, Shift accents." });
  // The bars of an imported take that make the line: up to four, from the bar the musicker types (bounded by the
  // take's bars). Earlier and Later step four bars at a time and change the same field.
  $.fromBar = el("input", { type: "number", id: id("from-bar"), min: "1", max: "1", step: "1", value: "1", inputmode: "numeric", "aria-describedby": id("window-text") });
  $.windowText = el("span", { id: id("window-text") });
  $.window = el("div", { class: "row pr-window", id: id("window"), role: "group", "aria-label": "Which bars of the take", hidden: true },
    $.fromBarLabel = el("label", {}, "From bar", $.fromBar), $.windowText, button("bars-back", "‹ Earlier bars"), button("bars-on", "Later bars ›"), button("bars-hear", "Hear these bars"));
  $.addList = el("ul", { class: "pr-adds", id: id("add-list"), "aria-label": "My additions, by bar, beat and pitch" });
  $.addEmpty = el("p", { class: "lab-hint", id: id("add-empty"), text: "Notes you play that aren't in the line are listed here after each time round, to hear and add one by one." });
  const choice = (input, title, line) => el("label", { class: "pr-choice" }, input, el("span", {}, el("b", { text: title }), el("span", { text: line })));
  const panel = el("section", { class: "pr lab", "aria-labelledby": id("h") },
    el("fieldset", { class: "pr-choose" },
      el("legend", { id: id("h"), text: "How to play" }),
      choice($.along, "Play along", "The line loops. Join in whenever you like; what you add is listed after each time round."),
      choice($.exchange, "Trade phrases", "Listen to a call, answer it in your turn, and hear a reply to what you played.")),
    el("p", { class: "lab-hint", text: "Nothing is scored: the differences are there to listen to, and you can keep anything you play." }),
    el("div", { class: "pr-from", id: id("from"), role: "group", "aria-labelledby": id("from-h") },
      el("div", { class: "row", id: id("from-row") }, el("span", { class: "pr-label", id: id("from-h"), text: "Start from" }), select("source", "", sources, settings.source)),
      $.window,
      el("details", { id: id("write") }, el("summary", { text: "Write a call" }),
        el("p", { class: "lab-hint", text: "A chart of one to four bars, one or two chords a bar, and if you like a Serpe rhythm, such as E(3,8) or 10010010, laid over each bar." }),
        el("div", { class: "row" }, select("role", "For", Object.entries(ROLES), settings.role),
          el("label", {}, "Chords", text("chart", settings.chart, "Dm7 | G7 | Cmaj7 | A7", "Chords")),
          el("label", {}, "Rhythm", text("rhythm", settings.rhythm, "E(3,8)", "Rhythm, as a Serpe pattern")), button("write-call", "Write the call")))),
    $.transport = el("div", { class: "pr-transport", id: id("transport") }, $.start, $.turn,
      el("label", {}, "Tempo", $.bpm, $.bpmOut), check("click", "Click", settings.click),
      check("speakTurns", "Say each turn aloud", settings.speakTurns)),
    $.turnSay, $.local, $.keysHint,
    el("div", { class: "row" }, $.input, check("keyboard", "Computer keyboard too", settings.keyboard, "Off: only MIDI is heard. On: A to K play, with W E T Y U for the black keys, Z and X for the octave, Shift for an accent")),
    $.keysHelp,
    // The settings of the way of playing chosen, in a section of their own (open until closed), like the rest.
    el("details", { id: id("mode-set"), open: true }, $.modeSum = el("summary", { text: "Play-along settings" }),
      el("div", { class: "row", id: id("along-opts") }, check("hearLine", "Hear the line as I play", settings.hearLine), check("follow", "Let the line follow my changes", settings.follow)),
      el("div", { id: id("ex-opts"), class: "row" },
        select("phraseBars", "Phrase", [["0", "the whole line"], ["1", "1 bar"], ["2", "2 bars"]], settings.phraseBars),
        check("iStart", "I'll start", settings.iStart), check("keepTrading", "Keep trading", settings.keepTrading),
        select("replyWith", "Reply with", [["scale", "the chord scale"]], "scale"),
        el("span", { class: "pr-lean" }, el("span", { text: "Echo" }), $.lean, el("span", { text: "Wander" })))),
    $.views = el("div", { class: "pr-views", id: id("views") }, $.grid, $.iso),
    el("div", { class: "row", "aria-hidden": "true" },
      el("span", { class: "pr-key" }, el("span", { class: "pr-sw", style: "background: var(--vp-note)" }), "the line, or the call"),
      el("span", { class: "pr-key" }, el("span", { class: "pr-sw", style: "background: var(--vp-cc)" }), "what you played (◆ your own)"),
      el("span", { class: "pr-key" }, el("span", { class: "pr-sw", style: "background: var(--vp-note2)" }), "the reply")),
    $.staff,
    $.say, $.hearingBox,
    el("div", { class: "row", id: id("ex-acts"), hidden: true },
      button("hear-call", "Hear the call"), button("hear-take", "My take as played"), button("hear-guided", "With the guides"), button("hear-reply", "Hear the reply"),
      button("use-take", "Use my take"), button("from-reply", "Trade from the reply"), button("another", "Another reply"), button("first", "First reply")),
    el("section", { class: "pr-adds-box", id: id("adds"), "aria-labelledby": id("adds-h") },
      el("h3", { id: id("adds-h"), text: "My additions" }), $.addEmpty, $.addList,
      el("div", { class: "row" }, button("keep-mine", "Add them all to the line"), button("undo", "Undo the last change to the line"), button("reset", "Back to the starting line"))),
    el("div", { class: "row" }, button("keep", keepTake ? "Keep this practice as a take" : "Download this practice (.mid)")),
    el("details", { id: id("guides") }, el("summary", { text: "Guides" }),
      el("div", { class: "row" },
        check("beat", "Beat", settings.beat, "Pulls a copy of what you play toward the grid, for what you hear back and the reply"),
        select("step", "in", STEPS, settings.step), el("label", {}, "by", $.strength),
        check("pocket", "with my learned timing", settings.pocket, "The beat's target leans to where your taught feel puts each step"),
        check("scale", "Chord scale", settings.scale, "Brings pitches to the nearest note of each chord's scale, after any timing move"),
        check("hints", "Hints", settings.hints, "One possible hearing of the differences"))),
    el("details", { id: id("show") }, el("summary", { text: "Also show the line" }),
      el("div", { class: "row" },
        hasGrids ? check("showGrid", "on the grid", settings.showGrid, "The player's grid, as on a controller: the note to play now lit, the next one ringed, what you hold dotted") : null,
        hasGrids ? select("gridLayout", "Layout", Object.entries(VP().GRIDS).map(([k, L]) => [k, L.name]), settings.gridLayout) : null,
        hasGrids ? check("gridScale", "with each chord's scale", settings.gridScale, "Lights the scale of the chord sounding now, its root in another colour, as Exquis shows its scale") : null,
        hasGrids ? select("gridPlace", "standing", [["side", "upright, beside the roll"], ["under", "lying, under the roll"]], settings.gridPlace) : null,
        check("showStaff", "on a Grand Staff", settings.showStaff, "Treble and bass staves, the notes placed in time, your notes ringed beside the line's"))),
    el("details", { id: id("feel") }, el("summary", { text: "Teach this feel" }),
      el("p", { class: "lab-hint", text: "A separate choice: the feel learns where your attacks sit against each step of the bar, how hard and how long, from the take you teach it. Never the notes. Replies lean toward it, and the beat can use it. It opens and saves Motifs Exchange's feel profiles." }),
      el("div", { class: "row" }, button("teach", "Teach this feel from my last take"), button("feel-save", "Export the feel…"), button("feel-open", "Open a feel…"), button("feel-clear", "Forget the feel"), $.feelOut, $.feelFile)),
    el("details", { id: id("relay") }, el("summary", { text: "Pass it round the band" }),
      el("p", { class: "lab-hint", text: "After Motifs Relay: one bar of your take goes round the band. Bar 1 is the call, bar 2 your take, bar 3 one player takes up your gesture over new chords, and in bar 4 everyone shares its rhythm. What should stay keeps one note's distance from the root, even with Chord scale on." }),
      el("div", { class: "row" }, select("relayFrom", "Pass round", [["take", "my last take"]], "take"), select("relayBar", "bar", [["0", "1"]], "0"),
        select("relaySolo", "Bar 3 is for", [["bass", "Bass"], ["lead", "Melody"], ["comp", "Keys"], ["kit", "Drums"]], settings.relaySolo),
        el("label", {}, "Bar 3 over", text("relayNext", "G7", "G7", "Chords of bar 3")), el("label", {}, "bar 4 over", text("relayLast", "Cmaj7", "Cmaj7", "Chords of bar 4"))),
      el("div", { class: "row", id: id("stay-row") }, el("span", { class: "lab-hint", text: "What should stay?" }), el("span", { id: id("stay"), class: "row", style: "margin:0" })),
      el("div", { class: "row" }, check("relayShift", "Displacement", settings.relayShift, "Moves the replies one step later, round the bar"),
        check("relayFill", "Fill gaps", settings.relayFill, "Adds up to two short melody notes where there's room (from a score-line model when one is chosen), and lands an unprotected last note on a chord tone"),
        check("relayBorrow", "Borrow an ending", settings.relayBorrow, "Bar 4's second half comes from the most similar take you remembered"),
        check("relayBed", "Guide chords", settings.relayBed, "Quiet chords under bars 1 to 3"),
        band ? check("relayBand", "The band plays bar 4", settings.relayBand, "Keys, bass and drums play bar 4 together: the part closest to your take leads with its rhythm, and the others listen to it") : null),
      el("div", { class: "row" }, button("relay-play", "Play the relay", true), button("relay-practice", "Practise bar 3"), button("relay-keep", keepTake ? "Keep the relay as a take" : "Download the relay (.mid)")),
      el("p", { class: "pr-say", id: id("relay-say"), role: "status" }),
      el("div", { class: "row" }, el("label", {}, "Name", text("vocabName", "", "Late answer", "A name for this take")), button("remember", "Remember this take"),
        select("vocabList", "Remembered", [["", "none yet"]], ""), button("forget", "Forget it")),
      el("div", { class: "row" }, button("vocab-save", "Export the vocabulary…"), button("vocab-open", "Open a vocabulary…"),
        check("keepVocabulary", "Keep my vocabulary on this computer", settings.keepVocabulary, "Off: it lasts until the page closes. It can hold your notes and breath."), $.vocabFile = el("input", { type: "file", accept: ".json,application/json", hidden: true }))),
    el("details", { id: id("timing") }, el("summary", { text: "Timing, sound and turns" }),
      el("div", { class: "row" }, el("label", {}, "If your notes sit late or early on the grid, move this", $.offset, $.offsetOut),
        check("hearMine", "Sound the notes I play here (off when your instrument makes its own sound)", settings.hearMine)),
      el("div", { class: "row" },
        check("announceTurns", "Announce each turn to a screen reader", settings.announceTurns, "Says Listen, Your turn or Reply once, when the turn changes")),
      $.speakNote),
  );
  root.append(panel);
  $.source.setAttribute("aria-labelledby", id("from-h"));
  // The two ways a turn is told are switches, each described by the note on the voice.
  for (const k of ["speakTurns", "announceTurns"]) { $[k].setAttribute("role", "switch"); $[k].setAttribute("aria-describedby", id("speak-note")); }
  if (startExtras) panel.querySelector(`#${id("from-row")}`).after(...[].concat(startExtras));
  // The settings come in collapsible sections (<details>, opened and closed from the keyboard with Enter or
  // Space on the heading); each stays open or closed as the musicker left it.
  if (!settings.sections || typeof settings.sections !== "object") settings.sections = {};
  for (const d of panel.querySelectorAll("details[id]")) {
    const k = d.id.slice(3);
    if (typeof settings.sections[k] === "boolean") d.open = settings.sections[k];
    d.addEventListener("toggle", () => { if (settings.sections[k] !== d.open) { settings.sections[k] = d.open; keep(); } });
  }

  // ── State ──
  let line = null, start = null;
  const undo = [];
  let history = [], playedPasses = [], lastRound = null;   // along: comparisons, oldest first; the pass (or the trading turn) just ended
  let session = [];                                       // every pass or exchange, for keeping: { at, line, you, partner, cc }
  let ctx = null, master = null, t0 = 0, timer = null, until = 0, running = false, countIn = 0;
  const open = new Map();                                 // notes held now: pitch → { start (absolute beats), vel }
  let heardNow = [], ccNow = [];                          // notes and breath since the segment began (absolute beats)
  // Exchange state.
  let call = [], reply = [], firstReply = [], lastTake = null, lastCc = [], heard = [], hearingAt = 0, segNow = -1, exchangeSeed = 1, replied = new Set();
  const exchanges = [];
  let inputs = new Set(), octave = 4, midiNames = [], hostSeen = false, noteSeen = false;
  let takeFrom = 0, takeTotal = 0;                        // the imported take's bars: the window's first bar, and how many there are
  let addFocus = -1;                                      // the addition in view on the roll (an index into lastRound.cmp.extras)
  let turnKey = "", pulseBeat = null, everRan = false;                     // the turn now (phase and segment), the beat the pulse last showed
  if (tell) { $.say.removeAttribute("role"); new MutationObserver(() => { if ($.say.textContent) tell($.say.textContent); }).observe($.say, { childList: true, characterData: true, subtree: true }); }

  const kind = () => line.kind;
  const role = () => roleOf(line);
  const stepBeats = () => Number(settings.step);
  const guides = (notes) => guide(notes, { beat: settings.beat, step: stepBeats(), strength: settings.strength / 100, pocket: settings.pocket, feel, scale: settings.scale, chords: line.chords, role: role(), kind: kind() });

  function setLine(next, { reset = true } = {}) {
    line = next;
    if (reset) { start = line; undo.length = 0; }
    history = []; playedPasses = []; lastRound = null;
    call = phraseOf(line); reply = []; firstReply = []; lastTake = null; heard = [];
    refresh();
  }
  function loadLine() {
    if (settings.source === "take") {
      const t = getTake(), midi = t?.midi;
      if (!midi?.notes?.length) {
        setLine(starterLine("melody"));
        $.say.textContent = t ? `${t.title || "That take"} has no notes to practise with, so here is a short melody instead.` : "No take is open yet, so here is a short melody instead.";
        return;
      }
      const lane = globalThis.EnkerliChords?.chordLane?.(midi);
      const drums = midi.notes.every((n) => n.ch === 9);
      const shape = { bpm: midi.bpm, beatsPerBar: midi.meter?.numerator || 4, part: midi.parts?.length ? 0 : null };
      takeTotal = takeBarCount(midi.notes, shape);
      takeFrom = Math.max(0, Math.min(takeFrom, takeTotal - 1));
      const l = lineFromTake(midi.notes, { ...shape, bars: windowBars(), chordSpans: lane?.spans || [], drums, title: t.title || "The take", fromBar: takeFrom });
      if (midi.bpm > 0) setTempo(Math.round(midi.bpm));
      setLine(l || starterLine("melody"));
    } else if (settings.source === "written") {
      try { setLine(writtenCall()); } catch (err) { setLine(starterLine("melody")); $.say.textContent = err.message; }
    } else setLine(starterLine(settings.source));
  }
  function writtenCall() {
    const { chords, bars } = parseChart(settings.chart, 4);
    const r = settings.role;
    if (!settings.rhythm.trim()) return simpleCall({ chords, bars, role: r });
    const p = parseUPI(settings.rhythm.trim(), { n: 8 });
    if (!p.ok || !p.steps?.some(Boolean) || p.steps.length > 64) throw new Error("That rhythm isn't one this reads. Try E(3,8), 10010010 or tresillo.");
    return rhythmCall({ chords, bars, role: r, steps: p.steps, accents: p.accents || [], from: simpleCall({ chords, bars, role: r }).notes });
  }
  const clampBpm = (v) => Math.max(36, Math.min(200, v));
  function setTempo(v) { settings.bpm = clampBpm(v); $.bpm.value = String(settings.bpm); $.bpmOut.textContent = String(settings.bpm); }

  // ── Sound: a soft voice for the line and the call, a brighter one for the reply, a plain one for the musicker ──
  function audio() {
    if (ctx) return ctx;
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.6;
    master.connect(ctx.destination);
    return ctx;
  }
  function tone(at, pitch, len, vel, voice) {
    if (!ctx) return;
    const g = ctx.createGain(), o = ctx.createOscillator(), lp = ctx.createBiquadFilter();
    o.type = voice === "reply" ? "sawtooth" : voice === "line" ? "triangle" : "square";
    o.frequency.value = 440 * 2 ** ((pitch - 69) / 12);
    lp.type = "lowpass";
    lp.frequency.value = voice === "reply" ? 2200 : voice === "line" ? 1600 : 1200;
    const peak = (voice === "line" ? 0.12 : 0.16) * (vel / 127) + 0.02, end = at + Math.max(0.08, len);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(peak, at + 0.008);
    g.gain.setTargetAtTime(peak * 0.5, at + 0.01, 0.15);
    g.gain.setTargetAtTime(0, end, 0.06);
    o.connect(lp).connect(g).connect(master);
    o.start(at);
    o.stop(end + 0.4);
  }
  let noise = null;
  function drum(at, pitch, vel) {
    if (!ctx) return;
    const v = 0.25 + 0.5 * (vel / 127), g = ctx.createGain();
    g.connect(master);
    if (pitch <= 36 || [41, 43, 45, 47, 48, 50].includes(pitch)) {
      const o = ctx.createOscillator(), hi = pitch <= 36 ? 140 : 120 + (pitch - 40) * 12, lo = pitch <= 36 ? 42 : hi / 2;
      o.frequency.setValueAtTime(hi, at);
      o.frequency.exponentialRampToValueAtTime(lo, at + 0.12);
      g.gain.setValueAtTime(v, at);
      g.gain.exponentialRampToValueAtTime(0.001, at + 0.35);
      o.connect(g); o.start(at); o.stop(at + 0.4);
      return;
    }
    if (!noise) {
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), hat = [42, 44, 46].includes(pitch) || pitch >= 49;
    src.buffer = noise;
    f.type = hat ? "highpass" : "bandpass";
    f.frequency.value = hat ? 7000 : 1800;
    const dur = pitch === 46 || pitch >= 49 ? 0.35 : hat ? 0.06 : 0.18;
    g.gain.setValueAtTime(v * (hat ? 0.5 : 0.9), at);
    g.gain.exponentialRampToValueAtTime(0.001, at + dur);
    src.connect(f).connect(g); src.start(at); src.stop(at + dur + 0.05);
  }
  const spb = () => 60 / settings.bpm;
  function play(at, n, voice) { if (kind() === "groove") drum(at, n.pitch, n.vel || 90); else tone(at, n.pitch, n.len * spb(), n.vel || 90, voice); }
  function click(at, strong, always = false) {
    if (!ctx || (!settings.click && !always)) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = strong ? 1600 : 1100;
    g.gain.setValueAtTime(strong ? 0.08 : 0.05, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.04);
    o.connect(g).connect(master); o.start(at); o.stop(at + 0.05);
  }
  /** Plays notes (beats from 0) now, for listening: the call, a take, a reply. */
  function audition(notes, voice) {
    if (!audio() || !notes.length) return;
    ctx.resume?.();
    const at = ctx.currentTime + 0.05;
    for (const n of notes) play(at + n.start * spb(), n, voice);
  }

  // ── The clock ──
  const beatAt = (t) => (t - t0) / spb();
  const timeOf = (b) => t0 + b * spb();
  const L = () => loopBeats(line);
  const phraseBeats = () => Math.min(L(), (Number(settings.phraseBars) || line.bars) * line.beatsPerBar);
  const phraseOf = (l) => l.notes.filter((n) => n.start < Math.min(loopBeats(l), (Number(settings.phraseBars) || l.bars) * l.beatsPerBar) - 1e-9).map((n) => ({ ...n }));
  /** What exchange segment k (absolute) is: the call, your turn or the reply. */
  function segment(k) {
    if (!settings.iStart && k === 0) return "call";
    return (k - (settings.iStart ? 0 : 1)) % 2 === 0 ? "turn" : "reply";
  }

  function begin() {
    if (!audio()) { $.say.textContent = "This page can't make sound, so practice can't start here."; return; }
    ctx.resume?.();
    running = true;
    relayShown = null;
    countIn = line.beatsPerBar;
    t0 = ctx.currentTime + 0.15 + countIn * spb();
    until = -countIn;
    segNow = -1; replied = new Set();
    heardNow = []; ccNow = []; open.clear();
    if (settings.mode === "exchange") { call = phraseOf(line); reply = []; firstReply = []; heard = []; exchangeSeed = (exchangeSeed * 7151 + 17) >>> 0; }
    $.start.textContent = "Stop";
    turnKey = ""; pulseBeat = null; everRan = true;
    $.say.textContent = settings.mode === "exchange"
      ? (settings.iStart ? "A bar to count in, then your turn. The reply follows." : "A bar to count in, then the call. Then your turn, then the reply.")
      : "A bar to count in, then the line loops. Play along whenever you like.";
    showHearing(null);
    startWebMidi();
    timer = setInterval(tick, 25);
    tick();
    refresh();
  }
  function end(why = "") {
    if (!running) return;
    running = false;
    clearInterval(timer);
    timer = null;
    if (settings.mode === "along" && segNow >= 0) finishPass(segNow);
    $.start.textContent = "Start";
    showTurn();
    if (why) $.say.textContent = why;
    refresh();
  }

  function tick() {
    if (!running) return;
    const now = ctx.currentTime, b = beatAt(now), ahead = beatAt(now + 0.12);
    for (let k = Math.ceil(until - 1e-9); k < ahead; k++) {
      if (k < until - 1e-9) continue;
      if (k < 0) click(timeOf(k), (k + countIn) % line.beatsPerBar === 0, true);
      else click(timeOf(k), k % line.beatsPerBar === 0);
    }
    if (settings.mode === "along") tickAlong(Math.max(0, until), ahead, b);
    else tickExchange(Math.max(0, until), ahead, b);
    if (!running) return;
    until = ahead;
    showTurn();
    draw();
  }

  // ── The turn, in words beside Start ──
  const WORD = { ready: "Ready", count: "Count in", call: "Listen", turn: "Your turn", reply: "Reply", along: "Play along" };
  const barsLeft = (n) => `${n} bar${n === 1 ? "" : "s"} left`;
  /** What is happening now: { phase, key (changes once per phase), text, beat (absolute, or null) }. */
  function turnNow() {
    if (!running || !ctx) return { phase: "ready", key: "ready", text: everRan ? "Stopped · press Start to go again" : "Ready · press Start", beat: null };
    const b = beatAt(ctx.currentTime), bpb = line.beatsPerBar;
    if (b < 0) return { phase: "count", key: "count", text: `Count in · ${Math.min(countIn, Math.max(1, Math.ceil(-b - 1e-9)))}`, beat: b };
    if (settings.mode === "along") {
      const bar = Math.floor((b % L()) / bpb) + 1;
      return { phase: "along", key: "along", text: `Play along · bar ${bar} of ${Math.round(L() / bpb)}`, beat: b };
    }
    const P = phraseBeats(), k = Math.floor(b / P), seg = segment(k), n = Math.max(1, Math.round(P / bpb));
    const bar = Math.min(n, Math.floor((b - k * P) / bpb) + 1);
    const text = seg === "turn" ? `Your turn · bar ${bar} of ${n}` : `${WORD[seg]} · ${barsLeft(n - bar + 1)}`;
    return { phase: seg, key: `${seg}:${k}`, text, beat: b };
  }
  function showTurn() {
    const t = turnNow();
    if ($.turnText.textContent !== t.text) $.turnText.textContent = t.text;
    if ($.turn.dataset.phase !== t.phase) $.turn.dataset.phase = t.phase;
    // the pulse: lit on each beat for half of it, ringed on the bar's first beat
    const whole = t.beat == null ? null : Math.floor(t.beat + 1e-6);
    if (whole !== pulseBeat) {
      pulseBeat = whole;
      $.pulse.classList.remove("on");
      if (whole != null) { void $.pulse.offsetWidth; $.pulse.classList.add("on"); }
      $.pulse.classList.toggle("down", whole != null && ((whole % line.beatsPerBar) + line.beatsPerBar) % line.beatsPerBar === 0);
    } else if (t.beat != null && t.beat - whole > 0.5) $.pulse.classList.remove("on");
    if (t.key === turnKey) return;
    const was = turnKey;
    turnKey = t.key;
    if (!everRan && t.phase === "ready") return;   // nothing to announce when nothing has started
    const words = t.phase === "ready" ? "Stopped" : t.text;
    const aloud = settings.speakTurns && speak(t.phase === "ready" ? "Stopped" : WORD[t.phase]);
    // With no voice to speak with, a turn meant to be said aloud goes to the screen reader instead.
    if (settings.announceTurns || (settings.speakTurns && !aloud)) { $.turnSay.textContent = ""; $.turnSay.textContent = words; }
  }
  // ── The computer's voice, where the page has one ──
  let voiceGone = false;                                  // the voice failed once (no synthesis in this window)
  const hasVoice = () => !voiceGone && !!(globalThis.speechSynthesis && globalThis.SpeechSynthesisUtterance);
  /** Says a turn's word aloud, over the music, cutting off the last one. False when there is no voice here. */
  function speak(words) {
    if (!hasVoice()) return false;
    try {
      const u = new SpeechSynthesisUtterance(words);
      u.lang = document.documentElement.lang || "en";
      u.rate = 1.1;
      u.onerror = (e) => { if (["synthesis-unavailable", "synthesis-failed", "audio-hardware", "not-allowed"].includes(e?.error)) { voiceGone = true; showVoice(); } };
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
      return true;
    } catch { voiceGone = true; showVoice(); return false; }
  }
  /** The note under the turn switches: what saying a turn aloud does here, or that this window has no voice. */
  function showVoice() {
    const text = hasVoice()
      ? "Said aloud: the computer's voice says Listen, Your turn or Reply as the turn changes, over the music. Announced: a screen reader says the same words, with the bar."
      : "This window has no voice to speak with, so each turn goes to a screen reader instead, and shows beside Start.";
    $.speakNote.textContent = text;
    $.speakTurns.parentElement.title = text;
  }

  // Along: the line loops; each pass is looked at when it ends.
  function tickAlong(from, to, b) {
    if (to > 0 && settings.hearLine) {
      for (let r = Math.floor(from / L()); r * L() < to; r++) for (const n of line.notes) {
        const at = r * L() + n.start;
        if (at >= from - 1e-9 && at < to - 1e-9) play(timeOf(at), n, "line");
      }
    }
    if (b >= 0) {
      const r = Math.floor(b / L());
      if (r !== segNow) { if (segNow >= 0) finishPass(segNow); segNow = r; heardNow = heardNow.filter((n) => n.start >= r * L() - 0.15); ccNow = ccNow.filter((c) => c.start >= r * L()); }
    }
  }

  // Exchange: the call, your turn, the reply; the reply is made as your turn ends.
  function tickExchange(from, to, b) {
    const P = phraseBeats();
    for (let k = Math.floor(from / P); k * P < to; k++) {
      const seg = segment(k), base = k * P;
      if (seg === "reply" && !replied.has(k)) {
        replied.add(k);
        if (!makeReply(k)) { end(); return; }
      }
      const notes = seg === "call" ? call : seg === "reply" ? reply : [];
      for (const n of notes) { const at = base + n.start; if (at >= from - 1e-9 && at < to - 1e-9) play(timeOf(at), n, seg === "reply" ? "reply" : "line"); }
    }
    if (b >= 0) {
      const k = Math.floor(b / P);
      if (k !== segNow) {
        const was = segNow;
        segNow = k;
        // The exchange ends after its reply, unless Keep trading is on.
        if (was >= 0 && segment(was) === "reply" && !settings.keepTrading) { end("That was one exchange. Start again, or turn on Keep trading to go on."); return; }
        if (segment(k) === "turn") { heardNow = heardNow.filter((n) => n.start >= k * P - 0.2); ccNow = []; }
      }
    }
  }

  /** Your turn (segment k - 1) is over: the reply for segment k, from what was played. False when nothing was (silence ends it). */
  function makeReply(k) {
    const P = phraseBeats(), base = (k - 1) * P;
    const raw = heardNow.filter((n) => n.start >= base - 0.2 && n.start < base + P - 0.05).map((n) => ({ ...n, start: Math.max(0, n.start - base) }));
    for (const [pitch, o] of open) if (o.start >= base - 0.2) raw.push({ start: Math.max(0, o.start - base), len: Math.max(0.05, beatAt(ctx.currentTime) - o.start), pitch, vel: o.vel });
    if (!raw.length) { $.say.textContent = "Silence ends the exchange. Nothing from it is kept."; return false; }
    raw.sort((a, c) => a.start - c.start || a.pitch - c.pitch);
    const cc = ccNow.filter((c) => c.start >= base - 0.2 && c.start < base + P).map((c) => ({ ...c, start: Math.max(0, c.start - base) }));
    const heardCall = call;
    lastTake = raw; lastCc = cc;
    // My additions, trading too: the notes of your turn that aren't in the line's phrase (the line, not the call
    // just heard, which may be a reply), to hear and add to the line one by one.
    const placed = guides(raw);
    lastRound = { notes: placed, cmp: comparePass({ ...line, notes: phraseOf(line), bars: P / line.beatsPerBar }, placed) };
    addFocus = -1;
    const r = replyFor(raw, heardCall, exchangeSeed + k);
    firstReply = r; reply = r;
    exchanges.push({ call: heardCall.map((n) => ({ ...n })), take: raw, cc, first: r, reply: r, seed: exchangeSeed + k });
    if (exchanges.length > 24) exchanges.shift();
    session.push({ at: base - P, line: heardCall, you: raw.map((n) => ({ ...n, start: n.start + P })), partner: r.map((n) => ({ ...n, start: n.start + 2 * P })), cc: cc.map((c) => ({ ...c, start: c.start + P })) });
    if (session.length > 200) session.shift();
    heard = settings.hints ? hearings(heardCall, raw, { chords: line.chords, kind: kind(), bpm: settings.bpm }) : [];
    showHearing(heard.length ? 0 : null);
    $.say.textContent = settings.keepTrading ? "The reply. It's the next call: your turn follows." : "The reply.";
    // With Keep trading, the reply becomes the next call (heard once, as the reply).
    if (settings.keepTrading) call = r.map((n) => ({ ...n }));
    refresh();
    return true;
  }
  function replyFor(take, heardCall, seed) {
    const P = phraseBeats();
    const model = settings.replyWith !== "scale" ? scoreModels[Number(settings.replyWith)] : null;
    if (model && (role() === "lead" || role() === "bass")) {
      try {
        const r = model.reply({ take: guides(take), call: heardCall, chords: line.chords.filter((c) => c.start < P), beats: P, role: role(), lean: settings.lean / 100, seed });
        if (r?.length) return (Object.keys(feel.parts).length ? expressFeel(r, feel, { role: role(), step: stepBeats(), amount: 0.42 }) : r).filter((n) => n.start < P - 1e-9);
      } catch (err) { $.say.textContent = `The model couldn't answer (${err.message}); the chord scale did.`; }
    }
    const phraseLine = { ...line, notes: heardCall, bars: P / line.beatsPerBar, role: role() };
    return answer(guides(take), phraseLine, { lean: settings.lean / 100, from: 0, to: 0, turn: P, seed, feel: Object.keys(feel.parts).length ? feel : null, step: stepBeats() })
      .filter((n) => n.start < P - 1e-9);
  }

  // ── What the musicker plays ──
  function noteOn(pitch, vel, t) {
    if (!running) return;
    const b = beatAt(t);
    if (b < -0.5) return;                                  // during the count-in: heard, not kept
    open.set(pitch, { start: Math.max(0, b), vel });
  }
  function noteOff(pitch, t) {
    const o = open.get(pitch);
    if (!o) return;
    open.delete(pitch);
    heardNow.push({ start: o.start, len: Math.max(0.05, beatAt(t) - o.start), pitch, vel: o.vel });
  }
  /** Where a time stamp (performance clock, ms) falls on the audio clock, less what the musicker hears late. */
  function audioTime(ms) {
    if (!ctx) return 0;
    const ts = ctx.getOutputTimestamp?.();
    const ctxNow = ts && ts.performanceTime ? ts.contextTime + (ms - ts.performanceTime) / 1000 : ctx.currentTime - (performance.now() - ms) / 1000;
    return ctxNow - (ctx.outputLatency || 0) - (settings.offsetMs || 0) / 1000;
  }
  function message(ms, status, d1, d2, from) {
    const k = status & 0xf0, t = audioTime(ms);
    if (k === 0x90 && d2 > 0) {
      if (!noteSeen && from !== "keys") { noteSeen = true; showKeys(); }
      noteOn(d1, d2, t);
      if (from !== "host" && settings.hearMine && ctx && running) { if (kind() === "groove") drum(ctx.currentTime, d1, d2); else tone(ctx.currentTime, d1, 0.3, d2, "mine"); }
    } else if (k === 0x80 || k === 0x90) noteOff(d1, t);
    else if (k === 0xb0 && d1 === 2 && running) { const b = beatAt(t); if (b >= 0) ccNow.push({ start: b, value: d2 }); }   // breath (CC2), kept with the take
    if (!inputs.has(from)) { inputs.add(from); showInputs(); }
  }
  let midiAsked = false;
  function startWebMidi() {
    if (midiAsked || !globalThis.navigator?.requestMIDIAccess) return;
    midiAsked = true;
    navigator.requestMIDIAccess().then((acc) => {
      const hook = () => {
        const names = [];
        for (const inp of acc.inputs.values()) {
          inp.onmidimessage = (e) => { const d = e.data; if (d.length >= 3) message(e.timeStamp, d[0], d[1], d[2], "midi"); };
          names.push(inp.name);
        }
        midiNames = names;
        showInputs();
      };
      hook();
      acc.onstatechange = hook;
    }).catch(() => { midiNames = []; showInputs(); });
  }
  function showInputs() {
    const parts = [];
    if (hostSeen) parts.push("the notes coming into the Take Player");
    if (midiNames.length) parts.push(`MIDI from ${midiNames.join(", ")}`);
    if (settings.keyboard) parts.push("the computer keyboard");
    $.input.textContent = parts.length
      ? `Listening to ${parts.length > 1 ? parts.slice(0, -1).join(", ") + " and " + parts.at(-1) : parts[0]}. Breath (CC2) is kept with what you play.`
      : "Listening for MIDI: play your instrument. Breath (CC2) is kept with what you play.";
  }
  const down = new Set();
  function key(e, on) {
    if (!running || !settings.keyboard || e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = (e.target?.tagName || "").toLowerCase();
    if ((tag === "input" && !["checkbox", "radio", "range"].includes(e.target.type)) || tag === "textarea" || tag === "select") return;
    const k = e.key.toLowerCase();
    if (on && (k === "z" || k === "x")) { octave = Math.max(1, Math.min(7, octave + (k === "z" ? -1 : 1))); e.preventDefault(); return; }
    const i = KEYS.indexOf(k);
    if (i < 0) return;
    e.preventDefault();
    const pitch = kind() === "groove" ? [36, 38, 42, 46, 37, 39, 41, 45, 48, 49, 51][i % 11] : (octave + 1) * 12 + i;
    if (on) { if (down.has(k)) return; down.add(k); message(e.timeStamp, 0x90, pitch, e.shiftKey ? 118 : 92, "keys"); }
    else { down.delete(k); message(e.timeStamp, 0x80, pitch, 0, "keys"); }
  }
  addEventListener("keydown", (e) => key(e, true));
  addEventListener("keyup", (e) => key(e, false));

  // ── Along: a pass ends; how it sat, maybe one hint, maybe a change the line takes on ──
  function finishPass(r) {
    const base = r * L();
    const now = ctx ? beatAt(ctx.currentTime) : base + L();
    const mine = heardNow.filter((n) => n.start >= base - 0.15 && n.start < base + L() - 0.15);
    for (const [pitch, o] of open) if (o.start >= base && o.start < base + L()) mine.push({ start: o.start, len: Math.max(0.05, now - o.start), pitch, vel: o.vel });
    const raw = mine.map((n) => ({ ...n, start: n.start - base }));
    const cc = ccNow.filter((c) => c.start >= base && c.start < base + L()).map((c) => ({ ...c, start: c.start - base }));
    const onLoop = (b) => ((b % L()) + L()) % L();
    const placed = guides(raw.map((n) => ({ ...n, start: onLoop(n.start) }))).map((n) => ({ ...n, start: onLoop(n.start) }));
    const cmp = comparePass(line, placed);
    session.push({ at: base, line: line.notes.map((n) => ({ ...n })), you: raw, partner: [], cc });
    if (session.length > 200) session.shift();
    const anything = raw.length > 0;
    lastRound = { notes: placed, cmp };
    if (anything) { history.push(cmp); playedPasses.push(placed); lastTake = raw; lastCc = cc; }
    if (history.length > 12) { history.shift(); playedPasses.shift(); }
    showHearing(null);
    if (anything && settings.hints && !settings.beat) {
      const h = nextHint(history, line);
      if (h) { lastRound.hint = h; heard = [{ at: line.notes[h.index].start, kind: "habit", text: h.text, call: line.notes[h.index] }]; showHearing(0); }
    }
    let took = null;
    if (anything && settings.follow) {
      const ch = adoptions(history, playedPasses, line);
      if (ch.length) { took = ch[0]; change(adopt(line, took)); }
    }
    $.say.textContent = took
      ? `The line now has your ${nameOf(took.pitch, kind())} on ${placeOf(took.start, line.beatsPerBar)}, since you've played it there more than once.${took.replaces != null ? " It takes the place of a note you left open." : ""}`
      : !anything ? "The line goes round again, whenever you want to join in."
      : cmp.extras.length ? `${cmp.extras.length === 1 ? "A note of your own is" : "Notes of your own are"} marked with ◆ and listed under My additions, to hear and add to the line one by one.`
      : "Round again.";
    refresh();
  }

  function change(next) {
    undo.push(line);
    if (undo.length > 40) undo.shift();
    line = next;
    history = []; playedPasses = [];
    if (!running) call = phraseOf(line);
    refresh();
  }

  // ── Hearings: one possible hearing of the differences, one at a time ──
  function showHearing(i) {
    hearingAt = i ?? 0;
    const h = i == null ? null : heard[i];
    $.hearingBox.hidden = !h || !settings.hints;
    if (!h) return;
    $.hearingText.textContent = `${heard.length > 1 ? `${i + 1} of ${heard.length}. ` : ""}One possible hearing: ${h.text}`;
    $["hear-prev"].disabled = i <= 0;
    $["hear-next"].disabled = i >= heard.length - 1;
    $["hear-both"].disabled = !(h.call && h.take);
    draw();
  }

  // ── The grid ──
  function shown() {
    // What the grid shows, in beats from 0: the line or the call, what you played, the reply.
    if (settings.mode === "exchange") {
      const P = phraseBeats(), base = running && segNow >= 0 ? segNow * P : 0;
      const live = running && segNow >= 0 && segment(segNow) === "turn"
        ? heardNow.filter((n) => n.start >= base - 0.2).map((n) => ({ ...n, start: n.start - base })) : null;
      const callShown = running && segNow >= 0 && segment(segNow) === "reply" && exchanges.length ? exchanges.at(-1).call : call;
      return { beats: P, ref: callShown, mine: live ?? lastTake ?? [], partner: running && segNow >= 0 && segment(segNow) === "turn" ? [] : reply,
        extras: live ? new Set() : new Set((lastRound?.cmp?.extras || []).map((e) => e.played)), marks: [], live: [] };
    }
    return { beats: L(), ref: line.notes, mine: lastRound?.notes || [], partner: [], extras: new Set((lastRound?.cmp?.extras || []).map((e) => e.played)), marks: lastRound?.cmp?.marks || [],
      live: running && segNow >= 0 ? heardNow.filter((n) => n.start >= segNow * L() - 0.2).map((n) => ({ ...n, start: n.start - segNow * L() })) : [] };
  }
  function rows(s) {
    const ps = new Set([...s.ref, ...s.mine, ...s.partner, ...s.live].map((n) => n.pitch));
    if (kind() === "groove") return [...ps].sort((a, b) => a - b);
    let lo = Math.min(...ps), hi = Math.max(...ps);
    if (!Number.isFinite(lo)) { lo = 60; hi = 72; }
    lo -= 2; hi += 2;
    while (hi - lo < 12) { lo--; hi++; }
    if (hi - lo > 40) { const mid = Math.round((hi + lo) / 2); lo = mid - 20; hi = mid + 20; }
    const out = [];
    for (let p = lo; p <= hi; p++) out.push(p);
    return out;
  }
  let hit = null;
  function draw() {
    if (!line) return;
    if (relayShown && !running) { drawRelay(); drawIso(); drawStaff(); return; }
    const cv = $.grid, dpr = globalThis.devicePixelRatio || 1, W = cv.clientWidth || 600, H = cv.clientHeight || 260;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const g = cv.getContext("2d");
    if (!g) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const css = getComputedStyle(cv), v = (k, d) => css.getPropertyValue(k).trim() || d;
    const C = { grid: v("--vp-grid", "#ddd4c4"), call: v("--vp-note", "#2f6c70"), mine: v("--vp-cc", "#a8661a"), reply: v("--vp-note2", "#5b5f9e"),
      ink: v("--ink", "#2a2620"), muted: v("--muted", "#7a7266"), accent: v("--accent", "#9c4423") };
    g.clearRect(0, 0, W, H);
    const s = shown(), beats = s.beats, rs = rows(s), left = kind() === "groove" ? 64 : 36, top = 20, rh = (H - top - 4) / rs.length;
    const x = (b) => left + (b / beats) * (W - left - 6), y = (p) => top + (rs.length - 1 - rs.indexOf(p)) * rh;
    g.font = "11px system-ui, sans-serif";
    g.textBaseline = "middle";
    for (const p of rs) {
      const yy = y(p);
      if (kind() !== "groove" && [1, 3, 6, 8, 10].includes(((p % 12) + 12) % 12)) { g.fillStyle = C.grid; g.globalAlpha = 0.25; g.fillRect(left, yy, W - left - 6, rh); g.globalAlpha = 1; }
      if (kind() === "groove" || p % 12 === 0 || rs.length <= 18) { g.fillStyle = C.muted; g.fillText(nameOf(p, kind()), 2, yy + rh / 2); }
    }
    if (settings.beat) { g.strokeStyle = C.grid; g.globalAlpha = 0.4; g.lineWidth = 1; for (let b = 0; b <= beats + 1e-9; b += stepBeats()) { g.beginPath(); g.moveTo(x(b), top); g.lineTo(x(b), H - 4); g.stroke(); } g.globalAlpha = 1; }
    for (let b = 0; b <= beats; b++) { g.strokeStyle = C.grid; g.lineWidth = b % line.beatsPerBar === 0 ? 2 : 1; g.beginPath(); g.moveTo(x(b), top); g.lineTo(x(b), H - 4); g.stroke(); }
    g.fillStyle = C.ink;
    g.font = "600 12px system-ui, sans-serif";
    for (const c of line.chords) if (c.start < beats) g.fillText(c.name, x(c.start) + 3, 10);
    const phase = !running ? "" : beatAt(ctx.currentTime) < 0 ? PHASE.count : settings.mode === "exchange" && segNow >= 0 ? PHASE[segment(segNow)] : "";
    if (phase) { g.textAlign = "right"; g.fillStyle = C.accent; g.fillText(phase, W - 10, 10); g.textAlign = "left"; }
    const box = (n, color, mode, alpha = 1) => {
      if (rs.indexOf(n.pitch) < 0) return;
      const st = ((n.start % beats) + beats) % beats, xx = x(st), ww = Math.max(4, Math.min(x(st + n.len), W - 6) - xx - 1), yy = y(n.pitch);
      g.globalAlpha = alpha;
      round(g, xx, yy + (mode === "fill" ? 1 : 2), ww, rh - (mode === "fill" ? 2 : 4), 3);
      if (mode === "fill") { g.fillStyle = color; g.fill(); } else { g.strokeStyle = color; g.lineWidth = 2; g.stroke(); }
      g.globalAlpha = 1;
    };
    s.ref.forEach((n, i) => {
      box(n, C.call, "fill", 0.38);
      if (s.marks[i]?.status === "with" && rs.indexOf(n.pitch) >= 0) { g.beginPath(); g.arc(x(n.start) + 4, y(n.pitch) + rh / 2, Math.min(3, rh / 3), 0, 7); g.fillStyle = C.call; g.fill(); }
    });
    for (const n of s.partner) box(n, C.reply, "fill", 0.6);
    s.mine.forEach((n, k) => {
      box(n, C.mine, "stroke");
      if (s.extras.has(k) && rs.indexOf(n.pitch) >= 0) diamond(g, x(n.start) + 2, y(n.pitch) + rh / 2, Math.min(5, rh / 2.4), C.mine);
    });
    for (const n of s.live) box(n, C.mine, "fill", 0.45);
    // the addition in focus in My additions, ringed on the roll
    const afAt = addFocus >= 0 && lastRound ? lastRound.cmp.extras[addFocus]?.played : null, af = s.extras.has(afAt) ? s.mine[afAt] : null;
    if (af) { g.setLineDash([4, 3]); box({ ...af, start: af.start - 0.08, len: af.len + 0.16 }, C.accent, "stroke"); g.setLineDash([]); }
    // The hearing in view: its notes ringed; the hint's note where it has been arriving.
    const h = !$.hearingBox.hidden ? heard[hearingAt] : null;
    if (h && settings.mode === "exchange") for (const n of [h.call, h.take].filter(Boolean)) { g.setLineDash([3, 3]); box(n, C.ink, "stroke", 0.8); g.setLineDash([]); }
    if (lastRound?.hint && settings.mode === "along" && line.notes[lastRound.hint.index]) {
      const n = line.notes[lastRound.hint.index];
      g.setLineDash([3, 3]); box({ ...n, start: n.start + lastRound.hint.offset }, C.muted, "stroke"); g.setLineDash([]);
    }
    if (running && ctx) {
      const b = beatAt(ctx.currentTime);
      if (b >= 0) { const xx = x(((b % beats) + beats) % beats); g.strokeStyle = C.accent; g.lineWidth = 2; g.beginPath(); g.moveTo(xx, top - 4); g.lineTo(xx, H - 4); g.stroke(); }
    }
    hit = { x, y, rs, rh, s };
    drawIso(); drawStaff();
  }
  function round(g, x0, y0, w, h, r) { g.beginPath(); g.moveTo(x0 + r, y0); g.arcTo(x0 + w, y0, x0 + w, y0 + h, r); g.arcTo(x0 + w, y0 + h, x0, y0 + h, r); g.arcTo(x0, y0 + h, x0, y0, r); g.arcTo(x0, y0, x0 + w, y0, r); g.closePath(); }
  function diamond(g, cx, cy, r, color) { g.beginPath(); g.moveTo(cx, cy - r); g.lineTo(cx + r, cy); g.lineTo(cx, cy + r); g.lineTo(cx - r, cy); g.closePath(); g.fillStyle = color; g.fill(); }
  // ── The grid and the Grand Staff, beside the roll ──
  const themed = (cv) => {
    const css = getComputedStyle(cv), v = (k, d) => css.getPropertyValue(k).trim() || d;
    return { grid: v("--vp-grid", "#ddd4c4"), call: v("--vp-note", "#2f6c70"), mine: v("--vp-cc", "#a8661a"), reply: v("--vp-note2", "#5b5f9e"),
      cell: v("--vp-cell", "#e6e0d4"), now: v("--vp-cell-now", "#9fbfe0"), scale: v("--vp-v3", "#a35bbf"), root: v("--vp-v1", "#d28330"), ink: v("--ink", "#2a2620"), muted: v("--muted", "#7a7266"), accent: v("--accent", "#9c4423") };
  };
  const fitCanvas = (cv, H) => {
    const dpr = globalThis.devicePixelRatio || 1, W = cv.clientWidth || 600;
    if (H && Math.abs((cv.clientHeight || 0) - H) > 1) cv.style.height = `${H}px`;
    const h = H || cv.clientHeight || 200;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(h * dpr); }
    const g = cv.getContext("2d");
    g?.setTransform?.(dpr, 0, 0, dpr, 0, 0);
    return { g, W, H: h };
  };
  /** Where the music is now, in beats within what is shown (null when stopped or counting in). */
  const posNow = (beats) => {
    if (!running || !ctx) return null;
    const b = beatAt(ctx.currentTime);
    return b < 0 ? null : ((b % beats) + beats) % beats;
  };
  /** The line's notes as the grid lights them: sounding now, next, and the order they come in. */
  function lineFocus(ref, beats) {
    const at = posNow(beats), sorted = [...ref].sort((a, b) => a.start - b.start || a.pitch - b.pitch);
    const order = new Map();
    for (const n of sorted) if (!order.has(n.pitch)) order.set(n.pitch, order.size + 1);
    if (at == null) return { at, now: new Set(), next: new Set(), order };
    const now = new Set(sorted.filter((n) => at >= n.start - 0.02 && at < n.start + Math.max(0.12, n.len)).map((n) => n.pitch));
    const after = sorted.find((n) => n.start > at + 0.02) ?? sorted[0];
    const next = new Set(after ? sorted.filter((n) => Math.abs(n.start - after.start) < 0.02).map((n) => n.pitch) : []);
    return { at, now, next, order };
  }
  let isoHit = null, isoKey = "", isoLayout = null;
  function drawIso() {
    const cv = $.iso;
    cv.hidden = !(hasGrids && settings.showGrid);
    if (cv.hidden || !line) { isoHit = null; return; }
    const s = shown(), held = [...open.keys()];
    const want = [...new Set([...s.ref, ...s.mine, ...s.live].map((n) => n.pitch).concat(held))];
    const key = `${settings.gridLayout}|${[...new Set(s.ref.map((n) => n.pitch))].sort((a, b) => a - b).join(",")}`;
    const side = settings.gridPlace !== "under";
    $.views.classList.toggle("pr-under", !side);
    const keyNow = `${key}|${side}`;
    if (keyNow !== isoKey || (isoLayout && want.some((p) => !isoLayout.cells.some((c) => c.n === p)))) { isoLayout = VP().gridLayout(settings.gridLayout, want, { upright: side }); isoKey = keyNow; }
    const L = isoLayout, ratio = VP().gridRatio(L);
    let Hs;
    if (side) {
      // upright beside the roll: as tall as the roll or a little more, never wider than two fifths of the room
      const room = $.views.clientWidth || 800;
      let w = Math.round(Math.max(340, ($.grid.clientHeight || 260)) / ratio);
      w = Math.min(w, Math.round(room * 0.4));
      cv.style.width = `${w}px`;
      Hs = Math.round(w * ratio);
    } else {
      cv.style.width = "";
      Hs = Math.round(Math.max(120, Math.min(320, (cv.clientWidth || 600) * ratio)));
    }
    const pad = settings.gridScale && kind() !== "groove" && line.chords.length ? 18 : 0;   // room for the chord's name
    const { g, W, H } = fitCanvas(cv, Hs + pad);
    if (!g) return;
    const C = themed(cv), geo = VP().gridGeometry(L, W, H - pad), R = geo.R, pos = (c, r) => { const [px, py] = geo.at(c, r); return [px, py + pad]; };
    const f = lineFocus(s.ref, s.beats), mine = new Set([...s.live.map((n) => n.pitch), ...held]);
    const inLine = new Set(s.ref.map((n) => n.pitch)), played = new Set(s.mine.map((n) => n.pitch));
    // the chord sounding now (stopped: the first), its scale lit and its root marked, as Exquis does
    const chordNow = settings.gridScale && kind() !== "groove" ? chordAt(line.chords, f.at ?? 0) || line.chords[0] : null;
    const chord = chordNow ? parseChord(chordNow.name) : null, scale = new Set(chord ? chordScale(chord) : []);
    g.clearRect(0, 0, W, H);
    const shape = (x, y, k) => {
      g.beginPath();
      if (L.hex) for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + (i * Math.PI) / 3; g[i ? "lineTo" : "moveTo"](x + k * Math.cos(a), y + k * Math.sin(a)); }
      else g.rect(x - k * 0.92, y - k * 0.92, k * 1.84, k * 1.84);
      g.closePath();
    };
    const fs = Math.max(8, Math.min(13, R * 0.5));
    g.textAlign = "center"; g.textBaseline = "middle";
    for (const cell of L.cells) {
      const [x, y] = pos(cell.c, cell.r), n = cell.n, now = f.now.has(n), next = f.next.has(n);
      shape(x, y, R * 0.94);
      const pcn = ((n % 12) + 12) % 12, isRoot = chord && pcn === chord.root, inScale = scale.has(pcn);
      g.fillStyle = now ? C.now : C.cell; g.globalAlpha = now || n % 12 === 0 || chord ? 1 : 0.7; g.fill(); g.globalAlpha = 1;
      if (!now && (isRoot || inScale)) { shape(x, y, R * 0.94); g.fillStyle = isRoot ? C.root : C.scale; g.globalAlpha = isRoot ? 0.8 : 0.45; g.fill(); g.globalAlpha = 1; }
      if (inLine.has(n) && !now) {
        shape(x, y, R * (chord ? 0.84 : 0.94));
        if (chord) { g.strokeStyle = C.call; g.lineWidth = f.at == null ? 2.5 : 1.5; g.stroke(); }
        else { g.fillStyle = C.call; g.globalAlpha = f.at == null ? 0.35 : 0.18; g.fill(); g.globalAlpha = 1; }
      }
      if (now || next) { shape(x, y, R * 0.8); g.strokeStyle = C.call; g.lineWidth = now ? 3 : 2; if (next && !now) g.setLineDash([4, 3]); g.stroke(); g.setLineDash([]); }
      if (mine.has(n) || (f.at == null && played.has(n) && !inLine.has(n))) { g.beginPath(); g.arc(x, y + R * 0.38, Math.max(3, R * 0.2), 0, 2 * Math.PI); g.fillStyle = C.mine; g.fill(); }
      if (R > 9) {
        g.font = `${now || inLine.has(n) ? 700 : 400} ${fs}px system-ui, sans-serif`; g.fillStyle = inLine.has(n) ? C.ink : C.muted;
        g.fillText(n % 12 === 0 ? nameOf(n) : nameOf(n).replace(/-?\d+$/, ""), x, y - (f.at == null && f.order.has(n) ? R * 0.18 : 0));
        if (f.at == null && f.order.has(n) && R > 14) { g.font = `600 ${Math.max(8, fs * 0.8)}px system-ui, sans-serif`; g.fillStyle = C.call; g.fillText(String(f.order.get(n)), x, y + R * 0.42); }
      }
    }
    g.textAlign = "start"; g.textBaseline = "alphabetic";
    if (chordNow) { g.font = "600 12px system-ui, sans-serif"; g.fillStyle = C.ink; g.textBaseline = "top"; g.fillText(chordNow.name, 4, 3); g.textBaseline = "alphabetic"; }
    isoHit = { cells: L.cells.map((c) => ({ n: c.n, xy: pos(c.c, c.r) })), R };
    const outside = L.outside?.length ? ` ${L.outside.length} of its notes fall outside this layout.` : "";
    cv.setAttribute("aria-label", `The line on the grid (${VP().GRIDS[settings.gridLayout]?.name || settings.gridLayout}): ${[...f.order.keys()].map((p) => nameOf(p, kind())).join(", ")}.${outside}${chordNow ? ` The scale of ${chordNow.name} is lit.` : ""}`);
  }
  $.iso.addEventListener("click", (e) => {
    if (!isoHit) return;
    const r = $.iso.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
    let best = null, bd = Infinity;
    for (const c of isoHit.cells) { const d = Math.hypot(c.xy[0] - px, c.xy[1] - py); if (d < bd) { bd = d; best = c; } }
    if (best && bd < isoHit.R * 1.1) audition([{ start: 0, len: 0.6, pitch: best.n, vel: 92 }], "line");
  });

  // The Grand Staff: treble and bass, engraved with Bravura's shapes (staff-glyphs.mjs). A note from middle C
  // up sits on the treble staff (C4 on a ledger below it), anything lower on the bass. Notes line up on the
  // beat (the guide's step when Beat is on, else sixteenths) and sit where they fall in the bar, so the
  // staff and the roll agree; heads are black below two beats, open from two, whole from four, with no beams,
  // ties or rests. Spelling follows each chord's key, and an accidental lasts the bar.
  const glyphPaths = new Map();
  function glyph(g, name, x, y, k, color, sx = 1, sy = 1) {
    if (typeof Path2D !== "function") return;
    let p = glyphPaths.get(name);
    if (!p) { p = new Path2D(GLYPHS[name].d); glyphPaths.set(name, p); }
    g.save(); g.translate(x, y); g.scale(k * sx, -k * sy); g.fillStyle = color; g.fill(p); g.restore();
  }
  function drawStaff() {
    const cv = $.staff;
    cv.hidden = !settings.showStaff;
    if (cv.hidden || !line) return;
    const W0 = cv.clientWidth || 600, sp = Math.max(7, Math.min(10, W0 / 70)), H0 = Math.round(22 + 17.5 * sp);
    const { g, W, H } = fitCanvas(cv, H0);
    if (!g) return;
    const C = themed(cv), s = shown(), beats = s.beats, k = sp / STAFF_SPACE, E = ENGRAVING;
    g.clearRect(0, 0, W, H);
    if (kind() === "groove") {
      g.fillStyle = C.muted; g.font = "13px system-ui, sans-serif"; g.textBaseline = "middle";
      g.fillText("A groove has no staff here: the roll and the grid show it.", 12, H / 2); g.textBaseline = "alphabetic";
      return;
    }
    // Vertical: chord names, room for two ledgers, the treble staff, four and a half spaces, the bass staff.
    const topT = 20 + 2.5 * sp, topB = topT + 8.5 * sp;
    const y = (step, treble) => treble ? topT + (45 - step) * (sp / 2) : topB + (33 - step) * (sp / 2);
    const yTop = y(45, true), yBot = y(25, false);
    // Horizontal: brace, system line, clefs, time signature, then the bars.
    const braceS = (10.5 + 2) / 4, braceW = GLYPHS.brace.w * k * braceS * 0.8, xs = 4 + braceW + 3;   // the brace spans both staves
    const xClef = xs + 0.8 * sp, xTime = xClef + (GLYPHS.gClef.w * k) + 0.7 * sp;
    const top = String(line.beatsPerBar), timeW = Math.max(...[...top, "4"].map((d) => GLYPHS[`time${d}`].w)) * k * top.length;
    const x0 = xTime + timeW + 1.4 * sp, x1 = W - 6 - 1.2 * sp;
    const x = (b) => x0 + (b / beats) * (x1 - x0);
    const q = settings.beat ? stepBeats() : 0.25, snap = (b) => Math.min(beats - q, Math.max(0, Math.round(b / q) * q));
    // staff lines, system line, brace, clefs, time signature
    g.fillStyle = C.ink;
    const hline = (yy, xa, xb, t) => g.fillRect(xa, yy - (t * sp) / 2, xb - xa, t * sp);
    for (let st = 37; st <= 45; st += 2) hline(y(st, true), xs, W - 6, E.staffLine);
    for (let st = 25; st <= 33; st += 2) hline(y(st, false), xs, W - 6, E.staffLine);
    g.fillRect(xs - (E.thinBarline * sp) / 2, yTop, E.thinBarline * sp, yBot - yTop);
    g.fillRect(W - 6 - E.thinBarline * sp, yTop, E.thinBarline * sp, y(37, true) - yTop);
    g.fillRect(W - 6 - E.thinBarline * sp, y(33, false), E.thinBarline * sp, yBot - y(33, false));
    glyph(g, "brace", 4, yBot, k, C.ink, braceS * 0.8, (yBot - yTop) / sp / 4);
    glyph(g, "gClef", xClef, y(39, true), k, C.ink);
    glyph(g, "fClef", xClef, y(31, false), k, C.ink);
    const numeral = (digits, xx, yy) => { let at = xx; for (const d of digits) { glyph(g, `time${d}`, at, yy, k, C.ink); at += GLYPHS[`time${d}`].w * k; } };
    for (const tr of [true, false]) { numeral(top, xTime, y(tr ? 43 : 31, tr)); numeral("4", xTime + (timeW - GLYPHS.time4.w * k) / 2, y(tr ? 39 : 27, tr)); }
    // barlines (just before each bar's first beat) and the beats, faintly, when Beat is on
    for (let b = 0; b <= beats + 1e-9; b += settings.beat ? q : line.beatsPerBar) {
      const bar = Math.abs(b / line.beatsPerBar - Math.round(b / line.beatsPerBar)) < 1e-9;
      if (b < 1e-9 || b > beats - 1e-9) continue;
      const xx = x(b) - (bar ? 0.9 * sp : 0);
      if (bar) { g.fillStyle = C.ink; g.fillRect(xx, yTop, E.thinBarline * sp, y(37, true) - yTop); g.fillRect(xx, y(33, false), E.thinBarline * sp, yBot - y(33, false)); }
      else { g.fillStyle = C.grid; g.globalAlpha = 0.5; g.fillRect(xx, yTop, 1, yBot - yTop); g.globalAlpha = 1; }
    }
    g.font = "600 12px system-ui, sans-serif"; g.fillStyle = C.ink; g.textBaseline = "alphabetic";
    for (const c of line.chords) if (c.start < beats) g.fillText(c.name, x(snap(c.start)), 14);
    const fallback = line.chords[0]?.name;
    const written = (n) => spell(n.pitch, prefersFlats(chordAt(line.chords, ((n.start % beats) + beats) % beats)?.name || fallback));
    const headW = GLYPHS.noteheadBlack.w * k;
    // One voice's notes: stacked by staff and place, each stack with one stem.
    const voice = (list, color, mode = "full") => {
      const marks = new Map(), stacks = new Map();
      for (const n of list) {
        const at = snap(((n.start % beats) + beats) % beats), w = written(n), treble = n.pitch >= 60, key = `${treble}|${at}`;
        if (!stacks.has(key)) stacks.set(key, { at, treble, notes: [] });
        stacks.get(key).notes.push({ n, w });
      }
      for (const st of [...stacks.values()].sort((a, b) => a.at - b.at)) {
        const notes = st.notes.sort((a, b) => a.w.step - b.w.step), xx = x(st.at), mid = st.treble ? 41 : 29;
        const len = Math.max(...notes.map((o) => o.n.len)), head = len >= 3.9 ? "noteheadWhole" : len >= 1.9 ? "noteheadHalf" : "noteheadBlack";
        const up = notes.reduce((a, o) => a + o.w.step, 0) / notes.length < mid;
        let prev = null;
        for (const o of notes) {
          const yy = y(o.w.step, st.treble), [lo, hi] = st.treble ? [37, 45] : [25, 33];
          // a second (the next step up) goes to the stem's other side
          const side = prev != null && o.w.step - prev.step === 1 && !prev.flipped ? (up ? headW : -headW) : 0;
          o.flipped = side !== 0; prev = { step: o.w.step, flipped: o.flipped };
          const hx = xx + side, hw = head === "noteheadWhole" ? GLYPHS.noteheadWhole.w * k : headW;
          if (mode !== "ring") {
            g.fillStyle = C.ink;
            for (let s2 = hi + 2; s2 <= o.w.step; s2 += 2) hline(y(s2, st.treble), hx - E.ledgerExtension * sp, hx + hw + E.ledgerExtension * sp, E.ledger);
            for (let s2 = lo - 2; s2 >= o.w.step; s2 -= 2) hline(y(s2, st.treble), hx - E.ledgerExtension * sp, hx + hw + E.ledgerExtension * sp, E.ledger);
            const key = `${Math.floor(st.at / line.beatsPerBar)}|${o.w.step}`, had = marks.has(key) ? marks.get(key) : 0;
            if (o.w.acc !== had) { const a = o.w.acc > 0 ? "sharp" : o.w.acc < 0 ? "flat" : "natural"; glyph(g, a, hx - GLYPHS[a].w * k - 0.25 * sp, yy, k, color); }
            marks.set(key, o.w.acc);
            glyph(g, head, hx, yy, k, color);
          } else {
            // your note: an open head, larger, around where you played it
            glyph(g, "noteheadHalf", hx - headW * 0.2, yy, k, color, 1.4, 1.4);
          }
        }
        if (mode !== "ring" && head !== "noteheadWhole") {
          const ys = notes.map((o) => y(o.w.step, st.treble)), from = up ? Math.max(...ys) : Math.min(...ys), to = up ? Math.min(...ys) - 3.5 * sp : Math.max(...ys) + 3.5 * sp;
          const sx = up ? xx + STEM.up[0] * sp - E.stem * sp : xx + STEM.down[0] * sp;
          const a = STEM.up[1] * sp, [ya, yb] = up ? [to, from - a] : [from + a, to];
          g.fillStyle = color; g.fillRect(sx, ya, E.stem * sp, yb - ya);
        }
      }
    };
    voice(s.ref, C.ink);
    voice(s.partner, C.reply);
    voice(s.mine, C.mine, "ring");
    g.globalAlpha = 0.6; voice(s.live, C.mine); g.globalAlpha = 1;
    const now = posNow(beats);
    if (now != null) { g.fillStyle = C.accent; g.fillRect(x(now) + headW / 2 - 1, yTop - 1.5 * sp, 2, yBot - yTop + 3 * sp); }
    cv.setAttribute("aria-label", `The line on a Grand Staff: ${[...s.ref].sort((a, b) => a.start - b.start).map((n) => written(n).name).join(", ")}.`);
  }
  function describe() {
    const what = kind() === "groove" ? "groove" : ROLES[role()].toLowerCase();
    return `The ${what}, ${line.notes.length} notes over ${line.bars} bars${line.chords.length ? `, chords ${line.chords.map((c) => c.name).join(", ")}` : ""}.` +
      (lastTake ? ` You played ${lastTake.length} notes last time.` : "") + (reply.length ? ` The reply has ${reply.length}.` : "");
  }

  // Tapping the grid: a note of your own (◆, along) is kept in the line; anywhere else plays the nearest onset.
  $.grid.addEventListener("click", (e) => {
    if (!hit) return;
    const r = $.grid.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
    if (lastRound && hit.s.extras.size) {
      for (const xr of lastRound.cmp.extras) {
        // where it is drawn (trading: as played), and what is kept (as the guides heard it, as in the list)
        const n = lastRound.notes[xr.played], d = hit.s.mine[xr.played] || n, x0 = hit.x(d.start), x1 = Math.max(x0 + 10, hit.x(d.start + d.len)), y0 = hit.y(d.pitch);
        if (px >= x0 - 4 && px <= x1 + 2 && py >= y0 - 2 && py <= y0 + hit.rh + 2) {
          lastRound.cmp.extras = lastRound.cmp.extras.filter((y) => y !== xr);   // first, so the list follows
          addFocus = -1;
          change(keepNote(line, n));
          $.say.textContent = `Kept your ${nameOf(n.pitch, kind())} on ${placeOf(n.start, line.beatsPerBar)} in the line.`;
          return;
        }
      }
    }
    const all = [...hit.s.ref.map((n) => [n, "line"]), ...hit.s.mine.map((n) => [n, "mine"]), ...hit.s.partner.map((n) => [n, "reply"])];
    let best = null, bd = Infinity;
    for (const [n, voice] of all) {
      if (hit.rs.indexOf(n.pitch) < 0) continue;
      const d = Math.abs(hit.x(n.start) - px) + Math.abs(hit.y(n.pitch) + hit.rh / 2 - py) * 0.5;
      if (d < bd) { bd = d; best = [n, voice]; }
    }
    if (best && bd < 60) audition([{ ...best[0], start: 0 }], best[1]);
  });

  // ── Controls ──
  function refresh() {
    if (!line) return;
    const ex = settings.mode === "exchange";
    $.lean.disabled = !ex;
    for (const k of ["phraseBars", "iStart", "keepTrading"]) $[k].disabled = !ex;
    $.hearLine.disabled = ex;
    $.follow.disabled = ex;
    // what belongs to the other way of playing is out of sight, not just greyed
    root.querySelector(`#${id("ex-opts")}`).hidden = !ex;
    root.querySelector(`#${id("along-opts")}`).hidden = ex;
    $.modeSum.textContent = ex ? "Trading settings" : "Play-along settings";
    $.addEmpty.textContent = ex
      ? "Notes you play in your turn that aren't in the line are listed here after each turn, to hear and add one by one."
      : "Notes you play that aren't in the line are listed here after each time round, to hear and add one by one.";
    $.local.hidden = !shell || running;
    showKeys();
    showWindow();
    showAdds();
    if (!running) showTurn();
    $.step.disabled = $.strength.disabled = $.pocket.disabled = !settings.beat;
    $["keep-mine"].disabled = !lastRound?.cmp?.extras?.length;
    $.undo.disabled = !undo.length;
    $.reset.disabled = line === start;
    $.keep.disabled = !session.length || running;
    $.teach.disabled = !lastTake?.length;
    const parts = describeFeel(feel);
    $.feelOut.textContent = parts ? `The feel: ${parts}.` : "No feel taught yet.";
    $["feel-save"].disabled = $["feel-clear"].disabled = !parts;
    root.querySelector(`#${id("ex-acts")}`).hidden = !ex || !lastTake;
    $["hear-call"].disabled = !call.length;
    $["hear-take"].disabled = $["hear-guided"].disabled = $["use-take"].disabled = !lastTake?.length;
    $["hear-reply"].disabled = $["from-reply"].disabled = !reply.length;
    $.another.disabled = !lastTake?.length || running;
    $.first.disabled = !firstReply.length || reply === firstReply || running;
    $.grid.setAttribute("aria-label", describe());
    if (typeof relayRefresh === "function" && vocabReady) relayRefresh();
    draw();
    onChange?.(summary());
  }
  let vocabReady = false;
  /** The session in a few facts, for whoever frames the panel (the plugin frame's head and status row). */
  function summary() {
    return { title: line.title || STARTERS.find((x) => x.id === settings.source)?.title || "The line", bars: line.bars, beatsPerBar: line.beatsPerBar, bpm: settings.bpm,
      changed: line !== start, running, mode: settings.mode, source: settings.source, kept: session.length,
      input: { host: hostSeen, midi: [...midiNames], keys: !!settings.keyboard, noteSeen } };
  }
  /** The computer keyboard, offered before Start while no instrument has sent a note. */
  function showKeys() {
    $.keysHint.hidden = noteSeen || hostSeen || !!settings.keyboard;
    $.keysHelp.hidden = !settings.keyboard;
  }
  /** How many bars of the take the line holds: four, or fewer near the take's end. */
  const windowBars = () => Math.max(1, Math.min(4, takeTotal - takeFrom));
  const barsWord = (a, b) => (a === b ? `Bar ${a}` : `Bars ${a}–${b}`);
  /** Which bars of an imported take make the line: the From bar field, and steps of four along the take. */
  function showWindow() {
    const on = settings.source === "take" && takeTotal > 0;
    $.window.hidden = !on;
    if (!on) return;
    const last = takeFrom + windowBars();
    $.fromBarLabel.hidden = takeTotal <= 1;
    $.fromBar.max = String(takeTotal);
    if (document.activeElement !== $.fromBar || Number($.fromBar.value) !== takeFrom + 1) $.fromBar.value = String(takeFrom + 1);
    $.windowText.textContent = takeTotal <= 1 ? "The take's one bar" : `of ${takeTotal} · ${barsWord(takeFrom + 1, last).toLowerCase()} make the line`;
    $["bars-back"].hidden = $["bars-on"].hidden = takeTotal <= 4;
    $["bars-back"].disabled = takeFrom <= 0;
    $["bars-on"].disabled = takeFrom + 4 >= takeTotal;
  }
  /** Starts the line at bar `to` + 1 of the take (bounded by its bars); says which bars are the line now. */
  function moveWindow(to) {
    const next = Math.max(0, Math.min(Math.round(Number(to)) || 0, takeTotal - 1));
    if (next === takeFrom) { showWindow(); return; }
    takeFrom = next;
    end();
    loadLine();
    $.say.textContent = `${barsWord(takeFrom + 1, takeFrom + windowBars())} of ${getTake()?.title || "the take"} ${windowBars() === 1 ? "is" : "are"} the line now.`;
  }
  /** My additions: the notes of my own from the last time round (along) or the last turn (trading), by bar, beat and pitch, kept one by one. */
  function additions() { return lastRound ? lastRound.cmp.extras.map((xr) => ({ xr, n: lastRound.notes[xr.played] })).filter((a) => a.n) : []; }
  function addOne(k) {
    const a = additions()[k];
    if (!a) return;
    change(keepNote(line, a.n));
    lastRound.cmp.extras = lastRound.cmp.extras.filter((y) => y !== a.xr);
    addFocus = -1;
    $.say.textContent = `Added your ${nameOf(a.n.pitch, kind())} on ${placeOf(a.n.start, line.beatsPerBar)} to the line. Undo takes it out again.`;
    refresh();
    ($.addList.querySelectorAll("li")[Math.min(k, $.addList.children.length - 1)]?.querySelector("button[data-act=add]") || $.undo).focus();
  }
  function showAdds() {
    const list = additions();
    if (addFocus >= list.length) addFocus = -1;
    $.addEmpty.hidden = list.length > 0;
    const had = $.addList.contains(document.activeElement) ? [...$.addList.children].indexOf(document.activeElement.closest("li")) : -1;
    $.addList.replaceChildren(...list.map((a, k) => {
      const where = placeOf(a.n.start, line.beatsPerBar), name = nameOf(a.n.pitch, kind());
      const listen = el("button", { type: "button", class: "lab-chip", "data-act": "listen", text: "Listen", "aria-label": `Listen to ${name}, ${where}` });
      const add = el("button", { type: "button", class: "lab-chip", "data-act": "add", text: "Add to line", "aria-label": `Add ${name}, ${where}, to the line` });
      listen.addEventListener("click", () => audition([{ ...a.n, start: 0 }], "mine"));
      add.addEventListener("click", () => addOne(k));
      const li = el("li", { "data-k": String(k), "aria-current": String(k === addFocus) }, el("b", { text: name }), el("span", { text: where }), listen, add);
      li.addEventListener("focusin", () => { if (addFocus !== k) { addFocus = k; for (const o of $.addList.children) o.setAttribute("aria-current", String(o === li)); draw(); } });
      li.addEventListener("pointerenter", () => { addFocus = k; for (const o of $.addList.children) o.setAttribute("aria-current", String(o === li)); draw(); });
      li.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
        const rows = [...$.addList.children], to = rows[rows.indexOf(li) + (e.key === "ArrowDown" ? 1 : -1)];
        if (to) { e.preventDefault(); to.querySelector(`button[data-act=${e.target.dataset?.act || "listen"}]`)?.focus(); }
      });
      return li;
    }));
    if (had >= 0) $.addList.children[Math.min(had, list.length - 1)]?.querySelector("button")?.focus();
  }
  const on = (k, f, ev = "change") => $[k].addEventListener(ev, f);
  $.start.addEventListener("click", () => (running ? end() : begin()));
  $["use-keys"].addEventListener("click", () => { settings.keyboard = true; $.keyboard.checked = true; keep(); showInputs(); refresh(); $.start.focus(); });
  // The field takes effect once the number is in (Enter, or leaving the field), not at each digit typed.
  $.fromBar.addEventListener("change", () => moveWindow(Number($.fromBar.value) - 1));
  $.fromBar.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); moveWindow(Number($.fromBar.value) - 1); } });
  $["bars-back"].addEventListener("click", () => moveWindow(takeFrom - 4));
  $["bars-on"].addEventListener("click", () => moveWindow(takeFrom + 4));
  $["bars-hear"].addEventListener("click", () => audition(line.notes, "line"));
  on("announceTurns", () => { settings.announceTurns = $.announceTurns.checked; keep(); });
  on("speakTurns", () => { settings.speakTurns = $.speakTurns.checked; settings.speakChosen = true; keep(); if (!settings.speakTurns) try { globalThis.speechSynthesis?.cancel(); } catch {} });
  on("source", () => { settings.source = $.source.value; keep(); end(); loadLine(); });
  on("bpm", () => {
    const b = ctx && running ? beatAt(ctx.currentTime) : 0;
    setTempo(Number($.bpm.value));
    if (ctx && running) { t0 = ctx.currentTime - b * spb(); until = beatAt(ctx.currentTime); }   // the music goes on from where it is
    keep();
    onChange?.(summary());
  }, "input");
  for (const k of ["click", "hearLine", "beat", "pocket", "scale", "follow", "hearMine", "iStart", "keepTrading"]) on(k, () => { settings[k] = $[k].checked; keep(); refresh(); });
  for (const k of ["showGrid", "showStaff"]) if ($[k]) on(k, () => { settings[k] = $[k].checked; keep(); draw(); });
  if ($.gridLayout) on("gridLayout", () => { settings.gridLayout = $.gridLayout.value; keep(); isoKey = ""; draw(); });
  if ($.gridScale) on("gridScale", () => { settings.gridScale = $.gridScale.checked; keep(); draw(); });
  if ($.gridPlace) on("gridPlace", () => { settings.gridPlace = $.gridPlace.value; keep(); isoKey = ""; draw(); });
  on("keyboard", () => { settings.keyboard = $.keyboard.checked; keep(); showInputs(); showKeys(); onChange?.(summary()); });
  on("hints", () => { settings.hints = $.hints.checked; keep(); if (!settings.hints) showHearing(null); refresh(); });
  on("step", () => { settings.step = $.step.value; keep(); refresh(); });
  on("phraseBars", () => { settings.phraseBars = Number($.phraseBars.value); keep(); end(); call = phraseOf(line); refresh(); });
  for (const r of [$.along, $.exchange]) r.addEventListener("change", () => {
    settings.mode = $.exchange.checked ? "exchange" : "along"; keep(); end();
    history = []; playedPasses = []; lastRound = null; reply = []; firstReply = []; lastTake = null; heard = []; call = phraseOf(line); showHearing(null); refresh();
  });
  on("lean", () => { settings.lean = Number($.lean.value); keep(); }, "input");
  on("strength", () => { settings.strength = Number($.strength.value); keep(); }, "input");
  on("offset", () => { settings.offsetMs = Number($.offset.value); $.offsetOut.textContent = `${settings.offsetMs} ms`; keep(); }, "input");
  on("role", () => { settings.role = $.role.value; keep(); });
  on("chart", () => { settings.chart = $.chart.value; keep(); }, "input");
  on("rhythm", () => { settings.rhythm = $.rhythm.value; keep(); }, "input");
  $["write-call"].addEventListener("click", () => {
    try {
      const l = writtenCall();
      end();
      settings.source = "written"; $.source.value = "written"; keep();
      setLine(l);
      $.say.textContent = `Your call: ${l.title}${settings.rhythm.trim() ? `, on ${settings.rhythm.trim()}` : ""}. Press Start.`;
    } catch (err) { $.say.textContent = err.message; }
  });
  $["hear-prev"].addEventListener("click", () => showHearing(Math.max(0, hearingAt - 1)));
  $["hear-next"].addEventListener("click", () => showHearing(Math.min(heard.length - 1, hearingAt + 1)));
  $["hear-both"].addEventListener("click", () => {
    const h = heard[hearingAt];
    if (!h?.call || !h?.take) return;
    const a = Math.min(h.call.len, 1.5);
    audition([{ ...h.call, start: 0, len: a }], "line");
    audition([{ ...h.take, start: a + 0.25, len: Math.min(h.take.len, 1.5) }], "mine");
  });
  $["hear-call"].addEventListener("click", () => audition(exchanges.at(-1)?.call || call, "line"));
  $["hear-take"].addEventListener("click", () => audition(lastTake || [], "mine"));
  $["hear-guided"].addEventListener("click", () => audition(guides(lastTake || []), "mine"));
  $["hear-reply"].addEventListener("click", () => audition(reply, "reply"));
  const asLine = (notes, title) => ({ ...line, notes: notes.map((n) => ({ ...n })).sort((a, b) => a.start - b.start), bars: phraseBeats() / line.beatsPerBar, title, role: role() });
  $["use-take"].addEventListener("click", () => {
    if (!lastTake?.length) return;
    change(asLine(lastTake, "Your take"));
    call = phraseOf(line); reply = []; firstReply = []; lastRound = null;   // the take is the line: nothing of it is an addition now
    $.say.textContent = "Your take is the line now, as you played it. Undo brings the call back.";
    refresh();
  });
  $["from-reply"].addEventListener("click", () => {
    if (!reply.length) return;
    end();
    change(asLine(reply, "The reply"));
    call = phraseOf(line); lastRound = null;
    $.say.textContent = "The reply is the call now.";
    begin();
  });
  $.another.addEventListener("click", () => {
    if (!lastTake?.length) return;
    exchangeSeed = (exchangeSeed + 7151) >>> 0;
    reply = replyFor(lastTake, exchanges.at(-1)?.call || call, exchangeSeed);
    if (exchanges.length) exchanges.at(-1).reply = reply;
    if (settings.keepTrading) call = reply.map((n) => ({ ...n }));
    audition(reply, "reply");
    $.say.textContent = "Another reply, from the same take.";
    refresh();
  });
  $.first.addEventListener("click", () => {
    reply = firstReply;
    if (exchanges.length) exchanges.at(-1).reply = reply;
    if (settings.keepTrading) call = reply.map((n) => ({ ...n }));
    audition(reply, "reply");
    $.say.textContent = "Back to the first reply.";
    refresh();
  });
  $["keep-mine"].addEventListener("click", () => {
    if (!lastRound?.cmp?.extras?.length) return;
    let next = line;
    for (const xr of lastRound.cmp.extras) next = keepNote(next, lastRound.notes[xr.played]);
    const n = lastRound.cmp.extras.length;
    change(next);
    lastRound.cmp.extras = [];
    $.say.textContent = `Kept ${n === 1 ? "your note" : `your ${n} notes`} in the line.`;
    refresh();
  });
  $.undo.addEventListener("click", () => { if (!undo.length) return; line = undo.pop(); history = []; playedPasses = []; call = phraseOf(line); $.say.textContent = "The line is back as it was before that change."; refresh(); });
  $.reset.addEventListener("click", () => { if (line === start) return; undo.push(line); line = start; history = []; playedPasses = []; call = phraseOf(line); $.say.textContent = "Back to the starting line. Undo brings the changes back."; refresh(); });

  // Teach this feel: a separate, deliberate choice, from the last take.
  $.teach.addEventListener("click", () => {
    if (!lastTake?.length) return;
    feel = teachFeel(feel, lastTake, { role: role(), step: stepBeats() });
    write("tp-practice-feel", feel);
    $.say.textContent = `The feel learned from that take: where your attacks sat in ${STEPS.find(([v]) => v === settings.step)[1]}, how hard and how long. Not the notes.`;
    refresh();
  });
  $["feel-clear"].addEventListener("click", () => { feel = emptyFeel(); write("tp-practice-feel", feel); $.say.textContent = "The feel is forgotten here. A saved copy stays where you saved it."; refresh(); });
  $["feel-save"].addEventListener("click", () => save(new Blob([JSON.stringify(feel, null, 2) + "\n"], { type: "application/json" }), "feel.motifs-exchange.json"));
  $["feel-open"].addEventListener("click", async () => {
    if (openFile) { try { const { bytes } = await openFile("*.json"); takeFeel(new TextDecoder().decode(bytes)); } catch (err) { $.say.textContent = err.message; } }
    else $.feelFile.click();
  });
  $.feelFile.addEventListener("change", async () => { const f = $.feelFile.files?.[0]; if (f) takeFeel(await f.text()); $.feelFile.value = ""; });
  function takeFeel(t) {
    try { feel = loadFeel(t); write("tp-practice-feel", feel); $.say.textContent = `Feel opened: ${describeFeel(feel)}.`; }
    catch (err) { $.say.textContent = err.message; }
    refresh();
  }
  function save(blob, name) {
    if (saveFile) return saveFile(blob, name);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }

  // Keep this practice: one MIDI file, the line or the calls, you (with your breath) and the replies, as played.
  function sessionMidi() {
    if (!session.length) return null;
    const ex = settings.mode === "exchange";
    const abs = (list, at) => list.map((n) => ({ ...n, start: n.start + at }));
    const parts = [
      { name: ex ? "The calls" : "The line", notes: session.flatMap((s) => abs(s.line, s.at)) },
      { name: "You", notes: session.flatMap((s) => abs(s.you, s.at)), cc: session.flatMap((s) => abs(s.cc || [], s.at)) },
      { name: "The replies", notes: session.flatMap((s) => abs(s.partner, s.at)) },
    ].filter((p) => p.notes.length);
    const lastBeat = Math.max(...parts.flatMap((p) => p.notes.map((n) => n.start + n.len)), 1);
    const P = ex ? phraseBeats() : L(), chords = [];
    for (let r = 0; r * P < lastBeat; r++) for (const c of line.chords) if (c.start < P) chords.push({ ...c, start: c.start + r * P });
    const bytes = practiceSmf(parts.map((p, i) => ({ ...p, channel: kind() === "groove" ? 9 : i })), { bpm: settings.bpm, beatsPerBar: line.beatsPerBar, chords });
    return { bytes, title: `Practice: ${line.title || "a line"}`, parts: parts.map((p) => p.name), bars: Math.ceil(lastBeat / line.beatsPerBar), bpm: settings.bpm };
  }
  $.keep.addEventListener("click", async () => {
    const got = sessionMidi();
    if (!got) return;
    const { bytes, title, parts } = got;
    try {
      $.keep.disabled = true;
      if (keepTake) $.say.textContent = await keepTake(bytes, { title, parts });
      else { save(new Blob([bytes], { type: "audio/midi" }), `${title.replace(/[\\/:*?"<>|]/g, "-")}.mid`); $.say.textContent = "The practice is saved as a MIDI file."; }
    } catch (err) { $.say.textContent = `Couldn't keep it (${err.message}). Nothing is lost here: try again.`; }
    refresh();
  });
  globalThis.addEventListener?.("resize", () => draw());

  // ── Pass it round the band (after Motifs Relay) ──
  let scoreModels = [], vocab = [], relayShown = null, relayPin = -1;
  try { if (settings.keepVocabulary) vocab = readVocabulary(read("tp-practice-vocabulary", { format: "motifs-relay/1", phrases: [] })); } catch { vocab = []; }
  const keepVocab = () => { if (settings.keepVocabulary) write("tp-practice-vocabulary", JSON.parse(vocabularyJson(vocab))); };
  const ROLE_NAMES = { lead: "melody", comp: "keys", bass: "bass", kit: "drums" };
  const BAND_LEADS = { lead: "keys", comp: "keys", bass: "bass", kit: "kick" };
  /** What goes round: a bar of the last take (with its call and chords), or a remembered one. */
  function relaySource() {
    const from = $.relayFrom.value;
    if (from !== "take") {
      const e = vocab[Number(from)];
      return e ? { ...fromVocabulary(e), title: e.name } : null;
    }
    if (!lastTake?.length) return null;
    const b = Number($.relayBar.value) * 4, inBar = (ns) => ns.filter((n) => n.start >= b - 1e-9 && n.start < b + 4 - 1e-9).map((n) => ({ ...n, start: n.start - b, len: Math.min(n.len, b + 4 - n.start) })).sort((x, y) => x.start - y.start || x.pitch - y.pitch);
    const callNow = settings.mode === "exchange" ? exchanges.at(-1)?.call || call : line.notes;
    const chords = line.chords.filter((c) => c.start < b + 4 - 1e-9 && c.start + c.len > b + 1e-9).map((c) => ({ ...c, start: Math.max(0, c.start - b), len: Math.min(c.start + c.len, b + 4) - Math.max(c.start, b) }));
    return { notes: inBar(lastTake), call: inBar(callNow), cc: lastCc.filter((c) => c.start >= b && c.start < b + 4).map((c) => ({ ...c, start: c.start - b })), chords: chords.length ? chords : [{ start: 0, len: 4, name: chordAt(line.chords, b)?.name || "C" }], role: role(), bpm: settings.bpm, title: line.title || "my take" };
  }
  function oneBar(text) {
    const names = String(text || "").trim().split(/\s+/).filter(Boolean);
    if (!names.length || names.length > 2 || names.some((n) => !parseChord(n))) throw new Error(`Write one or two chords for a bar, like G7 or Dm7 G7 ("${text}" isn't one this reads).`);
    return names.map((name, i) => ({ start: (i * 4) / names.length, len: 4 / names.length, name }));
  }
  function relayStay() {
    const src = relaySource(), box = root.querySelector(`#${id("stay")}`);
    box.replaceChildren();
    if (!src) { box.append(el("span", { class: "lab-hint", text: "Play a take first, or choose a remembered one." })); return; }
    if (src.pin != null && $.relayFrom.value !== "take") relayPin = src.pin;
    if (relayPin >= src.notes.length) relayPin = -1;
    src.notes.forEach((n, i) => {
      const b = el("button", { type: "button", class: "lab-chip", "aria-pressed": String(i === relayPin), title: `On ${placeOf(n.start, 4)}` , text: nameOf(n.pitch, src.role === "kit" ? "groove" : "line") });
      b.addEventListener("click", () => { relayPin = relayPin === i ? -1 : i; relayStay(); if (relayShown) computeRelay(); });
      box.append(b);
    });
  }
  /** The relay's four bars, part by part, in beats from its start: { parts: { role: [{ …, from }] }, bed, donor, pinned }. */
  function computeRelay() {
    const src = relaySource();
    if (!src) throw new Error("Play a take first (along or in an exchange), or choose a remembered one.");
    if (!src.notes.length) throw new Error("That bar of your take has no notes. Choose another bar.");
    const next = oneBar($.relayNext.value), last = oneBar($.relayLast.value);
    const opt = { solo: settings.relaySolo, scale: settings.scale, beat: settings.beat, step: stepBeats(), strength: settings.strength / 100, shift: settings.relayShift };
    const cells = relayCells(src.notes, { chords: src.chords, role: src.role, pin: relayPin });
    const bank = vocab.map(fromVocabulary);
    const donor = settings.relayBorrow ? closestTake({ role: src.role, notes: src.notes }, bank) : null;
    const four = donor ? borrowEnding(cells, relayCells(donor.notes, { chords: donor.chords, role: donor.role })) : cells;
    const solo = relayBar(cells, { ...opt, chords: next });
    const all = relayBar(four, { ...opt, chords: last, ensemble: true });
    if (settings.relayFill) {
      const model = settings.replyWith !== "scale" ? scoreModels[Number(settings.replyWith)] : null;
      if (model) {
        try {
          let extra = model.fill({ chords: last, onsets: all.onsets, busy: all.parts.lead, seed: exchangeSeed + vocab.length });
          if (settings.scale) extra = extra.map((n) => ({ ...n, pitch: nearestIn(n.pitch, chordScale(parseChord(chordAt(last, n.start)?.name) || parseChord("C"))) }));
          all.parts.lead.push(...extra);
        } catch { /* no fill from the model this time */ }
      }
      const lead = all.parts.lead, end = lead.at(-1), pinnedEnd = all.pinned.some((p) => Math.abs(p.t - end?.start) < 1e-6);
      if (end && !donor && !pinnedEnd) { const ch = parseChord(chordAt(last, end.start)?.name); if (ch) end.pitch = nearestIn(end.pitch, ch.tones.filter((t) => t !== ((lead.at(-2)?.pitch ?? -1) % 12 + 12) % 12)); }
      lead.sort((a, b) => a.start - b.start);
    }
    let banded = null;
    if (band && settings.relayBand) {
      try {
        banded = band({ chords: last, next: next[0]?.name, onsets: all.onsets, role: src.role, seed: exchangeSeed + Number($.relayBar.value || 0) });
        for (const r of ["comp", "bass", "kit"]) all.parts[r] = banded.parts[r];
      } catch { banded = null; /* the relay's own bar 4 */ }
    }
    const parts = { lead: [], comp: [], bass: [], kit: [] };
    const put = (r, ns, at, from) => parts[r].push(...ns.map((n) => ({ ...n, start: n.start + at, from })));
    put(src.role, src.call, 0, "call");
    put(src.role, src.notes, 4, "take");
    for (const r of Object.keys(parts)) { put(r, solo.parts[r], 8, "relay"); put(r, all.parts[r], 12, "relay"); }
    const bed = settings.relayBed ? [...guideChords(src.chords), ...guideChords(src.chords).map((n) => ({ ...n, start: n.start + 4 })), ...guideChords(next).map((n) => ({ ...n, start: n.start + 8 }))] : [];
    return { parts, bed, donor, pinned: [...solo.pinned.map((p) => ({ ...p, t: p.t + 8 })), ...all.pinned.map((p) => ({ ...p, t: p.t + 12 }))], src, chords: [src.chords, src.chords, next, last], solo, all, next, last, banded };
  }
  function relayVoice(r, from) { return from === "call" ? "line" : from === "take" ? "mine" : "reply"; }
  function playRelay(rl) {
    if (!audio()) return;
    ctx.resume?.();
    const at = ctx.currentTime + 0.1, sp = spb();
    for (const [r, ns] of Object.entries(rl.parts)) for (const n of ns) {
      if (r === "kit") drum(at + n.start * sp, n.pitch, n.vel || 90);
      else tone(at + n.start * sp, n.pitch, n.len * sp, n.vel || 90, relayVoice(r, n.from));
    }
    for (const n of rl.bed) tone(at + n.start * sp, n.pitch, n.len * sp, n.vel, "line");
  }
  function relayWords(rl) {
    const p = rl.pinned.map((x) => `${nameOf(x.pitch)} over ${x.chord}`);
    return `Bar 3: the ${ROLE_NAMES[settings.relaySolo]} takes up your gesture over ${rl.next.map((c) => c.name).join(" ")}. Bar 4: ${rl.banded ? `the band plays it over ${rl.last.map((c) => c.name).join(" ")}, the ${BAND_LEADS[rl.src.role]} leading with your rhythm` : `everyone shares it over ${rl.last.map((c) => c.name).join(" ")}`}.` +
      (p.length ? ` The note that stays: ${p.join(", then ")}.` : "") + (rl.donor ? ` Bar 4's ending is borrowed from ${rl.donor.name}.` : settings.relayBorrow ? " Nothing remembered to borrow from yet." : "");
  }
  function drawRelay() {
    const rl = relayShown, cv = $.grid, dpr = globalThis.devicePixelRatio || 1, W = cv.clientWidth || 600, H = cv.clientHeight || 260;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const g = cv.getContext("2d");
    if (!g) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const css = getComputedStyle(cv), v = (k, d) => css.getPropertyValue(k).trim() || d;
    const C = { grid: v("--vp-grid", "#ddd4c4"), call: v("--vp-note", "#2f6c70"), take: v("--vp-cc", "#a8661a"), relay: v("--vp-note2", "#5b5f9e"), ink: v("--ink", "#2a2620"), muted: v("--muted", "#7a7266"), accent: v("--accent", "#9c4423") };
    g.clearRect(0, 0, W, H);
    const left = 58, top = 20, bands = ["lead", "comp", "bass", "kit"], bh = (H - top - 4) / 4, x = (b) => left + (b / 16) * (W - left - 6);
    g.font = "600 12px system-ui, sans-serif"; g.textBaseline = "middle";
    rl.chords.forEach((cs, i) => { g.fillStyle = C.ink; g.fillText(cs.map((c) => c.name).join(" "), x(i * 4) + 3, 10); });
    for (let b = 0; b <= 16; b++) { g.strokeStyle = C.grid; g.lineWidth = b % 4 === 0 ? 2 : 1; g.beginPath(); g.moveTo(x(b), top); g.lineTo(x(b), H - 4); g.stroke(); }
    // Each band to its own range (Relay's plots): melody, keys, bass, drums, top to bottom.
    bands.forEach((r, k) => {
      const y0 = top + k * bh, ns = rl.parts[r];
      g.fillStyle = C.muted; g.font = "11px system-ui, sans-serif"; g.fillText(ROLES[r], 2, y0 + bh / 2);
      g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(left, y0); g.lineTo(W - 6, y0); g.stroke();
      if (!ns.length) return;
      const lo = Math.min(...ns.map((n) => n.pitch)), hi = Math.max(...ns.map((n) => n.pitch)), span = Math.max(1, hi - lo), rh = Math.max(3, Math.min(8, (bh - 6) / (span + 1)));
      const y = (p) => y0 + 3 + (1 - (p - lo) / span) * (bh - 6 - rh);
      for (const n of ns) {
        g.fillStyle = n.from === "call" ? C.call : n.from === "take" ? C.take : C.relay;
        g.globalAlpha = n.from === "relay" ? 0.75 : 0.6;
        g.fillRect(x(n.start), y(n.pitch), Math.max(3, x(n.start + n.len) - x(n.start) - 1), rh);
        g.globalAlpha = 1;
      }
    });
    for (const p of rl.pinned) { const xx = x(p.t); g.beginPath(); g.arc(xx + 3, top + 6, 4, 0, 7); g.fillStyle = C.accent; g.fill(); }
    hit = null;
  }
  function relayRefresh() {
    const ok = !!relaySource();
    for (const k of ["relay-play", "relay-practice", "relay-keep", "remember"]) $[k].disabled = !ok;
    $["relay-practice"].disabled = $["relay-keep"].disabled = !ok || !relayShown;
    $.forget.disabled = $["vocab-save"].disabled = !vocab.length;
    $.vocabList.replaceChildren(...(vocab.length ? vocab.map((e, i) => el("option", { value: String(i), text: `${e.name} (${ROLES[e.role]}, ${e.grid})` })) : [el("option", { value: "", text: "none yet" })]));
    const was = $.relayFrom.value;
    $.relayFrom.replaceChildren(el("option", { value: "take", text: "my last take" }), ...vocab.map((e, i) => el("option", { value: String(i), text: e.name })));
    $.relayFrom.value = [...$.relayFrom.options].some((o) => o.value === was) ? was : "take";
    const bars = lastTake?.length ? Math.max(1, Math.ceil(Math.max(...lastTake.map((n) => n.start + 0.01)) / 4)) : 1, wasBar = $.relayBar.value;
    $.relayBar.replaceChildren(...Array.from({ length: bars }, (_, i) => el("option", { value: String(i), text: String(i + 1) })));
    $.relayBar.value = Number(wasBar) < bars ? wasBar : "0";
    $.relayBar.disabled = $.relayFrom.value !== "take";
    relayStay();
  }
  const relayGo = (playIt) => {
    try {
      relayShown = computeRelay();
      root.querySelector(`#${id("relay-say")}`).textContent = relayWords(relayShown);
      if (playIt) { end(); playRelay(relayShown); }
      draw();
    } catch (err) { root.querySelector(`#${id("relay-say")}`).textContent = err.message; }
    relayRefresh();
  };
  $["relay-play"].addEventListener("click", () => relayGo(true));
  for (const k of ["relayShift", "relayFill", "relayBorrow", "relayBed", "relayBand"]) if ($[k]) on(k, () => { settings[k] = $[k].checked; keep(); if (relayShown) relayGo(false); });
  on("relaySolo", () => { settings.relaySolo = $.relaySolo.value; keep(); if (relayShown) relayGo(false); });
  on("relayFrom", () => { relayPin = -1; relayRefresh(); if (relayShown) relayGo(false); });
  on("relayBar", () => { relayPin = -1; relayRefresh(); if (relayShown) relayGo(false); });
  for (const k of ["relayNext", "relayLast"]) on(k, () => { if (relayShown) relayGo(false); });
  $["relay-practice"].addEventListener("click", () => {
    if (!relayShown) return;
    const r = settings.relaySolo, notes = relayShown.solo.parts[r];
    const over = relayShown.next.map((c) => c.name).join(" ");
    end();
    change({ notes: notes.map((n) => ({ ...n })), bars: 1, beatsPerBar: 4, chords: relayShown.next, kind: r === "kit" ? "groove" : "line", role: r, title: `Bar 3, the ${ROLE_NAMES[r]}` });
    relayShown = null;
    $.say.textContent = `Bar 3 is your call now: the ${ROLE_NAMES[r]} over ${over}. Press Start, or exchange phrases with it.`;
    refresh();
  });
  $["relay-keep"].addEventListener("click", async () => {
    if (!relayShown) return;
    const rl = relayShown, src = rl.src;
    const tracks = [["lead", "Melody", 0], ["comp", "Keys", 2], ["bass", "Bass", 1], ["kit", "Drums", 9]]
      .map(([r, name, channel]) => ({ name, channel, notes: rl.parts[r], cc: r === src.role ? (src.cc || []).map((c) => ({ ...c, start: c.start + 4 })) : [] })).filter((t) => t.notes.length);
    if (rl.bed.length) tracks.push({ name: "Guide chords", channel: 4, notes: rl.bed });
    const chords = rl.chords.flatMap((cs, i) => cs.map((c) => ({ ...c, start: c.start + i * 4 })));
    const bytes = practiceSmf(tracks, { bpm: settings.bpm, beatsPerBar: 4, chords });
    const title = `Relay: ${src.title}`;
    const say = root.querySelector(`#${id("relay-say")}`);
    try {
      if (keepTake) say.textContent = await keepTake(bytes, { title, parts: tracks.map((t) => t.name) });
      else { save(new Blob([bytes], { type: "audio/midi" }), `${title.replace(/[\\/:*?"<>|]/g, "-")}.mid`); say.textContent = "The relay is saved as a MIDI file."; }
    } catch (err) { say.textContent = `Couldn't keep it (${err.message}).`; }
  });
  $.remember.addEventListener("click", () => {
    const src = relaySource(), say = root.querySelector(`#${id("relay-say")}`);
    if (!src || $.relayFrom.value !== "take") { say.textContent = "Choose my last take to remember a bar of it."; return; }
    if (vocab.length >= 48) { say.textContent = "The vocabulary holds 48 takes. Forget one first."; return; }
    const name = $.vocabName.value.trim() || `${src.chords.map((c) => c.name).join(" ")} · bar ${Number($.relayBar.value) + 1}`;
    const { list, skipped } = mergeVocabulary(vocab, [vocabularyEntry({ name, role: src.role, chords: src.chords, bpm: settings.bpm, pin: relayPin, notes: src.notes, call: src.call, cc: src.cc })]);
    vocab = list; keepVocab();
    say.textContent = skipped ? "That take is already remembered." : `Remembered “${name}”.${settings.keepVocabulary ? "" : " It lasts until the page closes unless you save the vocabulary or keep it on this computer."}`;
    $.vocabName.value = "";
    relayRefresh();
  });
  $.forget.addEventListener("click", () => {
    const i = Number($.vocabList.value);
    if (!vocab[i]) return;
    const name = vocab[i].name;
    vocab = vocab.filter((_, k) => k !== i); keepVocab();
    root.querySelector(`#${id("relay-say")}`).textContent = `Forgot “${name}”. It's out of future borrowing.`;
    relayRefresh();
  });
  $["vocab-save"].addEventListener("click", () => save(new Blob([vocabularyJson(vocab)], { type: "application/json" }), "vocabulary.motifs-relay.json"));
  const takeVocab = (t) => {
    const say = root.querySelector(`#${id("relay-say")}`);
    try { const { list, skipped } = mergeVocabulary(vocab, readVocabulary(t)); const added = list.length - vocab.length; vocab = list; keepVocab(); say.textContent = `Added ${added} take${added === 1 ? "" : "s"}${skipped ? `, ${skipped} already here or past 48` : ""}.`; }
    catch (err) { say.textContent = err.message; }
    relayRefresh();
  };
  $["vocab-open"].addEventListener("click", async () => {
    if (openFile) { try { const { bytes } = await openFile("*.json"); takeVocab(new TextDecoder().decode(bytes)); } catch (err) { root.querySelector(`#${id("relay-say")}`).textContent = err.message; } }
    else $.vocabFile.click();
  });
  $.vocabFile.addEventListener("change", async () => { const f = $.vocabFile.files?.[0]; if (f) takeVocab(await f.text()); $.vocabFile.value = ""; });
  on("keepVocabulary", () => {
    settings.keepVocabulary = $.keepVocabulary.checked; keep();
    if (settings.keepVocabulary) keepVocab(); else { try { store?.removeItem?.("tp-practice-vocabulary"); } catch {} }
  });
  on("replyWith", () => { settings.replyWith = $.replyWith.value; keep(); });
  async function lookForModels() {
    if (!models) return;
    try {
      scoreModels = await models();
      $.replyWith.replaceChildren(el("option", { value: "scale", text: "the chord scale" }), ...scoreModels.map((m, i) => el("option", { value: String(i), text: `the model “${m.title}”` })));
      $.replyWith.value = [...$.replyWith.options].some((o) => o.value === settings.replyWith) ? settings.replyWith : "scale";
      settings.replyWith = $.replyWith.value;
    } catch { /* no models: the chord scale answers */ }
  }
  lookForModels();

  vocabReady = true;
  showVoice();
  loadLine();
  showInputs();
  relayRefresh();

  return {
    /** Notes and breath coming in from outside the page: [{ ms, status, d1, d2 }], ms on this page's performance clock. */
    heard(events) {
      if (!hostSeen) { hostSeen = true; showInputs(); showKeys(); onChange?.(summary()); }
      const now = performance.now();
      for (const e of events) if (now - e.ms < 3000) message(e.ms, e.status, e.d1, e.d2, "host");
    },
    /** For tests: the line now, the panel's settings and what an exchange holds. */
    state: () => ({ line, settings: { ...settings }, running, rounds: session.length, call, reply, firstReply, lastTake, lastCc, heard, exchanges: exchanges.length, feel, lastRound, relay: relayShown, vocab, models: scoreModels.length,
      turn: { phase: $.turn.dataset.phase, text: $.turnText.textContent }, takeWindow: { from: takeFrom, total: takeTotal, bars: windowBars() }, additions: additions().map((a) => a.n) }),
    /** The session as one MIDI file (the line or the calls, you, the replies), or null before anything was played. */
    sessionMidi,
    /** The facts the frame shows (title, bars, tempo, changed, input). */
    summary: () => summary(),
    /** Starts the line at bar `n` of an imported take (from 1), as the From bar field does. */
    takeBarsFrom(n) { moveWindow(Number(n) - 1); },
    /** Looks again for score-line models (after the library changed). */
    lookForModels,
    /** Starts from the take getTake() gives now (after the page chose one), as choosing it in Start from does. */
    useTake({ fromBar = 1 } = {}) { settings.source = "take"; $.source.value = "take"; takeFrom = Math.max(0, fromBar - 1); keep(); end(); loadLine(); },
    /** Starts or stops, as the Start button does. */
    toggle() { $.start.click(); },
    /** Focus the From bar field (to choose other bars of an imported take). */
    focusBars() { ($.fromBarLabel.hidden ? $["bars-hear"] : $.fromBar).focus(); },
  };
}
