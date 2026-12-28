/**
 * PitchFold: notes that come in are moved to the notes of a set. This file is the page; the same page is the plugin's
 * window, where the plugin's own engine does the folding and this only shows and changes its settings.
 *
 * esbuild puts React and ReactDOM in every file as globals (react-globals.js).
 */
/* global React, ReactDOM */
import fontsCss from '@enkerli/ui/fonts.css';
import tokensCss from '@enkerli/ui/tokens.css';
import componentsCss from '@enkerli/ui/components.css';
import appCss from './app.css';
import { initTheme } from '@enkerli/ui/theme';
import { initJuceBridge, juceAvailable, sendPadData, sendPanic, sendParam, sendSelectPad, PARAM_MAP } from './juce-bridge.js';
import { allMidiNotesOff, midiSupported, selectMidiInput, selectMidiOutput, sendMidiNoteOff, sendMidiNoteOn, startWebMidi } from './webmidi-bridge.js';
import { connectPitchFold } from './control.js';
import { createFolder } from './folder.js';
import { frameCluster, frameCurrent, frameSay, mountFrame } from './frame.js';
import { Btn, Strip, Tabs } from './suite.jsx';
import { SetEditor } from './set-editor.jsx';
import { SetBrowser } from './set-browser.jsx';
import { Pads, padName } from './pads.jsx';
import { Fold, Time, Voices } from './panels.jsx';
import { SCALES, pitchName, setName } from './scales.js';

/** What a browser starts from. The plugin replaces it with its own as soon as the page is ready. */
const START = {
  pcsRoot: 0, pcsMask: 0x0AB5,   // C Ionian
  quantDir: 0, quantStrength: 1, outputLo: 0, outputHi: 127, useFlats: false,
  timeGrid: 0, timeStrength: 1, humanizeTime: 0, humanizeVel: 0, swing: 0, lookAheadMs: 0,
  voiceMode: 0, monoSelect: 0, splitVoices: 2, splitChannel: 1,
  pads: Array.from({ length: 16 }, (_, index) => ({ index, mask: 0x0AB5, root: 0, label: '', selected: false })),
};
/** The scales most often wanted, one press away. */
const COMMON = [['ionian', 'Major'], ['aeolian', 'Minor'], ['dorian', 'Dorian'], ['mixolydian', 'Mixolydian'], ['pentMin', 'Minor pentatonic'], ['pentMaj', 'Major pentatonic'], ['blues', 'Blues'], ['chromatic', 'All twelve']]
  .map(([id, words]) => ({ words, mask: SCALES.find((s) => s.id === id)?.mask })).filter((s) => s.mask);

const TABS = [['scale', 'Scale'], ['browse', 'Browse'], ['pads', 'Pads'], ['voices', 'Voices'], ['time', 'Time']].map(([id, label]) => ({ id, label }));

function PitchFold() {
  const [state, setState] = React.useState(START);
  const [tab, setTab] = React.useState('scale');
  const live = React.useRef(state);
  live.current = state;

  // ── Settings, on their way to the plugin and back ──
  const send = (field, value) => { setState((prev) => ({ ...prev, [field]: value })); sendParam(field, value); };
  const setSet = (mask, root) => {
    if (mask !== live.current.pcsMask) send('pcsMask', mask);
    if (root !== live.current.pcsRoot) send('pcsRoot', root);
  };
  const selectPad = (i) => { setState((p) => ({ ...p, pads: p.pads.map((pad) => ({ ...pad, selected: pad.index === i })) })); sendSelectPad(i); };
  const setPad = (i, mask, root, label) => { setState((p) => ({ ...p, pads: p.pads.map((pad) => (pad.index === i ? { ...pad, mask, root, label } : pad)) })); sendPadData(i, mask, root, label); };
  React.useEffect(() => {
    initJuceBridge((event) => {
      if (event.type === 'stateSnapshot') setState((prev) => ({ ...prev, ...event.snap }));
      const entry = event.type === 'paramChange' && PARAM_MAP.find(([, id]) => id === event.id);
      if (entry) setState((prev) => ({ ...prev, [entry[0]]: entry[2](event.value) }));
    });
  }, []);

  const { silence } = useBrowserMidi(live, setSet);

  // ── The frame's head: the set in use ──
  const flats = state.useFlats, pad = state.pads.find((p) => p.selected);
  const main = `${pitchName(state.pcsRoot, flats)} ${setName(state.pcsMask)}`;
  const label = pad ? padName(pad, flats) : main, detail = pad ? `pad ${pad.index + 1}, in place of ${main}` : 'main set';
  React.useEffect(() => { frameCurrent({ label, detail }); }, [label, detail]);

  return (
    <div className="pf">
      <div className="pf-bar">
        <Tabs label="PitchFold" bar selected={tab} onChange={(id) => { setTab(id); window.scrollTo({ top: 0 }); }} tabs={TABS} />
        <span className="pf-bar-end">
          <Strip label="Name notes with" options={[['sharps', 'Sharps ♯'], ['flats', 'Flats ♭']]} value={flats ? 'flats' : 'sharps'} onChange={(v) => send('useFlats', v === 'flats')} />
          <Btn onClick={silence}>Stop all notes</Btn>
        </span>
      </div>
      <div className="pf-main">
        <div>
          {tab === 'scale' && (
            <section className="es-card pf-panel" aria-label="Main set">
              {pad && <div className="es-row"><p className="es-note">Pad {pad.index + 1} is on, so its set is used and not this one.</p><Btn small onClick={() => selectPad(-1)}>Turn pad {pad.index + 1} off</Btn></div>}
              <div className="es-row" role="group" aria-label="Common scales">
                {COMMON.map((s) => <Btn key={s.words} small aria-pressed={state.pcsMask === s.mask} onClick={() => setSet(s.mask, state.pcsRoot)}>{s.words}</Btn>)}
              </div>
              <SetEditor mask={state.pcsMask} root={state.pcsRoot} flats={flats} onSet={setSet} />
            </section>
          )}
          {tab === 'browse' && <section className="es-card pf-panel" aria-label="Sets by size"><SetBrowser mask={state.pcsMask} root={state.pcsRoot} flats={flats} onSet={setSet} /></section>}
          {tab === 'pads' && <Pads state={state} flats={flats} onSelect={selectPad} onPad={setPad} />}
          {tab === 'voices' && <Voices state={state} send={send} />}
          {tab === 'time' && <Time state={state} send={send} />}
        </div>
        <Fold state={state} flats={flats} send={send} />
      </div>
    </div>
  );
}

/** Real MIDI in a browser: notes in, folded, and out; and sets sent by other pieces, by MIDI or from another tab. */
function useBrowserMidi(live, setSet) {
  const [ports, setPorts] = React.useState({ inputs: [], outputs: [] });
  const [inId, setInId] = React.useState('');
  const [outId, setOutId] = React.useState('');
  const [missing, setMissing] = React.useState(!midiSupported());
  const folder = React.useRef(null), sending = React.useRef(false);
  sending.current = !!outId;
  folder.current ??= createFolder({ on: sendMidiNoteOn, off: sendMidiNoteOff });
  const latest = React.useRef(setSet);
  latest.current = setSet;

  React.useEffect(() => {
    if (juceAvailable()) return undefined;
    let gone = false;
    const onScale = (body, from) => {
      if (gone) return;
      latest.current(body.mask & 0xFFF, Number.isInteger(body.root) ? body.root : live.current.pcsRoot);
      frameSay(`${body.name || 'A set'} arrived from ${from} and is the main set now.`);
    };
    const offBus = connectPitchFold({ onScale });
    if (midiSupported()) {
      startWebMidi({ onDevices: (p) => { if (!gone) setPorts(p); }, onNote: (e) => { if (sending.current) folder.current.play(e, live.current); }, onScale })
        .then((r) => { if (gone) return; if (r.ok) setPorts(r.ports); else setMissing(true); });
    }
    return () => { gone = true; offBus(); };
  }, []);
  // Listening costs nothing, so the first input is taken until another is chosen; an output is only ever chosen.
  React.useEffect(() => { if (ports.inputs.length && !ports.inputs.some((p) => p.id === inId)) setInId(ports.inputs[0].id); }, [ports, inId]);
  React.useEffect(() => { selectMidiInput(inId); }, [inId, ports]);
  React.useEffect(() => { selectMidiOutput(outId); }, [outId, ports]);

  React.useEffect(() => {
    if (juceAvailable()) return;   // the host carries the MIDI, so there is no port to choose
    const plain = (list) => list.map(({ id, name }) => ({ id, name }));
    frameCluster({ midi: missing ? { unavailable: true } : {
      inputs: plain(ports.inputs), outputs: plain(ports.outputs), selectedInId: inId, selectedOutId: outId, noneOption: 'Not connected',
      onSelectIn: (id) => { folder.current.releaseAll(); setInId(id || ''); },
      onSelectOut: (id) => { folder.current.releaseAll(); setOutId(id || ''); },
    } });
  }, [ports, inId, outId, missing]);

  return { silence: () => {
    sendPanic();
    folder.current.releaseAll();
    if (sending.current) for (let ch = 1; ch <= 16; ch++) allMidiNotesOff(ch);
    frameSay(juceAvailable() || sending.current ? 'Every note is off, on all sixteen channels.' : 'No MIDI output is connected, so no note is sounding from here.');
  } };
}

// ── Start ─────────────────────────────────────────────────────────────────────
const style = document.createElement('style');
style.textContent = [fontsCss, tokensCss, componentsCss, appCss].join('\n');
document.head.append(style);
initTheme();
mountFrame();
ReactDOM.createRoot(document.getElementById('root')).render(<PitchFold />);
