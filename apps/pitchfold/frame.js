/** The suite's frame around the page: its name, the set in use, Display and play, MIDI, and the one live line in its foot. */
import { mountPluginFrame } from '@enkerli/ui/plugin-frame';
import { juceAvailable } from './juce-bridge.js';

let frame = null;
/** Called once, before the page is drawn (main.jsx). */
export function mountFrame() {
  frame = mountPluginFrame({ app: 'pitchfold', shell: juceAvailable(),
    idle: juceAvailable() ? 'Notes that come in are moved to the notes of your set.'
      : 'Choose a MIDI input and output above: notes that come in are moved to the notes of your set.' });
  return frame;
}
/** What happened, said in the foot and read aloud. */
export const frameSay = (text) => frame?.say(text);
/** The set in use, in the frame's head. */
export const frameCurrent = (now) => frame?.setCurrent(now);
/** The MIDI button in the frame's head. */
export const frameCluster = (next) => frame?.cluster?.update(next);
