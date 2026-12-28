// @vitest-environment happy-dom
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

let lane;
beforeAll(async () => {
  await import('./design/tokens.jsx');
  lane = await import('./lane.js');
});
beforeEach(() => { document.body.replaceChildren(); });

describe('a lane in words', () => {
  it('says what it sends', () => {
    expect([{ target: 'CC', targetDetail: 74 }, { target: 'PitchBend' }, { target: 'Note' }, { target: 'Aftertouch' }].map(lane.sends)).toEqual(['CC 74', 'Pitch bend', 'Notes', 'Aftertouch']);
  });
  it('says which family a short scale name belongs to', () => {
    expect([lane.scaleName('pentMin'), lane.scaleName('chordMin'), lane.scaleName('dorian'), lane.scaleName('custom')]).toEqual(['Minor pentatonic', 'Minor chord', 'Dorian', 'own set']);
  });
  it('writes and reads notes', () => {
    expect([lane.outWords('Note', 61, false), lane.outWords('Note', 61, true), lane.outWords('CC', 61.4, true)]).toEqual(['C♯4', 'D♭4', '61']);
    expect([lane.readNote('C♯4'), lane.readNote('db4'), lane.readNote('61'), lane.readNote('x')]).toEqual([61, 61, 61, null]);
  });
  it('sends nothing when muted or empty', () => {
    expect([{ curve: [1], enabled: true }, { curve: [1], enabled: false }, { curve: null, enabled: true }].map(lane.canSend)).toEqual([true, false, false]);
  });
});

describe('clearing lanes', () => {
  it('clears at once and puts every curve back where it was', () => {
    const eng = { clearLane: vi.fn(), setCurve: vi.fn() };
    lane.clearLanes(eng, [{ id: 0, curve: 'a' }, { id: 1, curves: ['b', null, 'c'] }], 'every lane');
    expect(eng.clearLane.mock.calls).toEqual([[0], [1]]);
    [...document.querySelectorAll('button')].find((b) => b.textContent === 'Undo').click();
    expect(eng.setCurve.mock.calls).toEqual([[0, 'a', 0], [1, 'b', 0], [1, 'c', 2]]);
  });
});
