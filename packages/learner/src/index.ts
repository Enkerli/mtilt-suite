/**
 * @enkerli/learner — an offline pattern learner.
 *
 *   incoming MIDI ──ingest──► Clip ──Learner.observe──► LearnerModel ──generate──► take ──takeToSmf──► .mid
 *   (file, corpus, live)       (notes + chords)          (cells, stats)            (over any progression)
 *
 * See README.md for the design, the modes, and how live input and a DPF
 * plugin fit on top of this without a second engine.
 */
export * from "./types.js";
export { encodeTone, targetPc, toneLabel, chordShape, intervalFor, rootShift, type Tone, type Fn } from "./harmony.js";
export { clipToCells, cellRhythm, detectGrid, barTicks, MODEL_TPB, type Cell, type Hit, type CellTone, type Grid } from "./cells.js";
export { Learner, learn, serializeModel, parseModel, MODEL_KIND, MODEL_V, type LearnerModel, type LearnOptions, type StepStats } from "./model.js";
export { clipFromSmf, clipFromNotes, chordFromSymbol, spansFromBars, detectPerBar, readTimeSignature, type IngestOptions } from "./ingest.js";
export { generate, spell, type GenerateOptions, type GenerateResult } from "./generate.js";
export { voiceCompHit, voiceLineNote, nearestWithPc } from "./realize.js";
export { takeToSmf } from "./smf.js";
export { describeModel } from "./describe.js";
export { LiveSession, barToClip, chordSpansFromNotes, followedProgression, takeToLoop, tryChord, type CapturedBar, type CapturedNote, type LoopClip, type LoopNote, type LiveOptions, type LiveState, type TakeOptions } from "./live.js";
export { heardPhrase, replay, type HeardPhrase, type ReplayOptions, type ReplayResult, type ShapedNote } from "./replay.js";
export { GATES, GLIDE_MS, isGate, rhythmProblem, shapingOptions, type Gate, type Shaping } from "./shaping.js";
export {
  defaultModelName, slugify, uniqueName, wrapLearnerModel, unwrapLearnerModel, readModelText, itemFileName, isLearnerItem, serializeItem, distinctItems,
  wrapGloriArpStyle, wrapLearnerTake, nextTakeName, learnerSaveKind, MODEL_FORMAT, STYLE_FORMAT, TAKE_FORMAT, TAKE_V,
  type ReadModel, type ListedItem, type WrapModelOptions, type WrapStyleOptions, type WrapTakeOptions, type LearnerTake, type TakeSource,
} from "./library.js";
export { toStyleModel, mostHeardChord, type StyleExportOptions } from "./gloriarp.js";
export {
  mutatingLoop, mutate, placePitch, loopRhythm, holdCells, fromLoopHold, DEFAULT_LOOP_RHYTHM,
  type LoopOptions, type LoopResult,
} from "./loop.js";
export {
  playScoreLines, readScoreModel, looksLikeScoreModel, SCORE_MODEL_FORMAT, RETURN_FEATURES,
  type ScoreModel, type ScoreLineOptions, type ScoreLineResult, type Shape,
} from "./scoremodel.js";
export { analyzeLine, describeAnalysis, type LineNote, type LineAnalysis } from "./lineanalysis.js";
export {
  playDrums, readDrumModel, looksLikeDrumModel, analyzeDrums, describeDrums, DRUM_MODEL_FORMAT,
  type DrumModel, type DrumOptions, type DrumResult, type DrumHit, type DrumAnalysis,
} from "./drummodel.js";
export {
  linePhrase, wrapLine, lineFromTake, isLineItem, readLine, framesFor, lineAbc, linesAbcBook, lineTuneOptions, LINE_FORMAT, LINE_V, MOTIF_MAX_BARS,
  type TickNote, type LineMeta, type WrapLineOptions, type ReadLine,
} from "./line.js";
export {
  playDrumsHolding, voiceIndex, grooveOf, wrapGroove, isGrooveItem, readGroove, grooveNotes, heldFromPatternItem, GROOVE_FORMAT, GROOVE_V,
  type HeldVoice, type HoldResult, type Groove, type GrooveLane, type WrapGrooveOptions,
} from "./groove.js";
export { QURVE_FORMAT, qurveValues, qurveAt, contourLine, followContour, contourWords } from "./contour.js";
export type { ContourPoint, ContourOptions } from "./contour.js";
export {
  WORDS, MATERIALS, findWord, wordId, dimensionOf, sayWord, compareWord, sameWord, wordStandings, wordExamples, wordsOf,
  type Word, type Material, type SayOptions, type WordStanding,
} from "./words.js";
export { playStyle, sampledSource, STYLE_SOURCE_BARS, type StyleTakeOptions } from "./style.js";
export {
  DIMENSIONS, SIGNALS, SIGNAL_STRENGTH, CHOICE_LOG_FORMAT, CHOICE_LOG_V,
  emptyLog, choiceStrength, checkChoice,
  fromProgGenieTransition, fromProgGenieRating, fromVersionPick, fromSpanMark, versionOption, fromTap, fromSlider, fromLibraryItem,
  contextSimilarity, profile, stability, wrapChoiceLog, unwrapChoiceLog,
  type Dimension, type Signal, type ChoiceOption, type ChoiceContext, type Choice, type ChoiceSpan, type ChoiceLog,
  type ProfileOptions, type OptionScore, type WrapChoiceLogOptions,
} from "./choice.js";
export * from "./wordmodel.js";
export * from "./drumwords.js";
export {
  playBand, planBar, playBar, bandChart, describePlan, drumBar, beatKeys, builtInKit, kitFromDrums, voiceLead, chordTones, maskOf, stepsOf, bandSteps,
  BAND_STYLES, BAND_ROLES, BAND_CHANNELS, BAND_TPQ, BAND_BAR, KIT_NOTES,
  type BandStyle, type BandRole, type BarPlan, type PlanChord, type KitVocabulary, type KitHit, type BandProfile, type BandStyleModels,
  type BarRequest, type BandMemory, type PlannedBar, type BandNote, type PlayedBar, type BandOptions, type BandTake,
} from "./band.js";
export {
  emptyBandProfile, trainBandProfile, readBandProfile, wrapBandProfile, isBandProfileItem, profileCounts, BAND_PROFILE_FORMAT, BAND_PROFILE_V,
  type TrainOptions, type TrainResult,
} from "./bandprofile.js";
export {
  patternFromNotes, notesFromPattern, analyzePattern, describePattern, weightAt, snapPitch, alignLines,
  morphDrums, morphLines, morphChords, morphPattern, morphSteps, patternMap,
  arrangementFromNotes, morphArrangement, accentMasks, PART_CHANNELS,
  mutatePattern, crossPatterns, nextPatterns, starWeight as patternStarWeight, patternDistance, archetypes, rngOf, sourceRoute, inheritRoute,
  type Pattern, type PEvent, type PSource, type PartKind, type PatternAnalysis, type Arrangement,
} from "./patternmorph.js";
export * from "./axes.js";
export * from "./taste.js";
export * from "./wordbook.js";
export * from "./lexicon.js";
export * from "./measures.js";
export * from "./definitions.js";
export * from "./drummap.js";
export * from "./pocket.js";
