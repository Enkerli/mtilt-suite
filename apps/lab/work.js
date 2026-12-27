// SPDX-License-Identifier: CC0-1.0
// The Lab's slow work, off the page's thread: matching a recording, or a Fieldwork study, to every engine of
// Menagerie (packages/menagerie/src/match.js), and teaching one engine to sound like a sound on another (the bridge
// a morph pair across engines goes through, packages/menagerie/src/morph.js). The same messages as Menagerie's own
// worker (apps/menagerie/work.js), plus a study as the target. The site bundles this file beside the page
// (scripts/sync-apps.mjs); the plugin's page carries it as text and makes its worker from that
// (plugins/lab-dpf/WebUI/build.mjs, window.__LAB_WORK__).
import { matchSound, targetFromAudio, targetsFromPreset, guessNote } from "../../packages/menagerie/src/match.js";
import { makePreset } from "../../packages/menagerie/src/preset.js";
import { getEngine } from "../../packages/menagerie/src/engines/index.js";
import { bridgeFor } from "../../packages/menagerie/src/morph.js";

const presetsFrom = (res, label, sources, extra = {}) =>
  res.ranked.map((r) => makePreset({
    engine: r.engine, params: r.params, name: `${label} (${getEngine(r.engine).name})`, sources,
    lineage: { op: "matched", parents: [], ...extra },
    fit: { distance: r.distance, parts: r.parts, measure: "menagerie-features/1", evals: r.evals },
  }));

self.onmessage = async (e) => {
  const m = e.data;
  try {
    if (m.match) {
      // a recording of one note
      const { samples, sampleRate, note, label, sources, budget } = m.match;
      const n = note ?? (await guessNote(samples, sampleRate));
      if (n == null) throw new Error("No pitch found in that recording. Give its note by hand.");
      self.postMessage({ note: n });
      const target = targetFromAudio(samples, sampleRate, { note: n, label });
      const res = matchSound([target], { budget, keep: 4, onStep: (s) => self.postMessage({ step: s }) });
      self.postMessage({ matched: presetsFrom(res, label, sources), glimpsed: res.glimpsed });
    }
    if (m.matchStudy) {
      // a Fieldwork study, played at a few notes and loudnesses with its six controls (the study engine)
      const { study, controls, label, sources, budget } = m.matchStudy;
      self.postMessage({ note: null });
      const targets = targetsFromPreset(getEngine("study"), controls ?? {}, { assets: { study } });
      const res = matchSound(targets, { budget, keep: 4, onStep: (s) => self.postMessage({ step: s }) });
      self.postMessage({ matched: presetsFrom(res, label, sources, { note: `matched to the Fieldwork study ${study.name}` }), glimpsed: res.glimpsed });
    }
    if (m.bridge) {
      // a morph pair across engines: B's engine taught to sound like A, the middle of the pair
      const b = bridgeFor(m.bridge.from, m.bridge.to, { budget: m.bridge.budget ?? 40, onStep: (s) => self.postMessage({ step: s }) });
      self.postMessage({ bridge: b });
    }
  } catch (err) { self.postMessage({ error: err.message }); }
};
