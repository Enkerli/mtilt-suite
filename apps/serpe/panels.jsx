/** The parts of the page that stand on their own: the lanes, the two feel panels, and the library drawer. */
import React, { useEffect, useRef, useState } from 'react';
import { createPolyCircleView } from '@enkerli/ui/rhythm-views';
import { createLibraryBrowser } from '@enkerli/ui/library-browser';
import { longShort, durations, dynamicDurations, microtiming } from '@enkerli/upi';
import { Slider, Strip, Toggle } from './suite.jsx';
import { noteWords, readNote } from './notes.js';

const percent = (v) => `${Math.round(v * 100)}%`;
const signed = (v, digits) => `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(digits)}`;

/** An SVG view from @enkerli/ui/rhythm-views, drawn again whenever the page is. */
export function EngineView({ create, opts, data }) {
  const host = useRef(null), view = useRef(null);
  useEffect(() => { view.current = create(host.current, opts || {}); }, []);
  useEffect(() => { view.current?.update(data); });
  return <div ref={host} />;
}

/** Saved, named, preset and recent patterns in the shared library browser. One press on a row loads it. */
export function PatternLibrary({ items, onOpen, onDelete }) {
  const host = useRef(null), browser = useRef(null), latest = useRef({});
  latest.current = { onOpen, onDelete };
  useEffect(() => {
    browser.current = createLibraryBrowser(host.current, {
      items, compact: true, favorites: false, frontDoors: false, title: 'Patterns', openOnRowClick: true,
      keys: { name: 'name', source: 'source' },
      sorts: [{ value: 'recent', label: 'Added' }, { value: 'name', label: 'Name, A to Z' }],
      facets: [
        { key: 'source', label: 'Source', kind: 'multi', values: ['Named', 'Saved', 'Preset', 'Recent'], accessor: (it) => it.source },
        { key: 'family', label: 'Generator', kind: 'multi', badge: true, accessor: (it) => it.family },
        { key: 'tags', label: 'Tags', kind: 'multi', tag: true, defaultOpen: false, limit: 20, accessor: (it) => it.tags },
      ],
      rowActionsFor: (it) => (it.source === 'Saved' || it.source === 'Named' ? ['open', 'delete'] : ['open']),
      emptyHint: 'Nothing here yet. Save this pattern to start.',
      onOpen: (it) => latest.current.onOpen(it),
      onDelete: (it) => latest.current.onDelete(it),
    });
    return () => browser.current?.destroy();
  }, []);
  useEffect(() => { browser.current?.setItems(items); }, [items]);
  return <div className="sp-library" ref={host} />;
}

/** Named patterns, one a line. The syntax is the whole interface, so the empty box shows it (docs/SERPE_RECOVERY.md). */
export function NamedImport({ onImport, onDone }) {
  const [text, setText] = useState('');
  const [errs, setErrs] = useState([]);
  const box = useRef(null);
  useEffect(() => { box.current?.focus(); }, []);
  const add = () => { const e = onImport(text); setErrs(e); if (!e.length) onDone(); };
  return (
    <div className="sp-import">
      <label htmlFor="sp-named">Named patterns, one on each line</label>
      <textarea id="sp-named" ref={box} className="es-control" rows={4} value={text} spellCheck={false}
        placeholder={'Fume-Fume: [0,2,4,7,9]/12\nBembé: 0x5BA:12\nGahu: E(7,12)'} onChange={(e) => setText(e.target.value)} />
      <div className="es-row">
        <button type="button" className="es-btn es-small es-primary" disabled={!text.trim()} onClick={add}>Add to the library</button>
        <button type="button" className="es-btn es-small es-quiet" onClick={onDone}>Cancel</button>
      </div>
      {errs.length > 0 && <ul className="sp-errors" role="alert">{errs.map((e, i) => <li key={i}>Line {e.line}: {e.error}</li>)}</ul>}
    </div>
  );
}

/** A groove kept in the suite library (docs/ECOSYSTEM.md), from its file: a lane for each piece of the kit. */
export function GrooveOpen({ onOpen }) {
  const input = useRef(null);
  return (
    <>
      <button type="button" className="es-btn es-small" title="A groove GloriArp kept in the suite library: a lane for each piece of the kit"
        onClick={() => input.current?.click()}>Open a groove</button>
      <input ref={input} type="file" accept=".json,application/json" hidden aria-label="A groove file"
        onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onOpen(f.name, await f.text()); }} />
    </>
  );
}

/**
 * What a lane's progression has done by trigger N. Trigger 1 is the pattern as written (INTENT D6), so it says so and
 * claims no change.
 */
export function triggerConsequence(lane) {
  const n = lane.triggerIndex || 0;
  const g = lane.progressive;
  if (n <= 1) return 'as written';
  if (!g) return 'the next scene';
  if (g.kind === 'offset') return `rotated ${g.step * (n - 1)}`;
  if (g.kind === 'lengthen') return `${g.step * (n - 1)} steps longer`;
  if (g.kind === 'transform') return `step ${n}`;
  return 'changed';
}

const offsetWords = (o) => (o.kind === 'ms' ? `${signed(o.ms, 0)} ms` : `${o.num >= 0 ? '+' : ''}${o.num}/${o.den}`);

/**
 * The lanes of a pattern with several (docs/SERPE_POLY.md §4). Each row is one cycle of its lane, drawn to the full
 * width: lined up as a polyrhythm, fifteen steps are visibly wider than sixteen, because that is the timing. The rings
 * show how the lanes interlock and the rows show which step is which, so both can be up.
 *
 * "Polyrhythm" and "Polymeter" are named by what they do, with what that means said under them: as "Timing lock,
 * Cycle or Step", they read as if polymeter weren't there (DESIGN_BRIEF §3.3). The values are still "cycle" and
 * "step", in what is saved and in the host's parameter.
 */
export function PolyLanesPanel({ poly, lanePh, lanePolys, setLanePoly, polyLock, setPolyLock, polyView, setPolyView, drumKit, setDrumKit, kitNames,
  laneNote, laneChan, laneMuted, setLaneUi, isHost, polyLagMs, setPolyLagMs }) {
  const rings = polyView === 'circle' || polyView === 'both';
  const rows = polyView === 'rows' || polyView === 'both';
  const allPolygons = poly.lanes.every((_, i) => lanePolys[i]);
  return (
    <section className="es-card" aria-label="Lanes">
      <header>
        <h2>Lanes</h2>
        <p className="es-note">{polyLock === 'cycle'
          ? `One cycle for every lane: ${poly.lanes[0].steps.length} steps of lane 1.`
          : `The same step for every lane: they drift, and meet again every ${poly.lcm} steps.`}</p>
      </header>
      <div className="es-row sp-tools">
        <Strip label="Line up as" value={polyLock} onChange={setPolyLock} options={[['cycle', 'Polyrhythm'], ['step', 'Polymeter']]} />
        <Strip label="Show" value={polyView} onChange={setPolyView} options={[['both', 'Both'], ['circle', 'Rings'], ['rows', 'Rows']]} />
        <Strip label="Kit" value={drumKit} onChange={setDrumKit} options={kitNames.map((k) => [k, k])}
          about="The note each lane starts from, by its name. A note you set on a lane stays." />
        <Toggle label="Polygons" pressed={allPolygons} onChange={(on) => poly.lanes.forEach((_, i) => setLanePoly(i, on))}
          hostProps={{ title: "Join each lane's onsets into a figure" }} />
        {isHost && <div className="sp-slider"><Slider label="Room to push early" value={polyLagMs} min={0} max={200} step={1} default={60} curve="int" compact
          format={(v) => `${Math.round(v)} ms`} onChange={(v) => setPolyLagMs(Math.round(v))}
          hostProps={{ title: 'Every onset waits this long, so a lane set to come early has room to' }} /></div>}
      </div>
      {rings && <div className="sp-rings"><EngineView create={createPolyCircleView}
        data={{ lanes: poly.lanes, lanePh, muted: poly.lanes.map((l, i) => laneMuted(l, i)), showPolygon: poly.lanes.map((_, i) => !!lanePolys[i]) }} /></div>}
      <ul className="sp-lanes">
        {poly.lanes.map((lane, i) => {
          const muted = laneMuted(lane, i);
          return (
            <li key={lane.label} className="sp-lane" data-muted={muted || undefined}>
              <div className="es-row">
                <h3>{lane.label}</h3>
                <span className="es-num sp-muted">{lane.parsedLabel}</span>
                {lane.offset && <span className="es-num es-chip" title="Early or late by this much">{offsetWords(lane.offset)}</span>}
                {lane.triggerIndex > 0 && (lane.progressive || lane.sceneCount > 1) && <span className="es-chip">Time <span className="es-num">{lane.triggerIndex}</span>, {triggerConsequence(lane)}</span>}
                <span className="sp-end">
                  <Toggle label="Mute" pressed={muted} onChange={(on) => setLaneUi(lane.label, i, { mute: on })} />
                  <Toggle label="Polygon" pressed={!!lanePolys[i]} onChange={(on) => setLanePoly(i, on)} />
                </span>
              </div>
              {rows && <div className="poly-cells" role="img" aria-label={`${lane.label}: ${lane.steps.join('')} over ${lane.steps.length} steps`}>
                {lane.steps.map((s, c) => <span key={c}
                  className={`poly-cell${s ? ' on' : ''}${lane.accents[c] ? ' acc' : ''}${c === lanePh[i] ? ' ph' : ''}`} />)}
              </div>}
              <div className="sp-pair">
                <Slider label={`${lane.label} note`} value={laneNote(lane, i)} min={0} max={127} step={1} curve="int" compact format={noteWords} parse={readNote}
                  onChange={(v) => setLaneUi(lane.label, i, { note: Math.round(v) })} />
                <Slider label={`${lane.label} channel`} value={laneChan(lane, i)} min={1} max={16} step={1} curve="int" compact
                  onChange={(v) => setLaneUi(lane.label, i, { chan: Math.round(v) })} />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Each onset's distance from the beat, on a line: early marks lean left, late ones right. `marks`: [{ step, ms }]. */
export function FeelMarks({ marks, steps }) {
  const peak = Math.max(1, ...marks.map((m) => Math.abs(m.ms)));
  const lean = (ms) => (ms < -0.5 ? 'early' : ms > 0.5 ? 'late' : 'on the beat');
  return (
    <>
      <div className="pd-lane" role="img" aria-label={marks.map((m) => `step ${m.step}, ${Math.abs(m.ms).toFixed(0)} ms ${lean(m.ms)}`).join('; ')}>
        {marks.map(({ step, ms }) => <div key={step} className="pd-mark" title={`Onset at step ${step}: ${signed(ms, 1)} ms`}
          style={{ left: `${(step / steps) * 100}%`, transform: `translateX(${Math.max(-14, Math.min(14, (ms / peak) * 14))}px)` }} />)}
      </div>
      <p className="es-num sp-muted" aria-hidden="true">{marks.map((m) => signed(m.ms, 0)).join('  ')} ms</p>
    </>
  );
}

/**
 * Push and pull (Keil's participatory discrepancies): where each attack lands against the beat. Swing is fixed, every
 * bar the same; this wanders, differs each cycle, holds the downbeat and is loosest off the beat. The cycle lasts
 * exactly as long either way.
 */
export function MicrotimingPanel({ steps, pdDepth, setPdDepth, pdSeed, tempo, group }) {
  const stepMs = ((60 / (tempo || 120)) / (group || 4)) * 1000;
  const shift = microtiming(steps.map(Boolean), { depth: pdDepth, seed: pdSeed, pass: 0 });
  const marks = steps.flatMap((v, i) => (v ? [{ step: i, ms: shift[i] * stepMs }] : []));
  const peak = Math.max(0, ...marks.map((m) => Math.abs(m.ms)));
  return (
    <>
      <Slider label="Push and pull" value={pdDepth} min={0} max={1} step={0.01} default={0} ends={['straight', 'loose']} format={percent} onChange={setPdDepth} />
      <p className="es-note">{pdDepth > 0
        ? `Attacks lean up to ${peak.toFixed(0)} ms early or late. The downbeat stays put, and the cycle keeps its length.`
        : 'Dead straight. Raise it to let attacks sit ahead of the beat or behind it.'}</p>
      {pdDepth > 0 && <FeelMarks marks={marks} steps={steps.length} />}
    </>
  );
}

/**
 * Long and short: how long each onset lasts, read from the steps between onsets (docs/SERPE_RECOVERY.md). The ratio is
 * the contrast between a long and a short; with two ratios and some push and pull, it wanders between them.
 */
export function DurationsPanel({ steps, lsMin, setLsMin, lsMax, setLsMax, lsDepth, setLsDepth, lsPass }) {
  const ls = longShort(steps);
  if (!ls.intervals.length) return <p className="es-note">{ls.description}: durations need at least two onsets.</p>;
  const breathing = lsMax > lsMin && lsDepth > 0;
  const durs = breathing ? dynamicDurations(steps, { ratio: [lsMin, lsMax], depth: lsDepth, seed: 1, pass: lsPass }) : durations(steps, { ratio: lsMin });
  const top = Math.max(...durs, 1);
  const ratio = (v) => `${v.toFixed(2)}:1`;
  const readRatio = (t) => { const n = parseFloat(t); return Number.isFinite(n) ? n : null; };
  return (
    <>
      <p className="sp-morse"><span className="es-num" aria-hidden="true">{ls.morse}</span> <span className="sp-muted">{ls.pattern}, {ls.foot}</span></p>
      <p className="es-note">{ls.isochronous
        ? `Even: ${ls.intervals.length} intervals of ${ls.short}. With nothing to contrast, the ratio changes nothing.`
        : `Intervals of ${ls.intervals.join(', ')} steps, a contrast of ${ratio(ls.ratio)}.`}</p>
      <Slider label="Long to short, at least" value={lsMin} min={1} max={6} step={0.05} default={1.5} format={ratio} parse={readRatio}
        onChange={(v) => { setLsMin(v); if (lsMax < v) setLsMax(v); }} />
      <Slider label="Long to short, at most" value={lsMax} min={1} max={6} step={0.05} default={1.5} format={ratio} parse={readRatio}
        onChange={(v) => { setLsMax(v); if (lsMin > v) setLsMin(v); }} />
      <Slider label="Wandering between them" value={lsDepth} min={0} max={1} step={0.01} default={0} format={percent} onChange={setLsDepth} />
      <p className="es-note">{breathing
        ? `The contrast wanders between ${ratio(lsMin)} and ${ratio(lsMax)}.`
        : lsMax > lsMin ? 'Raise the wandering above 0 to make the contrast move.' : 'Set the second ratio higher than the first to give it room to move.'}</p>
      <div className="ls-bars" role="img" aria-label={`Durations: ${durs.map((d, i) => `${ls.types[i]} ${d.toFixed(2)}`).join(', ')}`}>
        {durs.map((d, i) => <div key={i} className={`ls-bar${ls.types[i] === 'long' ? ' long' : ''}`} style={{ height: `${10 + (d / top) * 42}px` }} title={`Interval ${i + 1}, ${ls.types[i]}, ${d.toFixed(2)}`} />)}
      </div>
      <p className="es-num sp-muted" aria-hidden="true">{durs.map((d) => d.toFixed(2)).join('  ')}</p>
    </>
  );
}
