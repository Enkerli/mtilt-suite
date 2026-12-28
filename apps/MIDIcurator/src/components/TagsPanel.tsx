import type { Clip } from '../types/clip';
import { gbLoopTypeLabel, keyTypeLabel, rootPcName } from '../lib/loop-database';
import { downloadChordDebug } from '../lib/midi-export';
import { clipTicks } from '../lib/roll-chords';

interface TagsPanelProps {
  clip: Clip;
  tags: string[];
  newTag: string;
  onNewTagChange: (value: string) => void;
  onAddTag: () => void;
  /** Shows only the library's clips with this. */
  onFilter: (tag: string) => void;
}

/** What is said about the clip: your tags, its loop's own description, its notes, and the numbers behind the timing. */
export function TagsPanel({ clip, tags, newTag, onNewTagChange, onAddTag, onFilter }: TagsPanelProps) {
  const g = clip.gesture;
  const chip = (text: string, filter: string) => (
    <button key={filter} type="button" className="es-btn es-small" title={`Show the clips with ${text}`} onClick={() => onFilter(filter)}>{text}</button>
  );
  return (
    <>
      <div className="mc-block">
        <h3>Tags</h3>
        {tags.length > 0
          ? <div className="mc-chips" role="group" aria-label="Tags. Press one to see the clips that share it.">{tags.map(t => chip(t, t))}</div>
          : <p className="es-note">No tags yet.</p>}
        <div className="es-row">
          <label className="es-field">Add a tag
            <input type="text" className="es-control" placeholder="comping" value={newTag} onChange={(e) => onNewTagChange(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && onAddTag()} />
          </label>
          <button type="button" className="es-btn" disabled={!newTag.trim()} onClick={onAddTag}>Add</button>
        </div>
      </div>
      <About clip={clip} chip={chip} />
      {clip.notes && <div className="mc-block"><h3>Notes</h3><p className="mc-notes">{clip.notes}</p></div>}
      <details className="mc-more">
        <summary>Timing in detail</summary>
        <dl className="mc-facts-list mc-num">
          <dt>Ticks a beat</dt><dd>{g.ticks_per_beat || 'not stored'}</dd>
          <dt>Ticks a bar</dt><dd>{g.ticks_per_bar}</dd>
          <dt>Tempo</dt><dd>{clip.bpm} BPM{/(\d+)[-_\s]?bpm/i.test(clip.filename) ? ', from the file name' : ''}</dd>
          <dt>First note</dt><dd>tick {g.onsets[0]}, pitch {clip.harmonic.pitches[0]}</dd>
          <dt>Last note</dt><dd>starts at tick {g.onsets[g.onsets.length - 1]}</dd>
          <dt>Drawn over</dt><dd>{clipTicks(g)} ticks</dd>
        </dl>
        <button type="button" className="es-btn es-small" onClick={() => downloadChordDebug(clip)}>Export how its chords were found, .json</button>
      </details>
    </>
  );
}

/** What the loop's own library, or its file name, says of it. */
function About({ clip, chip }: { clip: Clip; chip: (text: string, filter: string) => JSX.Element }) {
  const { vpMeta: vp, loopMeta: m } = clip;
  const rows: Array<[string, React.ReactNode]> = [];
  if (vp) rows.push(
    ['Source', chip(vp.source, vp.source.toLowerCase())],
    ['Pattern', chip(vp.pattern, `vp-pattern:${vp.pattern}`)],
    ['Intensity', chip(vp.intensity, `vp-intensity:${vp.intensity}`)],
  );
  if (m) {
    const { instrumentType: main, instrumentSubType: sub } = m;
    if (main) rows.push(['Instrument', <>{sub && sub !== main && chip(main, `instrument:${main}`)}{chip(sub || main, `instrument:${sub || main}`)}</>]);
    if (m.genre) rows.push(['Genre', chip(m.genre, `genre:${m.genre}`)]);
    if (m.rootPc >= 0) {
      const key = `${rootPcName(m.rootPc)} ${keyTypeLabel(m.keyType)}`.trim();
      rows.push(['Key', chip(key, `key:${key}`)]);
    }
    if (m.gbLoopType > 0) {
      const type = gbLoopTypeLabel(m.gbLoopType, m.hasMidi);
      rows.push(['Loop type', chip(type, `looptype:${type.toLowerCase()}`)]);
    }
    const moods = (m.descriptors ?? '').split(',').map(d => d.trim()).filter(Boolean);
    if (moods.length) rows.push(['Mood', moods.map(d => chip(d, `descriptor:${d}`))]);
    if (m.jamPack || m.collection || m.author) rows.push(['Pack', <>
      {m.jamPack && chip(m.jamPack, `jampak:${m.jamPack}`)}{m.collection && chip(m.collection, `collection:${m.collection}`)}{m.author && <span>{m.author}</span>}
    </>]);
    if (m.folderPath) rows.push(['Folder', <span className="mc-num">{m.folderPath}</span>]);
    if (m.comment) rows.push(['Comment', m.comment]);
    if (m.copyright) rows.push(['Copyright', m.copyright]);
  }
  if (!rows.length) return null;
  return (
    <div className="mc-block">
      <h3>About this loop</h3>
      <dl className="mc-facts-list">{rows.map(([k, v]) => [<dt key={`${k}t`}>{k}</dt>, <dd key={k} className="mc-chips">{v}</dd>])}</dl>
    </div>
  );
}
