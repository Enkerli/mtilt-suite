/** The suite's own controls, as React components (@enkerli/ui/react-parts). */
import * as React from 'react';
import { reactParts } from '@enkerli/ui/react-parts';
import { createSlider, type SliderOptions } from '@enkerli/ui/slider';
import { createRangeSlider } from '@enkerli/ui/range-slider';
import { createSegmented, type SegmentedOptions } from '@enkerli/ui/segmented';
import { createToggle } from '@enkerli/ui/toggle';
import { createTitlePill } from '@enkerli/ui/title-pill';
import { createPianoRoll } from '@enkerli/ui/piano-roll';
import { createTransport } from '@enkerli/ui/transport';
import { createTabs, type TabsHandle } from '@enkerli/ui/tabs';
import { say } from '../lib/frame';

const part = reactParts(React);

const SuiteSlider = part(createSlider);
/** A slider that says so in the foot when what was typed can't be read. */
export function Slider(props: SliderOptions & { hostProps?: { className?: string; title?: string } }) {
  return <SuiteSlider onUnreadable={(t: string) => say(`“${t}” is not a value for ${props.label}.`)} {...props} />;
}
export const RangeSlider = part(createRangeSlider);
export const Strip = part(createSegmented as (host: Element, opts?: SegmentedOptions<string>) => ReturnType<typeof createSegmented<string>>);
export const Toggle = part(createToggle);
export const TitlePill = part(createTitlePill);
export const Roll = part(createPianoRoll);
export const Transport = part(createTransport as (host: Element, opts?: Record<string, unknown>) => ReturnType<typeof createTransport>);

export const pct = (v: number) => `${Math.round(v * 100)}%`;

export interface WorkTab { id: string; label: string; disabled?: boolean; content: React.ReactNode }
/** The suite's tabs over panels that all stay in the page, so half-typed text survives a look at another tab. */
export function Tabs({ label, tabs, selected, onChange }: { label: string; tabs: WorkTab[]; selected: string; onChange: (id: string) => void }) {
  const host = React.useRef<HTMLDivElement>(null), panels = React.useRef(new Map<string, HTMLElement>());
  const made = React.useRef<TabsHandle | null>(null), change = React.useRef(onChange);
  change.current = onChange;
  const items = () => tabs.map(({ id, label: l, disabled }) => ({ id, label: l, disabled: !!disabled, panel: panels.current.get(id) }));
  const shape = tabs.map(t => `${t.id}:${t.label}:${!!t.disabled}`).join('|');
  // After the panels are in the page: the tabs name them and show one.
  React.useLayoutEffect(() => {
    made.current = createTabs(host.current!, { label, tabs: items(), selected, onChange: (id: string) => change.current(id) });
    return () => made.current?.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- made once; the next effect keeps it current
  }, []);
  React.useLayoutEffect(() => {
    made.current?.update({ tabs: items(), selected });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shape, selected]);
  return (
    <div className="mc-tabs">
      <div ref={host} />
      {tabs.map(t => (
        <div key={t.id} className="mc-panel" ref={(el) => { if (el) panels.current.set(t.id, el); }}>{t.content}</div>
      ))}
    </div>
  );
}
