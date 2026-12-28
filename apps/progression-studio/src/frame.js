/** The suite's frame around the page: its name, what is open, Display and play, MIDI, Library, and the one live line in its foot. */
import { mountPluginFrame } from "@enkerli/ui/plugin-frame";

let frame = null;
/** Called once, before the page is drawn (main.jsx). */
export function mountFrame() {
  frame = mountPluginFrame({ app: "proggenie", idle: "Make a progression, then keep what you like and ease off what you don't." });
  return frame;
}
/** What happened, said in the foot and read aloud. */
export const frameSay = (text) => frame?.say(text);
/** What is open, in the frame's head. */
export const frameCurrent = (now) => frame?.setCurrent(now);
/** The MIDI and Library buttons in the frame's head. */
export const frameCluster = (next) => frame?.cluster?.update(next);
