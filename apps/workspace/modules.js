/**
 * Workspace module factories — the DOM-building logic, kept free of CSS/asset
 * imports so it runs under happy-dom in tests (main.js adds the frame and the
 * styles). Each factory fills a body element from a bus + module state and
 * returns an optional cleanup fn. The controls are the suite's own, through
 * parts.js; ctx.say (the frame's foot) and ctx.players (the Space bar) are the
 * page's, and a module works without them. These are the plane's citizens: a
 * manifest-driven control surface, a @enkerli/upi pattern module, a bus
 * monitor — all talking SuiteMessages over the shared bus.
 */
import { paramSet, commandInvoke, formatValue, groupParams } from "./model.js";
import { button, el, menu, number, onOff, player, readout, row, share, sliders, strip, text } from "./parts.js";
import { createTimeline } from "./timeline.js";
import { createSlider } from "@enkerli/ui/slider";
import { createSection } from "@enkerli/ui/section";
import { createChordPads } from "@enkerli/ui/chord-pads";
import { createPitchGrid } from "@enkerli/ui/pitch-grid";
import { FRAME_PIECES } from "@enkerli/ui/plugin-frame";
import { makeMessage, makeNote } from "@enkerli/protocol";
import { VoiceSplitter, MonoMerge } from "@enkerli/voice-routing";
import { APPS } from "@enkerli/library";
import { parseUPI, parsePolyUPI, analyse, analyzeSyncopation, rotate, invert, complement, barlowTransform, mutatePattern, polyLaneAt } from "@enkerli/upi";
import { createCircleView, createPolyCircleView } from "@enkerli/ui/rhythm-views";
import { createBindingEngine, addBinding, removeBinding } from "@enkerli/control";
import { VOICES, KIT, resolveDrum, drumForLabel,
         generate as drumGenerate, toUPI as drumToUPI } from "@enkerli/drumsynth";
import { DRUM_STYLES } from "./drum-styles.js";
import { midiSupported, midiActive, startWebMidi, selectMidiInput, selectMidiOutput,
  sendNoteOut, sendAllOff } from "./webmidi-bridge.js";
import { parseLeadsheet, detectChord, rootName, realizeLeadsheet, octaveOf } from "@enkerli/theory";
import {
  applyMessage as rndApplyMessage, decodeSysex as rndDecodeSysex, emptyStatus as rndEmptyStatus,
  encodeSeed as rndEncodeSeed, encodeUnlockAndDump as rndEncodeUnlockAndDump,
  formatSeed as rndFormatSeed, parseSeed as rndParseSeed, rootName as rndRootName,
  scaleName as rndScaleName,
} from "@enkerli/rnd";
import { generateLabels, realizeLabel } from "@enkerli/proggen";
import transitionTables from "@enkerli/proggen/data/transitions.json";
import vaneManifest from "../vane/manifest.json";
import serpeManifest from "../serpe/manifest.json";

export const MANIFESTS = { vane: vaneManifest, serpe: serpeManifest };
export const FROM = "external"; // the workspace is an external control surface on the plane

/** A piece by its name, not its id on the bus. */
const pieceName = (id) => FRAME_PIECES[id]?.name ?? id;
const pieces = (ids) => ids.map((id) => [id, pieceName(id)]);

export function summarize(m) {
  const route = `${m.from}→${m.to}`;
  const b = m.body;
  if (m.type === "param") return b.params
    ? `param ${b.mode ?? "set"} [${route}] ${b.params.map((p) => `${p.id}=${p.value}`).join(" ")}`
    : `param ${b.mode ?? "set"} [${route}] ${b.id}=${typeof b.value === "number" ? +b.value.toFixed(3) : b.value}`;
  if (m.type === "command") return `command [${route}] ${b.name}${b.args ? `(${Object.entries(b.args).map(([k, v]) => `${k}=${v}`).join(",")})` : ""}`;
  if (m.type === "pattern") return `pattern [${route}] ${b.steps} steps, mask ${b.mask}${b.name ? ` (${b.name})` : ""}`;
  return `${m.type} [${route}]`;
}

/** Every setting a piece declares in its manifest, and every command, sent as they are moved and pressed. */
export function controlSurfaceModule(ctx, bodyEl, state) {
  const controls = el("div", { class: "ws-controls" });
  const names = Object.keys(MANIFESTS);
  const tool = strip("Piece", pieces(names), names.includes(state.app) ? state.app : "vane",
    (v) => { state.app = v; ctx.save(); render(); });
  bodyEl.append(tool.el, controls);
  let made = [];

  function render() {
    const app = tool.value, m = MANIFESTS[app];
    for (const c of made) c.destroy();
    made = [];
    controls.replaceChildren();
    const groups = groupParams(m.params);
    groups.forEach(({ title, params }, i) => {
      // One group needs no heading; of several, the first is open and the rest wait behind their names.
      const host = groups.length > 1 ? createSection(controls, { title: `${title} (${params.length})`, open: i === 0 }).body : controls;
      const list = el("div", { class: "ws-sliders" });
      host.append(list);
      for (const spec of params) {
        const box = el("div", { class: "ws-number", "data-param": spec.id });
        list.append(box);
        made.push(createSlider(box, { label: spec.label, min: spec.min, max: spec.max, step: spec.step, value: spec.default, default: spec.default,
          curve: spec.scale === "log" ? "exp" : spec.unit === "count" ? "int" : "lin", bipolar: spec.min < 0, format: (v) => formatValue(spec, v),
          onChange: (v) => ctx.bus.publish(paramSet(FROM, app, spec.id, v)) }));
      }
    });
    if (m.commands.length) controls.append(row(...m.commands.map((c) => {
      const args = (c.args ?? []).reduce((o, a) => (o[a.id] = a.default, o), {});
      const b = button(c.label, () => ctx.bus.publish(commandInvoke(FROM, app, c.name, Object.keys(args).length ? args : undefined)));
      b.dataset.cmd = c.name;
      return b;
    })));
  }
  render();
  return () => { for (const c of made) c.destroy(); };
}

export function patternModule(ctx, bodyEl, state) {
  const input = text("Rhythm, in UPI notation", state.upi ?? "E(3,8)", { mono: true });
  const lanes = el("div", { class: "ws-lanes", "aria-hidden": "true" });
  const ring = el("div", { class: "ws-ring" });
  const info = readout(ctx);

  // Steps AND circle, both wanted (DESIGN_BRIEF §3.4). The renderers are
  // Serpe's, now shared from @enkerli/ui/rhythm-views rather than
  // reimplemented here — one rhythm language across the suite, so a duration
  // arc means the same thing wherever it is drawn.
  state.view = state.view ?? "both";
  let view = null, viewIsPoly = null;
  // Progressive trigger ordinal. 1 is the BARE BASE (D6) — advancing moves to
  // 2, which is the first transformed cycle. Not persisted: a session resumes
  // at the base, which is the honest place to resume.
  let trigger = 1;
  // What we last put on the bus. The bus echoes our own publish back to us,
  // and the incoming path can only carry ONE mask — so without this the echo
  // immediately overwrote a freshly drawn poly with a single flattened lane.
  // It was invisible before this module drew lanes at all.
  let lastSent = null;

  function showRing(poly) {
    const wantPoly = poly.lanes.length > 1;
    if (!view || viewIsPoly !== wantPoly) {
      view = (wantPoly ? createPolyCircleView : createCircleView)(ring, {});
      viewIsPoly = wantPoly;
    }
    if (wantPoly) {
      view.update({ lanes: poly.lanes, lanePh: poly.lanes.map(() => -1), muted: poly.lanes.map(() => false) });
    } else {
      const l = poly.lanes[0];
      view.update({ steps: l.steps, accents: l.accents ?? [], playhead: -1, showCog: true });
    }
  }

  function drawLanes(poly) {
    lanes.replaceChildren(...poly.lanes.map((l) => {
      const row = el("div", { class: "ws-lane" });
      row.append(...l.steps.map((s, i) => el("span", {
        class: `ws-step${s ? " on" : ""}${l.accents && l.accents[i] ? " acc" : ""}`,
      })));
      return row;
    }));
  }

  /**
   * Resolve every progressive lane at the current trigger — the SOUNDING
   * pattern, not the typed one.
   *
   * Same shape as Serpe's standalone path (main.jsx displayPoly), calling the
   * same shared polyLaneAt rather than re-deriving it: a lane that carries
   * `>N`/`%N`/`+N`/`*N` is a different length or turned the moment it has been
   * triggered once, and publishing the typed parse would put a pattern on the
   * bus that never advances.
   *
   * polyLaneAt is pure in the trigger index — including `*N`, whose generated
   * material is seeded from the base pattern (2026-08-02). So the readout can
   * show the trigger number and mean it: replaying a number replays a pattern,
   * and no cache is needed to keep the ring and the bus agreeing.
   *
   * Trigger 1 is the BARE BASE (INTENT D6).
   */
  function soundingLanes(p) {
    if (!p.lanes.some((l) => l.progressive)) return p.lanes;
    return p.lanes.map((lane) => (lane.progressive
      ? { ...lane, steps: polyLaneAt(lane, trigger), triggerIndex: trigger }
      : { ...lane, triggerIndex: trigger }));
  }

  function send(asked = true) {
    // parsePolyUPI, not parseUPI: the mono parser rejects '|' outright and
    // knows nothing of lanes or progression, so this module could take none of
    // the notation the rest of the suite plays. Layering rule — anything
    // reading USER INPUT uses parsePolyUPI; only library internals use the
    // single-body parser (SERPE_DAW_FINDINGS F7).
    const p = parsePolyUPI(input.value, { n: 16 });
    if (!p.ok) { info.tell(`This rhythm can’t be read: ${p.error ?? "check its notation"}`); return; }
    state.upi = input.value; ctx.save();

    // Everything below reads the SOUNDING lanes — draw, readout and bus alike.
    // Serpe learned this the hard way three times in two days: a view that
    // takes the typed parse shows the base forever while the pattern moves.
    const sp = { ...p, lanes: soundingLanes(p) };

    drawLanes(sp);
    showRing(sp);

    const parts = sp.lanes.map((l, i) => {
      const a = analyse(l.steps);
      const extra = [];
      if (l.sceneCount > 1) extra.push(`scene ${(l.sceneIndex ?? 0) + 1}/${l.sceneCount}`);
      if (l.progressive) extra.push(l.progressive.kind);
      if (l.accentPattern?.length) extra.push(`{${l.accentPattern.join("")}}`);
      return `${p.lanes.length > 1 ? `lane ${i + 1}: ` : ""}${a.n} steps, ${a.k} onsets`
        + (extra.length ? `, ${extra.join(", ")}` : "");
    });
    const anyProg = p.lanes.some((l) => l.progressive);
    // lcm of the SOUNDING lengths, not the typed ones. A lengthening lane is
    // longer than it was written the moment it advances, so `p.lcm` goes stale
    // on the first ↻ — it kept reading "realign every 9" for lanes that had
    // grown to 12 and 5.
    const gcd = (a, b) => (b ? gcd(b, a % b) : a);
    const lcm = sp.lanes.reduce((m, l) => (m * l.steps.length) / gcd(m, l.steps.length), 1);
    const words = parts.join("; ")
      + (sp.lanes.length > 1 ? `; the lanes meet again every ${lcm} steps` : "")
      + (anyProg ? `; time round ${trigger}${trigger === 1 ? ", as written" : ""}` : "");
    if (asked) info.tell(`Sent: ${words}`); else info.textContent = words;
    // Both controls are meaningless without progression — hidden rather than
    // disabled, since a permanently dead button reads as broken.
    advBtn.hidden = !anyProg;
    resetBtn.hidden = !anyProg;

    // Every lane goes on the bus (protocol PatternLane, 2026-08-02). steps/mask
    // stay LANE 1 so a mono receiver written before poly existed still hears
    // something musical rather than a flattened union — lanes[0] must agree
    // with them, and the protocol validates that.
    const maskOf = (arr) => arr.reduce((m, v, i) => m + (v ? 2 ** i : 0), 0);   // leftmost = LSB
    const a0 = analyse(sp.lanes[0].steps);
    lastSent = `${a0.n}:${a0.decimal}`;
    ctx.bus.publish(makeMessage(FROM, "pattern", {
      steps: a0.n, mask: a0.decimal, name: sp.lanes[0].source ?? input.value,
      lanes: sp.lanes.map((l) => {
        // A lane LABELLED with a drum name states its note, so the Drum Kit
        // module hears a kick as a kick. Same resolution `msuite upi --wav`
        // uses, from the same table — this is what the protocol's optional
        // per-lane `note` exists for, rather than every receiver guessing from
        // position.
        const drum = drumForLabel(l.label ?? "");
        return {
        steps: l.steps.length,
        mask: maskOf(l.steps),
        ...(drum ? { note: KIT[drum].note } : {}),
        ...(l.label ? { name: l.label } : {}),
        // Accents are per lane (D8); only sent when the lane has any.
        ...(l.accents?.some(Boolean) ? { accents: maskOf(l.accents) } : {}),
        // The durational layer, so the Player can ring an open hat.
        ...(l.longs?.some(Boolean) ? { longs: maskOf(l.longs), lsRatio: l.longShort?.min ?? 2 } : {}),
        }; }),
    }, { to: "*" }));
  }

  // Enter re-sends AND advances, matching Serpe: in a progressive pattern the
  // re-trigger IS the advance, and having to press two things to hear the next
  // cycle is the thing that made this feel broken in the webapp.
  input.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    const p = parsePolyUPI(input.value, { n: 16 });
    if (p.ok && p.lanes.some((l) => l.progressive) && input.value === state.upi) trigger += 1;
    send();
  });
  const advBtn = button("Next time round", () => { trigger += 1; send(); }, { title: "The pattern changes a little each time round: go to the next one" });
  const resetBtn = button("Back to the first", () => { trigger = 1; send(); }, { kind: "es-quiet", title: "The pattern as written, before it changes" });
  bodyEl.append(
    el("div", { class: "ws-entry" }, input, button("Send", () => send(), { kind: "es-primary" })),
    row(advBtn, resetBtn), ring, lanes, info);

  const off = ctx.bus.subscribe((m) => {
    if (m.type !== "pattern") return;
    // Our own echo — the local render is strictly richer (lanes, accents,
    // scenes), so redrawing it from one mask would be a downgrade.
    if (`${m.body.steps}:${m.body.mask}` === lastSent) return;
    // Read the LANES. This took only steps/mask, so a poly pattern arriving
    // from Drum Style (or anywhere else) drew as one bare lane and the rest
    // vanished — the module predates the `lanes` field it now receives.
    const bits = (mask, n) => Array.from({ length: n }, (_, i) => Math.floor(mask / 2 ** i) % 2);
    const src = Array.isArray(m.body.lanes) && m.body.lanes.length
      ? m.body.lanes
      : [{ steps: m.body.steps, mask: m.body.mask, name: m.body.name }];
    const gcd = (a, b) => (b ? gcd(b, a % b) : a);
    const asPoly = {
      ok: true,
      lanes: src.map((L, i) => ({
        label: L.name ?? `lane${i + 1}`,
        steps: bits(L.mask, L.steps),
        accents: L.accents ? bits(L.accents, L.steps) : bits(0, L.steps),
        ...(L.longs ? { longs: bits(L.longs, L.steps) } : {}),
      })),
      lcm: src.reduce((acc, L) => (acc * L.steps) / gcd(acc, L.steps), 1),
    };
    drawLanes(asPoly); showRing(asPoly);
    info.textContent = `From ${pieceName(m.from)}: ${m.body.name ?? "a pattern"}, `
      + asPoly.lanes.map((l) => `${asPoly.lanes.length > 1 ? `${l.label} ` : ""}${l.steps.filter(Boolean).length} of ${l.steps.length}`).join(", ");
  });
  if (ctx.whenLaid) ctx.whenLaid(() => send(false)); else send(false);
  return off;
}

// ── PCS Pads: a compact chord/scale pad bank, Workspace-native, that
// broadcasts `scale` bus messages — the SAME contract PickPCS already sends
// (apps/PickPCS/src/control.js) and PitchFold already listens for
// (apps/pitchfold/control.js). Zero changes needed on either side: this
// interoperates today. Follow-up to docs/PITCHFOLD_AUDIT.md /
// KNOWLEDGE_TRANSFER.md item 8 ("might fit well in… the Workspace").
//
// Rather than reimplementing PitchFold's own pad-mask editor (a real UI
// investment), pads here are populated by "learn": grab the last `scale` message heard on the bus (from PickPCS,
// PitchFold, another Workspace instance…) and store it. The bus IS the
// scale-editing surface already; this just gives it a memory.
//
// Progression-to-pads (2026-07-20): a `progression` message (ProgGenie)
// loads its chords straight onto the pad bank, pad 1 = first chord, in
// order — a progression already IS a sequence of chords, so this is a
// direct sequence-to-sequence load, not "which chord is playing right
// now" (no transport/playhead tracking involved, deliberately simpler).
const PCS_PAD_DEFAULTS = [
  { mask: 0x0AB5, root: 0, label: "Ionian" }, { mask: 0x06AD, root: 0, label: "Dorian" },
  { mask: 0x05AB, root: 0, label: "Phrygian" }, { mask: 0x0AD5, root: 0, label: "Lydian" },
  { mask: 0x06B5, root: 0, label: "Mixolydian" }, { mask: 0x05AD, root: 0, label: "Aeolian" },
  { mask: 0x056B, root: 0, label: "Locrian" }, { mask: 0x0091, root: 0, label: "Maj Triad" },
];
const PC_NAMES = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
const countBits = (m) => { let n = 0; for (let i = 0; i < 12; i++) n += (m >> i) & 1; return n; };

/** Flatten a Progression (bars of chords) into pad-shaped entries, in
 *  order — the progression-to-pads story: a progression IS a sequence of
 *  chords, so populating a sequence of pads from it is direct, not a
 *  "which chord is playing right now" problem. `realizeChord`'s absolute
 *  `pcs` becomes a root-relative mask (the suite's own convention). */
function chordsFromProgression(prog) {
  const bars = realizeLeadsheet(prog);
  const out = [];
  for (const bar of bars) {
    for (const chord of bar) {
      const mask = chord.pcs.reduce((m, pc) => m | (1 << (((pc - chord.rootPc) % 12 + 12) % 12)), 0);
      out.push({ mask, root: chord.rootPc, label: chord.symbol });
    }
  }
  return out;
}

export function pcsPadsModule(ctx, bodyEl, state) {
  if (!Array.isArray(state.pads) || state.pads.length !== PCS_PAD_DEFAULTS.length) {
    state.pads = PCS_PAD_DEFAULTS.map((p) => ({ ...p }));
    ctx.save();
  }
  if (typeof state.selected !== "number") state.selected = -1;
  let lastHeard = null; // { mask, root, name } — most recent `scale` another piece put on the bus
  let sending = false;  // our own broadcast comes back to us, and is not something to learn

  const status = readout(ctx, "Press a pad to send its set to every piece. A progression on the bus loads its chords here.");
  const rootOf = (pad) => PC_NAMES[((pad.root % 12) + 12) % 12];

  // Learning is one switch and then a pad, not a second button on each of the eight: eight small arrows beside eight
  // pads were sixteen stops for the keyboard, and half of them did nothing until something had been heard.
  const learn = onOff("Learn", false, (on) => {
    if (!on) { status.tell("Pads send again."); return; }
    if (!lastHeard) { learn.value = false; status.tell("Nothing to learn yet: send a scale from PickPCS or PitchFold first."); return; }
    status.tell(`Choose the pad that should hold ${lastHeard.name || "the last scale heard"}.`);
  });

  function choose(i) {
    const pad = state.pads[i];
    if (learn.value && lastHeard) {
      state.pads[i] = { mask: lastHeard.mask, root: lastHeard.root ?? 0, label: lastHeard.name || "Custom" };
      learn.value = false; ctx.save(); render();
      status.tell(`Pad ${i + 1} now holds ${state.pads[i].label}.`);
      return;
    }
    state.selected = i; ctx.save();
    sending = true;
    ctx.bus.publish(makeMessage(FROM, "scale", { mask: pad.mask, root: pad.root, name: pad.label }, { to: "*" }));
    sending = false;
    status.tell(`Sent ${pad.label} on ${rootOf(pad)}.`);
    render();
  }

  const board = el("div");
  const pads = createChordPads(board, { label: "Sets", numberKeys: false, onChoose: choose });
  bodyEl.append(board, row(learn.el), status);
  function render() {
    pads.update({ value: state.selected >= 0 ? state.selected : null,
      chords: state.pads.map((pad) => ({ symbol: pad.label, detail: `on ${rootOf(pad)}, ${countBits(pad.mask)} note${countBits(pad.mask) === 1 ? "" : "s"}` })) });
  }
  render();

  const off = ctx.bus.subscribe((m) => {
    if (m.type === "scale" && m.body && typeof m.body.mask === "number") {
      if (sending) return;
      lastHeard = m.body;
      status.textContent = `Heard ${m.body.name || "a scale"} from ${pieceName(m.from)}. Turn Learn on and choose a pad to keep it.`;
      return;
    }
    // Progression-to-pads: a progression IS a sequence of chords, so a
    // `progression` message (ProgGenie) populates the pad bank directly —
    // pad 1 = first chord, pad 2 = second, in order. Not "which chord is
    // sounding right now" (that would need transport/playhead tracking);
    // this is a one-shot "load this progression's chords onto pads" action.
    if (m.type === "progression" && m.body?.prog) {
      try {
        const chords = chordsFromProgression(m.body.prog);
        if (!chords.length) { status.textContent = `The progression from ${pieceName(m.from)} has no chords to load.`; return; }
        const n = Math.min(chords.length, state.pads.length);
        for (let i = 0; i < n; i++) state.pads[i] = chords[i];
        state.selected = -1;
        ctx.save();
        const overflow = chords.length - n;
        status.textContent = `Loaded ${n} pad${n === 1 ? "" : "s"} from the progression ${pieceName(m.from)} sent.`
          + (overflow > 0 ? ` ${overflow} more chord${overflow === 1 ? "" : "s"} didn’t fit.` : "");
        render();
      } catch (err) {
        status.textContent = `The progression from ${pieceName(m.from)} can’t be read: ${err instanceof Error ? err.message : err}`;
      }
    }
  });
  return () => { off(); pads.destroy(); };
}

// ── Voice Split: round-robin channel distribution over the bus, using
// @enkerli/voice-routing — the shared VoiceSplitter extracted from
// PitchFold's VoiceProcessor (docs/PITCHFOLD_AUDIT.md singled this mode out
// as the one voice-routing feature with clean, genuinely reusable logic).
// Listens for `note` messages from a chosen source (or any app), and
// republishes each on the next channel in the rotation, addressed to a
// chosen destination — e.g. spread a melody across 4 channels feeding a
// multi-timbral synth. Splits per BUS MESSAGE (a message can already carry
// a whole chord in `notes[]`); it doesn't fragment one message's chord
// across channels, which would need a different, chord-aware design.
export function voiceSplitModule(ctx, bodyEl, state) {
  const splitter = new VoiceSplitter();
  // The full suite app vocabulary (@enkerli/library), not just the 2 apps
  // with manifests loaded here — this is a bus router, it needs to name any
  // app as a source or destination, not only the ones with a Control
  // Surface. "external" excluded: that's the Workspace's own outbound
  // identity, not a musical source/destination.
  const appIds = APPS.filter((a) => a !== "external");

  const from = menu("Notes from", [["*", "any piece"], ...pieces(appIds)], state.listenFrom ?? "*", persist);
  const to = menu("Send to", pieces(appIds), state.sendTo ?? appIds[0], persist);
  const channel = (v) => `channel ${v}`;
  const base = number("First channel", state.baseChannel ?? 1, { min: 1, max: 16, format: channel, onChange: persist });
  // NOT `state.span` — the module-slot object already reserves that key for
  // panel layout size ("s"/"m"/"l", set by main.js's addModule). Collided
  // with it here once (the string "s" landed in a number box, which silently
  // rendered blank) — channelSpan avoids it for good.
  const across = number("How many channels", state.channelSpan ?? 4, { min: 1, max: 16, onChange: persist });
  const status = readout(ctx, "Waiting for notes.");

  function persist() {
    Object.assign(state, { listenFrom: from.value, sendTo: to.value, baseChannel: base.value, channelSpan: across.value });
    ctx.save();
  }

  bodyEl.append(row(from.el, to.el), sliders(base, across),
    row(button("Start again at the first channel", () => { splitter.reset(); status.tell("The next note goes to the first channel."); }, { kind: "es-quiet" })),
    status);

  const off = ctx.bus.subscribe((m) => {
    if (m.type !== "note" || !m.body || !Array.isArray(m.body.notes)) return;
    if (m.from === FROM) return; // never re-process our own output — loop guard
    if (from.value !== "*" && m.from !== from.value) return;
    const channel = splitter.next(base.value, across.value);
    ctx.bus.publish(makeNote(FROM, { ...m.body, channel }, { to: to.value }));
    status.textContent = `${noteWords(m.body.notes)} from ${pieceName(m.from)}, to ${pieceName(to.value)} on channel ${channel}`;
  });
  return () => off();
}

const NS_SVG = "http://www.w3.org/2000/svg";
const svgEl = (tag, attrs = {}) => {
  const e = document.createElementNS(NS_SVG, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
};

const MONO_PRIORITIES = [
  ["last", "Last"], ["lowest", "Lowest"], ["highest", "Highest"], ["first", "First"],
];
const HOLD_WORDS = "Notes pass through as they come. Hold the pad to keep one at a time.";

/** Notes as a musicker reads them: C4 E4 G4. */
const noteWords = (notes) => notes.map((n) => `${rootName(((n % 12) + 12) % 12)}${octaveOf(n)}`).join(" ");

// ── Mono Merge: hold to force monophonic — a live performance gesture, not
// a passthrough setting (docs/DESIGN_AGENT_ANSWERS.md §4). PitchFold's own
// Mono Merge mode was theater: a real monoSelect param neither C++/JS
// engine's processMono() ever read (docs/PITCHFOLD_AUDIT.md's headline
// finding). The 2026-07-20 "Reprioritized" note proposed a Workspace-level
// note-router instead of rebuilding it twice inside one plugin's two
// engines — this is that router. The actual priority-selection rule lives
// in @enkerli/voice-routing's MonoMerge class (engine, no bus/DOM
// knowledge); this module owns bus wiring, the hold gesture, and
// per-note attribute memory (velocity/channel/articulation), since the
// engine only ever sees bare note numbers.
//
// While DISENGAGED, notes pass through unchanged (from → to), same as
// Voice Split always transforms — the destination should keep hearing the
// source continuously, with mono-merge applied only while actually held.
// While ENGAGED, a MonoDecision's attack/release are turned into explicit
// gate:"on"/"off" note messages — a steal publishes BOTH in one incoming
// event (the new note attacks the instant the old one releases).
//
// Scope: operates on the SUSTAINED gate on/off note model. A one-shot
// (durationMs) note passes through unchanged regardless of engagement —
// it manages its own lifetime outside the held-notes model this is built
// around, and there's no principled way to time a matching release for it.
//
// Engaging starts a FRESH monophonic session: notes already physically
// held before engagement aren't known (this module never touches the
// engine while disengaged, so it has no shadow model of "what's actually
// down" to inherit) — documented, not silently assumed.
export function monoMergeModule(ctx, bodyEl, state) {
  const merge = new MonoMerge(MONO_PRIORITIES.some(([v]) => v === state.priority) ? state.priority : "last");
  const appIds = APPS.filter((a) => a !== FROM);
  const noteAttrs = new Map(); // note number -> last-seen { velocity, channel, articulation }
  let engaged = false; // live gesture state — deliberately NOT persisted (§4: momentary, not a setting)

  const from = menu("Notes from", [["*", "any piece"], ...pieces(appIds)], state.listenFrom ?? "*", persist);
  const to = menu("Send to", pieces(appIds), state.sendTo ?? appIds[0], persist);
  const status = readout(ctx, HOLD_WORDS);

  function publishDecision(decision) {
    if (decision.release != null) {
      const attrs = noteAttrs.get(decision.release) ?? {};
      ctx.bus.publish(makeNote(FROM,
        { notes: [decision.release], gate: "off", ...(attrs.channel != null ? { channel: attrs.channel } : {}) },
        { to: to.value }));
    }
    if (decision.attack != null) {
      const attrs = noteAttrs.get(decision.attack) ?? {};
      ctx.bus.publish(makeNote(FROM, {
        notes: [decision.attack], gate: "on",
        ...(attrs.velocity != null ? { velocity: attrs.velocity } : {}),
        ...(attrs.channel != null ? { channel: attrs.channel } : {}),
        ...(attrs.articulation ? { articulation: attrs.articulation } : {}),
      }, { to: to.value }));
    }
    if (decision.attack != null || decision.release != null) {
      const down = merge.heldNotes;
      status.textContent = `One at a time: ${decision.attack == null ? "nothing sounds" : `${noteWords([decision.attack])} sounds`}${down.length ? `, held ${noteWords(down)}` : ""}`;
    }
  }

  const priority = strip("Which note wins", MONO_PRIORITIES, merge.mode, (mode) => {
    publishDecision(merge.setMode(mode));
    state.priority = mode;
    ctx.save();
  });

  function persist() {
    Object.assign(state, { listenFrom: from.value, sendTo: to.value });
    ctx.save();
  }

  // ── The hold pad (docs/DESIGN_AGENT_ANSWERS.md §4): momentary, not a
  // toggle — engaged only while actively held (pointer down / key down),
  // never left "stuck" (pointerleave/cancel/blur all release it). ──
  const ring = svgEl("svg", { viewBox: "0 0 40 40", class: "ws-hold-pad-ring", "aria-hidden": "true" });
  ring.append(svgEl("circle", { cx: 20, cy: 20, r: 16, class: "ws-hold-pad-ring-stroke" }));
  const pad = el("button", { type: "button", class: "ws-hold-pad", "aria-pressed": "false",
    "aria-label": "Hold for one note at a time" }, "Hold for one note at a time");
  pad.append(ring);

  function engage() {
    if (engaged) return;
    engaged = true;
    pad.classList.add("held");
    pad.setAttribute("aria-pressed", "true");
    status.textContent = "One note at a time while you hold.";
  }
  function disengage() {
    if (!engaged) return;
    engaged = false;
    pad.classList.remove("held");
    pad.setAttribute("aria-pressed", "false");
    publishDecision({ attack: null, release: merge.releaseAll() });
    status.textContent = HOLD_WORDS;
  }
  pad.addEventListener("pointerdown", (e) => { e.preventDefault(); try { pad.setPointerCapture(e.pointerId); } catch { /* no-op */ } engage(); });
  pad.addEventListener("pointerup", disengage);
  pad.addEventListener("pointercancel", disengage);
  pad.addEventListener("pointerleave", () => { if (engaged) disengage(); }); // never gets "stuck" if the pointer strays off
  pad.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); engage(); } });
  pad.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); disengage(); } });
  pad.addEventListener("blur", () => { if (engaged) disengage(); });

  bodyEl.append(row(from.el, to.el), priority.el, pad, status);

  const off = ctx.bus.subscribe((m) => {
    if (m.type !== "note" || !m.body || !Array.isArray(m.body.notes)) return;
    if (m.from === FROM) return; // never re-process our own output — loop guard
    if (from.value !== "*" && m.from !== from.value) return;

    if (m.body.durationMs != null || !engaged) {
      // one-shot notes, or simply disengaged: pass through unchanged.
      ctx.bus.publish(makeNote(FROM, { ...m.body }, { to: to.value }));
      return;
    }

    const isOff = m.body.gate === "off";
    for (const n of m.body.notes) {
      if (!isOff) noteAttrs.set(n, { velocity: m.body.velocity, channel: m.body.channel, articulation: m.body.articulation });
      publishDecision(isOff ? merge.noteOff(n) : merge.noteOn(n));
    }
  });
  return () => { off(); if (engaged) disengage(); };
}

export function monitorModule(ctx, bodyEl) {
  // A list to read, not a live region: a groove puts a dozen messages a second here.
  const log = el("ol", { class: "ws-log", tabindex: "0", "aria-label": "Messages, newest first" });
  const none = el("p", { class: "es-empty", text: "Every message between the modules shows here." });
  bodyEl.append(none, log);
  log.hidden = true;
  return ctx.bus.subscribe((m) => {
    none.hidden = true; log.hidden = false;
    const line = el("li", { class: "ws-logline", text: `${new Date().toLocaleTimeString()}  ${summarize(m)}` });
    log.prepend(line);
    while (log.childElementCount > 60) log.lastElementChild.remove();
  });
}

// ── Bindings: the in-app control-map editor, that RUNS the map ────────────────
// Edit a control-map (key → app command/param); the workspace runs it, so a
// keystroke fires a message on the bus and drives the real app (which receives).

const DEFAULT_BINDINGS = {
  id: "workspace-bindings", kind: "control-map", label: "Workspace bindings",
  bindings: [
    { trigger: { kind: "key", combo: "]" }, action: { app: "serpe", command: "rotate", args: { by: 1 } } },
    { trigger: { kind: "key", combo: "[" }, action: { app: "serpe", command: "rotate", args: { by: -1 } } },
    { trigger: { kind: "key", combo: "m" }, action: { app: "serpe", command: "mutate" } },
  ],
};

function comboFromKeyEvent(e) {
  const parts = [];
  if (e.ctrlKey) parts.push("ctrl");
  if (e.altKey) parts.push("alt");
  if (e.metaKey) parts.push("mod");
  if (e.shiftKey) parts.push("shift");
  const k = String(e.key).toLowerCase();
  if (!["control", "alt", "meta", "shift"].includes(k)) parts.push(k);
  return parts.join("+");
}
/**
 * Is the user typing rather than triggering?
 *
 * `contenteditable` and `role="textbox"` are included even though nothing in
 * Workspace uses either today: the cost is one test, and the failure mode if
 * one appears later is that a key binding eats every letter someone types into
 * it, which nobody would connect back to this line.
 */
const isTyping = (t) => !!t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)
  || t.isContentEditable === true
  || t.getAttribute?.("role") === "textbox");
const actionLabel = (a) => {
  const m = MANIFESTS[a.app], name = pieceName(a.app);
  if (!a.command) { const p = m?.params.find((x) => x.id === a.param); return `${name}: ${p?.label ?? a.param} to ${p ? formatValue(p, a.value) : a.value}`; }
  const words = Object.entries(a.args ?? {}).map(([k, v]) => `${k} ${v}`).join(", ");
  return `${name}: ${m?.commands.find((c) => c.name === a.command)?.label ?? a.command}${words ? `, ${words}` : ""}`;
};

let bindingsCount = 0;
function bindingsModule(ctx, bodyEl, state) {
  let map = state.map ?? DEFAULT_BINDINGS;
  const manifests = Object.values(MANIFESTS);
  const engine = createBindingEngine({ map, manifests, send: (m) => ctx.bus.publish(m) });

  // Plugin mode: host MIDI in arrives as `enkerli-midi` page events
  // (main.js relays the bridge's midiIn) — feed the SAME engine that key
  // triggers use. The control-map layer finally gets real hardware MIDI.
  const onMidi = (ev) => {
    const d = ev.detail || {};
    if (d.kind === "cc") engine.handle({ kind: "midi-cc", cc: d.cc | 0, channel: d.channel | 0 || 1, value: d.value | 0 });
    else if (d.kind === "note" && d.velocity > 0) engine.handle({ kind: "midi-note", note: d.note | 0, channel: d.channel | 0 || 1, velocity: d.velocity | 0 });
  };
  if (typeof window !== "undefined") window.addEventListener("enkerli-midi", onMidi);

  const list = el("ul", { class: "es-list" });
  const captured = { combo: "" };
  // A label NAMES; a description EXPLAINS. The hint went into the aria-label
  // briefly and made the announcement a sentence — and broke a test that looked
  // the field up by its name, which is a fair thing for a test to do.
  const hintId = `ws-keyhint-${++bindingsCount}`;
  const keyHint = el("p", { class: "es-note", id: hintId, text: "Tab moves on. Escape clears." });
  // The defaults are EXAMPLES, and saying so matters more than it looks. They
  // act on Serpe, which is only listening if a Serpe tab is open, and `[` / `]`
  // need AltGr on many layouts — which makes the combo `alt+[`, so the bare
  // binding never matches. Both make the feature look broken rather than
  // unconfigured (Alex, 2026-08-02: "'[' and ']' aren't obvious on my
  // keyboard… and they don't work in Workspace").
  //
  // The bare-letter line is the a11y half: a screen reader in browse mode
  // intercepts single letters before the page sees them, so such a binding
  // simply never fires for that user. A modifier is the thing to reach for.
  const notes = el("p", { class: "es-note",
    text: "The first three are examples for Serpe, and do nothing unless Serpe is open in another tab. Prefer a key with Ctrl or Alt: a screen reader keeps bare letters for itself, and a key that needs AltGr (like [ or ] on many keyboards) arrives as alt+[." });
  const keyInput = text("Trigger key", "", { mono: true, placeholder: "press a key", hint: "Press the key you want to bind. Tab moves on; Escape clears." });
  keyInput.readOnly = true;
  keyInput.setAttribute("aria-describedby", hintId);
  keyInput.addEventListener("keydown", (e) => {
    // Tab and Escape are NOT capturable, and that is the whole point.
    //
    // This preventDefault'd every key, so once focus landed here a keyboard-only
    // user could not leave — Tab was swallowed along with everything else. A
    // keyboard trap, WCAG 2.1.2 Level A, and axe reported zero violations on
    // this page because no automated rule can see it (a11y pass 2026-08-02).
    //
    // Tab therefore moves focus as normal and Escape clears the field. Every
    // other key is captured, which still covers everything anyone would
    // sensibly bind.
    if (e.key === "Tab") return;
    if (e.key === "Escape") { e.preventDefault(); captured.combo = ""; keyInput.value = ""; return; }
    e.preventDefault();
    captured.combo = comboFromKeyEvent(e);
    keyInput.value = captured.combo;
  });
  const names = Object.keys(MANIFESTS);
  const piece = strip("Piece", pieces(names), names[0], fillActions);
  const action = menu("Does", [], null);
  function fillActions() {
    const m = MANIFESTS[piece.value];
    action.fill([...m.commands.map((c) => [`cmd:${c.name}`, c.label]), ...m.params.map((p) => [`param:${p.id}`, `${p.label} to its default`])]);
  }
  fillActions();
  const say = (words) => ctx.say?.(words);
  const addBtn = button("Add", () => {
    if (!captured.combo) { say("Press a key for the trigger first."); keyInput.focus(); return; }
    if (!action.value) return;
    const app = piece.value, [kind, id] = action.value.split(":");
    let does;
    if (kind === "cmd") {
      const cmd = MANIFESTS[app].commands.find((c) => c.name === id);
      const args = (cmd.args ?? []).reduce((o, a) => (o[a.id] = a.default, o), {});
      does = { app, command: id, ...(Object.keys(args).length ? { args } : {}) };
    } else does = { app, param: id, value: MANIFESTS[app].params.find((x) => x.id === id).default };
    map = addBinding(map, { trigger: { kind: "key", combo: captured.combo }, action: does });
    say(`${captured.combo} now does ${actionLabel(does)}.`);
    captured.combo = ""; keyInput.value = "";
    persist();
  }, { kind: "es-primary" });

  const change = (next, words) => {
    const before = map;
    map = next; persist();
    ctx.undo?.(words, () => { map = before; persist(); });
  };
  const clearBtn = button("Remove all", () => change({ ...map, bindings: [] }, "Every key binding removed."), { kind: "es-quiet", title: "The examples too" });
  bodyEl.append(list, el("div", { class: "ws-entry" }, keyInput, addBtn), keyHint, row(piece.el, action.el, clearBtn), notes);

  function persist() { state.map = map; engine.setMap(map); ctx.save(); render(); }
  function render() {
    list.replaceChildren(...map.bindings.map((b, i) => el("li", { class: "es-list-row ws-binding" },
      el("kbd", { class: "es-num", text: b.trigger.combo }),
      el("span", { class: "ws-grow", text: actionLabel(b.action) }),
      button("Remove", () => change(removeBinding(map, i), `${b.trigger.combo} removed.`), { kind: "es-quiet es-small", label: `Remove ${b.trigger.combo}` }))));
    if (!map.bindings.length) list.append(el("li", { class: "es-empty", text: "No bindings yet." }));
    clearBtn.disabled = !map.bindings.length;
  }
  render();

  // `e.repeat` ignored: a held key used to fire the bound action on every
  // repeat, so leaning on a key machine-gunned it. That is a problem for
  // anyone whose keypresses are long — a motor impairment, sticky keys, or an
  // on-screen keyboard — and it is not what any of these actions mean.
  //
  // No preventDefault here, deliberately: a binding OBSERVES the key rather
  // than consuming it, so the browser and any assistive technology keep their
  // own shortcuts. A screen reader in browse mode intercepts bare letters
  // before the page sees them, which means such a binding simply will not fire
  // for that user — a gap in what they can reach, not a hazard, and the reason
  // a modifier is the safer thing to bind.
  const onKey = (e) => {
    if (e.repeat || isTyping(e.target)) return;
    engine.handle({ kind: "key", combo: comboFromKeyEvent(e) });
  };
  window.addEventListener("keydown", onKey);
  return () => {
    window.removeEventListener("keydown", onKey);
    if (typeof window !== "undefined") window.removeEventListener("enkerli-midi", onMidi);
  };
}

// ── Bridge: the CLI pipe's landing spot in the browser — FULL DUPLEX ─────────
// `msuite accompany --play | msuite bridge` serves SuiteMessages over SSE on
// localhost; this module subscribes and republishes them onto the bus — the
// BroadcastChannel then fans them out to every tab (Vane hears note messages
// and SOUNDS). One line of shell reaches real audio in a real browser.
//
// The other direction: this tab's OWN bus activity (a knob move, a click —
// anything published locally, not something that arrived via BroadcastChannel
// from another tab) gets POSTed back to the bridge's /send, which echoes it to
// the bridge's stdout — so `msuite accompany --play | msuite bridge | msuite
// recv` shows the browser's traffic arriving on the far end of the pipe.
// A message the bridge just handed US is never re-forwarded (recentlyIn),
// which is what keeps this from becoming an echo loop.

/** Republish one SSE data payload onto the bus. Pure over the bus — the
 *  testable half; bus.publish re-validates, so garbage never propagates. */
export function republishBridgeText(bus, text) {
  let msg;
  try { msg = JSON.parse(text); } catch { return false; }
  return bus.publish(msg);
}

/**
 * Should a bus message be forwarded back to the bridge? Only messages that
 * originated in THIS tab (`!meta.remote` — not relayed in via another tab's
 * BroadcastChannel) and that aren't something the bridge itself just handed
 * us (tracked by id in `recentIds`, a Map of id → timestamp). Pure — the
 * testable half of the forwarding decision.
 */
export function shouldForwardToBridge(msg, meta, recentIds) {
  if (!msg || meta?.remote) return false;
  return !(msg.id && recentIds.has(msg.id));
}

function bridgeModule(ctx, bodyEl, state) {
  // Plugin mode: an SSE fetch from the juce:// scheme to http://localhost is
  // exactly the kind of cross-scheme WebView behavior TESTING.md says never
  // to assume — and the plugin already IS a bridge (bus notes → host MIDI).
  if (juceAvailable()) {
    bodyEl.append(el("p", { class: "es-note ws-readout",
      text: "Only in the browser. In the plugin the host is the bridge: notes on the bus go out as MIDI, and the host’s MIDI reaches the key bindings." }));
    return () => {};
  }
  const urlInput = text("Bridge address", state.url ?? "http://localhost:8765", { mono: true });
  const status = readout(ctx, "Not connected.");
  const info = el("p", { class: "es-note" }, "Joins this page to the command line, both ways. In a terminal: ",
    el("code", { class: "es-num", text: "msuite accompany --play | msuite bridge" }));
  let source = null;
  let offForward = null;
  let inCount = 0, outCount = 0;
  const recentlyIn = new Map(); // id → receivedAt: what the bridge just gave us

  function remember(id) {
    if (!id) return;
    const now = Date.now();
    recentlyIn.set(id, now);
    for (const [k, t] of recentlyIn) if (now - t > 5000) recentlyIn.delete(k);
  }
  const paint = (label) => { status.textContent = `${label}: ${inCount} in, ${outCount} out.`; };

  function disconnect() {
    source?.close();
    source = null;
    offForward?.();
    offForward = null;
    btn.textContent = "Connect";
    status.textContent = "Not connected.";
  }
  function connect() {
    if (typeof EventSource === "undefined") { status.tell("This browser can’t connect (no EventSource)."); return; }
    disconnect();
    state.url = urlInput.value; ctx.save();
    inCount = 0; outCount = 0;
    const base = urlInput.value.replace(/\/$/, "");
    source = new EventSource(`${base}/events`);
    btn.textContent = "Disconnect";
    status.tell("Connecting.");
    source.onopen = () => { paint("Connected"); ctx.say?.("The bridge is connected."); };
    source.onerror = () => { status.textContent = "Trying again. Is the bridge running?"; };
    source.onmessage = (e) => {
      let msg;
      try { msg = JSON.parse(e.data); } catch { return; }
      remember(msg.id);
      if (republishBridgeText(ctx.bus, e.data)) { inCount++; paint("Connected"); }
    };
    offForward = ctx.bus.subscribe((msg, meta) => {
      if (typeof fetch !== "function" || !shouldForwardToBridge(msg, meta, recentlyIn)) return;
      fetch(`${base}/send`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(msg) })
        .then(() => { outCount++; paint("Connected"); })
        .catch(() => {});
    });
  }
  const btn = button("Connect", () => { if (source) { disconnect(); ctx.say?.("The bridge is disconnected."); } else connect(); }, { kind: "es-primary" });

  bodyEl.append(el("div", { class: "ws-entry" }, urlInput, btn), status, info);
  return () => disconnect();
}

// ── GloriArp: the accompaniment engine as a STANDALONE surface ───────────────
// The same isomorphic pipeline the CLI runs (@enkerli/accompaniment groove)
// running IN the browser: pick a style, a progression, a rhythm, the
// articulation knobs — press play and the bassline goes out as control-plane
// `note` messages, so the Vane tab SOUNDS it. ⬇ .mid hands the identical
// take to a DAW/plugin (same bytes the CLI writes — one engine everywhere).

import { groove, looksLikeModel, parseModel, parsePhrase, samplePhrase } from "@enkerli/accompaniment";
import { formatLeadsheet } from "@enkerli/theory";
import { juceAvailable, saveFileNative, openFileNative, juceOn, b64ToBytes } from "./juce-bridge.js";
import walkingBass from "../../packages/accompaniment/vectors/source-walking-bass.json";
import funkGhost from "../../packages/accompaniment/vectors/source-funk-ghost.json";
import bossa from "../../packages/accompaniment/vectors/source-bossa.json";
import twoFeel from "../../packages/accompaniment/vectors/source-two-feel.json";

export const GROOVE_STYLES = {
  "walking-bass": walkingBass, "funk-ghost": funkGhost, "bossa": bossa, "two-feel": twoFeel,
};

/**
 * Perform a phrase as timed `note` messages on the bus. Injectable clock and
 * timers (the testable half); scheduling is off ONE absolute start per pass,
 * so loops never drift — the same discipline as the CLI's performPhrase.
 *
 * LIVE LOOPS (docs/GLORIARP_NEXT.md, slice B): `start` also accepts a
 * FUNCTION (pass → phrase). It's called fresh at every pass boundary, so
 * knob changes, a new progression off the bus, and per-pass morphing all
 * take effect at the end of the current loop — no stop/regenerate. A pass
 * whose regeneration throws keeps the previous phrase sounding (mid-edit
 * errors never silence a groove — the Serpe rule, applied here). hold and
 * resume keep the place, mid-bar (timeline.js).
 */
export function createGroovePlayer({ bus, now, schedule, clear }) {
  const time = createTimeline({ now, schedule, clear });
  let running = false;
  const stop = () => { running = false; time.clear(); };
  // `extra` is read FRESH per note, like every other knob: it is a function so
  // turning timbre mid-loop lands on the next note rather than the next start.
  function start(phraseOrFn, { bpm = 100, loop = false, to = "vane", onPass, onEnd, extra } = {}) {
    stop();
    running = true;
    const build = typeof phraseOrFn === "function" ? phraseOrFn : () => phraseOrFn;
    // Read at every pass boundary, so that the tempo and Loop land with the other settings.
    const tempo = typeof bpm === "function" ? bpm : () => bpm;
    const again = typeof loop === "function" ? loop : () => loop;
    let lastTake = null;
    const schedulePass = (pass, startAt) => {
      let take;
      try {
        const built = build(pass);
        // A build may return a bare phrase or a full groove result — with
        // inflections, each note ships its own articulation envelope.
        take = built && built.phrase ? built : { phrase: built };
      } catch (e) { take = lastTake; if (onPass) onPass(pass, null, e); }
      if (!take || !take.phrase) { running = false; onEnd?.(); return; }
      lastTake = take;
      const phrase = take.phrase;
      const infByIndex = new Map((take.inflections || []).map((n) => [n.index, n]));
      const msPerTick = 60000 / (tempo() * phrase.ticksPerBeat);
      const periodMs = phrase.lengthTicks * msPerTick;
      if (onPass) onPass(pass, phrase, null);
      phrase.events.forEach((e, i) => {
        if (e.note === undefined) return;
        const inf = infByIndex.get(i);
        time.at(startAt + e.onset * msPerTick, () => {
          if (!running) return;
          bus.publish(makeNote("external", {
            notes: [e.note], velocity: e.velocity,
            durationMs: Math.max(1, Math.round(e.duration * msPerTick)),
            ...(inf && { articulation: inf.articulation, env: inf.envelope, attack: inf.attack, glideMs: inf.glideMs ?? 0 }),
            ...(extra ? extra() : null),
          }, { to }));
        });
      });
      if (again() || onEnd) time.at(startAt + periodMs, () => {
        if (!running) return;
        if (again()) schedulePass(pass + 1, startAt + periodMs); else { running = false; onEnd?.(); }
      });
    };
    schedulePass(0, time.now());
  }
  return { start, stop, hold: () => time.hold(), resume: () => time.resume(), isRunning: () => running && !time.held };
}

function gloriarpModule(ctx, bodyEl, state) {
  const S = (k, d) => state[k] ?? d;
  const groovePlayer = createGroovePlayer({ bus: ctx.bus });
  const status = readout(ctx, "Type a progression and press Play.");

  // Imported sources (phrase.json OR model.json — msuite style learn output,
  // a MIDIcurator export, anything honoring the contracts): session-local,
  // added to the same style list the bundled CC0 vectors live in. A MODEL
  // samples a fresh take per pass (parity with the CLI's `accompany
  // --source` dispatch); a PHRASE is used exactly like a bundled style.
  const imported = new Map(); // name → { kind: "phrase"|"model", value }

  const progression = text("Progression, a bar between each |", S("progression", "Dm7 | G7 | Cmaj7 | A7"), { mono: true });
  const style = strip("Style", Object.keys(GROOVE_STYLES).map((s) => [s, s.replace(/-/g, " ")]), GROOVE_STYLES[S("style", "")] ? state.style : "walking-bass");
  // Styles from files join the four that come with the module; from the sixth on, a menu shows them all.
  let styles = style;
  const styleHost = el("div", {}, style.el);
  function addStyle(name) {
    const known = [...Object.keys(GROOVE_STYLES), ...imported.keys()].map((s) => [s, GROOVE_STYLES[s] ? s.replace(/-/g, " ") : s]);
    styles = known.length > 5 ? menu("Style", known, name) : strip("Style", known, name);
    styleHost.replaceChildren(styles.el);
  }
  function importJsonText(text, filename) {
    const name = filename.replace(/\.json$/i, "");
    try {
      let parsed;
      try { parsed = JSON.parse(text); } catch { throw new Error("not JSON"); }
      if (looksLikeModel(parsed)) {
        const model = parseModel(text);
        imported.set(name, { kind: "model", value: model });
        status.tell(`Opened “${name}”, a style learned from ${model.takes} takes over ${model.frame.symbol}: a fresh take each time round.`);
      } else {
        const phrase = parsePhrase(text);
        imported.set(name, { kind: "phrase", value: phrase });
        status.tell(`Opened “${name}”, a phrase of ${phrase.events.length} notes (${phrase.role}).`);
      }
      addStyle(name);
    } catch (err) {
      status.tell(`“${filename}” can’t be opened: ${(err && err.message) || err}`);
    }
  }
  // Plugin: <input type="file"> doesn't work under WKWebView (enkerli-juce
  // FileImport.h) — the native picker answers "enkerliOpenFile" with a
  // fileOpened event ({name, b64}). Only .json is ours (another module could
  // own .mid on the same channel later). Browser: the input element, as
  // always.
  const offFileOpened = juceOn("fileOpened", (data) => {
    const name = data && data.name, b64 = data && data.b64;
    if (!name || !b64 || !/\.json$/i.test(name)) return;
    importJsonText(new TextDecoder().decode(b64ToBytes(b64)), name);
  });
  const fileInput = el("input", { type: "file", accept: ".json,application/json", hidden: "", "aria-label": "Style file", onchange: (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => importJsonText(String(reader.result), file.name);
    reader.readAsText(file);
    fileInput.value = ""; // allow re-importing the same filename later
  } });
  const importBtn = button("Open a style…", () => { if (!openFileNative("*.json")) fileInput.click(); },
    { title: "A phrase.json or style-model.json file, from msuite style learn or MIDIcurator" });
  const rhythm = text("Rhythm, in UPI notation", S("rhythm", ""), { mono: true, placeholder: "the style’s own, or E(3,8)" });
  const seed = number("Take", S("seed", 42), { min: 0, max: 9999 });
  const bpm = number("Tempo", S("bpm", 100), { min: 30, max: 300, format: (v) => `${Math.round(v)} BPM` });
  const gate = strip("Note lengths", ["legato", "tenuto", "staccato", "mixed"], S("gate", "legato"));
  const dynamics = share("Dynamics", S("dynamics", 0.6), { ends: ["even", "wide"] });
  const rests = share("Rests", S("rests", 0), { ends: ["none", "many"] });
  const anticipation = share("Push", S("anticipation", 0), { ends: ["on the beat", "ahead of it"] });
  const variety = share("Variety", S("variety", 0));
  const pocket = share("Pocket", S("pocket", 0), { ends: ["on the grid", "loose"] });
  const morph = share("Change each time", S("morph", 0), { ends: ["the same", "all new"] });
  const inflect = share("Articulation", S("inflect", 0));
  // Timbre: how far the ARTICULATION colours Vane's tone, on top of tonguing.
  // 0 by default, so Vane sounds exactly as it did until this is turned up.
  // It rides on the note (like attack/glide/env), so it only reaches an
  // instrument that knows what to do with it.
  const timbre = share("Tone follows articulation", S("timbre", 0));
  const loop = onOff("Loop", S("loop", true));

  function build(pass = 0) {
    // Read every control LIVE: this runs at each pass boundary, so a knob
    // turned (or a progression received off the bus) lands on the next loop.
    const opts = {
      progression: progression.value,
      seed: seed.value,
      bpm: bpm.value,
      gate: gate.value,
      dynamics: dynamics.value,
      rests: rests.value,
      anticipation: anticipation.value,
      variety: variety.value,
      pocket: pocket.value,
      morph: morph.value,
      inflect: inflect.value,
      pass,
      ...(rhythm.value.trim() && { rhythm: rhythm.value.trim() }),
    };
    Object.assign(state, opts, { style: styles.value, loop: loop.value, timbre: timbre.value });
    ctx.save();
    const im = imported.get(styles.value);
    const source = !im ? GROOVE_STYLES[styles.value]
      : im.kind === "model" ? samplePhrase(im.value, { seed: opts.seed, pass })
      : im.value;
    if (!source) throw new Error(`unknown style “${styles.value}”`);
    return groove(source, opts);
  }
  // The time round being heard, from 0. The player counts from where it was
  // started, so starting elsewhere is an OFFSET rather than a change to it: it
  // asks for pass i, it gets `from + i`. Persisted, so closing the panel
  // mid-drift and coming back does not silently rewind the groove.
  let passNo = Number(S("passNo", 0)) || 0;
  const keepPass = (p) => { passNo = Math.max(0, p); state.passNo = passNo; ctx.save(); };

  function startFrom(p) {
    const from = Math.max(0, p);
    keepPass(from);
    groovePlayer.stop();
    try {
      build(from); // validate now so an immediate error is immediate
      groovePlayer.start((i) => build(from + i), {
        bpm: () => bpm.value, loop: () => loop.value,
        extra: () => (timbre.value > 0 ? { timbre: timbre.value } : null),
        onEnd: () => { transport.ended(); status.textContent = `Played once: time round ${passNo + 1}.`; },
        onPass: (i, phrase, err) => {
          const n = from + i;
          if (err) { status.textContent = `Time round ${n + 1} can’t be made (${err.message || err}), so the last one plays again.`; return; }
          if (n !== passNo) keepPass(n);
          /* Timbre rides on the ARTICULATION, and articulations only ship on
             inflected notes — so timbre with inflect at 0 is a knob doing
             nothing. Same trap as morph with nothing to re-roll: say so. */
          const inert = timbre.value > 0 && !inflect.value;
          status.textContent = `Time round ${n + 1} of take ${seed.value}: ${phrase.events.length} notes over ${progression.value}.`
            + (loop.value ? " What you change lands the next time round." : "")
            + (inert ? " Tone follows articulation needs Articulation above 0." : "");
        },
      });
      return true;
    } catch (e) { status.tell(`This can’t be played: ${e && e.message || e}`); return false; }
  }
  const jump = (p) => { if (startFrom(p)) { ctx.players?.used(transport); transport.going(); } else transport.ended(); };
  const transport = player(ctx, {
    label: "GloriArp",
    start: () => startFrom(passNo),
    hold: () => { groovePlayer.hold(); status.textContent = `Paused in time round ${passNo + 1}.`; },
    resume: () => { groovePlayer.resume(); status.textContent = `Time round ${passNo + 1} of take ${seed.value}.`; },
    back: () => { groovePlayer.stop(); keepPass(0); status.textContent = "Back to the first time round."; },
  });

  // ProgGenie (or anything) → this module: a `progression` message on the bus
  // carries the canonical Progression; adopt it as the bar-notation text. If
  // we're looping, it simply takes effect at the next pass — live handoff.
  const offProg = ctx.bus.subscribe((msg) => {
    if (msg.type !== "progression" || !msg.body || !msg.body.prog) return;
    try {
      const text = formatLeadsheet(msg.body.prog);
      if (!text.trim()) return;
      progression.value = text;
      state.progression = text; ctx.save();
      status.textContent = `A progression from ${pieceName(msg.from)}. ` + (transport.playing ? "It lands the next time round." : "Press Play to hear it.");
    } catch { /* not a formattable progression — leave the field alone */ }
  });
  function download() {
    try {
      // The pass you are HEARING, not pass 0: exporting the first take instead
      // would quietly hand back a different groove from the one that made you
      // reach for the button.
      const r = build(passNo);
      const safeStyle = styles.value.replace(/[^A-Za-z0-9_-]+/g, "-");
      const name = `gloriarp-${safeStyle}-s${seed.value}${passNo ? `p${passNo}` : ""}.mid`;
      // Plugin: a blob: anchor kills the page under the juce:// scheme
      // (TESTING.md) — the bytes go over the bridge to a native save
      // (FileChooser on desktop, share sheet on iPadOS) instead.
      if (saveFileNative(name, r.smf)) {
        status.tell(`Saving ${name}.`);
        return;
      }
      const blob = new Blob([r.smf], { type: "audio/midi" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = name;
      a.click();
      URL.revokeObjectURL(a.href);
      status.tell(`Downloaded ${a.download}, for a DAW or another piece.`);
    } catch (e) { status.tell(`This can’t be saved: ${e && e.message || e}`); }
  }

  // The same three questions Drum Style answers, asked of a groove that LOOPS
  // rather than fires once — so they jump the loop instead of re-sending. Morph
  // is how much re-rolls BETWEEN passes, so it only shows once the loop moves
  // on, which is why it lands next pass rather than restarting.
  const moreChange = button("More change", () => {
    const next = morph.value + 0.25;
    morph.value = next > 1 ? 0 : next;
    state.morph = morph.value; ctx.save();
    /* Morph re-rolls the expression stage, and that stage only runs when
       something is there to vary. With variety, pocket and rests all at 0 — the
       defaults — morph has nothing to act on and every pass comes out
       identical, which reads as a dead button rather than a groove that was
       never going to move. Say so instead. */
    const now = `Change each time: ${Math.round(morph.value * 100)}%.`;
    status.tell(!variety.value && !pocket.value && !rests.value ? `${now} Nothing to change yet: raise Variety, Pocket or Rests.`
      : transport.playing ? `${now} It lands the next time round.` : now);
  }, { title: "A quarter more change each time round, then back to none" });

  const how = el("div", {});
  const section = createSection(how, { title: "How it plays", open: false });
  section.body.append(gate.el, sliders(dynamics, rests, anticipation, variety, pocket, morph, inflect, timbre), rhythm);
  bodyEl.append(progression, styleHost, row(transport.el, loop.el), status,
    row(button("Next time round", () => jump(passNo + 1), { title: "With Change each time above 0, the groove drifts" }),
      button("Another take", () => { seed.value = seed.value >= 9999 ? 0 : seed.value + 1; jump(0); }, { title: "A different take of the same style, from the first time round" }),
      moreChange),
    sliders(bpm, seed), how,
    row(importBtn, button("Save as MIDI", download, { title: "The take you are hearing, for a DAW or another piece" })), fileInput);
  return () => { groovePlayer.stop(); transport.destroy(); offProg && offProg(); offFileOpened(); };
}

// ── Progression: ProgGenie-lite — generate or type changes, put them on the
// bus. The GloriArp module (and anything else) adopts `progression` messages,
// so the compose→accompany loop closes INSIDE the workspace.
export function progressionModule(ctx, bodyEl, state) {
  const S = (k, d) => state[k] ?? d;
  const chords = text("Progression, a bar between each |", S("text", ""), { mono: true, placeholder: "Dm7 | G7 | Cmaj7" });
  const tonic = menu("Tonic", ["C", "D♭", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"], S("tonic", "C"));
  const mode = strip("Mode", ["major", "minor"], S("mode", "major"));
  const len = number("Bars", S("len", 4), { min: 2, max: 32 });
  const seed = number("Take", S("seed", 1), { min: 0, max: 9999 });
  const status = readout(ctx, "Type chords, or let it write some.");

  function persist() {
    Object.assign(state, { text: chords.value, tonic: tonic.value, mode: mode.value, len: len.value, seed: seed.value });
    ctx.save();
  }
  function generate() {
    try {
      const labels = generateLabels(transitionTables[mode.value], mode.value,
        { length: len.value, seed: seed.value });
      const key = { tonic: tonic.value, mode: mode.value };
      chords.value = labels.map((l) => realizeLabel(l, key)?.symbol ?? l).join(" | ");
      persist();
      status.tell(`Take ${seed.value}: ${chords.value}`);
    } catch (e) { status.tell(`No progression made: ${e && e.message || e}`); }
  }
  function publish() {
    try {
      const prog = parseLeadsheet(chords.value, { tonic: tonic.value, mode: mode.value });
      if (!prog.sections.some((s) => s.bars.length)) { status.tell("There are no chords to send yet."); return; }
      persist();
      ctx.bus.publish(makeMessage(FROM, "progression", { prog }));
      status.tell("Sent. GloriArp and PCS Pads pick it up.");
    } catch (e) { status.tell(`These chords can’t be read: ${e && e.message || e}`); }
  }

  bodyEl.append(
    el("div", { class: "ws-entry" }, chords, button("Send", publish, { kind: "es-primary" })),
    status, row(button("Write one", generate, { title: "From how often each chord follows another in the corpus" }), tonic.el, mode.el),
    sliders(len, seed));
}

const TARGETS = [["vane", "Vane"], ["drums", "Drum Kit"], ["*", "all"]];
// `drums` addresses the Drum Kit module specifically. Without it the only way
// to reach the kit was `all`, which also sounds Vane — so a drum pattern played
// a pitched reed alongside it.
const target = (state, save) => strip("Send to", TARGETS, TARGETS.some(([v]) => v === state.to) ? state.to : "vane", save);

// ── Keys: a playable surface — presses become bus `note` messages (Vane tab in
// the browser; real host MIDI in the plugin, for free). The pads are the
// suite's pitch grid: rows a fourth apart, one Tab stop, arrows between pads.
export function keysModule(ctx, bodyEl, state) {
  const S = (k, d) => state[k] ?? d;
  const down = new Map(); // a held pad → the note it started, until it comes up
  const save = () => {
    Object.assign(state, { octave: octave.value, vel: vel.value, dur: dur.value, to: to.value });
    ctx.save();
  };
  const octave = number("Lowest octave", S("octave", 4), { min: 0, max: 8, onChange: (v) => { pads.update({ baseMidi: (v + 1) * 12 }); save(); } });
  const vel = number("Velocity", S("vel", 96), { min: 1, max: 127, onChange: save });
  // At its left end a note lasts as long as the pad is held, which is what Mono
  // Merge listens for. The host MIDI of the plugin has no held notes yet
  // (juce-bridge.js), so a set length stays the default.
  const dur = number("Note length", S("dur", 300), { min: 0, max: 4000, step: 10, format: (v) => (v ? `${v} ms` : "while held"), ends: ["while held", "long"], onChange: save });
  const to = target(state, save);

  const send = (body, dest) => ctx.bus.publish(makeNote(FROM, body, { to: dest }));
  function release(id) {
    const n = down.get(id);
    if (!n) return;
    down.delete(id);
    send({ notes: [n.note], gate: "off" }, n.to);
  }
  function play({ type, id, pitch }) {
    if (type === "off") { release(id); return; }
    if (type !== "on") return;
    const note = Math.max(0, Math.min(127, Math.round(pitch)));
    if (dur.value) send({ notes: [note], velocity: vel.value, durationMs: dur.value }, to.value);
    else { release(id); down.set(id, { note, to: to.value }); send({ notes: [note], velocity: vel.value, gate: "on" }, to.value); }
  }
  const board = el("div", { class: "ws-pitches" });
  bodyEl.append(board, to.el, sliders(octave, vel, dur));
  const pads = createPitchGrid(board, { pads: "chromatic-square", rows: 3, baseMidi: (octave.value + 1) * 12, labels: "note", label: "Pads", onNote: play });
  return () => { for (const id of [...down.keys()]) release(id); pads.destroy(); };
}

// ── Pattern Player: makes the Pattern module AUDIBLE — the latest `pattern`
// message on the bus, played as a looping voice (16ths at the bpm). In the
// plugin the notes exit as host MIDI: an instant metronome/drum lane.
export function playerModule(ctx, bodyEl, state) {
  const S = (k, d) => state[k] ?? d;
  // One entry per lane: its steps, its accents, and its own phase. Lanes
  // advance INDEPENDENTLY (INTENT D5) — each gets its own chain of times rather
  // than sharing one counter, which is what makes 3-against-4 actually
  // interlock instead of quantising to a common grid.
  let lanes = [], label = "—";
  const time = createTimeline();
  let running = false;

  const save = () => { Object.assign(state, { bpm: bpm.value, note: note.value, to: to.value, lock: lock.value }); ctx.save(); };
  const bpm = number("Tempo", S("bpm", 120), { min: 30, max: 300, format: (v) => `${Math.round(v)} BPM`, onChange: save });
  // Shown only when it is used: a lane that names its drum carries its own GM
  // note. It read "note 37" while playing a full GM-mapped kit, which invited
  // the reasonable conclusion that everything was on note 37.
  const note = number("Note for lanes that name none", S("note", 37), { min: 0, max: 127, format: (v) => `${v}, ${noteWords([v])}`, onChange: save });
  note.el.title = "The second such lane gets the next note up, and so on";
  const lock = strip("Lanes", [["cycle", "share the cycle", "Every lane fits the first lane’s length: polyrhythm"], ["step", "share the step", "Every step is a 16th, and lanes of other lengths drift: polymeter"]], S("lock", "cycle"), save);
  const to = target(state, save);
  const status = readout(ctx, "Waiting for a pattern on the bus.");

  const bits = (mask, n) => Array.from({ length: n }, (_, i) => Math.floor(mask / 2 ** i) % 2); // leftmost = LSB

  const off = ctx.bus.subscribe((m) => {
    if (m.type !== "pattern" || !m.body) return;
    const b = m.body;
    // Poly-aware since 2026-08-02. Falls back to steps/mask so a mono sender
    // (or an older one) still plays — the protocol guarantees lanes[0] and
    // steps/mask describe the same lane, so this is a choice of detail, not of
    // meaning.
    const src = Array.isArray(b.lanes) && b.lanes.length ? b.lanes : [{ steps: b.steps, mask: b.mask, name: b.name }];
    lanes = src.map((L) => ({
      steps: bits(L.mask, L.steps),
      accents: L.accents ? bits(L.accents, L.steps) : null,
      longs: L.longs ? bits(L.longs, L.steps) : null,
      lsRatio: L.lsRatio ?? 2,
      name: L.name ?? null,
      note: Number.isInteger(L.note) ? L.note : null,
      idx: -1,
    }));
    note.el.hidden = lanes.every((l) => l.note != null);
    label = b.name || `${b.steps} steps`;
    const words = `${label}${lanes.length > 1 ? `, ${lanes.length} lanes` : ""}`;
    // New lanes start from the top: at once while playing, or when a pause ends.
    if (!running) status.textContent = `${words}. Press Play.`;
    else if (time.held) { time.clear(); time.hold(); time.at(time.now(), rolling); status.textContent = `Paused. ${words} plays next.`; }
    else { rolling(); status.textContent = `Playing ${words}.`; }
  });

  const stepMs = () => 60000 / bpm.value / 4;   // a 16th

  /**
   * How long ONE step of this lane lasts.
   *
   *   cycle (default)  every lane spans the same cycle, lengthed by lane 1 —
   *                    polyrhythm. A 7-step lane against an 8-step lane has
   *                    longer steps.
   *   step             every lane's step is a 16th — polymeter. Lanes of
   *                    different lengths drift and realign at their lcm.
   *
   * Default is `cycle` to match the plugin's Poly Lock and `msuite upi --midi
   * --lock`. Three renderings of the same notation disagreeing about this is
   * exactly the bug A1 was filed for.
   */
  function laneStepMs(lane) {
    if (lock.value === "step" || !lanes.length) return stepMs();
    return (lanes[0].steps.length * stepMs()) / lane.steps.length;
  }

  /** Relative length of the hit at this lane's current step. 1 without LS. */
  function longScale(lane) {
    if (!lane.longs) return 1;
    const onsets = lane.steps.filter(Boolean).length || 1;
    const longs = lane.steps.reduce((a, v, i) => a + (v && lane.longs[i] ? 1 : 0), 0);
    const mean = (longs * lane.lsRatio + (onsets - longs)) / onsets;
    return (lane.longs[lane.idx] ? lane.lsRatio : 1) / mean;
  }

  function tickLane(li, at) {
    if (!running) return;
    const lane = lanes[li];
    if (!lane) return;
    lane.idx = (lane.idx + 1) % lane.steps.length;
    if (lane.steps[lane.idx]) {
      const accented = !!(lane.accents && lane.accents[lane.idx]);
      // Accent = louder AND transposed, matching the plugin and `upi --midi`
      // (accentVelocity / accentPitchOffset +5). A receiver that only heard a
      // velocity change would not match a capture.
      const base = lane.note ?? note.value + li;
      ctx.bus.publish(makeNote(FROM, {
        notes: [Math.min(127, base + (accented ? 5 : 0))],
        velocity: accented ? 127 : 100,
        // A LONG hit lasts `lsRatio` times a short one, normalised so the cycle
        // still fills the same time — the rule `upi --wav` uses, so the
        // Workspace and the file agree about which hat rings.
        durationMs: Math.max(20, Math.round(laneStepMs(lane) * 0.9 * longScale(lane))),
      }, { to: to.value }));
    }
    const next = at + laneStepMs(lane);
    time.at(next, () => tickLane(li, next));
  }

  /** Every lane from its first step, now. */
  function rolling() {
    time.clear();
    const now = time.now();
    lanes.forEach((l, i) => { l.idx = -1; tickLane(i, now); });
  }
  const transport = player(ctx, {
    label: "Pattern Player",
    start() {
      if (!lanes.length) { status.tell("No pattern yet: send one from the Pattern module."); return false; }
      running = true; rolling();
      status.textContent = `Playing ${label}.`;
      return true;
    },
    hold() { time.hold(); status.textContent = `Paused in ${label}, at step ${lanes[0].idx + 1} of ${lanes[0].steps.length}.`; },
    resume() { time.resume(); status.textContent = `Playing ${label}.`; },
    back() { running = false; time.clear(); status.textContent = lanes.length ? `${label}, from the start.` : "Waiting for a pattern on the bus."; },
  });

  bodyEl.append(row(transport.el), status, to.el, sliders(bpm, note), lock.el);
  return () => { running = false; time.clear(); transport.destroy(); off(); };
}

// ── Rhythm Analysis: the UPI lens on whatever pattern crosses the bus —
// evenness, balance, syncopation, notations. Analysis as a bus citizen.
export function rhythmAnalysisModule(ctx, bodyEl) {
  const out = readout(ctx, "Waiting for a pattern on the bus.");
  const detail = el("dl", { class: "ws-facts" });
  const off = ctx.bus.subscribe((m) => {
    if (m.type !== "pattern" || !m.body) return;
    const n = m.body.steps;
    const steps = Array.from({ length: n }, (_, i) => Math.floor(m.body.mask / 2 ** i) % 2);
    const a = analyse(steps);
    const s = analyzeSyncopation(steps, n);
    out.textContent = `${m.body.name || "Pattern"}: ${a.k} onsets in ${n} steps`;
    const sync = s?.overallSyncopation;
    detail.replaceChildren(...[["Evenness", a.evenness.toFixed(3)], ["Balanced", a.balanced ? "yes" : "no"],
      ["Syncopation", typeof sync === "number" ? `${sync.toFixed(3)}${s.level ? `, ${s.level}` : ""}` : "none"],
      ["Steps between onsets", a.intervals.join(" ")], ["Hex", a.hex], ["Decimal", String(a.decimal)]]
      .flatMap(([k, v]) => [el("dt", { text: k }), el("dd", { class: "es-num", text: v })]));
  });
  bodyEl.append(out, detail);
  return () => off();
}

// ── Chord Namer: names what flows by — `note` and `chord` messages get the
// theory dictionary's verdict (the MIDIsplainer instinct, as a module).
export function chordNamerModule(ctx, bodyEl) {
  const out = el("p", { class: "ws-chordname", text: "No chord yet" });
  const info = readout(ctx, "Play a chord on the bus and its name shows here.");
  const off = ctx.bus.subscribe((m) => {
    let pitches = null;
    if (m.type === "note" && Array.isArray(m.body?.notes)) pitches = m.body.notes;
    else if (m.type === "chord" && Array.isArray(m.body?.notes)) pitches = m.body.notes;
    if (!pitches || !pitches.length) return;
    const match = detectChord(pitches);
    const names = noteWords(pitches);
    out.textContent = match ? match.symbol : (pitches.length === 1 ? names : "No name for this one");
    info.textContent = names;
  });
  bodyEl.append(out, info);
  return () => off();
}

// ── Recorder: a message looper — capture bus traffic with its timing, play
// it back (re-identified so the bus dedupe never eats it), loop it. Knob
// rides, notes, whole scenes: if it crossed the bus, it can come back.
export function recorderModule(ctx, bodyEl, state) {
  let tape = state.tape ?? [];   // { atMs, msg }
  let kept = [];                 // the tape before the one being made
  let recording = false, recT0 = 0, playing = false;
  const time = createTimeline();
  const count = (n) => `${n} message${n === 1 ? "" : "s"}`;
  const about = () => (tape.length ? `${count(tape.length)} on tape, ${(tape[tape.length - 1].atMs / 1000).toFixed(1)} seconds.` : "The tape is empty.");
  const status = readout(ctx, about());
  const loop = onOff("Loop", Boolean(state.loop), (on) => { state.loop = on; ctx.save(); });

  const off = ctx.bus.subscribe((m) => {
    if (!recording || playing) return;
    if (m.type === "manifest") return; // chatter, not performance
    tape.push({ atMs: Date.now() - recT0, msg: m });
    status.textContent = `Recording: ${count(tape.length)}.`;
  });

  function record(on) {
    if (on) {
      playing = false; time.clear(); transport.ended(); // a tape can't play while it is made
      kept = tape; tape = []; recording = true; recT0 = Date.now();
      status.tell("Recording what crosses the bus.");
      return;
    }
    recording = false;
    // An empty take over a full tape is a slip, not a wish.
    if (!tape.length && kept.length) { tape = kept; status.tell(`Nothing crossed the bus, so the last tape stays: ${about()}`); }
    else status.tell(about());
    state.tape = tape; ctx.save();
  }
  const rec = onOff("Record", false, record);

  function roll() {
    const span = Math.max(tape[tape.length - 1].atMs + 50, 100);
    const schedulePass = (passStart) => {
      for (const { atMs, msg } of tape) time.at(passStart + atMs, () => {
        if (!playing) return;
        // Re-identify: the bus dedupes by id, so a replay must be a NEW message.
        ctx.bus.publish({ ...msg, id: `rec-${Math.random().toString(36).slice(2)}`,
          sentAt: new Date().toISOString().replace(/\.\d{3}Z$/, "Z") });
      });
      time.at(passStart + span, () => {
        if (!playing) return;
        if (loop.value) { schedulePass(passStart + span); return; }
        playing = false; transport.ended(); status.textContent = `Played once. ${about()}`;
      });
    };
    schedulePass(time.now());
  }
  const transport = player(ctx, {
    label: "Recorder",
    start() {
      if (recording) { rec.value = false; record(false); }
      if (!tape.length) { status.tell("The tape is empty: record something first."); return false; }
      playing = true; time.clear(); roll();
      status.textContent = `Playing ${count(tape.length)}.`;
      return true;
    },
    hold() { time.hold(); status.textContent = "Paused."; },
    resume() { time.resume(); status.textContent = `Playing ${count(tape.length)}.`; },
    back() { playing = false; time.clear(); status.textContent = about(); },
  });

  bodyEl.append(row(rec.el, transport.el, loop.el), status);
  return () => { playing = false; recording = false; time.clear(); transport.destroy(); off(); };
}

// ── Vane Synth: the SYNTH ITSELF in the page — the plugin's real DSP
// (vane-dsp.wasm, the same voice the C++ ships) in an audio worklet, fed by
// the bus. No second tab: notes and control-surface knob turns sound HERE.
// The worklet source and wasm are bundled (text/binary loaders), so this
// works from any origin — file://, juce://, GitHub Pages alike.

import workletText from "./vane-worklet.txt";
import { applyVaneParam, applyVaneNote, vaneIdToWasm } from "../vane/control.js";

/** Subscribe a bus to a Vane voice's post fn (exported for tests: the same
 *  param-or-note routing the Vane TAB uses, minus the BroadcastChannel). */
export function wireVaneBus(bus, post) {
  const idToWasm = vaneIdToWasm();
  return bus.subscribe((m) => { applyVaneParam(post, idToWasm, m) || applyVaneNote(post, m); });
}

/**
 * The switch for a module that makes sound: "Sound, off" and "Sound, on".
 *
 * It shows the REAL state of the audio, never the wish: a context we asked to
 * resume and that is still suspended must not read as on. Alex once took a
 * filled "power" button for already-on (2026-08-02) and concluded that a module
 * that had never been switched on was broken. Off suspends the context, which
 * is also the polite thing to do with an audio graph nobody is listening to.
 */
function soundSwitch(turn) {
  const s = onOff("Sound", false, (on) => { s.value = !on; turn(on); });
  s.toggle.el.title = "Browsers start sound only when you press something";
  return s;
}

export function vaneSynthModule(ctx, bodyEl) {
  let audioCtx = null, node = null, offBus = null;
  const status = readout(ctx, "Turn Sound on, then play Keys, GloriArp or the Pattern Player.");
  const post = (msg) => { if (node) node.port.postMessage(msg); };

  // The hard-won Vane lesson (apps/vane/synth-main.js): building once is not
  // enough — a suspended AudioContext must be resumed on a USER GESTURE, and
  // the status must stay honest (never claim ready while suspended).
  const sound = soundSwitch(async (wantOn) => {
    if (!wantOn) { post({ type: "allOff" }); await audioCtx?.suspend(); paint(); return; }
    await power();
  });
  async function power() {
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        audioCtx.onstatechange = paint;
        const url = URL.createObjectURL(new Blob([workletText], { type: "text/javascript" }));
        await audioCtx.audioWorklet.addModule(url);
        URL.revokeObjectURL(url);
        node = new AudioWorkletNode(audioCtx, "vane-voice", { numberOfInputs: 0, outputChannelCount: [2] });
        node.connect(audioCtx.destination);
        // Dynamic import: esbuild inlines the wasm bytes into the bundle
        // (binary loader); environments without Web Audio never reach here,
        // and vitest's vite (which can't parse wasm imports) never sees it.
        const { default: vaneDspWasm } = await import("../vane/synth/vane-dsp.wasm");
        node.port.postMessage({ type: "wasm", bytes: vaneDspWasm.buffer ?? vaneDspWasm });
        offBus = wireVaneBus(ctx.bus, post);
      }
      if (audioCtx.state !== "running") await audioCtx.resume();
      paint();
    } catch (e) { status.tell(`Sound can’t start: ${e && e.message || e}`); }
  }
  function paint() {
    if (!audioCtx) return;
    const on = audioCtx.state === "running";
    sound.value = on;
    status.textContent = on
      ? "Sound is on: notes for Vane, and its settings, sound here."
      : "Sound is off.";
  }

  bodyEl.append(row(sound.el, button("All notes off", () => post({ type: "allOff" }), { kind: "es-quiet" })), status,
    el("p", { class: "es-note", text: "The same sound engine as the Vane plugin." }));
  return () => { offBus && offBus(); try { audioCtx && audioCtx.close(); } catch { /* already gone */ } };
}

// ── Pattern Transforms: Serpe's verbs on whatever pattern the bus carries —
// rotate, invert, complement, Barlow dilute/concentrate, mutate. Each result
// is republished, so Pattern redraws, Analysis re-reads, Player re-plays.
export function transformsModule(ctx, bodyEl, state) {
  // POLY-AWARE since 2026-08-02. It read steps/mask and republished a single
  // lane, so putting a drum pattern through any transform silently discarded
  // every lane but the first — data loss, not a missing feature.
  //
  // SCOPE is Alex's framing: "reverse makes most sense globally, though it can
  // be fun to apply it per-lane; mutate is most fun per-lane". So the buttons
  // stay as they are and the scope is the new control — all lanes, or one.
  const S = (k, d) => state?.[k] ?? d;
  let lanes = null, name = "\u2014";
  // Signature of what we last published. The guard here was
  // `m.from === FROM + ":transforms"`, and FROM is "external" — so it never
  // matched and the module re-ingested its own output on every transform,
  // rebuilding its own scope selector underneath the user. The Pattern module
  // already solved this with a signature; same approach.
  let lastSent = null;
  const scope = menu("Change", [["all", "all lanes"]], "all", (v) => { if (state) { state.scope = v; ctx.save(); } });
  const status = readout(ctx, "Waiting for a pattern on the bus.");
  const bits = (mask, n) => Array.from({ length: n }, (_, i) => Math.floor(mask / 2 ** i) % 2);
  const maskOf = (arr) => arr.reduce((m, v, i) => m + (v ? 2 ** i : 0), 0);

  function fillScope() {
    scope.fill([["all", "all lanes"], ...(lanes ?? []).map((l, i) => [String(i), l.label])], S("scope", "all"));
    scope.el.hidden = (lanes?.length ?? 0) < 2;
  }
  fillScope();

  const off = ctx.bus.subscribe((m) => {
    if (m.type !== "pattern" || !m.body) return;
    if (`${m.body.steps}:${m.body.mask}:${m.body.name}` === lastSent) return;
    const src = Array.isArray(m.body.lanes) && m.body.lanes.length
      ? m.body.lanes : [{ steps: m.body.steps, mask: m.body.mask, name: m.body.name }];
    lanes = src.map((L, i) => ({
      label: L.name ?? `lane${i + 1}`, steps: bits(L.mask, L.steps),
      accents: L.accents ?? null, note: L.note ?? null,
    }));
    name = m.body.name || `${m.body.steps} steps`;
    fillScope();
    status.textContent = `${name}${lanes.length > 1 ? `, ${lanes.length} lanes` : ""}`;
  });

  /** Apply `fn` to every lane, or only the selected one. */
  function apply(fn, label, words) {
    if (!lanes) { status.tell("No pattern yet: send one first."); return; }
    const which = scope.value === "all" ? lanes.map((_, i) => i) : [Number(scope.value)];
    // A transform that throws used to take the whole click with it, silently:
    // the error went to the console and the module looked inert.
    //
    // A non-array result counts as failure too. The first version of this guard
    // only set `failed` in the catch, so a transform returning the WRONG SHAPE
    // — which is exactly what mutatePattern does, `{ mutated, … }` — was
    // quietly swallowed and reported as success. That is a worse bug than the
    // one the guard was added for, and it survived a test written to catch it.
    let failed = false;
    const guard = (st) => {
      let out;
      try { out = fn(st); } catch { failed = true; return st; }
      if (!Array.isArray(out) || out.length !== st.length) { failed = true; return st; }
      return out;
    };
    // Accents index ONSETS (D8), so a transform that moves or adds onsets makes
    // the existing mask mean something else. Cleared on the lanes that changed,
    // and reported, rather than carried forward pointing at the wrong hits.
    let clearedAccents = false;
    lanes = lanes.map((l, i) => {
      if (!which.includes(i)) return l;
      if (l.accents != null) clearedAccents = true;
      return { ...l, steps: guard(l.steps), accents: null };
    });
    const scopeLabel = scope.value === "all" ? "" : ` (${lanes[Number(scope.value)].label})`;
    name = `${label}${scopeLabel} ${name}`;
    lastSent = `${lanes[0].steps.length}:${maskOf(lanes[0].steps)}:${name}`;
    ctx.bus.publish(makeMessage(FROM, "pattern", {
      steps: lanes[0].steps.length, mask: maskOf(lanes[0].steps), name,
      lanes: lanes.map((l) => ({
        steps: l.steps.length, mask: maskOf(l.steps), name: l.label,
        ...(l.note != null ? { note: l.note } : {}),
        ...(l.accents != null ? { accents: l.accents } : {}),
      })),
    }));
    status.tell(failed ? `${words} could not be applied to this pattern.`
      : `${words}${scopeLabel}. Sent ${name}.` + (clearedAccents ? " Its accents are gone, since the onsets moved." : ""));
  }

  const kOf = (st) => st.reduce((a, x) => a + x, 0);
  // label is short, for the pattern's name on the bus; the words are the button's.
  const verb = (words, title, label, fn) => button(words, () => apply(fn, label, words), { title });

  bodyEl.append(scope.el,
    row(verb("Turn earlier", "Every onset one step earlier", "rot\u22121", (st) => rotate(st, -1)),
      verb("Turn later", "Every onset one step later", "rot+1", (st) => rotate(st, 1)),
      verb("Swap hits and rests", "The complement", "comp", (st) => complement(st)),
      verb("Backwards", "The retrograde", "rev", (st) => invert(st)),
      verb("One hit fewer", "Drops the onset the beat needs least (Barlow)", "dilute",
        (st) => (kOf(st) > 1 ? barlowTransform(st, kOf(st) - 1) : st)),
      verb("One hit more", "Adds an onset where the beat needs one most (Barlow)", "concen",
        (st) => (kOf(st) < st.length ? barlowTransform(st, kOf(st) + 1) : st)),
      // mutatePattern returns { mutated, ... }, NOT an array — so this used to
      // hand an object to the publisher and throw "Invalid original pattern"
      // into the console while the button appeared to do nothing. Broken in the
      // mono module too, before any of the poly work.
      verb("Mutate", "Moves about a third of the onsets", "mut", (st) => mutatePattern(st, 0.3).mutated)),
    status);
  return () => off();
}

// ── Library: the session's memory — capture what crosses the bus
// (progressions, patterns) as @enkerli/library-kind items, keep them across
// reloads, put them back on the bus later. Saved bindings live with the
// bindings module; this shelf holds the musical objects.
const LIB_KEY = "enkerli.workspace.library";

export function libraryModule(ctx, bodyEl) {
  let last = { progression: null, pattern: null };
  const load = () => { try { return JSON.parse(localStorage.getItem(LIB_KEY)) || []; } catch { return []; } };
  const store = (items) => { try { localStorage.setItem(LIB_KEY, JSON.stringify(items)); } catch { /* private mode */ } };
  let items = load();

  const list = el("ul", { class: "es-list" });
  const status = readout(ctx, "Keeps the last progression or pattern heard on the bus.");

  const off = ctx.bus.subscribe((m) => {
    if (m.type === "progression" && m.body?.prog) last.progression = m;
    else if (m.type === "pattern" && m.body) last.pattern = m;
  });

  function titleOf(m) {
    if (m.type === "pattern") return m.body.name || `${m.body.steps}-step pattern`;
    try {
      const bars = m.body.prog.sections.flatMap((s) => s.bars);
      const first = bars[0]?.chords?.map((c) => (c.symbol ? c.symbol.root + c.symbol.suffix : c.degree?.numeral)).join(" ");
      return `${first ?? "progression"} … (${bars.length} bars)`;
    } catch { return "progression"; }
  }
  function save(kind) {
    const m = last[kind];
    if (!m) { status.tell(`No ${kind} heard on the bus yet.`); return; }
    items.push({ id: `ws-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      kind, title: titleOf(m), savedAt: new Date().toISOString(), msg: m });
    store(items); render();
    status.tell(`Kept ${items[items.length - 1].title}.`);
  }
  function replay(item) {
    // Re-identify: the bus dedupes by id — a shelf item must return as new.
    ctx.bus.publish({ ...item.msg, id: `lib-${Math.random().toString(36).slice(2)}`,
      sentAt: new Date().toISOString().replace(/\.\d{3}Z$/, "Z") });
    status.tell(`Sent ${item.title}.`);
  }
  function remove(item) {
    const before = items;
    items = items.filter((x) => x !== item);
    store(items); render();
    ctx.undo?.(`${item.title} deleted.`, () => { items = before; store(items); render(); });
  }
  function render() {
    list.replaceChildren(...items.map((item) => el("li", { class: "es-list-row" },
      el("span", { class: "ws-grow" }, el("span", { class: "ws-what", text: item.title }), el("span", { class: "es-note", text: item.kind === "pattern" ? "Pattern" : "Progression" })),
      button("Send", () => replay(item), { kind: "es-small", label: `Send ${item.title}` }),
      button("Delete", () => remove(item), { kind: "es-quiet es-small", label: `Delete ${item.title}` }))));
    if (!items.length) list.append(el("li", { class: "es-empty", text: "Nothing kept yet." }));
  }
  render();

  bodyEl.append(row(button("Keep the progression", () => save("progression")), button("Keep the pattern", () => save("pattern"))), list, status);
  return () => off();
}

// ── Drum Style: a learned style, sampled into a pattern, on the bus.
//
// The whole D2/D3 playflow in the page — pick a style, turn seed/pass/morph,
// and the pattern goes out for the Player to run and the Kit to sound. What the
// CLI does as `msuite drums gen`, with the dials where you can hear them move.
// ──────────────────────────────────────────────────────────────────────────
export function drumStyleModule(ctx, bodyEl, state) {
  const S = (k, d) => state[k] ?? d;
  const ids = Object.keys(DRUM_STYLES).sort();
  const pick = menu("Style", ids.map((id) => [id, id.replace(/-/g, " ")]), ids.includes(S("style", "")) ? state.style : ids[0]);
  const seed = number("Take", S("seed", 1), { min: 0, max: 9999 });
  const pass = number("Time round", S("pass", 0), { min: 0, max: 999, format: (v) => String(v + 1), parse: (t) => (Number.isFinite(parseInt(t, 10)) ? parseInt(t, 10) - 1 : null) });
  const morph = share("Change each time", S("morph", 0), { ends: ["the same", "all new"] });
  const status = readout(ctx, "Choose a style and send it.");
  const upiOut = el("p", { class: "es-note es-num ws-upi" });

  function send() {
    const style = DRUM_STYLES[pick.value];
    if (!style) return;
    Object.assign(state, { style: pick.value, seed: seed.value, pass: pass.value, morph: morph.value });
    ctx.save();
    let take, out;
    try {
      take = drumGenerate(style, { bars: 1, seed: seed.value, pass: pass.value, morph: morph.value });
      out = drumToUPI(take);
    } catch (e) { status.tell(`This style can’t be played: ${e && e.message || e}`); return; }

    // Published as a `pattern` with LANES, the same shape the Pattern module
    // sends — so the Player and anything else on the bus need know nothing
    // about styles. Each lane states its drum's GM note, so the Kit hears a
    // kick as a kick rather than by position.
    const poly = parsePolyUPI(out.upi, { n: take.slotsPerBar });
    if (!poly.ok) { status.tell(`The pattern it made can’t be read: ${poly.error ?? ""}`); return; }
    const maskOf = (arr) => arr.reduce((m, v, i) => m + (v ? 2 ** i : 0), 0);
    const first = poly.lanes[0];
    ctx.bus.publish(makeMessage(FROM, "pattern", {
      steps: first.steps.length, mask: maskOf(first.steps), name: `${style.id} s${seed.value}p${pass.value}`,
      lanes: poly.lanes.map((l) => {
        const drum = drumForLabel(l.label ?? "");
        return {
          steps: l.steps.length, mask: maskOf(l.steps),
          ...(drum ? { note: KIT[drum].note } : {}),
          ...(l.label ? { name: l.label } : {}),
          ...(l.accents?.some(Boolean) ? { accents: maskOf(l.accents) } : {}),
        };
      }),
    }, { to: "*" }));

    upiOut.textContent = out.upi;
    status.tell(`Sent ${style.id.replace(/-/g, " ")}, take ${take.seed}, time round ${take.pass + 1}: ${take.slotsPerBar} steps in ${style.grid.beatsPerBar}/4.`);
  }

  // Three "next" buttons, because they answer different questions: the loop
  // comes round again; a different take of the same style; and more drift, which
  // steps the DIAL rather than the take, so you can hear it open up.
  bodyEl.append(row(pick.el, button("Send", send, { kind: "es-primary" })),
    row(button("Next time round", () => { pass.value += 1; send(); }, { title: "With Change each time above 0, the groove drifts" }),
      button("Another take", () => { seed.value += 1; pass.value = 0; send(); }, { title: "A different take of the same style, from the first time round" }),
      button("More change", () => { const next = morph.value + 0.25; morph.value = next > 1 ? 0 : next; send(); }, { title: "A quarter more change each time round, then back to none" })),
    status, upiOut, sliders(seed, pass, morph));
  return () => {};
}

// ── Drum Kit: the synthesised kit (@enkerli/drumsynth) in the page. Notes on
// the bus become drums by GM number, so the Pattern Player driving
// `kick=E(4,16) / hh=E(8,16)` is a drum machine with no second tab and no
// samples. ─────────────────────────────────────────────────────────────────
export function drumKitModule(ctx, bodyEl, state) {
  const S = (k, d) => state[k] ?? d;
  let audioCtx = null, gain = null, offBus = null, hits = 0;
  const status = readout(ctx, "Turn Sound on, then send to Drum Kit from Keys or the Pattern Player.");
  const sound = soundSwitch(async (wantOn) => {
    if (!wantOn) { await audioCtx?.suspend(); paint(); return; }
    await power();
  });
  const level = share("Level", S("level", 0.8), { step: 0.01, ends: ["silent", "full"],
    onChange: (v) => { if (gain) gain.gain.value = v; state.level = v; ctx.save(); } });

  /**
   * Play one hit.
   *
   * Rendered offline into an AudioBuffer and fired through a BufferSource,
   * rather than run in an AudioWorklet like Vane. Drums are one-shots with no
   * held state, and a 400 ms hat is ~19k samples — microseconds of work — so a
   * worklet would buy nothing and cost the whole wasm/module dance. Vane needs
   * one because a breath-driven reed is continuous; this is not.
   */
  function play(drum, velocity, params) {
    if (!audioCtx || audioCtx.state !== "running") return;
    const voice = VOICES[drum];
    if (!voice) return;
    const sr = audioCtx.sampleRate;
    // Long enough for the longest voice (crash, 1.4 s) plus the decay a note
    // length may have asked for.
    const secs = Math.min(3, Math.max(0.5, ((params?.decayMs ?? 400) / 1000) + 0.3));
    const ab = audioCtx.createBuffer(1, Math.ceil(secs * sr), sr);
    const buf = ab.getChannelData(0);
    voice({ buf, at: 0, sr, velocity, seed: 1 + (hits++ * 2654435761) }, params ?? {});
    const src = audioCtx.createBufferSource();
    src.buffer = ab; src.connect(gain); src.start();
  }

  async function power() {
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        audioCtx.onstatechange = paint;
        gain = audioCtx.createGain();
        gain.gain.value = level.value;
        gain.connect(audioCtx.destination);
        offBus = ctx.bus.subscribe((m) => {
          // `drums` and `all` only. It used to accept `vane` too, so that the
          // Player's default target would reach it — but now that `drums` is a
          // real option, accepting `vane` means choosing Vane sounds the kit as
          // well. One target, one instrument; the readout says which.
          if (m.type !== "note" || (m.to !== "drums" && m.to !== "*")) return;
          const b = m.body || {};
          if (b.gate === "off") return;            // one-shots have no note-off
          for (const n of b.notes || []) {
            const drum = resolveDrum(n);
            if (!drum) continue;
            // The note's own length drives the decay, exactly as `upi --wav`
            // does it — so LS(4){1000} rings one hat in four here too.
            play(drum, (b.velocity ?? 100) / 127,
                 Number.isFinite(b.durationMs) ? { decayMs: Math.max(20, b.durationMs) } : undefined);
          }
        });
      }
      if (audioCtx.state !== "running") await audioCtx.resume();
      paint();
    } catch (e) { status.tell(`Sound can’t start: ${e && e.message || e}`); }
  }
  function paint() {
    if (!audioCtx) return;
    const on = audioCtx.state === "running";
    sound.value = on;
    status.textContent = on
      ? "Sound is on: it plays what is sent to Drum Kit or to all."
      : "Sound is off.";
  }

  // The kit, so it is obvious which note is which drum without reading a doc.
  const legend = createSection(el("div"), { title: "Which note is which drum", open: false });
  legend.body.append(el("dl", { class: "ws-facts" }, ...Object.values(KIT).flatMap((d) => [el("dt", { text: d.label }), el("dd", { class: "es-num", text: String(d.note) })])));

  bodyEl.append(row(sound.el), status, sliders(level), legend.details,
    el("p", { class: "es-note", text: "Made on the spot, no samples. A longer note rings longer, so an open hat rings." }));
  return () => { offBus && offBus(); try { audioCtx && audioCtx.close(); } catch { /* already gone */ } };
}

// ── MIDI I/O: real MIDI in the browser ───────────────────────────────────────
// The workspace has had MIDI since the plugin shipped, but only in the plugin:
// the host supplied it. In a tab there was none, which made the bus look like
// the only way out of the workspace. This module is the standalone half.
//
// It changes nothing downstream, on purpose. Bus notes go out through
// `sendNoteOut`, which takes the same body the plugin bridge takes; MIDI in is
// re-dispatched as the same `enkerli-midi` page events the plugin relays, so
// the Bindings module's control-map path is untouched and already works.
//
// Enabling is a BUTTON rather than something that happens on load: Web MIDI
// prompts for permission, and a page that asks before the user has done
// anything gets refused out of reflex.
export function midiIoModule(ctx, bodyEl, state = {}) {
  const S = (k, d) => state[k] ?? d;
  const OFF = midiSupported() ? "MIDI is off. Turn it on to play and hear real instruments." : "This browser has no Web MIDI. Chrome, Edge, Brave and Firefox do.";
  const status = readout(ctx, OFF);
  const none = [["", "none"]];
  const outPort = menu("Output", none, "", (v) => { selectMidiOutput(v); state.output = v; ctx.save(); paint(); });
  const inPort = menu("Input", none, "", (v) => { selectMidiInput(v); state.input = v; ctx.save(); paint(); });
  let offBus = null, sent = 0, received = 0;

  const fill = (part, ports, want) => part.fill([...none, ...ports.map((p) => [p.id, p.name || p.id])], want);
  const paint = () => {
    status.textContent = midiActive() ? `Out to ${outPort.words}, in from ${inPort.words}: ${sent} sent, ${received} received.` : OFF;
  };

  const enableBtn = button("Turn MIDI on", async () => {
      enableBtn.disabled = true;
      const r = await startWebMidi({
        onDevices: (ports) => { fill(inPort, ports.inputs, inPort.value); fill(outPort, ports.outputs, outPort.value); paint(); },
        onMidiIn: (detail) => {
          received++;
          /* The same event the plugin relays, so Bindings needs no branch. */
          try { window.dispatchEvent(new CustomEvent("enkerli-midi", { detail })); } catch { /* teardown */ }
          paint();
        },
      });
      if (!r.ok) { status.tell(r.error); enableBtn.disabled = false; return; }
      fill(inPort, r.ports.inputs, S("input", ""));
      fill(outPort, r.ports.outputs, S("output", ""));
      selectMidiInput(inPort.value); selectMidiOutput(outPort.value);
      enableBtn.textContent = "MIDI is on";
      /* Subscribe only once MIDI is live: subscribing earlier would count
         notes as "sent" that went nowhere. */
      offBus ??= ctx.bus.subscribe((m) => {
        if (m.type !== "note" || !m.body || !Array.isArray(m.body.notes)) return;
        sendNoteOut(m.body);
        sent += m.body.notes.length;
        paint();
      });
      paint();
      ctx.say?.("MIDI is on.");
    }, { kind: "es-primary", title: "Your browser asks whether this page may use MIDI" });
  enableBtn.disabled = !midiSupported();

  bodyEl.append(row(enableBtn, button("All notes off", () => { sendAllOff(); paint(); }, { kind: "es-quiet" })), row(outPort.el, inPort.el), status);

  /* Leave nothing ringing when the panel closes. */
  return () => { offBus?.(); sendAllOff(); };
}


// ── RND Companion: a hardware seed on the plane ───────────────────────────────
// The Cymaforma RND broadcasts its 32-bit seed over SysEx whenever the knob
// turns — no polling, no request. This module watches for that and publishes it
// as a SuiteMessage, so a seed change can drive anything else on the bus; and
// sends seeds back the other way. The codec is @enkerli/rnd, the same one the
// plugin and the CLI use, checked against the same vectors.
//
// Web MIDI with sysex: true, so Chromium only. Firefox asks; Safari has no Web
// MIDI at all. The plugin is the answer where this isn't available.

export function rndCompanionModule(ctx, bodyEl, state) {
  let access = null;
  let input = null;
  let output = null;
  let status = rndEmptyStatus();
  let lastPublishedSeed = null;

  const statusEl = readout(ctx, "Not connected.");
  const seedEl = el("p", { class: "ws-seed es-num", text: "No seed yet" });
  const seedInput = text("Seed", state.seed ?? "", { mono: true, placeholder: "0x00000000, or a number" });

  const connectBtn = button("Connect", () => connect().catch((e) => setStatus(String(e.message ?? e), true)), { kind: "es-primary" });
  const sendBtn = button("Send", () => {
    const value = rndParseSeed(seedInput.value);
    if (value === null) { setStatus(`“${seedInput.value}” is not a seed.`, true); return; }
    state.seed = rndFormatSeed(value); ctx.save();
    send(rndEncodeSeed(value));
    setStatus(`Sent ${rndFormatSeed(value)}.`, true);
  });
  // Costs a brief audible mute, so it is a button and never a timer.
  const readBtn = button("Read its seed", () => { send(rndEncodeUnlockAndDump()); setStatus("Asked the RND for its seed. It goes quiet for a moment.", true); });
  sendBtn.disabled = readBtn.disabled = true;

  bodyEl.append(row(connectBtn, readBtn), statusEl, seedEl, el("div", { class: "ws-entry" }, seedInput, sendBtn));

  function setStatus(words, asked = false) { if (asked) statusEl.tell(words); else statusEl.textContent = words; }

  function send(bytes) {
    if (!output) { setStatus("No RND to send to: connect it first.", true); return; }
    output.send(Uint8Array.from(bytes));
  }

  async function connect() {
    if (!navigator.requestMIDIAccess) throw new Error("This browser has no Web MIDI with SysEx. Chrome, Edge or Brave do.");

    access = await navigator.requestMIDIAccess({ sysex: true });
    access.onstatechange = bind;
    bind();
  }

  function bind() {
    // The manufacturer tag alone is not proof of an RND (0x6F is an allocated
    // single-byte id, not the non-commercial slot), so match the port name too.
    const named = (ports) => [...ports.values()].find((p) => /RND/i.test(p.name ?? ""));

    if (input) input.onmidimessage = null;
    input = named(access.inputs) ?? null;
    output = named(access.outputs) ?? null;
    if (input) input.onmidimessage = onMidi;

    const ready = Boolean(input && output);
    sendBtn.disabled = !ready;
    readBtn.disabled = !ready;
    setStatus(ready ? `Connected to ${output.name ?? "the RND"}.` : "No MIDI port has RND in its name.", true);
  }

  function onMidi(ev) {
    const message = rndDecodeSysex(ev.data);
    if (!message) return;

    status = rndApplyMessage(status, message);
    render();

    // Only a seed CHANGE goes on the bus. The device repeats its whole status
    // hundreds of times a second once poked; publishing that would flood every
    // other module on the plane.
    if (status.seed !== undefined && status.seed !== lastPublishedSeed) {
      lastPublishedSeed = status.seed;
      ctx.bus.publish(makeMessage(FROM, "param", { mode: "set", id: "rnd.seed", value: status.seed, label: rndFormatSeed(status.seed) }));
    }
  }

  function render() {
    seedEl.textContent = status.seed === undefined ? "No seed yet" : rndFormatSeed(status.seed);

    const bits = [];
    if (status.scaleIndex !== undefined) bits.push(rndScaleName(status.scaleIndex));
    if (status.root !== undefined) bits.push(`root ${rndRootName(status.root)} when read`);
    if (status.tempoBpm !== undefined) bits.push(`${status.tempoBpm} BPM as reported`);
    if (status.engines.length) bits.push(status.engines.map((e) => e.name).join(", "));
    if (bits.length) setStatus(bits.join(", "));
  }

  return () => {
    if (input) input.onmidimessage = null;
    if (access) access.onstatechange = null;
  };
}

export const MODULES = {
  "control-surface": { title: "Control Surface", make: controlSurfaceModule },
  "midi-io": { title: "MIDI I/O", make: midiIoModule },
  "vane-synth": { title: "Vane Synth", make: vaneSynthModule },
  "drum-kit": { title: "Drum Kit", make: drumKitModule },
  "drum-style": { title: "Drum Style", make: drumStyleModule },
  "pattern": { title: "Pattern (UPI)", make: patternModule },
  "pcs-pads": { title: "PCS Pads", make: pcsPadsModule },
  "voice-split": { title: "Voice Split", make: voiceSplitModule },
  "mono-merge": { title: "Mono Merge", make: monoMergeModule },
  "transforms": { title: "Pattern Transforms", make: transformsModule },
  "player": { title: "Pattern Player", make: playerModule },
  "rhythm-analysis": { title: "Rhythm Analysis", make: rhythmAnalysisModule },
  "progression": { title: "Progression", make: progressionModule },
  "gloriarp": { title: "GloriArp", make: gloriarpModule },
  "keys": { title: "Keys", make: keysModule },
  "chord-namer": { title: "Chord Namer", make: chordNamerModule },
  "recorder": { title: "Recorder", make: recorderModule },
  "library": { title: "Library", make: libraryModule },
  "bindings": { title: "Bindings", make: bindingsModule },
  "rnd-companion": { title: "RND Companion", make: rndCompanionModule },
  "monitor": { title: "Bus Monitor", make: monitorModule },
  "bridge": { title: "Bridge (CLI)", make: bridgeModule },
};
