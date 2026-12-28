/**
 * What the page looks like: the suite's frame around it, and the suite's sliders, strips and on/off pills over its own
 * form fields, which keep their ids, values and listeners (@enkerli/ui/form-fields).
 */
import { mountPluginFrame } from '@enkerli/ui/plugin-frame';
import { suiteFields } from '@enkerli/ui/form-fields';
import { noteName, readNote } from './notes.js';

const comfort = { ends: ['awkward', 'easy'], format: (v) => `${Math.round(v)} of 5` };
const octaves = ['this one', '1 each way', '2 each way'];
/** "1.5 s", "1.5" or "1500 ms", in milliseconds. */
function readTime(text) {
  const n = parseFloat(text.replace(',', '.'));
  return !Number.isFinite(n) ? null : /ms/.test(text) || n >= 100 ? n : n * 1000;
}

const FIELDS = {
  fingeringHand: 'strip', finger: 'strip', fingeringType: 'strip', handSize: 'strip', captureHand: 'strip', printHand: 'strip',
  suggestionHand: 'strip', layout: 'strip', orientation: 'strip', labelMode: 'strip',
  captureComfort: comfort, comfortRating: comfort,
  baseMidi: { format: (v) => noteName(Math.round(v)), parse: readNote },
  midiHoldDuration: { format: (v) => `${(v / 1000).toFixed(1)} s`, parse: readTime },
  midiOctaveRange: { format: (v) => octaves[Math.round(v)] },
};

/** Dresses the page and returns the frame. */
export function dressPage() {
  suiteFields(document.body, FIELDS);
  return mountPluginFrame({
    app: 'exquisite-fingerings',
    idle: 'Pick a scale or a set to light its pads. Turn on Assign fingers to say which finger plays which.',
  });
}
