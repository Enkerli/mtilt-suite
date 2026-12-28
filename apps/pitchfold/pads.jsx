/** Sixteen pads, each holding a set. A pad that is on takes over from the main set; pressing it again turns it off. */
/* global React */
import { Btn, ChordPads } from './suite.jsx';
import { SetEditor } from './set-editor.jsx';
import { countNotes, notesWords, pitchName, setName } from './scales.js';

export const padName = (pad, flats) => (pad.label || `${pitchName(pad.root, flats)} ${setName(pad.mask)}`);

export function Pads({ state, flats, onSelect, onPad }) {
  const { pads, pcsMask, pcsRoot } = state;
  const on = pads.findIndex((p) => p.selected);
  // The pad whose set is shown below: the last one pressed, on or off.
  const [inHand, setInHand] = React.useState(Math.max(0, on));
  const [editing, setEditing] = React.useState(null);  // the pad as it was when its editor opened, for the way back
  const pad = pads[inHand], n = inHand + 1;
  const edit = (patch) => { const { mask, root, label } = { ...pad, ...patch }; onPad(inHand, mask, root, label); };
  const choose = (i) => { onSelect(i === on ? -1 : i); setInHand(i); if (editing) setEditing(pads[i]); };
  return (
    <section className="es-card pf-panel" aria-label="Pads">
      <p className="es-note">A pad that is on is used in place of the main set. Press it again to turn it off.</p>
      <ChordPads label="Sets on pads" value={on < 0 ? null : on} onChoose={choose} hostProps={{ className: 'pf-pads' }}
        chords={pads.map((p) => ({ symbol: padName(p, flats), detail: notesWords(countNotes(p.mask)) }))} />
      <div className="es-row">
        <Btn small aria-expanded={!!editing} onClick={() => setEditing(editing ? null : pad)}>{editing ? 'Done' : `Edit pad ${n}`}</Btn>
        <Btn small onClick={() => edit({ mask: pcsMask, root: pcsRoot })}>Put the main set in pad {n}</Btn>
        {on >= 0 && <Btn small onClick={() => onSelect(-1)}>Turn pad {on + 1} off</Btn>}
      </div>
      {editing && (
        <div className="pf-editor" role="group" aria-label={`Pad ${n}`}
          onKeyDown={(e) => { if (e.key === 'Escape' && !e.defaultPrevented && e.target.tagName !== 'SELECT') setEditing(null); }}>
          <div className="es-row">
            <h3>Pad {n}</h3>
            <label className="es-field">Name on the pad
              <input className="es-control" value={pad.label} placeholder={padName({ ...pad, label: '' }, flats)} onChange={(e) => edit({ label: e.target.value })} />
            </label>
            <Btn small onClick={() => onPad(inHand, editing.mask, editing.root, editing.label)}>Put it back as it was</Btn>
          </div>
          <SetEditor mask={pad.mask} root={pad.root} flats={flats} onSet={(mask, root) => edit({ mask, root })} />
        </div>
      )}
    </section>
  );
}
