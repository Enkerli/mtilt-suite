/**
 * The page: the canvas and its grid, the lanes, and what the lane in hand sends.
 *
 * The parts are defined at the module's top level on purpose. The plugin's phase redraws this tree 30 times a
 * second; a component defined inside another would be made again on each redraw, and a press would be lost.
 */
/* global React, CurveCanvas, sampleLaneQuantized, applyLane, pitchName */
import { bindPlayKey } from '@enkerli/ui/transport';
import { initialPlayState } from '@enkerli/ui/playback';
import { singleKeyShortcutAllowed } from '@enkerli/ui/keyboard';
import { toast } from '@enkerli/ui/toast';
import { frameCluster, frameCurrent, frameSay } from './frame.js';
import { useMidiRecorder } from './midi.js';
import { PianoRollOverlay } from './roll-overlay.jsx';
import { ScalePanel } from './scale-panel.jsx';
import { CurveLibrary, useCurveLibrary } from './curve-library.jsx';
import { Btn, Range, Slider, Strip, Tabs, Toggle, Transport } from './suite.jsx';
import { canSend, clearLanes, inPlugin, outWords, readNote, readOut, scaleName, sends } from './lane.js';

const TO_WORD = { fwd: 'forward', rev: 'reverse', pp: 'pingpong' };
const FROM_WORD = { forward: 'fwd', reverse: 'rev', pingpong: 'pp' };
const playState = (on) => ({ ...initialPlayState(), clockRunning: !!on });
const whole = (v) => String(Math.round(v));
const percent = (v) => `${Math.round(v)}%`;

export function Studio() {
  const eng = window.useDrawnQurveEngine({ mode: 'standard' });
  const recorder = useMidiRecorder(eng);
  const library = useCurveLibrary();
  const lane = eng.lanes.find((l) => l.id === eng.focus) ?? eng.lanes[0];
  const [tab, setTab] = React.useState('shape');
  const help = React.useRef(null), panel = React.useRef(null);
  // On a phone the tabs stand at the bottom of the window and the panel below the canvas: bring it up.
  const openTab = (id) => { setTab(id); setTimeout(() => { if (matchMedia('(max-width: 900px)').matches) panel.current?.scrollIntoView({ block: 'start' }); }); };

  const live = React.useRef(eng);
  live.current = eng;
  React.useEffect(() => bindPlayKey(() => live.current.setPlaying((p) => !p)), []);
  React.useEffect(() => {
    // 1 to 4 choose a lane and ? opens the help, unless single-key shortcuts are off (Display and play).
    const onKey = (e) => {
      if (!singleKeyShortcutAllowed(e) || document.querySelector('dialog[open]')) return;
      if (e.key === '?') { e.preventDefault(); help.current?.showModal(); return; }
      const next = live.current.lanes[Number(e.key) - 1];
      if (next) { e.preventDefault(); live.current.setFocus(next.id); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // ── The frame's head ──
  const scale = scaleName(lane.scaleId);
  const detail = `${sends(lane)}${lane.target === 'Note' ? `, ${pitchName(lane.scaleRoot, eng.useFlats)} ${scale}` : ''}, channel ${lane.channel}`;
  React.useEffect(() => { frameCurrent({ label: `Lane ${lane.id + 1}`, detail }); }, [lane.id, detail]);
  const { inputs, outputs, inputId, outputId, setInputId, setOutputId } = recorder;
  React.useEffect(() => {
    frameCluster({
      // In the plugin the host carries the MIDI, so there is no port to choose.
      ...(inPlugin() || !navigator.requestMIDIAccess ? {} : { midi: {
        inputs: inputs.map(({ id, name }) => ({ id, name })), outputs: outputs.map(({ id, name }) => ({ id, name })),
        selectedInId: inputId, selectedOutId: outputId, noneOption: 'Not connected',
        onSelectIn: (id) => setInputId(id || null), onSelectOut: (id) => setOutputId(id || null),
      } }),
      library: { count: library.items.length, onToggle: () => { openTab('curves'); setTimeout(() => document.querySelector('#dq-curves input')?.focus()); } },
    });
  }, [inputs, outputs, inputId, outputId, library.items.length]);

  // The first time a lane sends notes, say that they snap to a scale, and where to change it.
  const was = React.useRef(lane);
  React.useEffect(() => {
    if (was.current.id === lane.id && was.current.target !== 'Note' && lane.target === 'Note')
      frameSay(`Lane ${lane.id + 1} sends notes now, held to ${pitchName(lane.scaleRoot, eng.useFlats)} ${scale}. Scale, beside Shape, changes them.`);
    was.current = lane;
  }, [lane.id, lane.target]);

  const clearAll = () => clearLanes(eng, eng.lanes, 'every lane');
  const stopNotes = () => {
    eng.panic();
    const reached = inPlugin() || recorder.silence();
    frameSay(reached ? 'Every note is off, on all sixteen channels.' : 'No MIDI output is connected, so no note is sounding from here.');
  };

  return (
    <div className="dq">
      <div className="dq-bar">
        <Transport direction={TO_WORD[eng.direction]} state={playState(eng.playing)} clock={null}
          loop={{ mode: eng.syncOn ? 'sync' : 'free', beats: eng.beats, seconds: 1 / eng.speed }}
          onDirection={(d) => eng.setDirection(FROM_WORD[d])} onToggle={() => eng.setPlaying(!eng.playing)}
          onLoop={(l) => {
            if ((l.mode === 'sync') !== eng.syncOn) eng.setSyncOn(l.mode === 'sync');
            else if (l.mode === 'sync') eng.setBeats(l.beats);
            else eng.setSpeed(1 / l.seconds);
          }} />
        <span className="dq-bar-end">
          <Btn onClick={stopNotes}>Stop all notes</Btn>
          <Btn onClick={clearAll} disabled={!eng.lanes.some(canSend)}>Clear every lane</Btn>
          <Btn onClick={() => help.current?.showModal()}>Help</Btn>
        </span>
      </div>

      <div className="dq-main">
        <section className="dq-draw" aria-label="Canvas">
          <Canvas eng={eng} lane={lane} recorder={recorder} />
          <GridBar eng={eng} lane={lane} />
        </section>
        <div className="dq-side">
          <Lanes eng={eng} recorder={recorder} lane={lane} />
          <Tabs label="The lane in hand" bar selected={tab} onChange={openTab}
            tabs={[{ id: 'shape', label: 'Shape' }, { id: 'scale', label: 'Scale' }, { id: 'curves', label: 'Curves' }]} />
          <div ref={panel} className="dq-open">
          {tab === 'shape' && <Shape eng={eng} lane={lane} />}
          {tab === 'scale' && <ScalePanel eng={eng} lane={lane} />}
          {tab === 'curves' && <CurveLibrary eng={eng} lane={lane} library={library} />}
          </div>
        </div>
      </div>
      <Help dialog={help} />
    </div>
  );
}

// ── The canvas ──────────────────────────────────────────────────────────────
/** The curves take the size of their box, measured, so they fill it in any window and after any resize. */
function Canvas({ eng, lane, recorder }) {
  const box = React.useRef(null);
  const [size, setSize] = React.useState({ w: 600, h: 360 });
  React.useLayoutEffect(() => {
    const measure = () => {
      const { width, height } = box.current.getBoundingClientRect();
      setSize({ w: Math.max(200, Math.floor(width) - 2), h: Math.max(100, Math.floor(height) - 2) });
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);
  const notes = lane.target === 'Note', armed = recorder.armedLane === lane.id;
  return (
    <div className="dq-canvas" ref={box} onContextMenu={(e) => e.preventDefault()}>
      <CurveCanvas width={size.w} height={size.h} lanes={eng.lanes} focus={lane.id} phase={eng.phase}
        lanePhases={eng.lanePhases} qurvePhases={eng.qurvePhases} activeQurve={eng.activeQurves?.[lane.id] ?? 0}
        setCurve={eng.setCurve} showScaleBanding={notes} showAxisNotes={notes}
        gridX={lane.xDivisions ?? 4} gridY={lane.yDivisions ?? 4}
        quantizeX={!!lane.quantizeX} quantizeY={!!lane.quantizeY} useFlats={eng.useFlats} />
      <Readout lane={lane} phase={eng.lanePhases?.[lane.id] ?? eng.phase} size={size} useFlats={eng.useFlats} />
      {notes && <PianoRollOverlay lane={lane} w={size.w} h={size.h}
        liveRecRef={armed ? recorder.liveRecRef : null} isRecording={recorder.isRecording && armed} liveRecTick={recorder.liveRecTick} />}
    </div>
  );
}

/** What is being sent, beside the playhead: after the quantizing, as the engine does it. */
function Readout({ lane, phase, size, useFlats }) {
  if (!canSend(lane)) return null;
  const { value } = applyLane(lane, sampleLaneQuantized(lane, phase));
  const x = phase * size.w, left = x > size.w * 0.72;
  return (
    <div className="dq-readout" aria-hidden="true"
      style={{ left: left ? Math.max(4, x - 100) : x + 14, top: Math.max(4, Math.min((1 - value) * size.h - 22, size.h - 50)), color: lane.color }}>
      <b>{readOut(lane, phase, useFlats)}</b>
      <span>{sends(lane)}</span>
    </div>
  );
}

// ── The grid ────────────────────────────────────────────────────────────────
function Picks({ label, options, value, onChange }) {
  return (
    <span className="dq-picks" role="group" aria-label={label}>
      {options.map(([v, words]) => (
        <Btn key={words} small aria-pressed={value === v} onClick={() => onChange(v)}>{words}</Btn>
      ))}
    </span>
  );
}

/** The canvas's grid, and whether playing snaps to it. The curve itself is kept as it was drawn. */
function GridBar({ eng, lane }) {
  const set = (patch) => eng.updateLane(lane.id, patch);
  // Rows that stand for a musical distance, where the lane's range has no more of them than the engine's 24.
  const span = Math.max(1, Math.round((lane.rangeMax - lane.rangeMin) * 127));
  const rows = lane.target === 'Note'
    ? [[span, 'Semitones'], [Math.round(span / 4), 'Thirds'], [Math.round(span / 7), 'Fifths'], [Math.round(span / 12), 'Octaves']].filter(([n]) => n >= 2 && n <= 24)
    : [[2, '2'], [4, '4'], [8, '8'], [16, '16'], [24, '24']];
  return (
    <div className="es-card dq-grid" role="group" aria-label={`Grid of lane ${lane.id + 1}`}>
      <div>
        <Toggle label="Snap time" pressed={!!lane.quantizeX} onChange={(on) => set({ quantizeX: on })} />
        <Slider compact label="Steps across" curve="int" min={2} max={32} step={1} default={4} value={lane.xDivisions ?? 4} format={whole} onChange={(v) => set({ xDivisions: Math.round(v) })} />
        <Picks label="Steps across" options={[[4, '4'], [8, '8'], [16, '16'], [32, '32']]} value={lane.xDivisions} onChange={(v) => set({ xDivisions: v })} />
      </div>
      <div>
        <Toggle label="Snap values" pressed={!!lane.quantizeY} onChange={(on) => set({ quantizeY: on })} />
        <Slider compact label="Steps up" curve="int" min={2} max={24} step={1} default={4} value={lane.yDivisions ?? 4} format={whole} onChange={(v) => set({ yDivisions: Math.round(v) })} />
        <Picks label="Steps up" options={rows} value={lane.yDivisions} onChange={(v) => set({ yDivisions: v })} />
      </div>
    </div>
  );
}

// ── The lanes ───────────────────────────────────────────────────────────────
const MAX_LANES = 4;

function Lanes({ eng, recorder, lane }) {
  // The plugin answers "add a lane" a moment later; the button waits for it.
  const [adding, setAdding] = React.useState(false);
  const add = () => { setAdding(true); eng.addLane(); setTimeout(() => setAdding(false), 500); };
  return (
    <section className="es-card dq-lanes" aria-labelledby="dq-lanes-h">
      <header>
        <h2 id="dq-lanes-h">Lanes</h2>
        {inPlugin() && eng.lanes.length < MAX_LANES && <Btn small disabled={adding} onClick={add}>Add a lane</Btn>}
      </header>
      <ul className="es-list">
        {eng.lanes.map((l) => <LaneRow key={l.id} eng={eng} l={l} current={l.id === lane.id} />)}
      </ul>
      <LaneActions eng={eng} lane={lane} recorder={recorder} />
    </section>
  );
}

function LaneRow({ eng, l, current }) {
  const name = `Lane ${l.id + 1}`, hidden = l.visible === false;
  return (
    <li className="es-list-row dq-lane" aria-current={current ? 'true' : undefined}>
      <button type="button" className="dq-lane-name" aria-pressed={current} onClick={() => eng.setFocus(l.id)}>
        <svg width="26" height="12" viewBox="0 0 26 12" aria-hidden="true">
          <line x1="2" x2="24" y1="6" y2="6" stroke={l.color} strokeWidth="4" strokeDasharray={l.dash} />
        </svg>
        <span><b>{name}</b><small>{sends(l)}{l.curve ? '' : ', nothing drawn'}</small></span>
        <span className="es-num" aria-hidden="true">{canSend(l) ? readOut(l, eng.lanePhases?.[l.id] ?? eng.phase, eng.useFlats) : '–'}</span>
      </button>
      <Btn small aria-pressed={!l.enabled} aria-label={`Mute ${name.toLowerCase()}`} onClick={() => eng.updateLane(l.id, { enabled: !l.enabled })}>Mute</Btn>
      <Btn small aria-pressed={hidden} aria-label={`Hide ${name.toLowerCase()} on the canvas`} onClick={() => eng.updateLane(l.id, { visible: hidden })}>Hide</Btn>
    </li>
  );
}

function LaneActions({ eng, lane, recorder }) {
  const armed = recorder.armedLane === lane.id, recording = recorder.isRecording;
  const heard = !armed ? '' : recorder.midiActivity.tick === 0 ? 'Waiting for MIDI.'
    : recorder.midiActivity.inRange ? 'MIDI is arriving.' : "MIDI is arriving, outside this lane's range or channel.";
  const record = () => {
    if (!recording && !armed) recorder.setArmedLane(lane.id);
    recorder.toggleRecording();
    frameSay(recording ? 'Recording stopped.' : `Recording into lane ${lane.id + 1}. Press Stop recording to turn it into a curve.`);
  };
  return (
    <>
      {lane.target === 'Note' && <CurvesInLane eng={eng} lane={lane} />}
      <div className="es-row">
        <Btn small disabled={!canClear(lane)} onClick={() => clearLanes(eng, [lane], `lane ${lane.id + 1}`)}>Clear lane {lane.id + 1}</Btn>
        {inPlugin() && eng.lanes.length > 1 && <Btn small onClick={() => eng.removeLane(lane.id)}>Remove lane {lane.id + 1}</Btn>}
        {recorder.hasAccess && <>
          <Btn small aria-pressed={armed} onClick={() => recorder.setArmedLane(lane.id)}>Listen for MIDI</Btn>
          <Btn small className="dq-record" aria-pressed={recording} onClick={record}>{recording ? 'Stop recording' : 'Record'}</Btn>
        </>}
      </div>
      {heard && <p className="es-note">{heard}</p>}
    </>
  );
}
const canClear = (l) => (l.curves?.length ? l.curves : [l.curve]).some(Boolean);

/** A note lane plays up to four curves at once; drawing and recording go into the chosen one. */
function CurvesInLane({ eng, lane }) {
  const curves = lane.curves?.length ? lane.curves : [lane.curve];
  const at = Math.min(eng.activeQurves?.[lane.id] ?? 0, curves.length - 1);
  const remove = () => {
    const gone = curves[at];
    eng.removeQurve(lane.id, at);
    toast(`Curve ${at + 1} removed from lane ${lane.id + 1}`, { undo: () => { eng.addQurve(lane.id); if (gone) eng.setCurve(lane.id, gone, curves.length - 1); } });
  };
  return (
    <div className="es-row">
      <span className="dq-picks" role="group" aria-label={`Curves in lane ${lane.id + 1}`}>
        {curves.map((c, i) => (
          <Btn key={i} small aria-pressed={i === at} aria-label={`Curve ${i + 1}${c ? '' : ', empty'}`} onClick={() => eng.selectQurve(lane.id, i)}>{i + 1}</Btn>
        ))}
      </span>
      {curves.length < (window.MAX_QURVES ?? 4) && <Btn small onClick={() => eng.addQurve(lane.id)}>Add a curve</Btn>}
      {curves.length > 1 && <Btn small onClick={remove}>Remove curve {at + 1}</Btn>}
    </div>
  );
}

// ── What the lane sends ─────────────────────────────────────────────────────
const TARGETS = [['CC', 'CC'], ['Aftertouch', 'Aftertouch'], ['PitchBend', 'Pitch bend'], ['Note', 'Notes']];

function Shape({ eng, lane }) {
  const set = (patch) => eng.updateLane(lane.id, patch);
  const top = lane.target === 'PitchBend' ? 16383 : 127;
  const words = (v) => outWords(lane.target, v, eng.useFlats);
  const own = !lane.useGlobalPlayback;
  return (
    <section className="es-card dq-panel" aria-label={`Shape of lane ${lane.id + 1}`}>
      <Strip label="Sends" options={TARGETS} value={lane.target} onChange={(target) => set({ target })} />
      {lane.target === 'CC' && <>
        <Slider label="CC number" curve="int" min={0} max={127} step={1} default={74} value={lane.targetDetail} format={whole} onChange={(v) => set({ targetDetail: Math.round(v) })} />
        {inPlugin() && <LearnCC eng={eng} lane={lane} />}
      </>}
      <Slider label="MIDI channel" curve="int" min={1} max={16} step={1} default={1} value={lane.channel} format={whole} onChange={(v) => set({ channel: Math.round(v) })} />
      <Range key={`${lane.id} ${top} ${lane.target} ${eng.useFlats}`} label="Output range" names={['Lowest', 'Highest']} steppers min={0} max={top} step={1}
        values={[Math.round(lane.rangeMin * top), Math.round(lane.rangeMax * top)]} format={words}
        parse={lane.target === 'Note' ? readNote : undefined}
        onChange={(lo, hi) => {
          if (lo === Math.round(lane.rangeMin * top) && hi === Math.round(lane.rangeMax * top)) return;
          set({ rangeMin: lo / top, rangeMax: hi / top });
        }} />
      {lane.target === 'Note' && <>
        <Slider label="Velocity" curve="int" min={1} max={127} step={1} default={100} value={lane.velocity} format={whole} onChange={(v) => set({ velocity: Math.round(v) })} />
        <Toggle label="Legato" pressed={!!lane.legato} onChange={(on) => set({ legato: on })} />
      </>}
      <Slider label="Smoothing" min={0} max={100} step={1} default={0} ends={['at once', 'slow']} value={lane.smooth * 100} format={percent} onChange={(v) => set({ smooth: v / 100 })} />
      <Slider label="Starts at" curve="int" min={0} max={100} step={1} default={0} value={lane.phaseOffset ?? 0} format={(v) => `${percent(v)} of the curve`} parse={parseFloat} onChange={(v) => set({ phaseOffset: Math.round(v) })} />
      <div className="dq-own">
        <Toggle label="Plays at its own pace" pressed={own} onChange={(on) => set(on
          // Start from the page's own direction and speed, so nothing jumps; and on the way back, never stay paused.
          ? { useGlobalPlayback: false, laneDirection: eng.direction, laneSpeedMul: eng.syncOn ? 1 : eng.speed }
          : { useGlobalPlayback: true, enabled: true })} />
        {own && <>
          <Transport label={`Playback of lane ${lane.id + 1}`} clock={null} direction={TO_WORD[lane.laneDirection ?? 'fwd']} state={playState(lane.enabled)}
            onDirection={(d) => set({ laneDirection: FROM_WORD[d], enabled: true })} onToggle={() => set({ enabled: !lane.enabled })} />
          <Slider label="Speed" curve="exp" min={0.1} max={10} default={1} value={lane.laneSpeedMul ?? 1} format={(v) => `${v.toFixed(2)}×`} parse={parseFloat} onChange={(v) => set({ laneSpeedMul: v })} />
          <p className="es-note">Pausing here is the same as muting the lane.</p>
        </>}
      </div>
    </section>
  );
}

/** The plugin catches the next CC that arrives and takes its number for this lane. */
function LearnCC({ eng, lane }) {
  const [from, setFrom] = React.useState(null);
  React.useEffect(() => { if (from !== null && lane.targetDetail !== from) { setFrom(null); frameSay(`Lane ${lane.id + 1} sends CC ${lane.targetDetail}.`); } }, [lane.targetDetail]);
  React.useEffect(() => () => eng.cancelTeach?.(), [lane.id]);
  const press = () => { if (from === null) { eng.beginTeach(lane.id); setFrom(lane.targetDetail); } else { eng.cancelTeach(); setFrom(null); } };
  return (
    <div className="es-row">
      <Btn small aria-pressed={from !== null} onClick={press}>Learn the CC</Btn>
      {from !== null && <span className="es-note">Move a control on your controller.</span>}
    </div>
  );
}

// ── Help ────────────────────────────────────────────────────────────────────
const HELP = [
  ['Draw', 'Left to right is one loop, bottom to top is low to high. Drawing again replaces the curve. With the keyboard, Tab to the canvas: Left and Right pick a point, Up and Down move it.'],
  ['Lanes', 'Each lane is its own stream of MIDI, with its own curve, channel, grid and scale. A note lane holds up to four curves that play together.'],
  ['Grid', 'Snap time and Snap values step what is played, not what you drew. The dashed line shows the steps.'],
  ['Scale', 'A note lane plays only the notes of its scale. Press a note on the ring to add or remove it.'],
  ['Curves', 'Keep a curve with its range, grid and scale, and put it in any lane.'],
  ['Record', 'With a MIDI input, Record turns what you play into the curve of the lane in hand.'],
  ['Keys', 'Space plays and pauses, 1 to 4 choose a lane, ? opens this. The single-key ones can be turned off under Display and play.'],
];
function Help({ dialog }) {
  return (
    <dialog className="es-dialog" ref={dialog} aria-labelledby="dq-help-h">
      <h2 id="dq-help-h">How DrawnQurve works</h2>
      <dl className="dq-help">{HELP.map(([k, v]) => <React.Fragment key={k}><dt>{k}</dt><dd>{v}</dd></React.Fragment>)}</dl>
      <Btn primary onClick={() => dialog.current.close()}>Close</Btn>
    </dialog>
  );
}
