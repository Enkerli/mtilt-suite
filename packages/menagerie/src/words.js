// SPDX-License-Identifier: CC0-1.0
/**
 * A preset in plain words: what stands out in its settings (from the words
 * each parameter gives its two ends), what the engine is, and, for a matched
 * preset, how close it came and where it still differs. The same stance as
 * Fieldwork's studies: say what was heard and what was made of it.
 */
import { fill, toUnit } from "./engine.js";
import { getEngine } from "./engines/index.js";

/** The settings that sit furthest from the middle, said with their ends' words. */
export function standouts(preset, count = 4) {
  const e = getEngine(preset.engine), p = fill(e, preset.params);
  const out = [];
  for (const q of e.params) {
    if (q.choices) { out.push({ id: q.id, strength: 0.3, text: `${q.label.toLowerCase()}: ${q.choices[p[q.id]] ?? p[q.id]}` }); continue; }
    if (!q.ends || !q.ends[0]) continue;
    const u = toUnit(q, p[q.id]), s = Math.abs(u - 0.5);
    if (s < 0.2) continue;
    out.push({ id: q.id, strength: s, text: `${q.label.toLowerCase()}: ${u < 0.5 ? q.ends[0] : q.ends[1]}${s > 0.4 ? ", far" : ""}` });
  }
  return out.sort((a, b) => b.strength - a.strength).slice(0, count).map((x) => x.text);
}

const PART_WORDS = { colour: "colour", movement: "how the colour moves", level: "loudness over time", noise: "noise", stretch: "stretch" };

/** How a fit went, in a sentence. */
export function fitWords(fit) {
  if (!fit) return "";
  const worst = Object.entries(fit.parts ?? {}).filter(([k]) => PART_WORDS[k]).sort((a, b) => b[1] - a[1])[0];
  const close = fit.distance < 4 ? "very close" : fit.distance < 8 ? "close" : fit.distance < 14 ? "in the family" : "far";
  return `${close} (${fit.distance.toFixed(1)})${worst ? `; furthest on ${PART_WORDS[worst[0]]} (${worst[1].toFixed(1)})` : ""}`;
}

export function describe(preset) {
  const e = getEngine(preset.engine);
  return {
    engine: `${e.name}: ${e.summary}`,
    standouts: standouts(preset),
    fit: fitWords(preset.fit),
    lesson: e.lesson,
    route: preset.route === "open" ? "open: CC0, may teach the open model" : "private: stays on your devices",
    lineage: preset.lineage?.op ?? "made",
  };
}
