// SPDX-License-Identifier: CC0-1.0
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readSmf, thinTake, dropControllers, TakeCursor, takeLength } from "./takes.js";

const root = join(import.meta.dirname, "../../..");
const take = (slug) => readSmf(readFileSync(join(root, `docs/excerpts/${slug}/take.mid`)));

// a tiny format-0 file: tempo 120, a note with a bend and pressure on channel 2
function smf(events, division = 480) {
  const vlq = (v) => { const b = [v & 0x7f]; while ((v >>= 7)) b.unshift((v & 0x7f) | 0x80); return b; };
  const body = events.flatMap(([dt, ...m]) => [...vlq(dt), ...m]).concat([0, 0xff, 0x2f, 0]);
  const head = [0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, division >> 8, division & 255];
  const len = body.length;
  return new Uint8Array([...head, 0x4d, 0x54, 0x72, 0x6b, len >>> 24, (len >> 16) & 255, (len >> 8) & 255, len & 255, ...body]);
}

describe("recorded takes", () => {
  it("reads a MIDI file's messages with their times, running status and tempo", () => {
    const ev = readSmf(smf([[0, 0xff, 0x51, 3, 0x03, 0xd0, 0x90], [0, 0x91, 60, 100], [240, 0xe1, 0, 0x50], [0, 0xd1, 70], [240, 0x81, 60, 0], [0, 0x91, 62, 90], [480, 62, 0]]));
    // tempo 0x03d090 = 250000 us a beat: 240 ticks = 0.125 s
    expect(ev.map((e) => e.midi)).toEqual([[0x91, 60, 100], [0xe1, 0, 0x50], [0xd1, 70], [0x81, 60, 0], [0x91, 62, 90], [0x91, 62, 0]]);
    expect(ev.map((e) => +e.t.toFixed(4))).toEqual([0, 0.125, 0.125, 0.25, 0.25, 0.5]);
  });
  it("reads your Vane takes, MPE and breath included", () => {
    const dio = take("dio-smoothie-2026-11-29"), exq = take("exquelsh-2026-12-05");
    expect(dio.filter((e) => (e.midi[0] & 0xf0) === 0x90 && e.midi[2]).length).toBe(26);
    expect(dio.some((e) => (e.midi[0] & 0xf0) === 0xb0 && e.midi[1] === 2)).toBe(true);
    expect(new Set(exq.filter((e) => (e.midi[0] & 0xf0) === 0x90).map((e) => e.midi[0] & 15)).size).toBeGreaterThan(1);
    expect(takeLength(dio)).toBeCloseTo(9.67, 1);
  });
  it("thins controllers but keeps every note and each stream's last value", () => {
    const exq = take("exquelsh-2026-12-05"), thin = thinTake(exq, 20);
    expect(thin.length).toBeLessThan(exq.length * 0.7);
    const notes = (x) => x.filter((e) => [0x80, 0x90].includes(e.midi[0] & 0xf0)).length;
    expect(notes(thin)).toBe(notes(exq));
    const lastBend = (x, ch) => x.filter((e) => e.midi[0] === (0xe0 | ch)).at(-1)?.midi;
    for (let ch = 0; ch < 16; ch++) expect(lastBend(thin, ch)).toEqual(lastBend(exq, ch));
  });
  it("drops a controller sent twice", () => {
    const dio = dropControllers(take("dio-smoothie-2026-11-29"), [11]);
    expect(dio.some((e) => (e.midi[0] & 0xf0) === 0xb0 && e.midi[1] === 11)).toBe(false);
  });
  it("gives what is due, and brings a new sound to where the take is", () => {
    const c = new TakeCursor(take("exquelsh-2026-12-05"));
    const due = c.due(1, 2);
    expect(due.every((e) => e.t >= 1 && e.t < 2)).toBe(true);
    const at = 6, back = c.restore(at);
    const ons = back.filter((m) => (m[0] & 0xf0) === 0x90);
    expect(ons.length).toBeGreaterThan(0);
    // controllers come before the notes they shape
    expect(back.findIndex((m) => (m[0] & 0xf0) === 0x90)).toBe(back.length - ons.length);
    expect(c.release(at)).toEqual(ons.map((m) => [0x80 | (m[0] & 15), m[1], 0]));
  });
});
