// SPDX-License-Identifier: CC0-1.0
import { describe, it, expect } from "vitest";
import { ENGINES, getEngine } from "./engines/index.js";
import { builtinSounds, mainControls, MAIN_CONTROLS, KIND_BY_PRESET, SOUND_KINDS, FIRST_SOUND, soundId } from "./sounds.js";

describe("sounds, as a musicker chooses them", () => {
  it("lists every built-in preset that needs no recording, each with a kind", () => {
    const list = builtinSounds();
    const expected = ENGINES.filter((e) => !e.needsSamples && !e.needsStudy).reduce((n, e) => n + Object.keys(e.presets).length, 0);
    expect(list).toHaveLength(expected);
    for (const s of list) {
      expect(SOUND_KINDS).toContain(s.kind);
      expect(KIND_BY_PRESET[`${s.engine}/${s.preset}`]).toBe(s.kind);
      expect(s.id).toBe(soundId(s.engine, s.preset));
      expect(s.name).toBe(`${getEngine(s.engine).name}: ${s.preset}`);
    }
    expect(new Set(list.map((s) => s.id)).size).toBe(list.length);
    expect(list.some((s) => s.engine === "pcm" || s.engine === "study")).toBe(false);
  });
  it("says which sounds play with breath", () => {
    const by = Object.fromEntries(builtinSounds().map((s) => [`${s.engine}/${s.preset}`, s]));
    expect(by["waveguide/Clarinet"].breath).toBe(true);
    expect(by["karplus/Nylon"].breath).toBe(false);
  });
  it("gives every engine a few main controls, with words for both ends", () => {
    for (const e of ENGINES) {
      const qs = mainControls(e.id);
      expect(qs.length, e.id).toBeGreaterThanOrEqual(3);
      expect(qs.length).toBeLessThanOrEqual(4);
      expect(qs.map((q) => q.id)).toEqual(MAIN_CONTROLS[e.id].filter((id) => qs.some((q) => q.id === id)));
    }
    expect(mainControls("subtractive").map((q) => q.id)).toEqual(["cutoff", "resonance", "envAmount", "release"]);
  });
  it("opens on a sound that exists", () => {
    expect(getEngine(FIRST_SOUND.engine).presets[FIRST_SOUND.preset]).toBeTruthy();
  });
});
