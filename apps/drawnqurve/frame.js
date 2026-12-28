/** The suite's frame around the page: its name, the lane in hand, Display and play, MIDI, Library, and the one live line in its foot. */
import { mountPluginFrame } from '@enkerli/ui/plugin-frame';

let frame = null;
/** Called once, before the page is drawn (main.jsx). */
export function mountFrame() {
  frame = mountPluginFrame({ app: 'drawnqurve', shell: typeof window.__JUCE__ !== 'undefined',
    idle: 'Draw on the canvas: left to right is one loop, bottom to top is low to high.' });
  return frame;
}
/** What happened, said in the foot and read aloud. */
export const frameSay = (text) => frame?.say(text);
/** The lane in hand, in the frame's head. */
export const frameCurrent = (now) => frame?.setCurrent(now);
/** The MIDI and Library buttons in the frame's head. */
export const frameCluster = (next) => frame?.cluster?.update(next);
