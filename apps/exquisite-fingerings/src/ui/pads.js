/**
 * The pads: Exquis's own sixty-one, or a square of fourths, on the suite's pitch grid (@enkerli/ui/pitch-grid), with
 * this app's fingering overlay drawn over them.
 *
 * The overlay is a layer of its own: a badge with the finger's number at the corner of its pad, solid for the right
 * hand and outlined for the left, so the hands differ by shape and not by colour. Rows count from the bottom, 0 to 10,
 * as they do everywhere else in this app; the grid counts them from the top.
 */
import { createPitchGrid, layoutCells } from '@enkerli/ui/pitch-grid';
import { ROW_COUNT, getPadIndex } from '../core/grid.js';
import { noteName } from './notes.js';

const NS = 'http://www.w3.org/2000/svg';
const UNIT = 50;
const HEX = { layout: 'exquis', rows: ROW_COUNT, cols: 6, cellSize: UNIT };
/** While a handprint is captured, the pads are numbered in order from the bottom left, as the controller numbers them. */
const IN_ORDER = { diagonals: [5, 6], labels: 'midi', baseMidi: 0, names: null };
const SQUARE = { layout: 'square', rows: 5, cols: 5, rowStep: 5, colStep: 1, cellSize: UNIT, turned: false };

/** @param {HTMLElement} host @param {{ onPad: (pad: { row, col, midi, pc, hex }) => void }} opts */
export function createPads(host, { onPad }) {
  host.classList.add('ef-pads');
  const under = document.createElement('div');
  const over = document.createElementNS(NS, 'svg');
  over.setAttribute('class', 'ef-fingers');
  over.setAttribute('aria-hidden', 'true'); // each pad's own name says its finger
  host.replaceChildren(under, over);
  let hex = true;
  const grid = createPitchGrid(under, {
    ...HEX, colorByPc: true, label: 'Exquis pads',
    onTap: (c) => onPad({ row: hex ? ROW_COUNT - 1 - c.row : c.row, col: c.col, midi: c.midi, pc: c.pc, hex }),
  });

  return {
    /**
     * @param {object} s
     * @param {'hex'|'square'} s.layout
     * @param {boolean} s.turned Exquis only: lying on its side
     * @param {'pc'|'note'|'midi'} s.labels
     * @param {number} s.baseMidi the lowest pad
     * @param {Iterable<number>} s.highlight pitch classes to ring
     * @param {Map<number, string>|null} s.names their names, spelled for the key
     * @param {import('../core/fingering.js').FingeringPattern|null} s.pattern
     * @param {boolean} [s.inOrder] see IN_ORDER
     */
    draw({ layout, turned, labels, baseMidi, highlight, names, pattern, inOrder = false }) {
      hex = layout !== 'square';
      const lit = new Set(highlight);
      const shown = {
        ...(hex ? { ...HEX, turned, diagonals: [3, 4] } : SQUARE),
        baseMidi, labels, names: labels === 'note' ? names : null, ...(inOrder && IN_ORDER),
      };
      grid.update({ ...shown, highlight: lit, label: hex ? 'Exquis pads' : 'Pads, rows a fourth apart' });
      over.setAttribute('viewBox', grid.el.getAttribute('viewBox'));
      over.replaceChildren();
      const badges = [];
      const finger = fingersFor(pattern, hex, baseMidi);
      for (const c of layoutCells(shown)) {
        const f = finger(c);
        // The lit pads' rings, over the pads: drawn with the grid, half of each would lie under the next pad.
        if (!inOrder && lit.has(c.pc)) over.append(ring(c, hex, shown.turned));
        if (f) badges.push(badge(c.x * UNIT + UNIT * 0.8, c.y * UNIT + UNIT * 0.2, f));
        grid.el.querySelector(`[data-cell="${c.row},${c.col}"]`).setAttribute('aria-label', [
          inOrder ? `Pad ${c.midi}` : noteName(c.midi, names),
          !inOrder && lit.has(c.pc) && 'lit',
          f && `${f.hand} hand, finger ${f.finger}`,
        ].filter(Boolean).join(', '));
      }
      over.append(...badges);
    },
    destroy() { grid.destroy(); host.replaceChildren(); },
  };
}

/** A pad's finger. Fingerings belong to Exquis's pads; on the square, the same notes carry the same fingers. */
function fingersFor(pattern, hex, baseMidi) {
  if (!pattern) return () => null;
  if (hex) return (c) => pattern.getFingering(ROW_COUNT - 1 - c.row, c.col);
  const byPc = new Map();
  for (const [key, f] of pattern.fingerings) {
    const [row, col] = key.split(',').map(Number);
    const pc = (((baseMidi + getPadIndex(row, col)) % 12) + 12) % 12;
    if (!byPc.has(pc)) byPc.set(pc, f);
  }
  return (c) => byPc.get(c.pc) ?? null;
}

function ring({ x, y }, hex, turned) {
  const cx = (x + 0.5) * UNIT, cy = (y + 0.5) * UNIT;
  const shape = document.createElementNS(NS, hex ? 'polygon' : 'rect');
  shape.setAttribute('class', 'ef-lit');
  const at = hex
    ? { points: Array.from({ length: 6 }, (_, i) => (Math.PI / 3) * i + (turned ? 0 : Math.PI / 6)).map((a) => `${cx + UNIT * 0.51 * Math.cos(a)},${cy + UNIT * 0.51 * Math.sin(a)}`).join(' ') }
    : { x: cx - UNIT * 0.44, y: cy - UNIT * 0.44, width: UNIT * 0.88, height: UNIT * 0.88, rx: UNIT * 0.17 };
  for (const [k, v] of Object.entries(at)) shape.setAttribute(k, v);
  return shape;
}

function badge(x, y, { hand, finger }) {
  const g = document.createElementNS(NS, 'g');
  g.setAttribute('class', `ef-finger ${hand}`);
  const circle = document.createElementNS(NS, 'circle'), text = document.createElementNS(NS, 'text');
  for (const [k, v] of Object.entries({ cx: x, cy: y, r: UNIT * 0.2 })) circle.setAttribute(k, v);
  for (const [k, v] of Object.entries({ x, y, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': UNIT * 0.28 })) text.setAttribute(k, v);
  text.textContent = String(finger);
  g.append(circle, text);
  return g;
}
