/**
 * The GloriArp page: a mode switch, Listen and Play, what to play over, and
 * the take's few knobs. Everything it does goes through controller.ts.
 */
import { type Mode, type ScoreLineResult, type DrumResult, describeAxes, type Axes } from "@enkerli/learner";
import { getTheme, setTheme as applyTheme } from "@enkerli/ui/theme";
import { createTransport, bindPlayKey } from "@enkerli/ui/transport";
import { createPlayhead } from "@enkerli/ui/playhead";
import type { PlayState } from "@enkerli/ui/playback";
import { octaveOf } from "@enkerli/theory";
import { dressPage, SOURCES } from "./look.js";
import { Controller, REST_SLOT, SLOTS, SOUNDS, type Direction, type Source, type Theme, type UiState } from "./controller";

declare global {
  interface Window {
    __ENKERLI__?: { framework?: string; post?: (s: string) => void; receive?: (id: string, payload: unknown) => void };
  }
}

const bridge = (window.__ENKERLI__ ??= {});
const c = new Controller({
  send(id, payload) {
    bridge.post?.("enkerli " + JSON.stringify({ id, payload: payload ?? null }));
  },
});
// The suite's frame and controls, before anything below reads the page (look.js). The fields keep their ids.
const { frame, mode: modeStrip, source: sourceStrip, pads } = dressPage();
bridge.receive = (id, payload) => c.receive(id, payload);

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

// Display and play, in the frame's head. The page follows the computer's light or dark, like every piece's, until the
// musicker picks one; that choice lives in the plugin's saved state, not only the WebView's. The theme is put on the page
// only when the saved choice changes, so ?theme=dark in the address holds.
let shownTheme: Theme = "system";
function showTheme() {
  if (c.ui.theme === shownTheme) return;
  shownTheme = c.ui.theme;
  applyTheme(shownTheme === "system" ? "auto" : shownTheme);
}
showTheme();
frame.cluster?.update({ onThemeChange: () => { const t = getTheme(); c.setTheme(t === "auto" ? "system" : t); } } as object);
const LABEL: Record<Mode, string> = { comping: "Comping", bass: "Bass", melody: "Melody", drums: "Drums" };

modeStrip.update({ onChange: (m) => c.setMode(m as Mode) });

const listen = $<HTMLInputElement>("listen");
const play = $<HTMLInputElement>("play");
const thru = $<HTMLInputElement>("thru");
const chordNotes = $<HTMLInputElement>("chordNotes");
const ownPort = $<HTMLInputElement>("ownPort");
const ownPortRow = $("ownPortRow");
const follow = $<HTMLInputElement>("follow");
const evolve = $<HTMLInputElement>("evolve");
const progression = $<HTMLInputElement>("progression");
const learnOver = $<HTMLInputElement>("learnOver");
const bars = $<HTMLSelectElement>("bars");
const variation = $<HTMLInputElement>("variation");
const wander = $<HTMLInputElement>("wander");
const rounds = $<HTMLSelectElement>("rounds");
const pocket = $<HTMLInputElement>("pocket");
const gate = $<HTMLSelectElement>("gate");
const slide = $<HTMLInputElement>("slide");
const rhythm = $<HTMLInputElement>("rhythm");
const change = $<HTMLInputElement>("change");
const scoreModel = $<HTMLSelectElement>("scoreModel");
const busy = $<HTMLSelectElement>("busy");
const wide = $<HTMLSelectElement>("wide");
const keyChoice = $<HTMLSelectElement>("keyChoice");
const folk = $<HTMLInputElement>("folk");
const patternCh = $<HTMLSelectElement>("patternCh");
const chordCh = $<HTMLSelectElement>("chordCh");
const outCh = $<HTMLSelectElement>("outCh");
const keepTakes = $<HTMLInputElement>("keepTakes");
const style = $<HTMLSelectElement>("style");

function channels(sel: HTMLSelectElement, zero: string) {
  sel.add(new Option(zero, "0"));
  for (let i = 1; i <= 16; i++) sel.add(new Option(String(i), String(i)));
}
channels(patternCh, "Any");
channels(chordCh, "None");
channels(outCh, "Auto (drums on 10)");

// Its own sound: none, or one of Clair's. The menu shows what plays now (in the Mac app, Clearwater unless changed).
const sound = $<HTMLSelectElement>("sound");
sound.add(new Option("None (MIDI out only)", "off"));
for (const name of SOUNDS) sound.add(new Option(`Clair: ${name}`, name));
sound.onchange = () => c.setSettings({ sound: sound.value });

// Tap to play
const tapOn = $<HTMLInputElement>("tapOn");
const tapCh = $<HTMLSelectElement>("tapCh");
const tapBase = $<HTMLInputElement>("tapBase");
const memory = $<HTMLInputElement>("memory");
const idea = $<HTMLInputElement>("idea");
for (let i = 1; i <= 16; i++) tapCh.add(new Option(String(i), String(i)));
tapOn.onchange = () => c.setSettings({ tapping: tapOn.checked });
tapCh.onchange = () => c.setSettings({ tapChannel: Number(tapCh.value) });
const steerOn = $<HTMLInputElement>("steerOn");
steerOn.onchange = () => c.setSettings({ steer: steerOn.checked });
tapBase.onchange = () => {
  const n = Math.round(Number(tapBase.value));
  if (n >= 0 && n <= 127 - SLOTS) c.setSettings({ tapBase: n });
};
memory.onchange = () => c.setMemory(memory.value);
idea.onchange = () => c.setIdea(idea.value);
$("fillMemory").onclick = () => c.fillMemory();
$("keepChoices").onclick = () => c.keepChoices();
// Pressed, not clicked: a tap lands when the finger goes down, as on a pad. Each pad's slot is drawTapping's.
let padSlots: number[] = [];
pads.update({ onChoose: (i) => { if (padSlots[i] !== undefined) c.tap(padSlots[i]); } });

/** A MIDI note's name, middle C (60) as C4, the suite's convention (CONVENTIONS.md). */
const NOTE_NAMES = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
const noteName = (n: number) => `${NOTE_NAMES[n % 12]}${octaveOf(n)}`;

listen.onchange = () => c.setSettings({ listening: listen.checked });
play.onchange = () => c.setSettings({ playing: play.checked });
thru.onchange = () => c.setSettings({ thru: thru.checked });
chordNotes.onchange = () => c.setSettings({ chordNotes: chordNotes.checked });
ownPort.onchange = () => c.setSettings({ listenToOwnPort: ownPort.checked });
patternCh.onchange = () => c.setSettings({ patternChannel: Number(patternCh.value) });
chordCh.onchange = () => c.setSettings({ chordChannel: Number(chordCh.value) });
follow.onchange = () => c.setUi({ follow: follow.checked });
evolve.onchange = () => c.setUi({ evolve: evolve.checked }, { retake: false });
progression.onchange = () => c.setUi({ progression: progression.value });
const libProgression = $<HTMLSelectElement>("libProgression");
libProgression.onchange = () => { const f = libProgression.value; libProgression.value = ""; c.playOverProgression(f); };
learnOver.onchange = () => c.setUi({ learnOver: learnOver.value }, { retake: false });
bars.onchange = () => c.setUi({ bars: Number(bars.value) });
variation.onchange = () => c.setSlider("variation", Number(variation.value));
wander.onchange = () => c.setSlider("wander", Number(wander.value));
rounds.onchange = () => c.setUi({ rounds: Number(rounds.value) });
pocket.onchange = () => c.setSlider("pocket", Number(pocket.value));
gate.onchange = () => c.setUi({ gate: gate.value as typeof c.ui.gate });
slide.onchange = () => c.setSlider("slide", Number(slide.value));
rhythm.onchange = () => c.setUi({ rhythm: rhythm.value.trim() });
change.onchange = () => c.setSlider("change", Number(change.value));
$("holdPass").onclick = () => c.holdPass();
$("releasePass").onclick = () => c.releasePass();
scoreModel.onchange = () => c.chooseScoreModel(scoreModel.value);
busy.onchange = () => c.setUi({ busy: Number(busy.value) });
wide.onchange = () => c.setUi({ wide: Number(wide.value) });
keyChoice.onchange = () => c.setUi({ keyChoice: keyChoice.value as "auto" | "major" | "minor" });
$("notThis").onclick = () => c.newTake();
folk.onchange = () => c.setUi({ folk: Number(folk.value) });
const SHAPES = ["turnBack", "arch", "beatTones", "motifs"] as const;
const shapeInputs = SHAPES.map((k) => [k, $<HTMLInputElement>(`shape-${k}`)] as const);
for (const [k, el] of shapeInputs) el.onchange = () => c.setShape(k, Number(el.value));
$("offerLines").onclick = () => c.offerLines();
const wordName = $<HTMLInputElement>("wordName"), wordSteer = $<HTMLInputElement>("wordSteer"), wordSteerOn = $<HTMLInputElement>("wordSteerOn");
$("wordList").replaceChildren(...c.lineTerms().map((w) => new Option(w, w)));
wordName.onchange = () => c.setWord(wordName.value);
const wordHint = $<HTMLSelectElement>("wordHint");
wordHint.onchange = () => c.setWordHint(wordHint.value);
for (const id of ["wordNot", "wordBit", "wordVery", "wordAll"]) {
  const b = $<HTMLButtonElement>(id);
  b.onclick = () => c.sayOfLine(Number(b.dataset.amount));
}
$("worksNo").onclick = () => c.wordWorks("no");
$("worksYes").onclick = () => c.wordWorks("yes");
$("worksGreat").onclick = () => c.wordWorks("great");
wordSteerOn.onchange = () => c.steerWord(wordSteerOn.checked ? Number(wordSteer.value) : null);
wordSteer.onchange = () => { if (wordSteerOn.checked) c.steerWord(Number(wordSteer.value)); };
$("setA").onclick = () => c.setLine("A");
$("setB").onclick = () => c.setLine("B");
$("clearAB").onclick = () => c.clearLines();
const libQurve = $<HTMLSelectElement>("libQurve");
libQurve.onchange = () => { const f = libQurve.value; libQurve.value = ""; c.followQurve(f); };
$("dropContour").onclick = () => c.dropContour();
const drumModel = $<HTMLSelectElement>("drumModel"), drumStyle = $<HTMLSelectElement>("drumStyle"), drumBusy = $<HTMLSelectElement>("drumBusy");
const drumNudge = $<HTMLInputElement>("drumNudge"), fillEvery = $<HTMLSelectElement>("fillEvery"), feel = $<HTMLInputElement>("feel");
drumModel.onchange = () => c.chooseDrumModel(drumModel.value);
drumStyle.onchange = () => c.setUi({ drumStyle: drumStyle.value });
drumBusy.onchange = () => c.setUi({ drumBusy: Number(drumBusy.value) });
drumNudge.onchange = () => c.setUi({ drumNudge: Number(drumNudge.value) });
fillEvery.onchange = () => c.setUi({ fillEvery: Number(fillEvery.value) });
feel.onchange = () => c.setUi({ feel: Number(feel.value) });
const holdVoice = $<HTMLSelectElement>("holdVoice"), holdUpi = $<HTMLInputElement>("holdUpi"), serpePattern = $<HTMLSelectElement>("serpePattern");
holdVoice.onchange = () => c.setUi({ holdVoice: holdVoice.value }, { isNew: true });
holdUpi.onchange = () => c.setUi({ holdUpi: holdUpi.value.trim(), ...(c.ui.holdVoice ? {} : { holdVoice: "kick" }) }, { isNew: true });
serpePattern.onchange = () => { const f = serpePattern.value; serpePattern.value = ""; c.holdPattern(f); };
$("notThisBeat").onclick = () => c.newTake();
const drumMap = $<HTMLSelectElement>("drumMap"), drumMapNotes = $<HTMLInputElement>("drumMapNotes"), drumCopies = $<HTMLSelectElement>("drumCopies");
{
  const dm = c.drumMaps();
  drumMap.replaceChildren(...dm.maps.map((m) => Object.assign(new Option(m.label, m.id), { title: m.about })));
  drumCopies.replaceChildren(...dm.copies.map((x) => new Option(x.label, String(x.id))));
}
drumMap.onchange = () => c.setUi({ drumMap: drumMap.value }, { isNew: false });
drumMapNotes.onchange = () => c.setUi({ drumMapNotes: drumMapNotes.value.trim() }, { isNew: false });
drumCopies.onchange = () => c.setUi({ drumCopies: Number(drumCopies.value) }, { isNew: false });
const pocketLay = $<HTMLInputElement>("pocketLay"), pocketSwing = $<HTMLInputElement>("pocketSwing"), pocketLoose = $<HTMLInputElement>("pocketLoose");
pocketLay.onchange = () => c.setUi({ pocketLay: Number(pocketLay.value) }, { isNew: false });
pocketSwing.onchange = () => c.setUi({ pocketSwing: Number(pocketSwing.value) }, { isNew: false });
pocketLoose.onchange = () => c.setUi({ pocketLoose: Number(pocketLoose.value) }, { isNew: false });
const pocketLean = $<HTMLSelectElement>("pocketLean"), pocketShape = $<HTMLSelectElement>("pocketShape"), pocketKind = $<HTMLSelectElement>("pocketKind");
const pocketLevel = $<HTMLSelectElement>("pocketLevel"), pocketTempo = $<HTMLInputElement>("pocketTempo");
const pocketDrift = $<HTMLInputElement>("pocketDrift"), pocketAccent = $<HTMLInputElement>("pocketAccent");
{
  const fill = (sel: HTMLSelectElement, items: ReadonlyArray<{ id: string; label: string; about?: string }>) => {
    for (const it of items) { const o = document.createElement("option"); o.value = it.id; o.textContent = it.label; if (it.about) o.title = it.about; sel.append(o); }
  };
  const ch = c.pocketChoices();
  fill(pocketLean, ch.leans); fill(pocketShape, ch.shapes); fill(pocketKind, ch.kinds);
}
pocketLean.onchange = () => c.setUi({ pocketLean: pocketLean.value as typeof c.ui.pocketLean }, { isNew: false });
pocketShape.onchange = () => c.setUi({ pocketShape: pocketShape.value as typeof c.ui.pocketShape }, { isNew: false });
pocketKind.onchange = () => c.setUi({ pocketKind: pocketKind.value as typeof c.ui.pocketKind }, { isNew: false });
pocketLevel.onchange = () => c.setUi({ pocketLevel: pocketLevel.value === "8" ? 8 : 16 }, { isNew: false });
pocketTempo.onchange = () => c.setUi({ pocketTempo: pocketTempo.checked }, { isNew: false });
pocketDrift.onchange = () => c.setUi({ pocketDrift: Number(pocketDrift.value) }, { isNew: false });
pocketAccent.onchange = () => c.setUi({ pocketAccent: Number(pocketAccent.value) }, { isNew: false });
$("offerGrooves").onclick = () => c.offerGrooves();
const grooveWordName = $<HTMLInputElement>("grooveWordName"), grooveWordHint = $<HTMLSelectElement>("grooveWordHint");
const grooveSteer = $<HTMLInputElement>("grooveSteer"), grooveSteerOn = $<HTMLInputElement>("grooveSteerOn");
$("grooveWordList").replaceChildren(...c.grooveTerms().map((w) => new Option(w, w)));
grooveWordName.onchange = () => c.setGrooveWord(grooveWordName.value);
grooveWordHint.onchange = () => c.setGrooveWordHint(grooveWordHint.value);
for (const id of ["gwNot", "gwBit", "gwVery", "gwAll"]) {
  const b = $<HTMLButtonElement>(id);
  b.onclick = () => c.sayOfGroove(Number(b.dataset.amount));
}
$("gwNo").onclick = () => c.grooveWorks("no");
$("gwYes").onclick = () => c.grooveWorks("yes");
$("gwGreat").onclick = () => c.grooveWorks("great");
grooveSteerOn.onchange = () => c.steerGrooveWord(grooveSteerOn.checked ? Number(grooveSteer.value) : null);
grooveSteer.onchange = () => { if (grooveSteerOn.checked) c.steerGrooveWord(Number(grooveSteer.value)); };
$("bookBox").addEventListener("toggle", () => drawBook());
/** The taste playground: a button per taste and texture, for lines and for grooves. */
for (const [box, dim] of [["tasteLines", "line"], ["tasteGrooves", "groove"]] as const) {
  $(box).replaceChildren(...c.tastes().map((t) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "es-btn es-small"; b.textContent = t.id; b.dataset.taste = t.id;
    b.title = `Steer toward very ${t.id}, from what studies of sound and taste find, until your answers take over`;
    b.onclick = () => c.tryTaste(dim, t.id);
    return b;
  }));
}
outCh.onchange = () => c.setUi({ outChannel: Number(outCh.value) });
// The band (docs/BAND.md): drums, bass and keys planning each bar together.
const bandStyle = $<HTMLSelectElement>("bandStyle"), bandLeader = $<HTMLSelectElement>("bandLeader"), bandFill = $<HTMLSelectElement>("bandFill");
const bandFollow = $<HTMLInputElement>("bandFollow"), bandEnergy = $<HTMLInputElement>("bandEnergy"), bandMine = $<HTMLInputElement>("bandMine");
const bandModelDrums = $<HTMLInputElement>("bandModelDrums"), bandTeachRole = $<HTMLSelectElement>("bandTeachRole"), bandTeachCh = $<HTMLSelectElement>("bandTeachCh");
const bandProfiles = $<HTMLSelectElement>("bandProfiles");
const bandParts = (["kit", "bass", "keys"] as const).map((r) => [r, $<HTMLInputElement>(`bandPart-${r}`)] as const);
channels(bandTeachCh, "Every channel");
bandStyle.onchange = () => c.setUi({ bandStyle: bandStyle.value as UiState["bandStyle"] }, { isNew: true });
bandLeader.onchange = () => c.setUi({ bandLeader: bandLeader.value as UiState["bandLeader"] });
bandFill.onchange = () => c.setUi({ fillEvery: Number(bandFill.value) });
bandFollow.onchange = () => c.setUi({ bandFollow: Number(bandFollow.value) });
bandEnergy.onchange = () => c.setUi({ bandEnergy: Number(bandEnergy.value) });
bandMine.onchange = () => c.setUi({ bandMine: Number(bandMine.value) });
bandModelDrums.onchange = () => c.setUi({ bandModelDrums: bandModelDrums.checked });
for (const [r, box] of bandParts) box.onchange = () => c.setUi({ bandParts: bandParts.filter(([k, b]) => (k === r ? box.checked : b.checked)).map(([k]) => k) });
bandTeachRole.onchange = () => c.setUi({ bandTeachRole: bandTeachRole.value as UiState["bandTeachRole"] }, { retake: false });
bandTeachCh.onchange = () => c.setUi({ bandTeachChannel: Number(bandTeachCh.value) }, { retake: false });
$("bandTeach").onclick = () => c.teachBandDialog();
bandProfiles.onchange = () => { const f = bandProfiles.value; bandProfiles.value = ""; c.chooseBandProfile(f); };
$("bandKeepProfile").onclick = () => c.keepBandProfile();
$("bandForgetProfile").onclick = () => c.forgetBandProfile();
sourceStrip.update({ onChange: (v) => c.setUi({ source: v as Source }) });
$("newTake").onclick = () => c.newTake();
$("open").onclick = () => c.openDialog();
$("saveTake").onclick = () => c.saveTake();
$("saveModel").onclick = () => c.saveModel();
$("saveStyle").onclick = () => c.saveStyle();
$("exportStyle").onclick = () => c.exportStyle();
$("keepTake").onclick = () => c.keepTake();
keepTakes.onchange = () => c.setUi({ keepTakes: keepTakes.checked }, { retake: false });
style.onchange = () => { if (!style.value.startsWith("\u0000")) c.chooseStyle(style.value); };
style.onfocus = () => c.refreshLibrary();
const takeName = $<HTMLInputElement>("takeName");
takeName.onchange = () => c.setTakeName(takeName.value);
const modelName = $<HTMLInputElement>("modelName");
const library = $<HTMLSelectElement>("library");
modelName.onchange = () => c.setName(modelName.value);
$("newName").onclick = () => c.newName();
$("saveLibrary").onclick = () => c.saveToLibrary();
$("loadLibrary").onclick = () => c.loadFromLibrary(library.value);
library.onfocus = () => c.refreshLibrary();
$("forget").onclick = () => {
  if (confirm(`Forget everything learned as ${LABEL[c.session.mode].toLowerCase()}?`)) c.forget();
};

/** Don't overwrite a field the user is typing in. */
/*
 * A control in use keeps what you're doing with it. The page redraws many
 * times a second while the host plays (each transport message), and WebKit
 * on the Mac doesn't focus a slider or a menu you're dragging or opening, so
 * a focus check alone let the redraw put the slider back under your mouse.
 * A control counts as in use from the moment you press or type in it until
 * its change lands (or you let go and nothing changed).
 */
const inUse = new Set<Element>();
for (const el of document.querySelectorAll("input, select")) {
  el.addEventListener("pointerdown", () => inUse.add(el));
  el.addEventListener("mousedown", () => inUse.add(el));
  el.addEventListener("input", () => inUse.add(el));
  el.addEventListener("change", () => inUse.delete(el));
  el.addEventListener("blur", () => inUse.delete(el));
}
const letGo = () => setTimeout(() => {
  // A field under one of the suite's controls is let go by its change event, once the control rests.
  for (const el of [...inUse]) if (document.activeElement !== el && !(el instanceof HTMLSelectElement) && !el.classList.contains("es-native")) inUse.delete(el);
}, 0);
window.addEventListener("pointerup", letGo);
window.addEventListener("mouseup", letGo);

const set = (el: HTMLInputElement | HTMLSelectElement, v: string) => {
  if (document.activeElement !== el && !inUse.has(el)) el.value = v;
};

/** What each slider does, in the source now playing (docs/SUITE_MAP.md §7). */
const SLIDERS: Record<Source, { variation: string; wander: string }> = {
  learned: {
    variation: "How far a take strays from what it learned: drops, borrows and loosens hits",
    wander: "How far it leaves the order the bars were learned in, and how much each time round changes",
  },
  replay: {
    variation: "How loosely it plays the bars heard: GloriArp's variety (octaves, other chord tones, passing tones)",
    wander: "How often it plays the heard bars in another order, and how much each time round changes",
  },
  style: {
    variation: "How loosely it plays the style: GloriArp's variety (octaves, other chord tones, passing tones)",
    wander: "How much each time round changes what it takes from the style",
  },
  loop: {
    variation: "A mutating loop uses Change instead",
    wander: "A mutating loop uses Change instead",
  },
  scores: {
    variation: "How adventurous each note choice is: to the left the model's likeliest moves, to the right its rarer ones",
    wander: "Lines from scores don't use Wander",
  },
  beats: {
    variation: "How adventurous each hit is: to the left the model's likeliest, to the right its rarer ones",
    wander: "Beats don't use Wander",
  },
  band: {
    variation: "The band uses Energy and Follow instead",
    wander: "The band uses Energy and Follow instead",
  },
};
const TAKE_WORD: Record<Source, string> = { learned: "Take", replay: "Replay", style: "Style take", loop: "Loop", scores: "Line", beats: "Beat", band: "Band take" };

/*
 * Playback, the suite's shared control (@enkerli/ui/transport, docs: Playback
 * across the MTILT Suite). Under a host, the host starts and stops GloriArp:
 * no buttons, only the host's clock, Ready or Playing, and where the take is.
 * In the Mac and iPad apps no host gives a transport, so GloriArp runs its own
 * clock: one Play and Pause button (Space works too, Shift+Space starts over at
 * bar 1), and its tempo. A pause holds its place.
 */
const transportEl = $("transport");
let transport: ReturnType<typeof createTransport> | null = null;
let transportHost: boolean | null = null;
let positionBeat: number | null = null;

const toggleClock = () => { if (!c.transport.host) c.setSettings({ clock: !c.settings.clock }); };
bindPlayKey(toggleClock, { onRestart: () => { if (!c.transport.host) c.restartClock(); } });

function playState(): PlayState {
  const t = c.transport;
  // The own clock answers a press at once; the host's, as it reports.
  const running = t.host ? t.playing : c.settings.clock;
  return { external: t.host, clockRunning: running, userPaused: false, started: 0 };
}

function drawTransport() {
  const t = c.transport;
  if (transport === null || transportHost !== t.host) {
    transport?.destroy();
    transportHost = t.host;
    transport = createTransport(transportEl, {
      label: "GloriArp playback",
      // The apps offer DrawnQurve's three directions: pressing the lit one plays or pauses, another turns.
      directions: t.host ? [] : ["reverse", "pingpong", "forward"],
      direction: c.settings.direction,
      onToggle: toggleClock,
      onDirection: (dir: string) => c.setSettings({ direction: dir as Direction }),
      onTempo: (bpm: number) => c.setSettings({ clockBpm: bpm }),
    });
  }
  transport.update({
    state: playState(),
    direction: c.settings.direction,
    clock: t.host ? { source: "host", bpm: t.bpm } : { source: "own", bpm: c.settings.clockBpm },
    position: positionBeat,
  });
  $("hearing").textContent = c.settings.listening && t.hearing > 0 ? "Hearing notes" : "";
}

// Where the take is, in words ("Bar 2, beat 3"), gliding between the plugin's reports.
createPlayhead({
  read: () => c.transport,
  lengthBeats: () => c.loopBeats,
  onFrame: (f) => {
    // The words change once a beat; redraw only then.
    const beat = f.beat === null ? null : Math.floor(f.beat + 1e-9);
    if (beat === positionBeat) return;
    positionBeat = beat;
    transport?.update({ position: positionBeat });
  },
});

let offeredNow = "", said = "";
function draw() {
  const mode = c.session.mode;
  $("clockNote").textContent = c.clockWarning();
  showTheme();
  modeStrip.update({ value: mode });
  modeStrip.el.title = (Object.keys(LABEL) as Mode[]).map((m) => `${LABEL[m]}: ${c.session.bars(m)} bar(s) learned`).join(", ");
  listen.checked = c.settings.listening;
  play.checked = c.settings.playing;
  thru.checked = c.settings.thru;
  chordNotes.checked = c.settings.chordNotes;
  ownPort.checked = c.settings.listenToOwnPort;
  // The switch means something only where the app's guard is (GloriArp.app on the Mac).
  ownPortRow.hidden = !c.transport.guard;
  set(patternCh, String(c.settings.patternChannel));
  set(sound, c.settings.sound === "auto" ? c.transport.sound || "off" : c.settings.sound);
  set(chordCh, String(c.settings.chordChannel));
  keepTakes.checked = c.ui.keepTakes;
  follow.checked = c.ui.follow;
  evolve.checked = c.ui.evolve;
  set(progression, c.ui.progression);
  set(learnOver, c.ui.learnOver);
  set(bars, String(c.ui.bars));
  set(variation, String(c.ui.variation));
  set(wander, String(c.ui.wander));
  set(rounds, String(c.ui.rounds));
  set(pocket, String(c.ui.pocket));
  set(gate, c.ui.gate);
  set(slide, String(c.ui.slide));
  set(rhythm, c.ui.rhythm);
  set(change, String(c.ui.change));
  set(busy, String(c.ui.busy));
  set(wide, String(c.ui.wide));
  set(keyChoice, c.ui.keyChoice);
  set(folk, String(c.ui.folk));
  for (const [k, el] of shapeInputs) set(el, String(c.ui.shape[k]));
  set(outCh, String(c.ui.outChannel));

  const drums = mode === "drums";
  const source = c.ui.source;
  // The sources that apply in this mode, and the one in use whatever the mode.
  const apply = (v: string) => (drums ? !["style", "loop", "scores"].includes(v) : v !== "beats") || v === source;
  const offered = SOURCES.filter((o) => apply(o.value));
  const same = offered.map((o) => o.value).join();
  sourceStrip.update(same === offeredNow ? { value: source } : { value: source, options: offered });
  offeredNow = same;
  const banding = source === "band";
  $("bandBox").hidden = !banding;
  if (banding) drawBand();
  const beating = source === "beats" && drums;
  $("beatsBox").hidden = !beating;
  if (beating) drawBeats();
  const scoring = source === "scores" && !drums;
  $("scoresRow").hidden = !scoring;
  if (scoring) drawScoreModels();
  $("folkLabel").hidden = !c.scoreModelHasFolk();
  $("scoresMore").hidden = !scoring;
  if (scoring) drawLines();
  $("styleRow").hidden = source !== "style";
  // GloriArp's shaping: only where its engine plays (the bars heard, a style), and not for drums.
  // A mutating loop has its own row: Change and Hold, then the rhythm and the gate.
  const looping = source === "loop" && !drums;
  const shaping = source !== "learned" && source !== "scores" && source !== "band" && !drums;
  $("shaping").hidden = $("rhythmRow").hidden = !shaping;
  $("loopRow").hidden = !looping;
  $("variationLabel").hidden = looping || banding;
  $("wanderLabel").hidden = looping || scoring || beating || banding;
  for (const id of ["pocket", "slide"]) ($(id).parentElement as HTMLElement).hidden = looping;
  rhythm.placeholder = source === "style" ? "blank: the style's own; or UPI, like E(3,8) or 10010010"
    : source === "loop" ? "blank: E(5,8); or UPI, like tresillo, E(7,16) or 10110110"
    : "blank: the rhythm heard; or UPI, like E(3,8) or 10010010";
  if (looping) {
    const pass = c.loopPass();
    const held = !!c.ui.loopCells;
    ($("releasePass") as HTMLButtonElement).disabled = !held;
    ($("holdPass") as HTMLButtonElement).disabled = !c.take;
    $("loopNote").textContent = (pass >= 0 ? `Pass ${pass + 1} of ${c.ui.rounds}` : `${c.ui.rounds} passes`)
      + ` on ${c.loopRhythmText()}` + (held ? ", from a held pass" : "");
  }
  $("variationLabel").title = SLIDERS[source].variation;
  $("wanderLabel").title = SLIDERS[source].wander;
  $("harmony").hidden = drums && !banding;
  progression.disabled = c.ui.follow;
  $("over").textContent = drums && !banding ? "" : `Playing over: ${banding && drums ? c.ui.progression : c.playingOver()}`;
  $("summary").textContent = c.summary();
  for (const id of ["saveTake", "newTake"]) ($(id) as HTMLButtonElement).disabled = !c.take;
  const hasModel = !!c.session.model();
  for (const id of ["saveModel", "saveLibrary"]) ($(id) as HTMLButtonElement).disabled = !hasModel;
  for (const id of ["saveStyle", "exportStyle"]) ($(id) as HTMLButtonElement).disabled = !hasModel || drums;
  ($("keepTake") as HTMLButtonElement).disabled = !c.take;
  set(modelName, c.ui.names[mode] ?? (hasModel ? c.modelName() : ""));
  modelName.placeholder = "named from the mode and the time when you save";
  set(takeName, c.ui.takeName);
  takeName.placeholder = c.take ? c.takeName() : source === "style" ? "named after the style" : source === "loop" ? "named after the rhythm" : source === "scores" ? "named after the score model" : "named after the model";
  takeName.disabled = !c.take;
  drawLibrary();
  drawStyles();
  $("take").textContent = c.take
    ? `${TAKE_WORD[source]} ${c.ui.seed}: ${c.take.notes.length} notes over ${c.take.bars} bars`
      + (c.ui.rounds > 1 ? `, changing each time round and repeating after ${c.ui.rounds}.` : ".")
    : "No take yet.";

  drawTapping(drums);

  drawTransport();
  // Said in the frame's foot, once for each message.
  if (c.message !== said) { said = c.message; frame.say(said); }
}

/** The band's controls, its profile, and what it agreed for the first bar (a bar plan, as a grid). */
function drawBand() {
  set(bandStyle, c.ui.bandStyle);
  set(bandLeader, c.ui.bandLeader);
  set(bandFill, String(c.ui.fillEvery));
  set(bandFollow, String(c.ui.bandFollow));
  set(bandEnergy, String(c.ui.bandEnergy));
  set(bandMine, String(c.ui.bandMine));
  set(bandTeachRole, c.ui.bandTeachRole);
  set(bandTeachCh, String(c.ui.bandTeachChannel));
  for (const [r, box] of bandParts) box.checked = c.ui.bandParts.includes(r);
  bandModelDrums.checked = c.ui.bandModelDrums;
  $<HTMLInputElement>("bandModelDrums").disabled = !c.drumModel;
  $("bandModelDrumsLabel").title = c.drumModel
    ? `Drums from “${c.ui.drumModel?.title ?? c.drumModel.name}” in its ${c.ui.drumStyle} style, instead of the band's own`
    : "Choose a groove model first: drums mode, Beats from the Groove dataset";
  bandMine.disabled = !c.ui.bandProfile;
  ($("bandKeepProfile") as HTMLButtonElement).disabled = ($("bandForgetProfile") as HTMLButtonElement).disabled = !c.ui.bandProfile;
  const items = c.libraryBandProfiles();
  const keys = items.map((e) => e.file).join("|");
  if (bandProfiles.dataset.keys !== keys) {
    bandProfiles.replaceChildren(new Option(items.length ? "choose…" : "none kept yet", ""), ...items.map((e) => new Option(e.title, e.file)));
    bandProfiles.dataset.keys = keys;
  }
  bandProfiles.disabled = !items.length;
  $("bandNote").textContent = c.ui.bandProfile ? `Playing with “${c.ui.bandProfile.title}”` : "No profile yet: teach the band, or open one";
  const plan = c.bandPlans()[0];
  if (!plan) { $("bandPlan").textContent = ""; return; }
  const lane = (name: string, mask: number) => name.padEnd(6) + Array.from({ length: plan.steps }, (_, i) =>
    (Math.floor(mask / 2 ** i) % 2 ? "x" : i % (plan.steps / 4) === 0 ? "|" : "·")).join(" ");
  $("bandPlan").textContent = [
    `Bar 1 as planned: ${plan.chords.map((ch) => ch.symbol).join(" ")} → ${plan.next}`,
    lane("Kick", plan.accents.kick), lane("Snare", plan.accents.snare), lane("Bass", plan.accents.bass), lane("Keys", plan.accents.keys),
  ].join("\n");
}

/** Tap to play: the switch, the chords to tap as pads, and what is waiting to be kept. */
function drawTapping(drums: boolean) {
  const on = c.settings.tapping;
  tapOn.checked = on;
  steerOn.checked = c.settings.steer;
  steerOn.disabled = !on || drums;
  set(tapCh, String(c.settings.tapChannel));
  set(tapBase, String(c.settings.tapBase));
  set(memory, c.ui.memory.join(" "));
  set(idea, c.ui.idea);
  const base = c.settings.tapBase;
  const chords = c.ui.memory.map((chord, slot) => ({ slot, chord })).filter((p) => p.chord && p.slot < REST_SLOT);
  const shown = drums ? [{ slot: 0, chord: "Play it" }, { slot: REST_SLOT, chord: "Rest" }] : chords.length ? [...chords, { slot: REST_SLOT, chord: "Rest" }] : [];
  padSlots = shown.map((p) => p.slot);
  const at = on ? padSlots.indexOf(c.transport.slot) : -1;
  pads.update({ chords: shown.map((p) => p.chord), value: at < 0 ? null : at, disabled: !on });
  pads.el.querySelectorAll<HTMLElement>(".es-chord").forEach((el, i) => {
    const note = base + (padSlots[i] ?? 0);
    el.title = `${shown[i]?.chord}: note ${note} (${noteName(note)}) on channel ${c.settings.tapChannel}`;
  });
  const n = c.choices.length;
  ($("keepChoices") as HTMLButtonElement).disabled = n === 0;
  ($("keepChoices") as HTMLButtonElement).textContent = n ? `Save these choices (${n})` : "Save these choices";
  $("tapNote").textContent = !on
    ? "Turn on Tap to play, then choose chords with the pads here or on a pad controller."
    : drums
      ? "Drums have no chords: the first pad plays the take and Rest stops it."
      : !c.ui.memory.length
        ? c.settings.steer && c.settings.chordChannel
          ? `Play a chord on channel ${c.settings.chordChannel}, or add the chords to tap.`
          : "Add the chords to tap, or take them from the chords played over."
        : `Pads ${noteName(base)} to ${noteName(base + SLOTS - 1)} on channel ${c.settings.tapChannel} choose a chord; ${noteName(base + SLOTS)} rests.`
          + (c.settings.steer && c.settings.chordChannel ? ` A chord on channel ${c.settings.chordChannel} chooses at once too.` : "")
          + " Nothing plays until the first tap.";
}

const SVG = "http://www.w3.org/2000/svg";

/** A drawing in its sunken box, with whatever stands beside it. */
function framed(...inside: Element[]): HTMLElement {
  const box = document.createElement("div");
  box.className = "roll";
  box.append(...inside);
  return box;
}

/** A drum grid: one row a kit piece, each hit where it fell, darker when louder. */
function drumGrid(r: DrumResult, voices: string[]): HTMLElement {
  const svg = document.createElementNS(SVG, "svg");
  // The kit's names stand beside the drawing, which is stretched to fit: letters in it would stretch too.
  const ROW = 14, W = 300, H = voices.length * ROW, left = 0;
  const names = document.createElement("ol");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", `${r.hits.length} hits over ${r.bars} bars`);
  const rows = voices.length, rowH = H / rows, total = r.bars * 16, stepW = (W - left) / total;
  voices.forEach((v) => {
    names.append(Object.assign(document.createElement("li"), { textContent: v }));
  });
  for (let b = 0; b <= r.bars; b++) {
    const l = document.createElementNS(SVG, "line");
    const x = left + b * 16 * stepW;
    l.setAttribute("class", "bar"); l.setAttribute("x1", String(x)); l.setAttribute("x2", String(x)); l.setAttribute("y1", "0"); l.setAttribute("y2", String(H));
    svg.append(l);
  }
  for (const x of r.hits) {
    const rect = document.createElementNS(SVG, "rect");
    rect.setAttribute("class", "h");
    rect.setAttribute("x", String(left + (x.step + x.off) * stepW));
    rect.setAttribute("y", String(x.voice * rowH + 1));
    rect.setAttribute("width", String(Math.max(1.2, stepW * 0.8)));
    rect.setAttribute("height", String(Math.max(2, rowH - 2)));
    rect.setAttribute("opacity", String(0.25 + 0.75 * x.vel));
    svg.append(rect);
  }
  return framed(names, svg);
}

/** The drum models, the styles of the chosen one, the groove playing and the grooves offered. */
function drawBeats() {
  const models = c.libraryDrums();
  const chosen = c.ui.drumModel;
  const listed = models.some((e) => e.file === chosen?.file);
  const keys = models.map((e) => e.file).join("\n") + "\n" + (listed ? "" : chosen?.file ?? "");
  if (drumModel.dataset.keys !== keys) {
    drumModel.replaceChildren(new Option(models.length || chosen ? "(choose a model)" : "(none in the library yet)", ""));
    if (chosen && !listed) drumModel.add(new Option(chosen.title, chosen.file));
    for (const e of models) drumModel.add(new Option(e.title, e.file));
    drumModel.dataset.keys = keys;
  }
  set(drumModel, chosen?.file ?? "");
  const m = c.drumModel;
  const styles = m ? m.spec.styles : [];
  const skeys = styles.join(",");
  if (drumStyle.dataset.keys !== skeys) {
    drumStyle.replaceChildren(...styles.map((st) => new Option(st + (m?.trainedOn?.styles[st] ? ` (${m.trainedOn.styles[st]} bars)` : ""), st)));
    drumStyle.dataset.keys = skeys;
  }
  set(drumStyle, c.ui.drumStyle);
  set(drumBusy, String(c.ui.drumBusy));
  set(drumNudge, String(c.ui.drumNudge));
  set(fillEvery, String(c.ui.fillEvery));
  set(feel, String(c.ui.feel));
  const vkeys = styles.length ? m!.spec.voices.join(",") : "";
  if (holdVoice.dataset.keys !== vkeys) {
    holdVoice.replaceChildren(new Option("nothing", ""), ...(m ? m.spec.voices.map((v) => new Option(v, v)) : []));
    holdVoice.dataset.keys = vkeys;
  }
  set(holdVoice, c.ui.holdVoice);
  set(holdUpi, c.ui.holdUpi);
  const pats = c.serpePatterns();
  const pkeys = pats.map((e) => e.file).join(",");
  if (serpePattern.dataset.keys !== pkeys) {
    serpePattern.replaceChildren(new Option(pats.length ? "choose…" : "none kept yet", ""), ...pats.map((e) => new Option(e.title, e.file)));
    serpePattern.dataset.keys = pkeys;
  }
  serpePattern.disabled = !pats.length;
  const progs = c.libraryProgressions();
  const gkeys = progs.map((e) => e.file).join("|");
  if (libProgression.dataset.keys !== gkeys) {
    libProgression.replaceChildren(new Option(progs.length ? "choose…" : "none kept yet", ""),
      ...progs.map((e) => new Option(`${e.title}: ${String(e.facets?.chords ?? "")}`, e.file)));
    libProgression.dataset.keys = gkeys;
  }
  libProgression.disabled = !progs.length || c.ui.follow;
  $("beatsNote").textContent = m ? `Learned from ${m.trainedOn?.bars?.toLocaleString("en") ?? "?"} bars of the Groove MIDI Dataset (CC BY 4.0).` : models.length ? "" : "tools/drums puts a model here.";
  const g = c.playingGroove();
  for (const id of ["notThisBeat", "offerGrooves"]) ($(id) as HTMLButtonElement).disabled = !g;
  const view = $("grooveView");
  const vkey = g ? `${c.ui.seed}:${g.hits.length}:${JSON.stringify(g.settings)}` : "";
  if (view.dataset.key !== vkey) {
    view.replaceChildren();
    if (g && m) view.append(drumGrid(g, m.spec.voices), analysisList(c.grooveAnalysis()));
    view.dataset.key = vkey;
  }
  drawGrooveWords(!!g);
  drawDrumMap();
  drawBook();
  const box = $("grooveOffers");
  const okey = c.drumOffers.map((o) => o.id).join("\n") + `|${c.ui.seed}:${c.ui.grooveWord}`;
  if (box.dataset.key === okey) return;
  box.replaceChildren();
  c.drumOffers.forEach((o, i) => {
    const card = document.createElement("div");
    const on = o.seed === c.ui.seed;
    card.className = on ? "es-card offer on" : "es-card offer";
    const h = document.createElement("h3");
    h.textContent = o.label;
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "es-btn es-small";
    btn.textContent = on ? "Playing" : "Play this one";
    btn.disabled = on;
    btn.onclick = () => c.pickGroove(i);
    const most = document.createElement("button"), least = document.createElement("button");
    most.type = least.type = "button";
    most.className = least.className = "es-btn es-small es-quiet wordPick";
    most.textContent = `Most ${c.grooveWordLabel()}`; least.textContent = `Least ${c.grooveWordLabel()}`;
    most.onclick = () => c.grooveWordPick(i, true);
    least.onclick = () => c.grooveWordPick(i, false);
    card.append(h, drumGrid(o.result, m!.spec.voices), analysisList(c.grooveAnalysis(o.result)), btn, most, least);
    box.append(card);
  });
  box.dataset.key = okey;
}

/** A small piano roll of a line: one bar a gridline, the notes as bars. */
function roll(r: ScoreLineResult): HTMLElement {
  const svg = document.createElementNS(SVG, "svg");
  const lenTicks = r.bars * r.meter.numerator * 12;
  const ps = r.line.map((n) => n.pitch);
  const lo = Math.min(...ps, 127) - 1, hi = Math.max(...ps, 0) + 1;
  const W = 300, H = 72;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", `${r.line.length} notes over ${r.bars} bars`);
  for (let b = 1; b < r.bars; b++) {
    const l = document.createElementNS(SVG, "line");
    const x = (b / r.bars) * W;
    l.setAttribute("class", "bar"); l.setAttribute("x1", String(x)); l.setAttribute("x2", String(x)); l.setAttribute("y1", "0"); l.setAttribute("y2", String(H));
    svg.append(l);
  }
  const rowH = H / Math.max(1, hi - lo);
  for (const n of r.line) {
    const rect = document.createElementNS(SVG, "rect");
    rect.setAttribute("class", "n");
    rect.setAttribute("x", String((n.on / lenTicks) * W));
    rect.setAttribute("width", String(Math.max(1.5, (n.dur / lenTicks) * W - 0.5)));
    rect.setAttribute("y", String(H - (n.pitch - lo + 1) * rowH));
    rect.setAttribute("height", String(Math.max(2, rowH - 0.5)));
    svg.append(rect);
  }
  return framed(svg);
}

function analysisList(lines: string[]): HTMLUListElement {
  const ul = document.createElement("ul");
  for (const t of lines) { const li = document.createElement("li"); li.textContent = t; ul.append(li); }
  return ul;
}

/** The line now playing with what it does, A and B, and the lines offered side by side. */
function drawLines() {
  const playing = c.playingLine();
  const la = $("lineAnalysis");
  const key = playing ? `${c.ui.seed}:${playing.line.length}:${playing.line[0]?.pitch}:${c.ui.morphAmount}:${JSON.stringify(c.ui.shape)}:${c.ui.contour?.label ?? ""}` : "";
  if (la.dataset.key !== key) {
    la.replaceChildren();
    if (playing) la.append(roll(playing), analysisList(c.describe()));
    la.dataset.key = key;
  }
  const a = c.ui.lineA, b = c.ui.lineB;
  $("abNote").textContent = a || b ? `A: ${a?.label ?? "not set"} · B: ${b?.label ?? "not set"}${c.ui.morphAmount !== null ? ` · playing ${Math.round(c.ui.morphAmount * 100)}% toward B` : ""}` : "";
  ($("clearAB") as HTMLButtonElement).disabled = !a && !b;
  const qs = c.libraryQurves(), qkeys = qs.map((e) => e.file).join("|");
  if (libQurve.dataset.keys !== qkeys) {
    libQurve.replaceChildren(new Option(qs.length ? "choose…" : "none kept yet", ""), ...qs.map((e) => new Option(e.title, e.file)));
    libQurve.dataset.keys = qkeys;
  }
  libQurve.disabled = !qs.length;
  ($("dropContour") as HTMLButtonElement).disabled = !c.ui.contour;
  $("contourNote").textContent = c.ui.contour ? `Following “${c.ui.contour.label}”` : "";
  for (const id of ["setA", "setB", "offerLines"]) ($(id) as HTMLButtonElement).disabled = !playing;
  const box = $("offers");
  drawWords(!!playing);
  drawBook();
  const okey = c.offers.map((o) => o.id).join("\n") + `|${c.ui.seed}:${c.ui.morphAmount}:${c.ui.word}`;
  if (box.dataset.key === okey) return;
  box.replaceChildren();
  c.offers.forEach((o, i) => {
    const card = document.createElement("div");
    const on = o.seed === c.ui.seed && o.morph === c.ui.morphAmount;
    card.className = on ? "es-card offer on" : "es-card offer";
    const h = document.createElement("h3");
    h.textContent = o.label;
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "es-btn es-small";
    btn.textContent = on ? "Playing" : "Play this one";
    btn.disabled = on;
    btn.onclick = () => c.pickOffer(i);
    const most = document.createElement("button"), least = document.createElement("button");
    most.type = least.type = "button";
    most.textContent = `Most ${c.wordLabel()}`; least.textContent = `Least ${c.wordLabel()}`;
    most.title = `Of the three, this one is the most ${c.wordLabel()}`; least.title = `Of the three, this one is the least ${c.wordLabel()}`;
    most.className = least.className = "es-btn es-small es-quiet wordPick";
    most.onclick = () => c.wordPick(i, true);
    least.onclick = () => c.wordPick(i, false);
    card.append(h, roll(o.result), analysisList(c.describe(o.analysis)), btn, most, least);
    box.append(card);
  });
  box.dataset.key = okey;
}

/** How much of a word, in the words of the answer buttons. */
function amountWords(a: number, w: string): string {
  return a < -0.5 ? `not ${w}` : a < 0.15 ? `hardly ${w}` : a < 0.5 ? `a bit ${w}` : a < 0.85 ? `very ${w}` : `all in ${w}`;
}

/** A technical term's measure in words: what it counts here, and how far your answers agree with it. */
function measureParts(w: string, m: { of: string; value: number; says: string; agree: { r: number; n: number } | null } | null, kind: string): string[] {
  if (!m) return [];
  const out = [`Measured: ${m.of === "chords" ? "its chords" : "this one"}, ${m.says}.`];
  if (m.agree) {
    const r = m.agree.r;
    out.push(r >= 0.5 ? `Your answers agree with the measure (${r} over ${m.agree.n} ${kind}).`
      : r <= -0.2 ? `Your answers run against the measure (${r} over ${m.agree.n} ${kind}): you may mean something else by ${w}.`
      : `Your answers and the measure only partly agree (${r} over ${m.agree.n} ${kind}).`);
  }
  return out;
}

/**
 * The shared axes in words: where the one playing sits among those heard, what
 * the word goes with here, and what it carries from the other dimension.
 */
function axesParts(dim: "line" | "groove", w: string, ax: { here: string[]; carried: string[]; from: string | null; via: string[] }, now: Axes | null, chords: string[]): string[] {
  const kind = dim === "line" ? "lines" : "grooves", other = dim === "line" ? "grooves" : "lines";
  const out: string[] = [];
  const at = now ? describeAxes(now) : [];
  if (at.length) out.push(`On the shared axes, this one is ${at.join(", ")} next to the ${kind} heard.`);
  if (chords.length) out.push(`Its chords: ${chords.join(", ")}.`);
  if (ax.here.length) out.push(`Here, ${w} goes with ${ax.here.join(", ")}.`);
  if (ax.carried.length && ax.from === "related") out.push(ax.here.length
    ? `Related words (${ax.via.join(", ")}) put ${w} at ${ax.carried.join(", ")}.`
    : `Guessing from related words (${ax.via.join(", ")}): ${ax.carried.join(", ")}; your answers here take over as they come.`);
  else if (ax.carried.length && ax.from === "lexicon") out.push(ax.here.length
    ? `The lexicon puts ${w} at ${ax.carried.join(", ")}.`
    : `Starting from where the lexicon puts ${w} (${ax.carried.join(", ")}); your answers here take over as they come.`);
  else if (ax.carried.length && ax.from === "studies") out.push(ax.here.length
    ? `Studies of sound and taste put ${w} at ${ax.carried.join(", ")}.`
    : `Starting from what studies of sound and taste find ${w} to be (${ax.carried.join(", ")}); your answers here take over as they come.`);
  else if (ax.carried.length) out.push(ax.here.length
    ? `With ${other}, ${w} goes with ${ax.carried.join(", ")}.`
    : `Guessing from what ${w} means for ${other} (${ax.carried.join(", ")}); your answers here take over as they come.`);
  return out;
}

const GUESS_FROM: Record<string, string> = { measure: "its measure", studies: "studies of taste", related: "related words", lexicon: "the lexicon", lines: "lines", grooves: "grooves" };

/** The drum map row: the choice, the custom notes when chosen, and what the map is for. */
function drawDrumMap() {
  const dm = c.drumMaps();
  set(pocketLay, String(c.ui.pocketLay));
  set(pocketSwing, String(c.ui.pocketSwing));
  set(pocketLoose, String(c.ui.pocketLoose));
  set(pocketLean, c.ui.pocketLean);
  set(pocketShape, c.ui.pocketShape);
  set(pocketKind, c.ui.pocketKind);
  set(pocketLevel, String(c.ui.pocketLevel));
  pocketTempo.checked = c.ui.pocketTempo;
  set(pocketDrift, String(c.ui.pocketDrift));
  set(pocketAccent, String(c.ui.pocketAccent));
  $("pocketNote").textContent = c.pocketWords();
  set(drumMap, c.ui.drumMap);
  set(drumCopies, String(c.ui.drumCopies));
  if (document.activeElement !== drumMapNotes) drumMapNotes.value = c.ui.drumMapNotes;
  $("drumMapNotesLabel").hidden = c.ui.drumMap !== "custom";
  const m = dm.maps.find((x) => x.id === c.ui.drumMap);
  const parts = [m?.about ?? ""];
  if (c.ui.drumMap === "custom" && !dm.customOk) parts.unshift("Type nine note numbers from 0 to 127; until then, General MIDI plays.");
  if (c.ui.drumCopies && c.ui.drumMap === "gm") parts.push("In a General MIDI kit, copies can land on other drums (an octave above the kick is a tom).");
  $("drumMapNote").textContent = parts.join(" ");
}

/** The word book, drawn when open: words with answers in full, the rest as a list to pick from. */
function drawBook() {
  const box = $("bookBox") as HTMLDetailsElement;
  if (!box.open) return;
  const list = $("bookList");
  const entries = c.book();
  const key = `${c.ui.wordAnswers.length}:${c.ui.word}:${c.ui.grooveWord}`;
  if (list.dataset.key === key) return;
  list.dataset.key = key;
  const name = (e: { en: string; fr?: string }) => (e.fr && e.fr !== e.en ? `${e.en} (${e.fr})` : e.en);
  const use = (dim: "line" | "groove", id: string, label: string) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = label; b.className = "es-btn es-small"; b.dataset.word = id; b.dataset.dim = dim;
    b.onclick = () => c.useWord(dim, id);
    return b;
  };
  // Words with answers get a card, and so do the words now chosen for lines and for grooves.
  const chosen = new Set([c.ui.word, c.ui.grooveWord]);
  const said = entries.filter((e) => e.answers || chosen.has(e.id));
  const rest = entries.filter((e) => !e.answers && !chosen.has(e.id));
  const cards = said.map((e) => {
    const card = document.createElement("div");
    card.className = "es-card bookEntry";
    const h = document.createElement("strong");
    h.textContent = name(e);
    const lines: string[] = [];
    if (e.kind) lines.push(`${c.termKinds().find((k) => k.id === e.kind)!.label}.`);
    if (e.definition) lines.push(e.definition);
    else lines.push("Your own word.");
    const of = Object.entries(e.of).map(([d, n]) => `${n} about ${d === "rhythm" ? "grooves" : d === "line" ? "lines" : d}`);
    if (e.answers) lines.push(`${e.answers} answer${e.answers === 1 ? "" : "s"}: ${of.join(", ")}.`);
    else lines.push("No answers yet.");
    const r = e.range;
    const range = [[r.notAtAll, "not at all"], [r.aBit, "a bit"], [r.very, "very"], [r.allIn, "all in"], [r.soGood, "so much it's good"]] as const;
    const marks = range.filter(([xs]) => xs.length).map(([xs, w]) => `${xs.length} ${w}`);
    if (marks.length) lines.push(`Range so far: ${marks.join(", ")}.`);
    if (e.works.no + e.works.yes + e.works.great) lines.push(`Works here? ${e.works.yes} yes, ${e.works.no} no, ${e.works.great} so much it's good.`);
    if (e.settings.length) lines.push(`Said ${e.settings.map((s) => s.setting).join(", ")}.`);
    if (e.lines.length) lines.push(`For lines it goes with ${e.lines.join(", ")}.`);
    if (e.grooves.length) lines.push(`For grooves it goes with ${e.grooves.join(", ")}.`);
    if (e.sources.length) lines.push(`Found in: ${e.sources.join("; ")}.`);
    const defs = document.createElement("ul");
    defs.className = "bookDefs";
    for (const x of e.defs) defs.append(Object.assign(document.createElement("li"), { textContent: `${x.by}: ${x.says}` }));
    const verdict = document.createElement("p");
    verdict.className = "muted";
    verdict.textContent = `Definitions: ${e.defStatus}.${e.defNote ? ` ${e.defNote}` : ""}`;
    const alike = e.relatives.filter((x) => x.r > 0).map((x) => x.id), unlike = e.relatives.filter((x) => x.r < 0).map((x) => x.id);
    if (alike.length) lines.push(`Orders things like ${alike.join(", ")}.`);
    if (unlike.length) lines.push(`Orders things the other way from ${unlike.join(", ")}.`);
    const p = document.createElement("p");
    p.textContent = lines.join(" ");
    card.append(h, p, verdict, ...(e.defs.length ? [defs] : []), use("line", e.id, "Use for lines"), use("groove", e.id, "Use for grooves"));
    return card;
  });
  // Not said yet: grouped by the kind of term (lexicon.ts), then the list's other words.
  const groups = [...c.termKinds().map((k) => ({ label: k.label, about: k.about, xs: rest.filter((e) => e.kind === k.id) })),
    { label: "Other words", about: "", xs: rest.filter((e) => !e.kind) }].filter((g) => g.xs.length);
  const more = groups.map((g) => {
    const p = document.createElement("p");
    p.className = "muted bookGroup";
    p.title = g.about;
    p.append(`${g.label} (${g.xs.length}): `);
    g.xs.forEach((e, i) => {
      const b = use(c.session.mode === "drums" ? "groove" : "line", e.id, name(e));
      b.title = e.definition ?? "";
      p.append(...(i ? [" ", b] : [b]));
    });
    return p;
  });
  if (rest.length) more.unshift(Object.assign(document.createElement("p"), { className: "muted", textContent: `Not said yet: ${rest.length} words, by kind. Hover one for what it tends to name; press it to use it.` }));
  list.replaceChildren(...cards, ...more);
}

/** The word box: its buttons named for the word, the steering, and what the word has learned. */
function drawWords(playing: boolean) {
  const w = c.wordLabel();
  if (document.activeElement !== wordName) wordName.value = w;
  wordHint.value = c.wordHints()[0] ?? "";
  $("wordNot").textContent = `not ${w}`;
  $("worksGreat").textContent = `So ${w} it's good`;
  for (const id of ["wordNot", "wordBit", "wordVery", "wordAll", "worksNo", "worksYes", "worksGreat"]) ($(id) as HTMLButtonElement).disabled = !playing;
  const st = c.wordStatus();
  const steering = c.ui.wordSteer !== null;
  wordSteerOn.checked = steering;
  const ax = c.axesWords("line");
  wordSteerOn.disabled = !st.held && st.answers < 2 && !ax.carried.length && c.wordMeasure("line")?.of !== "line";
  if (document.activeElement !== wordSteer) wordSteer.value = String(c.ui.wordSteer ?? 0.5);
  wordSteer.disabled = !steering;
  const parts: string[] = [];
  if (!st.answers) parts.push(`Say how ${w} a few lines are, or pick the most and least ${w} of three, and the model learns what you mean by it.`);
  else parts.push(`${st.answers} answer${st.answers === 1 ? "" : "s"} so far.`);
  if (st.hint) parts.push(`What weighs more: ${st.hint}.`);
  if (st.held) parts.push(`Guessed ${st.held.right} of ${st.held.of} held back right (half is chance).`);
  if (st.goesWith.length) parts.push(`The more ${w} lines here tend to have ${st.goesWith.join(", ")}.`);
  if (st.playing !== null) parts.push(`This one: ${amountWords(st.playing, w)}, by its guess.`);
  parts.push(...measureParts(w, c.wordMeasure("line"), "lines"));
  parts.push(...axesParts("line", w, ax, c.axesNow("line"), c.chordsOnAxes()));
  const s = c.steered;
  if (s) parts.push(s.beyond ? `Steering: the most ${w} of ${s.of} lines, past any you rated.` : `Steering: ${s.rank + 1} of ${s.of} lines, least to most ${w}${s.carried ? `, partly guessed from ${GUESS_FROM[s.carried]}` : ""}.`);
  $("wordNote").textContent = parts.join(" ");
}

/** The word box for grooves, as for lines. */
function drawGrooveWords(playing: boolean) {
  const w = c.grooveWordLabel();
  if (document.activeElement !== grooveWordName) grooveWordName.value = w;
  grooveWordHint.value = c.grooveWordHints()[0] ?? "";
  $("gwNot").textContent = `not ${w}`;
  $("gwGreat").textContent = `So ${w} it's good`;
  for (const id of ["gwNot", "gwBit", "gwVery", "gwAll", "gwNo", "gwYes", "gwGreat"]) ($(id) as HTMLButtonElement).disabled = !playing;
  const st = c.grooveWordStatus();
  const steering = c.ui.grooveWordSteer !== null;
  grooveSteerOn.checked = steering;
  const ax = c.axesWords("groove");
  grooveSteerOn.disabled = !st.held && st.answers < 2 && !ax.carried.length && !c.wordMeasure("groove");
  if (document.activeElement !== grooveSteer) grooveSteer.value = String(c.ui.grooveWordSteer ?? 0.5);
  grooveSteer.disabled = !steering;
  const parts: string[] = [];
  parts.push(st.answers ? `${st.answers} answer${st.answers === 1 ? "" : "s"} so far.` : `Say how ${w} a few grooves are, or pick the most and least ${w} of three, and the model learns what you mean by it.`);
  if (st.hint) parts.push(`What weighs more: ${st.hint}.`);
  if (st.held) parts.push(`Guessed ${st.held.right} of ${st.held.of} held back right (half is chance).`);
  if (st.goesWith.length) parts.push(`The more ${w} grooves here tend to have ${st.goesWith.join(", ")}.`);
  if (st.playing !== null) parts.push(`This one: ${amountWords(st.playing, w)}, by its guess.`);
  parts.push(...measureParts(w, c.wordMeasure("groove"), "grooves"));
  parts.push(...axesParts("groove", w, ax, c.axesNow("groove"), []));
  const s = c.grooveSteered;
  if (s) parts.push(s.beyond ? `Steering: the most ${w} of ${s.of} grooves, past any you rated.` : `Steering: ${s.rank + 1} of ${s.of} grooves, least to most ${w}${s.carried ? `, partly guessed from ${GUESS_FROM[s.carried]}` : ""}.`);
  $("grooveWordNote").textContent = parts.join(" ");
}

/** The score line models in the library, for the scores source. */
function drawScoreModels() {
  const models = c.libraryScores();
  const chosen = c.ui.scoreModel;
  const listed = models.some((e) => e.file === chosen?.file);
  const keys = models.map((e) => e.file).join("\n") + "\n" + (listed ? "" : chosen?.file ?? "");
  if (scoreModel.dataset.keys !== keys) {
    scoreModel.replaceChildren(new Option(models.length || chosen ? "(choose a model)" : "(none in the library yet)", ""));
    if (chosen && !listed) scoreModel.add(new Option(chosen.title, chosen.file));
    for (const e of models) {
      const n = e.facets?.lines;
      scoreModel.add(new Option(typeof n === "number" && n ? `${e.title} (${n.toLocaleString("en")} lines)` : e.title, e.file));
    }
    scoreModel.dataset.keys = keys;
  }
  set(scoreModel, chosen?.file ?? "");
  $("scoresNote").textContent = c.scoreModelNote() || (models.length ? "" : "tools/scores trains one on your computer and puts it here.");
}

/** The styles to play: the library's GloriArp styles, and one opened from a file. */
function drawStyles() {
  const styles = c.libraryStyles();
  const chosen = c.ui.style;
  const fromFile = chosen && !chosen.file ? chosen.title : "";
  const keys = styles.map((e) => e.file).join("\n") + "\n" + fromFile;
  if (style.dataset.keys !== keys) {
    style.replaceChildren(new Option(styles.length || fromFile ? "(choose a style)" : "(no styles in the library yet)", ""));
    if (fromFile) style.add(new Option(`${fromFile} (from a file)`, "\u0000file"));
    for (const e of styles) {
      const f = e.facets ?? {};
      const extra = [f.role ?? f.mode, f.bars !== undefined ? `${f.bars} bars` : ""].filter(Boolean).join(", ");
      style.add(new Option(extra ? `${e.title} (${extra})` : e.title, e.file));
    }
    style.dataset.keys = keys;
  }
  set(style, chosen ? (chosen.file ?? "\u0000file") : "");
  $("styleNote").textContent = styles.length ? "" : "Save as style makes one from a model; MIDIcurator's GloriArp styles show up here too.";
}

/** The library's models: newest first, "title (mode, bars)". Keeps the choice across redraws. */
function drawLibrary() {
  const models = c.libraryModels();
  const keys = models.map((e) => e.file).join("\n");
  if (library.dataset.keys !== keys) {
    const was = library.value;
    library.replaceChildren();
    if (!models.length) library.add(new Option("(no models saved yet)", ""));
    for (const e of models) {
      const f = e.facets ?? {};
      const extra = [f.mode, f.bars !== undefined ? `${f.bars} bars` : ""].filter(Boolean).join(", ");
      library.add(new Option(extra ? `${e.title} (${extra})` : e.title, e.file));
    }
    if (models.some((e) => e.file === was)) library.value = was;
    library.dataset.keys = keys;
  }
  ($("loadLibrary") as HTMLButtonElement).disabled = !models.length;
  $("libraryDir").textContent = c.libraryDir ? `Suite library: ${c.libraryDir}` : "";
}

c.onChange = draw;
// The clock's warning can come due with no message arriving (no audio stream sends none), so it is looked at each second too.
setInterval(() => { $("clockNote").textContent = c.clockWarning(); }, 1000);
draw();
c.start();
