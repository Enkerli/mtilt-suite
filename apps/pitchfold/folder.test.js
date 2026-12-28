import { beforeEach, describe, expect, it } from 'vitest';
import { createFolder } from './folder.js';

const settings = { pcsMask: 0xAB5, pcsRoot: 0, quantDir: 0, quantStrength: 1, outputLo: 0, outputHi: 127, voiceMode: 0, splitVoices: 2, splitChannel: 1, pads: [] };
let sent, folder;
const on = (note, s = settings) => folder.play({ on: true, note, velocity: 90, channel: 1 }, s);
const off = (note, s = settings) => folder.play({ on: false, note, velocity: 0, channel: 1 }, s);
beforeEach(() => { sent = []; folder = createFolder({ on: (n, v, c) => sent.push(`on ${n} ${c}`), off: (n, c) => sent.push(`off ${n} ${c}`) }); });

describe('folding live notes', () => {
  it('follows the melody up and down', () => {
    on(60); on(66); on(63);
    expect(sent).toEqual(['on 60 1', 'on 67 1', 'on 62 1']);
  });
  it('ends the note it sent, though the set changed while the key was held', () => {
    on(61, { ...settings, quantDir: 2 });
    off(61, { ...settings, pcsMask: 0xFFF });
    expect(sent).toEqual(['on 62 1', 'off 62 1']);
  });
  it('uses the set of the pad that is on', () => {
    on(60, { ...settings, pads: [{ mask: 1, root: 2, selected: true }] });
    expect(sent).toEqual(['on 62 1']);
  });
  it('ends every note of every key, on the channel it went to', () => {
    const split = { ...settings, voiceMode: 3 };
    on(60, split); on(64, split); sent = [];
    folder.releaseAll();
    expect(sent.sort()).toEqual(['off 60 1', 'off 64 2']);
    folder.releaseAll();
    expect(sent).toHaveLength(2);
  });
});
