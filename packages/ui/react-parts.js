// SPDX-License-Identifier: CC0-1.0
/**
 * The suite's parts as React components, for the pieces written in React.
 *
 *   import { reactParts } from "@enkerli/ui/react-parts";
 *   const part = reactParts(React);
 *   const Slider = part(createSlider);
 *   <Slider label="Pocket" min={0} max={1} value={pocket} onChange={setPocket} />
 *
 * Every create*(host, opts) follows one shape: make once, update with what changed, destroy. The wrapper keeps to
 * it. The part is made when the component mounts; each render sends only the options that differ; a function
 * option always reaches the one from the latest render, so nothing is made again for a fresh closure, and the
 * keyboard's place is never lost. A function that comes or goes (null to set) is sent like any other change.
 *
 *   hostProps  props for the element around the part: { className, title, id }
 *   handle     a ref that receives the part's own handle, for the methods a prop can't say (setPlayhead)
 *
 * React is passed in, so this package depends on none, and a page with React on window can use it too.
 */
const same = (a, b) => a === b || (typeof a === "object" && typeof b === "object" && a !== null && b !== null && json(a) === json(b));
const json = (v) => { try { return JSON.stringify(v, (_k, x) => (typeof x === "function" ? String(x) : x)); } catch { return NaN; } };

export function reactParts({ createElement, useRef, useLayoutEffect }) {
  return (create, as = "div") => function SuitePart({ hostProps, handle, ...opts }) {
    const host = useRef(null), made = useRef(null), latest = useRef(opts), sent = useRef({}), stable = useRef({});
    latest.current = opts;

    // A function option goes to the part once, as a stand-in that calls whichever function is current.
    const toSend = (all) => {
      const out = {};
      for (const [k, v] of Object.entries(all)) {
        if (typeof v === "function") {
          stable.current[k] ??= (...args) => latest.current[k]?.(...args);
          out[k] = stable.current[k];
        } else if (v !== undefined) out[k] = v;
      }
      return out;
    };

    useLayoutEffect(() => {
      const first = toSend(latest.current);
      sent.current = first;
      made.current = create(host.current, first);
      if (handle) handle.current = made.current;
      return () => {
        made.current?.destroy();
        made.current = null;
        if (handle) handle.current = null;
        host.current?.replaceChildren();
      };
    }, []);

    useLayoutEffect(() => {
      if (!made.current) return;
      const next = toSend(opts), changed = {};
      for (const k of Object.keys(next)) if (!same(next[k], sent.current[k])) changed[k] = next[k];
      // A value the part moved by itself and the page did not take: put the page's value back.
      if ("value" in next && !("value" in changed) && "value" in made.current && !same(made.current.value, next.value)) changed.value = next.value;
      sent.current = next;
      if (Object.keys(changed).length) made.current.update(changed);
    });

    return createElement(as, { ...hostProps, ref: host });
  };
}
