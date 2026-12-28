import { useMemo, useRef, useState } from 'react';
import type { Clip } from '../types/clip';
import type { createLibraryBrowser } from '@enkerli/ui/library-browser';
import { getEffectiveBarChords } from '../lib/gesture';
import { parseChordSymbol } from '../lib/chord-parser';
import { IN_PLUGIN, IS_PLUGIN_BUILD, bridge } from '../lib/juce-bridge';
import { say } from '../lib/frame';
import { ClipBrowser } from './ClipBrowser';
import { SuiteLibraryPanel } from './SuiteLibraryPanel';
import { Toggle } from './suite';

interface LibraryCardProps {
  /** The clips that pass the filter. */
  clips: Clip[];
  allClips: Clip[];
  selectedClipId: string | null;
  /** "problem:chord", a tag, or "field:value"; empty for all clips. */
  filter: string;
  onFilter: (value: string) => void;
  onSelectClip: (clip: Clip) => void;
  onDeleteClip: (clip: Clip) => void;
  registerClipBrowser: (h: ReturnType<typeof createLibraryBrowser> | null) => void;
  onDownloadAll: () => void;
  onDownloadFlagged: () => void;
  onClearAll: () => void;
  onFiles: (files: File[]) => void;
  /** Absent where the samples can't be fetched. */
  onLoadSamples?: () => void;
  loadingSamples: boolean;
  /** Suite library: adds a Learner take (its MIDI file and loop chords) as a clip. */
  onAddSuiteTake: (smf: Uint8Array, filename: string, leadsheet: string, tags: string[]) => Promise<void>;
  onLoadLoopDb: (file: File) => void;
  loopDbFileName: string | null;
  loopDbStatus: 'idle' | 'loading' | 'ok' | 'error';
  /** How many clips the loop database had something to say about. */
  loopDbEnriched: number;
  /** Writes one chord symbol as the chords of every clip shown. */
  onBulkLeadsheet: (symbol: string) => void;
}

const PROBLEMS = [
  { filter: 'problem:flagged', label: 'Flagged' },
  { filter: 'problem:chord', label: 'Unknown chords' },
  { filter: 'problem:metadata', label: 'No loop details' },
];
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** The clips, and how they come in and go out. */
export function LibraryCard({
  clips, allClips, selectedClipId, filter, onFilter, onSelectClip, onDeleteClip, registerClipBrowser, onDownloadAll, onDownloadFlagged,
  onClearAll, onFiles, onLoadSamples, loadingSamples, onAddSuiteTake, onLoadLoopDb, loopDbFileName, loopDbStatus, loopDbEnriched, onBulkLeadsheet,
}: LibraryCardProps) {
  const files = useRef<HTMLInputElement>(null), database = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const flagged = useMemo(() => allClips.filter(c => c.flagged).length, [allClips]);
  const other = filter && !PROBLEMS.some(p => p.filter === filter) ? filter.replace(/^[\w-]+:/, '') : '';

  return (
    <section className={`es-card mc-lib${over ? ' is-over' : ''}`} aria-labelledby="mc-h-lib"
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false); }}
      onDrop={(e) => { e.preventDefault(); setOver(false); onFiles([...e.dataTransfer.files]); }}>
      <header className="mc-head">
        <h2 id="mc-h-lib">Library</h2>
        <span className="es-note mc-num">{plural(clips.length, 'clip')}{clips.length < allClips.length ? ` of ${allClips.length}` : ''}</span>
      </header>
      <div className="es-row">
        {/* A file input is as unreliable in the plugin's web view as a blob download: the native picker answers
            there, and MidiCurator listens for its "fileOpened". */}
        <button type="button" className="es-btn es-primary" onClick={() => (IN_PLUGIN ? bridge.openFile('*.mid;*.midi') : files.current?.click())}>Import MIDI…</button>
        <input ref={files} type="file" multiple hidden accept=".mid,.midi,.aif,.aiff,.caf" aria-label="MIDI and Apple Loop files"
          onChange={(e) => { onFiles([...(e.target.files ?? [])]); e.target.value = ''; }} />
        {onLoadSamples && allClips.length === 0 && (
          <button type="button" className="es-btn" disabled={loadingSamples} onClick={onLoadSamples}>{loadingSamples ? 'Loading…' : 'Load the samples'}</button>
        )}
      </div>
      {!IN_PLUGIN && <p className="es-note">Or drop MIDI files and Apple Loops here.</p>}
      {allClips.length > 0 && (
        <div className="es-row" role="group" aria-label="Show only">
          {PROBLEMS.map(p => <Toggle key={p.filter} label={p.label} pressed={filter === p.filter} onChange={(on) => onFilter(on ? p.filter : '')} />)}
        </div>
      )}
      {other && <p className="es-row es-note">Only the clips with “{other}”. <button type="button" className="es-btn es-small" onClick={() => onFilter('')}>Show all</button></p>}
      <ClipBrowser clips={clips} selectedClipId={selectedClipId} onSelectClip={onSelectClip} onDeleteClip={onDeleteClip} registerHandle={registerClipBrowser} />
      <SuiteLibraryPanel onAddTake={onAddSuiteTake} />
      <UnknownChords clips={allClips} onFilter={onFilter} />
      {clips.length > 0 && (
        <details className="mc-more">
          <summary>All these clips</summary>
          <BulkChord count={clips.length} onApply={onBulkLeadsheet} />
          <div className="es-row">
            <button type="button" className="es-btn" onClick={onDownloadAll}>Export all, .zip ({clips.length})</button>
            {flagged > 0 && <button type="button" className="es-btn" onClick={onDownloadFlagged}>Export the flagged, .zip ({flagged})</button>}
            <button type="button" className="es-btn" onClick={onClearAll}>Clear the library</button>
          </div>
        </details>
      )}
      {/* The Apple Loops database stays in the browser: neither sql.js (WASM) nor a file input works in the plugin's web view. */}
      {!IS_PLUGIN_BUILD && (
        <details className="mc-more">
          <summary>Apple Loops database</summary>
          <p className="es-note">
            Logic's own database names each loop's instrument, genre and key. Load LogicLoopsDatabaseV11.db from ~/Music/Audio Music Apps/Databases/. It is read here and goes nowhere.
          </p>
          <div className="es-row">
            <button type="button" className="es-btn" disabled={loopDbStatus === 'loading'} onClick={() => database.current?.click()}>{loopDbStatus === 'loading' ? 'Loading…' : 'Load the database…'}</button>
            <input ref={database} type="file" hidden accept=".db,.sqlite" aria-label="Apple Loops database"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) onLoadLoopDb(f); e.target.value = ''; }} />
            {loopDbStatus === 'ok' && loopDbFileName && <span className="es-note">{loopDbFileName}: {loopDbEnriched ? `details for ${plural(loopDbEnriched, 'more clip')}` : 'nothing new for the clips here'}.</span>}
            {loopDbStatus === 'error' && <span className="es-note">That file could not be read as Logic's loop database.</span>}
          </div>
        </details>
      )}
      <BuildTag />
    </section>
  );
}

function BulkChord({ count, onApply }: { count: number; onApply: (symbol: string) => void }) {
  const [text, setText] = useState('');
  const chord = useMemo(() => (text.trim() ? parseChordSymbol(text.trim()) : null), [text]);
  const apply = () => { if (chord) { onApply(chord.symbol); setText(''); } };
  return (
    <div className="es-row">
      <label className="es-field">One written chord for all
        <input type="text" className="es-control mc-chordfield" value={text} placeholder="Fm7" aria-invalid={text.trim() !== '' && !chord}
          onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') apply(); }} autoComplete="off" spellCheck={false} />
      </label>
      <button type="button" className="es-btn" disabled={!chord} onClick={apply}>Write it in {plural(count, 'clip')}</button>
    </div>
  );
}

/** The chord symbols no name was found for: which ones, how often, and in which clips. */
function UnknownChords({ clips, onFilter }: { clips: Clip[]; onFilter: (value: string) => void }) {
  const { bySymbol, byClip } = useMemo(() => {
    const unknown = (sym: string) => sym.includes('?') || sym.includes('[');
    const symbols = new Map<string, Set<string>>(), files = new Map<string, Array<{ bar: number; symbol: string }>>();
    for (const clip of clips) {
      const found = [
        // Written chords: an Apple Loop's unknown one has no chord, only its text.
        ...(clip.leadsheet?.bars ?? []).flatMap(b => b.chords.map(c => ({ bar: b.bar, symbol: c.chord ? c.chord.symbol : (c.inputText ?? '') }))),
        ...(getEffectiveBarChords(clip) ?? []).map(b => ({ bar: b.bar, symbol: b.chord?.symbol ?? '' })),
      ].filter((c, i, all) => unknown(c.symbol) && all.findIndex(d => d.bar === c.bar && d.symbol === c.symbol) === i);
      if (!found.length) continue;
      files.set(clip.filename, [...(files.get(clip.filename) ?? []), ...found]);
      for (const { symbol } of found) symbols.set(symbol, (symbols.get(symbol) ?? new Set()).add(clip.filename));
    }
    return { bySymbol: [...symbols].sort((a, b) => b[1].size - a[1].size), byClip: [...files].sort((a, b) => a[0].localeCompare(b[0])) };
  }, [clips]);
  if (!bySymbol.length) return null;

  const save = () => {
    const text = ['Unknown Chords Report', '='.repeat(60), '',
      ...byClip.flatMap(([file, chords]) => [`Clip: ${file.replace(/\.mid$/i, '')}`, ...chords.sort((a, b) => a.bar - b.bar).map(c => `  Bar ${c.bar + 1}: ${c.symbol}`), '']),
    ].join('\n');
    // The bridge first: a blob download kills the page in the plugin's web view.
    if (bridge.saveFile('unknown-chords.txt', new TextEncoder().encode(text))) return;
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    Object.assign(document.createElement('a'), { href: url, download: 'unknown-chords.txt' }).click();
    URL.revokeObjectURL(url);
    say('Saved the list of unknown chords.');
  };
  return (
    <details className="mc-more">
      <summary>{plural(bySymbol.length, 'unknown chord')}</summary>
      <dl className="mc-facts-list">
        {bySymbol.map(([symbol, files]) => [
          <dt key={`${symbol}t`} className="mc-num">{symbol}</dt>,
          <dd key={symbol} className="mc-chips">{[...files].sort().map(f => {
            const name = f.replace(/\.mid$/i, '');
            return <button key={f} type="button" className="es-btn es-small" title="Show this clip" onClick={() => onFilter(name)}>{name}</button>;
          })}</dd>,
        ])}
      </dl>
      <button type="button" className="es-btn es-small" onClick={save}>Export the list, .txt</button>
    </details>
  );
}

/**
 * Which page is running, and in a plugin which binary carries it. A page newer than its binary was rebuilt but never
 * embedded and relinked, so what runs is not what was built: that shipped a two-day-old Serpe page on 2026-07-29,
 * and nothing on screen could say so.
 */
function BuildTag() {
  const ui = typeof __BUILD_TAG__ === 'undefined' ? null : __BUILD_TAG__;
  const bin = typeof __CPP_BUILD_TAG__ === 'undefined' ? undefined : __CPP_BUILD_TAG__;
  if (!ui) return null;
  const stale = !!bin && bin !== 'unknown' && ui.slice(0, 16) > bin.slice(0, 16);
  return (
    <p className="es-note mc-num" title={bin && typeof __CPP_COMPILED__ !== 'undefined' ? `Compiled ${__CPP_COMPILED__}` : undefined}>
      Page built {ui}{bin ? `, plugin ${bin}` : ''}{stale ? '. The page is newer than the plugin: rebuild and reinstall.' : ''}
    </p>
  );
}
