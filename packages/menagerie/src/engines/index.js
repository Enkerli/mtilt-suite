// SPDX-License-Identifier: CC0-1.0
/** Every engine, in the order the page lists them. */
import subtractive from "./subtractive.js";
import fm from "./fm.js";
import additive from "./additive.js";
import wavetable from "./wavetable.js";
import wavesequence from "./wavesequence.js";
import vector from "./vector.js";
import phasedist from "./phasedist.js";
import wavefold from "./wavefold.js";
import formant from "./formant.js";
import karplus from "./karplus.js";
import modal from "./modal.js";
import waveguide from "./waveguide.js";
import { pcm, granular } from "./samples.js";
import { clair, study, windcore } from "./borrowed.js";

// WindCore comes last: Vane and the Cardenza keep engines by their place in this list, so a new one is added at the end.
export const ENGINES = [subtractive, fm, additive, wavetable, wavesequence, vector, phasedist, wavefold, formant, karplus, modal, waveguide, pcm, granular, clair, study, windcore];
export const engineById = Object.fromEntries(ENGINES.map((e) => [e.id, e]));
export function getEngine(id) {
  const e = engineById[id];
  if (!e) throw new Error(`No engine called "${id}". Engines: ${ENGINES.map((x) => x.id).join(", ")}`);
  return e;
}
/** Engines that make sound from settings alone (no recording or study needed): the ones the matcher searches. */
export const SYNTH_ENGINES = ENGINES.filter((e) => !e.needsSamples && !e.needsStudy);
