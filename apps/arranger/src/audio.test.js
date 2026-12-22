import { describe, expect, it } from "vitest";
import { noteCents, soundCents } from "./audio.js";

describe("cents for the page's sound and for files", () => {
  const curve = { stepTicks: 10, bend: [0], pressure: [1], slide: [0.5] };
  // A played singer's note, a played adaptive note, a played plain note, an as-written singer's note.
  const heard = [
    { pitch: 60, curve, singer: true, cents: -25 },
    { pitch: 64, curve, cents: -14 },
    { pitch: 67, curve },
    { pitch: 62, singer: true, cents: 50 },
  ];
  const chordTuned = heard.map((n) => ({ ...n, cents: 2 })); // a just tuning gave every note 2 cents

  it("keeps a singer's cents and perform's, and the chord tuning's for the rest", () => {
    expect(noteCents(heard, chordTuned).map((n) => n.cents)).toEqual([-25, -14, 2, 50]);
  });
  it("doesn't add cents already in a played note's bend to its pitch", () => {
    expect(soundCents(heard, chordTuned).map((n) => n.cents)).toEqual([0, 0, 2, 50]);
  });
});

describe("the page's voice", () => {
  it("offers Clair's six sounds and the reeds, Clearwater unless one is chosen", async () => {
    const { PAGE_VOICES, pageVoice } = await import("./audio.js");
    expect(Object.keys(PAGE_VOICES)).toEqual(["Clearwater", "Velvet Current", "Ice Lantern", "Pocket Wire", "Air Choir", "Orbit Glass", "reeds"]);
    expect(pageVoice("Air Choir")).toBe("Air Choir");
    expect(pageVoice(null)).toBe("Clearwater");
    expect(pageVoice("a sound that went")).toBe("Clearwater");
  });
  it("gives Clair the notes in seconds, the curves as points, the bend in semitones", async () => {
    const { clairNotesOf } = await import("./audio.js");
    const [plain, played] = clairNotesOf([
      { pitch: 60, startTick: 480, durationTicks: 480, velocity: 90, level: 0.035, cents: -14 },
      { pitch: 67, startTick: 0, durationTicks: 240, curve: { stepTicks: 120, bend: [0, 50, 100, 150], pressure: [0.5, 0.6, 0.7, 0.8], slide: [0.5, 0.5, 0.6, 0.6] } },
    ], { bpm: 120, ticksPerBeat: 480 });
    expect(plain).toMatchObject({ t: 0.5, end: 1, n: 60, vel: 90, cents: -14, level: 0.5 });
    expect(played.bend).toEqual([{ t: 0, v: 0 }, { t: 0.125, v: 0.5 }, { t: 0.25, v: 1 }]);   // the point past the note's end is left out
    expect(played.press.map((p) => p.v)).toEqual([0.5, 0.6, 0.7]);
  });
});
