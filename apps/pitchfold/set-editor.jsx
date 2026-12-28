/**
 * A set of notes, to make by hand: the suite's ring and note grid, the named scales, and the set's number.
 * The page uses it twice, for the main set and for the set a pad holds.
 *
 * A set is kept as steps above its root (bit i = i semitones up), so choosing another root moves the whole set.
 * The ring and the grid show absolute notes, so they go through the root both ways (scales.js).
 */
/* global React */
import { frameSay } from './frame.js';
import { Btn, PitchGrid, Ring } from './suite.jsx';
import { SCALES, SCALE_FAMILIES, countNotes, notesWords, pcsOf, pitchName, scaleOf, setName, togglePc } from './scales.js';

const PCS = Array.from({ length: 12 }, (_, pc) => pc);

export function SetEditor({ mask, root, flats, onSet }) {
  const names = React.useMemo(() => new Map(PCS.map((pc) => [pc, pitchName(pc, flats)])), [flats]);
  const setMask = (next) => onSet(next & 0xFFF, root);
  const toggle = (pc) => setMask(togglePc(mask, root, pc));
  const pcs = pcsOf(mask, root), scale = scaleOf(mask);
  return (
    <div className="pf-set">
      <div className="pf-shapes">
        <Ring key={`ring ${flats}`} pcs={pcs} root={root} names={names} size={220} onToggle={toggle} hostProps={{ className: 'pf-ring' }} />
        {/* Two octaves from the root, rows a fourth apart: the set's shape as it falls on a pad controller. */}
        <PitchGrid key={`grid ${flats}`} label="The set on a grid of pads. Pressing one adds or removes that note in every octave."
          fit layout="square" rows={5} cols={5} rowStep={5} colStep={1} baseMidi={48 + root} margin={0.1} names={names}
          set={{ pcs, tonic: root, name: setName(mask) }} onTap={(cell) => toggle(cell.pc)} hostProps={{ className: 'pf-grid' }} />
      </div>
      <p className="es-note">{names.get(root)} {setName(mask)}, {notesWords(countNotes(mask))}{pcs.length ? `: ${pcsFrom(root, pcs).map((pc) => names.get(pc)).join(' ')}` : ''}</p>
      <div className="es-row">
        <label className="es-field">Root
          <select className="es-control" value={root} onChange={(e) => onSet(mask, Number(e.target.value))}>
            {PCS.map((pc) => <option key={pc} value={pc}>{names.get(pc)}</option>)}
          </select>
        </label>
        <label className="es-field">Scale
          <select className="es-control" value={scale?.id ?? 'own'} onChange={(e) => { const s = SCALES.find((x) => x.id === e.target.value); if (s) setMask(s.mask); }}>
            {!scale && <option value="own">Own set</option>}
            {SCALE_FAMILIES.map((f) => <optgroup key={f.name} label={f.name}>{f.modes.map((s) => <option key={s.id} value={s.id}>{s.name} ({countNotes(s.mask)})</option>)}</optgroup>)}
          </select>
        </label>
        <SetNumber mask={mask} onChange={setMask} />
      </div>
      <div className="es-row">
        <Btn small onClick={() => setMask(0xFFF)}>All twelve</Btn>
        <Btn small onClick={() => setMask(~mask)}>The other notes</Btn>
        <Btn small onClick={() => setMask(1)}>Only the root</Btn>
      </div>
    </div>
  );
}
/** The set's notes in order from its root (or from the next one up, where the root was taken out). */
const pcsFrom = (root, pcs) => [...pcs].sort((a, b) => ((a - root + 12) % 12) - ((b - root + 12) % 12));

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
      <input className="es-control es-num pf-setnum" inputMode="numeric" value={text ?? String(mask & 0xFFF)}
        onChange={(e) => setText(e.target.value)} onBlur={commit}
        onKeyDown={(e) => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') setText(null); }} />
    </label>
  );
}
