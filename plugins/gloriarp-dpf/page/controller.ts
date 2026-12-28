/**
 * The GloriArp page's logic, without the DOM: what to do with each message
 * from the plugin and each change on the page. main.ts draws it; the tests
 * drive it directly.
 *
 * The plugin (core/GloriArpCore.hpp) captures bars and loops the take; this
 * side learns (packages/learner's LiveSession) and makes the takes.
 *
 * Messages, plugin → page:
 *   gloriarpSession { settings, ui, live, pending: [bar], clip }   once the page says uiReady
 *   gloriarpBars    { bars: [bar] }                                bars heard since
 *   transport      { playing, bar, bpm, beat, hearing, slot, host, clock }   10 times a second
 *   gloriarpTaps   { taps: [{slot, q}] }                          taps since (Tap to play)
 *   gloriarpChordHeard { mask, bass }                              a chord on the chord channel no memorized chord matches (Follow at once)
 *   fileOpened     { name, b64 }                                  after enkerliOpenFile
 *   enkerliLibrary      { dir, items: [{file, id, kind, format, title, savedAt, app?, facets?}] }   the suite library's items (the page keeps GloriArp's models, styles and takes)
 *   enkerliLibrarySaved { file, ok, error? }                        after enkerliLibrarySave
 *   enkerliLibraryItem  { file, text | error }                      after enkerliLibraryLoad
 *   (the suite's names, as every shell answers them: LibraryMessages.hpp; the older
 *   gloriarpLibrary, gloriarpLibrarySaved and gloriarpLibraryItem are still understood)
 * Page → plugin:
 *   uiReady, gloriarpSettings {listening, playing, patternChannel, chordChannel, thru, tapping, tapChannel, tapBase, steer, sound},
 *   gloriarpUi {…}, gloriarpLive {mode, models, heard}, gloriarpLearned {upTo},
 *   gloriarpSetClip {notes, lengthQ}, enkerliSaveFile {name, b64}, enkerliOpenFile {patterns},
 *   enkerliLibraryList {kinds}, enkerliLibrarySave {file, text}, enkerliLibraryLoad {file},
 *   gloriarpTap {slot}, gloriarpTapsKept {count}, gloriarpChordMap {entries: [{mask, slot}]},
 *   gloriarpRestartClock (its own clock back to bar 1)
 *
 * Tap to play: with tapping on, the page renders one loop per memorized
 * chord (ui.memory, up to eight), each over that chord alone with the same
 * seed and length, so they share one rhythm; the notes go to the plugin as
 * one clip, each note marked with its chord's `group`. A tap (a pad on the
 * tap channel, or one of the page's pads) switches the group in the plugin,
 * without waiting for the page. The taps come back here and become choice
 * records (@enkerli/learner's fromTap): how long each chord was held, and
 * whether you came back to it. Variation, Wander, Pocket and Slides, set by
 * hand, join them as steering choices (fromSlider): where each slider settled, toward which
 * end. Save these choices saves them all to the suite library as a
 * local-only choice log.
 *
 * Follow at once (settings.steer, with tapping on): a chord struck on the
 * chord channel switches the groove at once, as a tap does, so ProgGenie's
 * Tap to play (or a keyboard) can steer GloriArp mid-bar. The page sends the
 * plugin a chord map, each memorized chord's pitch-class set with its slot,
 * plus the sets heard before that were read as one of them. A chord the map
 * doesn't know comes back as gloriarpChordHeard: the page names it, adds it
 * to the chords to tap (in place of the one chosen longest ago when all
 * eight are full), makes the loops again and sends the map, and the plugin
 * switches to it if it is still held. Steered chords are not taps, so they
 * make no choice records: ProgGenie keeps those.
 */

import {
  LiveSession, followedProgression, clipFromSmf, takeToSmf, describeModel,
  heardPhrase, replay, playStyle, isGate, rhythmProblem, MODES, defaultModelName, uniqueName, wrapLearnerModel, itemFileName, serializeItem, readModelText,
  slugify, toStyleModel, wrapGloriArpStyle, wrapLearnerTake, nextTakeName, learnerSaveKind, serializeModel, lineFromTake,
  fromTap, fromSlider, wrapChoiceLog, emptyLog, tryChord, distinctItems,
  mutatingLoop, holdCells, fromLoopHold, DEFAULT_LOOP_RHYTHM, type LoopResult,
  playScoreLines, readScoreModel, looksLikeScoreModel, analyzeLine, describeAnalysis,
  playDrums, readDrumModel, looksLikeDrumModel, analyzeDrums, describeDrums, type DrumModel, type DrumResult, type DrumAnalysis,
  playDrumsHolding, grooveOf, wrapGroove, heldFromPatternItem, qurveValues, contourLine, followContour, contourWords,
  type ScoreModel, type ScoreLineResult, type Shape, type LineAnalysis, type LineNote,
  lineAxes, grooveAxes, chordAxes, percentiles, axisProfile, transferScore, profileSays, describeProfile, describeAxes, pickByScore, wordStandings, AXES, type Axes, TASTES, tasteOf, wordBook, bookEntry, WORDS, type BookEntry, LEXICON, TERM_KINDS, findTerm, termId, termAxes, guessFromRelatives, termSources, type TermKind, measurable, measureLine, measureGroove, measureChords, chordsOfLine, guessKey, agreement, type Key, applyPocket, type Pocket, type Lean, type LeanShape, type SwingKind, LEANS, SHAPES, SWING_KINDS, swingRatio, ratioWords, measureSwing, DRUM_MAPS, DRUM_COPIES, mapDrumLoop, customDrumMap, type DrumMap, definitionsOf, DEF_STATUS_WORDS, LEX_SOURCES,
  readLineInModel, fitWord, HINTS, DEFAULT_HINTS, LINE_HINTS, GROOVE_HINT_NAMES, readGrooveInModel, explainGrooveWord, GROOVE_TERMS, type DrumHit, wordScore, wordAmount, heldBackAgreement, explainWord, pickAlong, sayWord, compareWord, findWord, wordId,
  type LineReading, type LineSetting, type WordFit,
  playBand, kitFromDrums, describePlan, emptyBandProfile, trainBandProfile, readBandProfile, wrapBandProfile, isBandProfileItem, profileCounts,
  BAND_STYLES, BAND_ROLES, BAND_PROFILE_FORMAT,
  type BandStyle, type BandRole, type BandTake, type BandProfile,
  type Choice, type ChoiceContext, type Gate, type Shaping, type ShapedNote, type LoopClip, type LearnerTake, type CapturedBar, type LearnerModel, type GenerateResult, type LiveState, type Mode, type ReplayResult,
} from "@enkerli/learner";
import { createSMF } from "@enkerli/midi";
import { serializeModel as serializeStyleModel, looksLikeModel, validateModel, type StyleModel } from "@enkerli/accompaniment";
import { detectChord, prettyChordText } from "@enkerli/theory";
import { takeCues } from "./cues.js";

/** The sliders that steer how a take is played, and the ends each runs between (low, high). */
export type SliderName = "variation" | "wander" | "pocket" | "slide" | "change";
export const SLIDER_ENDS: Readonly<Record<SliderName, [string, string]>> = {
  variation: ["close to what it learned", "loose"],
  wander: ["in the order learned", "wandering"],
  pocket: ["on the grid", "deep in the pocket"],
  slide: ["detached", "sliding"],
  change: ["repeats", "new every pass"],
};
/** What each slider's choice is about (choice.ts DIMENSIONS): Slides shapes articulation, the rest how it moves. */
const SLIDER_DIMENSION: Readonly<Record<SliderName, "rhythm" | "expression" | "line">> = {
  variation: "rhythm", wander: "rhythm", pocket: "rhythm", slide: "expression", change: "line",
};

export interface Settings {
  listening: boolean;
  playing: boolean;
  /** 0 = every channel but the chord channel. */
  patternChannel: number;
  /** 0 = none. */
  chordChannel: number;
  thru: boolean;
  /** Also hold each chord as notes on channel 16 (for hosts that drop SysEx; Vane and Frankensax play channel 16). */
  chordNotes: boolean;
  /** Mac app only: also hear a port it plays to (off: what it plays never comes back in as learning). */
  listenToOwnPort: boolean;
  /** Tap to play: notes on the tap channel choose a memorized chord. */
  tapping: boolean;
  /** 1-16. */
  tapChannel: number;
  /** The note that chooses the first chord; the next seven choose the others, the one after them rests. */
  tapBase: number;
  /** Follow at once: a chord on the chord channel chooses its memorized chord at once, as a tap does. */
  steer: boolean;
  /** Its own clock, where no host gives a transport (the Mac and iPad apps): 4/4 from bar 1; off holds its place. */
  clock: boolean;
  /** The clock's tempo, 20-400. */
  clockBpm: number;
  /** Which way the take plays (DrawnQurve's three): forward, reverse, or forward then back (pingpong). */
  direction: Direction;
  /** Its own sound (core/GloriArpSound.hpp): "auto" (Clair's Clearwater in the Mac app, none in a host), "off",
   *  or one of SOUNDS. What plays now is transport.sound. */
  sound: string;
}

/** Clair's six sounds (packages/clair), the ones GloriArp's own sound can play. */
export const SOUNDS = ["Clearwater", "Velvet Current", "Ice Lantern", "Pocket Wire", "Air Choir", "Orbit Glass"];

export type Direction = "forward" | "reverse" | "pingpong";

/**
 * Where a take comes from: a new phrase from what the mode's model learned,
 * the bars just heard, played again over the chords (GloriArp's way), a
 * GloriArp style from the suite library, or a mutating loop (loop.ts): chord
 * tones on a Serpe rhythm that repeat, and drift as much as Change says.
 */
export type Source = "learned" | "replay" | "style" | "loop" | "scores" | "beats" | "band";
export const SOURCES: readonly Source[] = ["learned", "replay", "style", "loop", "scores", "beats", "band"];
/** One of the grooves offered side by side. */
export interface DrumOffer { label: string; seed: number; result: DrumResult; analysis: DrumAnalysis; id: string }

/** The score line model the scores source plays (tools/scores), by its library file. */
export interface ChosenScoreModel { title: string; file: string }
/** The scores source's settings: the model's own three steps of busy and wide, and the key. */
export type KeyChoice = "auto" | "major" | "minor";
/** A line set aside to morph from or to: what made it, and its notes (twelfths of a quarter). */
export interface LinePick { label: string; seed: number; notes: Array<{ on: number; pitch: number }> }
/** One of the lines offered side by side. */
export interface Offer { label: string; seed: number; morph: number | null; result: ScoreLineResult; analysis: LineAnalysis; id: string }
export const SHAPE_ENDS: Readonly<Record<keyof Shape, string>> = {
  turnBack: "Leaps turn back", arch: "Phrase arch", beatTones: "Chord tones on beats", motifs: "Motifs return",
};

/** The GloriArp style the style source plays, kept whole in the session. */
export interface ChosenStyle {
  title: string;
  /** Its library file, when it came from the library. */
  file?: string;
  model: StyleModel;
}

/** "system" follows the computer (or the suite's own Display and play choice) until the musicker picks one here. */
export type Theme = "system" | "light" | "dark";

export interface UiState {
  source: Source;
  /** Chords to play over, bar notation. */
  progression: string;
  /** Play over the chords coming in on the chord channel instead. */
  follow: boolean;
  /** Chords to learn over (blank: the chord channel, else read from the notes). */
  learnOver: string;
  bars: number;
  seed: number;
  variation: number;
  /** How often Play leaves the learned bar order, and how much each round re-rolls (0…1). */
  wander: number;
  /**
   * GloriArp's shaping, for the two sources that play through its engine
   * (the bars just heard and a style; @enkerli/learner's shaping.ts):
   * push and pull in time with dynamics (0…1), the rhythm to play the notes
   * on (UPI, blank: the rhythm heard), how long the notes sound, and how
   * many joined steps of a line slide into the next note (0…1).
   */
  pocket: number;
  rhythm: string;
  gate: Gate;
  slide: number;
  /** Times round the progression in one loop: the loop drifts round to round and repeats after this many. */
  rounds: number;
  /** The mutating loop's Change: 0 repeats it exactly, 1 makes every step new every pass. */
  change: number;
  /** The mutating loop's held steps (Hold this pass), or null for a fresh loop from the seed. */
  loopCells: number[] | null;
  /** The score line model the scores source plays. */
  scoreModel: ChosenScoreModel | null;
  /** How busy (0 sparse, 1, 2 busy) and how wide (0 narrow, 1, 2 wide) its lines are, in the model's own thirds. */
  busy: number;
  wide: number;
  /** Major or minor lines; auto reads it from the first chord. */
  keyChoice: KeyChoice;
  /** How much the lines lean to the folk tunes: 0 the scores, 1 the folk tunes (a model trained on both). */
  folk: number;
  /** Gentle steering from melodic theory, each 0 to 1 (scoremodel.ts, Shape). */
  shape: Required<Shape>;
  /** Two lines set aside, and how far a morph between them goes (null: not morphing). */
  lineA: LinePick | null;
  lineB: LinePick | null;
  morphAmount: number | null;
  /** A qurve drawn in DrawnQurve that lines from the scores lean toward (docs/ECOSYSTEM.md, shape the line), or null. */
  contour: { label: string; values: number[] } | null;
  /**
   * A word said of lines from the scores (docs/WORDS_FROM_MODELS.md): the word,
   * where to steer along it (0 the least so of the lines tried, 1 all in; null: not steering),
   * what was said (word choices: is, isn't, cheesier than, and whether it works),
   * and the lines it was said of, so the word can be fitted again on a new model.
   */
  word: string;
  wordSteer: number | null;
  wordAnswers: Choice[];
  wordLines: Record<string, { line: LineNote[]; set: LineSetting }>;
  /** What each word is mostly about, by the musicker (wordmodel.ts HINTS); a word not here starts from DEFAULT_HINTS. */
  wordHints: Record<string, string[]>;
  /** The same for the beats (drumwords.ts): the word, where to steer, and the grooves it was said of. */
  grooveWord: string;
  grooveWordSteer: number | null;
  grooveLines: Record<string, { hits: DrumHit[]; bars: number; perPass: number; settings: DrumResult["settings"] }>;
  /** The drum groove model the beats source plays (tools/drums), by its library file, and its settings. */
  drumModel: ChosenScoreModel | null;
  drumStyle: string;
  drumBusy: number;
  /** Fewer (−1) or more (1) hits than the busy step gives. */
  drumNudge: number;
  /** A fill on the last bar of every this many bars (0: none). */
  fillEvery: number;
  /** How much of the drummers' timing and loudness to keep: 0 on the grid, 1 as played. */
  feel: number;
  /** Full beats (docs/ECOSYSTEM.md): one kit piece held to a pattern (Serpe's, or typed), the model filling the rest. "" holds none. */
  holdVoice: string;
  /** The held piece's pattern, in UPI ("1000100010001000", "E(3,8)"). */
  holdUpi: string;
  /**
   * The band (@enkerli/learner band.ts, docs/BAND.md): drums, bass and keys that
   * plan each bar together, on channels 10, 2 and 3. Its feel, who leads, how
   * often the others follow (0–1), the energy (0–1), how much of the musicker's
   * own profile plays (My style, 0–1), the parts that sound (a silent one still
   * shapes the plan), and whether the drums come from the groove model chosen
   * for the beats (else the band's own, or the profile's).
   */
  bandStyle: BandStyle;
  bandLeader: BandRole;
  bandFollow: number;
  bandEnergy: number;
  bandMine: number;
  bandParts: BandRole[];
  bandModelDrums: boolean;
  /** What Teach the band learns next: the part, and the channel to take it from (0: every channel). */
  bandTeachRole: BandRole;
  bandTeachChannel: number;
  /** The musicker's rhythm profile (bandprofile.ts), kept with the session, and its name. */
  bandProfile: { title: string; profile: BandProfile } | null;
  /** 0: the mode's own (10 for drums, 1 otherwise). */
  outChannel: number;
  /** The beats' drum map (drummap.ts): "gm", "pads", "suite" or "custom". */
  drumMap: string;
  /** For "custom": nine note numbers, kick to ride. */
  drumMapNotes: string;
  /** Copies of each hit in other octaves: an id of DRUM_COPIES (0 none … 4 two octaves each way). */
  drumCopies: number;
  /** The beats' pocket (pocket.ts): -1 pushing … 1 laid back; swing and looseness 0 … 1. */
  pocketLay: number;
  pocketSwing: number;
  pocketLoose: number;
  /** Who leans, how the lean moves over each phrase, and how far each part wanders bar by bar (0 … 1). */
  pocketLean: Lean;
  pocketShape: LeanShape;
  pocketDrift: number;
  /** How swing spreads across the kit, the level it swings (8 or 16), and whether it lightens as the tempo rises. */
  pocketKind: SwingKind;
  pocketLevel: 8 | 16;
  pocketTempo: boolean;
  /** Swung off-beats louder, the downbeats between softer, the backbeat firmer (0 … 1). */
  pocketAccent: number;
  /** A new take each time a loop's worth of new bars has been learned. */
  evolve: boolean;
  /** Each mode's model's name, as saved to the library or a file. */
  names: Partial<Record<Mode, string>>;
  /** The take's own name; blank for one made from the model's name ("… take 3"). */
  takeName: string;
  /** The style the style source plays. */
  style: ChosenStyle | null;
  /** Each new take goes to the suite library under its own name. */
  keepTakes: boolean;
  /** The page's look; light is the suite's default. */
  theme: Theme;
  /** The chords to tap, in pad order (up to eight). */
  memory: string[];
  /** What the taps are takes of, for the choice records ("verse groove", say). */
  idea: string;
  /** Chords heard on the chord channel (as pitch-class sets) that steer to a memorized chord with other notes. */
  heardAs: HeardAs[];
}

/** A pitch-class set heard on the chord channel (bit 0 is C) and the memorized chord it steers to. */
export interface HeardAs { mask: number; chord: string }

/** How many heard sets the page remembers. */
export const HEARD_AS = 24;
/** How many entries the plugin's chord map holds. */
export const CHORD_MAP = 32;

/** Chords a tap can choose. */
export const SLOTS = 8;
/** The slot a rest is (the note after the eight chords). */
export const REST_SLOT = SLOTS;

/** The loop lengths offered, in times round the progression. */
export const ROUNDS = [1, 2, 4, 8];

export const DEFAULT_SETTINGS: Settings = {
  listening: true, playing: false, patternChannel: 0, chordChannel: 16, thru: true, listenToOwnPort: false,
  tapping: false, tapChannel: 15, tapBase: 36, steer: false, clock: false, clockBpm: 120,
  direction: "forward", sound: "auto", chordNotes: false,
};
export const DEFAULT_UI: UiState = {
  source: "learned", progression: "Dm7 | G7 | Cmaj7 | A7", follow: false, learnOver: "",
  bars: 4, seed: 1, variation: 0.25, wander: 0.5, pocket: 0.125, rhythm: "", gate: "as-played", slide: 0, rounds: 4, change: 0.25, loopCells: null, scoreModel: null, busy: 1, wide: 1, keyChoice: "auto", folk: 0,
  shape: { turnBack: 0.4, arch: 0, beatTones: 0.4, motifs: 0.3 }, lineA: null, lineB: null, morphAmount: null, contour: null,
  word: "cheesy", wordSteer: null, wordAnswers: [], wordLines: {}, wordHints: {},
  grooveWord: "laid back", grooveWordSteer: null, grooveLines: {},
  drumModel: null, drumStyle: "funk", drumBusy: 1, drumNudge: 0, fillEvery: 4, feel: 1, holdVoice: "", holdUpi: "", outChannel: 0, drumMap: "gm", drumMapNotes: "", drumCopies: 0, pocketLay: 0, pocketSwing: 0, pocketLoose: 0, pocketLean: "backbeat", pocketShape: "even", pocketDrift: 0, pocketKind: "even", pocketLevel: 16, pocketTempo: false, pocketAccent: 0, evolve: true, names: {}, takeName: "",
  bandStyle: "Funk", bandLeader: "kit", bandFollow: 0.75, bandEnergy: 0.55, bandMine: 1, bandParts: ["kit", "bass", "keys"], bandModelDrums: false,
  bandTeachRole: "bass", bandTeachChannel: 0, bandProfile: null,
  style: null, keepTakes: true, theme: "system", memory: [], idea: "", heardAs: [],
};

/** Something GloriArp saved in the suite library, as the plugin lists it (no payload). */
/** General MIDI's drum channel: where drum takes play when the channel is Auto. */
export const DRUM_CHANNEL = 10;

export interface LibraryEntry {
  file: string;
  id: string;
  /** "style-model" or "clip"; with format, says whether it's a model, a GloriArp style or a take. */
  kind?: string;
  format?: string;
  title: string;
  savedAt: string;
  facets?: Record<string, string | number | boolean>;
}

export interface Host {
  send(id: string, payload?: unknown): void;
}

interface WireBar extends CapturedBar { serial: number }

const FOLLOW_BARS = 16;
/** Bars kept for a replay (the most it can use is the longest loop, 16 bars). */
const HEARD_BARS = 16;

/** What the page shows of a take, from either source. */
export interface TakeView {
  notes: { length: number };
  bars: number;
}

export class Controller {
  settings: Settings = { ...DEFAULT_SETTINGS };
  ui: UiState = { ...DEFAULT_UI };
  session = new LiveSession();
  /** The last take, for saving and for the page to show. */
  take: TakeView | null = null;
  private learned: GenerateResult | null = null;
  private replayed: ReplayResult | null = null;
  private styled: ReplayResult | null = null;
  /** The last mutating loop, for holding a pass and keeping the take. */
  private looped: LoopResult | null = null;
  /** The score line model, once read, and the lines last played from it. */
  scoreModel: ScoreModel | null = null;
  private scored: ScoreLineResult | null = null;
  /** The library file asked for as the score model, until it arrives. */
  private pendingScore = "";
  /** The drum groove model, once read, the grooves last played from it, and the file asked for. */
  drumModel: DrumModel | null = null;
  private drummed: DrumResult | null = null;
  private pendingDrum = "";
  /** The band's last take, its plans bar by bar, and a band profile being loaded from the library. */
  private banded: BandTake | null = null;
  private pendingBandProfile = "";
  /** The next MIDI file opened teaches the band (Teach the band…) rather than the mode's model. */
  private teachingBand = false;
  /** A Serpe pattern being loaded from the library, to hold a kit piece to. */
  private pendingPattern = "";
  private pendingQurve = "";
  /** The notes of the last take also kept as a groove. */
  private keptGrooveSig: string | null = null;
  private drumFile = "";
  /** The grooves offered side by side. */
  drumOffers: DrumOffer[] = [];
  private drumOfferSeed = 0;
  /** The library file asked for as the style source, until it arrives. */
  private pendingStyle = "";
  /** The take last kept in the library, so keeping it again unchanged writes nothing new. */
  private keptTake: { sig: string; id: string; title: string; base: string } | null = null;
  /** The notes of the last take also kept as a line (docs/ECOSYSTEM.md, lines everywhere). */
  private keptLineSig: string | null = null;
  /** Each mode's style as last saved, like savedModel. */
  private savedStyle: Partial<Record<Mode, { sig: string; title: string }>> = {};
  /** The last bars heard, newest last, for a replay. */
  heard: CapturedBar[] = [];
  /** Bars with chord-channel notes, most recent last, for following. */
  private chordBars: CapturedBar[] = [];
  private followed = "";
  private sinceTake = 0;
  /**
   * host: a host gives a transport (false in the apps); clock: its own clock runs;
   * beat: where the take is, in beats (-1: not playing); at: when this report came (ms, `clock`),
   * so the playhead can glide between reports.
   */
  transport = { playing: false, bar: -1, bpm: 120, beat: -1, travel: -1, direction: "forward" as Direction, hearing: 0, slot: REST_SLOT, host: true, clock: false, guard: false, sound: "off", at: 0,
    /** Note-ons made, events the shell couldn't pass on, the take's notes in the engine, Tap to play (-1: an older plugin that doesn't say). */
    sent: -1, refused: 0, clipNotes: -1, tapping: false, gated: undefined as boolean | undefined };
  /** The loop last made, as sent (or not) to the plugin. */
  private lastLoop: LoopClip | null = null;
  /** The take's length in beats (quarters), for the playhead to wrap at; 0 with no take. */
  get loopBeats(): number { return this.lastLoop?.lengthQ ?? 0; }
  /** Choices from taps, not yet kept in the library. */
  choices: Choice[] = [];
  /** The slider whose choice is last and may still be replaced (setSlider); null once a tap or a keep comes. */
  private settling: SliderName | keyof Shape | null = null;
  /** The last tap, until the next one says how long it was held. */
  private lastTap: { slot: number; q: number; chord: string; offered: string[]; phrase?: number } | null = null;
  /** Chords tapped since the last keep, in order, to tell a return. */
  private tapped: string[] = [];
  /** Which take of the idea the taps are: one more after each keep. */
  tapTake = 1;
  /** What GloriArp has saved in the suite library (models, styles, takes), newest first. */
  library: LibraryEntry[] = [];
  /** Each mode's model as last saved to the library, so saving it again unchanged writes nothing new. */
  private savedModel: Partial<Record<Mode, { sig: string; id: string; title: string }>> = {};
  libraryDir = "";
  /** Clock for new names (the tests set it). */
  now: () => Date = () => new Date();
  /** Milliseconds, for when a transport report came (the tests set it). */
  clock: () => number = () => (typeof performance !== "undefined" ? performance.now() : Date.now());
  message = "";
  /** Called after anything the page should redraw. */
  onChange: () => void = () => {};

  constructor(private readonly host: Host) {}

  start(): void {
    this.host.send("uiReady");
    this.listLibrary();
  }

  receive(id: string, p: any): void {
    if (id === "gloriarpSession") this.restore(p);
    else if (id === "gloriarpBars") this.learnBars(p?.bars ?? []);
    else if (id === "transport") {
      const before = this.transport.sent;
      this.transport = { ...this.transport, ...p, at: this.clock() };
      if (this.transport.sent !== before) this.sentAt = this.clock();
      if (this.transport.slot < REST_SLOT) this.used(this.transport.slot);
    }
    else if (id === "fileOpened") this.openFile(p?.name ?? "", p?.b64 ?? "");
    else if (id === "enkerliLibrary" || id === "gloriarpLibrary") {
      // The folder holds every piece's items; GloriArp keeps its own kinds, Serpe's patterns (to hold a kit piece to)
      // and ProgGenie's progressions (to play over).
      this.library = (Array.isArray(p?.items) ? p.items : []).filter((e: LibraryEntry) => entryKind(e) !== null
        || (e.kind === "pattern" && e.format === "upi") || (e.kind === "progression" && typeof e.facets?.chords === "string")
        || (e.kind === "qurve" && e.format === "drawnqurve-qurve") || (e.kind === "style-model" && e.format === BAND_PROFILE_FORMAT));
      this.libraryDir = typeof p?.dir === "string" ? p.dir : "";
    } else if (id === "enkerliLibrarySaved" || id === "gloriarpLibrarySaved") {
      this.message = p?.ok ? `Saved ${this.describeFile(p.file)} to the suite library.` : `Couldn't save to the library: ${p?.error ?? "unknown error"}`;
      if (p?.ok && id === "enkerliLibrarySaved") this.listLibrary();
    } else if (id === "enkerliLibraryItem" || id === "gloriarpLibraryItem") this.libraryItem(p?.file ?? "", p?.text, p?.error);
    else if (id === "gloriarpTaps") this.takeTaps(Array.isArray(p?.taps) ? p.taps : []);
    else if (id === "gloriarpChordHeard") this.chordHeard(Number(p?.mask), Number(p?.bass));
    this.onChange();
  }

  // ── From the plugin ──────────────────────────────────────────────────────

  private restore(p: any): void {
    this.settings = { ...DEFAULT_SETTINGS, ...(p?.settings ?? {}) };
    if (!["forward", "reverse", "pingpong"].includes(this.settings.direction)) this.settings.direction = "forward";
    if (typeof this.settings.listenToOwnPort !== "boolean") this.settings.listenToOwnPort = false;
    if (this.settings.sound !== "auto" && this.settings.sound !== "off" && !SOUNDS.includes(this.settings.sound)) this.settings.sound = "auto";
    const saved = p?.ui && typeof p.ui === "object" ? p.ui : {};
    this.ui = { ...DEFAULT_UI, ...saved };
    if (!this.ui.names || typeof this.ui.names !== "object") this.ui.names = {};
    if (!(this.ui.wander >= 0 && this.ui.wander <= 1)) this.ui.wander = DEFAULT_UI.wander;
    // A session saved before Pocket had its own slider played half the Variation as its pocket: it still does.
    if (!("pocket" in saved) && this.ui.variation >= 0 && this.ui.variation <= 1) this.ui.pocket = this.ui.variation / 2;
    if (!(this.ui.pocket >= 0 && this.ui.pocket <= 1)) this.ui.pocket = DEFAULT_UI.pocket;
    if (!(this.ui.slide >= 0 && this.ui.slide <= 1)) this.ui.slide = DEFAULT_UI.slide;
    if (!isGate(this.ui.gate)) this.ui.gate = DEFAULT_UI.gate;
    if (typeof this.ui.rhythm !== "string") this.ui.rhythm = "";
    if (!ROUNDS.includes(this.ui.rounds)) this.ui.rounds = DEFAULT_UI.rounds;
    if (typeof this.ui.takeName !== "string") this.ui.takeName = "";
    if (!SOURCES.includes(this.ui.source)) this.ui.source = "learned";
    if (!(this.ui.change >= 0 && this.ui.change <= 1)) this.ui.change = DEFAULT_UI.change;
    if (!(Array.isArray(this.ui.loopCells) && this.ui.loopCells.every((v) => Number.isInteger(v) && v >= 0))) this.ui.loopCells = null;
    const sm = this.ui.scoreModel;
    if (!(sm && typeof sm === "object" && typeof sm.title === "string" && typeof sm.file === "string" && sm.file)) this.ui.scoreModel = null;
    for (const k of ["busy", "wide"] as const) if (![0, 1, 2].includes(this.ui[k])) this.ui[k] = 1;
    if (!["auto", "major", "minor"].includes(this.ui.keyChoice)) this.ui.keyChoice = "auto";
    if (!(this.ui.folk >= 0 && this.ui.folk <= 1)) this.ui.folk = 0;
    const sh = (this.ui.shape ?? {}) as Partial<Required<Shape>>;
    this.ui.shape = { ...DEFAULT_UI.shape };
    for (const k of Object.keys(SHAPE_ENDS) as Array<keyof Shape>) if (sh[k]! >= 0 && sh[k]! <= 1) this.ui.shape[k] = sh[k]!;
    const okPick = (x: unknown): x is LinePick => !!x && typeof x === "object" && Array.isArray((x as LinePick).notes) && (x as LinePick).notes.length > 0;
    if (!okPick(this.ui.lineA)) this.ui.lineA = null;
    if (!okPick(this.ui.lineB)) this.ui.lineB = null;
    if (!(this.ui.morphAmount === null || (this.ui.morphAmount >= 0 && this.ui.morphAmount <= 1)) || !this.ui.lineA || !this.ui.lineB) this.ui.morphAmount = null;
    if (typeof this.ui.word !== "string" || !this.ui.word.trim()) this.ui.word = DEFAULT_UI.word;
    if (!(this.ui.wordSteer === null || (this.ui.wordSteer >= 0 && this.ui.wordSteer <= 1))) this.ui.wordSteer = null;
    if (!Array.isArray(this.ui.wordAnswers)) this.ui.wordAnswers = [];
    if (!this.ui.wordLines || typeof this.ui.wordLines !== "object") this.ui.wordLines = {};
    if (!this.ui.wordHints || typeof this.ui.wordHints !== "object") this.ui.wordHints = {};
    if (typeof this.ui.grooveWord !== "string" || !this.ui.grooveWord.trim()) this.ui.grooveWord = DEFAULT_UI.grooveWord;
    if (!(this.ui.grooveWordSteer === null || (this.ui.grooveWordSteer >= 0 && this.ui.grooveWordSteer <= 1))) this.ui.grooveWordSteer = null;
    if (!this.ui.grooveLines || typeof this.ui.grooveLines !== "object") this.ui.grooveLines = {};
    const ct = this.ui.contour;
    this.ui.contour = ct && typeof ct === "object" && typeof ct.label === "string" && Array.isArray(ct.values) && ct.values.length >= 2
      && ct.values.every((v) => typeof v === "number" && v >= 0 && v <= 1) ? { label: ct.label, values: ct.values } : null;
    const dm = this.ui.drumModel;
    if (!(dm && typeof dm === "object" && typeof dm.title === "string" && typeof dm.file === "string" && dm.file)) this.ui.drumModel = null;
    if (typeof this.ui.drumStyle !== "string") this.ui.drumStyle = DEFAULT_UI.drumStyle;
    if (![0, 1, 2].includes(this.ui.drumBusy)) this.ui.drumBusy = 1;
    if (!["gm", "pads", "suite", "custom"].includes(this.ui.drumMap)) this.ui.drumMap = "gm";
    if (typeof this.ui.drumMapNotes !== "string") this.ui.drumMapNotes = "";
    if (![0, 1, 2, 3, 4].includes(this.ui.drumCopies)) this.ui.drumCopies = 0;
    if (!(this.ui.pocketLay >= -1 && this.ui.pocketLay <= 1)) this.ui.pocketLay = 0;
    for (const k of ["pocketSwing", "pocketLoose", "pocketDrift", "pocketAccent"] as const) if (!(this.ui[k] >= 0 && this.ui[k] <= 1)) this.ui[k] = 0;
    if (!LEANS.some((l) => l.id === this.ui.pocketLean)) this.ui.pocketLean = "backbeat";
    if (!SHAPES.some((l) => l.id === this.ui.pocketShape)) this.ui.pocketShape = "even";
    if (!SWING_KINDS.some((l) => l.id === this.ui.pocketKind)) this.ui.pocketKind = "even";
    if (this.ui.pocketLevel !== 8 && this.ui.pocketLevel !== 16) this.ui.pocketLevel = 16;
    if (typeof this.ui.pocketTempo !== "boolean") this.ui.pocketTempo = false;
    if (!(this.ui.drumNudge >= -1 && this.ui.drumNudge <= 1)) this.ui.drumNudge = 0;
    if (![0, 2, 4, 8].includes(this.ui.fillEvery)) this.ui.fillEvery = 4;
    if (!(this.ui.feel >= 0 && this.ui.feel <= 1)) this.ui.feel = 1;
    if (typeof this.ui.holdVoice !== "string") this.ui.holdVoice = "";
    if (typeof this.ui.holdUpi !== "string") this.ui.holdUpi = "";
    if (!(BAND_STYLES as readonly string[]).includes(this.ui.bandStyle)) this.ui.bandStyle = DEFAULT_UI.bandStyle;
    if (!(BAND_ROLES as readonly string[]).includes(this.ui.bandLeader)) this.ui.bandLeader = DEFAULT_UI.bandLeader;
    if (!(BAND_ROLES as readonly string[]).includes(this.ui.bandTeachRole)) this.ui.bandTeachRole = DEFAULT_UI.bandTeachRole;
    for (const k of ["bandFollow", "bandEnergy", "bandMine"] as const) if (!(this.ui[k] >= 0 && this.ui[k] <= 1)) this.ui[k] = DEFAULT_UI[k];
    this.ui.bandParts = Array.isArray(this.ui.bandParts) ? BAND_ROLES.filter((r) => this.ui.bandParts.includes(r)) : [...DEFAULT_UI.bandParts];
    if (typeof this.ui.bandModelDrums !== "boolean") this.ui.bandModelDrums = false;
    if (!(Number.isInteger(this.ui.bandTeachChannel) && this.ui.bandTeachChannel >= 0 && this.ui.bandTeachChannel <= 16)) this.ui.bandTeachChannel = 0;
    if (this.ui.bandProfile) {
      try { this.ui.bandProfile = { title: String(this.ui.bandProfile.title || "My band profile"), profile: readBandProfile(this.ui.bandProfile.profile) }; }
      catch { this.ui.bandProfile = null; }
    }
    if (this.ui.drumModel && this.ui.drumModel.file !== this.drumFile) this.askDrumModel(this.ui.drumModel.file);
    // The model itself lives in the library; ask for it again.
    if (this.ui.scoreModel && this.ui.scoreModel.file !== this.scoreFile) this.askScoreModel(this.ui.scoreModel.file);
    const st = this.ui.style;
    if (st && !(typeof st === "object" && typeof st.title === "string" && looksLikeModel(st.model) && validateModel(st.model).ok)) this.ui.style = null;
    if (typeof this.ui.keepTakes !== "boolean") this.ui.keepTakes = DEFAULT_UI.keepTakes;
    if (!["system", "light", "dark"].includes(this.ui.theme)) this.ui.theme = DEFAULT_UI.theme;
    this.ui.memory = Array.isArray(this.ui.memory) ? this.ui.memory.filter((x) => typeof x === "string").slice(0, SLOTS) : [];
    if (typeof this.ui.idea !== "string") this.ui.idea = "";
    this.ui.heardAs = Array.isArray(this.ui.heardAs)
      ? this.ui.heardAs.filter((h) => h && Number.isInteger(h.mask) && h.mask > 0 && h.mask < 4096 && typeof h.chord === "string").slice(-HEARD_AS)
      : [];
    this.ui.progression = prettyChordText(String(this.ui.progression ?? DEFAULT_UI.progression));
    this.ui.learnOver = prettyChordText(String(this.ui.learnOver ?? ""));
    const live = p?.live && typeof p.live === "object" ? p.live as Partial<LiveState> : undefined;
    try { this.session = new LiveSession(live); }
    catch { this.session = new LiveSession(); this.message = "The saved models couldn't be read; starting fresh."; }
    const heard = (live as { heard?: unknown } | undefined)?.heard;
    this.heard = Array.isArray(heard) ? (heard as CapturedBar[]).slice(-HEARD_BARS) : [];
    const pending: WireBar[] = p?.pending ?? [];
    if (pending.length) this.learnBars(pending, { quiet: true });
    // A session with nothing new keeps its take as it was saved (the plugin already plays it).
    else if (p?.clip && (this.ui.source === "replay" ? this.heard.length : this.ui.source === "style" ? this.ui.style : this.ui.source === "loop" ? true : this.ui.source === "scores" ? this.scoreModel : this.ui.source === "beats" ? this.drumModel : this.ui.source === "band" ? true : this.session.model())) this.retake({ send: false });
    this.sendChordMap();
  }

  private learnBars(bars: WireBar[], opts: { quiet?: boolean } = {}): void {
    if (!bars.length) return;
    let learned = 0;
    let played = 0;
    for (const b of bars) {
      if (b.chordNotes?.length) this.chordBars.push(b);
      const { serial: _serial, ...bar } = b;
      this.heard.push(bar);
      if (b.notes?.length) played++;
      if (this.session.learnBar(b, this.ui.learnOver.trim() ? { learnOver: this.ui.learnOver.trim() } : {})) learned++;
    }
    this.chordBars = this.chordBars.slice(-FOLLOW_BARS);
    this.heard = this.heard.slice(-HEARD_BARS);
    this.host.send("gloriarpLearned", { upTo: Math.max(...bars.map((b) => b.serial)) });
    if (learned || played) this.saveLive();
    // A replay changes with every bar played; a learned take, with every bar
    // learned; a style, with neither (only the chords it follows).
    const fresh = this.ui.source === "replay" ? played : this.ui.source === "learned" ? learned : 0;
    this.sinceTake += fresh;

    const followChanged = this.ui.follow && this.followedText() !== this.followed;
    const grown = fresh > 0 && this.ui.evolve && this.sinceTake >= this.ui.bars;
    const first = fresh > 0 && !this.take;
    if (grown || first) this.retake({ isNew: true });
    else if (followChanged) this.retake();
    if (!opts.quiet && learned) this.message = "";
  }

  private openFile(name: string, b64: string): void {
    const bytes = fromBase64(b64);
    try {
      if (/\.json$/i.test(name)) {
        const text = new TextDecoder().decode(bytes);
        const parsed = (() => { try { return JSON.parse(text); } catch { return null; } })();
        if (looksLikeScoreModel(parsed)) { this.adoptScoreFile(parsed, name); return; }
        if (looksLikeDrumModel(parsed)) { this.adoptDrumFile(parsed, name); return; }
        if (parsed?.schema === "motifs-band/1" || parsed?.format === "mtilt-band-profile" || isBandProfileItem(parsed)) {
          this.adoptBandProfile(readBandProfile(parsed), isBandProfileItem(parsed) ? String(parsed.title) : name.replace(/\.json$/i, ""));
          return;
        }
        const style = readStyleText(text);
        if (style) {
          this.adoptStyle({ title: style.title || name.replace(/(\.style-model)?\.json$/i, ""), model: style.model });
          this.message = `Playing the GloriArp style “${this.ui.style!.title}” from ${name}.`;
          return;
        }
        const r = readModelText(text);
        this.adoptNamed(r.model, r.item ? r.name : name.replace(/\.json$/i, ""));
        this.message = `Loaded the ${r.model.mode} model “${this.modelName()}” from ${name}.`;
      } else if (this.teachingBand) {
        this.teachingBand = false;
        this.teachBand(name, bytes);
        return;
      } else {
        const lo = this.ui.learnOver.trim();
        const clip = clipFromSmf(bytes, name, { mode: this.session.mode, ...(lo ? { chords: lo } : {}) });
        this.session.learnClip(clip);
        this.message = `Learned ${name}.`;
      }
      this.saveLive();
      this.retake({ isNew: true });
    } catch (e) {
      this.teachingBand = false;
      this.message = `Couldn't learn ${name}: ${(e as Error).message}`;
    }
  }

  // ── From the page ────────────────────────────────────────────────────────

  setMode(mode: Mode): void {
    if (!MODES.includes(mode) || mode === this.session.mode) return;
    this.session.mode = mode;
    this.saveLive();
    this.retake({ isNew: true });
    this.onChange();
  }

  /** Its own clock back to bar 1 (it holds its place when paused). */
  restartClock(): void {
    this.host.send("gloriarpRestartClock");
  }

  setSettings(patch: Partial<Settings>): void {
    const was = this.settings.tapping;
    this.settings = { ...this.settings, ...patch };
    this.host.send("gloriarpSettings", this.settings);
    // The loop's notes are grouped by chord only while tapping.
    if (this.settings.tapping !== was) this.retake();
    if (patch.steer) this.sendChordMap();
    this.onChange();
  }

  /**
   * Changes what the page shows and how takes are made. A change to the take
   * remakes it (the same take, tweaked); `isNew` says it is a new take, which
   * the library keeps when Keep every new take is on. Chords are kept with
   * ♭ and ♯, however they were typed.
   */
  setUi(patch: Partial<UiState>, opts: { retake?: boolean; isNew?: boolean } = {}): void {
    const p = { ...patch };
    if (typeof p.progression === "string") p.progression = prettyChordText(p.progression);
    if (typeof p.learnOver === "string") p.learnOver = prettyChordText(p.learnOver);
    if (p.source !== undefined && p.source !== this.ui.source) opts = { ...opts, isNew: true };
    this.ui = { ...this.ui, ...p };
    this.host.send("gloriarpUi", this.ui);
    if (opts.retake !== false) this.retake({ isNew: !!opts.isNew });
    if (p.memory !== undefined || p.heardAs !== undefined) this.sendChordMap();
    this.onChange();
  }

  /** A new take is a new thing, so it takes a name of its own again (blank: from the model's). */
  newTake(): void {
    // Moving on from a line from the scores without keeping it is a soft no to that line.
    if (this.ui.source === "scores" || this.ui.source === "beats") this.recordLine("skip");
    this.setUi({ seed: (this.ui.seed % 9999) + 1, takeName: "" }, { isNew: true });
  }

  setTheme(theme: Theme): void {
    this.setUi({ theme }, { retake: false });
  }

  forget(): void {
    this.session.forget();
    this.heard = [];
    this.take = this.learned = this.replayed = this.styled = this.looped = this.scored = this.drummed = this.banded = null;
    this.saveLive();
    this.host.send("gloriarpSetClip", null);
    this.newName();
    this.message = `Forgot what was learned as ${this.session.mode}.`;
    this.onChange();
  }

  openDialog(): void {
    this.host.send("enkerliOpenFile", { patterns: "*.mid *.midi *.json" });
  }

  // ── The style source ─────────────────────────────────────────────────────

  /**
   * The GloriArp styles in the suite library, saved here or by anyone else,
   * for the style source. A style kept more than once (here and again from
   * MIDIcurator, say) shows once, as its newest copy: the list had every
   * style twice on the iPad, with nothing to tell the two apart.
   */
  libraryStyles(): LibraryEntry[] {
    return distinctItems(this.library.filter((e) => entryKind(e) === "style"));
  }

  /** Plays a style from the library: asks the plugin for it, and takes from it once it arrives. */
  chooseStyle(file: string): void {
    if (!file) return;
    this.pendingStyle = file;
    this.host.send("enkerliLibraryLoad", { file });
  }

  private adoptStyle(style: ChosenStyle): void {
    this.setUi({ source: "style", style, takeName: "" }, { isNew: true });
  }

  /**
   * Keeps the take in the suite library under its name (a `clip` item with
   * the notes, the chords and what made it), without a file. Kept already,
   * unchanged and under the same name: nothing new is written.
   */
  keepTake(opts: { quiet?: boolean } = {}): ReturnType<typeof wrapLearnerTake> | null {
    const t = this.currentTake();
    if (!t) return null;
    const kept = this.keptTitle(t);
    if (kept) {
      // Kept already as a take (as every take is, while asked): pressing Keep
      // still adds it as a line, once, when it is one.
      const line = opts.quiet ? null : this.keepLine(t, kept, this.keptTake!.id);
      const groove = opts.quiet || line ? null : this.keepGroove(t, kept, this.keptTake!.id);
      if (!opts.quiet) this.message = line ? `“${kept}” is in the suite library, now as a line too.`
        : groove ? `“${kept}” is in the suite library, now as a groove too.` : `“${kept}” is already in the suite library.`;
      return null;
    }
    const name = this.takeName();
    const sig = signature(JSON.stringify(t.notes));
    const smf = toBase64(this.takeBytes(t, name));
    const fromModel = t.source === "learned" ? this.savedModelId() : undefined;
    const item = wrapLearnerTake({ ...t, smf }, { name, ...(fromModel ? { fromModel } : {}) });
    if ((t.source === "scores" || t.source === "beats") && !opts.quiet) this.recordLine("take");
    item.facets = { ...item.facets, model: this.takeBase() };
    this.toLibrary(item);
    this.keptTake = { sig, id: item.id, title: name, base: this.takeBase() };
    if (!opts.quiet && !this.keepLine(t, name, item.id)) this.keepGroove(t, name, item.id);
    // A typed name has been used; the next take gets a number.
    if (this.ui.takeName) this.setUi({ takeName: "" }, { retake: false });
    return item;
  }

  /**
   * Keeps a melody or bass take as a line too: a `phrase` item whose notes
   * carry how they sit on the chords, linked to the take, which Consort,
   * Twirl's Music box and the Take Player open (docs/ECOSYSTEM.md, direction
   * A). Only when you press Keep: the takes kept on their own stay takes.
   */
  private keepLine(t: LearnerTake, name: string, takeId: string): ReturnType<typeof lineFromTake> {
    const sig = signature(JSON.stringify(t.notes));
    if (this.keptLineSig === sig) return null;
    const line = lineFromTake(t, { name, derivedFrom: [{ id: takeId, role: "take" }] });
    if (!line) return null;
    line.facets = { ...line.facets, model: this.takeBase() };
    this.toLibrary(line as unknown as ReturnType<typeof wrapLearnerModel>);
    this.keptLineSig = sig;
    return line;
  }

  /**
   * Keeps a beats take as a groove too: a `pattern` item with a lane per kit
   * piece (held ones marked), which GloriArp and Serpe open again
   * (docs/ECOSYSTEM.md, full beats). Only when you press Keep.
   */
  private keepGroove(t: LearnerTake, name: string, takeId: string): ReturnType<typeof wrapGroove> | null {
    if (t.source !== "beats" || !this.drummed || !this.drumModel) return null;
    const sig = signature(JSON.stringify(t.notes));
    if (this.keptGrooveSig === sig) return null;
    const item = wrapGroove(grooveOf(this.drummed, this.drumModel, t.bpm), { name, derivedFrom: [{ id: takeId, role: "take" }] });
    this.toLibrary(item as unknown as ReturnType<typeof wrapLearnerModel>);
    this.keptGrooveSig = sig;
    return item;
  }

  /**
   * Exports the take as a .mid file of your choosing, and keeps it in the
   * suite library (once: a take kept already keeps its name for the file).
   */
  saveTake(): void {
    const t = this.currentTake();
    if (!t) return;
    const kept = this.keptTitle(t);
    const name = kept ?? this.takeName();
    if (!kept) this.keepTake({ quiet: true });
    this.host.send("enkerliSaveFile", { name: `${slugify(name)}.mid`, b64: toBase64(this.takeBytes(t, name)) });
  }

  /**
   * The name the take was kept under, when it is the take last kept: the same
   * notes, under the name typed now or (none typed) after the same model or style.
   */
  private keptTitle(t: LearnerTake): string | null {
    const k = this.keptTake;
    if (!k || k.sig !== signature(JSON.stringify(t.notes))) return null;
    const typed = this.ui.takeName.trim();
    return (typed ? typed === k.title : k.base === this.takeBase()) ? k.title : null;
  }

  /** The take as a standard MIDI file. */
  private takeBytes(t: LearnerTake, name: string): Uint8Array {
    // A learned take keeps its chord markers (and channels) in the file; the
    // others have the notes, and their slides as portamento (CC65, CC5).
    if (t.source === "learned" && this.learned) return takeToSmf(this.learned, { bpm: t.bpm, trackName: name });
    const r = t.source === "replay" ? this.replayed : t.source === "style" ? this.styled : null;
    const controllers = r ? portamentoOf(r.notes) : [];
    return createSMF(t.notes.map((n) => ({ pitch: n.pitch, startTick: n.start, durationTicks: n.dur, velocity: n.vel, ...(n.channel !== undefined ? { channel: n.channel } : {}) })),
      { bpm: t.bpm, ticksPerBeat: t.ticksPerBeat, trackName: name, ...(controllers.length ? { controllers } : {}) });
  }

  /**
   * GloriArp's shaping for a replay or a style take. A rhythm it can't read
   * is left out, with a word on the page, so the take plays on without it.
   */
  private shaping(): Shaping {
    const { pocket, gate, slide } = this.ui;
    const rhythm = this.ui.rhythm.trim();
    const problem = rhythmProblem(rhythm);
    if (problem) this.message = problem;
    else if (this.message.startsWith(RHYTHM_PROBLEM)) this.message = "";
    return { pocket, gate, slide, ...(rhythm && !problem ? { rhythm } : {}) };
  }

  /** What a take is named after: the model, the style it plays, or a mutating loop's rhythm ("E(5,8) loop 2"). */
  private takeBase(): string {
    if (this.ui.source === "loop") return this.loopRhythmText();
    if (this.ui.source === "scores") return this.ui.scoreModel?.title ?? "Scores";
    if (this.ui.source === "beats") return `${this.ui.drumModel?.title ?? "Grooves"} ${this.ui.drumStyle}`;
    if (this.ui.source === "band") return `Band ${this.ui.bandStyle}`;
    return this.ui.source === "style" && this.ui.style ? this.ui.style.title : this.modelName();
  }
  /** The take now playing, in the shape the library keeps. */
  private currentTake(): LearnerTake | null {
    const bpm = this.transport.bpm || 120;
    const mode = this.session.mode;
    const common = {
      mode, bpm, chords: this.playingOver(), seed: this.ui.seed,
      variation: this.ui.variation, wander: this.ui.wander, rounds: this.ui.rounds,
    };
    const { pocket, gate, slide, rhythm } = this.ui;
    const shaped = { pocket, gate, slide, ...(rhythm.trim() ? { rhythm: rhythm.trim() } : {}) };
    const notes = (ns: Array<{ pitch: number; start: number; dur: number; vel: number }>) =>
      ns.map(({ pitch, start, dur, vel }) => ({ pitch, start, dur, vel }));
    if (this.ui.source === "band") {
      const r = this.banded;
      if (!r) return null;
      const u = this.ui;
      return {
        ...common, chords: prettyChordText(this.bandChords()), source: "band",
        band: { style: u.bandStyle, leader: u.bandLeader, follow: u.bandFollow, energy: u.bandEnergy, myStyle: u.bandMine, parts: [...u.bandParts] },
        fillEvery: u.fillEvery,
        notes: r.notes.map(({ pitch, start, dur, vel, channel }) => ({ pitch, start, dur, vel, channel: channel ?? 0 })),
        ticksPerBeat: 480, bars: r.bars, meter: { numerator: 4, denominator: 4 },
      };
    }
    if (this.ui.source === "beats") {
      const r = this.drummed;
      if (!r || !this.ui.drumModel) return null;
      return {
        ...common, source: "beats", drumModel: this.ui.drumModel.title, drumStyle: r.settings.style, fillEvery: r.settings.fillEvery, feel: r.settings.feel,
        notes: notes(r.notes), ticksPerBeat: r.ticksPerBeat, bars: r.bars, meter: r.meter,
      };
    }
    if (this.ui.source === "scores") {
      const r = this.scored;
      if (!r || !this.ui.scoreModel) return null;
      return {
        ...common, source: "scores", scoreModel: this.ui.scoreModel.title, busy: r.settings.density, wide: r.settings.span, key: r.settings.key,
        notes: notes(r.notes), ticksPerBeat: r.ticksPerBeat, bars: r.bars, meter: r.meter,
      };
    }
    if (this.ui.source === "loop") {
      const r = this.looped;
      if (!r) return null;
      return {
        ...common, gate, rhythm: r.rhythm, change: this.ui.change, ...(this.ui.loopCells ? { cells: this.ui.loopCells } : {}),
        source: "loop", notes: notes(r.notes), ticksPerBeat: r.ticksPerBeat, bars: r.bars, meter: r.meter,
      };
    }
    if (this.ui.source !== "learned") {
      const r = this.ui.source === "replay" ? this.replayed : this.styled;
      if (!r) return null;
      return { ...common, ...shaped, source: this.ui.source, notes: notes(r.notes), ticksPerBeat: r.ticksPerBeat, bars: r.bars, meter: r.meter };
    }
    const m = this.session.model();
    if (!this.learned || !m) return null;
    return { ...common, source: "learned", notes: notes(this.learned.notes), ticksPerBeat: this.learned.ticksPerBeat, bars: this.learned.bars, meter: m.meter };
  }

  /** The take's name: the one typed, else the model's name and the next free number ("Funk take 3"). */
  takeName(): string {
    const takes = this.libraryTitles("take");
    const typed = this.ui.takeName.trim();
    return typed ? uniqueName(typed, takes) : nextTakeName(this.takeBase(), takes, this.ui.source);
  }

  setTakeName(name: string): void {
    this.setUi({ takeName: name.trim() }, { retake: false });
  }

  // ── Names and the library ────────────────────────────────────────────────

  /** The current mode's model's name; a new one from the time when it has none. */
  modelName(): string {
    const mode = this.session.mode;
    let n = this.ui.names[mode];
    if (!n) {
      n = defaultModelName(mode, this.now());
      this.ui = { ...this.ui, names: { ...this.ui.names, [mode]: n } };
      this.host.send("gloriarpUi", this.ui);
    }
    return n;
  }

  setName(name: string): void {
    const n = name.trim();
    this.setUi({ names: { ...this.ui.names, [this.session.mode]: n || defaultModelName(this.session.mode, this.now()) } }, { retake: false });
  }

  /** A fresh name from the mode and the time. */
  newName(): void {
    this.setName(defaultModelName(this.session.mode, this.now()));
  }

  /**
   * Saves the current mode's model to the suite library, under its name. A
   * name the library already has gets a number ("… 2"), so nothing is
   * replaced; a model saved before and unchanged since isn't written twice.
   */
  saveToLibrary(): void {
    this.modelItem();
  }

  /** Saves the current mode's model as a file of your choosing, and to the suite library (one item, one id). */
  saveModel(): void {
    const item = this.modelItem();
    if (!item) return;
    this.host.send("enkerliSaveFile", { name: `${slugify(item.title)}.json`, b64: toBase64(new TextEncoder().encode(serializeItem(item))) });
  }

  /**
   * Saves the model as a GloriArp style in the suite library: the model
   * folded into one bar of statistics over the chord it heard most, the
   * format every player in the suite reads (MIDIcurator's GloriArp,
   * Workspace, `msuite accompany`, and GloriArp's own style source). Linked
   * to the model when that is saved. Unchanged since it was saved: nothing
   * new is written.
   */
  saveStyle(): { name: string; style: StyleModel } | null {
    const m = this.session.model();
    if (!m) return null;
    const mode = this.session.mode;
    const modelName = this.modelName();
    const sig = signature(serializeModel(m));
    const last = this.savedStyle[mode];
    try {
      if (last && last.sig === sig) {
        this.message = `“${last.title}” is already in the suite library as a style, unchanged.`;
        return { name: last.title, style: toStyleModel(m, { id: slugify(last.title), note: `GloriArp model "${modelName}"` }) };
      }
      const name = uniqueName(modelName, this.libraryTitles("style"));
      const style = toStyleModel(m, { id: slugify(name), note: `GloriArp model "${modelName}"` });
      const fromModel = this.savedModelId();
      const item = wrapGloriArpStyle(style, { name, ...(fromModel ? { fromModel } : {}) });
      item.facets = { ...item.facets, model: modelName };
      this.toLibrary(item);
      this.savedStyle[mode] = { sig, title: name };
      this.message = `Saved “${name}” as a GloriArp style: ${style.takes} bars folded into one, over ${prettyChordText(style.frame.symbol)}.`;
      return { name, style };
    } catch (e) {
      this.message = `No GloriArp style: ${(e as Error).message}.`;
      return null;
    } finally {
      this.onChange();
    }
  }

  /** Saves the style (as Save as style does) and exports it as a file of your choosing (`name.style-model.json`). */
  exportStyle(): void {
    const r = this.saveStyle();
    if (!r) return;
    this.host.send("enkerliSaveFile", {
      name: `${slugify(r.name)}.style-model.json`,
      b64: toBase64(new TextEncoder().encode(serializeStyleModel(r.style))),
    });
  }

  /**
   * The current model as a library item, saved: written now if it changed
   * since its last save (under a name no model in the library has), or the
   * item it was saved as.
   */
  private modelItem(): ReturnType<typeof wrapLearnerModel> | null {
    const m = this.session.model();
    if (!m) return null;
    const mode = this.session.mode;
    const sig = signature(serializeModel(m));
    const last = this.savedModel[mode];
    if (last && last.sig === sig && last.title === this.modelName()) {
      this.message = `“${last.title}” is already in the suite library, unchanged.`;
      return wrapLearnerModel(m, { name: last.title, id: last.id });
    }
    const name = uniqueName(this.modelName(), this.libraryTitles("model"));
    if (name !== this.modelName()) this.setName(name);
    const item = wrapLearnerModel(m, { name });
    this.toLibrary(item);
    this.savedModel[mode] = { sig, id: item.id, title: name };
    return item;
  }

  /** The library id of the current model, when it's saved there and hasn't changed since. */
  private savedModelId(): string | undefined {
    const m = this.session.model();
    const last = this.savedModel[this.session.mode];
    return m && last && last.sig === signature(serializeModel(m)) && last.title === this.modelName() ? last.id : undefined;
  }

  private toLibrary(item: ReturnType<typeof wrapLearnerModel>): void {
    const file = itemFileName(item);
    this.host.send("enkerliLibrarySave", { file, text: serializeItem(item) });
    this.library = [{
      file, id: item.id, kind: item.kind, format: item.format, title: item.title, savedAt: item.savedAt,
      ...(item.facets ? { facets: item.facets } : {}),
    }, ...this.library];
  }

  /** The titles of one kind of save in the library. */
  private libraryTitles(kind: "model" | "style" | "take" | "scores" | "drums"): string[] {
    return this.library.filter((e) => entryKind(e) === kind).map((e) => e.title);
  }

  /** The library's GloriArp models, for Load. */
  /** The patterns Serpe kept in the library (kind pattern, format upi), to hold a kit piece to. */
  serpePatterns(): LibraryEntry[] {
    return this.library.filter((e) => e.kind === "pattern" && e.format === "upi");
  }

  /** Holds the chosen kit piece (the kick, when none is chosen) to a pattern from the library. */
  holdPattern(file: string): void {
    if (!file) return;
    this.pendingPattern = file;
    this.host.send("enkerliLibraryLoad", { file });
  }

  /** The progressions ProgGenie kept in the library, with their chords: one progression for every piece. */
  libraryProgressions(): LibraryEntry[] {
    return this.library.filter((e) => e.kind === "progression" && typeof e.facets?.chords === "string" && e.facets.chords !== "");
  }

  /** Plays over a progression from the library: its chords become Play over (the chord channel stops leading). */
  playOverProgression(file: string): void {
    const e = this.libraryProgressions().find((x) => x.file === file);
    if (!e) return;
    this.setUi({ progression: String(e.facets!.chords), follow: false }, { retake: true });
    this.message = `Playing over ${e.title}${e.facets?.key ? ` (${e.facets.key})` : ""}, from ProgGenie.`;
    this.onChange();
  }

  /** The qurves DrawnQurve kept in the library: shapes for lines from the scores to follow. */
  libraryQurves(): LibraryEntry[] {
    return this.library.filter((e) => e.kind === "qurve" && e.format === "drawnqurve-qurve");
  }

  /** Lines from the scores follow a qurve from the library: its rise and fall over each pass. */
  followQurve(file: string): void {
    if (!file) return;
    this.pendingQurve = file;
    this.host.send("enkerliLibraryLoad", { file });
  }

  /** Lines from the scores stop following the drawn shape. */
  dropContour(): void {
    this.setUi({ contour: null }, { retake: true });
    this.message = "Lines from the scores go their own way again.";
    this.onChange();
  }

  libraryModels(): LibraryEntry[] {
    return this.library.filter((e) => entryKind(e) === "model");
  }

  loadFromLibrary(file: string): void {
    if (file) this.host.send("enkerliLibraryLoad", { file });
  }

  refreshLibrary(): void {
    this.listLibrary();
  }

  /** Asks the shell for the folder's items of GloriArp's kinds (models, styles, takes). */
  private listLibrary(): void {
    this.host.send("enkerliLibraryList", { kinds: ["style-model", "clip", "pattern", "progression", "qurve"] });
  }

  private titleOf(file: string): string {
    return this.library.find((e) => e.file === file)?.title ?? file;
  }

  /** "the take “Funk take 2”", for messages. */
  private describeFile(file: string): string {
    const e = this.library.find((x) => x.file === file);
    if (!e) return `“${file}”`;
    const word = e.kind === "qurve" ? "the qurve" : e.kind === "progression" ? "the progression" : e.kind === "phrase" ? "the line" : e.kind === "pattern" ? (e.format === "mtilt-groove" ? "the groove" : "the pattern")
      : { model: "the model", style: "the GloriArp style", take: "the take", scores: "the score line model", drums: "the drum groove model" }[entryKind(e) ?? "model"];
    return `${word} “${e.title}”`;
  }

  private libraryItem(file: string, text: unknown, error: unknown): void {
    if (typeof text !== "string") { this.message = `Couldn't open ${file}: ${String(error ?? "no text")}`; return; }
    if (file === this.pendingBandProfile) {
      this.pendingBandProfile = "";
      try { this.adoptBandProfile(readBandProfile(JSON.parse(text)), this.titleOf(file)); }
      catch (e) { this.message = `Couldn't read ${this.titleOf(file)} as a band profile: ${(e as Error).message}`; }
      return;
    }
    if (file === this.pendingQurve) {
      this.pendingQurve = "";
      let values: number[] | null = null;
      try { values = qurveValues(JSON.parse(text)); } catch { /* unreadable: said below */ }
      if (!values) { this.message = `${this.titleOf(file)} isn't a qurve GloriArp can follow.`; return; }
      const label = this.titleOf(file);
      this.setUi({ contour: { label, values: values.map((v) => Math.round(v * 1000) / 1000) } }, { retake: true });
      this.message = `Lines from the scores now lean toward “${label}”, which ${contourWords(values)}`
        + (this.ui.source === "scores" ? "." : ": choose lines from scores to hear it.")
        + (this.ui.lineA && this.ui.lineB ? " It stands in for the morph between A and B while it's on." : "");
      return;
    }
    if (file === this.pendingPattern) {
      this.pendingPattern = "";
      let held = null;
      try { held = heldFromPatternItem(JSON.parse(text), this.ui.holdVoice || "kick"); } catch { /* unreadable: said below */ }
      if (!held) { this.message = `${this.titleOf(file)} isn't a pattern GloriArp can hold.`; return; }
      this.setUi({ holdVoice: held.voice, holdUpi: held.upi }, { isNew: true });
      this.message = `Holding the ${held.voice} to Serpe's “${this.titleOf(file)}”; the model plays the rest of the kit.`;
      return;
    }
    if (file === this.pendingDrum) {
      this.pendingDrum = "";
      try {
        this.drumModel = readDrumModel(JSON.parse(text));
        this.drumFile = file;
        const title = this.titleOf(file) === file ? this.drumModel.name : this.titleOf(file);
        const isNew = this.ui.drumModel?.file !== file;
        const style = this.drumModel.spec.styles.includes(this.ui.drumStyle) ? this.ui.drumStyle : this.drumModel.spec.styles[0]!;
        this.setUi({ drumModel: { title, file }, drumStyle: style, ...(isNew ? { source: "beats" as const, takeName: "" } : {}) }, { isNew });
        if (isNew) this.message = `Playing grooves from “${title}”.`;
      } catch (e) {
        this.message = `Couldn't read ${this.titleOf(file)} as a drum groove model: ${(e as Error).message}`;
      }
      return;
    }
    if (file === this.pendingScore) {
      this.pendingScore = "";
      try {
        this.scoreModel = readScoreModel(JSON.parse(text));
        this.scoreFile = file;
        const title = this.titleOf(file) === file ? this.scoreModel.name : this.titleOf(file);
        const isNew = this.ui.scoreModel?.file !== file;
        this.setUi({ scoreModel: { title, file }, ...(isNew ? { source: "scores" as const, takeName: "" } : {}) }, { isNew });
        if (isNew) this.message = `Playing lines from “${title}”.`;
      } catch (e) {
        this.message = `Couldn't read ${this.titleOf(file)} as a score line model: ${(e as Error).message}`;
      }
      return;
    }
    if (file === this.pendingStyle) {
      this.pendingStyle = "";
      const style = readStyleText(text);
      if (!style) { this.message = `${this.titleOf(file)} isn't a GloriArp style.`; return; }
      this.adoptStyle({ title: style.title || this.titleOf(file), file, model: style.model });
      this.message = `Playing the GloriArp style “${this.ui.style!.title}”.`;
      return;
    }
    try {
      const r = readModelText(text);
      this.adoptNamed(r.model, r.name);
      this.message = `Loaded “${r.name}” (${r.model.mode}) from the suite library.`;
      this.saveLive();
      this.retake({ isNew: true });
    } catch (e) {
      this.message = `Couldn't load ${this.titleOf(file)}: ${(e as Error).message}`;
    }
  }

  /** Takes a model in as its mode's, under its name. */
  private adoptNamed(m: LearnerModel, name: string): void {
    this.session.adopt(m);
    this.session.mode = m.mode;
    this.ui = { ...this.ui, names: { ...this.ui.names, [m.mode]: name.trim() || defaultModelName(m.mode, this.now()) } };
    this.host.send("gloriarpUi", this.ui);
  }

  // ── What the page shows ──────────────────────────────────────────────────

  /** The chords a take is played over now, in bar notation. */
  playingOver(): string {
    if (this.session.mode === "drums") return "";
    return prettyChordText(this.ui.follow ? (this.followedText() || "(waiting for chords on the chord channel)") : this.ui.progression);
  }

  /** A few lines about the current mode's model. */
  summary(): string {
    const m = this.session.model();
    if (this.ui.source === "replay") {
      const h = heardPhrase(this.heard, this.session.mode, { maxBars: this.ui.bars });
      return h ? `Replaying the last ${h.bars} bar(s) heard (${h.notes.length} notes).` : "Nothing heard yet. Play a few bars with Listen on, and they come back over the chords.";
    }
    if (this.ui.source === "band") return this.bandSummary();
    if (this.ui.source === "beats") {
      if (!this.drumModel) return "No drum model chosen yet. tools/drums makes one from the Groove MIDI Dataset and puts it in the suite library.";
      return `Playing ${this.ui.drumStyle} grooves from “${this.ui.drumModel?.title ?? this.drumModel.name}” (learned from the Groove MIDI Dataset, CC BY 4.0).`;
    }
    if (this.ui.source === "scores") {
      if (!this.scoreModel) return "No score model chosen yet. tools/scores trains one from public-domain scores and puts it in the suite library.";
      return `Playing lines from “${this.ui.scoreModel?.title ?? this.scoreModel.name}”, a model trained on public-domain scores.`;
    }
    if (this.ui.source === "loop") return `A mutating loop on ${this.loopRhythmText()}: chord tones that repeat, and change as much as Change says.`;
    if (this.ui.source === "style") {
      const st = this.ui.style;
      if (!st) return "No style chosen yet. Pick one from the library (Save as style makes one from a model; MIDIcurator's GloriArp styles appear there too).";
      return `Playing the GloriArp style “${st.title}”: ${st.model.role}, ${st.model.takes} bar(s) learned over ${prettyChordText(st.model.frame.symbol)}.`;
    }
    if (!m) return `Nothing learned as ${this.session.mode} yet. Play a clip into the plugin with Listen on.`;
    return describeModel(m, { cells: 0 }).split("\n").filter((l) => l.trim()).slice(0, 6).join("\n");
  }

  // ── Takes ────────────────────────────────────────────────────────────────

  /**
   * Makes the take again from the current source and settings, and sends it
   * to the plugin. A new take (`isNew`) is also kept in the library when Keep
   * every new take is on; a tweak of the same take is not.
   */
  retake(opts: { send?: boolean; isNew?: boolean } = {}): void {
    this.sinceTake = 0;
    if (this.tapsGrouped()) { this.tapTakes(opts); return; }
    this.fromSource(opts);
    if (opts.isNew && this.ui.keepTakes && this.take) this.keepTake({ quiet: true });
  }

  /** The take from the current source, sent unless `send` is false. */
  private fromSource(opts: { send?: boolean }): void {
    this.lastLoop = null;
    if (this.ui.source === "replay") { this.replayTake(opts); return; }
    if (this.ui.source === "style") { this.styleTake(opts); return; }
    if (this.ui.source === "loop") { this.loopTake(opts); return; }
    if (this.ui.source === "scores") { this.scoresTake(opts); return; }
    if (this.ui.source === "beats") { this.beatsTake(opts); return; }
    if (this.ui.source === "band") { this.bandTake(opts); return; }
    this.replayed = this.styled = this.looped = this.scored = this.drummed = this.banded = null;
    if (!this.session.model()) { this.take = this.learned = null; return; }
    const pitched = this.session.mode !== "drums";
    let frames;
    if (pitched && this.ui.follow) {
      const f = followedProgression(this.chordBars.slice(-this.ui.bars));
      this.followed = this.followedText();
      if (!f.frames.length) { this.message = "Waiting for chords on the chord channel."; return; }
      frames = f.frames;
    }
    try {
      const out = this.session.take({
        ...(frames ? { frames } : pitched ? { progression: this.ui.progression } : {}),
        bars: this.ui.bars, seed: this.ui.seed, variation: this.ui.variation,
        wander: this.ui.wander, morph: this.ui.wander, rounds: this.ui.rounds,
        ...this.outChannel(),
      });
      if (!out) return;
      this.take = this.learned = out.take;
      this.lastLoop = out.loop;
      if (opts.send !== false) this.sendClip(out.loop);
    } catch (e) {
      this.message = `No take: ${(e as Error).message}`;
    }
  }

  /** The bars just heard, played again over the chords the take is played over. */
  private replayTake(opts: { send?: boolean }): void {
    this.learned = this.styled = this.looped = this.scored = this.drummed = null;
    const mode = this.session.mode;
    const lo = this.ui.learnOver.trim();
    const heard = heardPhrase(this.heard, mode, { maxBars: this.ui.bars, ...(lo ? { learnOver: lo } : {}) });
    if (!heard) { this.take = this.replayed = null; return; }
    let progression: string | undefined;
    if (mode !== "drums") {
      if (this.ui.follow) {
        this.followed = this.followedText();
        if (!this.followed) { this.message = "Waiting for chords on the chord channel."; return; }
        progression = this.followed;
      } else progression = this.ui.progression;
    }
    try {
      const r = replay(heard, mode, {
        ...(progression ? { progression } : {}),
        // The same two sliders as a take from the model: Variation is how far
        // it strays (GloriArp's variety), Wander how far it leaves the order
        // heard and how much each round changes. Then GloriArp's shaping.
        bars: this.ui.bars, seed: this.ui.seed, variety: this.ui.variation,
        wander: this.ui.wander, rounds: this.ui.rounds,
        ...this.shaping(),
        ...this.outChannel(),
      });
      this.take = this.replayed = r;
      this.lastLoop = r.loop;
      if (opts.send !== false) this.sendClip(r.loop);
    } catch (e) {
      this.message = `No replay: ${(e as Error).message}`;
    }
  }

  /**
   * The channel a take plays on: the one chosen, else (Auto) drums on 10, the
   * General MIDI drum channel, and other parts on the channels they came in on.
   */
  private outChannel(): { channel?: number } {
    if (this.ui.outChannel) return { channel: this.ui.outChannel };
    return this.session.mode === "drums" ? { channel: DRUM_CHANNEL } : {};
  }

  /** A GloriArp style from the library, played over the chords the take is played over. */
  private styleTake(opts: { send?: boolean }): void {
    this.learned = this.replayed = this.looped = this.scored = this.drummed = null;
    const st = this.ui.style;
    if (!st) { this.take = this.styled = null; return; }
    if (this.session.mode === "drums") {
      this.take = this.styled = null;
      this.message = "A style plays over chords: choose comping, bass or melody to play it.";
      return;
    }
    let progression = this.ui.progression;
    if (this.ui.follow) {
      this.followed = this.followedText();
      if (!this.followed) { this.message = "Waiting for chords on the chord channel."; return; }
      progression = this.followed;
    }
    try {
      const r = playStyle(st.model, {
        progression, bars: this.ui.bars, seed: this.ui.seed,
        variation: this.ui.variation, wander: this.ui.wander, rounds: this.ui.rounds,
        ...this.shaping(),
        ...this.outChannel(),
      }, this.session.mode);
      this.take = this.styled = r;
      this.lastLoop = r.loop;
      if (opts.send !== false) this.sendClip(r.loop);
    } catch (e) {
      this.take = this.styled = null;
      this.message = `No take from the style: ${(e as Error).message}`;
    }
  }

  // ── Lines from public-domain scores ──────────────────────────────────────

  /** The library file of the score model now read (so a restore doesn't ask again). */
  private scoreFile = "";
  /** The settings and the line last offered from the scores, until it is kept or moved on from. */
  private lastLine: { id: string; traits: Record<string, number> } | null = null;

  /** The score line models in the suite library (tools/scores/train.py puts them there). */
  libraryScores(): LibraryEntry[] {
    return distinctItems(this.library.filter((e) => entryKind(e) === "scores"));
  }

  /** Plays lines from a score model in the library: asks the plugin for it, and plays once it arrives. */
  chooseScoreModel(file: string): void {
    if (!file) return;
    this.askScoreModel(file);
  }

  private askScoreModel(file: string): void {
    this.pendingScore = file;
    this.host.send("enkerliLibraryLoad", { file });
  }

  /** A score model opened from a file: kept in the library, so the session can find it again, and played. */
  private adoptScoreFile(json: unknown, name: string): void {
    const model = readScoreModel(json);
    const payload = (json as { payload?: unknown }).payload ?? json;
    const title = uniqueName(model.name || name.replace(/\.json$/i, ""), this.libraryTitles("scores"));
    const item = {
      envelope: "enkerli-library-item", envelopeVersion: 1, id: `${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`,
      kind: "style-model", format: "score-line-model", formatVersion: 1, title, app: "gloriarp" as const,
      savedAt: this.now().toISOString().replace(/\.\d+Z$/, "Z"),
      provenance: { license: "NOASSERTION", generator: { app: "gloriarp" } },
      facets: { lines: model.trainedOn?.lines ?? 0, localOnly: true }, tags: ["score-line-model", "gloriarp", "local-only"],
      payload: payload as Record<string, unknown>,
    };
    this.toLibrary(item as unknown as ReturnType<typeof wrapLearnerModel>);
    this.scoreModel = model;
    this.scoreFile = itemFileName(item as unknown as ReturnType<typeof wrapLearnerModel>);
    this.setUi({ source: "scores", scoreModel: { title, file: this.scoreFile }, takeName: "" }, { isNew: true });
    this.message = `Playing lines from “${title}”, now in the suite library too.`;
  }

  /** How adventurous each note choice is, from the Variation slider: 0.6 (safe) to 1.3 (wild). */
  private temperature(): number {
    return round3(0.6 + 0.7 * this.ui.variation);
  }

  /** Lines from the score model over the chords the take is played over. */
  private scoresTake(opts: { send?: boolean }): void {
    this.learned = this.replayed = this.styled = this.looped = this.drummed = null;
    const m = this.scoreModel;
    if (!m) {
      this.take = this.scored = null;
      if (!this.pendingScore) this.message = "Choose a model trained on public-domain scores (tools/scores makes one).";
      return;
    }
    if (this.session.mode === "drums") {
      this.take = this.scored = null;
      this.message = "Lines from scores play over chords: choose comping, bass or melody to play them.";
      return;
    }
    let progression = this.ui.progression;
    if (this.ui.follow) {
      this.followed = this.followedText();
      if (!this.followed) { this.message = "Waiting for chords on the chord channel."; return; }
      progression = this.followed;
    }
    try {
      const playAt = (seed: number) => playScoreLines(m, {
        progression, bars: this.ui.bars, rounds: this.ui.rounds, mode: this.session.mode, seed,
        density: this.ui.busy, span: this.ui.wide, temperature: this.temperature(), folk: this.ui.folk,
        shape: this.ui.shape, ...this.morphOption(this.ui.morphAmount, m),
        ...(this.ui.keyChoice !== "auto" ? { key: this.ui.keyChoice === "minor" ? 1 : 0 } : {}),
        ...this.outChannel(), read: this.ui.wordSteer !== null,
      });
      let r = playAt(this.ui.seed);
      this.steered = null;
      const f = this.ui.wordSteer !== null ? this.wordFit() : null;
      const guess = this.ui.wordSteer !== null ? this.guessFor(wordId(this.ui.word), "line") : null;
      const carried = guess?.profile ?? null;
      // A technical term the suite can measure on lines steers by its measure before any answer (measures.ts).
      const byMeasure = this.ui.wordSteer !== null && measurable(wordId(this.ui.word), "line") ? wordId(this.ui.word) : null;
      if ((f || carried || byMeasure) && this.ui.wordSteer !== null) {
        // Steering along the word: many lines, and the one at the slider's place along it.
        // All in tries twice as many and takes the most so. With answers for grooves only,
        // or few for lines, the word's place on the shared axes guesses for lines.
        const n = this.ui.wordSteer >= 0.95 ? 20 : 10;
        const cands = Array.from({ length: n }, (_, j) => {
          const res = j === 0 ? r : playAt(((this.ui.seed * 131 + j * 7919) % 99991) + 1);
          return { res, reading: this.readingOf(res), axes: lineAxes(res.line) };
        });
        this.pool = cands.map((x) => x.reading);
        this.noteAxes("line", cands.map((x) => x.axes));
        const answers = this.ui.wordAnswers.filter((c) => c.signal === "word" && c.word === wordId(this.ui.word) && c.dimension === "line").length;
        const key = this.keyOf(chordsOfLine(r.line));
        const got = this.steerPick(cands, this.ui.wordSteer, f ? (c) => wordScore(f, c.reading) : null,
          byMeasure ? (c) => measureLine(byMeasure, c.res.line, key)?.value ?? 0
            : carried ? (c) => transferScore(carried, percentiles(c.axes, this.lineAxesPool)) : null, answers);
        r = got.pick.res;
        this.steered = { word: wordId(this.ui.word), at: this.ui.wordSteer, of: n, rank: got.rank, beyond: !!f && !carried && !byMeasure && wordScore(f, got.pick.reading) > f.top, carried: byMeasure ? "measure" : guess?.from };
      }
      this.take = this.scored = r;
      this.lastLoop = r.loop;
      const st = r.settings;
      this.lastLine = {
        id: `scores:${this.ui.scoreModel?.title ?? m.name}:${st.part}:seed ${st.seed}:${this.ui.bars}x${this.ui.rounds}:${progression}`
          + `:busy ${st.density} wide ${st.span} key ${st.key} folk ${st.folk} t ${st.temperature}`
          + `:shape ${this.shapeText()}${this.ui.morphAmount !== null ? `:morph ${this.ui.lineA?.label} to ${this.ui.lineB?.label} at ${this.ui.morphAmount}` : ""}`
          + (this.steered ? `:${this.steered.word} at ${this.steered.at}` : ""),
        traits: { busy: st.density, wide: st.span, minor: st.key, folk: st.folk, temperature: st.temperature, seed: st.seed },
      };
      this.playingId = this.lastLine.id;
      if (r.notices.length) this.message = r.notices.join(" ");
      if (opts.send !== false) this.sendClip(r.loop);
    } catch (e) {
      this.take = this.scored = null;
      this.message = `No lines from the scores: ${(e as Error).message}`;
    }
  }

  /**
   * A line kept or moved on from, as a choice record: the line is named by
   * everything that makes it (model, part, seed, length, chords) and carries
   * its settings as traits, so the same line can be played again later and
   * set against the others, which is what tuning the model to your choices needs.
   */
  private recordLine(signal: "take" | "skip"): void {
    const l = this.lastLine;
    if (!l) return;
    this.choices.push({
      at: this.now().toISOString(), app: "gloriarp", dimension: l.id.startsWith("beats:") ? "rhythm" : "line", context: this.choiceContext(),
      offered: [{ id: l.id, traits: l.traits }], kept: signal === "skip" ? null : l.id, signal,
    });
    this.settling = null;
    this.lastLine = null;
  }

  // ── Side by side, morphing and analysis ──────────────────────────────────

  /** The lines offered side by side, until one is picked or new ones are asked for. */
  offers: Offer[] = [];
  private offerSeed = 0;

  private shapeText(): string {
    const sh = this.ui.shape;
    return `turn ${sh.turnBack} arch ${sh.arch} beats ${sh.beatTones} motifs ${sh.motifs}${this.ui.contour ? ` qurve ${this.ui.contour.label}` : ""}`;
  }

  private morphOption(amount: number | null, m: ScoreModel): { morph?: { a: LinePick["notes"]; b: LinePick["notes"]; amount: number } } {
    const ct = this.ui.contour;
    if (ct) {
      const part = this.session.mode === "bass" ? "bass" : "melody";
      return followContour(contourLine(ct.values, {
        bars: this.ui.bars, rounds: this.ui.rounds, beats: 4, ticks: m.spec.ticks,
        center: m.spec.center[part] ?? (part === "bass" ? 43 : 72), range: part === "bass" ? 7 : 12,
      }));
    }
    const { lineA: a, lineB: b } = this.ui;
    return amount !== null && a && b ? { morph: { a: a.notes, b: b.notes, amount } } : {};
  }

  /** What the line now playing does (lineanalysis.ts), or null when no line from the scores plays. */
  lineAnalysis(): LineAnalysis | null {
    return this.ui.source === "scores" && this.scored ? analyzeLine(this.scored.line) : null;
  }

  /** The line now playing, for the page to draw. */
  playingLine(): ScoreLineResult | null {
    return this.ui.source === "scores" ? this.scored : null;
  }

  /** The analysis in short phrases, for a line or the one playing. */
  describe(a: LineAnalysis | null = this.lineAnalysis()): string[] {
    return a ? describeAnalysis(a) : [];
  }

  /** Sets one of the theory sliders; the take is remade, and the setting is a steering choice like the others. */
  setShape(name: keyof Shape, value: number): void {
    if (!Number.isFinite(value)) return;
    const v = Math.max(0, Math.min(1, value));
    this.setUi({ shape: { ...this.ui.shape, [name]: v } });
    const c = fromSlider("gloriarp", "line", [`less: ${SHAPE_ENDS[name]}`, `more: ${SHAPE_ENDS[name]}`], v * 2 - 1, { context: this.choiceContext(), at: this.now().toISOString() });
    if (this.settling === name && this.choices.length) this.choices[this.choices.length - 1] = c;
    else this.choices.push(c);
    this.settling = name;
    this.onChange();
  }

  /**
   * Three lines side by side, each with its analysis: three new seeds, or,
   * with lines A and B set, three morphs from A toward B (a quarter, half and
   * three quarters of the way). Nothing changes in what plays until one is picked.
   */
  offerLines(): void {
    const m = this.scoreModel;
    if (!m || this.ui.source !== "scores" || this.session.mode === "drums") {
      this.message = "Side by side works on lines from scores: choose that source and a model.";
      this.onChange();
      return;
    }
    const progression = this.ui.follow ? this.followedText() : this.ui.progression;
    const morphing = !!(this.ui.lineA && this.ui.lineB) && !this.ui.contour;
    if (!this.offerSeed || this.offerSeed < this.ui.seed) this.offerSeed = this.ui.seed;
    const plans = morphing
      ? [0.25, 0.5, 0.75].map((amount) => ({ seed: this.ui.seed, morph: amount as number | null, label: `${Math.round(amount * 100)}% toward B` }))
      : [1, 2, 3].map((k) => ({ seed: ((this.offerSeed + k - 1) % 9999) + 1, morph: null as number | null, label: "" }));
    if (!morphing) this.offerSeed = ((this.offerSeed + 2) % 9999) + 1;
    try {
      this.offers = plans.map((p) => {
        const result = playScoreLines(m, {
          progression, bars: this.ui.bars, rounds: this.ui.rounds, mode: this.session.mode, seed: p.seed,
          density: this.ui.busy, span: this.ui.wide, temperature: this.temperature(), folk: this.ui.folk, shape: this.ui.shape,
          ...(this.ui.keyChoice !== "auto" ? { key: this.ui.keyChoice === "minor" ? 1 : 0 } : {}),
          ...this.morphOption(p.morph, m), ...this.outChannel(),
        });
        const label = p.label || `Seed ${p.seed}`;
        const id = `scores:${this.ui.scoreModel?.title ?? m.name}:${result.settings.part}:seed ${p.seed}:${this.ui.bars}x${this.ui.rounds}:${progression}`
          + `:shape ${this.shapeText()}${p.morph !== null ? `:morph ${this.ui.lineA?.label} to ${this.ui.lineB?.label} at ${p.morph}` : ""}`;
        return { label, seed: p.seed, morph: p.morph, result, analysis: analyzeLine(result.line), id };
      });
      this.pool = [...this.pool, ...this.offers.map((o) => this.readingOf(o.result))].slice(-48);
      this.noteAxes("line", this.offers.map((o) => lineAxes(o.result.line)));
      this.message = "";
    } catch (e) {
      this.offers = [];
      this.message = `No lines to offer: ${(e as Error).message}`;
    }
    this.onChange();
  }

  /**
   * Plays one of the offered lines. Picking one of three is the clearest
   * choice there is, so it is recorded with all three and what each did:
   * which line, and which way its numbers lean, you keep.
   */
  pickOffer(i: number): void {
    const o = this.offers[i];
    if (!o) return;
    const traits = (x: Offer): Record<string, number> => ({
      seed: x.seed, ...(x.morph !== null ? { morph: x.morph } : {}),
      density: x.analysis.density, span: x.analysis.span, leaps: x.analysis.leaps, leapsTurnBack: x.analysis.leapsTurnBack,
      syncopation: x.analysis.syncopation, chordTonesOnBeats: x.analysis.chordTonesOnBeats, motifs: x.analysis.motifs,
    });
    this.choices.push({
      at: this.now().toISOString(), app: "gloriarp", dimension: "line", context: this.choiceContext(),
      offered: this.offers.map((x) => ({ id: x.id, traits: traits(x) })), kept: o.id, signal: "pick",
    });
    this.settling = null;
    this.lastLine = null;
    this.setUi({ seed: o.seed, morphAmount: o.morph, takeName: "" }, { isNew: true });
    this.message = `Playing ${o.label.toLowerCase()}.`;
  }

  /** Sets the line now playing aside as A or B, to morph between. */
  setLine(which: "A" | "B"): void {
    const r = this.scored;
    if (!r || this.ui.source !== "scores") { this.message = "Play a line from the scores first."; this.onChange(); return; }
    const pick: LinePick = { label: `seed ${this.ui.seed}`, seed: this.ui.seed, notes: r.line.map((x) => ({ on: x.on, pitch: x.pitch })) };
    this.setUi(which === "A" ? { lineA: pick } : { lineB: pick }, { retake: false });
    this.offers = [];
    this.message = which === "A" ? "Line A set. Set B too, then Offer three to hear morphs between them." : "Line B set.";
    this.onChange();
  }

  /** Forgets lines A and B, and stops morphing. */
  clearLines(): void {
    this.setUi({ lineA: null, lineB: null, morphAmount: null });
    this.offers = [];
  }

  /** Whether the score model learned from the folk tunes too, so the page offers the blend. */
  scoreModelHasFolk(): boolean {
    const m = this.scoreModel;
    const learned = (m?.trainedOn as { corpora?: Record<string, number> } | undefined)?.corpora;
    return !!m?.spec.corpora?.includes("folk") && (!learned || (learned.folk ?? 0) > 0);
  }

  /** What the score model learned from, in a line, for the page. */
  scoreModelNote(): string {
    const m = this.scoreModel;
    if (!m) return this.pendingScore ? "Opening the model…" : "";
    const t = m.trainedOn;
    const who = t ? Object.keys(t.composers).slice(0, 4).map((c) => c === "traditional" ? "traditional tunes" : c[0]!.toUpperCase() + c.slice(1)).join(", ") : "";
    const folk = (t as { corpora?: Record<string, number> } | undefined)?.corpora?.folk;
    return t ? `Learned from ${t.lines.toLocaleString("en")} lines${folk ? `, ${folk.toLocaleString("en")} of them folk tunes` : " of public-domain scores"}${who ? `; most from ${who}` : ""}.` : "";
  }

  // ── A word on what the model learned (docs/WORDS_FROM_MODELS.md) ──────────

  /** The line playing, by the id its choice records use. */
  private playingId = "";
  /** How the last line was steered along the word, for the page to say. */
  steered: { word: string; at: number; of: number; rank: number; beyond: boolean; carried?: "lines" | "grooves" | "studies" | "related" | "lexicon" | "measure" } | null = null;
  /** Lines heard lately, read by the model: what the word's features are measured against. */
  private pool: LineReading[] = [];
  private readings = new Map<string, LineReading>();
  private fitCache: { key: string; fit: WordFit | null } | null = null;

  /** How a line was played, for the model to read it as it played it. */
  private settingOf(r: ScoreLineResult): LineSetting {
    const st = r.settings;
    return { num: Math.max(2, Math.min(4, r.meter.numerator)), part: st.part === "bass" ? "bass" : "melody", key: st.key, density: st.density, span: st.span, folk: st.folk, bars: Math.max(1, Math.round(r.bars / Math.max(1, this.ui.rounds))) };
  }

  private readingOf(r: ScoreLineResult): LineReading {
    return r.reading ?? readLineInModel(this.scoreModel!, r.line, this.settingOf(r));
  }

  /** What the word answers are said in: the part and the chords, so a line heard elsewhere counts apart. */
  private wordContext(): ChoiceContext {
    return { ...(this.ui.idea ? { idea: this.ui.idea } : {}), tags: [this.session.mode === "bass" ? "bass" : "melody", "over its chords"] };
  }

  /** The word as the musicker wrote it, in its list form when it is a known word ("Quétaine" is cheesy). */
  wordLabel(): string {
    const w = findWord(this.ui.word);
    return w ? w.en : this.ui.word.trim().toLowerCase();
  }

  setWord(text: string): void {
    const t = text.trim();
    if (!t) return;
    this.fitCache = null;
    this.setUi({ word: termId(t), wordSteer: null }, { retake: false });
  }

  /** The word fitted on what was said, read through the model now chosen; null until two answers. */
  wordFit(): WordFit | null {
    const m = this.scoreModel;
    if (!m) return null;
    const id = wordId(this.ui.word);
    const mine = this.ui.wordAnswers.filter((c) => c.signal === "word" && c.word === id && c.dimension === "line");
    const hints = this.wordHints();
    const key = `${this.ui.scoreModel?.file}|${id}|${mine.length}|${this.session.mode === "bass" ? "bass" : "melody"}|${hints.join(",")}`;
    if (this.fitCache?.key === key) return this.fitCache.fit;
    const items = this.wordItems(mine);
    const fit = fitWord(id, mine, items, { here: this.wordContext(), pool: this.pool, hints });
    this.fitCache = { key, fit };
    return fit;
  }

  /** What the word is mostly about: the musicker's hint, or the word's own default. */
  wordHints(): string[] {
    const id = wordId(this.ui.word);
    return (this.ui.wordHints[id] ?? DEFAULT_HINTS[id] ?? []).filter((h) => (LINE_HINTS as readonly string[]).includes(h));
  }

  /** Sets what the word is mostly about ("" for nothing in particular). */
  setWordHint(hint: string): void {
    const id = wordId(this.ui.word);
    this.fitCache = null;
    this.setUi({ wordHints: { ...this.ui.wordHints, [id]: hint && (LINE_HINTS as readonly string[]).includes(hint) ? [hint] : [] } }, { retake: this.ui.wordSteer !== null });
  }

  private wordItems(mine: readonly Choice[]) {
    const ids = new Set(mine.flatMap((c) => c.offered.map((o) => o.id)));
    const m = this.scoreModel!;
    return [...ids].flatMap((id) => {
      const l = this.ui.wordLines[id];
      if (!l) return [];
      const key = `${this.ui.scoreModel?.file}|${id}`;
      let reading = this.readings.get(key);
      if (!reading) { reading = readLineInModel(m, l.line, l.set); this.readings.set(key, reading); }
      return [{ id, reading, line: l.line }];
    });
  }

  /** What the word has learned, for the page: answers, how many held back it guessed right, what goes with it, and the line playing. */
  wordStatus(): { word: string; answers: number; held: { right: number; of: number } | null; goesWith: string[]; playing: number | null; hint: string } {
    const id = wordId(this.ui.word);
    const mine = this.ui.wordAnswers.filter((c) => c.signal === "word" && c.word === id && c.dimension === "line");
    const f = this.wordFit();
    const hint = this.wordHints().map((h) => HINTS[h]!.label).join(", ");
    if (!f) return { word: this.wordLabel(), answers: mine.length, held: null, goesWith: [], playing: null, hint };
    const items = this.wordItems(mine);
    const held = heldBackAgreement(id, mine, items, { here: this.wordContext(), pool: this.pool, hints: this.wordHints() });
    const playing = this.scored && this.ui.source === "scores" ? wordAmount(f, this.readingOf(this.scored)) : null;
    return { word: this.wordLabel(), answers: mine.length, held: held.of ? held : null, goesWith: explainWord(f, items as Array<{ reading: LineReading; line: LineNote[] }>), playing, hint };
  }

  /** Keeps a line said of, so the word can read it again (the newest 400). */
  private keepWordLine(id: string, r: ScoreLineResult): void {
    const lines = { ...this.ui.wordLines, [id]: { line: r.line, set: this.settingOf(r) } };
    const ids = Object.keys(lines);
    for (const old of ids.slice(0, Math.max(0, ids.length - 400))) delete lines[old];
    this.ui.wordLines = lines;
  }

  private addWordAnswer(c: Choice): void {
    this.ui.wordAnswers = [...this.ui.wordAnswers, c];
    this.choices.push(c);
    this.fitCache = null;
  }

  /** "This line is not cheesy (-1), a bit (0.33), very (0.67), all in (1)." */
  sayOfLine(amount: number): void {
    const r = this.playingLine();
    if (!r || !this.playingId) return;
    this.keepWordLine(this.playingId, r);
    this.addWordAnswer(sayWord({ id: this.playingId }, amount, { app: "gloriarp", word: this.ui.word, material: "line", context: this.wordContext(), at: this.now().toISOString() }));
    const w = this.wordLabel();
    this.message = amount <= -1 ? `Noted: not ${w}.` : amount >= 1 ? `Noted: ${w}, all in.` : amount > 0.5 ? `Noted: very ${w}.` : `Noted: a bit ${w}.`;
    this.saveUi();
  }

  /** Whether this much of the word works here: a taste, kept apart from how much of it there is. */
  wordWorks(v: "no" | "yes" | "great"): void {
    const r = this.playingLine();
    if (!r || !this.playingId) return;
    this.keepWordLine(this.playingId, r);
    const c: Choice = {
      at: this.now().toISOString(), app: "gloriarp", dimension: "line", context: this.wordContext(),
      offered: [{ id: this.playingId, traits: { works: v === "no" ? 0 : v === "yes" ? 1 : 2 } }], kept: v === "no" ? null : this.playingId,
      signal: v === "no" ? "cut" : "like", word: wordId(this.ui.word),
    };
    this.ui.wordAnswers = [...this.ui.wordAnswers, c];
    this.choices.push(c);
    this.message = v === "no" ? "Noted: this much doesn't work here." : v === "yes" ? "Noted: this much works here." : `Noted: so ${this.wordLabel()} it's good.`;
    this.saveUi();
  }

  /** Of the three offered, this one is the most (or least) so: two comparisons. */
  wordPick(i: number, most: boolean): void {
    const o = this.offers[i];
    if (!o) return;
    for (const x of this.offers) this.keepWordLine(x.id, x.result);
    for (const x of this.offers) {
      if (x === o) continue;
      const [more, less] = most ? [o, x] : [x, o];
      this.addWordAnswer(compareWord({ id: more.id }, { id: less.id }, { app: "gloriarp", word: this.ui.word, material: "line", context: this.wordContext(), at: this.now().toISOString() }));
    }
    this.message = `Noted: ${o.label.toLowerCase()} is the ${most ? "most" : "least"} ${this.wordLabel()} of the three.`;
    this.saveUi();
  }

  /** Steers lines along the word: 0 the least so of the lines tried, 1 all in; null stops. */
  steerWord(at: number | null): void {
    if (at !== null && !this.wordFit() && !this.guessFor(wordId(this.ui.word), "line") && !measurable(wordId(this.ui.word), "line")) {
      this.message = `Say how ${this.wordLabel()} a few lines are first: two answers or more.`;
      this.onChange();
      return;
    }
    this.setUi({ wordSteer: at === null ? null : Math.max(0, Math.min(1, at)) }, { isNew: true });
  }

  private saveUi(): void {
    this.host.send("gloriarpUi", this.ui);
    this.onChange();
  }

  // ── Beats from the Groove MIDI Dataset ───────────────────────────────────

  /** The drum groove models in the suite library (tools/drums/train.py puts them there). */
  libraryDrums(): LibraryEntry[] {
    return distinctItems(this.library.filter((e) => entryKind(e) === "drums"));
  }

  chooseDrumModel(file: string): void {
    if (file) this.askDrumModel(file);
  }

  private askDrumModel(file: string): void {
    this.pendingDrum = file;
    this.host.send("enkerliLibraryLoad", { file });
  }

  /** A drum model opened from a file: kept in the library, so the session can find it again, and played. */
  private adoptDrumFile(json: unknown, name: string): void {
    const model = readDrumModel(json);
    const payload = (json as { payload?: unknown }).payload ?? json;
    const title = uniqueName(model.name || name.replace(/\.json$/i, ""), this.libraryTitles("drums"));
    const item = {
      envelope: "enkerli-library-item", envelopeVersion: 1, id: `${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`,
      kind: "style-model", format: "drum-groove-model", formatVersion: 1, title, app: "gloriarp" as const,
      savedAt: this.now().toISOString().replace(/\.\d+Z$/, "Z"),
      provenance: { license: "CC-BY-4.0", generator: { app: "gloriarp" }, ...(model.credit ? { notes: model.credit } : {}) },
      facets: { bars: model.trainedOn?.bars ?? 0, localOnly: false }, tags: ["drum-groove-model", "gloriarp", "drums"],
      payload: payload as Record<string, unknown>,
    };
    this.toLibrary(item as unknown as ReturnType<typeof wrapLearnerModel>);
    this.drumModel = model;
    this.drumFile = itemFileName(item as unknown as ReturnType<typeof wrapLearnerModel>);
    const style = model.spec.styles.includes(this.ui.drumStyle) ? this.ui.drumStyle : model.spec.styles[0]!;
    this.setUi({ source: "beats", drumModel: { title, file: this.drumFile }, drumStyle: style, takeName: "" }, { isNew: true });
    this.message = `Playing grooves from “${title}”, now in the suite library too.`;
  }

  /**
   * Whether the app's own clock really runs (the Mac and iPad apps, where no host
   * gives a transport): the clock can be on while the app runs no audio stream,
   * and with no stream nothing is processed and nothing goes out. A warning in
   * words, or "" when all is well or a host keeps time.
   */
  clockWarning(): string {
    const t = this.transport;
    if (t.host) { this.clockSince = 0; return ""; }
    if (!this.settings.clock) { this.clockSince = 0; return ""; }
    const now = this.clock();
    if (!this.clockSince) this.clockSince = now;
    if (!t.playing && now - this.clockSince > 2000) {
      return "The clock is on, but the app isn't running it: no audio stream is open, so nothing plays or goes out. In the app's settings, choose an audio output device (any one; it plays silent).";
    }
    if (t.playing && !this.settings.playing) return "The clock runs, but Play is off, so the take isn't sent.";
    if (!t.playing || t.sent < 0) return "";
    // Where notes stop, from the engine's own counts (Alex, 2026-12-22: the clock ran and GloriArp Virtual Out stayed empty).
    if (t.clipNotes === 0) return "The clock runs and Play is on, but no take has reached the app's engine, so nothing goes out. Make or pick a take.";
    if ((t.gated ?? t.tapping) && !(t.slot >= 0 && t.slot < REST_SLOT)) return "Tap to play is on and no chord pad is chosen yet, so it plays rests. Tap a pad under Tap to play, or turn Tap to play off.";
    if (t.refused > 0) return `The app couldn't pass on ${t.refused} MIDI events: its output was full.`;
    if (now - this.sentAt > 4000) return `A take of ${t.clipNotes} notes is loaded and the clock runs, but no notes have gone out for a while.`;
    return `${t.sent} notes sent to the app's MIDI out so far. If GloriArp Virtual Out shows none, they're lost in the app's MIDI port.`;
  }
  private clockSince = 0;
  private sentAt = 0;

  /** What the pocket's choices are, for the page. */
  pocketChoices() { return { leans: LEANS, shapes: SHAPES, kinds: SWING_KINDS }; }

  /** The beats' pocket as set (pocket.ts), at the clock's tempo. */
  pocketNow(): Pocket {
    const u = this.ui;
    return {
      lay: u.pocketLay, swing: u.pocketSwing, loose: u.pocketLoose, lean: u.pocketLean, shape: u.pocketShape, drift: u.pocketDrift,
      phrase: u.fillEvery || 4, kind: u.pocketKind, level: u.pocketLevel, tempo: u.pocketTempo, bpm: this.transport.bpm || 120, accent: u.pocketAccent,
    };
  }

  /** The pocket in words: the swing set (its ratio and level, at this tempo when it follows it), what the beats measure, and who leans. */
  pocketWords(): string {
    const p = this.pocketNow();
    const parts: string[] = [];
    const r = swingRatio(p);
    if (r > 1.001) parts.push(`Swing set to ${ratioWords(r)} on the ${p.level === 8 ? "eighths" : "sixteenths"}${p.tempo ? ` at ${Math.round(p.bpm ?? 120)} BPM` : ""}${p.kind === "layered" ? ", the ride hardest" : ""}.`);
    if (this.drummed && (r > 1.001 || p.loose || p.drift)) {
      const m = measureSwing(this.drummed);
      if (m) parts.push(`The beats measure ${m.says}.`);
    }
    if (p.lay) parts.push(`${LEANS.find((l) => l.id === p.lean)?.label ?? "The backbeat"} ${p.lay > 0 ? "laid back" : "pushing"}${p.shape !== "even" ? `, ${SHAPES.find((x) => x.id === p.shape)!.label.toLowerCase()}` : ""}.`);
    return parts.join(" ");
  }

  /** The drum map chosen, or General MIDI when a custom one doesn't read. */
  drumMapNow(): DrumMap {
    if (this.ui.drumMap === "custom") return customDrumMap(this.ui.drumMapNotes) ?? DRUM_MAPS[0]!;
    return DRUM_MAPS.find((m) => m.id === this.ui.drumMap) ?? DRUM_MAPS[0]!;
  }

  /** The beats moved to the chosen drum map, with any octave copies, on their way out. */
  private mapDrums(loop: LoopClip): LoopClip {
    const shifts = DRUM_COPIES.find((c) => c.id === this.ui.drumCopies)?.shifts ?? [];
    const m = this.drumMapNow();
    return m.id === "gm" && !shifts.length ? loop : mapDrumLoop(loop, m, shifts);
  }

  /** The maps and copies to choose from, and what the chosen map says. */
  drumMaps(): { maps: ReadonlyArray<{ id: string; label: string; about: string }>; copies: ReadonlyArray<{ id: number; label: string }>; customOk: boolean } {
    return { maps: [...DRUM_MAPS, { id: "custom", label: "Your own notes", about: "Nine note numbers, kick, snare, closed hat, open hat, low tom, mid tom, high tom, crash, ride." }], copies: DRUM_COPIES, customOk: !!customDrumMap(this.ui.drumMapNotes) };
  }

  private drumOptions(seed: number) {
    return {
      bars: this.ui.bars, rounds: this.ui.rounds, style: this.ui.drumStyle, busy: this.ui.drumBusy, nudge: this.ui.drumNudge,
      fillEvery: this.ui.fillEvery, feel: this.ui.feel, temperature: round3(0.7 + 0.7 * this.ui.variation), seed,
      ...this.outChannel(),
    };
  }

  private drumId(r: DrumResult): string {
    const st = r.settings;
    return `beats:${this.ui.drumModel?.title ?? this.drumModel?.name}:${st.style}:seed ${st.seed}:${this.ui.bars}x${this.ui.rounds}`
      + `:busy ${st.busy} nudge ${st.nudge} fill ${st.fillEvery} feel ${st.feel} t ${st.temperature}`
      + (this.ui.holdVoice && this.ui.holdUpi.trim() ? `:hold ${this.ui.holdVoice} ${this.ui.holdUpi.trim()}` : "");
  }

  private beatsTake(opts: { send?: boolean }): void {
    this.learned = this.replayed = this.styled = this.looped = this.scored = null;
    const m = this.drumModel;
    if (!m) {
      this.take = this.drummed = null;
      if (!this.pendingDrum) this.message = "Choose a drum groove model (tools/drums makes one from the Groove MIDI Dataset).";
      return;
    }
    if (this.session.mode !== "drums") {
      this.take = this.drummed = null;
      this.message = "Beats play in drums mode: choose drums to play them.";
      return;
    }
    try {
      const holds = this.ui.holdVoice && this.ui.holdUpi.trim() ? [{ voice: this.ui.holdVoice, upi: this.ui.holdUpi.trim() }] : [];
      const held = holds.length ? playDrumsHolding(m, holds, this.drumOptions(this.ui.seed)) : null;
      const pocket = this.pocketNow();
      let r: DrumResult = applyPocket(held ?? playDrums(m, this.drumOptions(this.ui.seed)), pocket);
      if (held?.notices.length) this.message = held.notices.join(" ");
      this.grooveSteered = null;
      const f = this.ui.grooveWordSteer !== null ? this.grooveWordFit() : null;
      const guess = this.ui.grooveWordSteer !== null ? this.guessFor(wordId(this.ui.grooveWord), "rhythm") : null;
      const carried = guess?.profile ?? null;
      const byMeasure = this.ui.grooveWordSteer !== null && measurable(wordId(this.ui.grooveWord), "groove") ? wordId(this.ui.grooveWord) : null;
      if ((f || carried || byMeasure) && this.ui.grooveWordSteer !== null) {
        // Steering along the word, as for lines: many grooves, and the one at the slider's place;
        // a word known only from lines guesses through the shared axes.
        const n = this.ui.grooveWordSteer >= 0.95 ? 20 : 10;
        const cands = Array.from({ length: n }, (_, j) => {
          const seed = ((this.ui.seed * 131 + j * 7919) % 99991) + 1;
          const res: DrumResult = j === 0 ? r : applyPocket(holds.length ? playDrumsHolding(m, holds, this.drumOptions(seed)) : playDrums(m, this.drumOptions(seed)), pocket);
          return { res, reading: this.grooveReading(res), axes: grooveAxes(res, res.settings.feel) };
        });
        this.groovePool = cands.map((x) => x.reading);
        this.noteAxes("groove", cands.map((x) => x.axes));
        const answers = this.grooveAnswers().length;
        const got = this.steerPick(cands, this.ui.grooveWordSteer, f ? (c) => wordScore(f, c.reading) : null,
          byMeasure ? (c) => measureGroove(byMeasure, c.res)?.value ?? 0
            : carried ? (c) => transferScore(carried, percentiles(c.axes, this.grooveAxesPool)) : null, answers);
        r = got.pick.res;
        this.grooveSteered = { word: wordId(this.ui.grooveWord), at: this.ui.grooveWordSteer, of: n, rank: got.rank, beyond: !!f && !carried && !byMeasure && wordScore(f, got.pick.reading) > f.top, carried: byMeasure ? "measure" : guess?.from };
      }
      r = { ...r, loop: this.mapDrums(r.loop) };
      this.take = this.drummed = r;
      this.lastLoop = r.loop;
      const a = analyzeDrums(r, m.spec.voices);
      this.lastLine = { id: this.drumId(r) + (this.grooveSteered ? `:${this.grooveSteered.word} at ${this.grooveSteered.at}` : ""), traits: { seed: r.settings.seed, busy: r.settings.busy, nudge: r.settings.nudge, fill: r.settings.fillEvery, feel: r.settings.feel, perBar: a.perBar, backbeat: a.backbeat, offSixteenths: a.offSixteenths } };
      this.playingGrooveId = this.lastLine.id;
      if (opts.send !== false) this.sendClip(r.loop);
    } catch (e) {
      this.take = this.drummed = null;
      this.message = `No beats: ${(e as Error).message}`;
    }
  }

  /**
   * A take to the plugin, with the chords it plays over as the suite's messages (cues.ts): the core sends them on
   * the output in time with the loop, so a piece after GloriArp (Swoop) follows them, the next chord included.
   */
  private sendClip<T extends { lengthQ: number }>(loop: T): void {
    const text = this.session.mode === "drums" ? "" : this.ui.follow ? this.followedText() : this.ui.progression;
    const cues = takeCues(text, loop.lengthQ, this.ui.source === "band" ? this.banded?.plans ?? [] : []);
    this.host.send("gloriarpSetClip", cues ? { ...loop, cues } : loop);
  }

  // ── The band (docs/BAND.md) ──────────────────────────────────────────────

  /** The chords the band plays over: the chord channel's when following, else Play over. */
  private bandChords(): string {
    return this.ui.follow ? this.followedText() : this.ui.progression;
  }

  /**
   * The band's take: bar by bar, each part draws its onsets, listens to the
   * leader and plays, on channels 10 (drums), 2 (bass) and 3 (keys). It plays
   * in any mode, over Play over, for Bars × Times round bars (64 at most).
   */
  private bandTake(opts: { send?: boolean }): void {
    this.learned = this.replayed = this.styled = this.looped = this.scored = this.drummed = null;
    const chords = this.bandChords().trim();
    if (!chords) {
      this.take = this.banded = null;
      this.message = "Waiting for chords on the chord channel.";
      return;
    }
    try {
      const u = this.ui;
      const bars = Math.max(1, Math.min(64, u.bars * u.rounds));
      const m = u.bandModelDrums ? this.drumModel : null;
      let drums = null;
      if (m) {
        const per = Math.min(bars, 16);
        const r = playDrums(m, { bars: per, rounds: Math.ceil(bars / per), style: u.drumStyle, busy: u.drumBusy, nudge: u.drumNudge, fillEvery: 0, feel: u.feel, seed: u.seed });
        drums = kitFromDrums(r, m.spec.gm, u.bandStyle);
      }
      const t = playBand({
        chords, bars, style: u.bandStyle, seed: u.seed, leader: u.bandLeader, follow: u.bandFollow, energy: u.bandEnergy,
        fillEvery: u.fillEvery, myStyle: u.bandMine, profile: u.bandProfile?.profile ?? null, drums, playing: u.bandParts,
      });
      this.take = this.banded = t;
      this.lastLoop = t.loop;
      if (opts.send !== false) this.sendClip(t.loop);
    } catch (e) {
      this.take = this.banded = null;
      this.message = `No band: ${(e as Error).message}`;
    }
  }

  /** The band's plans, bar by bar, as the take was made: what each bar agreed on (a `bar-plan` body each). */
  bandPlans(): BandTake["plans"] {
    return this.ui.source === "band" ? this.banded?.plans ?? [] : [];
  }

  private bandSummary(): string {
    const u = this.ui;
    const who = { kit: "Drums", bass: "Bass", keys: "Keys" } as const;
    const t = this.banded;
    const lead = `${who[u.bandLeader]} lead, the others follow ${Math.round(u.bandFollow * 100)}% of the time, energy ${Math.round(u.bandEnergy * 100)}%.`;
    const counts = u.bandProfile ? profileCounts(u.bandProfile.profile, u.bandStyle) : null;
    const mine = counts && (counts.kit || counts.bass || counts.keys)
      ? ` My style ${Math.round(u.bandMine * 100)}%: “${u.bandProfile!.title}” knows ${counts.kit} bar(s) of drums, ${counts.bass} of bass and ${counts.keys} of keys in ${u.bandStyle}.`
      : u.bandProfile ? ` “${u.bandProfile.title}” has nothing in ${u.bandStyle} yet.` : "";
    const drums = u.bandModelDrums && this.drumModel ? ` Drums from “${u.drumModel?.title ?? this.drumModel.name}” (${u.drumStyle}).` : "";
    const lock = t && t.locked.kicks ? ` The bass plays with ${t.locked.withBass} of ${t.locked.kicks} kicks.` : "";
    const first = t?.plans[0] ? ` ${describePlan(t.plans[0])}` : "";
    return `The band, ${u.bandStyle}: ${lead}${drums}${mine}${lock}${first}`;
  }

  /** Teach the band from a MIDI file: the next file opened goes to the part and channel chosen. */
  teachBandDialog(): void {
    this.teachingBand = true;
    this.host.send("enkerliOpenFile", { patterns: "*.mid *.midi" });
  }

  /** Teach the chosen part of the band from a MIDI file's notes (one feel, 4/4, from a downbeat). */
  teachBand(name: string, bytes: Uint8Array): void {
    const u = this.ui;
    const held = u.bandProfile ? readBandProfile(JSON.parse(JSON.stringify(u.bandProfile.profile))) : emptyBandProfile();
    try {
      const role = u.bandTeachRole;
      const channel = u.bandTeachChannel || (role === "kit" ? 10 : 0);
      const r = trainBandProfile(held, u.bandStyle, role, bytes, { channel });
      const who = { kit: "the drums", bass: "the bass", keys: "the keys" } as const;
      this.setUi({ source: "band", bandProfile: { title: u.bandProfile?.title ?? "My band profile", profile: held } }, { isNew: true });
      this.message = `${who[role]} learned ${r.bars} bar(s) of ${u.bandStyle} from ${name}${channel ? ` (channel ${channel})` : ""}. Keep my profile saves it to the suite library.`;
    } catch (e) {
      this.message = `Couldn't teach the band from ${name}: ${(e as Error).message}`;
    }
  }

  private adoptBandProfile(profile: BandProfile, title: string): void {
    this.setUi({ source: "band", bandProfile: { title: title.trim() || "My band profile", profile } }, { isNew: true });
    this.message = `The band plays with “${this.ui.bandProfile!.title}” now. My style says how much.`;
  }

  /** Band profiles in the suite library (kept here, or by Motifs Band's page through a file). */
  libraryBandProfiles(): LibraryEntry[] {
    return distinctItems(this.library.filter((e) => e.kind === "style-model" && e.format === BAND_PROFILE_FORMAT));
  }

  chooseBandProfile(file: string): void {
    if (!file) return;
    this.pendingBandProfile = file;
    this.host.send("enkerliLibraryLoad", { file });
  }

  /** Keeps the profile in the suite library, local-only: it describes how someone plays. */
  keepBandProfile(): void {
    const p = this.ui.bandProfile;
    if (!p) return;
    const item = wrapBandProfile(p.profile, { name: p.title });
    this.toLibrary(item as unknown as ReturnType<typeof wrapLearnerModel>);
    this.message = `Kept “${p.title}” in the suite library, for this device only.`;
  }

  forgetBandProfile(): void {
    if (!this.ui.bandProfile) return;
    const title = this.ui.bandProfile.title;
    this.setUi({ bandProfile: null }, { isNew: true });
    this.message = `The band forgot “${title}” here (a copy kept in the library stays there).`;
  }

  /** The groove now playing, for the page to draw, and what it does. */
  playingGroove(): DrumResult | null {
    return this.ui.source === "beats" ? this.drummed : null;
  }
  grooveAnalysis(r: DrumResult | null = this.playingGroove()): string[] {
    return r && this.drumModel ? describeDrums(analyzeDrums(r, this.drumModel.spec.voices)) : [];
  }

  /** Three grooves side by side with what each does; nothing changes in what plays until one is picked. */
  offerGrooves(): void {
    const m = this.drumModel;
    if (!m || this.ui.source !== "beats" || this.session.mode !== "drums") {
      this.message = "Side by side works on beats: choose drums, that source and a model.";
      this.onChange();
      return;
    }
    if (!this.drumOfferSeed || this.drumOfferSeed < this.ui.seed) this.drumOfferSeed = this.ui.seed;
    this.drumOffers = [1, 2, 3].map((k) => {
      const seed = ((this.drumOfferSeed + k - 1) % 9999) + 1;
      const result = playDrums(m, this.drumOptions(seed));
      return { label: `Seed ${seed}`, seed, result, analysis: analyzeDrums(result, m.spec.voices), id: this.drumId(result) };
    });
    this.groovePool = [...this.groovePool, ...this.drumOffers.map((o) => this.grooveReading(o.result))].slice(-48);
    this.noteAxes("groove", this.drumOffers.map((o) => grooveAxes(o.result, o.result.settings.feel)));
    this.drumOfferSeed = ((this.drumOfferSeed + 2) % 9999) + 1;
    this.onChange();
  }

  /** Plays one of the offered grooves, and records the pick with all three and what each does. */
  pickGroove(i: number): void {
    const o = this.drumOffers[i];
    if (!o) return;
    const traits = (x: DrumOffer): Record<string, number> => ({
      seed: x.seed, perBar: x.analysis.perBar, backbeat: x.analysis.backbeat, kickOnBeats: x.analysis.kickOnBeats,
      offSixteenths: x.analysis.offSixteenths, timeOnEighths: x.analysis.timeOnEighths, push: x.analysis.push,
    });
    this.choices.push({
      at: this.now().toISOString(), app: "gloriarp", dimension: "rhythm", context: this.choiceContext(),
      offered: this.drumOffers.map((x) => ({ id: x.id, traits: traits(x) })), kept: o.id, signal: "pick",
    });
    this.settling = null;
    this.lastLine = null;
    this.setUi({ seed: o.seed, takeName: "" }, { isNew: true });
    this.message = `Playing ${o.label.toLowerCase()}.`;
  }

  // ── Shared axes (axes.ts): bright, rough, heavy, tense, moving on ────────

  /** Where recent lines and grooves sat on the axes: what "brighter than most" is measured against. */
  private lineAxesPool: Axes[] = [];
  private grooveAxesPool: Axes[] = [];

  private noteAxes(dim: "line" | "groove", xs: Axes[]): void {
    if (dim === "line") this.lineAxesPool = [...this.lineAxesPool, ...xs].slice(-80);
    else this.grooveAxesPool = [...this.grooveAxesPool, ...xs].slice(-80);
  }

  /**
   * How a word goes with the axes in one dimension ("line" or "rhythm"), from
   * what was said there: each item's standing for the word against where it
   * sits on the axes. Needs no model, only the items said of. Null with fewer
   * than five items, or when no axis goes with the word.
   */
  profileOf(id: string, dim: "line" | "rhythm"): Axes | null {
    const mine = this.ui.wordAnswers.filter((c) => c.signal === "word" && c.word === id && c.dimension === dim);
    if (!mine.length) return null;
    const st = wordStandings(mine, id);
    const rows = st.flatMap((x) => {
      if (dim === "line") {
        const l = this.ui.wordLines[x.id];
        return l ? [{ s: x.score, a: lineAxes(l.line) }] : [];
      }
      const g = this.ui.grooveLines[x.id];
      return g ? [{ s: x.score, a: grooveAxes(g, g.settings.feel) }] : [];
    });
    if (rows.length < 5) return null;
    const p = axisProfile(rows.map((r) => r.s), rows.map((r) => r.a));
    return profileSays(p) ? p : null;
  }

  /**
   * The first guess for a word in a dimension: where the musicker's answers in
   * the other dimension put it on the axes; else, for a taste or a texture, its
   * starting place from studies of sound and taste (taste.ts). Null otherwise.
   */
  guessFor(id: string, dim: "line" | "rhythm"): { profile: Axes; from: "lines" | "grooves" | "studies" | "related" | "lexicon" | "measure"; via?: string[] } | null {
    const otherDim = dim === "line" ? "rhythm" : "line";
    const other = this.profileOf(id, otherDim);
    if (other) return { profile: other, from: dim === "line" ? "grooves" : "lines" };
    const t = tasteOf(id);
    if (t) return { profile: t.prior, from: "studies" };
    // The lexicon (lexicon.ts): what its near-synonyms and opposites have learned, then its own starting place.
    const rel = guessFromRelatives(id, (r) => this.profileOf(r, dim) ?? this.profileOf(r, otherDim));
    if (rel && profileSays(rel.profile, 0.2)) return { profile: rel.profile, from: "related", via: rel.via };
    const ax = termAxes(id);
    return ax ? { profile: ax, from: "lexicon" } : null;
  }

  /**
   * The word book (wordbook.ts): every word with what was said of it, most
   * answered first, and where it sits on the shared axes for lines and for
   * grooves, from the answers (or, for a taste with none, from studies).
   */
  book(): Array<BookEntry & { lines: string[]; grooves: string[]; guessed: boolean; kind: TermKind | null; sources: string[]; defs: Array<{ by: string; says: string }>; defStatus: string; defNote: string }> {
    const listed = wordBook(this.ui.wordAnswers);
    const have = new Set(listed.map((e) => e.id));
    const more = LEXICON.filter((x) => !have.has(x.id)).map((x) => ({ ...bookEntry(this.ui.wordAnswers, x.id), id: x.id, en: x.en, ...(x.fr ? { fr: x.fr } : {}), definition: x.gloss, own: false }));
    return [...listed, ...more].map((e) => {
      const term = findTerm(e.id);
      const l = this.profileOf(e.id, "line"), g = this.profileOf(e.id, "rhythm");
      const gl = l ? null : this.guessFor(e.id, "line"), gg = g ? null : this.guessFor(e.id, "rhythm");
      const say = (p: Axes | null, guess: { profile: Axes } | null) => (p ? describeProfile(p) : guess ? describeProfile(guess.profile, 0.2) : []);
      return {
        ...e, ...(e.definition ? {} : term ? { definition: term.gloss } : {}),
        lines: say(l, gl), grooves: say(g, gg), guessed: (!l && !!gl) || (!g && !!gg),
        kind: term?.kind ?? null, sources: term ? termSources(term).map((s) => s.short) : [],
        ...this.definitionsFor(e.id),
      };
    });
  }

  /** A term's gathered definitions (definitions.ts), each with a short name for its source, and how they relate. */
  definitionsFor(id: string): { defs: Array<{ by: string; says: string }>; defStatus: string; defNote: string } {
    const t = definitionsOf(id);
    const by = (src: string, where?: string) => {
      if (src === "wikipedia") return `Wikipedia, ${where ?? ""}`.replace(/, $/, "");
      const s = LEX_SOURCES.find((x) => x.id === src);
      return s ? s.short : src;
    };
    return { defs: t.defs.map((x) => ({ by: by(x.source, x.where), says: x.says })), defStatus: DEF_STATUS_WORDS[t.status], defNote: t.note ?? "" };
  }

  /** The kinds of term, for grouping the book. */
  termKinds(): typeof TERM_KINDS { return TERM_KINDS; }

  /** Makes a word from the book the word for lines or for grooves. */
  useWord(dim: "line" | "groove", id: string): void {
    if (dim === "line") this.setWord(id);
    else this.setGrooveWord(id);
  }

  /** The key the measures read a line or progression in: the first chord's, unless a key is chosen (measures.ts). */
  keyOf(chords: Array<{ rootPc: number; pcs: number[] }>): Key {
    return guessKey(chords, this.ui.keyChoice);
  }

  /**
   * The word's measure, when the suite can compute it (measures.ts): what it
   * counts in the line or groove playing (or in the chords a line plays over),
   * and how far the musicker's answers agree with it, over the items said of.
   */
  wordMeasure(dim: "line" | "groove"): { of: "line" | "chords" | "groove"; value: number; says: string; agree: { r: number; n: number } | null } | null {
    const id = wordId(dim === "line" ? this.ui.word : this.ui.grooveWord);
    if (dim === "groove") {
      if (!measurable(id, "groove")) return null;
      const g = this.playingGroove();
      const m = g ? measureGroove(id, g) : null;
      if (!m) return null;
      const st = wordStandings(this.grooveAnswers(), id);
      const agree = agreement(st, (x) => { const gl = this.ui.grooveLines[x]; return gl ? measureGroove(id, gl)?.value ?? null : null; });
      return { of: "groove", ...m, agree };
    }
    const r = this.playingLine();
    if (!r) return null;
    const of = measurable(id, "line") ? "line" : measurable(id, "chords") ? "chords" : null;
    if (!of) return null;
    const measure = (line: LineNote[]) => {
      const chords = chordsOfLine(line), key = this.keyOf(chords);
      return of === "line" ? measureLine(id, line, key) : measureChords(id, chords, key);
    };
    const m = measure(r.line);
    if (!m) return null;
    const mine = this.ui.wordAnswers.filter((c) => c.signal === "word" && c.word === id && c.dimension === "line");
    const agree = agreement(wordStandings(mine, id), (x) => { const l = this.ui.wordLines[x]; return l ? measure(l.line)?.value ?? null : null; });
    return { of, ...m, agree };
  }

  /** The tastes and textures to play with (taste.ts). */
  tastes(): ReadonlyArray<{ id: string; kind: "taste" | "texture" }> {
    return TASTES.map((t) => ({ id: t.id, kind: t.kind }));
  }

  /** The taste playground: makes a taste the word and steers toward "very" at once, from its starting place or from your answers. */
  tryTaste(dim: "line" | "groove", id: string): void {
    if (dim === "line") { this.setWord(id); this.steerWord(0.8); }
    else { this.setGrooveWord(id); this.steerGrooveWord(0.8); }
  }

  /** Picks along a blend of the word's own fit and its guess from the other dimension, each standardized among the candidates; the guess gives way as answers come (6 answers: half each). */
  private steerPick<T>(cands: T[], at: number, fit: ((c: T) => number) | null, guess: ((c: T) => number) | null, answers: number): { pick: T; rank: number } {
    const z = (xs: number[]) => { const m = xs.reduce((a, b) => a + b, 0) / xs.length; const sd = Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / xs.length) || 1; return xs.map((x) => (x - m) / sd); };
    const fs = fit ? z(cands.map(fit)) : null, gs = guess ? z(cands.map(guess)) : null;
    const lam = fs && gs ? 6 / (6 + answers) : gs ? 1 : 0;
    const score = cands.map((_, i) => (1 - lam) * (fs?.[i] ?? 0) + lam * (gs?.[i] ?? 0));
    const got = pickByScore(cands.map((_, i) => i), (i) => score[i]!, at);
    return { pick: cands[got.pick]!, rank: got.rank };
  }

  /** Where the line or groove playing sits on the axes (percentiles among those heard), or null. */
  axesNow(dim: "line" | "groove"): Axes | null {
    if (dim === "line") {
      const r = this.playingLine();
      if (!r) return null;
      const a = lineAxes(r.line);
      if (!this.lineAxesPool.length) this.noteAxes("line", [a]);
      return percentiles(a, this.lineAxesPool);
    }
    const g = this.playingGroove();
    if (!g) return null;
    const a = grooveAxes(g, g.settings.feel);
    if (!this.grooveAxesPool.length) this.noteAxes("groove", [a]);
    return percentiles(a, this.grooveAxesPool);
  }

  /** The chords the lines play over, on the axes, in words (raw measures, not yet compared with other progressions). */
  chordsOnAxes(): string[] {
    const r = this.playingLine();
    if (!r) return [];
    const seen = new Map<string, { rootPc: number; pcs: number[]; symbol: string }>();
    const chords: Array<{ rootPc: number; pcs: number[]; symbol: string }> = [];
    for (const n of r.line) {
      const pcs = [...Array(12).keys()].filter((k) => (n.mask >> k) & 1);
      const key = `${n.root}:${n.mask}`;
      const c = seen.get(key) ?? { rootPc: n.root, pcs: [n.root, ...pcs.filter((p) => p !== n.root)], symbol: "" };
      seen.set(key, c);
      if (chords[chords.length - 1] !== c) chords.push(c);
    }
    const a = chordAxes(chords);
    return AXES.filter(({ id }) => a[id] <= 0.33 || a[id] >= 0.66).map((x) => (a[x.id] >= 0.66 ? x.high : x.low));
  }

  /** What a word means on the axes here, and what it carries from the other dimension, in words. */
  axesWords(dim: "line" | "groove"): { here: string[]; carried: string[]; from: "lines" | "grooves" | "studies" | "related" | "lexicon" | "measure" | null; via: string[] } {
    const id = wordId(dim === "line" ? this.ui.word : this.ui.grooveWord);
    const here = this.profileOf(id, dim === "line" ? "line" : "rhythm");
    const guess = this.guessFor(id, dim === "line" ? "line" : "rhythm");
    return { here: here ? describeProfile(here) : [], carried: guess ? describeProfile(guess.profile, 0.2) : [], from: guess?.from ?? null, via: guess?.via ?? [] };
  }

  // ── Words for grooves (drumwords.ts) ────────────────────────────────────

  private playingGrooveId = "";
  grooveSteered: { word: string; at: number; of: number; rank: number; beyond: boolean; carried?: "lines" | "grooves" | "studies" | "related" | "lexicon" | "measure" } | null = null;
  private groovePool: LineReading[] = [];
  private grooveReadings = new Map<string, LineReading>();
  private grooveFitCache: { key: string; fit: WordFit | null } | null = null;

  /** Groove terms to offer: the suite's words said of rhythm and grooves, and the usual terms. */
  grooveTerms(): string[] {
    const more = LEXICON.filter((x) => x.of.includes("groove") || x.of.includes("rhythm")).map((x) => x.en);
    return [...new Set([...GROOVE_TERMS, ...more])];
  }

  /** Words to offer for lines: the word list's and the lexicon's that can be said of lines or chords. */
  lineTerms(): string[] {
    const more = LEXICON.filter((x) => x.of.includes("line") || x.of.includes("chords")).map((x) => x.en);
    return [...new Set([...WORDS.filter((w) => w.about.includes("line")).map((w) => w.en), ...more])];
  }

  private grooveReading(r: DrumResult): LineReading {
    return readGrooveInModel(this.drumModel!, r, this.ui.bars);
  }

  private grooveContext(): ChoiceContext {
    return { ...(this.ui.idea ? { idea: this.ui.idea } : {}), tags: ["drums", "as a groove"] };
  }

  grooveWordLabel(): string {
    const w = findWord(this.ui.grooveWord);
    return w ? w.en : this.ui.grooveWord.trim().toLowerCase();
  }

  setGrooveWord(text: string): void {
    const t = text.trim();
    if (!t) return;
    this.grooveFitCache = null;
    this.setUi({ grooveWord: termId(t), grooveWordSteer: null }, { retake: false });
  }

  grooveWordHints(): string[] {
    const id = wordId(this.ui.grooveWord);
    return (this.ui.wordHints[`groove:${id}`] ?? DEFAULT_HINTS[id] ?? []).filter((h) => GROOVE_HINT_NAMES.includes(h));
  }

  setGrooveWordHint(hint: string): void {
    const id = wordId(this.ui.grooveWord);
    this.grooveFitCache = null;
    this.setUi({ wordHints: { ...this.ui.wordHints, [`groove:${id}`]: hint && GROOVE_HINT_NAMES.includes(hint) ? [hint] : [] } }, { retake: this.ui.grooveWordSteer !== null });
  }

  private grooveAnswers(): Choice[] {
    const id = wordId(this.ui.grooveWord);
    return this.ui.wordAnswers.filter((c) => c.signal === "word" && c.word === id && c.dimension === "rhythm");
  }

  private grooveItems(mine: readonly Choice[]) {
    const m = this.drumModel!;
    const ids = new Set(mine.flatMap((c) => c.offered.map((o) => o.id)));
    return [...ids].flatMap((id) => {
      const g = this.ui.grooveLines[id];
      if (!g) return [];
      const key = `${this.ui.drumModel?.file}|${id}`;
      let reading = this.grooveReadings.get(key);
      if (!reading) {
        const res = { hits: g.hits, bars: g.bars, settings: g.settings } as unknown as DrumResult;
        reading = readGrooveInModel(m, res, g.perPass);
        this.grooveReadings.set(key, reading);
      }
      return [{ id, reading }];
    });
  }

  grooveWordFit(): WordFit | null {
    if (!this.drumModel) return null;
    const mine = this.grooveAnswers();
    const hints = this.grooveWordHints();
    const key = `${this.ui.drumModel?.file}|${wordId(this.ui.grooveWord)}|${mine.length}|${hints.join(",")}`;
    if (this.grooveFitCache?.key === key) return this.grooveFitCache.fit;
    const fit = fitWord(this.ui.grooveWord, mine, this.grooveItems(mine), { here: this.grooveContext(), pool: this.groovePool, hints });
    this.grooveFitCache = { key, fit };
    return fit;
  }

  grooveWordStatus(): { word: string; answers: number; held: { right: number; of: number } | null; goesWith: string[]; playing: number | null; hint: string } {
    const mine = this.grooveAnswers();
    const hint = this.grooveWordHints().map((h) => HINTS[h]!.label).join(", ");
    const f = this.drumModel ? this.grooveWordFit() : null;
    if (!f) return { word: this.grooveWordLabel(), answers: mine.length, held: null, goesWith: [], playing: null, hint };
    const items = this.grooveItems(mine);
    const held = heldBackAgreement(this.ui.grooveWord, mine, items, { here: this.grooveContext(), pool: this.groovePool, hints: this.grooveWordHints() });
    const g = this.playingGroove();
    return {
      word: this.grooveWordLabel(), answers: mine.length, held: held.of ? held : null,
      goesWith: explainGrooveWord((r) => wordScore(f, r), items.map((x) => x.reading)),
      playing: g ? wordAmount(f, this.grooveReading(g)) : null, hint,
    };
  }

  private keepWordGroove(id: string, r: DrumResult): void {
    const lines = { ...this.ui.grooveLines, [id]: { hits: r.hits, bars: r.bars, perPass: this.ui.bars, settings: r.settings } };
    const ids = Object.keys(lines);
    for (const old of ids.slice(0, Math.max(0, ids.length - 300))) delete lines[old];
    this.ui.grooveLines = lines;
  }

  /** "This groove is not laid back (-1), a bit, very, all in (1)." */
  sayOfGroove(amount: number): void {
    const r = this.playingGroove();
    if (!r || !this.playingGrooveId) return;
    this.keepWordGroove(this.playingGrooveId, r);
    this.ui.wordAnswers = [...this.ui.wordAnswers, sayWord({ id: this.playingGrooveId }, amount, { app: "gloriarp", word: this.ui.grooveWord, material: "groove", context: this.grooveContext(), at: this.now().toISOString() })];
    this.choices.push(this.ui.wordAnswers.at(-1)!);
    this.grooveFitCache = null;
    const w = this.grooveWordLabel();
    this.message = amount <= -1 ? `Noted: not ${w}.` : amount >= 1 ? `Noted: ${w}, all in.` : amount > 0.5 ? `Noted: very ${w}.` : `Noted: a bit ${w}.`;
    this.saveUi();
  }

  grooveWorks(v: "no" | "yes" | "great"): void {
    const r = this.playingGroove();
    if (!r || !this.playingGrooveId) return;
    this.keepWordGroove(this.playingGrooveId, r);
    const c: Choice = {
      at: this.now().toISOString(), app: "gloriarp", dimension: "rhythm", context: this.grooveContext(),
      offered: [{ id: this.playingGrooveId, traits: { works: v === "no" ? 0 : v === "yes" ? 1 : 2 } }], kept: v === "no" ? null : this.playingGrooveId,
      signal: v === "no" ? "cut" : "like", word: wordId(this.ui.grooveWord),
    };
    this.ui.wordAnswers = [...this.ui.wordAnswers, c];
    this.choices.push(c);
    this.message = v === "no" ? "Noted: this much doesn't work here." : v === "yes" ? "Noted: this much works here." : `Noted: so ${this.grooveWordLabel()} it's good.`;
    this.saveUi();
  }

  grooveWordPick(i: number, most: boolean): void {
    const o = this.drumOffers[i];
    if (!o) return;
    for (const x of this.drumOffers) this.keepWordGroove(x.id, x.result);
    for (const x of this.drumOffers) {
      if (x === o) continue;
      const [more, less] = most ? [o, x] : [x, o];
      const c = compareWord({ id: more.id }, { id: less.id }, { app: "gloriarp", word: this.ui.grooveWord, material: "groove", context: this.grooveContext(), at: this.now().toISOString() });
      this.ui.wordAnswers = [...this.ui.wordAnswers, c];
      this.choices.push(c);
    }
    this.grooveFitCache = null;
    this.message = `Noted: ${o.label.toLowerCase()} is the ${most ? "most" : "least"} ${this.grooveWordLabel()} of the three.`;
    this.saveUi();
  }

  steerGrooveWord(at: number | null): void {
    if (at !== null && !this.grooveWordFit() && !this.guessFor(wordId(this.ui.grooveWord), "rhythm") && !measurable(wordId(this.ui.grooveWord), "groove")) {
      this.message = `Say how ${this.grooveWordLabel()} a few grooves are first: two answers or more.`;
      this.onChange();
      return;
    }
    this.setUi({ grooveWordSteer: at === null ? null : Math.max(0, Math.min(1, at)) }, { isNew: true });
  }

  // ── The mutating loop ────────────────────────────────────────────────────

  /**
   * A mutating loop over the chords the take is played over (loop.ts): the
   * Rhythm box's Serpe pattern says where notes fall (blank: E(5,8)), chord
   * tones as functions say what plays, Change how much each pass drifts, and
   * Bars and Loop length how long a pass is and how many passes the clip
   * holds before it repeats. It needs no learning, so it plays at once.
   */
  private loopTake(opts: { send?: boolean }): void {
    this.learned = this.replayed = this.styled = this.scored = this.drummed = null;
    if (this.session.mode === "drums") {
      this.take = this.looped = null;
      this.message = "A mutating loop plays chord tones: choose comping, bass or melody to play it.";
      return;
    }
    let progression = this.ui.progression;
    if (this.ui.follow) {
      this.followed = this.followedText();
      if (!this.followed) { this.message = "Waiting for chords on the chord channel."; return; }
      progression = this.followed;
    }
    try {
      const r = mutatingLoop({
        progression, rhythm: this.ui.rhythm, bars: this.ui.bars, rounds: this.ui.rounds,
        change: this.ui.change, seed: this.ui.seed, mode: this.session.mode, gate: this.ui.gate,
        ...(this.ui.loopCells ? { cells: this.ui.loopCells } : {}),
        ...this.outChannel(),
      });
      if (r.notices.length) this.message = r.notices.join(" ");
      else if (this.message.startsWith(RHYTHM_PROBLEM)) this.message = "";
      this.take = this.looped = r;
      this.lastLoop = r.loop;
      if (opts.send !== false) this.sendClip(r.loop);
    } catch (e) {
      this.take = this.looped = null;
      this.message = `No loop: ${(e as Error).message}`;
    }
  }

  /** The rhythm the loop plays, for the page to show beside the box (the default when it's blank). */
  loopRhythmText(): string {
    return this.looped?.rhythm ?? (this.ui.rhythm.trim() || DEFAULT_LOOP_RHYTHM);
  }

  /** Which pass of the loop is playing now (0-based), or -1 when it isn't. */
  loopPass(): number {
    const r = this.looped;
    if (!r || this.ui.source !== "loop" || this.transport.beat < 0) return -1;
    return holdCells(r, this.transport.beat, this.ui.bars).pass;
  }

  /**
   * Hold this pass: the pass playing now becomes the loop's start, so it
   * stays, and drifts from there as much as Change says (set Change to 0 to
   * keep it exactly). Like a Turing Machine's lock, but over chords: the
   * steps are chord functions, so the held loop follows the chords. The hold
   * is a choice record too: which pass you kept, and at what Change.
   */
  holdPass(): void {
    const r = this.looped;
    if (!r || this.ui.source !== "loop") { this.message = "Hold works on a mutating loop: choose Mutating loop as the source."; this.onChange(); return; }
    const beat = this.transport.beat >= 0 ? this.transport.beat : 0;
    const { pass, cells } = holdCells(r, beat, this.ui.bars);
    this.choices.push(fromLoopHold(r, pass, this.ui.change, { context: this.choiceContext(), at: this.now().toISOString() }));
    this.settling = null;
    this.setUi({ loopCells: cells });
    this.message = `Holding pass ${pass + 1}. Turn Change to 0 to keep it exactly.`;
    this.onChange();
  }

  /** Let go of a held pass: the loop starts fresh from the seed again. */
  releasePass(): void {
    if (!this.ui.loopCells) return;
    this.setUi({ loopCells: null });
    this.message = "";
  }

  // ── Tap to play ──────────────────────────────────────────────────────────

  /** The memorized chords that are filled, with their slots. */
  memorySlots(): Array<{ slot: number; chord: string }> {
    return this.ui.memory.map((chord, slot) => ({ slot, chord: chord.trim() })).filter((m) => m.chord);
  }

  /** Whether takes are made one loop per memorized chord, for tapping (not for drums, which have no chords). */
  private tapsGrouped(): boolean {
    return this.settings.tapping && this.session.mode !== "drums" && this.ui.source !== "band" && this.memorySlots().length > 0;
  }

  /**
   * One loop per memorized chord, from the current source, over that chord
   * alone, with the same seed, bars and settings, so the loops share one
   * rhythm; sent as one clip with each note marked with its chord's group.
   * The take the page shows (and Keep take keeps) is the first chord's.
   */
  private tapTakes(opts: { send?: boolean }): void {
    const ui = this.ui;
    const notes: Array<LoopClip["notes"][number] & { group: number }> = [];
    let lengthQ = 0;
    let first: { take: TakeView | null; learned: GenerateResult | null; replayed: ReplayResult | null; styled: ReplayResult | null; looped: LoopResult | null } | null = null;
    try {
      for (const { slot, chord } of this.memorySlots()) {
        this.ui = { ...ui, follow: false, progression: Array.from({ length: ui.bars }, () => chord).join(" | ") };
        this.fromSource({ send: false });
        const loop = this.lastLoop;
        if (!loop) continue;
        lengthQ = Math.max(lengthQ, loop.lengthQ);
        for (const n of loop.notes) notes.push({ ...n, group: slot });
        first ??= { take: this.take, learned: this.learned, replayed: this.replayed, styled: this.styled, looped: this.looped };
      }
    } finally {
      this.ui = ui;
    }
    if (first) ({ take: this.take, learned: this.learned, replayed: this.replayed, styled: this.styled, looped: this.looped } = first);
    this.lastLoop = notes.length ? { notes, lengthQ } : null;
    // "grouped": the engine lets Tap to play choose between these loops; a take without it plays whole.
    if (this.lastLoop && opts.send !== false) this.host.send("gloriarpSetClip", { ...this.lastLoop, grouped: true });
  }

  /** The chords to tap, typed: up to eight, separated by spaces, commas or bars. */
  setMemory(text: string): void {
    const chords = prettyChordText(text).split(/[\s,|]+/).filter(Boolean);
    this.setUi({ memory: [...new Set(chords)].slice(0, SLOTS) });
  }

  /** Fills the chords to tap from the chords played over (or followed): each chord once, in order, up to eight. */
  fillMemory(): void {
    const over = this.ui.follow ? this.followedText() : this.ui.progression;
    const chords = prettyChordText(over).split(/[\s,|]+/).filter((c) => c && tryChord(c));
    if (!chords.length) { this.message = "No chords to take: type some to play over, or follow the chord channel."; this.onChange(); return; }
    this.setUi({ memory: [...new Set(chords)].slice(0, SLOTS) });
  }

  setIdea(idea: string): void {
    this.setUi({ idea: idea.trim() }, { retake: false });
  }

  /** A tap from the page's pads: the plugin switches at once and sends the tap back with the others. */
  tap(slot: number): void {
    if (!(slot >= 0 && slot <= REST_SLOT)) return;
    this.host.send("gloriarpTap", { slot });
    this.transport = { ...this.transport, slot };
    this.onChange();
  }

  /**
   * Taps from the plugin, in order, become choices: each chord tapped is
   * kept when the next tap comes, held for the beats between them (under a
   * beat counts as a skip), and counted as a return when you came back to it
   * after another. A rest ends the chord before it. The plugin is told how
   * many it can let go.
   */
  private takeTaps(taps: Array<{ slot?: unknown; q?: unknown }>): void {
    for (const t of taps) {
      const slot = Number(t.slot);
      const q = Number(t.q);
      if (!Number.isInteger(slot) || slot < 0 || slot > REST_SLOT || !Number.isFinite(q)) continue;
      this.closeTap(q);
      if (slot < REST_SLOT) this.used(slot);
      const chord = slot < REST_SLOT ? (this.ui.memory[slot] ?? "").trim() : "";
      const len = this.lastLoop?.lengthQ ?? 0;
      this.lastTap = chord
        ? { slot, q, chord, offered: this.memorySlots().map((m) => m.chord), ...(len > 0 ? { phrase: round3((((q % len) + len) % len) / len) } : {}) }
        : null;
    }
    if (taps.length) { this.settling = null; this.host.send("gloriarpTapsKept", { count: taps.length }); }
  }

  /** Records the last tap as a choice, held until `q` (quarter notes). */
  private closeTap(q: number | null): void {
    const t = this.lastTap;
    if (!t) return;
    this.lastTap = null;
    const held = q === null ? 1 : Math.max(0, q - t.q);
    const before = this.tapped;
    const returned = before.includes(t.chord) && before[before.length - 1] !== t.chord;
    const context: ChoiceContext = { ...this.choiceContext(), ...(t.phrase !== undefined ? { phrase: t.phrase } : {}) };
    this.choices.push(fromTap(t.offered.map((id) => ({ id })), t.chord, held, { returned, context, at: this.now().toISOString() }));
    this.tapped = [...before, t.chord];
  }

  /** What every choice made here shares: the take, the idea, and the mode and source as tags. */
  private choiceContext(): ChoiceContext {
    return {
      take: `take ${this.tapTake}`,
      ...(this.ui.idea ? { idea: this.ui.idea } : {}),
      ...(this.session.mode !== "drums" ? { tags: [this.session.mode, this.ui.source] } : {}),
    };
  }

  /**
   * Variation, Wander, Pocket or Slides set by hand. The setting changes as setUi would
   * change it, and becomes a steering choice beside the taps: a slider runs
   * between two ends (SLIDER_ENDS), so its position says which end is wanted
   * and how strongly (the middle says neither). Moving the same slider again,
   * with nothing chosen in between, replaces its last choice: where it
   * settled is the choice, not the way there. The log learns steering fades
   * as playing shows otherwise (choice.ts, profile), so this can't outweigh
   * the taps for long.
   */
  setSlider(name: SliderName, value: number): void {
    if (!Number.isFinite(value)) return;
    const v = Math.max(0, Math.min(1, value));
    this.setUi({ [name]: v } as Partial<UiState>);
    const toward = SLIDER_ENDS[name];
    const c = fromSlider("gloriarp", SLIDER_DIMENSION[name], toward, v * 2 - 1, { context: this.choiceContext(), at: this.now().toISOString() });
    // A tap closes into a choice only when the next one comes, so "nothing in
    // between" is tracked here rather than read off the last choice.
    if (this.settling === name && this.choices.length) this.choices[this.choices.length - 1] = c;
    else this.choices.push(c);
    this.settling = name;
    this.onChange();
  }

  /**
   * Keeps the choices from the taps in the suite library as a choice log
   * (local only: it is about you), and starts the next take of the idea. The
   * chord playing now counts as held for a beat.
   */
  keepChoices(): ReturnType<typeof wrapChoiceLog> | null {
    this.closeTap(null);
    if (!this.choices.length) { this.message = "No taps or slider settings to keep yet."; this.onChange(); return null; }
    const log = { ...emptyLog(this.ui.idea || undefined), choices: this.choices };
    const name = `${this.ui.idea || "Tapped chords"}, take ${this.tapTake}`;
    const item = wrapChoiceLog(log, { name, app: "gloriarp", savedAt: this.now().toISOString() });
    this.host.send("enkerliLibrarySave", { file: itemFileName(item), text: serializeItem(item) });
    this.message = `Kept ${this.choices.length} choice(s) as “${name}” in the suite library.`;
    this.choices = [];
    this.settling = null;
    this.tapped = [];
    this.tapTake++;
    this.onChange();
    return item;
  }

  // ── Follow at once ───────────────────────────────────────────────────────

  /**
   * The chord map for the plugin: each memorized chord's pitch-class set
   * with its slot, then the sets heard as one of them. The first entry for
   * a set wins; the plugin holds 32.
   */
  chordMap(): Array<{ mask: number; slot: number }> {
    const entries: Array<{ mask: number; slot: number }> = [];
    const seen = new Set<number>();
    const add = (mask: number, slot: number) => {
      if (mask > 0 && !seen.has(mask) && entries.length < CHORD_MAP) { seen.add(mask); entries.push({ mask, slot }); }
    };
    const slots = this.memorySlots();
    for (const { slot, chord } of slots) add(chordMask(chord), slot);
    for (const h of [...this.ui.heardAs].reverse()) {
      const m = slots.find((s) => s.chord === h.chord);
      if (m) add(h.mask, m.slot);
    }
    return entries;
  }

  private sendChordMap(): void {
    this.host.send("gloriarpChordMap", { entries: this.chordMap() });
  }

  /** When each slot was last chosen (by a tap, a steer or the pads), to know which to give up. */
  private slotUsed: number[] = [];
  private useClock = 0;
  private used(slot: number): void {
    if (this.slotUsed[slot] !== this.useClock) this.slotUsed[slot] = ++this.useClock;
  }

  /**
   * A chord on the chord channel that the chord map doesn't know. A set
   * that reads as a memorized chord steers to it from now on, and so, when
   * all eight pads are full, does one that holds a memorized chord on the
   * same root (Dm9 plays as Dm7); any other chord joins the chords to tap,
   * in place of the one chosen longest ago (never the one playing) when all
   * eight are full. Either way the plugin gets the new map, and switches if
   * the chord is still held.
   */
  private chordHeard(mask: number, bass: number): void {
    if (!this.settings.tapping || !this.settings.steer || this.session.mode === "drums") return;
    if (!Number.isInteger(mask) || mask <= 0 || mask >= 4096) return;
    const pcs = Array.from({ length: 12 }, (_, pc) => pc).filter((pc) => mask & (1 << pc));
    const low = Number.isInteger(bass) && bass >= 0 && bass < 128 ? bass : 48 + pcs[0];
    const pitches = [low, ...pcs.map((pc) => low + 1 + ((((pc - low - 1) % 12) + 12) % 12))];
    const match = detectChord(pitches);
    // The detected name, or the same without its added notes or bass if that doesn't read back.
    const names = match ? [
      match.symbol,
      `${match.rootName}${match.quality.displayName}${match.bassName ? `/${match.bassName}` : ""}`,
      `${match.rootName}${match.quality.displayName}`,
    ].map((x) => prettyChordText(x)) : [];
    const symbol = names.find((x) => tryChord(x)) ?? "";
    const parsed = symbol ? tryChord(symbol) : null;
    if (!match || !parsed) { this.message = "Heard a chord on the chord channel that I couldn't name."; return; }
    const slots = this.memorySlots();
    const sets = new Set([mask, pcsMask(parsed.pcs), pcsMask(match.templatePcs)]);
    const full = slots.length >= SLOTS;
    // The same chord by name or notes; with all eight pads full, also a memorized chord on the same root that the heard one contains (Dm7 for Dm9).
    const same = slots.find((s) => s.chord === symbol) ?? slots.find((s) => sets.has(chordMask(s.chord)))
      ?? (full ? slots.find((s) => {
        const c = tryChord(s.chord);
        if (!c || c.rootPc !== parsed.rootPc) return false;
        const m = pcsMask(c.pcs);
        return (m & mask) === m;
      }) : undefined);
    const heardAs = (chord: string) => mask === chordMask(chord) ? this.ui.heardAs
      : [...this.ui.heardAs.filter((h) => h.mask !== mask), { mask, chord }].slice(-HEARD_AS);
    if (same) {
      this.setUi({ heardAs: heardAs(same.chord) }, { retake: false });
      this.message = `Heard ${symbol} on the chord channel: it plays as ${same.chord}.`;
      return;
    }
    const memory = [...this.ui.memory];
    let slot = memory.findIndex((c) => !c.trim());
    if (slot < 0 && memory.length < SLOTS) slot = memory.length;
    let replaced = "";
    if (slot < 0) {
      const playing = this.transport.slot;
      slot = 0;
      let oldest = Infinity;
      for (let i = 0; i < SLOTS; i++) {
        const when = this.slotUsed[i] ?? 0;
        if (i !== playing && when < oldest) { oldest = when; slot = i; }
      }
      replaced = memory[slot];
    }
    memory[slot] = symbol;
    this.slotUsed[slot] = ++this.useClock;
    this.setUi({ memory, heardAs: heardAs(symbol) });
    this.message = replaced
      ? `Heard ${symbol} on the chord channel: it takes ${replaced}'s pad.`
      : `Heard ${symbol} on the chord channel: added it to the chords to tap.`;
  }

  private followedText(): string {
    return followedProgression(this.chordBars.slice(-this.ui.bars)).text;
  }

  private saveLive(): void {
    this.host.send("gloriarpLive", { ...this.session.state(), heard: this.heard });
  }
}

export function toBase64(bytes: Uint8Array): string {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

export function fromBase64(b64: string): Uint8Array {
  const s = atob(b64);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

/** What a library entry is; an entry without kind and format (an older plugin's listing) was a model. */
function entryKind(e: LibraryEntry): "model" | "style" | "take" | "scores" | "drums" | null {
  return e.kind === undefined && e.format === undefined ? "model" : learnerSaveKind(e);
}

function round3(x: number): number {
  return Math.round(x * 1000) / 1000;
}

/** A short fingerprint of a model's text (FNV-1a), to tell a changed model from one saved already. */
function signature(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return `${text.length}:${(h >>> 0).toString(16)}`;
}

/**
 * A GloriArp style from a file's or a library item's text: a library item
 * (`kind: style-model`, GloriArp's format) or a bare StyleModel. Null for
 * anything else, a GloriArp model included.
 */
export function readStyleText(text: string): { title: string; model: StyleModel } | null {
  let x: any;
  try { x = JSON.parse(text); } catch { return null; }
  const item = x && typeof x === "object" && x.envelope === "enkerli-library-item";
  const model = item ? x.payload : x;
  if (!looksLikeModel(model) || !validateModel(model).ok) return null;
  return { title: item && typeof x.title === "string" ? x.title : "", model: model as StyleModel };
}

/** A pitch-class set as a mask (bit 0 is C). */
export function pcsMask(pcs: number[]): number {
  let m = 0;
  for (const pc of pcs) m |= 1 << (((pc % 12) + 12) % 12);
  return m;
}

/** A chord symbol's pitch-class set as a mask, or 0 when it can't be read. */
export function chordMask(symbol: string): number {
  const c = tryChord(symbol);
  return c ? pcsMask(c.pcs) : 0;
}

/** How rhythmProblem's sentence starts, so a fixed rhythm takes its word off the page. */
const RHYTHM_PROBLEM = "The rhythm “";

/**
 * A take's slides as standard MIDI portamento for a .mid file: CC65 on and
 * CC5 for the time before a note that slides in, CC65 off before one that
 * doesn't, as the plugin sends them. Nothing when the notes carry no slides.
 */
export function portamentoOf(notes: ShapedNote[]): Array<{ tick: number; controller: number; value: number }> {
  const out: Array<{ tick: number; controller: number; value: number }> = [];
  for (const n of notes) {
    if (n.glide === undefined) continue;
    out.push({ tick: n.start, controller: 65, value: n.glide > 0 ? 127 : 0 });
    if (n.glide > 0) out.push({ tick: n.start, controller: 5, value: Math.max(0, Math.min(127, Math.round((n.glide / 2000) * 127))) });
  }
  return out;
}
