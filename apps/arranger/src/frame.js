/** The suite's frame around the page: its name, what is open, Display and play, and the one live line in its foot. */
import { mountPluginFrame } from "@enkerli/ui/plugin-frame";

let frame = null;
/** Called once, before the page is drawn (main.jsx). */
export function mountFrame() {
  frame = mountPluginFrame({ app: "consort", idle: "Open a tune or make up chords, then pick the versions you like." });
  return frame;
}
/** What happened, said in the foot and read aloud. */
export const frameSay = (text) => frame?.say(text);
/** What is open, in the frame's head. */
export const frameCurrent = (now) => frame?.setCurrent(now);
