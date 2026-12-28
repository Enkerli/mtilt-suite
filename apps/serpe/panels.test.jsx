// @vitest-environment happy-dom
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DurationsPanel, FeelMarks, MicrotimingPanel, NamedImport, PolyLanesPanel, triggerConsequence } from './panels.jsx';
import { Reading } from './suite.jsx';
import { noteWords, readNote } from './notes.js';
import { saved } from './saved.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let host, root;
const show = (el) => act(() => root.render(el));
const button = (start) => [...host.querySelectorAll('button')].find((b) => b.textContent.startsWith(start));
beforeEach(() => { document.body.innerHTML = '<div id="root"></div>'; host = document.getElementById('root'); root = createRoot(host); });
afterEach(() => act(() => root.unmount()));

const lanes = [
  { label: 'kick', parsedLabel: 'E(2,4)', steps: [1, 0, 1, 0], accents: [1, 0, 0, 0] },
  { label: 'hat', parsedLabel: 'E(3,8)%2', steps: [1, 0, 0, 1, 0, 0, 1, 0], accents: [], progressive: { kind: 'offset', step: 2 }, triggerIndex: 3 },
];
const props = () => ({
  poly: { lanes, lcm: 8 }, lanePh: [], lanePolys: [], setLanePoly: vi.fn(), polyLock: 'cycle', setPolyLock: vi.fn(), polyView: 'rows', setPolyView: vi.fn(),
  drumKit: 'GM', setDrumKit: vi.fn(), kitNames: ['GM', 'Volca Beats'], laneNote: (_, i) => 36 + i, laneChan: () => 10, laneMuted: () => false, setLaneUi: vi.fn(),
  isHost: false, polyLagMs: 60, setPolyLagMs: vi.fn(),
});

describe('the lanes', () => {
  it('say what lining up as a polyrhythm or a polymeter does', () => {
    const p = props();
    show(<PolyLanesPanel {...p} />);
    expect(host.textContent).toContain('One cycle for every lane: 4 steps of lane 1.');
    show(<PolyLanesPanel {...p} polyLock="step" />);
    expect(host.textContent).toContain('they drift, and meet again every 8 steps');
  });

  it('mute, and choose a note, on the lane that was pressed', () => {
    const p = props();
    show(<PolyLanesPanel {...p} />);
    act(() => button('Mute').click());
    expect(p.setLaneUi).toHaveBeenCalledWith('kick', 0, { mute: true });
    const note = [...host.querySelectorAll('[role=slider]')].find((s) => /hat note/i.test(s.getAttribute('aria-label') || document.getElementById(s.getAttribute('aria-labelledby'))?.textContent || ''));
    act(() => note.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })));
    expect(p.setLaneUi).toHaveBeenLastCalledWith('hat', 1, { note: 38 });
  });

  it('number the times round only for a lane that changes', () => {
    show(<PolyLanesPanel {...props()} />);
    const [kick, hat] = host.querySelectorAll('.sp-lane');
    expect(kick.textContent).not.toContain('Time');
    expect(hat.textContent).toContain('Time 3, rotated 4');
    expect(triggerConsequence({ progressive: { kind: 'offset', step: 2 }, triggerIndex: 1 })).toBe('as written');
  });

  it('show the room to push early only inside a host', () => {
    show(<PolyLanesPanel {...props()} />);
    expect(host.textContent).not.toContain('Room to push early');
    show(<PolyLanesPanel {...props()} isHost />);
    expect(host.textContent).toContain('Room to push early');
  });
});

describe('the feel', () => {
  it('is drawn as marks, and said in words', () => {
    show(<FeelMarks steps={8} marks={[{ step: 0, ms: 0 }, { step: 3, ms: -6 }, { step: 6, ms: 9 }]} />);
    expect(host.querySelector('[role=img]').getAttribute('aria-label')).toBe('step 0, 0 ms on the beat; step 3, 6 ms early; step 6, 9 ms late');
  });

  it('stays straight until it is raised', () => {
    const steps = [1, 0, 0, 1, 0, 0, 1, 0];
    show(<MicrotimingPanel steps={steps} pdDepth={0} setPdDepth={() => {}} pdSeed={1} tempo={120} group={4} />);
    expect(host.querySelector('.pd-lane')).toBeNull();
    show(<MicrotimingPanel steps={steps} pdDepth={0.5} setPdDepth={() => {}} pdSeed={1} tempo={120} group={4} />);
    expect(host.querySelectorAll('.pd-mark')).toHaveLength(3);
  });

  it('keeps the lower ratio under the higher one', () => {
    const setLsMin = vi.fn(), setLsMax = vi.fn();
    show(<DurationsPanel steps={[1, 0, 0, 1, 0, 0, 1, 0]} lsMin={1.5} setLsMin={setLsMin} lsMax={1.5} setLsMax={setLsMax} lsDepth={0} setLsDepth={() => {}} lsPass={0} />);
    act(() => host.querySelector('[role=slider]').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })));
    expect(setLsMin.mock.lastCall[0]).toBeCloseTo(1.55);
    expect(setLsMax.mock.lastCall[0]).toBeCloseTo(1.55);
  });
});

describe('a reading', () => {
  it('says its value the way it is written, and cannot be set', () => {
    show(<Reading label="Evenness" frac={0.7} text="70%" />);
    expect(host.textContent).toContain('70%');
    expect(host.querySelector('[role=slider], input, button')).toBeNull();
  });
});

describe('named patterns', () => {
  it('stay in the box with what was wrong said, until they can all be read', () => {
    const onDone = vi.fn();
    show(<NamedImport onDone={onDone} onImport={() => [{ line: 2, error: 'no name' }]} />);
    const box = host.querySelector('textarea');
    act(() => { Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(box, 'x'); box.dispatchEvent(new Event('input', { bubbles: true })); });
    act(() => button('Add to the library').click());
    expect(host.querySelector('[role=alert]').textContent).toBe('Line 2: no name');
    expect(onDone).not.toHaveBeenCalled();
  });
});

describe('notes', () => {
  it('read back what they write, kit piece and all', () => {
    for (const n of [0, 36, 38, 42, 60, 61, 127]) expect(readNote(noteWords(n))).toBe(n);
    expect(readNote('eb4')).toBe(63);
    expect(readNote('38')).toBe(38);
    expect(readNote('later')).toBeNull();
    expect(readNote('200')).toBeNull();
  });
});

describe('what the page remembers', () => {
  beforeEach(() => localStorage.clear());
  it('brings a switch back off when it was turned off', () => {
    saved.set('hearOwnPort', false);
    expect(saved.flag('hearOwnPort')).toBe(false);
    saved.set('hearOwnPort', true);
    expect(saved.flag('hearOwnPort')).toBe(true);
  });
  it("brings the lanes' routing back, and shrugs off what an older version wrote", () => {
    saved.set('polyUi', { kick: { note: 40 } });
    expect(saved.json('polyUi', {})).toEqual({ kick: { note: 40 } });
    localStorage.setItem('serpe.polyUi', '[object Object]');
    expect(saved.json('polyUi', {})).toEqual({});
  });
  it('brings the channel back as a number, all channels included', () => {
    saved.set('midiInChan', 0);
    expect(saved.number('midiInChan', 1)).toBe(0);
    expect(saved.number('tempo', 120)).toBe(120);
  });
});
