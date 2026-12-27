// SPDX-License-Identifier: CC0-1.0
// Trace's editor parts without a page: pitches as typed, passages checked, phrases, the cursor's words, a cut passage.
import { describe, it, expect } from "vitest";
import { parsePitch, checkPassage, phrasesOf, phraseWords, cursorWords, sliceCurve, nearGrid, hintWords, MIN_PASSAGE,
  linePitchClasses, parsePitchClasses, pitchClassWords, nearestInSet, nearSet, cursorStep, stepWords } from "./editor.mjs";

// a small curve: 4 ms hop, A4 for 0.2 s, silence for 0.1 s, then a glide from C5 up 100 cents for 0.2 s
function curve() {
  const sr = 1000, hop = 4, n = 125;
  const t = new Float64Array(n), hz = new Float32Array(n), prob = new Float32Array(n), db = new Float32Array(n);
  for (let k = 0; k < n; k++) {
    t[k] = (k * hop) / sr;
    hz[k] = t[k] < 0.2 ? 440 : t[k] < 0.3 ? 0 : 523.25 * 2 ** (((t[k] - 0.3) / 0.2) * (100 / 1200));
    prob[k] = hz[k] > 0 ? 0.9 : 0.1; db[k] = hz[k] > 0 ? -12 : -80;
  }
  return { sampleRate: sr, hop, fMin: 30, fMax: 2000, t, hz, prob, db };
}

describe("a pitch as a musicker types it", () => {
  it("reads hertz and notes with cents", () => {
    expect(parsePitch("440").hz).toBe(440);
    expect(parsePitch("440 Hz").midi).toBeCloseTo(69, 6);
    expect(parsePitch("A4").hz).toBeCloseTo(440, 6);
    expect(parsePitch("A4 −15").midi).toBeCloseTo(68.85, 6);
    expect(parsePitch("B♭3 +20¢").midi).toBeCloseTo(58.2, 6);
    expect(parsePitch("C#4-8 cents").midi).toBeCloseTo(60.92, 6);
    expect(parsePitch("eb5").midi).toBeCloseTo(75, 6);
  });
  it("refuses what isn't a pitch, or is out of range", () => {
    for (const s of ["", "la", "H4", "10", "9000", "A4 +"]) expect(parsePitch(s), s).toBe(null);
  });
});

describe("a passage", () => {
  it("needs the start before the end", () => {
    expect(checkPassage(1, 0.5, 4)).toMatchObject({ ok: false, message: expect.stringMatching(/start must come before the end/) });
  });
  it("explains the 20 ms minimum", () => {
    const r = checkPassage(1, 1.01, 4);
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/at least 20 ms/);
    expect(r.message).toMatch(/stray tap/);
    expect(checkPassage(1, 1 + MIN_PASSAGE, 4).ok).toBe(true);
  });
  it("is kept inside the recording", () => {
    expect(checkPassage(-1, 9, 4)).toEqual({ ok: true, t0: 0, t1: 4 });
    expect(checkPassage(NaN, 1, 4).ok).toBe(false);
  });
});

describe("phrases and the cursor", () => {
  it("lists the voiced stretches with their span", () => {
    const ph = phrasesOf(curve());
    expect(ph.length).toBe(2);
    expect(ph[0]).toMatchObject({ n: 1, t0: 0 });
    expect(ph[0].t1).toBeCloseTo(0.2, 2);
    expect(Math.round(ph[0].low)).toBe(69);
    expect(Math.round(ph[1].high)).toBe(73);
    expect(phraseWords(ph[0])).toMatch(/^Phrase 1, 0.00 to 0.20 s, 0.20 s, around A4$/);
    expect(phraseWords(ph[1])).toMatch(/from C5 to C♯5/);
  });
  it("reads time, hertz and the pitch against the chosen reference", () => {
    const c = curve();
    expect(cursorWords(c, 0.1)).toBe("0.100 s · 440.00 Hz · A4 exactly");
    expect(cursorWords(c, 0.25)).toBe("0.250 s · silent");
    expect(cursorWords(c, 0.4, { kind: "grid" })).toMatch(/C5 \+50 cents|C♯5 −50 cents/);
    expect(cursorWords(c, 0.1, { kind: "drone", midi: 62 })).toBe("0.100 s · 440.00 Hz · 700 cents above the drone's D");
    expect(cursorWords(c, 0.1, { kind: "none" })).toBe("0.100 s · 440.00 Hz");
    expect(cursorWords(c, 0.1, { kind: "grid" }, () => 441)).toMatch(/true pitch 441.00 Hz/);
  });
  it("cuts a passage that starts at 0 s, and reads the grid only on request", () => {
    const c = curve(), s = sliceCurve(c, 0.3, 0.5);
    expect(s.t[0]).toBe(0);
    expect(s.offset).toBeCloseTo(0.3, 6);
    expect(s.hz[0]).toBeCloseTo(523.25, 1);
    expect(s.hz.length).toBe(s.t.length);
    expect(nearGrid(c)).toBeGreaterThan(0.5);
    expect(hintWords({ t0: 0.58, t1: 1.15, octave: -1 })).toBe("0.58–1.15 s: an octave lower");
    expect(hintWords({ t0: 0, t1: 1, midi: 69 })).toBe("0.00–1.00 s: at A4 (440.0 Hz)");
  });
});

describe("the set's pitch classes, the reference", () => {
  it("are the classes the line dwells on, from the one it dwells on most", () => {
    const c = curve(); // A4 for 0.2 s, then a glide from C5 to C♯5
    expect(linePitchClasses(c)).toEqual([9, 0, 1]);
    expect(pitchClassWords(linePitchClasses(c))).toBe("A C C♯");
    expect(linePitchClasses(c, { minShare: 0.5 })).toEqual([9]);
    expect(linePitchClasses({ hz: new Float32Array(10) })).toEqual([]);
  });
  it("leave out a class the line only passes through", () => {
    // 1 s on D4, 1 s on F♯4, a 20 ms grace note on E4
    const hz = [...Array(250).fill(293.66), ...Array(5).fill(329.63), ...Array(250).fill(369.99)];
    expect(linePitchClasses({ hz: Float32Array.from(hz) })).toEqual([2, 6]);
  });
  it("are typed as note names", () => {
    expect(parsePitchClasses("D E F# A B")).toEqual([2, 4, 6, 9, 11]);
    expect(parsePitchClasses("c, eb, g, C")).toEqual([0, 3, 7]);
    expect(parsePitchClasses("B♭ b♭ Cb")).toEqual([10, 11]);
    for (const s of ["", "H", "C4", "do ré"]) expect(parsePitchClasses(s), s).toBe(null);
  });
  it("give the cursor the nearest note of the set, and a reading", () => {
    const c = curve();
    expect(nearestInSet(61.4, [0, 2, 4])).toBe(62);
    expect(nearestInSet(61.4, [])).toBe(null);
    expect(cursorWords(c, 0.1, { kind: "set", pcs: [9, 0] })).toBe("0.100 s · 440.00 Hz · A4 exactly, nearest in the set");
    expect(cursorWords(c, 0.1, { kind: "set", pcs: [7, 11] })).toBe("0.100 s · 440.00 Hz · G4 +200 cents, nearest in the set");
    expect(cursorWords(c, 0.1, { kind: "set", pcs: [] })).toBe("0.100 s · 440.00 Hz");
    expect(nearSet(c, [9])).toBeCloseTo(0.5, 1);
    expect(nearSet(c, [9, 0, 1])).toBeGreaterThan(nearSet(c, [9]));
    expect(nearSet(c, [])).toBe(null);
  });
});

describe("the cursor's step follows the zoom", () => {
  it("is a hundredth of the view, rounded to 1, 2 or 5, Shift ten times that", () => {
    expect(cursorStep(4.3)).toBe(0.05);
    expect(cursorStep(4.3, true)).toBe(0.5);
    expect(cursorStep(1.075)).toBe(0.01);
    expect(cursorStep(1.075, true)).toBe(0.1);
    expect(cursorStep(2.15)).toBe(0.02);
    expect(cursorStep(30)).toBe(0.2);
    expect(cursorStep(80)).toBe(1);
  });
  it("never goes under 1 ms, however far it zooms in", () => {
    expect(cursorStep(0.05)).toBe(0.001);
    expect(cursorStep(0.05, true)).toBe(0.01);
    expect(cursorStep(0)).toBe(0.001);
    expect(cursorStep(NaN)).toBe(0.001);
  });
  it("is said in milliseconds or seconds", () => {
    expect(stepWords(0.01)).toBe("10 ms");
    expect(stepWords(0.5)).toBe("500 ms");
    expect(stepWords(2)).toBe("2 s");
  });
});
