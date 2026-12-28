/** Curves kept in this browser or plugin, with their range, grid and scale, and five to start from. */
/* global React, makeSineCurve, CurvePath */
import { toast } from '@enkerli/ui/toast';
import { frameSay } from './frame.js';
import { sends } from './lane.js';
import { Btn } from './suite.jsx';

const STARTERS = [
  { id: 'b0', name: 'Slow arch', target: 'CC', curve: makeSineCurve(64, 0.5, 0.4, 0.8, 0) },
  { id: 'b1', name: 'Fast zigzag', target: 'CC', curve: makeSineCurve(64, 0.5, 0.35, 3, 0) },
  { id: 'b2', name: 'Pentatonic glide', target: 'Note', curve: makeSineCurve(64, 0.5, 0.3, 1.5, Math.PI / 4) },
  { id: 'b3', name: 'Breath swell', target: 'Aftertouch', curve: makeSineCurve(64, 0.4, 0.35, 0.6, Math.PI / 6) },
  { id: 'b4', name: 'Stutter', target: 'CC', curve: makeSineCurve(64, 0.5, 0.45, 6, 0) },
];
const KEY = 'dq-library';
/** What comes back with a curve, beside its shape. midiNotes: the notes it was recorded from, shown on the canvas. */
const FIELDS = ['quantizeX', 'quantizeY', 'xDivisions', 'yDivisions', 'rangeMin', 'rangeMax', 'scaleId', 'scaleRoot', 'scaleMask', 'midiNotes'];

function read() {
  try { return (JSON.parse(localStorage.getItem(KEY)) ?? []).map((q) => ({ ...q, curve: q.curve ? new Float32Array(q.curve) : null })); } catch { return []; }
}
/** False when the browser has no room or no storage. */
function write(items) {
  try { localStorage.setItem(KEY, JSON.stringify(items.map((q) => ({ ...q, curve: q.curve ? Array.from(q.curve) : null })))); return true; } catch { return false; }
}

export function useCurveLibrary() {
  const [items, setItems] = React.useState(read);
  const latest = React.useRef(items);
  const set = (change) => {
    latest.current = change(latest.current);
    setItems(latest.current);
    if (!write(latest.current)) frameSay("This browser wouldn't keep the curves: they last until the page closes.");
  };
  return { items, set };
}

export function CurveLibrary({ eng, lane, library }) {
  const [name, setName] = React.useState('');
  const save = (e) => {
    e.preventDefault();
    if (!lane.curve) { frameSay(`Lane ${lane.id + 1} is empty. Draw a curve first.`); return; }
    const when = new Date().toLocaleString('en', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
    const item = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, name: name.trim() || `${sends(lane)}, ${when}`, target: lane.target, curve: lane.curve };
    for (const f of FIELDS) item[f] = lane[f] ?? null;
    library.set((all) => [...all, item]);
    setName('');
    frameSay(`Saved "${item.name}".`);
  };
  const load = (q) => {
    eng.setCurve(lane.id, q.curve);
    const patch = Object.fromEntries(FIELDS.filter((f) => q[f] != null).map((f) => [f, q[f]]));
    if (Object.keys(patch).length) eng.updateLane(lane.id, patch);
    frameSay(`"${q.name}" is in lane ${lane.id + 1}.`);
  };
  const remove = (q) => {
    const at = library.items.indexOf(q);
    library.set((all) => all.filter((x) => x.id !== q.id));
    toast(`Removed "${q.name}"`, { undo: () => library.set((all) => all.toSpliced(at, 0, q)) });
  };
  return (
    <section className="es-card dq-panel" id="dq-curves" aria-label="Curves">
      <form className="es-row" onSubmit={save}>
        <label className="es-field dq-savename">Name <input className="es-control" value={name} placeholder="Named by the time if left empty" onChange={(e) => setName(e.target.value)} /></label>
        <Btn primary type="submit">Save curve</Btn>
      </form>
      <h3>Saved</h3>
      {library.items.length ? <ul className="es-list">{library.items.map((q) => <Row key={q.id} q={q} lane={lane} onLoad={load} onRemove={remove} />)}</ul>
        : <p className="es-note">None yet. Save curve keeps the one in lane {lane.id + 1}, with its range, grid and scale.</p>}
      <h3>To start from</h3>
      <ul className="es-list">{STARTERS.map((q) => <Row key={q.id} q={q} lane={lane} onLoad={load} />)}</ul>
    </section>
  );
}

function Row({ q, lane, onLoad, onRemove }) {
  return (
    <li className="es-list-row dq-curve">
      <button type="button" className="dq-curve-open" onClick={() => onLoad(q)} aria-label={`Put "${q.name}" in lane ${lane.id + 1}`}>
        <svg width="64" height="32" viewBox="0 0 64 32" aria-hidden="true"><CurvePath curve={q.curve} w={64} h={32} stroke={lane.color} width={2} /></svg>
        <span><b>{q.name}</b><small>{{ CC: 'Drawn for CC', Note: 'Drawn for notes', PitchBend: 'Drawn for pitch bend', Aftertouch: 'Drawn for aftertouch' }[q.target]}</small></span>
      </button>
      {onRemove && <Btn small onClick={() => onRemove(q)} aria-label={`Remove "${q.name}"`}>Remove</Btn>}
    </li>
  );
}
