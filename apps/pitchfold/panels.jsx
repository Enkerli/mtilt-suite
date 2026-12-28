/** What happens to a note: where it moves to, how it is voiced, and (in the plugin) when it is played. */
/* global React */
import { juceAvailable } from './juce-bridge.js';
import { Btn, Range, Slider, Strip } from './suite.jsx';
import { noteName, readNote } from './scales.js';

const percent = (v) => `${Math.round(v)}%`;
const ms = (v) => (v === 0 ? 'off' : `${Math.round(v)} ms`);
/** A slider over a value the engine keeps from 0 to 1. */
const Share = ({ label, value, onChange, ends, off }) => (
  <Slider label={label} min={0} max={100} step={1} default={off ? 0 : 100} ends={ends} value={value * 100}
    format={(v) => (off && Math.round(v) === 0 ? 'off' : percent(v))} parse={(t) => (/^\s*off\s*$/i.test(t) ? 0 : parseFloat(t))} onChange={(v) => onChange(v / 100)} />
);

const WAYS = [[0, 'Follow'], [1, 'Nearest'], [2, 'Up'], [3, 'Down']];
const WAY_WORDS = ['Up when the melody rises, down when it falls.', 'To the closest note of the set.', 'To the next note of the set above.', 'To the next note of the set below.'];

export function Fold({ state, flats, send }) {
  const { quantDir, quantStrength, outputLo, outputHi } = state;
  return (
    <section className="es-card pf-panel" aria-labelledby="pf-fold-h">
      <h2 id="pf-fold-h">Fold</h2>
      <Strip label="Move notes" options={WAYS} value={quantDir} onChange={(v) => send('quantDir', v)} />
      <p className="es-note">{WAY_WORDS[quantDir]}</p>
      <Share label="How far" ends={['as played', 'all the way']} value={quantStrength} onChange={(v) => send('quantStrength', v)} />
      <Range key={String(flats)} label="Output range" names={['Lowest', 'Highest']} steppers min={0} max={127} step={1} defaults={[0, 127]}
        values={[outputLo, outputHi]} format={(v) => noteName(v, flats)} parse={readNote}
        onChange={(lo, hi) => { if (lo !== outputLo) send('outputLo', lo); if (hi !== outputHi) send('outputHi', hi); }} />
    </section>
  );
}

const MODES = [[0, 'As played'], [4, 'Add notes'], [2, 'Spread a chord'], [3, 'Split'], [1, 'One voice']];
const MODE_WORDS = {
  0: 'One note in, one note out.',
  4: "Each note brings the set's own steps above it, as many as eight notes.",
  2: 'Each note brings the next notes of the set above it, as many as eight.',
  3: 'Each new note goes to the next MIDI channel, so every voice can have its own sound.',
  1: "Not made yet: notes pass as they were played. The Workspace's One voice module does this.",
};
const FIRST = [[0, 'Last'], [1, 'Lowest'], [2, 'Highest'], [3, 'First']];
const VOICES = [1, 2, 3, 4].map((n) => [n, String(n)]);
const whole = (v) => String(Math.round(v));

export function Voices({ state, send }) {
  const { voiceMode, monoSelect, splitVoices, splitChannel } = state, last = splitChannel + splitVoices - 1;
  return (
    <section className="es-card pf-panel" aria-labelledby="pf-voices-h">
      <h2 id="pf-voices-h">Voices</h2>
      <Strip label="Each note" options={MODES} value={voiceMode} onChange={(v) => send('voiceMode', v)} />
      <p className="es-note">{MODE_WORDS[voiceMode]}</p>
      {voiceMode === 1 && <Strip label="Keep the note played" options={FIRST} value={monoSelect} onChange={(v) => send('monoSelect', v)} />}
      {voiceMode === 3 && <>
        <Strip label="Voices" options={VOICES} value={splitVoices} onChange={(v) => send('splitVoices', v)} />
        <Slider label="First channel" curve="int" min={1} max={13} step={1} default={1} value={splitChannel} format={whole} onChange={(v) => send('splitChannel', Math.round(v))} />
        <p className="es-note">{splitVoices === 1 ? `Every note goes to channel ${splitChannel}.` : `Notes go to channels ${splitChannel} to ${last} in turn.`}</p>
      </>}
    </section>
  );
}

const GRID = [['0', 'Off'], ['7', '1/4'], ['6', '1/4 triplet'], ['5', '1/8'], ['4', '1/8 triplet'], ['3', '1/16'], ['2', '1/16 triplet'], ['1', '1/32']];

/** Timing is the plugin's: it needs the host's beat, and the page in a browser plays each note as it comes. */
export function Time({ state, send }) {
  const { timeGrid, timeStrength, humanizeTime, humanizeVel, swing, lookAheadMs } = state;
  if (!juceAvailable()) {
    return (
      <section className="es-card pf-panel" aria-labelledby="pf-time-h">
        <h2 id="pf-time-h">Time</h2>
        <p>Here, each note is played the moment it comes in. Moving notes to the beat is in the PitchFold plugin, which hears the host's tempo.</p>
      </section>
    );
  }
  return (
    <section className="es-card pf-panel" aria-labelledby="pf-time-h">
      <h2 id="pf-time-h">Time</h2>
      <div role="group" aria-label="Move notes to the grid" className="es-row">
        {GRID.map(([v, words]) => <Btn key={v} small aria-pressed={timeGrid === Number(v)} onClick={() => send('timeGrid', Number(v))}>{words}</Btn>)}
      </div>
      {timeGrid > 0 && <>
        <Share label="How far to the grid" ends={['as played', 'on the grid']} value={timeStrength} onChange={(v) => send('timeStrength', v)} />
        <Share label="Swing" off ends={['straight', 'swung']} value={swing} onChange={(v) => send('swing', v)} />
        {swing > 0 && <p className="es-note">Swing is kept but not played yet.</p>}
      </>}
      <Slider label="Loosen time" min={0} max={200} step={1} default={0} value={humanizeTime} format={ms} parse={parseFloat} onChange={(v) => send('humanizeTime', v)} />
      <Share label="Loosen velocity" off value={humanizeVel} onChange={(v) => send('humanizeVel', v)} />
      <Slider label="Look ahead" min={0} max={500} step={1} default={0} value={lookAheadMs} format={ms} parse={parseFloat} onChange={(v) => send('lookAheadMs', v)} />
      {lookAheadMs > 0 && <p className="es-note">Everything comes out {Math.round(lookAheadMs)} ms later, so a late note can still land on the beat.</p>}
    </section>
  );
}
