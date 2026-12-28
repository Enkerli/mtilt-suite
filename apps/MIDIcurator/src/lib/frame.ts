/** The suite's frame around the whole page: its name, what is open, Display and play, and the one live line in its foot. */
import { mountPluginFrame } from '@enkerli/ui/plugin-frame';
import { IN_PLUGIN } from './juce-bridge';

export const frame = mountPluginFrame({
  app: 'midicurator',
  ...(IN_PLUGIN ? { shell: true } : {}),
  idle: 'Open a clip to hear it, see what its notes do, and make variants of it.',
});
/** What happened, said in the foot and read aloud. */
export const say = (text: string) => { if (text) frame.say(text); };
