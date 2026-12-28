// SPDX-License-Identifier: CC0-1.0
// The port is held to the kit's own outputs: its example groove, voice, validation and both Pd patches.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { bars, breathPd, drumTake, fitGroove, fitVoice, grooveFromMidi, pocketPd, probe } from "./index.js";
import { playerHtml } from "./player.js";

const example = (name) => readFileSync(new URL(`../examples/${name}`, import.meta.url), "utf8");
const json = (name) => JSON.parse(example(name));

const bytes = (name) => new Uint8Array(readFileSync(new URL(`../examples/${name}`, import.meta.url)));

describe("the MIDI files", () => {
  it("writes the kit's probe and drum take byte for byte", () => {
    expect(probe()).toEqual(bytes("WindCore-probe.mid"));
    expect(drumTake()).toEqual(bytes("Authored-drums.mid"));
  });
});

describe("the groove", () => {
  it("learns the kit's example groove from its authored drum take, cell for cell", () => {
    expect(grooveFromMidi(drumTake(), { source: "Authored-drums.mid" })).toEqual(json("groove.json"));
  });
  it("reads sixteenths with signed offsets, and keeps an early downbeat in its bar", () => {
    const take = bars(drumTake(), 10);
    expect(take.length).toBe(16);
    expect(take[0].slice(0, 2)).toEqual([[0, 42, 78, 0], [0, 36, 105, 1]]);
    expect(take.flat().every(([s, , , d]) => s >= 0 && s < 16 && Math.abs(d) <= 60)).toBe(true);
  });
  it("stops at one cell when every bar is the same", () => {
    const same = Array.from({ length: 4 }, () => [[0, 36, 100, 0], [8, 38, 100, 0]]);
    const g = fitGroove(same, { cells: 5 });
    expect(g.cells.length).toBe(1);
    expect(g.nextCounts).toEqual([[4]]);
  });
  it("says what is wrong with a file it can't use", () => {
    expect(() => bars(new Uint8Array([1, 2, 3, 4]), 10)).toThrow(/standard MIDI/);
    expect(() => bars(probe(), 10)).toThrow(/No hits on channel 10/);
  });
});

describe("the voice", () => {
  it("measures the synthetic reed as the kit did, to the sixth decimal", () => {
    const { voice, report } = fitVoice(null);
    const want = json("voice.json");
    expect(voice.notes).toEqual(want.notes);
    expect(voice.breath).toEqual(want.breath);
    voice.amplitudes.flat(3).forEach((x, k) => expect(Math.abs(x - want.amplitudes.flat(3)[k])).toBeLessThan(2e-6));
    expect(report).toEqual(json("validation.json"));
  }, 30000);
});

describe("the Pd patches", () => {
  it("write the kit's own Pocket.pd and Breath.pd from its example models", () => {
    expect(pocketPd(json("groove.json"))).toBe(example("Pocket.pd"));
    expect(breathPd(json("voice.json"))).toBe(example("Breath.pd"));
  });
});

describe("the page", () => {
  it("carries both models, and nothing that could close its script", () => {
    const g = { ...json("groove.json"), source: "</script>" };
    const html = playerHtml(g, json("voice.json"));
    expect(html).not.toContain("/*MODELS*/null");
    const models = JSON.parse(/const \[G,V\]=(.*);\n/.exec(html)[1]);
    expect(models[0].source).toBe("</script>");
    expect(html.match(/<\/script>/g).length).toBe(1);
  });
});
