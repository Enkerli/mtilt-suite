#!/usr/bin/env node
// SPDX-License-Identifier: CC0-1.0
// Writes apps/menagerie/takes.js: the recorded takes in docs/excerpts, as the page's "Hear it with a take" plays
// them through whichever sound is on the stage. Each take is thinned (one controller message per 12 ms on each
// channel, the latest value kept) and written as [milliseconds, status, data…] rows.
// Usage: node apps/menagerie/make-takes.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { readSmf, thinTake, dropControllers } from "../../packages/menagerie/src/takes.js";

const root = join(import.meta.dirname, "../..");
const TAKES = [
  // the Diosynth sends its breath twice, as CC2 and as CC11 with the same values: CC2 is the breath
  { id: "dio-smoothie-2026-11-29", title: "Dio Smoothie", about: "A breath line, three phrases (Nov 29)", drop: [11] },
  { id: "exquelsh-2026-11-29", title: "Exquelsh, first take", about: "Low MPE notes with pressure and slides (Nov 29)" },
  { id: "exquelsh-2026-12-05", title: "Exquelsh, second take", about: "Four long MPE notes with wide bends (Dec 5)" },
];
const out = TAKES.map(({ drop, ...t }) => {
  let ev = readSmf(readFileSync(join(root, "docs/excerpts", t.id, "take.mid")));
  if (drop) ev = dropControllers(ev, drop);
  ev = thinTake(ev, 12);
  return { ...t, rows: ev.map((e) => [Math.round(e.t * 1000), ...e.midi]) };
});
const text = `// SPDX-License-Identifier: CC0-1.0
// Written by make-takes.mjs from docs/excerpts: recorded takes for "Hear it with a take". Rows are [ms, status, data…].
export const TAKES = ${JSON.stringify(out.map((t) => ({ ...t, rows: "@@" + t.id })), null, 1).replace(/"@@([^"]+)"/g, (_, id) => JSON.stringify(out.find((t) => t.id === id).rows))};
`;
writeFileSync(join(import.meta.dirname, "takes.js"), text);
console.log("wrote takes.js", (text.length / 1024).toFixed(0) + " KB", out.map((t) => `${t.id} ${t.rows.length}`).join(", "));
