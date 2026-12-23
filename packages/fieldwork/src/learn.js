// SPDX-License-Identifier: CC0-1.0
/**
 * From gathered material to what the models learn from.
 *
 * - studyFromProbe: a probe recording (probe.js) and its plan → a study, each
 *   note heard knowing which note and velocity it was.
 * - noteFeatures: one recording → one record per note, the shape a neural
 *   synth model learns from (control in: pitch, velocity, articulation,
 *   expression; sound out: harmonics and noise, 100 frames a second). The
 *   model predicts those readable numbers, never raw audio, so whatever it
 *   learns can still be shown as bars, bands and envelopes, and played by the
 *   same voice as a study.
 */
import { BANDS, HARMONICS } from "./analyze.js";
import { hzToMidi } from "./dsp.js";
import { learnStudy, listen } from "./study.js";
import { slicePassages } from "./probe-plan.js";

/** @param {Float32Array} samples @param {number} sampleRate @param {{ passages: object[] }} plan @param {object} meta */
export function studyFromProbe(samples, sampleRate, plan, meta = {}) {
  const sources = [];
  for (const { passage, samples: part } of slicePassages(samples, sampleRate, plan.passages)) {
    if (part.length < sampleRate * 0.1) continue;
    const m = { ...meta, articulation: passage.kind };
    if (passage.kind === "note") { m.note = passage.n; m.velocity = passage.vel; }
    if (passage.kind === "swell") m.note = passage.n;
    sources.push(listen(part, sampleRate, m));
  }
  return { study: learnStudy(sources, { name: meta.name ?? meta.title ?? "Study" }), sources };
}

const r = (x, d = 1) => Math.round(x * 10 ** d) / 10 ** d;

/**
 * One record per pitched note of a listened source, for a synth model's training set.
 * @param {{ analysis, notes, meta }} source @param {{ item?: object, hz?: number }} [opts]
 */
export function noteFeatures(source, { item = null, hz = 100 } = {}) {
  const { analysis, notes, meta } = source;
  const step = Math.max(1, Math.round(1 / hz / analysis.hopSeconds));
  const out = [];
  for (const n of notes) {
    if (n.pitch === null || n.t1 - n.t0 < 0.1) continue;
    if (typeof meta.note === "number" && Math.abs(n.pitch - meta.note) > 0.8) continue;
    const f0 = [], level = [], harm = [], noise = [];
    for (let i = n.start; i < n.end; i += step) {
      const f = analysis.frames[i];
      f0.push(f.voiced ? r(hzToMidi(f.f0), 2) : null);
      level.push(r(f.db));
      harm.push(Array.from(f.harm, (v) => (v > -110 ? r(v - f.db) : null)));
      noise.push(Array.from(f.noise, (v) => (v > -110 ? r(v - f.db) : null)));
    }
    out.push({
      format: "fieldwork-note-features", formatVersion: 1,
      item: item ? { id: item.id, title: item.title, licence: item.licence, route: item.route, weight: meta.weight ?? 1 } : null,
      about: { instrument: meta.instrument ?? null, synth: meta.synth ?? null, patch: meta.patch ?? null, articulation: meta.articulation ?? null },
      control: { pitch: r(n.pitch, 2), velocity: meta.velocity ?? null, legatoIn: n.legatoIn, seconds: r(n.t1 - n.t0, 3) },
      frames: { hz: 1 / (step * analysis.hopSeconds), f0, level, harm, noise, harmonics: HARMONICS, bands: BANDS },
    });
  }
  return out;
}

/**
 * A study as a suite library item (LIBRARY_SPEC §2): kind `patch`, format `fieldwork-study`, the
 * study itself as the payload, its sources in the provenance. A study from the private route stays
 * NOASSERTION and localOnly, as Learner's models do.
 */
export function wrapStudy(study, { id = globalThis.crypto?.randomUUID?.() ?? `study-${Date.now()}`, savedAt = new Date().toISOString() } = {}) {
  const open = study.route === "open";
  return {
    envelope: "enkerli-library-item", envelopeVersion: 1, id,
    kind: "patch", format: "fieldwork-study", formatVersion: study.formatVersion ?? 1,
    title: study.name, creator: "fieldwork", app: "fieldwork", savedAt,
    provenance: {
      generator: { app: "fieldwork", version: "0.1" },
      sources: (study.learnedFrom ?? []).map((s) => ({ name: s.title ?? s.id ?? "recording", licenseClaim: s.licence ?? "NOASSERTION", licenseStatus: open ? "verified" : "unverified", ...(s.id ? { licenseEvidence: `Fieldwork catalogue entry ${s.id}` } : {}) })),
      license: open ? "CC0-1.0" : "NOASSERTION",
    },
    facets: { sound: study.kind, low: study.range.low, high: study.range.high, notes: study.heard.notes, route: study.route ?? "private", ...(study.check ? { check: study.check.score } : {}), ...(open ? {} : { localOnly: true }) },
    tags: ["fieldwork", "study", study.route ?? "private"],
    payload: study,
  };
}
