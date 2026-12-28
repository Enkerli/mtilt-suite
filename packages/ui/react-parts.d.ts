// SPDX-License-Identifier: CC0-1.0
/** The suite's parts as React components. See react-parts.js. */
export interface PartHostProps { className?: string; id?: string; title?: string; hidden?: boolean; style?: Record<string, string | number> }
export type PartProps<O, H> = O & { hostProps?: PartHostProps; handle?: { current: H | null } };
/** Pass React itself (or its createElement, useRef and useLayoutEffect). */
export function reactParts(React: unknown): <O extends object, H>(
  create: (host: Element, opts?: O) => H, as?: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- a JSX element, in the caller's React
) => (props: PartProps<O, H>) => any;
