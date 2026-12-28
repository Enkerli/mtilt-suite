import { useEffect, useRef, useState } from 'react';
import { allStyleNames, importStyleFromJson } from '../lib/gloriarp-clip';
import type { GrooveClipRequest } from '../lib/gloriarp-clip';
import { bridge, IN_PLUGIN, b64ToBytes } from '../lib/juce-bridge';
import { STYLES_CHANGED } from '../lib/suite-library';
import { say } from '../lib/frame';
import { pct, Slider, Strip } from './suite';

interface GrooveGeneratorProps {
  onGenerate: (req: GrooveClipRequest) => void;
  /** Leadsheet text of the currently selected clip, for one-tap reuse. */
  selectedLeadsheet?: string;
  /** Learn the selected clip as a style under the given name; returns the
   *  saved name on success, throws with a human-readable reason otherwise. */
  onLearnStyle?: (name: string) => string;
  /** Learn the selected clip's WHOLE variant family (VP intensity siblings,
   *  density/quantize variants…) as one style MODEL — statistics across the
   *  family instead of one throwaway single-take model per clip. */
  onLearnFamilyStyle?: (name: string) => string;
  /** Size of the selected clip's variant family (1 = no siblings yet). */
  familySize?: number;
  /** Generate a density family (×¼…×1½) from a style MODEL in one action,
   *  saved as sibling clips; resolves to a summary, throws if the chosen
   *  style is a single phrase (nothing to resample density from). */
  onGenerateVariants?: (req: GrooveClipRequest) => Promise<string>;
  /** Whether a clip is selected (enables the learn action). */
  hasSelectedClip?: boolean;
}

/**
 * The Groove tab, on GloriArp's engine: a progression goes in, an accompaniment comes out — as a
 * regular clip, so the plugin's host-synced playback (and the iPad share
 * sheet) apply to it like any other. 
 *
 * "Learn" (docs/GLORIARP_NEXT.md slice C): the selected clip becomes a
 * style — curated capture through extractPhrase, persisted locally, offered
 * in the same dropdown as the bundled styles.
 */
const GATES = [
  { value: '', label: "The style's" }, { value: 'staccato', label: 'Staccato' }, { value: 'tenuto', label: 'Tenuto' },
  { value: 'legato', label: 'Legato' }, { value: 'mixed', label: 'Mixed' },
];

export function GrooveGenerator({
  onGenerate, selectedLeadsheet, onLearnStyle, onLearnFamilyStyle, familySize = 0,
  onGenerateVariants, hasSelectedClip,
}: GrooveGeneratorProps) {
  const [progression, setProgression] = useState('Dm7 | G7 | Cmaj7 | A7');
  const [styleNames, setStyleNames] = useState<string[]>(() => allStyleNames());
  const [style, setStyle] = useState('walking-bass');
  const [rhythm, setRhythm] = useState('');
  const [seed, setSeed] = useState(42);
  const [bpm, setBpm] = useState(120);
  const [gate, setGate] = useState('');
  const [dynamics, setDynamics] = useState(0);
  const [rests, setRests] = useState(0);
  const [anticipation, setAnticipation] = useState(0);
  const [variety, setVariety] = useState(0);
  const [pocket, setPocket] = useState(0);
  const [inflect, setInflect] = useState(0);
  const [pass, setPass] = useState(0);
  // Continuous mutation (docs/GLORIARP_NEXT.md §3e/§3f): an independent re-roll of each dimension per take, plus slide
  // promotion. None of them matter until `pass` is stepping through takes, so they sit in a section of their own.
  const [morphNotes, setMorphNotes] = useState(0);
  const [morphPocket, setMorphPocket] = useState(0);
  const [morphRests, setMorphRests] = useState(0);
  const [morphAccents, setMorphAccents] = useState(0);
  const [slide, setSlide] = useState(0);
  const [glideMs, setGlideMs] = useState(120);
  const [learnName, setLearnName] = useState('');
  const [variantsBusy, setVariantsBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const importJsonText = (text: string, filename: string) => {
    const name = filename.replace(/\.json$/i, '');
    try {
      const kind = importStyleFromJson(text, name);
      setStyleNames(allStyleNames());
      setStyle(name);
      say(`Imported “${name}”, ${kind === 'model' ? 'a style model' : 'a source phrase'}.`);
    } catch (err) {
      say(`Could not import “${filename}”: ${err instanceof Error ? err.message : err}`);
    }
  };

  // Plugin: the native picker answers bridge.openFile('*.json') with a
  // fileOpened event ({ name, b64 }). Only .json is ours — .mid imports are
  // handled by MidiCurator's own fileOpened listener.
  const importJsonRef = useRef(importJsonText);
  importJsonRef.current = importJsonText;
  useEffect(() => {
    if (!IN_PLUGIN) return;
    return bridge.on('fileOpened', (data) => {
      const { name, b64 } = (data ?? {}) as { name?: string; b64?: string };
      if (!name || !b64 || !/\.json$/i.test(name)) return;
      importJsonRef.current(new TextDecoder().decode(b64ToBytes(b64)), name);
    });
  }, []);

  // A style taken from the suite library panel joins the list and is picked.
  useEffect(() => {
    const onStyles = (e: Event) => {
      const name = (e as CustomEvent<{ name?: string }>).detail?.name;
      setStyleNames(allStyleNames());
      if (name) setStyle(name);
    };
    window.addEventListener(STYLES_CHANGED, onStyles);
    return () => window.removeEventListener(STYLES_CHANGED, onStyles);
  }, []);

  /** The morph/slide fields, only included when nonzero — same
   *  spreading discipline as the rest of this component's request
   *  builders, and matches the engine's own "0/undefined = off" contract. */
  const morphFields = () => ({
    ...(morphNotes ? { morphNotes } : {}),
    ...(morphPocket ? { morphPocket } : {}),
    ...(morphRests ? { morphRests } : {}),
    ...(morphAccents ? { morphAccents } : {}),
    ...(slide ? { slide, glideMs } : {}),
  });
  /** Whether any of the blanket-aliased trio (notes/pocket/rests) was set —
   *  when it hasn't, and a take is requested, default to morph:1 so "take N"
   *  alone still visibly differs per pass (the original, pre-slider
   *  behavior); an explicit slider value always overrides that default. */
  const anyAliasableMorph = () => !!(morphNotes || morphPocket || morphRests);

  /** What is on the panel, as the engine takes it: anything at zero is left out, which means off. */
  const request = (): GrooveClipRequest => ({
    progression, style, seed, bpm,
    ...(rhythm.trim() ? { rhythm: rhythm.trim() } : {}),
    ...(gate ? { gate } : {}),
    ...(dynamics ? { dynamics } : {}),
    ...(rests ? { rests } : {}),
    ...(anticipation ? { anticipation } : {}),
    ...(variety ? { variety } : {}),
    ...(pocket ? { pocket } : {}),
    ...(inflect ? { inflect } : {}),
    ...morphFields(),
  });

  const learn = (fn: ((name: string) => string) | undefined, kind: 'clip' | 'family') => {
    if (!fn) return;
    const name = learnName.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
    if (!name) { say('Give the style a name first.'); return; }
    try {
      const saved = fn(name);
      setStyleNames(allStyleNames());
      setStyle(saved);
      setLearnName('');
      say(kind === 'family'
        ? `Learned “${saved}” from the whole family of ${familySize} clip${familySize === 1 ? '' : 's'}. It plays differently at each take.`
        : `Learned “${saved}”. It is in the list of styles.`);
    } catch (err) {
      say(err instanceof Error ? err.message : 'Could not learn from this clip.');
    }
  };

  const generateVariants = async () => {
    if (!onGenerateVariants) return;
    setVariantsBusy(true);
    try {
      const summary = await onGenerateVariants(request());
      say(`${summary[0]?.toUpperCase() ?? ''}${summary.slice(1)}.`);
    } catch (err) {
      say(`Could not make the family: ${err instanceof Error ? err.message : 'something went wrong'}`);
    } finally {
      setVariantsBusy(false);
    }
  };

  /** Import a phrase.json or style-model.json (msuite style learn / accompany
   *  --phrase-out, a workspace export, another MIDIcurator's export…) — the
   *  same contracts every GloriArp surface reads and writes, so this closes
   *  the loop: capture here, learn on the CLI from a whole corpus, bring the
   *  model back, or vice versa. */
  const importFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => importJsonText(String(reader.result), file.name);
    reader.readAsText(file);
  };

  /** 0 to 100 %, and what it does when somebody asks. */
  const amount = (label: string, value: number, onChange: (v: number) => void, title?: string) => (
    <Slider label={label} min={0} max={1} step={0.05} value={value} default={0} format={pct} compact onChange={onChange} hostProps={title ? { title } : {}} />
  );

  return (
    <>
      <div className="mc-block">
        <p className="es-note">An accompaniment over a progression, as a new clip.</p>
        <label className="es-field mc-wide">Progression
          <input type="text" className="es-control" value={progression} onChange={e => setProgression(e.target.value)} placeholder="Dm7 | G7 | Cmaj7 | A7" spellCheck={false} />
        </label>
        {selectedLeadsheet?.trim() && selectedLeadsheet !== progression && (
          <div><button type="button" className="es-btn es-small" onClick={() => setProgression(selectedLeadsheet)}>Use the open clip's written chords</button></div>
        )}
        <div className="es-row">
          <label className="es-field">Style
            <select className="es-control" value={style} onChange={e => setStyle(e.target.value)}>{styleNames.map(s => <option key={s} value={s}>{s}</option>)}</select>
          </label>
          <button type="button" className="es-btn es-small" title="A phrase or a style model saved by GloriArp, the workspace or msuite"
            onClick={() => (IN_PLUGIN ? bridge.openFile('*.json') : fileInputRef.current?.click())}>Import a style, .json…</button>
          {/* The plugin's web view has no working file input: the native picker answers there. */}
          <input ref={fileInputRef} type="file" hidden accept=".json,application/json" aria-label="Style file"
            onChange={e => { const file = e.target.files?.[0]; if (file) importFile(file); e.target.value = ''; }} />
        </div>
        <Strip label="Note lengths" showLabel options={GATES} value={gate} onChange={setGate} />
        <div className="es-row">
          <label className="es-field mc-rhythm">Rhythm, if not the style's
            <input type="text" className="es-control" value={rhythm} onChange={e => setRhythm(e.target.value)} placeholder="E(3,8)" spellCheck={false} />
          </label>
          <label className="es-field" title="The same seed makes the same groove">Seed
            <input type="number" className="es-control mc-seed" min={0} step={1} value={seed} onChange={e => setSeed(Math.max(0, Math.round(Number(e.target.value) || 0)))} />
          </label>
        </div>
      </div>
      <div className="mc-block mc-sliders">
        <Slider label="Tempo" min={20} max={300} step={1} curve="int" value={bpm} default={120} compact format={(v) => `${Math.round(v)} BPM`} onChange={setBpm} />
        <Slider label="Take" min={0} max={64} step={1} curve="int" value={pass} default={0} compact onChange={setPass}
          hostProps={{ title: 'Which time through the loop to write down. Later takes differ by the amounts under Change each take.' }} />
        {amount('Dynamics', dynamics, setDynamics)}
        {amount('Rests', rests, setRests)}
        {amount('Push', anticipation, setAnticipation, 'Notes that come in ahead of the beat')}
        {amount('Variety', variety, setVariety)}
        {amount('Pocket', pocket, setPocket, 'Small changes of timing and loudness')}
        {amount('Inflection', inflect, setInflect, 'Accents, short notes and held ones')}
      </div>
      <details className="mc-more">
        <summary>Change each take</summary>
        <div className="mc-sliders">
          {amount('Notes', morphNotes, setMorphNotes, 'How much the choice of notes changes from take to take')}
          {amount('Pocket changes', morphPocket, setMorphPocket, 'How much timing and loudness change from take to take')}
          {amount('Rest changes', morphRests, setMorphRests, 'How much the steps left out change from take to take')}
          {amount('Accents', morphAccents, setMorphAccents, 'How much the accents and the slides change from take to take. Needs some Inflection.')}
          {amount('Slides', slide, setSlide, 'How likely two joined notes are to slide. Needs some Inflection.')}
          <Slider label="Glide" min={0} max={2000} step={10} value={glideMs} default={120} compact format={(v) => `${Math.round(v)} ms`} onChange={(v) => setGlideMs(Math.round(v))}
            hostProps={{ title: 'How long a slide takes' }} />
        </div>
      </details>
      <div className="es-row">
        <button type="button" className="es-btn es-primary es-big"
          // A later take only differs when something changes from take to take: all of it, unless an amount was set.
          onClick={() => onGenerate({ ...(pass ? { pass, ...(anyAliasableMorph() ? {} : { morph: 1 }) } : {}), ...request() })}>Make the groove</button>
        {onGenerateVariants && (
          <button type="button" className="es-btn" disabled={variantsBusy} onClick={generateVariants}
            title="Needs a style model: a single phrase has no family to draw from">{variantsBusy ? 'Making them…' : 'Make a family, ×¼ to ×1½'}</button>
        )}
      </div>
      {onLearnStyle && (
        <div className="mc-block">
          <h3>Learn a style from the open clip</h3>
          <div className="es-row">
            <label className="es-field">Name
              <input type="text" className="es-control" value={learnName} onChange={e => setLearnName(e.target.value)} placeholder="my-comping" />
            </label>
            <button type="button" className="es-btn" disabled={!hasSelectedClip} onClick={() => learn(onLearnStyle, 'clip')}>From this clip</button>
            {onLearnFamilyStyle && (
              <button type="button" className="es-btn" disabled={!hasSelectedClip} onClick={() => learn(onLearnFamilyStyle, 'family')}
                title="Learns what changes and what stays across the clip and its variants. With several written chords it learns how the voices lead between them too.">
                From its family ({familySize})</button>
            )}
          </div>
          <p className="es-note">{hasSelectedClip ? 'The clip needs a chord, written or found.' : 'Open a clip first.'}</p>
        </div>
      )}
    </>
  );
}
