// SPDX-License-Identifier: CC0-1.0
// The slow work off the page's thread: matching a recording to every engine, and building a bridge for a morph across engines.
import { matchSound, targetFromAudio, guessNote } from "../../packages/menagerie/src/match.js";
import { bridgeFor } from "../../packages/menagerie/src/morph.js";
import { makePreset } from "../../packages/menagerie/src/preset.js";
import { getEngine } from "../../packages/menagerie/src/engines/index.js";

self.onmessage = async (e) => {
  const m = e.data;
  try {
    if (m.match) {
      const { samples, sampleRate, note, label, sources, budget } = m.match;
      const n = note ?? (await guessNote(samples, sampleRate));
      if (n == null) throw new Error("No pitch found in that recording. Give its note by hand.");
      self.postMessage({ note: n });
      const target = targetFromAudio(samples, sampleRate, { note: n, label });
      const res = matchSound([target], { budget, keep: 4, onStep: (s) => self.postMessage({ step: s }) });
      const presets = res.ranked.map((r) => makePreset({ engine: r.engine, params: r.params, name: `${label} (${getEngine(r.engine).name})`, sources, lineage: { op: "matched", parents: [] }, fit: { distance: r.distance, parts: r.parts, measure: "menagerie-features/1", evals: r.evals } }));
      self.postMessage({ matched: presets, glimpsed: res.glimpsed });
    }
    if (m.bridge) {
      const b = bridgeFor(m.bridge.from, m.bridge.to, { budget: m.bridge.budget ?? 40, onStep: (s) => self.postMessage({ step: s }) });
      self.postMessage({ bridge: b });
    }
  } catch (err) { self.postMessage({ error: err.message }); }
};
