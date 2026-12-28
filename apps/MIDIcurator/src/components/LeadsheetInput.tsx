import { useEffect, useRef } from 'react';
import { createLeadsheetEditor, type LeadsheetEditorHandle } from '@enkerli/ui/leadsheet-editor';
import type { Clip } from '../types/clip';
import { serializeLeadsheet, parseLeadsheet } from '../lib/leadsheet-parser';

interface LeadsheetInputProps { clip: Clip; onSubmit: (inputText: string) => void }

/**
 * The chords somebody wrote for this clip, in the suite's leadsheet editor: press a chord to change it, + to add one.
 * They are what the roll measures its notes against. The clip keeps the text; the editor sends it back at each change.
 */
export function LeadsheetInput({ clip, onSubmit }: LeadsheetInputProps) {
  const host = useRef<HTMLDivElement>(null), editor = useRef<LeadsheetEditorHandle | null>(null);
  const submit = useRef(onSubmit);
  submit.current = onSubmit;
  // A bar left out goes on with the one before it, so the editor shows as many bars as the clip has.
  const text = clip.leadsheet ? serializeLeadsheet(clip.leadsheet) : '';

  useEffect(() => {
    const ed = createLeadsheetEditor(host.current!, {
      text, showKey: false, display: 'absolute', degrees: false, onChange: () => submit.current(ed.getText().trim()),
    });
    editor.current = ed;
    return () => ed.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- made once; the next effect keeps it current
  }, []);
  // Another clip, or chords from elsewhere. Its own change comes back as the text it already has.
  useEffect(() => {
    const ed = editor.current;
    if (ed && serializeLeadsheet(parseLeadsheet(ed.getText(), clip.gesture.num_bars)) !== text) ed.update({ text });
  }, [clip.id, text, clip.gesture.num_bars]);

  const found = clip.harmonic.barChords;
  const copyFound = () => onSubmit(serializeLeadsheet(parseLeadsheet(
    found!.map(b => (b.segments?.[0]?.chord ?? b.chord)?.symbol ?? 'NC').join(' | '), clip.gesture.num_bars)));

  return (
    <section className="es-card mc-leadsheet" aria-labelledby="mc-h-lead">
      <header className="mc-head">
        <h2 id="mc-h-lead">Written chords</h2>
        {!clip.leadsheet && !!found?.length && <button type="button" className="es-btn es-small" onClick={copyFound}>Start from the chords played</button>}
        {clip.leadsheet && <button type="button" className="es-btn es-small" onClick={() => onSubmit('')}>Clear</button>}
      </header>
      {!clip.leadsheet && <p className="es-note">With chords written here, the roll shows which notes are roots, chord tones and non-chord tones.</p>}
      <div ref={host} />
    </section>
  );
}
