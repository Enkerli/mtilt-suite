/**
 * Folding live notes in the browser, as the plugin's engine does it: quantize, voice, and remember what each note that
 * is held down sent out, so its release ends exactly those notes.
 */
import { quantize } from './engine/pcs.js';
import { VoiceProcessor } from './engine/voices.js';
import { activePcs } from './engine/pads.js';

const WAYS = [null, 'nearest', 'up', 'down'];

/** @param {{ on(note, velocity, channel): void, off(note, channel): void }} out */
export function createFolder(out) {
  const held = new Map();   // the note that came in → [{ note, channel }] it sent out
  const voices = new VoiceProcessor();
  let last = -1;
  const release = (note) => {
    for (const o of held.get(note) ?? []) out.off(o.note, o.channel);
    held.delete(note);
  };
  return {
    /** A note-on or note-off that came in, with the settings as they are now. */
    play({ on, note, velocity, channel }, s) {
      if (!on) { release(note); return; }
      // "Follow" goes the way the melody went; the first note goes to the nearest.
      const way = WAYS[s.quantDir] ?? (last < 0 || note === last ? 'nearest' : note > last ? 'up' : 'down');
      last = note;
      const { mask, root } = activePcs(s);
      const folded = quantize(note, mask, root, way, s.outputLo, s.outputHi, s.quantStrength);
      const outs = voices.processNoteOn(folded, channel, { mode: s.voiceMode, chordMask: mask, chordRoot: root,
        splitVoices: s.splitVoices, splitChannel: s.splitChannel, loNote: s.outputLo, hiNote: s.outputHi });
      release(note);
      held.set(note, outs);
      for (const o of outs) out.on(o.note, velocity || 100, o.channel);
    },
    /** Ends every note this page started. Before another output is chosen, too: the old one would keep sounding. */
    releaseAll() { for (const note of [...held.keys()]) release(note); },
  };
}
