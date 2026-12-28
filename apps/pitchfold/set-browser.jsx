/**
 * Sets by size, as rings on the circle of fifths, after PickPCS (https://github.com/Enkerli/PickPCS).
 *
 * First the sets of three to eight notes on every root; pressing one opens it, with its roots on the outer ring and
 * its three-note and four-note chords inside. Whatever is pressed becomes the main set.
 *
 * The rings are one Tab stop: Left and Right go around, Up and Down go out and in, Enter or Space chooses, Escape goes
 * back to all sizes. The two menus under them do the same without aiming at a wedge.
 */
/* global React */
import { Btn } from './suite.jsx';
import { SCALES, countNotes, pitchName, setName } from './scales.js';
import { SIZES, chordsIn, fifth, fifthOf, intervalsOf, maskOf } from './sets-by-size.js';

const C = 420, FULL = Math.PI * 2;
const at = (r, a) => `${C + r * Math.cos(a)} ${C + r * Math.sin(a)}`;
/** Wedge i of n between two radii, from the top, going clockwise. */
function wedge(inner, outer, i, n) {
  const a = -Math.PI / 2 + (i / n) * FULL + 0.01, b = -Math.PI / 2 + ((i + 1) / n) * FULL - 0.01;
  return `M${at(outer, a)} A${outer} ${outer} 0 0 1 ${at(outer, b)} L${at(inner, b)} A${inner} ${inner} 0 0 0 ${at(inner, a)}Z`;
}
const middle = (r, i, n) => { const a = -Math.PI / 2 + ((i + 0.5) / n) * FULL; return { x: C + r * Math.cos(a), y: C + r * Math.sin(a) }; };

export function SetBrowser({ mask, root, flats, onSet }) {
  const [open, setOpen] = React.useState(null);        // the size that is opened, or null for all of them
  const [chord, setChord] = React.useState(null);      // the chord inside it, as "ring index"
  const [spot, setSpot] = React.useState(() => [Math.max(0, SIZES.indexOf(countNotes(mask))), fifthOf(root)]);      // where the keyboard is: [ring from the outside, wedge]
  const svg = React.useRef(null);
  const name = (pc) => pitchName(pc, flats);
  const size = open ?? (SIZES.includes(countNotes(mask)) ? countNotes(mask) : 7);

  // Opening a size draws other rings, so the focus is put back on the wedge the keyboard is at.
  const refocus = React.useRef(false);
  React.useLayoutEffect(() => { if (refocus.current) { refocus.current = false; svg.current?.querySelector('[tabindex="0"]')?.focus(); } });

  const show = (n, pc) => { setOpen(n); setChord(null); onSet(maskOf(intervalsOf(n)), pc); };
  const back = () => { setOpen(null); setChord(null); setSpot([Math.max(0, SIZES.indexOf(open)), fifthOf(home.current)]); };

  // Choosing a chord moves the main set's root to the chord's; the rings stay on the root that was opened.
  const home = React.useRef(root);
  if (!chord) home.current = root;
  const base = open === null ? [] : intervalsOf(open).map((iv) => (iv + home.current) % 12);

  // Every ring as data, from the outside in: its radii, its wedges' names, and what pressing one does.
  const rings = open === null
    ? SIZES.map((n, k) => ({ id: `n${n}`, tag: String(n), outer: 358 - k * 45, inner: 358 - k * 45 - 40,
      wedges: Array.from({ length: 12 }, (_, i) => ({ words: `${name(fifth(i))} ${setName(maskOf(intervalsOf(n)))}, ${n} notes`,
        look: (n === 7 || n === 5) ? 'strong' : 'soft', on: (mask & 0xFFF) === maskOf(intervalsOf(n)) && root === fifth(i), press: () => { show(n, fifth(i)); setSpot([0, i]); } })) }))
    : [
      { id: 'roots', tag: '', outer: 358, inner: 304,
        wedges: Array.from({ length: 12 }, (_, i) => { const pc = fifth(i); return { words: `Root ${name(pc)}${base.includes(pc) ? ', in the set' : ''}`,
          look: pc === home.current ? 'root' : base.includes(pc) ? 'strong' : 'faint', on: pc === home.current, dot: !!chord && chord.pcs.includes(pc), press: () => show(open, pc) }; }) },
      ...chordsIn(open, home.current).map((ring, k) => ({ id: ring.id, tag: ring.tag, outer: 292 - k * 62, inner: 292 - k * 62 - 54,
        wedges: ring.chords.map((c, i) => { const key = `${ring.id} ${i}`, on = chord?.key === key; return { words: `${ring.words} ${c.numeral}: ${c.pcs.map(name).join(' ')}`,
          look: 'soft', on, press: () => { if (on) show(open, home.current); else { setChord({ key, ...c }); onSet(maskOf(c.pcs.map((pc) => (pc - c.root + 12) % 12)), c.root); } } }; }) })),
    ];

  const ring = Math.min(spot[0], rings.length - 1), stop = [ring, Math.min(spot[1], rings[ring].wedges.length - 1)];
  const focus = (r, i) => { setSpot([r, i]); svg.current?.querySelector(`[data-at="${r} ${i}"]`)?.focus(); };
  const onKey = (e) => {
    const [r, i] = stop, n = rings[r].wedges.length;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); refocus.current = true; rings[r].wedges[i].press(); return; }
    if (e.key === 'Escape' && open !== null) { e.preventDefault(); refocus.current = true; back(); return; }
    // Going out or in keeps the direction from the middle, whatever the number of wedges.
    const across = (to) => [to, Math.floor(((i + 0.5) / n) * rings[to].wedges.length)];
    const next = { ArrowRight: [r, (i + 1) % n], ArrowLeft: [r, (i + n - 1) % n],
      ArrowUp: across(Math.max(0, r - 1)), ArrowDown: across(Math.min(rings.length - 1, r + 1)), Home: [r, 0], End: [r, n - 1] }[e.key];
    if (next) { e.preventDefault(); focus(...next); }
  };
  const middleWords = chord ? [chord.numeral, name(chord.root)] : open === null ? ['12', 'roots'] : [name(root), notesShort(open)];

  return (
    <div className="pf-browser">
      <svg ref={svg} className="pf-rings" viewBox="0 0 840 840" role="group" onKeyDown={onKey}
        aria-label={open === null ? 'Sets by size, on the circle of fifths. Arrows move, Enter opens one.' : `Sets of ${open} notes. Arrows move, Enter chooses, Escape goes back.`}>
        {rings.map((r, ri) => (
          <g key={r.id}>
            {r.wedges.map((w, i) => (
              <path key={i} d={wedge(r.inner, r.outer, i, r.wedges.length)} className={`pf-wedge pf-${w.look}`} data-at={`${ri} ${i}`}
                role="button" aria-label={w.words} aria-pressed={w.on} tabIndex={ri === stop[0] && i === stop[1] ? 0 : -1}
                onClick={() => { refocus.current = true; setSpot([ri, i]); w.press(); }}><title>{w.words}</title></path>
            ))}
            {r.wedges.map((w, i) => w.dot && <circle key={`d${i}`} className="pf-dot" r="9" cx={middle((r.inner + r.outer) / 2, i, r.wedges.length).x} cy={middle((r.inner + r.outer) / 2, i, r.wedges.length).y} />)}
          </g>
        ))}
        <g aria-hidden="true">
          {rings.map((r) => r.tag && <text key={r.id} className="pf-tag" x={C} y={C - (r.inner + r.outer) / 2}>{r.tag}</text>)}
          {Array.from({ length: 12 }, (_, i) => { const p = middle(388, i, 12); return <text key={i} className={fifth(i) === root ? 'pf-now' : ''} x={p.x} y={p.y}>{name(fifth(i))}</text>; })}
          <text className="pf-big" x={C} y={C - 12}>{middleWords[0]}</text>
          <text x={C} y={C + 30}>{middleWords[1]}</text>
        </g>
      </svg>
      <div className="es-row">
        <label className="es-field">Notes in the set
          <select className="es-control" value={size} onChange={(e) => show(Number(e.target.value), home.current)}>
            {SIZES.map((n) => <option key={n} value={n}>{n}: {setName(maskOf(intervalsOf(n)))}</option>)}
          </select>
        </label>
        <label className="es-field">Root
          <select className="es-control" value={home.current} onChange={(e) => show(size, Number(e.target.value))}>
            {Array.from({ length: 12 }, (_, i) => fifth(i)).map((pc) => <option key={pc} value={pc}>{name(pc)}</option>)}
          </select>
        </label>
        {open !== null && <Btn small onClick={back}>Back to every size</Btn>}
      </div>
      <p className="es-note">{open === null ? 'Each ring is a size, from eight notes outside to three inside; each wedge is a root, a fifth apart. Press one to use it and look inside.'
        : 'The outer ring changes the root. Inside are the chords made of every other note, of neighbours a fourth and a fifth away, and of four notes.'}</p>
    </div>
  );
}
const notesShort = (n) => `${n} notes`;
