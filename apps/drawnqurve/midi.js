/** MIDI in and out for the page: recording into a lane, and, in a browser, sending what the curves say. */
/* global React, sampleLaneQuantized, applyLane */

// ── MIDI input recording ─────────────────────────────────────

// Convert raw MIDI events captured during recording to a Float32Array curve.
// For Note lanes: also returns midiNotes array for piano-roll display.
// For CC/AT/PB: step-interpolates between events.
export function eventsToQurve(events, lane, loopSec) {
  const N = 256;
  const arr = new Float32Array(N).fill(0.5);
  if (events.length === 0) return { curve: null, notes: null };

  if (lane.target === 'Note') {
    const midiNotes = [];
    const stack = {}; // note# → { tNorm, vel }
    events.forEach(ev => {
      const tNorm = Math.min(1, ev.t / loopSec);
      if (ev.type === 'on') {
        stack[ev.note] = { tNorm, vel: ev.vel };
      } else if (ev.type === 'off' && stack[ev.note]) {
        const { tNorm: s, vel } = stack[ev.note];
        midiNotes.push({ note: ev.note, vel, start: s, end: tNorm });
        delete stack[ev.note];
      }
    });
    // Close any notes still open at loop end
    Object.entries(stack).forEach(([note, { tNorm: s, vel }]) => {
      midiNotes.push({ note: parseInt(note, 10), vel, start: s, end: 1 });
    });
    // Paint pitch curve using NaN as sentinel for gaps.
    // Gaps before the first note stay at 0.5 (center/silence);
    // gaps after a note hold that note's last value (monosynth hold behaviour).
    arr.fill(NaN);
    midiNotes.forEach(n => {
      const v = n.note / 127;
      const si = Math.max(0, Math.round(n.start * (N - 1)));
      const ei = Math.min(N - 1, Math.round(n.end * (N - 1)));
      for (let i = si; i <= ei; i++) arr[i] = v;
    });
    let lastVal = 0.5;
    for (let i = 0; i < N; i++) {
      if (isNaN(arr[i])) { arr[i] = lastVal; }
      else { lastVal = arr[i]; }
    }
    return { curve: arr, notes: midiNotes };
  }

  // CC / Aftertouch / PitchBend — step-hold between events
  const sorted = [...events].sort((a, b) => a.t - b.t);
  let j = 0;
  for (let i = 0; i < N; i++) {
    const t = (i / (N - 1)) * loopSec;
    while (j < sorted.length - 1 && sorted[j + 1].t <= t) j++;
    arr[i] = sorted[j].v;
  }
  return { curve: arr, notes: null };
}

// ── MIDI OUTPUT (standalone) ─────────────────────────────────────────────────
// The plugin's C++ engine emits MIDI from the curves; the standalone webapp must
// do it itself. These pure builders turn a lane's sampled value into Web MIDI
// byte messages, mirroring the C++ per-target emission. `prev` carries the last
// sent value per lane so we only emit on change (no flooding); for Note lanes it
// tracks the sounding note so it can be released. Pure → unit-testable.
export function laneMidiMessages(lane, value, semitone, prev) {
  const ch = Math.max(0, Math.min(15, (lane.channel || 1) - 1));
  const c127 = (v) => Math.max(0, Math.min(127, Math.round(v)));
  const msgs = [];
  const state = { ...(prev || {}) };
  switch (lane.target) {
    case 'CC': {
      const v = c127(value * 127);            // value is the ranged 0..1 output
      if (v !== prev?.cc) { msgs.push([0xB0 | ch, (lane.targetDetail || 0) & 0x7F, v]); state.cc = v; }
      break;
    }
    case 'Aftertouch': {
      const v = c127(value * 127);
      if (v !== prev?.at) { msgs.push([0xD0 | ch, v]); state.at = v; }
      break;
    }
    case 'PitchBend': {
      const pb = Math.max(0, Math.min(16383, Math.round(value * 16383)));  // 14-bit
      if (pb !== prev?.pb) { msgs.push([0xE0 | ch, pb & 0x7F, (pb >> 7) & 0x7F]); state.pb = pb; }
      break;
    }
    case 'Note': {
      const note = c127(semitone);
      if (note !== prev?.note) {
        const vel = c127(lane.velocity || 100);
        if (lane.legato) {                      // legato: new note before releasing the old
          msgs.push([0x90 | ch, note, vel]);
          if (prev?.note != null) msgs.push([0x80 | ch, prev.note, 0]);
        } else {
          if (prev?.note != null) msgs.push([0x80 | ch, prev.note, 0]);
          msgs.push([0x90 | ch, note, vel]);
        }
        state.note = note;
      }
      break;
    }
    default: break;
  }
  return { msgs, state };
}
// Note-off(s) to release a lane's sounding note (on stop / mute / output change).
export function laneReleaseMessages(lane, prev) {
  if (lane?.target === 'Note' && prev?.note != null) {
    const ch = Math.max(0, Math.min(15, (lane.channel || 1) - 1));
    return [[0x80 | ch, prev.note, 0]];
  }
  return [];
}

// useMidiRecorder — manages MIDI recording with an ARM / REC workflow.
//
// Workflow:
//   1. Click ARM on a lane  → arms that lane (only one lane armed at a time).
//   2. Click REC in the transport → starts capturing MIDI for the armed lane.
//   3. Click REC again → stops capture, runs eventsToQurve, updates the lane curve.
//
// Two MIDI sources:
//   Web MIDI mode  — browser / Chrome / Edge: navigator.requestMIDIAccess.
//   JUCE mode      — WKWebView: C++ buffers incoming MIDI; bridge emits "midiIn"
//                    events via eng.setMidiInHandler (wired in main.jsx patchEngine).
//
// Live preview:
//   During recording of a Note lane, liveRecRef tracks in-progress notes so
//   PianoRollOverlay can render them before eventsToQurve runs.
//   A 100 ms interval keeps the display current while notes are held.
export function useMidiRecorder(eng) {
  const isJuceMode = typeof window.__JUCE__ !== 'undefined';

  // ── Web MIDI access ────────────────────────────────────────────────────────
  const [access, setAccess]   = React.useState(null);
  const [inputs, setInputs]   = React.useState([]);
  const [inputId, setInputId] = React.useState(null);
  // MIDI OUTPUT (standalone only — the plugin emits from C++).
  const [outputs, setOutputs]   = React.useState([]);
  const [outputId, setOutputId] = React.useState(null);
  const outStateRef = React.useRef({});  // laneId → last-sent { cc|at|pb|note }

  // ── ARM / REC state ────────────────────────────────────────────────────────
  // armedLane: which lane will record when REC is pressed (null = none).
  // isRecording: capture is actively running.
  const [armedLane, setArmedLaneState] = React.useState(null);
  const [isRecording, setIsRecording]  = React.useState(false);
  const armedLaneRef  = React.useRef(null);
  const isRecordingRef = React.useRef(false);
  // NOTE: the refs below are also updated synchronously in the ARM/start/stop
  // functions so processMidiBytes always sees the current value without waiting
  // for a React effect to fire (effects run after paint — that's too late when
  // JUCE's 30 Hz timer fires between the click and the next render).
  React.useEffect(() => { armedLaneRef.current  = armedLane;   }, [armedLane]);
  React.useEffect(() => { isRecordingRef.current = isRecording; }, [isRecording]);

  // ── Raw event accumulator ──────────────────────────────────────────────────
  // eventsRef: raw events accumulated during capture, converted on stop.
  const eventsRef = React.useRef(null);  // { startMs, events[] } | null

  // ── Live note preview ──────────────────────────────────────────────────────
  // liveRecRef: {active: {noteNum→{vel,tStart}}, done:[{note,vel,tStart,tEnd}]}
  // Updated synchronously on each MIDI event; read by PianoRollOverlay via ref.
  const liveRecRef = React.useRef({ active: {}, done: [] });
  // liveRecTick bumps every 100 ms while recording so the overlay re-renders.
  const [liveRecTick, setLiveRecTick] = React.useState(0);
  React.useEffect(() => {
    if (!isRecording) { liveRecRef.current = { active: {}, done: [] }; return; }
    const id = setInterval(() => setLiveRecTick(t => t + 1), 100);
    return () => clearInterval(id);
  }, [isRecording]);

  // ── MIDI activity indicator ────────────────────────────────────────────────
  // midiActivity: { tick, inRange } — updated on every incoming MIDI event
  // before channel/range filtering so the indicator lights up for ALL messages
  // (including out-of-range notes, which are the most useful to flag).
  const [midiActivity, setMidiActivity] = React.useState({ tick: 0, inRange: true });
  const midiActivityTimerRef = React.useRef(null);

  const engRef = React.useRef(eng);
  React.useEffect(() => { engRef.current = eng; }, [eng]);

  // ── Web MIDI: request access ───────────────────────────────────────────────
  React.useEffect(() => {
    if (isJuceMode) return;
    if (typeof navigator === 'undefined' || !navigator.requestMIDIAccess) return;
    navigator.requestMIDIAccess().then(acc => {
      const refresh = () => {
        const ins = [...acc.inputs.values()];
        setInputs(ins);
        if (ins.length === 1) setInputId(ins[0].id);
        const outs = [...acc.outputs.values()];
        setOutputs(outs);
        if (outs.length === 1) setOutputId(outs[0].id);
      };
      setAccess(acc);
      refresh();
      acc.onstatechange = refresh;
    }).catch(() => {});
  }, [isJuceMode]);

  // ── Shared MIDI processor ──────────────────────────────────────────────────
  // recMs: milliseconds since recording started, supplied by C++ audio thread.
  //   • In JUCE mode this value is accurate (stamped in processBlock) so note
  //     positions are correct even if the 30 Hz drain timer fires irregularly.
  //   • In Web MIDI mode recMs is undefined; we fall back to performance.now().
  const processMidiBytes = React.useCallback((laneId, status, d1, d2, recMs) => {
    // Indicator fires whenever the lane is ARMED, regardless of recording state.
    // This lets the user verify MIDI is flowing before pressing REC.
    if (armedLaneRef.current !== laneId) return;

    const lane = engRef.current.lanes.find(l => l.id === laneId);
    if (!lane) return;
    const ch   = (status & 0x0F) + 1;
    const type =  status & 0xF0;

    // ── MIDI activity indicator ──────────────────────────────────────────────
    // Green = note in range on any channel.
    // Amber = note received but out of range or on a different channel than the
    //         lane's configured output channel (the user may want to adjust the
    //         lane's channel or range setting).
    let inRange = true;
    if (type === 0x90 && d2 > 0 && lane.target === 'Note') {
      const lo = Math.round(lane.rangeMin * 127);
      const hi = Math.round(lane.rangeMax * 127);
      inRange = d1 >= lo && d1 <= hi;
    }
    // Channel mismatch counts as "out of range" for the indicator only —
    // the note is still captured (see below).
    if (lane.channel !== ch) inRange = false;
    if (midiActivityTimerRef.current) clearTimeout(midiActivityTimerRef.current);
    setMidiActivity(prev => ({ tick: prev.tick + 1, inRange }));
    midiActivityTimerRef.current = setTimeout(() =>
      setMidiActivity(prev => ({ ...prev, tick: 0 })), 300);

    // ── Capture (only while actively recording) ──────────────────────────────
    if (!isRecordingRef.current) return;
    const rec = eventsRef.current;
    if (!rec) return;

    // Use C++ timestamp when available (JUCE mode); fall back to JS wall-clock.
    // The C++ timestamp is stamped in processBlock — it stays accurate even when
    // the JS 30 Hz timer fires late or sends a burst of queued events at once.
    const t = (recMs !== undefined && recMs >= 0)
      ? recMs / 1000
      : (performance.now() - rec.startMs) / 1000;

    // Accept MIDI from any channel during recording — the per-lane channel
    // setting governs playback output, not input capture.
    if (lane.target === 'CC' && type === 0xB0 && d1 === lane.targetDetail) {
      rec.events.push({ t, v: d2 / 127 });
    } else if (lane.target === 'Aftertouch' && type === 0xD0) {
      rec.events.push({ t, v: d1 / 127 });
    } else if (lane.target === 'PitchBend' && type === 0xE0) {
      rec.events.push({ t, v: ((d2 << 7) | d1) / 16383 });
    } else if (lane.target === 'Note') {
      if (type === 0x90 && d2 > 0) {
        rec.events.push({ t, note: d1, vel: d2, type: 'on' });
        // Live preview: open a new active note
        liveRecRef.current.active[d1] = { vel: d2, tStart: t };
        setLiveRecTick(n => n + 1);
      } else if (type === 0x80 || (type === 0x90 && d2 === 0)) {
        rec.events.push({ t, note: d1, type: 'off' });
        // Live preview: finalise the note
        const open = liveRecRef.current.active[d1];
        if (open) {
          liveRecRef.current.done.push({ note: d1, vel: open.vel, tStart: open.tStart, tEnd: t });
          delete liveRecRef.current.active[d1];
          setLiveRecTick(n => n + 1);
        }
      }
    }
  }, []);

  // ── Web MIDI: attach handler on port change ────────────────────────────────
  React.useEffect(() => {
    if (isJuceMode || !access || !inputId) return;
    const port = access.inputs.get(inputId);
    if (!port) return;
    const handle = (msg) => {
      const data = msg.data;
      if (!data || data.length < 2) return;
      const lane = armedLaneRef.current;
      if (lane === null) return;
      processMidiBytes(lane, data[0], data[1], data[2] ?? 0);
      // No recMs in Web MIDI mode — processMidiBytes falls back to performance.now()
    };
    port.onmidimessage = handle;
    return () => { port.onmidimessage = null; };
  }, [isJuceMode, access, inputId, processMidiBytes]);

  // ── Web MIDI OUTPUT: emit the curves while playing ─────────────────────────
  // The standalone equivalent of the plugin's C++ emission. A rAF loop samples
  // each non-muted lane at its phase and sends MIDI on change; cleanup releases
  // any sounding notes (stop / output change / unmount).
  React.useEffect(() => {
    if (isJuceMode || !access || !outputId || !eng.playing) return undefined;
    const out = access.outputs.get(outputId);
    if (!out) return undefined;
    let raf;
    const tick = () => {
      const e = engRef.current;
      for (const lane of e.lanes) {
        const prev = outStateRef.current[lane.id];
        // Muted, or nothing drawn: silent, as in the plugin.
        if (!lane.enabled || !lane.curve) {
          for (const m of laneReleaseMessages(lane, prev)) out.send(m);
          outStateRef.current[lane.id] = {};
          continue;
        }
        const ph = e.lanePhases?.[lane.id] ?? e.phase;
        const raw = sampleLaneQuantized(lane, ph);
        const { value, semitone } = applyLane(lane, raw);
        const { msgs, state } = laneMidiMessages(lane, value, semitone, prev);
        for (const m of msgs) out.send(m);
        outStateRef.current[lane.id] = state;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      for (const lane of engRef.current.lanes) {
        for (const m of laneReleaseMessages(lane, outStateRef.current[lane.id])) out.send(m);
      }
      outStateRef.current = {};
    };
  }, [isJuceMode, access, outputId, eng.playing]);

  // ── JUCE bridge: register midiIn handler ──────────────────────────────────
  React.useEffect(() => {
    if (!isJuceMode || !eng.setMidiInHandler) return;
    eng.setMidiInHandler(({ lane, status, data1, data2, ms }) => {
      // Pass C++ ms offset so processMidiBytes can use accurate timestamps.
      processMidiBytes(lane, status, data1, data2, ms);
    });
    return () => eng.setMidiInHandler(null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isJuceMode, processMidiBytes]);

  // ── ARM a lane (toggle — clicking armed lane disarms) ─────────────────────
  const setArmedLane = React.useCallback((laneId) => {
    // Stop any active recording before re-arming
    if (isRecordingRef.current) stopRecording();
    const next = (armedLaneRef.current === laneId) ? null : laneId;
    armedLaneRef.current = next;  // sync update so processMidiBytes sees it immediately
    setArmedLaneState(next);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Start / stop recording ─────────────────────────────────────────────────
  const startRecording = React.useCallback(() => {
    const lane = armedLaneRef.current;
    if (lane === null) return;
    eventsRef.current = { startMs: performance.now(), events: [] };
    liveRecRef.current = { active: {}, done: [] };
    isRecordingRef.current = true;  // sync update — don't wait for React effect
    setIsRecording(true);
    if (isJuceMode && engRef.current.beginRecord) engRef.current.beginRecord(lane);
  }, [isJuceMode]);

  const stopRecording = React.useCallback(() => {
    const lane = armedLaneRef.current;
    isRecordingRef.current = false;  // sync update — blocks processMidiBytes immediately
    setIsRecording(false);
    if (isJuceMode && engRef.current.stopRecord) engRef.current.stopRecord();
    const rec = eventsRef.current;
    eventsRef.current = null;
    if (!rec || lane === null) return;
    const e = engRef.current;
    const laneObj = e.lanes.find(l => l.id === lane);
    if (!laneObj) return;
    // Map all recorded events proportionally to [0,1] using the actual
    // recording duration as the denominator.  Using the engine's loopSec
    // (beats*60/100, or 2/speed) mismaps events whenever the host BPM ≠ 100
    // or the user records for longer than one loop: timestamps past loopSec
    // are clamped to tNorm=1.0 and rendered at x=w (outside the SVG viewBox),
    // making those notes invisible in the committed overlay even though they
    // showed correctly in the live preview (which normalises to max tEnd).
    const totalDuration = Math.max(0.001, (performance.now() - rec.startMs) / 1000);
    const { curve, notes } = eventsToQurve(rec.events, laneObj, totalDuration);
    if (!curve) return;
    // setCurve updates React state AND sends the curve to the C++ engine
    // (updateLane with a 'curve' patch skips sendCurve, so C++ never learned
    // about the recorded data — the curve would revert on the next stateSnapshot).
    e.setCurve(lane, curve);
    // midiNotes is JS-only (piano-roll display), so patch it separately via
    // setLanes to avoid interfering with the sendParam loop in updateLane.
    if (notes !== null && notes.length > 0) {
      e.setLanes(prev => prev.map(l => l.id === lane ? { ...l, midiNotes: notes } : l));
    }
  }, [isJuceMode]);

  const toggleRecording = React.useCallback(() => {
    if (isRecordingRef.current) stopRecording(); else startRecording();
  }, [startRecording, stopRecording]);

  // In a browser the page is the one sending: every sound off, on all sixteen channels.
  const silence = () => {
    const out = access?.outputs.get(outputId);
    if (!out) return false;
    for (let ch = 0; ch < 16; ch++) { out.send([0xB0 | ch, 120, 0]); out.send([0xB0 | ch, 123, 0]); }
    outStateRef.current = {};
    return true;
  };

  return {
    silence,
    hasAccess: isJuceMode || !!access,
    inputs,
    inputId,
    setInputId,
    outputs,
    outputId,
    setOutputId,
    armedLane,
    setArmedLane,
    isRecording,
    toggleRecording,
    // For live note preview — ref + tick read by PianoRollOverlay
    liveRecRef,
    liveRecTick,   // changing value forces re-render of overlay consumers
    // MIDI activity indicator: { tick (0=idle/>0=active), inRange }
    midiActivity,
  };
}
