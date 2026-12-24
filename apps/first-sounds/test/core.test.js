// SPDX-License-Identifier: CC0-1.0
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  noteAt, PENTATONIC, ROWS, band, voiceOfMove, isScribble, loopBeats, notesBetween, nextBeat,
  wavBytes, describeSheet, wordsFor, pickLanguage, WORDS, VOICES, DIRECTION_OF,
} from "../core.js";

describe("no wrong notes", () => {
  it("every height gives a note of the major pentatonic over the root", () => {
    for (let i = 0; i <= 200; i++) {
      const n = noteAt(i / 200, 62);
      expect(PENTATONIC).toContain(((n - 62) % 12 + 12) % 12);
    }
  });
  it("higher on the sheet is never lower in pitch", () => {
    let prev = -Infinity;
    for (let i = 200; i >= 0; i--) { const n = noteAt(i / 200, 60); expect(n).toBeGreaterThanOrEqual(prev); prev = n; }
  });
  it("spans three octaves, top to bottom", () => {
    expect(noteAt(0, 60) - noteAt(1, 60)).toBe(12 * 2 + PENTATONIC[PENTATONIC.length - 1]);
    expect(ROWS).toBe(15);
  });
  it("says high, middle and low in plain words", () => {
    expect(band(0.1)).toBe("high"); expect(band(0.5)).toBe("middle"); expect(band(0.9)).toBe("low");
  });
});

describe("the way you move picks the sound (as in Twirl)", () => {
  it("right plucks, up rings a bell, left blips, down drums", () => {
    expect(voiceOfMove(10, 1)).toBe("pluck");
    expect(voiceOfMove(1, -10)).toBe("bell");
    expect(voiceOfMove(-10, 2)).toBe("blip");
    expect(voiceOfMove(0, 10)).toBe("drum");
  });
  it("a quick scribble in one spot is a shaker; a long line is not", () => {
    const scribble = Array.from({ length: 14 }, (_, i) => ({ x: 100 + (i % 2 ? 25 : 0), y: 100 + i, t: i * 25 }));
    const line = Array.from({ length: 14 }, (_, i) => ({ x: 100 + i * 20, y: 100, t: i * 25 }));
    expect(isScribble(scribble)).toBe(true);
    expect(isScribble(line)).toBe(false);
  });
  it("every sound has a way to find it", () => {
    for (const v of VOICES) expect(DIRECTION_OF[v]).toBeTruthy();
  });
});

describe("loops share one pulse", () => {
  it("a loop lasts whole beats, one to eight", () => {
    expect(loopBeats(100, 96)).toBe(1);
    expect(loopBeats(1300, 96)).toBe(2);         // 2.08 beats: a hair over is forgiven, so the loop doesn't wait a beat
    expect(loopBeats(1500, 96)).toBe(3);         // 2.4 beats → 3
    expect(loopBeats(60000, 96)).toBe(8);
  });
  it("the next beat is on the grid", () => {
    expect(nextBeat(0.1, 120)).toBeCloseTo(0.5);
    expect(nextBeat(0.5, 120)).toBeCloseTo(0.5);
  });
  it("finds every note of every pass in a window, in order", () => {
    const loop = { start: 1, len: 2, events: [{ at: 0 }, { at: 0.5 }] };
    const got = notesBetween(loop, 0, 5).map((n) => n.time);
    expect(got).toEqual([1, 1.5, 3, 3.5]);
    expect(notesBetween(loop, 1.2, 3.2).map((n) => n.time)).toEqual([1.5, 3]);
    expect(notesBetween({ ...loop, len: 0 }, 0, 5)).toEqual([]);
  });
});

describe("Keep's file", () => {
  it("is a stereo 16-bit WAV of the right length", () => {
    const n = 441, l = new Float32Array(n).fill(0.5), r = new Float32Array(n).fill(-2);
    const b = wavBytes(l, r, 44100);
    const v = new DataView(b.buffer);
    expect(String.fromCharCode(...b.slice(0, 4))).toBe("RIFF");
    expect(String.fromCharCode(...b.slice(8, 12))).toBe("WAVE");
    expect(v.getUint16(22, true)).toBe(2);
    expect(v.getUint32(24, true)).toBe(44100);
    expect(v.getUint32(40, true)).toBe(n * 4);
    expect(b.length).toBe(44 + n * 4);
    expect(v.getInt16(46, true)).toBe(-32768);   // clipped, not wrapped
  });
});

describe("words", () => {
  it("English and French have the same keys", () => {
    expect(Object.keys(WORDS.fr).sort()).toEqual(Object.keys(WORDS.en).sort());
  });
  it("fills in values and falls back to English", () => {
    const t = wordsFor("fr");
    expect(t("stepOf", { n: 2, total: 6 })).toBe("Étape 2 sur 6");
    expect(wordsFor("xx")("next")).toBe("Next");
  });
  it("describes the sheet without needing to see it", () => {
    const t = wordsFor("en");
    expect(describeSheet([], t)).toBe("The sheet is empty.");
    expect(describeSheet([{ voice: "bell" }, { voice: "bell" }, { voice: "drum", muted: true }], t)).toBe("2 loop(s) playing: 2 bells.");
  });
  it("picks a language from the address, then a saved choice, then the browser", () => {
    expect(pickLanguage("?lang=fr", "en", ["en"])).toBe("fr");
    expect(pickLanguage("", "en", ["fr-CA"])).toBe("en");
    expect(pickLanguage("", null, ["fr-CA", "en"])).toBe("fr");
    expect(pickLanguage("", null, ["en-CA"])).toBe("en");
  });
  it("says musicker-friendly things: no jargon a doodler would have to look up", () => {
    const jargon = /\b(MIDI|pentatonic|pitch class|quantiz|BPM|oscillator|waveform|velocity)\b/i;
    for (const [k, v] of Object.entries(WORDS.en)) expect([k, jargon.test(v)]).toEqual([k, false]);
  });
});

describe("the page", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8") + readFileSync(new URL("../main.js", import.meta.url), "utf8");
  it("uses only words that exist", () => {
    for (const [, k] of html.matchAll(/data-w="(\w+)"/g)) expect(WORDS.en[k], k).toBeTypeOf("string");
    for (const [, k] of html.matchAll(/\bt\("(\w+)"\)?[,)]/g)) expect(WORDS.en[k], k).toBeTypeOf("string");
  });
  it("has a skip link, a live region, and a sheet you can reach by keyboard", () => {
    expect(html).toMatch(/class="skip" href="#doors"/);
    expect(html).toMatch(/aria-live="polite"/);
    expect(html).toMatch(/id="stage" tabindex="0"/);
  });
  it("reads the suite's display choices, motion included", () => {
    expect(html).toContain("enkerli.prefs.v1");
    expect(html).toMatch(/prefers-reduced-motion/);
  });
});
