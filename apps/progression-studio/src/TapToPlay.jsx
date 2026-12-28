/**
 * TapToPlay — ProgGenie's tap to play panel (the pure part is tapChords.js).
 *
 * Eight pads hold chords that could come next. Tap one and it sounds, and
 * the pads refill with what could follow it. Where it sounds:
 *
 *   - browser or standalone with a MIDI output chosen: at once, held until
 *     the next tap, on the channels the Channels setting picks (choose
 *     All on 16 to steer GloriArp on its chord channel);
 *   - in the plugin: as a held, looping one-bar clip, so the host plays it
 *     from the next bar line, the same way it plays the progression, with
 *     its chord message (so the suite folder has it: GloriArp follows it on
 *     any track);
 *   - otherwise: a short preview through the speakers.
 *
 * GloriArp's Follow at once (with its Tap to play on) switches its groove as
 * soon as a chord arrives on its chord channel, adding chords it hasn't
 * memorized yet. So a tap through a MIDI output reaches it at once; from the
 * plugin, at the bar line where the host starts the clip.
 *
 * The taps can go into the leadsheet ("Use these chords") and be kept as
 * choices ("Save these choices"), which the small local model learns from.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { padsFor, tapDurations, leadsheetFromTaps, choicesFromTaps, choiceLogItem, PADS } from "./tapChords.js";
import { singleKeyShortcutAllowed } from "@enkerli/ui/keyboard";
import { ChordPads } from "./suite.jsx";
import { frameSay } from "./frame.js";
import { progressionCues } from "./suite-cues.js";

const REST_KEY = "0";

export default function TapToPlay({
  tapping, onTapping, table, keyObj, tonicPc, curation, openers, bpm, channelMode,
  inPlugin, bridge, midiOut, voicingsToClip, onUse, onKeep,
}) {
  const [taps, setTaps] = useState([]); // { label|null, symbol, notes, bass, offered: [label], at }
  const [idea, setIdea] = useState("");
  const [take, setTake] = useState(1);
  const held = useRef([]); // live MIDI notes sounding: [{ pitch, channel }]
  const audio = useRef(null);

  const last = useMemo(() => [...taps].reverse().find((t) => t.label) ?? null, [taps]);
  const pads = useMemo(
    () => padsFor({ table, key: keyObj, last, curation, openers, count: PADS }),
    [table, keyObj, last, curation, openers],
  );

  // ── Sound ────────────────────────────────────────────────────────────────
  const releaseHeld = useCallback(() => {
    for (const n of held.current) midiOut.sendNoteOff(n.pitch, n.channel);
    held.current = [];
  }, [midiOut]);

  const preview = useCallback((notes) => {
    if (typeof window === "undefined") return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = (audio.current ??= new Ctx());
    const t0 = ctx.currentTime + 0.02;
    for (const n of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = 440 * 2 ** ((n.pitch - 69) / 12);
      gain.gain.setValueAtTime(0, t0);
      gain.gain.linearRampToValueAtTime(n.velocity > 80 ? 0.12 : 0.07, t0 + 0.02);
      gain.gain.setTargetAtTime(0, t0 + 0.9, 0.08);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 1.4);
    }
  }, []);

  /** Sound a pad (or stop, for a rest) wherever this runtime can. */
  const sound = useCallback((pad) => {
    const clip = pad ? voicingsToClip([{ bass: pad.bass, notes: pad.notes, dur: 4, label: pad.label }], channelMode) : null;
    if (inPlugin) {
      // The chord goes with the clip as the suite's chord message, as the progression does (App.jsx), so the
      // plugin leaves it in the suite folder: GloriArp and Swoop follow it on any track, in any host.
      if (clip) bridge.setClip(clip.notes, clip.lengthBeats, { loop: true, suite: progressionCues([{ symbol: pad.symbol, dur: 4 }]) });
      else bridge.clearClip();
      return;
    }
    if (midiOut.midiActive()) {
      releaseHeld();
      if (!clip) return;
      for (const n of clip.notes) midiOut.sendNoteOn(n.pitch, n.velocity, n.channel);
      held.current = clip.notes.map((n) => ({ pitch: n.pitch, channel: n.channel }));
      return;
    }
    if (clip) preview(clip.notes);
  }, [inPlugin, bridge, midiOut, voicingsToClip, channelMode, releaseHeld, preview]);

  // Leaving tap mode lets go of what is held (the plugin's progression clip comes back from the app).
  useEffect(() => {
    if (!tapping) releaseHeld();
    return () => releaseHeld();
  }, [tapping, releaseHeld]);

  // ── Tapping ──────────────────────────────────────────────────────────────
  const tap = useCallback((index) => {
    const pad = index == null ? null : pads[index];
    if (index != null && !pad) return;
    sound(pad);
    if (!pad) frameSay("A rest.");
    setTaps((list) => [...list, {
      label: pad?.label ?? null,
      symbol: pad?.symbol ?? null,
      notes: pad?.notes ?? [],
      bass: pad?.bass ?? null,
      offered: pads.map((p) => p.label),
      at: Date.now(),
    }]);
  }, [pads, sound]);

  // 0 rests from anywhere on the page while the panel is open, as 1 to 8 tap (ChordPads).
  const rest = useRef(null); rest.current = () => tap(null);
  useEffect(() => {
    if (!tapping) return undefined;
    const onKeyDown = (e) => {
      if (e.key !== REST_KEY || e.repeat || e.defaultPrevented || !singleKeyShortcutAllowed(e)) return;
      e.preventDefault(); rest.current();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [tapping]);

  const chordTaps = taps.filter((t) => t.label);
  const durations = useMemo(() => tapDurations(taps, bpm), [taps, bpm]);

  function writeChords() {
    const text = leadsheetFromTaps(taps, durations);
    if (text) onUse(text);
  }

  function keepChoices() {
    if (!taps.length) return;
    const choices = choicesFromTaps(taps, { tonicPc, mode: keyObj.mode, idea: idea.trim(), take: `take ${take}` });
    onKeep(choiceLogItem(choices, { idea: idea.trim(), take }));
    setTaps([]);
    setTake((n) => n + 1);
    releaseHeld();
  }

  function startOver() {
    setTaps([]);
    sound(null);
  }

  return (
    <details className="es-section" open={tapping} onToggle={(e) => onTapping(e.currentTarget.open)}>
      <summary>Tap to play</summary>
      <div className="es-section-body pg-tap">
        <p className="pg-small">
          Tap a chord to hear it; the pads then offer what could follow it. Keys 1 to 8 tap, 0 rests.
          {channelMode !== "chordChannel" && " To steer GloriArp, set Channels to All on 16."}
          {" "}In GloriArp, turn on Tap to play and Follow at once to change its groove as each chord arrives.
        </p>
        <ChordPads label="Chords on offer" value={null} numberKeys={tapping} onChoose={(i) => tap(i)}
          chords={pads.map((p) => ({ symbol: p.symbol, detail: p.label }))} />
        <div className="es-row">
          <button type="button" className="es-btn pg-rest"
            onPointerDown={(e) => { e.preventDefault(); tap(null); }}
            onClick={(e) => { if (e.detail === 0) tap(null); /* a key, a switch or a voice: no press came before it */ }}
            aria-label="Rest, key 0">
            Rest <span className="es-num" aria-hidden="true">0</span>
          </button>
          <span className="pg-small">
            {chordTaps.length
              ? <>Tapped: <span className="es-num">{chordTaps.slice(-12).map((t) => t.symbol).join(" · ")}{chordTaps.length > 12 ? " …" : ""}</span></>
              : "Nothing tapped yet."}
          </span>
        </div>
        <div className="es-row">
          <label className="es-field">Idea
            <input className="es-control" value={idea} onChange={(e) => setIdea(e.target.value)} placeholder="what these takes share" />
          </label>
          <button type="button" className="es-btn es-small" disabled={!chordTaps.length} onClick={writeChords}
            title="Write the tapped chords into the leadsheet, each held as long as you held it, in half bars">
            Use these chords
          </button>
          <button type="button" className="es-btn es-small" disabled={!taps.length} onClick={keepChoices}
            title="Save which chord you picked at each tap, and what else was on offer, in your library. It stays on this device">
            Save these choices ({taps.length})
          </button>
          <button type="button" className="es-btn es-small" disabled={!taps.length} onClick={startOver}>Start over</button>
        </div>
      </div>
    </details>
  );
}
