/**
 * The scale a note lane plays in: the suite's pitch-class ring, the named scales, and the set's number.
 *
 * A lane keeps its scale as steps above its root (bit i = i semitones up), so choosing another root moves the whole
 * scale. The ring shows absolute notes, so it goes through the root both ways.
 */
/* global React, SCALES, recognizeScaleId, pitchName */
import { frameSay } from './frame.js';
import { Btn, Ring, Strip } from './suite.jsx';

const FAMILIES = [...new Set(SCALES.map((s) => s.family))];
const PCS = Array.from({ length: 12 }, (_, pc) => pc);
const stepsUp = (mask, pc) => (mask >> pc) & 1;

export function ScalePanel({ eng, lane }) {
  const { scaleMask: mask, scaleRoot: root, scaleId } = lane, flats = eng.useFlats;
  const names = React.useMemo(() => new Map(PCS.map((pc) => [pc, pitchName(pc, flats)])), [flats]);
  if (lane.target !== 'Note') {
    return (
      <section className="es-card dq-panel" aria-label="Scale">
        <p className="es-note">Lane {lane.id + 1} doesn't send notes, so it has no scale. Choose Notes under Shape to give it one.</p>
      </section>
    );
  }
  const setMask = (next) => eng.updateLane(lane.id, { scaleMask: next, scaleId: recognizeScaleId(next) });
  const pcs = PCS.filter((pc) => stepsUp(mask, (pc - root + 12) % 12));
  return (
    <section className="es-card dq-panel" aria-label={`Scale of lane ${lane.id + 1}`}>
      <Ring key={String(flats)} pcs={pcs} root={root} names={names} size={220} hostProps={{ className: 'dq-ring' }}
        onToggle={(pc) => setMask(mask ^ (1 << ((pc - root + 12) % 12)))} />
      <div className="es-row">
        <label className="es-field">Root
          <select className="es-control" value={root} onChange={(e) => eng.updateLane(lane.id, { scaleRoot: Number(e.target.value) })}>
            {PCS.map((pc) => <option key={pc} value={pc}>{names.get(pc)}</option>)}
          </select>
        </label>
        <label className="es-field">Scale
          <select className="es-control" value={scaleId} onChange={(e) => { const s = SCALES.find((x) => x.id === e.target.value); if (s) eng.updateLane(lane.id, { scaleId: s.id, scaleMask: s.mask }); }}>
            {!SCALES.some((s) => s.id === scaleId) && <option value={scaleId}>Own set</option>}
            {FAMILIES.map((f) => <optgroup key={f} label={f}>{SCALES.filter((s) => s.family === f).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</optgroup>)}
          </select>
        </label>
        <SetNumber mask={mask} onChange={setMask} />
      </div>
      <div className="es-row">
        <Btn small onClick={() => setMask(0xFFF)}>All twelve</Btn>
        <Btn small onClick={() => setMask(~mask & 0xFFF)}>The other notes</Btn>
        <Btn small onClick={() => setMask(1)}>Only the root</Btn>
        {eng.lanes.length > 1 && <Btn small onClick={() => { eng.applyScaleToAll(root, mask); frameSay('Every lane has this scale now.'); }}>Use in every lane</Btn>}
      </div>
      <Strip label="Name notes with" options={[['sharps', 'Sharps ♯'], ['flats', 'Flats ♭']]} value={flats ? 'flats' : 'sharps'} onChange={(v) => eng.setUseFlats(v === 'flats')} />
    </section>
  );
}

/** The set as one number, 0 to 4095: 2741 is a major scale. Typed, then Enter or leaving the field. */
function SetNumber({ mask, onChange }) {
  const [text, setText] = React.useState(null);
  const commit = () => {
    if (text === null) return;
    const n = Number(text);
    if (text.trim() && Number.isInteger(n) && n >= 0 && n <= 0xFFF) onChange(n);
    else frameSay('A set number is a whole number from 0 to 4095.');
    setText(null);
  };
  return (
    <label className="es-field">Set number
      <input className="es-control es-num dq-setnum" inputMode="numeric" value={text ?? String(mask & 0xFFF)}
        onChange={(e) => setText(e.target.value)} onBlur={commit}
        onKeyDown={(e) => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') setText(null); }} />
    </label>
  );
}
