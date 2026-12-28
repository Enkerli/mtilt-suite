// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPads } from './pads.js';
import { noteName, readNote } from './notes.js';
import { FingeringPattern } from '../core/fingering.js';

const base = { layout: 'hex', turned: false, labels: 'note', baseMidi: 48, highlight: [0, 4, 7], names: null, pattern: null };
let host, onPad, pads;
const cells = () => [...host.querySelectorAll('[data-cell]')];
const named = (start) => cells().find((c) => c.getAttribute('aria-label').startsWith(start));

beforeEach(() => {
  document.body.innerHTML = '<div id="pads"></div>';
  host = document.getElementById('pads');
  onPad = vi.fn();
  pads = createPads(host, { onPad });
});

describe('the pads', () => {
  it("are Exquis's sixty-one, one Tab stop between them", () => {
    pads.draw(base);
    expect(cells()).toHaveLength(61);
    expect(cells().filter((c) => c.getAttribute('tabindex') === '0')).toHaveLength(1);
  });

  it('say their note, whether they are lit, and the finger on them', () => {
    const pattern = new FingeringPattern();
    pattern.setFingering(0, 0, 'right', 1);
    pads.draw({ ...base, pattern });
    expect(named('C3').getAttribute('aria-label')).toBe('C3, lit, right hand, finger 1');
    expect(named('D3').getAttribute('aria-label')).toBe('D3');
  });

  it('hand over the row counted from the bottom, by pointer or by Enter', () => {
    pads.draw(base);
    const c3 = named('C3');
    c3.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(onPad).toHaveBeenCalledWith(expect.objectContaining({ row: 0, col: 0, midi: 48, hex: true }));
  });

  it('tell the hands apart by shape, on a layer screen readers skip', () => {
    const pattern = new FingeringPattern();
    pattern.setFingering(0, 0, 'right', 1);
    pattern.setFingering(1, 0, 'left', 5);
    pads.draw({ ...base, pattern });
    expect(host.querySelector('.ef-fingers').getAttribute('aria-hidden')).toBe('true');
    expect(host.querySelectorAll('.ef-finger.right')).toHaveLength(1);
    expect(host.querySelectorAll('.ef-finger.left')).toHaveLength(1);
  });

  it('draw the fingers over every ring, so none is cut by a neighbour', () => {
    const pattern = new FingeringPattern();
    pattern.setFingering(0, 0, 'right', 1);
    pads.draw({ ...base, pattern });
    const layer = [...host.querySelector('.ef-fingers').children].map((e) => e.getAttribute('class'));
    expect(layer.filter((c) => c === 'ef-lit').length).toBeGreaterThan(10);
    expect(layer.at(-1)).toBe('ef-finger right');
  });

  it('lie on their side with the same sixty-one notes', () => {
    pads.draw(base);
    const upright = cells().map((c) => c.getAttribute('aria-label')).sort();
    pads.draw({ ...base, turned: true });
    expect(cells().map((c) => c.getAttribute('aria-label')).sort()).toEqual(upright);
  });

  it('carry the same fingers onto the same notes of the square', () => {
    const pattern = new FingeringPattern();
    pattern.setFingering(0, 0, 'right', 1);
    pads.draw({ ...base, layout: 'square', pattern });
    expect(cells()).toHaveLength(25);
    expect(cells().filter((c) => /^C\d.*finger 1/.test(c.getAttribute('aria-label')))).toHaveLength(3);
  });

  it('are numbered in order while a handprint is captured', () => {
    pads.draw({ ...base, inOrder: true });
    expect(cells().map((c) => c.getAttribute('aria-label')).sort((a, b) => a.slice(4) - b.slice(4)))
      .toEqual(Array.from({ length: 61 }, (_, i) => `Pad ${i}`));
  });
});

describe('note names', () => {
  it('read back what they write', () => {
    for (const midi of [0, 36, 48, 61, 127]) expect(readNote(noteName(midi))).toBe(midi);
  });
});
