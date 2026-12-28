/** The suite's frame around the page: its name, the chord that is open, Display and play, and the one live line in its foot. */
import { mountPluginFrame } from "@enkerli/ui/plugin-frame";

let frame = null;
/** Called once, before the page is drawn (main.jsx). */
export function mountFrame() {
  frame = mountPluginFrame({ app: "chord-dictionary", idle: "Look a chord up by its symbol, or pick one from the list." });
  return frame;
}
/** What happened, said in the foot and read aloud. */
export const frameSay = (text) => frame?.say(text);
/** What is open, in the frame's head. */
export const frameCurrent = (now) => frame?.setCurrent(now);
