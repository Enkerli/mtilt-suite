// main.jsx — Serpe React app. Recreates the suite redesign; reuses the
// framework-agnostic engine (engine/*.js) and the shared suite design language.
// Runs standalone in the browser and inside the JUCE WebView (bridge no-ops
// when JUCE is absent).

// CSS is imported as text (esbuild --loader:.css=text) and injected at runtime,
// so the build produces a single bundle.js (no separate bundle.css). This keeps
// the JUCE binary-data step to two artifacts and avoids an Xcode build cycle.
// Tokens + components come from @enkerli/ui (the single source of the design
// language — no longer vendored here); only serpe.css is app-specific.
import fontsCss from '@enkerli/ui/fonts.css';
import tokensCss from '@enkerli/ui/tokens.css';
import componentsCss from '@enkerli/ui/components.css';
import serpeCss from './styles/serpe.css';
{
  const el = document.createElement('style');
  // fontsCss first: its @font-face url('./fonts/*.woff2') resolve relative to
  // the page, and the build copies the woff2 into dist/fonts (self-hosted, no
  // CDN — works offline and in the plugin WebView).
  el.textContent = [fontsCss, tokensCss, componentsCss, serpeCss].join('\n');
  document.head.appendChild(el);
}

import { parseUPI, euclid, polygon, rotate, complement, invert,
         barlowTransform, indispensabilityWeights, onsetCount,
         analyse, analyzeSyncopation, funkyEuclidean, bellCurveRandomSteps,
         mutatePattern, parsePolyUPI, splitLanes, polyLaneAt, formatPolyUPI,
         longShort, durations, dynamicDurations, identify,
         microtiming, timingScales,
         parseNamedPatterns, parseProgressive, progressiveAt } from '@enkerli/upi';
import { createCircleView, createStepView } from '@enkerli/ui/rhythm-views';
import { upiFamily, patternFacets } from './library-facets.js';
import { grooveToPolyUpi } from './groove.js';
import { soundingPattern } from './engine/sounding.js';
import { laneStepMs as computeLaneStepMs, laneOffsetMs as computeLaneOffsetMs } from './engine/poly-clock.js';
import serpeManifest from './manifest.json';
import { connectSerpe } from './control.js';
import { initJuceBridge, sendParamActual, sendUPI, sendPlaying, sendBPM, sendToggleAccent, juceAvailable,
         askKeptHits, sendKeptFiles, revealKeptTake } from './juce-bridge.js';
import { startWebMidi, selectMidiInput, selectMidiOutput, sendMidiNoteOn, sendMidiNoteOff, allMidiNotesOff, midiSupported } from './webmidi-bridge.js';
import { initTheme } from '@enkerli/ui/theme';
import { bindPlayKey } from '@enkerli/ui/transport';
import { toast } from '@enkerli/ui/toast';
import { frameCluster, frameCurrent, frameSay, mountFrame } from './frame.js';
import { Menu, Reading, Section, Slider, Strip, Toggle, Transport } from './suite.jsx';
import { DurationsPanel, EngineView, GrooveOpen, MicrotimingPanel, NamedImport, PatternLibrary, PolyLanesPanel } from './panels.jsx';
import { noteWords, readNote } from './notes.js';
import { saved } from './saved.js';
import { TapPanel, TapLaneView } from './tap-panel.js';
import { tapFeelScales, appendLane } from './engine/tap-feel.js';
import { isOwnPort, takeEcho, onListenChannel, hitGate } from './engine/midi-guard.js';
import { keepMemory, rememberHit, rememberTap, rememberPattern, rememberPlay, keepWindow, keepTake, takeZip,
         KEEP_REACHES, KEEP_REACH_NAMES, KEEP_SECS } from './engine/keep.js';
import { withEngineHits, filesForPlugin } from './engine/keep-host.js';

// ── theme: the ONE shared mechanism (shared frame) ──
// Serpe used to persist its own 'serpe.theme'; migrate it to the suite-wide
// 'enkerli.theme' once, then let @enkerli/ui/theme own [data-theme].
try {
  const old = localStorage.getItem('serpe.theme');
  if (old != null) {
    if (localStorage.getItem('enkerli.theme') == null && (old === 'light' || old === 'dark'))
      localStorage.setItem('enkerli.theme', old);
    localStorage.removeItem('serpe.theme');
  }
} catch { /* storage unavailable */ }
initTheme();
mountFrame();

const { useState, useRef, useEffect, useMemo, createElement: h } = React;

// Runtime config — feature gating + density. Real deployment detects the
// runtime (JUCE present ⇒ plugin; C++ may refine to ipad-p/ipad-l).
const RT = {
  webapp:  { web: true,  host: false, dense: false },
  plugin:  { web: false, host: true,  dense: false },
  'ipad-p':{ web: false, host: true,  dense: true  },
  'ipad-l':{ web: false, host: true,  dense: true  },
};

// Subdivision param (how long each step is, relative to the host beat) — order
// matches the C++ AudioParameterChoice "subdivision".
const SUBDIV = ['64th Triplet', '64th', '32nd Triplet', '32nd', '16th Triplet', '16th',
  '8th Triplet', '8th', 'Quarter Triplet', 'Quarter', 'Half Triplet', 'Half', 'Whole'];

// Pattern-length unit (C++ AudioParameterChoice "patternLengthUnit") and the
// value choices ("patternLengthValue"). Beats/Bars let the WHOLE pattern span a
// fixed musical length (e.g. Bars = 1 → one bar); Steps makes each step a fixed
// note value (subdivision); Auto fits the host bar.
const PLEN_UNIT = ['Steps', 'Beats', 'Bars', 'Auto'];
const PLEN_VAL = ['0.125', '0.25', '0.5', '0.75', '1', '2', '3', '4', '5', '6', '7', '8',
  '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23',
  '24', '25', '26', '27', '28', '29', '30', '31', '32'];

const LENGTH_WORDS = ['Every step has the same note value.', 'The whole pattern fills that many beats.', 'The whole pattern fills that many bars.', "The pattern fills the host's bar."];
const DILUTE_WORDS = {
  barlow: 'The least important steps go first, and the most important come first.',
  wolrab: 'Barlow turned over: the most important steps go first.',
  euclid: 'The onsets are spaced again, as evenly as they go.',
  dilcue: 'The onsets are spaced again, as unevenly as they go.',
};

// Onset index of step `idx` within its cycle — how many onsets precede it.
function onsetIndexAt(steps, idx) {
  let n = 0;
  for (let i = 0; i < idx; i++) if (steps[i]) n++;
  return n;
}

// Re-project each lane's accents at its current precession. Lanes carry the
// FIRST-CYCLE projection from the parser; mono advances its phase every cycle
// (see tick()) and poly did not, so a lane whose accent layer is not the same
// length as its onset count disagreed with the engine from cycle 2 — `{10}E(5,8)`
// has 2 accents over 5 onsets and only repeats every 10. Fixed 2026-08-01.
//
// Done here rather than inside PolyLanesPanel so the rows AND the circle view
// both get it: they each read `lane.accents`.
function withPrecessedAccents(poly, offsets) {
  if (!poly || !Array.isArray(poly.lanes)) return poly;
  return { ...poly, lanes: poly.lanes.map((l, i) => {
    const pat = l.accentPattern;
    if (!pat || !pat.length || !(offsets[i] > 0)) return l;
    return { ...l, accents: applyAccents(l.steps, pat, offsets[i]) };
  }) };
}

// Apply a raw accent pattern to a step array's onsets, offset by `off` onsets
// (the precession). Onset k is accented when pattern[(k + off) % len] is set.
function applyAccents(steps, pattern, off = 0) {
  const acc = new Array(steps.length).fill(0);
  if (pattern && pattern.length) {
    let onset = 0;
    for (let i = 0; i < steps.length; i++)
      if (steps[i]) { acc[i] = pattern[(onset + off) % pattern.length] ? 1 : 0; onset++; }
  }
  return acc;
}

function SerpeApp() {
  // Per-lane accent precession, the poly counterpart of mono's accentOffset.
  // The ref is what the scheduler reads (synchronously, like lanePhRef); the
  // state is what the display re-renders from.
  // Shared trigger ordinal for poly progression in the WEBAPP. In a plugin the
  // engine owns this and reports it back via polyState; here the app is the
  // engine, so it counts — and feeds the same trigger chip.
  const [polyTrig, setPolyTrig] = useState(1);
  const laneAccOffRef = useRef([]);
  const [laneAccOff, setLaneAccOff] = useState([]);
  const [steps, setSteps]     = useState(() => euclid(5, 8));
  // Accents are derived: the raw {…} pattern re-applied to the onsets with a
  // live offset, so they precess across playback cycles (offset from the C++
  // engine in the plugin, tracked locally in the webapp).
  // The accent layer is a single {bits} pattern (cyclic over onsets). Hand-edits
  // write an explicit length-K pattern; either way it lives in the UPI as {bits},
  // so it survives transforms and round-trips. No separate override state.
  const [accentPattern, setAccentPattern] = useState(null);
  const [accentOffset, setAccentOffset] = useState(0);
  const [editAccent, setEditAccent] = useState(false);
  // In the plugin the C++ engine is authoritative: it reports the real per-step
  // accents (matching what's heard). When set, these override the JS derivation.
  const [engineAccents, setEngineAccents] = useState(null);
  const [label, setLabel]     = useState('E(5,8)');
  const [upiText, setUpiText] = useState(saved.get('upi', 'E(5,8)'));
  const [accText, setAccText] = useState('');
  const [parseErr, setParseErr] = useState(null);

  const [playing, setPlaying] = useState(false);
  const [playhead, setPlayhead] = useState(-1);
  const [tempo, setTempo]     = useState(saved.number('tempo', 120));
  const [group, setGroup]     = useState(4);
  const [swing, setSwing]     = useState(0);
  const [subdiv, setSubdiv]   = useState(5);   // subdivision param index (5 = 16th)
  const [lenUnit, setLenUnit] = useState(0);   // patternLengthUnit (0 Steps,1 Beats,2 Bars,3 Auto)
  const [lenVal, setLenVal]   = useState(4);   // patternLengthValue index (4 = "1")
  const [view, setView]       = useState('both');
  // Polygon overlay: OFF by default and stored separately from the view mode,
  // because it is a teaching layer over whichever view is showing, not a fourth
  // view (DESIGN_BRIEF §3.1 / plan B3).
  // Mono keeps one boolean; poly keeps one per lane, because with three lanes
  // up you usually want the figure on one or two — three overlaid dashed
  // polygons are the noise the idiom was dropped for (Alex, 2026-08-02).
  const [showPolygonRaw, setShowPolygonRaw] = useState(() => saved.flag('polygon'));
  const showPolygon = showPolygonRaw;
  const setShowPolygon = (v) => { setShowPolygonRaw(v); saved.set('polygon', v); };
  const [lanePolys, setLanePolys] = useState(() => saved.json('lanePolys', []));
  const setLanePoly = (i, v) => setLanePolys((prev) => {
    const next = prev.slice(); next[i] = v;
    saved.set('lanePolys', next);
    return next;
  });
  const [showLabels, setShowLabels] = useState(false);

  const [runtime, setRuntime] = useState(juceAvailable() ? 'plugin' : 'webapp');
  const cfg = RT[runtime];
  // Density lives on <body> now (the shared cluster toggles .es-dense there);
  // seed the runtime default once.
  useEffect(() => { document.body.classList.toggle('es-dense', cfg.dense); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const [genType, setGenType] = useState('E');
  const [genK, setGenK] = useState(5), [genN, setGenN] = useState(8), [genRot, setGenRot] = useState(0);
  const [funkiness, setFunkiness] = useState(50);   // % deviation for the Funk generator
  const [dilMode, setDilMode] = useState('barlow');   // dilute/concentrate weighting
  const [mutStyle, setMutStyle] = useState('balanced');   // mutation style
  const [mutAmount, setMutAmount] = useState(50);         // mutation amount %

  // Long/short durations + the pattern library (docs/SERPE_RECOVERY.md).
  const [lsMin, setLsMin] = useState(saved.number('lsMin', 1.5));
  const [lsMax, setLsMax] = useState(saved.number('lsMax', 1.5));
  const [lsDepth, setLsDepth] = useState(saved.number('lsDepth', 0));
  // Microtiming (Keil participatory discrepancies): push/pull around the beat.
  const [pdDepth, setPdDepth] = useState(saved.number('pdDepth', 0));
  const [pdSeed, setPdSeed] = useState(1);
  // Tap it in (tap-panel.js): the feel captured from the musicker's own taps,
  // tied to the exact pattern it was tapped on. null until something is tapped.
  const [tapFeel, setTapFeel] = useState(null);
  const [pdCycle, setPdCycle] = useState(0);   // bumped each cycle so passes differ
  useEffect(() => { saved.set('lsMin', lsMin); saved.set('lsMax', lsMax); saved.set('lsDepth', lsDepth);
                    saved.set('pdDepth', pdDepth); },
            [lsMin, lsMax, lsDepth, pdDepth]);

  const [accVel, setAccVel] = useState(112);
  const [unaccVel, setUnaccVel] = useState(72);
  const [accPitch, setAccPitch] = useState(0);
  const [midiNote, setMidiNote] = useState(38);
  const [midiChan, setMidiChan] = useState(1);
  // ── Standalone MIDI I/O (webapp runtime only; the plugin uses C++ MIDI) ──
  const [midiPorts, setMidiPorts] = useState({ inputs: [], outputs: [] });
  const [midiInId, setMidiInId]   = useState(() => saved.get('midiIn', ''));
  const [midiOutId, setMidiOutId] = useState(() => saved.get('midiOut', ''));
  const [midiErr, setMidiErr]     = useState('');

  const [progOff, setProgOff] = useState(1);
  const [progLeng, setProgLeng] = useState(false);
  const [cycle, setCycle] = useState(0);
  // Notation-driven progression (`E(1,8)>8`, `E(3,8)%2`, `E(3,8)*3`) as opposed
  // to the slider-driven one below. The webapp had NEITHER until 2026-08-01:
  // parseUPI is the single-body parser and rejects every progressive form, so
  // standalone answered "Unrecognised" for notation the plugin plays. In the
  // plugin the string goes straight to C++ (engine-authoritative, INTENT D3),
  // which is why this only ever bit outside a host.
  const progNotationRef = useRef(null);   // { desc, index } or null
  const baseRef = useRef(null);
  const lenRef = useRef(null);   // accumulating pattern for progressive lengthening

  const [scenes, setScenes] = useState(() => new Array(8).fill(null));
  const [activeScene, setActiveScene] = useState(-1);

  const [lib, setLib]   = useState(() => saved.json('library', []));
  const [hist, setHist] = useState(() => saved.json('history', []));
  const [waOn, setWaOn] = useState(true), [waVol, setWaVol] = useState(0.7);
  const [hostSync, setHostSync] = useState(false);
  const [hostInfo, setHostInfo] = useState(null);  // { bpm, playing } from C++

  const a = useMemo(() => analyse(steps), [steps]);
  const sync = useMemo(() => analyzeSyncopation(steps, steps.length), [steps]);
  const accents = useMemo(() => engineAccents || applyAccents(steps, accentPattern, accentOffset),
    [steps, accentPattern, accentOffset, engineAccents]);
  // Round-trippable pattern notation: hex + step count for ≤64 steps; binary
  // beyond that (the C++ hex/decimal parse is 64-bit, so longer patterns — e.g.
  // progressive lengthening — would lose their high onsets as trailing zeros).
  const patternUPI = (s) => s.length > 64
    ? 'b' + s.map(x => (x ? 1 : 0)).join('')
    : `${analyse(s).hex}:${s.length}`;

  // live mirror for the audio loop (avoids stale closures)
  // ── Poly lanes (docs/SERPE_POLY.md; the C++ engine plays them too now —
  // SERPE_POLY §8 milestone 2). `poly` is the parsed PolyResult when the UPI
  // field holds `/`-separated lanes, else null (mono mode, everything as
  // before). Routing lives in UI state per the design note: the notation
  // says WHEN, this rack says WHAT.
  const [poly, setPoly] = useState(null);
  const [polyUi, setPolyUi] = useState(() => saved.json('polyUi', {}));
  // Playback lock (user call, 2026-07-18): 'cycle' = POLYRHYTHM, the default —
  // every lane spans the SAME cycle, so 15 against 16 is a true cross-rhythm
  // (steps of different sizes). 'step' = POLYMETER — equal step sizes, lanes
  // drift and realign at the lcm. The first lane defines the cycle length.
  const [polyLock, setPolyLock] = useState(() => saved.get('polyLock', 'cycle'));
  // Lane VISUALIZATION mode (KT item 9): 'rows' (default, stacked strips) or
  // 'circle' (nested rings — see PolyLanesPanel). Works under either timing
  // lock; no fallback needed (v2 dropped the earlier cycle-lock-only gate).
  const [polyView, setPolyView] = useState(() => saved.get('polyView', 'rows'));
  // Per-lane playheads (each lane cycles its own length at its own rate). In
  // the plugin these come from the C++ engine (the 'polyState' bridge event,
  // real playback); in the webapp the JS scheduler (polyPlayStart) drives them.
  const [lanePh, setLanePh] = useState([]);
  // Plugin-only: what the C++ engine says each lane is ACTUALLY sounding —
  // rotated by its progressive offset, grown by its lengthening, and resolved
  // to the scene that lane is on. The panel used to draw from the JS parse of
  // the typed text, so a lane with a `|` chain displayed its first scene
  // forever while the engine cycled behind it (Alex, 2026-07-29). The webapp's
  // own scheduler below still uses the JS parse — it IS the engine there.
  const [engineLanes, setEngineLanes] = useState(null);
  // ── Plugin-only: lane note/channel/mute mirror the automatable APVTS
  // params (laneNote0-5/laneChannel0-5/laneMute0-5), not local-only state —
  // a host can automate them, and a saved session recalls them. Index-keyed
  // (a lane's C++ param slot is its position, not its label). polyUi (above)
  // stays the webapp's label-keyed, localStorage-persisted routing.
  const [hostLaneParams, setHostLaneParams] = useState(() => Array.from({ length: 6 }, () => ({})));
  const [polyLagMs, setPolyLagMs] = useState(60);
  // The engine's lane patterns win for DISPLAY when the plugin is reporting
  // them; the parsed lane keeps its label, offset and routing. Falls back to
  // the JS parse in the webapp, or before the first polyState arrives.
  const displayPoly = useMemo(() => {
    if (!poly) return poly;
    // STANDALONE: no engine to report lane state, so derive it here. Each lane
    // resolves its own progression at the shared trigger ordinal.
    //
    // polyLaneAt is pure in that index, so replaying the same number always
    // gives the same pattern and the chip below can show the number it was
    // derived from rather than a tally kept beside it.
    //
    // True of `*N` too, but only since 2026-08-02: lengthening appended
    // Math.random material, so this comment was wrong when it was first
    // written — the same trigger re-rolled on every recompute and useMemo was
    // the only thing hiding it. The generated material is now seeded from the
    // base pattern, and progressive.test.js pins both the reproducibility and
    // the fact that each trigger EXTENDS the last instead of rewriting it.
    if (!engineLanes || !Array.isArray(engineLanes.patterns)) {
      if (!poly.lanes.some((l) => l.progressive)) return poly;
      return {
        ...poly,
        lanes: poly.lanes.map((lane) => (lane.progressive
          ? { ...lane, steps: polyLaneAt(lane, polyTrig), triggerIndex: polyTrig }
          : { ...lane, triggerIndex: polyTrig })),
      };
    }
    return {
      ...poly,
      lanes: poly.lanes.map((lane, i) => {
        const bits = engineLanes.patterns[i];
        if (typeof bits !== 'string' || bits.length === 0) return lane;
        const si = engineLanes.sceneIndices[i] ?? 0;
        const sc = engineLanes.sceneCounts[i] ?? 1;
        const steps = Array.from(bits, (c) => c === '1');
        return {
          ...lane,
          steps,
          // Accents came from the parsed scene; a lengthened lane is longer
          // than they are, and an absent entry just reads as unaccented.
          accents: lane.accents ?? [],
          sceneIndex: si,
          sceneCount: sc,
          triggerIndex: engineLanes.triggers?.[i] ?? 0,
          // Label the scene actually sounding, with its position in the chain.
          // Showing the first scene's text forever was half of what looked
          // like a frozen display (Alex, 2026-07-29).
          parsedLabel: sc > 1 && Array.isArray(lane.scenes) && lane.scenes[si]
            ? `${lane.scenes[si]}  (${si + 1}/${sc})`
            : lane.parsedLabel,
        };
      }),
    };
  }, [poly, engineLanes, polyTrig]);

  const setLaneUi = (label, i, patch) => {
    if (cfg.host && juceAvailable()) {
      setHostLaneParams(prev => {
        const next = prev.slice();
        next[i] = { ...next[i], ...patch, ...('chan' in patch && { channel: patch.chan }) };
        return next;
      });
      if ('note' in patch) sendParamActual(`laneNote${i}`, patch.note);
      if ('chan' in patch) sendParamActual(`laneChannel${i}`, patch.chan);
      if ('mute' in patch) sendParamActual(`laneMute${i}`, patch.mute ? 1 : 0);
      return;
    }
    setPolyUi(u => {
      const next = { ...u, [label]: { ...u[label], ...patch } };
      saved.set('polyUi', next);
      return next;
    });
  };
  // Drumkit note maps: label → MIDI note. A kit sets the DEFAULTS; a lane's
  // own note input always wins. 'Chromatic C2' maps lanes 36, 37, 38… by index.
  const KITS = {
    'GM': { kick: 36, snare: 38, rim: 37, clap: 39, hat: 42, hihat: 42, openhat: 46,
            pedal: 44, tom: 45, tomhi: 50, crash: 49, ride: 51, cow: 56, clave: 75 },
    'Volca Beats': { kick: 36, snare: 38, tom: 43, tomhi: 50, hat: 42, hihat: 42,
                     openhat: 46, clap: 39, clave: 75, agogo: 67, crash: 49 },
    'Chromatic C2': null,
  };
  const [drumKit, setDrumKit] = useState(() => saved.get('drumKit', 'GM'));
  // In the plugin, a lane's routing is the automatable APVTS param
  // (hostLaneParams, synced via the bridge); the kit/polyUi chain below is
  // only the pre-first-snapshot default while that arrives.
  const laneNote = (lane, i) => (cfg.host ? hostLaneParams[i]?.note : undefined) ?? polyUi[lane.label]?.note
    ?? (KITS[drumKit] ? KITS[drumKit][lane.label.toLowerCase()] : undefined)
    ?? (KITS[drumKit] === null ? 36 + i : 60 + i * 2);
  const laneChan = (lane, i) => (cfg.host ? hostLaneParams[i]?.channel : undefined) ?? polyUi[lane.label]?.chan
    ?? (KITS[drumKit] && KITS[drumKit][lane.label.toLowerCase()] !== undefined ? 10 : midiChan);
  const laneMuted = (lane, i) => cfg.host ? !!hostLaneParams[i]?.mute : !!polyUi[lane.label]?.mute;
  // Advance-on-note-in is a SPECIAL CASE, not the default (user call: an IAC
  // echo or any incoming note shouldn't silently rotate the pattern).
  const [midiAdvance, setMidiAdvance] = useState(() => saved.flag('midiAdvance'));
  // Tap it in can take its taps from the MIDI input (web version). While on,
  // a note-on is a tap and nothing else: no pitch change, no advance.
  const [midiTaps, setMidiTaps] = useState(() => saved.flag('midiTaps'));
  const midiTapRef = useRef(null);
  // The suite's MIDI loop guard (engine/midi-guard.js): input from the port
  // Serpe plays to is dropped unless the musicker turns this on.
  const [hearOwnPort, setHearOwnPort] = useState(() => saved.flag('hearOwnPort'));
  const ownPort = runtime === 'webapp' && isOwnPort(midiInId, midiOutId, midiPorts);
  // Where the playing loop is: set at each start of a cycle by the scheduler
  // ({ start, cycleMs, n }, performance.now() timeline), null when stopped.
  // Tap it in reads it to place taps on the loop.
  const loopClock = useRef(null);
  // Keep (engine/keep.js): Serpe remembers the last two minutes of
  // what it played, the taps given to Tap it in and each pattern on stage, and
  // Keep turns any stretch of that into a take. In the plugin the C++ engine
  // remembers the notes it plays, and Keep asks it for them (keepNow below).
  const keepMem = useRef(keepMemory());
  const [keepReach, setKeepReach] = useState(() => (KEEP_REACHES.includes(saved.get('keepReach', '')) ? saved.get('keepReach', '') : 'since-change'));
  // Taps placed on that loop ({ n, cycleMs, phases }), shown as a lane on top
  // of the pattern while they are recorded; starts over when the loop's
  // length changes. loopX: the loop's own grid, or twice as fine.
  const [tapLoop, setTapLoop] = useState(null);
  const [tapLoopX, setTapLoopX] = useState(1);
  // One listening channel (1 by default, 0 = all), and one hit per moment:
  // a note copied onto every channel, or a chord, counts once.
  const [midiInChan, setMidiInChan] = useState(() => saved.number('midiInChan', 1));
  const hitGateRef = useRef({});
  const [multiChan, setMultiChan] = useState(false);   // the input sends each note on several channels

  const live = useRef({});
  // What is SOUNDING — see engine/sounding.js for why this is one named source
  // and not three fields assembled here. The scheduler below and the views
  // above both read it; nothing else builds its own idea of "the pattern".
  const sounding = soundingPattern({ steps, accents, poly, displayPoly });

  live.current = { ...sounding,
                   accentPattern, accText, editAccent, tempo, group, swing, waOn, waVol,
                   midiNote, accVel, unaccVel, accPitch, midiChan, midiInId, midiOutId,
                   polyUi, polyLock, drumKit, midiAdvance, pdDepth, pdSeed, pdCycle, tapFeel, ownPort, hearOwnPort, midiInChan };

  // Notes we've sent out recently, so we can drop their echo when the same port
  // is routed back into our input (e.g. IAC In == Out) — otherwise each output
  // note re-triggers an advance and the pattern "swirls".
  const sentEcho = useRef([]);

  // MIDI-in handler, refreshed each render so the once-registered listener never
  // sees stale state. Parity with the plugin: an incoming note sets the output
  // pitch and advances (next scene if any are filled, else the progressive).
  const onMidiNoteRef = useRef(() => {});
  onMidiNoteRef.current = (e) => {
    const L = live.current;
    // Loop guard: input from the port Serpe plays to (an IAC bus routed back,
    // one port of a device) is dropped, the suite's rule. With "hear the port
    // Serpe plays to" on, only the echo of each note Serpe just sent is.
    if (L.ownPort) {
      if (!L.hearOwnPort) return;
      if (takeEcho(sentEcho.current, e, performance.now())) return;
    }
    if (!onListenChannel(L.midiInChan, e.channel)) return;
    const gate = hitGate(hitGateRef.current, e, performance.now());
    if (gate.spread) setMultiChan(true);
    if (!gate.hit) return;
    // Tap it in is listening: the note is a tap, stamped on arrival (the
    // bridge's note events carry no timestamp). See tap-panel.js.
    if (midiTapRef.current) {
      const t = performance.now(), v = e.velocity;
      rememberTap(keepMem.current, { t, note: e.note, vel: Number.isFinite(v) ? Math.max(1, Math.round(v <= 1 ? v * 127 : v)) : undefined });
      midiTapRef.current(t); return;
    }
    setMidiNote(Math.max(0, Math.min(127, e.note)));
    // Advancing the pattern from a note-in is opt-in (Timing & output →
    // "advance on note-in") — the special case, not the default. Without the
    // gate, any routed-back note (IAC loops, monitoring) swirls the pattern.
    if (!L.midiAdvance) return;
    const filled = scenes.map((s, i) => (s ? i : -1)).filter(i => i >= 0);
    if (filled.length) { const c = filled.indexOf(activeScene); sceneClick(filled[(c + 1 + filled.length) % filled.length]); }
    else progAdvance();
  };

  // The {bits} prefix to carry the accent layer (field overrides inline).
  const accLayerPrefix = (L) => L.accText.trim() ? ''
    : (L.accentPattern && L.accentPattern.length ? `{${L.accentPattern.join('')}}` : '');

  // Tap a step (lane or circle node). Accent-edit mode toggles that onset's
  // accent and writes the whole accent layer back as an explicit length-K {bits}
  // pattern (so it persists + round-trips); otherwise it toggles the onset.
  // Both go through the UPI path so they work in browser and plugin. Reads refs
  // to stay correct from the mount-time closure render.js holds.
  const toggleStepAt = (i) => {
    const L = live.current;
    if (L.editAccent) {
      if (!L.steps[i]) return;                     // accents land only on onsets
      const acc = L.accents.slice(); acc[i] = acc[i] ? 0 : 1;
      const perOnset = [];
      for (let s = 0; s < L.steps.length; s++) if (L.steps[s]) perOnset.push(acc[s] ? 1 : 0);
      const prefix = perOnset.some((b) => b) ? `{${perOnset.join('')}}` : '';
      setUpiText(prefix + patternUPI(L.steps));
      if (juceAvailable()) sendToggleAccent(i);
      return;
    }
    const next = L.steps.slice(); next[i] = L.steps[i] ? 0 : 1;
    setUpiText(accLayerPrefix(L) + patternUPI(next));
  };

  // ── core: set a pattern from parsed UPI or generator ──
  // Clear all progressive state. Called by every action that REPLACES the
  // pattern (type, load, generate, one-shot transform/mutate/dilute, scene) so
  // no stale base/length/cycle leaks into the next progression. progAdvance is
  // the one action that does NOT call this — it deliberately continues.
  function resetProgressive() { baseRef.current = null; lenRef.current = null; progNotationRef.current = null; setCycle(0); }

  function applyPattern(p, { syncField = true } = {}) {
    setSteps(p.steps); setAccentPattern(p.accentPattern); setAccentOffset(0); setLabel(p.label);
    if (syncField && p.label) setUpiText(p.label);
    // An LS(…) suffix in the notation drives the Durations controls, so the
    // text field is a complete way to state a rhythm INCLUDING how it breathes
    // — not just which steps sound.
    if (p.longShort) {
      setLsMin(p.longShort.min); setLsMax(p.longShort.max); setLsDepth(p.longShort.depth);
    }
    if (p.microtiming) { setPdDepth(p.microtiming.depth); setPdSeed(p.microtiming.seed); }
  }

  // Tap it in: keep what's on stage and add the tap as one more poly lane.
  // The Accents field folds into lane 1 (poly lanes carry accents inline),
  // and the tempo stays: the existing pattern sets the clock.
  function addTapLane({ upi }) {
    const base = upiText.trim() ? fullUPI() : '';
    resetProgressive(); setAccText(''); setUpiText(appendLane(base, upi));
  }

  // The full engine string: the Accents field prepends as {…} unless the
  // pattern text already carries its own inline prefix (don't double up).
  function fullUPI(text = upiText, acc = accText) {
    const hasInline = /^\s*\{/.test(text);
    return (!hasInline && acc.trim()) ? `{${acc.trim()}}${text}` : text;
  }

  // Notation the C++ engine advances on re-send: scenes (a|b|c), progressive
  // transforms (pat>N), and progressive offset/lengthening (pat%N, pat+N, pat*N
  // with a numeric tail). Combinations (pat+pat) don't match — the tail isn't
  // numeric — and route to the engine as plain re-parses, same as Tick.
  const ENGINE_ADVANCE_RE = /[|>]|[%+*]\s*-?\d+\s*$/;

  function parseField(text = upiText, acc = accText) {
    // Poly lanes (top-level `/`): the C++ engine plays these too now
    // (SERPE_POLY.md §8 milestone 2) — send the raw text same as mono's
    // engine-authoritative path below. Accents are inline per lane ({…}
    // inside each lane); the Accents field is mono's, never merged in here.
    // Scenes ('|') come here too, even with no top-level '/'. parsePolyUPI
    // handles the one-lane case and returns the scene chain; the mono path
    // below uses the single-body parser, which rejects '|' outright — so
    // standalone answered "unrecognised" for notation the plugin plays, while
    // ENGINE_ADVANCE_RE above already listed '|' as engine notation. Same
    // one-line root cause fixed in `msuite upi` on 2026-08-01.
    //
    // FOR THE DESIGN PASS: a scene chain with no '/' now renders through the
    // POLY panel as a single lane. That is correct but not obviously right —
    // see docs/archive/DESIGN_BRIEF.md §3.1.
    if (splitLanes(text).length > 1 || text.includes('|')) {
      saved.set('upi', text);
      const pp = parsePolyUPI(text, { n: steps.length || 16 });
      // Mid-edit errors KEEP the last good poly (same contract as mono, which
      // keeps its last good steps) — typing never blanks a playing pattern.
      if (pp.ok) {
        // A different poly string starts its chains over; re-submitting the
        // SAME one advances, matching Enter's meaning in the plugin.
        setPolyTrig((t) => (poly && formatPolyUPI(poly) === formatPolyUPI(pp) ? t + 1 : 1));
        setPoly(pp); setParseErr(null);
      }
      else setParseErr(pp.error || 'unrecognised poly');
      // Plugin: send raw, don't gate on the JS parse succeeding — the C++
      // engine is authoritative and has its own fallback for a bad string
      // (same reasoning as the mono host branch just below).
      if (cfg.host && juceAvailable()) sendUPI(text);
      return;
    }
    const full = fullUPI(text, acc);
    saved.set('upi', text);
    if (cfg.host && juceAvailable()) {
      // Plugin: the C++ engine is authoritative — send raw (don't gate on the JS
      // subset parser) so Morse / > / progressive / combinations all reach it;
      // the display comes back via engineState. Use the JS parse only as a soft
      // hint (it may not understand engine-only notation).
      sendUPI(full);
      setParseErr(null);
      // No '/' in this string, so we have just left poly. Retire the lanes
      // here as well as in the standalone branch below: this branch returns
      // early, so without it the plugin kept the old poly panel on screen
      // over a pattern that is now mono.
      if (poly) setPoly(null);
      return;
    }
    const p = parseUPI(full, { n: steps.length || 16 });
    if (p.ok) {
      progNotationRef.current = null;
      setParseErr(null); applyPattern(p, { syncField: false }); if (poly) setPoly(null);
      return;
    }
    // Progressive notation denotes a pattern PER TRIGGER, so the pure parser has
    // nothing single to return and refuses. Show trigger 1 — the bare base
    // (INTENT D6) — and let Advance step it, which is what the engine does.
    const desc = parseProgressive(full);
    // Re-submitting the SAME progressive string ADVANCES it — that is what
    // Enter does in the plugin (the string is re-sent and the engine steps),
    // and the webapp has to match or Enter would silently restart a chain the
    // user is playing. A DIFFERENT string starts over at the base.
    const prev = progNotationRef.current;
    const same = prev && desc && prev.desc.source === desc.source;
    const index = same ? prev.index + 1 : 1;
    const first = desc && progressiveAt(desc, index, {
      parseBase: (str) => { const r = parseUPI(str, { n: steps.length || 16 }); return r.ok ? { steps: r.steps } : null; },
    });
    if (first && !first.error) {
      progNotationRef.current = { desc, index };
      setCycle(index - 1);
      setParseErr(null);
      setSteps(first.steps);
      setLabel(desc.source);
      if (poly) setPoly(null);
      return;
    }
    progNotationRef.current = null;
    setParseErr(p.error || 'unrecognised');
  }

  // parse whenever the text/accents change (debounced-ish via React batching)
  useEffect(() => { parseField(); /* eslint-disable-next-line */ }, [upiText, accText]);

  // Keep remembers each pattern that goes on stage (typed, generated, tapped
  // in, a scene, a progressive step), with the tempo and feel it played at.
  useEffect(() => {
    if (parseErr) return;
    const upi = (poly ? upiText : fullUPI()).trim();
    if (!upi) return;
    rememberPattern(keepMem.current, { t: performance.now(), upi, label: poly ? upi : (label || upi), tempo, group, swing });
    // eslint-disable-next-line
  }, [upiText, accText, parseErr, label, poly, polyTrig, steps, tempo, group, swing]);

  // record settled (valid) patterns in history — debounced so mid-typing
  // keystrokes don't pile up; dedups and caps at 16.
  const histTimer = useRef(null);
  useEffect(() => {
    const u = upiText.trim();
    if (parseErr || !u) return;
    clearTimeout(histTimer.current);
    histTimer.current = setTimeout(() => {
      setHist(prev => { const next = [u, ...prev.filter(x => x !== u)].slice(0, 16); saved.set('history', next); return next; });
    }, 700);
    return () => clearTimeout(histTimer.current);
  }, [upiText, parseErr]);

  // The accent layer to carry onto a new pattern. If it lives in the Accents
  // field, parseField prepends it (return ''); if it was typed inline in the UPI
  // field, re-attach it as a {…} prefix so it survives the change either way.
  function accentPrefix() {
    if (accText.trim()) return '';
    return (accentPattern && accentPattern.length) ? `{${accentPattern.join('')}}` : '';
  }

  // ── generators ──
  function generate() {
    resetProgressive();
    // Funk is stochastic (no notation) — write the explicit steps. Others write
    // their UPI label so the engine regenerates them.
    if (genType === 'F') {
      const s = funkyEuclidean(genN, { hits: genK, rotation: genRot, funkiness: funkiness / 100 });
      setUpiText(accentPrefix() + patternUPI(s));
      return;
    }
    let lbl;
    if (genType === 'E') lbl = `E(${genK},${genN}${genRot ? ',' + genRot : ''})`;
    else if (genType === 'P') lbl = `P(${genK},${genRot},${genN})`;
    else if (genType === 'R') lbl = `R(${genK},${genN})`;
    else lbl = `${genType}(${genK},${genN})`;
    setUpiText(accentPrefix() + lbl);   // keep the accent layer across pattern changes
  }

  // ── transforms ──
  function applyTransform(fn) {
    if (poly) return;     // poly slice 1: transforms are mono-only (SERPE_POLY.md §4)
    resetProgressive();   // a one-shot transform starts a fresh pattern
    // Re-attach the accent layer to the new pattern; parseField applies it and
    // sends the UPI — so accents survive transforms (inline or from the field).
    setUpiText(accentPrefix() + patternUPI(fn(steps.slice())));
  }
  const TX = {
    rotl: s => rotate(s, -1),
    rotr: s => rotate(s, 1),
    comp: complement,                  // swap onsets and rests (the webapp's "invert")
    retro: s => s.slice().reverse(),   // retrograde — reverse the step order
  };
  // Mutate: move each onset by the selected style/amount (keeps onset count).
  // amount is 0..1; defaults to the UI's mutAmount (also used by the control plane).
  function applyMutate(amount = mutAmount / 100) {
    if (poly) return;     // mono-only in poly slice 1
    resetProgressive();
    const r = mutatePattern(steps.slice(), amount, { mutationStyle: mutStyle });
    setUpiText(accentPrefix() + patternUPI(r.mutated.map(Number)));
  }
  // Resize to n steps, keeping the onset count (re-spaced Euclidean) — the
  // control plane's `steps` param. Predictable: same hits, new grid.
  function applyResize(n) {
    if (poly) return;     // mono-only in poly slice 1
    const target = Math.max(1, Math.min(128, Math.round(n)));
    if (target === steps.length) return;
    resetProgressive();
    setUpiText(patternUPI(euclid(Math.max(1, Math.min(target, onsetCount(steps))), target)));
  }
  // Dilute (−1 onset) / concentrate (+1) using the selected weighting — Euclid,
  // Dilcue, Barlow and Wolrab are all *modes* that change onset count (as in the
  // original engine), not fixed-count regenerators.
  function applyDilCon(delta) {
    const n = steps.length, k = onsetCount(steps);
    const target = Math.max(1, Math.min(n, k + delta));
    if (target === k) return;
    resetProgressive();
    let next;
    if (dilMode === 'barlow')      next = barlowTransform(steps.slice(), target, false);
    else if (dilMode === 'wolrab') next = barlowTransform(steps.slice(), target, true);
    else if (dilMode === 'euclid') next = euclid(target, n);                 // even spacing
    else                           next = complement(euclid(n - target, n)); // dilcue: anti-even
    setUpiText(accentPrefix() + patternUPI(next));
  }

  // ── control plane: keyboard shortcuts + incoming messages (control.js) ──
  // Serpe's actions, exposed to the plane. Kept in a ref so the keyboard/bus
  // listeners always see the current handlers (no stale closures across renders).
  const ctlApi = useRef({});
  ctlApi.current = {
    rotate: (by) => applyTransform((s) => rotate(s, by)),
    invert: () => applyTransform(invert),
    complement: () => applyTransform(complement),
    mutate: (amount) => applyMutate(amount),
    setTempo, setSwing, setSteps: applyResize,
    setPattern: (s) => applyTransform(() => s),
  };
  useEffect(() => connectSerpe({ getApi: () => ctlApi.current, manifests: [serpeManifest] }), []);

  // ── progressive ──
  // Each step evolves the base rhythm and re-attaches the accent layer (via
  // accentPrefix, inline or field), so accents survive progressive offset AND
  // lengthening — parseField re-applies them, onset-indexed, to the new pattern.
  function progAdvance() {
    // Poly lanes advance too. This used to return early ("mono-only in poly
    // slice 1"), so Advance did nothing at all for a poly pattern while
    // working for the same notation on one lane — reported 2026-08-01.
    //
    // One shared ordinal, applied per lane: every trigger advances EVERY
    // lane's own chain by one, and each lane derives its own pattern from it
    // (INTENT D5 — lanes are independent in what they do per trigger, not in
    // how often they are triggered). polyLaneAt is a pure function of that
    // index, so this cannot drift the way an accumulated pattern can.
    if (poly) {
      if (!poly.lanes.some((l) => l.progressive)) return;   // nothing to advance
      if (cfg.host && juceAvailable()) { sendUPI(fullUPI()); return; }  // engine owns it
      setPolyTrig((t) => t + 1);
      return;
    }
    // Plugin + engine notation in the field (scenes / >N / %N / *N): the C++
    // engine owns progression — re-send the same string to advance (the exact
    // semantics of Tick and MIDI-in). The local rotate below stays for the
    // slider-driven progression and for the webapp.
    if (cfg.host && juceAvailable() && ENGINE_ADVANCE_RE.test(upiText)) {
      setCycle(c => c + 1);          // display hint; the engine holds the truth
      sendUPI(fullUPI());
      return;
    }
    // Notation-driven progression wins over the slider: the field says what to
    // do, and progressiveAt is a pure function of the trigger index, so this
    // cannot drift the way an accumulated pattern can.
    if (progNotationRef.current) {
      const g = progNotationRef.current;
      const n = g.index + 1;
      const r = progressiveAt(g.desc, n, {
        parseBase: (str) => { const q = parseUPI(str, { n: steps.length || 16 }); return q.ok ? { steps: q.steps } : null; },
      });
      if (r && !r.error) {
        g.index = n;
        setCycle(n - 1);
        setSteps(r.steps);
        return;
      }
    }
    if (!baseRef.current) baseRef.current = { steps: steps.slice() };
    const c = cycle + 1; setCycle(c);
    let next;
    if (progLeng) {
      // Lengthening = APPEND bell-curve random steps to the accumulating pattern
      // (the base is preserved; the pattern grows), matching the C++ engine's
      // advanceProgressiveLengthening — NOT a fresh Euclidean. The offset slider
      // sets how many steps are added per cycle (≥1, so it works at offset 0).
      const cur = lenRef.current || baseRef.current.steps.slice();
      next = cur.concat(bellCurveRandomSteps(Math.max(1, Math.abs(progOff))));
      lenRef.current = next.slice();
    } else {
      next = rotate(baseRef.current.steps, progOff * c);
    }
    setUpiText(accentPrefix() + patternUPI(next));
  }
  function progReset() {
    setCycle(0);
    lenRef.current = null;
    if (baseRef.current) setUpiText(accentPrefix() + patternUPI(baseRef.current.steps));
    baseRef.current = null;
  }

  // ── scenes ──
  // A scene keeps the pattern as text, and brings the text back: lanes, accents and progressions come with it. Text
  // that would read differently next time (a random pattern, or one whose length came from what was on stage) is kept
  // as its steps.
  function sceneText() {
    if (poly) return upiText.trim();
    const text = fullUPI().trim();
    return /^(\{[^}]*\})?[EBWD]\(\d+,\d+(,-?\d+)?\)$/i.test(text) || parseProgressive(text) ? text : `${accents.some(Boolean) ? `{${(accentPattern || []).join('')}}` : ''}${patternUPI(steps)}`;
  }
  function sceneClick(i) {
    if (scenes[i]) loadPattern(scenes[i].upi);
    else { const upi = sceneText(); setScenes((prev) => prev.map((sc, k) => (k === i ? { upi } : sc))); }
    setActiveScene(i);
  }
  function sceneClear(i) { setScenes(prev => { const n = prev.slice(); n[i] = null; return n; }); if (activeScene === i) setActiveScene(-1); }
  // A long-press clears a slot. The hold lives in a ref, not in the render's closure: playback re-renders many
  // times a second, and a fresh closure could neither cancel the timer on release (so a plain tap while playing
  // cleared the slot) nor know a long-press had just fired (so the click that follows saved the pattern straight
  // back into the slot it had cleared).
  const sceneHold = useRef({ timer: 0, fired: -1 });
  function sceneHoldStart(i) {
    clearTimeout(sceneHold.current.timer);
    sceneHold.current.fired = -1;
    sceneHold.current.timer = setTimeout(() => { sceneHold.current.fired = i; sceneClear(i); }, 600);
  }
  function sceneHoldEnd() { clearTimeout(sceneHold.current.timer); }
  function sceneTap(i) {
    if (sceneHold.current.fired === i) { sceneHold.current.fired = -1; return; }   // the long-press already acted
    sceneClick(i);
  }

  // ── transport (Web Audio in standalone; host drives the plugin) ──
  const audioCtx = useRef(null), timer = useRef(null);
  function click(accent) {
    const L = live.current;
    if (!cfg.web || !L.waOn || !audioCtx.current) return;  // Web Audio is webapp-only
    const t = audioCtx.current.currentTime;
    const o = audioCtx.current.createOscillator(), g = audioCtx.current.createGain();
    o.frequency.value = accent ? 1320 : 880; g.gain.value = 0.0001;
    o.connect(g); g.connect(audioCtx.current.destination);
    const v = L.waVol * (accent ? 1 : 0.55);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    o.start(t); o.stop(t + 0.1);
  }
  // MIDI out (standalone): play the onset on the selected output. Accents take
  // the accent velocity and pitch offset, matching the plugin's engine.
  function midiHit(accent, idx) {
    const L = live.current;
    if (!L.midiOutId) return;
    const note = Math.max(0, Math.min(127, L.midiNote + (accent ? L.accPitch : 0)));
    sendMidiNoteOn(note, accent ? L.accVel : L.unaccVel, L.midiChan);
    if (L.ownPort) sentEcho.current.push({ n: note, c: L.midiChan, t: performance.now() });
    setTimeout(() => sendMidiNoteOff(note, L.midiChan), Math.max(30, stepDur(idx) * 0.9));
  }
  // How much later than the scheduler's tick a click is heard: the audio
  // output's own latency, when Serpe's click is what the musicker hears.
  function heardLatencyMs() {
    const ac = audioCtx.current;
    if (!live.current.waOn || !ac) return 0;
    return ((ac.outputLatency || 0) + (ac.baseLatency || 0)) * 1000;
  }
  function stepDur(idx) {
    const L = live.current; const grp = L.group || 4;
    const base = (60 / L.tempo) / grp; const s = L.swing / 100 * 0.5;
    // A tapped feel (Tap it in) already holds whatever swing the musicker
    // played, so it replaces both swing and the push/pull walk while the
    // tapped pattern is on stage. Same differenced-displacement scales as the
    // walk, so the cycle keeps its length.
    const tf = tapFeelScales(L.tapFeel, L.steps);
    if (tf) return base * 1000 * (tf[idx % tf.length] ?? 1);
    let ms = (s <= 0) ? base * 1000 : base * (idx % 2 === 0 ? 1 + s : 1 - s) * 1000;
    // Microtiming rides ON TOP of swing: swing is a fixed, repeating subdivision;
    // push/pull is a correlated walk that differs per cycle. Applied as a scale
    // on this step's length, and because the scales are differenced from
    // per-onset displacements the cycle still lasts exactly as long as it did.
    if (L.pdDepth > 0 && L.steps && L.steps.length) {
      const sc = pdScales(L.steps, L.pdDepth, L.pdSeed, L.pdCycle);
      ms *= sc[idx % sc.length] ?? 1;
    }
    return ms;
  }
  // Memoised per (pattern, depth, seed, cycle) — recomputing a whole cycle's
  // walk on every step would be wasteful and, worse, non-deterministic in feel.
  const pdCache = useRef({ key: null, scales: null });
  function pdScales(stepsArr, depth, seed, cycle) {
    const key = stepsArr.join('') + '|' + depth + '|' + seed + '|' + cycle;
    if (pdCache.current.key !== key) {
      const sh = microtiming(stepsArr.map(Boolean), { depth, seed, pass: cycle });
      pdCache.current = { key, scales: timingScales(sh) };
    }
    return pdCache.current.scales;
  }
  // ── Poly playback: PER-LANE clocks (SERPE_POLY.md, playback semantics
  // decided 2026-07-18 after field testing). Default 'cycle' lock is
  // POLYRHYTHM: every lane spans the same cycle (the first lane's natural
  // length at the base step rate), so 15 against 16 is a steady cross-rhythm.
  // 'step' lock is POLYMETER: equal step sizes, lanes drift and realign.
  // Every hit is scheduled POLY_LAG ms out so a negative Keil offset (a push)
  // can genuinely sound EARLY relative to the grid — you can't play in the
  // past, but you can delay the whole band a constant everyone shares.
  const POLY_LAG_MS = 60;
  const POLY_FREQS = [220, 880, 1760, 440, 1320, 660, 2200, 330]; // audibly distinct lanes
  const laneTimers = useRef([]);
  function polyClick(laneIdx, accent) {
    const L = live.current;
    if (!cfg.web || !L.waOn || !audioCtx.current) return;
    const t = audioCtx.current.currentTime;
    const o = audioCtx.current.createOscillator(), g = audioCtx.current.createGain();
    o.frequency.value = POLY_FREQS[laneIdx % POLY_FREQS.length] * (accent ? 1.5 : 1);
    g.gain.value = 0.0001;
    o.connect(g); g.connect(audioCtx.current.destination);
    const v = L.waVol * (accent ? 1 : 0.55);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    o.start(t); o.stop(t + 0.1);
  }
  // Math lives in engine/poly-clock.js (pulled out and unit-tested with
  // coprime step counts — 8-vs-16-style fixtures realign too fast to prove
  // anything about the two lock modes actually differing). These wrappers
  // just adapt the pure functions to the live React state.
  function laneOffsetMs(lane) { return computeLaneOffsetMs(lane, live.current.tempo); }
  function laneStepMs(lane) {
    const L = live.current;
    return computeLaneStepMs({
      lane,
      refSteps: L.poly ? L.poly.lanes[0].steps.length : undefined,
      polyLock: (!L.poly || L.polyLock === 'step') ? 'step' : 'cycle',
      tempo: L.tempo, group: L.group,
    });
  }
  // Per-lane microtiming. Each lane carries its OWN PD(…) — the point of poly
  // being that one lane can push while another stays straight — so the scales
  // are cached per (lane, depth, seed, cycle) rather than globally.
  const laneCycles = useRef([]);
  const lanePhRef = useRef([]);
  const lanePdCache = useRef([]);
  function laneStepMsAt(lane, li, idx) {
    const base = laneStepMs(lane);
    const pd = lane.microtiming;
    if (!pd || !(pd.depth > 0) || !lane.steps || !lane.steps.length) return base;
    const cycle = laneCycles.current[li] || 0;
    const key = lane.steps.join('') + '|' + pd.depth + '|' + pd.seed + '|' + cycle;
    const slot = lanePdCache.current[li];
    if (!slot || slot.key !== key) {
      const sh = microtiming(lane.steps.map(Boolean), { depth: pd.depth, seed: pd.seed, pass: cycle });
      lanePdCache.current[li] = { key, scales: timingScales(sh) };
    }
    const sc = lanePdCache.current[li].scales;
    return base * (sc[idx % sc.length] ?? 1);
  }

  function polyHit(lane, laneIdx, accent) {
    const L = live.current;
    const ui = L.polyUi[lane.label] || {};
    if (ui.mute) return;
    const delay = Math.max(0, POLY_LAG_MS + laneOffsetMs(lane));
    setTimeout(() => {
      polyClick(laneIdx, accent);
      rememberHit(keepMem.current, { t: performance.now(), lane: laneIdx, name: lane.label || `Lane ${laneIdx + 1}`, accent,
        note: Math.max(0, Math.min(127, ui.note ?? laneNote(lane, laneIdx))), ch: ui.chan ?? laneChan(lane, laneIdx),
        vel: accent ? L.accVel : L.unaccVel, ms: Math.max(30, laneStepMs(lane) * 0.9) });
      if (L.midiOutId) {
        const note = Math.max(0, Math.min(127, ui.note ?? laneNote(lane, laneIdx)));
        const chan = ui.chan ?? laneChan(lane, laneIdx);
        sendMidiNoteOn(note, accent ? L.accVel : L.unaccVel, chan);
        // Echo guard, same as mono's midiHit: register what we sent so an
        // IAC-style In==Out routing doesn't feed our own hits back as input
        // (which would swirl the pattern one rotation per hit).
        if (L.ownPort) sentEcho.current.push({ n: note, c: chan, t: performance.now() });
        setTimeout(() => sendMidiNoteOff(note, chan), Math.max(30, laneStepMs(lane) * 0.9));
      }
    }, delay);
  }
  // Each lane ticks on its own clock; refs keep the closures fresh across
  // renders (the timer chain calls whatever the LATEST render defined).
  const laneTickRef = useRef(() => {});
  laneTickRef.current = (li) => {
    const L = live.current;
    if (!L.poly || !L.poly.lanes[li]) return;
    const lane = L.poly.lanes[li];
    // The phase advance is tracked in a REF, not read out of the state updater:
    // a functional setState may run after this function returns (and twice in
    // StrictMode), so anything the scheduler needs synchronously — like the
    // next step's microtiming — has to be computed here, not in there.
    const len = lane.steps.length || 1;
    const next = ((lanePhRef.current[li] ?? -1) + 1) % len;
    lanePhRef.current[li] = next;
    // Lane 1 is the loop (cycle lock). Its hits sound POLY_LAG_MS plus its
    // own offset after this tick, so that is where the 1 is heard.
    if (next === 0 && li === 0) loopClock.current = { start: performance.now() + POLY_LAG_MS + laneOffsetMs(lane) + heardLatencyMs(),
                                                      cycleMs: laneStepMs(lane) * len, n: len };
    if (next === 0) {
      const seen = laneCycles.current[li] || 0;
      // seen === 0 is this lane's FIRST arrival at step 0, i.e. the start of
      // cycle 1, not a boundary — advancing there would skip the layer's first
      // entry. Only cycles actually completed count.
      const pat = lane.accentPattern;
      if (seen > 0 && pat && pat.length) {
        const k = lane.steps.reduce((a, st) => a + (st ? 1 : 0), 0);
        const off = ((laneAccOffRef.current[li] || 0) + k) % pat.length;
        laneAccOffRef.current[li] = off;
        setLaneAccOff(prev => { const cur = prev.slice(); cur[li] = off; return cur; });
      }
      laneCycles.current[li] = (seen + 1) % 1024;
    }
    if (lane.steps[next]) {
      // Precessed, not the frozen first-cycle projection.
      const pat = lane.accentPattern;
      const accented = pat && pat.length
        ? !!pat[(onsetIndexAt(lane.steps, next) + (laneAccOffRef.current[li] || 0)) % pat.length]
        : !!lane.accents[next];
      polyHit(lane, li, accented);
    }
    setLanePh(ph => { const cur = ph.slice(); cur[li] = next; return cur; });
    laneTimers.current[li] = setTimeout(() => laneTickRef.current(li), laneStepMsAt(lane, li, next));
  };
  function polyPlayStart() {
    // A fresh run starts every lane's accent layer at its first entry.
    laneAccOffRef.current = [];
    setLaneAccOff([]);
    laneTimers.current.forEach(clearTimeout);
    laneTimers.current = [];
    setLanePh(live.current.poly.lanes.map(() => -1));
    laneCycles.current = live.current.poly.lanes.map(() => 0);
    lanePhRef.current = live.current.poly.lanes.map(() => -1);
    lanePdCache.current = [];
    live.current.poly.lanes.forEach((_, li) => { laneTimers.current[li] = setTimeout(() => laneTickRef.current(li), 0); });
  }
  function polyStopTimers() {
    laneTimers.current.forEach(clearTimeout);
    laneTimers.current = [];
  }
  function tick() {
    setPlayhead(ph => {
      const L = live.current;
      const n = L.steps.length || 1;
      const next = (ph + 1) % n;
      if (next === 0) {
        setPdCycle(c => (c + 1) % 1024);   // a new walk each cycle
        loopClock.current = { start: performance.now() + heardLatencyMs(), cycleMs: n * (60 / L.tempo) / (L.group || 4) * 1000, n };
      }
      // at the cycle boundary, advance the accent phase by this cycle's onset
      // count so the displayed accents precess like the engine's onset counter
      if (next === 0 && L.accentPattern && L.accentPattern.length) {
        const k = L.steps.reduce((acc, s) => acc + (s ? 1 : 0), 0);
        setAccentOffset(o => (o + k) % L.accentPattern.length);
      }
      if (L.steps[next]) {
        const acc = !!L.accents[next]; click(acc); midiHit(acc, next);
        rememberHit(keepMem.current, { t: performance.now(), lane: 0, name: 'Pattern', accent: acc, ms: Math.max(30, stepDur(next) * 0.9),
          note: Math.max(0, Math.min(127, L.midiNote + (acc ? L.accPitch : 0))), ch: L.midiChan, vel: acc ? L.accVel : L.unaccVel });
      }
      timer.current = setTimeout(tick, stepDur(next));
      return next;
    });
  }
  function play() {
    if (cfg.host) {                       // plugin: drive the C++ internal sequencer
      const next = !playing; setPlaying(next); sendPlaying(next);
      return;
    }
    if (playing) { pause(); return; }     // webapp: Web Audio transport
    if (!audioCtx.current) { try { audioCtx.current = new (window.AudioContext || window.webkitAudioContext)(); } catch {} }
    if (audioCtx.current && audioCtx.current.state === 'suspended') audioCtx.current.resume();
    setPlaying(true);
    rememberPlay(keepMem.current, performance.now());
    if (live.current.poly) polyPlayStart();
    else timer.current = setTimeout(tick, stepDur(0));
  }
  function pause() {
    setPlaying(false); clearTimeout(timer.current); polyStopTimers(); loopClock.current = null;
    const L = live.current;
    if (L.midiOutId) {
      allMidiNotesOff(L.midiChan);
      // Poly lanes may route to their own channels — silence each one.
      if (L.poly) L.poly.lanes.forEach((lane, i) => allMidiNotesOff(laneChan(lane, i)));
    }
  }
  // Keep: the stretch of memory asked for becomes a take (engine/keep.js). A
  // page can't write in ~/Music/MTILT or the suite library folder, so it
  // hands over one zip with both parts, as Twirl's Keep does.
  // In the plugin the C++ engine plays the notes, so it remembers them: Keep
  // asks for them, builds the same take from them (engine/keep-host.js), and
  // hands the files back to be written in Music/MTILT/Takes/Serpe and the
  // suite library, which a plugin can do and a page can't.
  function makeTake(mem, now) {
    const barMs = 4 * 60000 / (live.current.tempo || 120);
    const w = keepWindow(keepReach, mem, now, barMs);
    const count = saved.number('keepCount', 0) + 1;
    const newId = () => (crypto.randomUUID ? crypto.randomUUID() : `serpe-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`);
    const k = w && keepTake({ mem, w, when: new Date(), reach: keepReach, count, id: newId,
      describe: (u) => ({ family: upiFamily(u), ...patternFacets(u) }) });
    if (!k) { frameSay('Nothing to keep yet: play a little first'); return null; }
    saved.set('keepCount', count);
    return k;
  }
  const keptSaid = (k, where) => {
    const n = k.patternItems.length;
    return `Kept ${k.take.title}${where}, ${Math.round(k.take.seconds)} s, ${n} pattern${n === 1 ? '' : 's'}${k.taps ? `, ${k.taps} tap${k.taps === 1 ? '' : 's'}` : ''}`;
  };
  const keepAsked = useRef(null);
  function keepNow() {
    if (cfg.host) {
      if (!juceAvailable()) { frameSay('Keep needs the plugin'); return; }
      keepAsked.current = { at: performance.now() };
      askKeptHits(KEEP_SECS + 10);
      return;
    }
    const k = makeTake(keepMem.current, performance.now());
    if (!k) return;
    const zip = new Blob([takeZip(k.files)], { type: 'application/zip' }), a = document.createElement('a');
    a.href = URL.createObjectURL(zip); a.download = `Serpe ${k.folderName}.zip`;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    frameSay(keptSaid(k, ''));
  }
  // The engine's answer to keepNow: build the take, send its files to be written.
  const keepHostRef = useRef({});
  keepHostRef.current.hits = (reply) => {
    const asked = keepAsked.current;
    keepAsked.current = null;
    if (!asked?.at) return;
    const lanes = live.current.poly?.lanes || [];
    const mem = withEngineHits(keepMem.current, reply, performance.now(),
      (l) => (l < 0 ? 'Pattern' : lanes[l]?.label || `Lane ${l + 1}`));
    const k = makeTake(mem, asked.at);
    if (!k) return;
    keepAsked.current = { k };
    sendKeptFiles(filesForPlugin(k.files));
  };
  keepHostRef.current.written = (ev) => {
    const k = keepAsked.current?.k;
    keepAsked.current = null;
    if (!ev.ok) { frameSay(`Couldn't keep the take: ${ev.error || 'unknown error'}`); return; }
    toast({ text: k ? keptSaid(k, ' in Music/MTILT/Takes/Serpe') : `Kept ${ev.title}`,
      ...(ev.folder && { undo: () => revealKeptTake(ev.folder), undoLabel: 'Show' }) });
  };
  // The plugin's transport (the host's or Serpe's own): Keep's "since you pressed play".
  useEffect(() => { if (cfg.host && playing) rememberPlay(keepMem.current, performance.now()); /* eslint-disable-next-line */ }, [playing]);
  function stop() {
    if (cfg.host) { setPlaying(false); sendPlaying(false); return; }  // plugin
    pause(); setPlayhead(-1); setLanePh([]);
  }
  useEffect(() => () => { clearTimeout(timer.current); polyStopTimers(); }, []);

  // Live edits while playing: when the parsed poly changes (lanes added or
  // removed, offsets tweaked), restart the lane clocks against the new shape;
  // when the field goes back to mono mid-play, hand the transport to the mono
  // tick — and vice versa. Editing never silently stops the groove.
  useEffect(() => {
    if (!playing || cfg.host) return;
    clearTimeout(timer.current); polyStopTimers();
    if (poly) polyPlayStart();
    else timer.current = setTimeout(tick, stepDur(0));
    // eslint-disable-next-line
  }, [poly]);

  // ── JUCE bridge ──
  useEffect(() => {
    initJuceBridge(ev => {
      if (ev.type === 'stateSnapshot') {
        const s = ev.snap || {};
        if (s.runtime) setRuntime(s.runtime);
        if (s.bpm != null && s.bpm >= 20) setTempo(Math.round(s.bpm));  // never 0
        if (s.accentVelocity != null) setAccVel(Math.round(s.accentVelocity));
        if (s.unaccentedVelocity != null) setUnaccVel(Math.round(s.unaccentedVelocity));
        if (s.accentPitchOffset != null) setAccPitch(s.accentPitchOffset);
        if (s.midiNote != null) setMidiNote(s.midiNote);
        if (s.useHostTransport != null) setHostSync(!!s.useHostTransport);
        if (s.subdivision != null) setSubdiv(s.subdivision);
        if (s.patternLengthUnit != null) setLenUnit(s.patternLengthUnit);
        if (s.patternLengthValue != null) setLenVal(s.patternLengthValue);
        if (s.internalPlaying != null) setPlaying(!!s.internalPlaying);
        if (typeof s.upi === 'string' && s.upi) setUpiText(s.upi);
        // Poly lanes (SERPE_POLY §8 milestone 3): seed hostLaneParams from the
        // real APVTS values on load, so the panel shows automation-recalled
        // state rather than defaults for the first render.
        if (s.polyLagMs != null) setPolyLagMs(Math.round(s.polyLagMs));
        if (s.polyLock != null) setPolyLock(s.polyLock > 0.5 ? 'step' : 'cycle');
        setHostLaneParams(prev => {
          const next = prev.slice();
          for (let i = 0; i < 6; i++) {
            const note = s[`laneNote${i}`], chan = s[`laneChannel${i}`], mute = s[`laneMute${i}`];
            next[i] = {
              ...next[i],
              ...(note != null && { note }),
              ...(chan != null && { channel: chan }),
              ...(mute != null && { mute: !!mute }),
            };
          }
          return next;
        });
      } else if (ev.type === 'engineState') {
        // C++ reports the real pattern + per-step accents (== what plays).
        if (typeof ev.pattern === 'string' && ev.pattern.length) setSteps([...ev.pattern].map(Number));
        if (typeof ev.accents === 'string') setEngineAccents([...ev.accents].map(Number));
      } else if (ev.type === 'transport') {
        // In the plugin the C++ sequencer owns the playhead and effective tempo.
        setHostInfo({ bpm: ev.bpm, playing: ev.playing, hostSync: ev.hostSync });
        if (typeof ev.step === 'number') setPlayhead(ev.step);
        if (typeof ev.accentOffset === 'number') setAccentOffset(ev.accentOffset);
        if (ev.bpm >= 20) setTempo(ev.bpm);
        setHostSync(!!ev.hostSync);
        setPlaying(!!ev.playing);
      } else if (ev.type === 'polyState') {
        // Real per-lane playhead from the C++ engine (SERPE_POLY §8 milestone
        // 3) — the poly equivalent of 'transport's step, one per active lane.
        if (ev.active && Array.isArray(ev.steps)) setLanePh(ev.steps);
        else if (!ev.active) setLanePh([]);
        if (ev.active && Array.isArray(ev.patterns)) {
          setEngineLanes({ patterns: ev.patterns,
                           sceneIndices: ev.sceneIndices || [],
                           sceneCounts: ev.sceneCounts || [],
                           // Read from the engine, never recomputed here — a
                           // display that keeps its own tally drifts from the
                           // thing it describes (DESIGN_BRIEF §3.2).
                           triggers: ev.triggers || [] });
        } else if (!ev.active) setEngineLanes(null);
      } else if (ev.type === 'keepHits') {
        keepHostRef.current.hits?.(ev.reply);
      } else if (ev.type === 'keepWritten') {
        keepHostRef.current.written?.(ev);
      } else if (ev.type === 'paramChange') {
        // Host automation of a lane param — keep the panel in sync live, not
        // just at load (unlike the older non-poly params, which don't have
        // this wired yet — a pre-existing gap this doesn't attempt to fix).
        const m = /^lane(Note|Channel|Mute)(\d)$/.exec(ev.id);
        if (m) {
          const i = +m[2];
          setHostLaneParams(prev => {
            const next = prev.slice();
            const field = m[1] === 'Note' ? 'note' : m[1] === 'Channel' ? 'channel' : 'mute';
            next[i] = { ...next[i], [field]: field === 'mute' ? ev.value > 0.5 : Math.round(ev.value) };
            return next;
          });
        } else if (ev.id === 'polyLagMs') {
          setPolyLagMs(Math.round(ev.value));
        } else if (ev.id === 'polyLock') {
          setPolyLock(ev.value > 0.5 ? 'step' : 'cycle');
        }
      }
    });
  }, []);

  // ── Web MIDI (standalone only): enable once, then keep the selected
  //    in/out in sync. The plugin runtime leaves this untouched (C++ MIDI). ──
  useEffect(() => {
    if (runtime !== 'webapp' || !midiSupported()) return undefined;
    let cancelled = false;
    startWebMidi({
      onDevices: p => { if (!cancelled) setMidiPorts(p); },
      onNoteIn: e => onMidiNoteRef.current(e),
    }).then(res => {
      if (cancelled) return;
      if (res.ok) { setMidiPorts(res.ports); setMidiErr(''); }
      else setMidiErr(res.error || 'MIDI unavailable');
    });
    return () => { cancelled = true; };
  }, [runtime]);
  // Apply the chosen ports (re-run when the device list changes so a remembered
  // device binds as soon as it appears).
  useEffect(() => { selectMidiInput(midiInId); }, [midiInId, midiPorts]);
  useEffect(() => { selectMidiOutput(midiOutId); }, [midiOutId, midiPorts]);

  // ── derived UI bits ──
  // The table counts from 0 up; shown against the most important step, so the bars fit their box.
  const weights = useMemo(() => {
    const w = indispensabilityWeights(steps.length || 1), top = Math.max(...w, 1e-9);
    return w.map((x) => x / top);
  }, [steps.length]);
  const intervalsStr = a.intervals.join(' ');

  const chips = [
    ['E(5,8)', 'cinquillo'], ['E(3,8)', 'tresillo'], ['E(7,16)', '16-step'],
    ['P(3,0)', 'triangle'], ['0x94', 'hex'], ['[0,3,6,9]:12', 'array'], ['{10010}E(5,8)', 'accented'],
  ];
  function applyChip(v) {
    resetProgressive();
    const m = v.match(/^\{([^}]*)\}(.*)$/);
    if (m) { setAccText(m[1]); setUpiText(m[2]); } else { setAccText(''); setUpiText(v); }
  }

  // ── pattern library: presets / saved / history ──
  const PRESETS = [
    ['E(3,8)', 'tresillo'], ['E(5,8)', 'cinquillo'], ['E(2,5)', 'khafif-e-ramal'],
    ['E(4,9)', 'aksak'], ['E(5,12)', 'venda'], ['E(7,12)', 'west-african'],
    ['E(7,16)', 'samba-ish'], ['E(5,16)', 'bossa-adjacent'], ['E(9,16)', 'central-african'],
    ['E(4,7)', 'bulgarian'], ['P(3,0)', 'triangle'], ['P(5,0)', 'pentagon'],
    ['{10010}E(5,8)', 'accented cinquillo'], ['0x94:8', 'tresillo (hex)'],
    ['[0,3,6,9]:12', 'even four'], ['E(2,3)', 'duple-against-triple'],
  ];
  /**
   * `k/n` for the library — per LANE, and poly-aware.
   *
   * This used parseUPI, and `saveToLibrary` gates on it, so until 2026-08-02
   * a poly pattern, a scene chain and a progressive pattern could not be saved
   * AT ALL: the button silently did nothing for three whole classes of
   * notation Serpe plays. The library predates poly and nobody re-read the
   * gate when poly arrived.
   */
  const patInfo = (u) => {
    try {
      const p = parsePolyUPI(u, { n: 16 });
      if (!p.ok || !p.lanes.length) return null;
      const per = p.lanes.slice(0, 3).map((l) => { const a = analyse(l.steps); return `${a.k}/${a.n}`; });
      return per.join(' · ') + (p.lanes.length > 3 ? ` +${p.lanes.length - 3}` : '');
    } catch { return null; }
  };
  const loadPattern = (u) => { resetProgressive(); setAccText(''); setUpiText(u); };
  function saveToLibrary() {
    const u = (poly ? upiText : fullUPI()).trim();
    if (!u || !patInfo(u)) { frameSay(u ? `${u} can't be read yet, so it wasn't saved.` : 'Nothing to save yet.'); return; }
    frameSay(`Saved ${u}`);
    setLib(prev => { const next = [{ upi: u }, ...prev.filter(x => x.upi !== u)].slice(0, 64); saved.set('library', next); return next; });
  }
  /** Import a named-pattern block (docs/SERPE_RECOVERY.md) into the library.
   *  Each line becomes a saved entry carrying its NAME, so the browser lists
   *  "Bembé" rather than the raw hex. Returns the parse errors for display. */
  function importNamed(text) {
    const { patterns, errors } = parseNamedPatterns(text);
    if (patterns.length) {
      setLib(prev => {
        const next = prev.slice();
        for (const p of patterns) {
          const upi = p.steps.map(x => x ? '1' : '0').join('');
          const at = next.findIndex(x => x.name === p.name || x.upi === upi);
          const entry = { upi, name: p.name };
          if (at >= 0) next[at] = entry; else next.unshift(entry);
        }
        const capped = next.slice(0, 128);
        saved.set('library', capped);
        return capped;
      });
      frameSay(`Imported ${patterns.length} pattern${patterns.length === 1 ? '' : 's'}`);
    }
    return errors;
  }

  /** A groove from the suite library, as a poly pattern: played now, and kept in Serpe's library under its name. */
  function openGroove(name, text) {
    let o = null;
    try { o = JSON.parse(text); } catch { /* said below */ }
    const g = o && grooveToPolyUpi(o);
    if (!g) { frameSay(`${name} isn't a groove from the suite library`); return; }
    loadPattern(g.upi);
    setLib(prev => { const next = [{ upi: g.upi, name: g.title }, ...prev.filter(x => x.upi !== g.upi)].slice(0, 128); saved.set('library', next); return next; });
    const held = g.lanes.filter((l) => l.held).map((l) => l.label);
    frameSay(`${g.title}: ${g.lanes.length} lane${g.lanes.length === 1 ? '' : 's'}${held.length ? `, ${held.join(' and ')} held` : ''}`);
  }

  const delFromLibrary = (u) => setLib(prev => { const next = prev.filter(x => x.upi !== u); saved.set('library', next); return next; });
  /** Delete a saved pattern with the suite's undo-toast idiom (Q4). */
  function delSavedWithUndo(u) {
    const idx = lib.findIndex(x => x.upi === u), was = lib[idx] ?? { upi: u };
    delFromLibrary(u);
    toast({ text: `Removed ${was.name || u}`, undo: () => setLib(prev => {
      if (prev.some(x => x.upi === u)) return prev;
      const next = prev.slice(); next.splice(Math.min(idx < 0 ? 0 : idx, next.length), 0, was);
      saved.set('library', next); return next;
    }) });
  }
  // One merged stream for the LibraryBrowser: saved · presets · recents. The
  // UPI string is the name (what players read); label + k/n ride as tags.
  const libItems = useMemo(() => {
    const mk = (u, source, name, i) => {
      const info = patInfo(u);
      // What IS this rhythm? Recognition + durational reading ride as tags so
      // the browser can filter by them (the capability the original RPE's
      // database had via its own `euclidean` field). Cheap: only on re-memo.
      const { readings, feet, layers } = patternFacets(u);
      const tags = [name && name !== u ? name : null, info,
                    ...readings, ...feet, ...layers].filter(Boolean);
      return { id: source[0] + i, name: name || u, upi: u, source, family: upiFamily(u), tags };
    };
    return [
      ...lib.map((x, i) => mk(x.upi, x.name ? 'Named' : 'Saved', x.name || null, i)),
      ...PRESETS.map(([u, n], i) => mk(u, 'Preset', n, i)),
      ...hist.map((u, i) => mk(u, 'Recent', null, i)),
    ];
  }, [lib, hist]);

  const synced = cfg.host && hostSync;

  // Cluster slot 2 (MIDI) — webapp runtime only (a plugin host owns routing);
  // memoized so pattern-typing re-renders don't re-render the cluster.
  const clusterMidi = useMemo(() => {
    if (runtime !== 'webapp') return null;
    if (midiErr) return { unavailable: true };
    return {
      inputs: midiPorts.inputs, outputs: midiPorts.outputs,
      selectedInId: midiInId || null, selectedOutId: midiOutId || null,
      onSelectIn: (v) => { setMidiInId(v || ''); saved.set('midiIn', v || ''); },
      onSelectOut: (v) => { setMidiOutId(v || ''); saved.set('midiOut', v || ''); },
      badge: 'Standalone',
    };
  }, [runtime, midiErr, midiPorts, midiInId, midiOutId]);

  // ── the frame: what is open, the ports, the library ──
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [importing, setImporting] = useState(false);
  const drawer = useRef(null);
  useEffect(() => { if (libraryOpen) drawer.current?.scrollIntoView?.({ block: 'nearest' }); }, [libraryOpen]);
  useEffect(() => {
    frameCluster({ midi: clusterMidi, library: { count: lib.length, onToggle: () => setLibraryOpen((o) => !o) } });
  }, [clusterMidi, lib.length]);
  const named = lib.find((x) => x.name && x.upi === upiText.trim())?.name;
  const openLabel = named || (poly ? upiText.trim() : label || a.binary);
  const openDetail = poly ? `${poly.lanes.length} lane${poly.lanes.length === 1 ? '' : 's'}` : `${a.k} onsets in ${a.n} steps`;
  useEffect(() => { frameCurrent({ label: openLabel, detail: openDetail }); }, [openLabel, openDetail]);

  // ── play and pause, from the button or from Space ──
  const rewound = playhead < 0 && !(lanePh[0] >= 0);
  const fromTheTop = () => { const was = playing; stop(); if (was && !cfg.host) startRef.current = true; };
  const startRef = useRef(false);
  const playRef = useRef(play); playRef.current = play;
  const topRef = useRef(fromTheTop); topRef.current = fromTheTop;
  useEffect(() => { if (startRef.current && !playing) { startRef.current = false; playRef.current(); } }, [playing]);
  useEffect(() => (synced ? undefined : bindPlayKey(() => playRef.current(), { onRestart: () => topRef.current() })), [synced]);

  // A control the plugin's engine has a parameter for: set here, and sent there.
  const both = (set, id) => (v) => { const n = Math.round(v); set(n); if (juceAvailable()) sendParamActual(id, n); };
  const whole = (set) => (v) => set(Math.round(v));
  const remember = (set, key) => (v) => { set(v); saved.set(key, v); };
  const chooseTempo = (v) => { const t = Math.round(v); setTempo(t); saved.set('tempo', t); if (juceAvailable()) sendBPM(t); };
  const plus = (v) => (v >= 0 ? `+${Math.round(v)}` : `−${Math.abs(Math.round(v))}`);
  const asPercent = (v) => `${Math.round(v)}%`;

  // ── render ──
  return (
    <div className="sp-page">
      <div className="sp-stage">
        {libraryOpen && (
          <section className="es-card sp-drawer" aria-label="Pattern library" ref={drawer}>
            <header>
              <h2>Patterns</h2>
              <span className="es-row">
                <button type="button" className="es-btn es-small es-primary" onClick={saveToLibrary}>Save this pattern</button>
                <button type="button" className="es-btn es-small" aria-expanded={importing} onClick={() => setImporting((o) => !o)}>Add named patterns</button>
                <GrooveOpen onOpen={openGroove} />
                <button type="button" className="es-btn es-small es-quiet" onClick={() => setLibraryOpen(false)}>Close</button>
              </span>
            </header>
            {importing && <NamedImport onImport={importNamed} onDone={() => setImporting(false)} />}
            <PatternLibrary items={libItems} onOpen={(it) => loadPattern(it.upi)} onDelete={(it) => delSavedWithUndo(it.upi)} />
          </section>
        )}

        <section className="es-card sp-notation" aria-label="The rhythm, written">
          <label className="sp-upi">
            <span>Rhythm</span>
            {/* Enter sends the same text again. In the plugin that is how the engine moves on (scenes, >N, %N), as a note in does. */}
            <input className="es-control es-num" type="text" spellCheck={false} autoComplete="off" value={upiText}
              aria-invalid={!!parseErr} aria-describedby="sp-read"
              onChange={(e) => { resetProgressive(); setUpiText(e.target.value); }}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); parseField(); } }} />
          </label>
          <p id="sp-read" className="es-note">{parseErr
            ? <><span className="sp-error">Can't read this yet: {parseErr}.</span> Try E(5,8), 0x94, [0,3,6]:8, P(3,0), or kick=E(4,16) / snare=E(2,4)@+12ms.</>
            : poly
              ? <>{poly.lanes.length} lanes, meeting every {poly.lcm} steps: <span className="es-num">{poly.lanes.map((l) => l.label).join(' / ')}</span></>
              : <>{a.k} onsets in {a.n} steps, <span className="es-num">{a.binary}</span>, <span className="es-num">{a.hex}</span>, <span className="es-num">d{a.decimal}</span></>}</p>
          <div className="es-row sp-chips" role="group" aria-label="Examples">
            {chips.map(([v, t]) => <button type="button" key={v} className="es-btn es-small" onClick={() => applyChip(v)}><span className="es-num">{v}</span> {t}</button>)}
          </div>
        </section>

        <section className="es-card es-row sp-play" aria-label="Play and keep">
          <Transport label="Play the rhythm" directions={synced ? [] : ['forward']}
            clock={synced ? { source: 'host', bpm: hostInfo?.bpm ?? tempo } : null}
            state={{ external: false, clockRunning: playing, userPaused: !synced && !playing && !rewound, started: 0 }} onToggle={play} />
          {!synced && !playing && !rewound && <button type="button" className="es-btn es-small es-quiet" onClick={stop}>Back to the start</button>}
          <div className="sp-slider"><Slider label="Tempo" value={tempo} min={40} max={240} step={1} default={120} curve="int" compact disabled={synced}
            format={(v) => `${Math.round(v)} BPM`} parse={(t) => { const n = parseFloat(t); return Number.isFinite(n) ? n : null; }} onChange={chooseTempo} /></div>
          {cfg.host && <Toggle label="Follow the host" pressed={hostSync} onChange={(on) => { setHostSync(on); if (juceAvailable()) sendParamActual('hostTransport', on ? 1 : 0); }} />}
          {/* Keep: no record button. Serpe remembers, on the web and in the plugin. */}
          <span className="sp-end sp-keep">
            <Menu label="Keep" value={keepReach} options={KEEP_REACHES.map((k) => [k, KEEP_REACH_NAMES[k]])} onChange={remember(setKeepReach, 'keepReach')} />
            <button type="button" className="es-btn" id="serpe-keep" title={`Keep ${KEEP_REACH_NAMES[keepReach]} as a take`} onClick={keepNow}>Keep as a take</button>
          </span>
        </section>

        {/* The taps being recorded sit on top of the pattern's own lanes. */}
        <TapLaneView loop={tapLoop} loopX={tapLoopX} setLoopX={setTapLoopX} setLoop={setTapLoop} onKeep={addTapLane}
          playhead={playing ? (poly ? lanePh[0] : playhead) : -1} />

        {poly ? (
          <PolyLanesPanel poly={withPrecessedAccents(sounding.poly, laneAccOff)} lanePh={lanePh} lanePolys={lanePolys} setLanePoly={setLanePoly}
            polyLock={polyLock} setPolyLock={(v) => { setPolyLock(v); saved.set('polyLock', v); if (cfg.host && juceAvailable()) sendParamActual('polyLock', v === 'step' ? 1 : 0); }}
            polyView={polyView} setPolyView={remember(setPolyView, 'polyView')} drumKit={drumKit} setDrumKit={remember(setDrumKit, 'drumKit')} kitNames={Object.keys(KITS)}
            laneNote={laneNote} laneChan={laneChan} laneMuted={laneMuted} setLaneUi={setLaneUi}
            isHost={cfg.host} polyLagMs={polyLagMs} setPolyLagMs={both(setPolyLagMs, 'polyLagMs')} />
        ) : (
          <section className="es-card" aria-label="Pattern">
            <header>
              <h2>Pattern</h2>
              <p className="es-note">{editAccent ? 'Press an onset to accent it, or to take its accent away.' : 'Press a step to add an onset or take it away.'}</p>
            </header>
            <div className="es-row sp-tools">
              <Strip label="Show" value={view} onChange={setView} options={[['both', 'Both'], ['circle', 'Circle'], ['step', 'Steps']]} />
              <Toggle label="Edit accents" pressed={editAccent} onChange={setEditAccent} />
              <Toggle label="Step numbers" pressed={showLabels} onChange={setShowLabels} />
              <Toggle label="Polygon" pressed={showPolygon} onChange={setShowPolygon}
                hostProps={{ title: 'Join the onsets into a figure: a triangle against a square shows why two cycles interlock' }} />
            </div>
            {view !== 'step' && <div className="sp-rings"><EngineView create={createCircleView} opts={{ showCog: true, onToggle: toggleStepAt }} data={{ steps, accents, playhead, showLabels, showPolygon }} /></div>}
            {view !== 'circle' && <EngineView create={createStepView} opts={{ group, onToggle: toggleStepAt }} data={{ steps, accents, playhead, group }} />}
            <p className="sp-muted sp-read">Steps between onsets: <span className="es-num">{intervalsStr || 'none'}</span></p>
          </section>
        )}
      </div>

      <div className="sp-settings">
        {/* First, because it is a way in to a pattern, and the one for musickers who would rather not type. */}
        <Section title="Tap it in" open>
          <TapPanel group={group} tapFeel={tapFeel} setTapFeel={setTapFeel} inPlugin={!cfg.web}
            onUse={({ upi, bpm }) => { loadPattern(upi); if (bpm != null && !synced) chooseTempo(bpm); }}
            onAddLane={addTapLane} midiTapRef={midiTapRef} midiTaps={midiTaps} setMidiTaps={remember(setMidiTaps, 'midiTaps')}
            midiAvailable={runtime === 'webapp' && !midiErr && midiSupported()}
            midiInName={(midiPorts.inputs.find((p) => p.id === midiInId) || {}).name || ''}
            midiBlocked={ownPort && !hearOwnPort} midiInChan={midiInChan} multiChan={multiChan}
            playing={playing && !cfg.host} loopClock={loopClock} setLoop={setTapLoop}
            onTap={(t) => {
              // Taps on the pad count as what you played (MIDI taps are remembered where they arrive). An event's
              // timeStamp is on the performance.now() timeline in browsers; anything else is stamped now.
              const now = performance.now();
              rememberTap(keepMem.current, { t: Number.isFinite(t) && Math.abs(t - now) < 5000 ? t : now });
            }} />
        </Section>

        <Section title="Make one" open>
          <Menu label="With" value={genType} onChange={setGenType} options={[['E', 'Euclidean, E(k,n)'], ['P', 'Polygon, P(k,off)'], ['R', 'Random, R(k,n)'],
            ['B', 'Barlow, B(k,n)'], ['W', 'Wolrab, W(k,n)'], ['D', 'Dilcue, D(k,n)'], ['F', 'Funky Euclidean']]} />
          <Slider label="Onsets" value={genK} min={1} max={16} step={1} default={5} curve="int" onChange={whole(setGenK)} />
          <Slider label="Steps" value={genN} min={2} max={32} step={1} default={8} curve="int" onChange={whole(setGenN)} />
          {genType !== 'R' && <Slider label={genType === 'P' ? 'Offset' : 'Rotation'} value={genRot} min={0} max={Math.max(1, genN - 1)} step={1} default={0} curve="int" onChange={whole(setGenRot)} />}
          {genType === 'F' && <Slider label="Funkiness" value={funkiness} min={0} max={100} step={1} default={50} ends={['even', 'far from even']} format={asPercent} onChange={whole(setFunkiness)} />}
          <button type="button" className="es-btn es-primary" onClick={generate}>Generate</button>
        </Section>

        {/* These change one pattern; with several lanes up there is no one pattern to change (SERPE_POLY.md §4). */}
        <Section title="Change it" open>
          {poly ? <p className="es-note">These change a pattern of one lane. Change the lanes in the text above.</p> : <>
            <Strip label="Add or drop onsets by" value={dilMode} onChange={setDilMode} options={[['barlow', 'Barlow'], ['wolrab', 'Wolrab'], ['euclid', 'Even'], ['dilcue', 'Uneven']]} />
            <p className="es-note">{DILUTE_WORDS[dilMode]}</p>
            <div className="es-row">
              <button type="button" className="es-btn es-small" onClick={() => applyDilCon(-1)}>One onset fewer</button>
              <button type="button" className="es-btn es-small" onClick={() => applyDilCon(1)}>One onset more</button>
            </div>
            <div className="es-row">
              <button type="button" className="es-btn es-small" onClick={() => applyTransform(TX.rotl)}>Rotate left</button>
              <button type="button" className="es-btn es-small" onClick={() => applyTransform(TX.rotr)}>Rotate right</button>
              <button type="button" className="es-btn es-small" title="The steps in reverse order" onClick={() => applyTransform(TX.retro)}>Retrograde</button>
              <button type="button" className="es-btn es-small" title="Onsets become rests, and rests become onsets" onClick={() => applyTransform(TX.comp)}>Complement</button>
            </div>
            <Menu label="Nudge the onsets" value={mutStyle} onChange={setMutStyle} options={[['balanced', 'anywhere'], ['groove', 'toward a groove grid'],
              ['syncopate', 'toward off-beats'], ['straighten', 'toward strong beats'], ['swing', 'toward swing'], ['shuffle', 'toward a shuffle']]} />
            <Slider label="How much" value={mutAmount} min={0} max={100} step={1} default={50} format={asPercent} onChange={whole(setMutAmount)} />
            <button type="button" className="es-btn es-small" title="The number of onsets stays the same" onClick={() => applyMutate()}>Mutate</button>
          </>}
        </Section>

        <Section title="Change it each time round">
          {poly ? <p className="es-note">Each lane goes on as its own text says: %2 turns it by two steps, *3 adds three, and &gt;8 moves it toward 8 onsets.</p> : <>
          <Strip label="Each time" value={progLeng ? 'longer' : 'turn'} onChange={(v) => setProgLeng(v === 'longer')} options={[['turn', 'Rotate'], ['longer', 'Lengthen']]} />
          <Slider label="By how many steps" value={progLeng ? Math.max(1, Math.abs(progOff)) : progOff} min={progLeng ? 1 : -4} max={4} step={1} default={1} curve="int" bipolar={!progLeng}
            format={plus} onChange={whole(setProgOff)} />
          </>}
          <div className="es-row">
            <button type="button" className="es-btn es-small" onClick={progAdvance}>Next time round</button>
            {!poly && <button type="button" className="es-btn es-small es-quiet" onClick={progReset}>Back to the first</button>}
          </div>
          {!poly && <p className="es-note">Time {cycle + 1}. {progLeng ? 'Each time adds random steps at the end, and keeps what came before.' : 'Each time turns the first pattern a little further.'}</p>}
        </Section>

        <Section title="Accents">
          <label className="es-field">Pattern of accents
            <input className="es-control es-num" type="text" spellCheck={false} placeholder="10010" value={accText} onChange={(e) => setAccText(e.target.value)} />
          </label>
          <p className="es-note">One digit for each onset, over and over: 1 is accented, 0 isn't.</p>
          <Slider label="Accented velocity" value={accVel} min={1} max={127} step={1} default={112} curve="int" onChange={both(setAccVel, 'accentVel')} />
          <Slider label="Other velocity" value={unaccVel} min={1} max={127} step={1} default={72} curve="int" onChange={both(setUnaccVel, 'unaccentVel')} />
          <Slider label="Accented pitch" value={accPitch} min={-12} max={12} step={1} default={0} curve="int" bipolar format={(v) => `${plus(v)} st`} onChange={both(setAccPitch, 'accentPitch')} />
        </Section>

        {/* Of the one pattern on stage: with several lanes up it would describe one that isn't sounding. */}
        {!poly && <Section title="Analysis" open>
          <p>{a.k < 2 ? 'Balance needs at least two onsets.' : a.balanced ? 'Perfectly balanced.' : 'Not balanced.'}</p>
          <Reading label="Evenness" frac={a.evenness} text={asPercent(a.evenness * 100)} />
          <Reading label="Density" frac={a.density} text={asPercent(a.density * 100)} />
          <Reading label="Off centre" frac={a.cog.magnitude} text={a.cog.magnitude.toFixed(2)} />
          <Reading label="Syncopation" frac={sync.overallSyncopation} text={asPercent(sync.overallSyncopation * 100)} />
          <p className="es-note" title={`Note to beat ${Math.round(sync.weightedNoteToBeats * 100)}%, off the beat ${Math.round(sync.offBeatRatio * 100)}%, against expectation ${Math.round(sync.expectancyViolation * 100)}%, displacement ${Math.round(sync.rhythmicDisplacement * 100)}%, cross-rhythm ${Math.round(sync.crossRhythmic * 100)}%, Barlow ${Math.round(sync.barlowIndispensability * 100)}%`}>
            Syncopation is {sync.level}. {sync.description}</p>
          <h3>How much each step matters (Barlow)</h3>
          <div className="indisp" role="img" aria-label={`From step 0: ${weights.map((w) => asPercent(w * 100)).join(', ')}`}>
            {steps.map((on, i) => <div key={i} className={`b${on ? ' on' : ''}`} style={{ height: `${10 + weights[i] * 46}px` }} title={`Step ${i}, ${asPercent(weights[i] * 100)}`} />)}
          </div>
          {steps.length <= 16 && <div className="indisp-x" aria-hidden="true">{steps.map((_, i) => <span key={i}>{i}</span>)}</div>}
        </Section>}

        {!poly && <Section title="Feel">
          <MicrotimingPanel steps={steps} pdDepth={pdDepth} setPdDepth={setPdDepth} pdSeed={pdSeed} tempo={tempo} group={group} />
          <DurationsPanel steps={steps} lsMin={lsMin} setLsMin={setLsMin} lsMax={lsMax} setLsMax={setLsMax} lsDepth={lsDepth} setLsDepth={setLsDepth} lsPass={playing ? playhead : 0} />
        </Section>}

        <Section title="Scenes">
          <div className="sp-scenes" role="group" aria-label="Scenes">
            {scenes.map((sc, i) => (
              <button type="button" key={i} className={`es-btn es-num sp-scene${sc ? ' filled' : ''}`} aria-label={`Scene ${i + 1}, ${sc ? 'saved' : 'empty'}`} aria-pressed={i === activeScene}
                onPointerDown={() => sceneHoldStart(i)} onPointerUp={sceneHoldEnd}
                // Leaving the button means no click follows, so forget the long press there too.
                onPointerLeave={() => { sceneHoldEnd(); sceneHold.current.fired = -1; }}
                onPointerCancel={() => { sceneHoldEnd(); sceneHold.current.fired = -1; }}
                // Delete or Backspace clears, as the long press does.
                onKeyDown={(e) => { if ((e.key === 'Delete' || e.key === 'Backspace') && sc) { e.preventDefault(); sceneClear(i); } }}
                onClick={() => sceneTap(i)}>{i + 1}</button>
            ))}
          </div>
          <p className="es-note">An empty one keeps the pattern on stage. A saved one brings its pattern back. Hold it, or press Delete on it, to empty it.</p>
        </Section>

        <Section title="Timing and output">
          <Strip label="Pattern length in" value={lenUnit} onChange={(u) => { setLenUnit(u); if (juceAvailable()) sendParamActual('patternLengthUnit', u); }} options={PLEN_UNIT.map((t, i) => [i, t])} />
          {lenUnit === 0 && <Menu label="Each step is" value={subdiv} onChange={(v) => both(setSubdiv, 'subdivision')(+v)} options={SUBDIV.map((t, i) => [i, t.toLowerCase()])} />}
          {(lenUnit === 1 || lenUnit === 2) && <Menu label="The pattern lasts" value={lenVal} onChange={(v) => both(setLenVal, 'patternLengthValue')(+v)}
            options={PLEN_VAL.map((t, i) => [i, `${t} ${lenUnit === 2 ? 'bar' : 'beat'}${t === '1' ? '' : 's'}`])} />}
          <p className="es-note">{LENGTH_WORDS[lenUnit]}</p>
          <Strip label="Steps in a beat" value={group} onChange={setGroup} options={[[2, '2'], [3, '3'], [4, '4'], [0, 'No beats']]} />
          <Slider label="Swing" value={swing} min={0} max={60} step={1} default={0} format={asPercent} onChange={whole(setSwing)} />
          <Slider label="MIDI note" value={midiNote} min={0} max={127} step={1} default={38} curve="int" format={noteWords} parse={readNote} onChange={both(setMidiNote, 'midiNote')} />
          <Slider label="MIDI channel" value={midiChan} min={1} max={16} step={1} default={1} curve="int" onChange={whole(setMidiChan)} />
          {runtime === 'webapp' && <Menu label="Listen on channel" value={midiInChan} about="A note that arrives on several channels at once counts once either way."
            options={[...Array.from({ length: 16 }, (_, i) => [i + 1, String(i + 1)]), [0, 'all']]} onChange={(v) => { remember(setMidiInChan, 'midiInChan')(+v); setMultiChan(false); }} />}
          <Toggle label="A note in moves the pattern on" pressed={midiAdvance} onChange={remember(setMidiAdvance, 'midiAdvance')} />
          <p className="es-note">To the next scene, or the next time round. Off, so that Serpe's own notes coming back can't move it.</p>
          {runtime === 'webapp' && <>
            <Toggle label="Hear the port Serpe plays to" pressed={hearOwnPort} onChange={remember(setHearOwnPort, 'hearOwnPort')} />
            <p className="es-note">Off, notes from that port are ignored, so a virtual port routed back can't loop. On, they count, except the echo of what Serpe just played.</p>
          </>}
        </Section>

        {cfg.web && <Section title="Click">
          <Toggle label="Click" pressed={waOn} onChange={setWaOn} />
          <Slider label="Volume" value={Math.round(waVol * 100)} min={0} max={100} step={1} default={70} format={asPercent} onChange={(v) => setWaVol(v / 100)} />
        </Section>}

        {cfg.host && <Section title="What the host can automate">
          <dl className="sp-list">{[['Pattern length', PLEN_UNIT[lenUnit]], ['Subdivision', SUBDIV[subdiv]], ['Accented velocity', accVel],
            ['MIDI note', noteWords(midiNote)], ['Tempo', `${tempo} BPM`], ['Follow the host', hostSync ? 'on' : 'off']].map(([k, v]) => (
            <div key={k}><dt>{k}</dt><dd className="es-num">{String(v)}</dd></div>))}</dl>
        </Section>}
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(h(SerpeApp));
