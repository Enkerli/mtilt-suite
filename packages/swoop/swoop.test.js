// SPDX-License-Identifier: CC0-1.0
import { describe, it, expect } from "vitest";
import { detectChordFromPcs } from "@enkerli/theory";
import * as S from "./src/index.js";

describe("Swoop's chords", () => {
  it("reads the suite's dictionary, masks in the suite's convention (C is 1)", () => {
    const c = S.chord("Cmaj7");
    expect(c.masks.chord).toBe(2193);              // Swoop 0.2's own example
    expect(S.describeMask(c.masks.guides)).toBe("E · B  [000010000001]");
    expect(S.chord("Dm7").masks.guides).toBe(S.mask([5, 0]));
  });
  it("keeps 0.2's ribbons: penta, tensions, altered and half-diminished", () => {
    expect(S.bits(S.chord("G7").masks.tensions)).toEqual([1, 4, 9]);      // ♭9, 13 and the ♯11 slot as 0.2 has it
    expect(S.bits(S.chord("E7alt").masks.penta)).toEqual([0, 2, 4, 7, 8]);
    expect(S.bits(S.chord("Bm7b5").masks.guides)).toEqual([2, 9]);
  });
  it("says which chord to check", () => {
    expect(() => S.parseChart("Dm7 | Qx9")).toThrow(/Qx9/);
    expect(() => S.parseChart("")).toThrow(/1 to 128/);
  });
  it("keeps a slash chord's bass", () => {
    expect(S.chord("C/E").bass).toBe(4);
    expect(S.padNotes(S.chord("C/E"))[0]).toBe(40);
  });
  it("lets an edit win, and keeps guides and chord edits apart", () => {
    const cs = S.parseChart("Dm7 G7");
    cs[0].edits.guides = 1;
    expect(S.laneMask(cs, 0, "guides")).toBe(1);
    expect(S.laneMask(cs, 0, "guides", { full: true })).toBe(cs[0].masks.chord);
    expect(S.laneMask(cs, 0, "next")).toBe(cs[1].masks.chord);
    expect(S.laneMask(cs, 1, "next")).toBe(cs[0].masks.chord);   // wraps
  });
  it("names a chord held on a host's track", () => {
    const c = S.chordFromHeld(S.mask([7, 11, 2, 5]), 7, detectChordFromPcs);
    expect(c.root).toBe(7);
    expect(S.bits(c.masks.chord)).toEqual([2, 5, 7, 11]);
    expect(S.chordFromHeld(S.mask([0]), 0, detectChordFromPcs)).toBeNull();
  });
  it("reads chord markers and counts what it skipped", () => {
    const r = S.chordsFromMarkers([{ text: "Dm7" }, { text: "Verse" }, { text: "G7" }]);
    expect(r.chords.map((c) => c.symbol)).toEqual(["Dm7", "G7"]);
    expect(r.skipped).toBe(1);
  });
});

describe("Swoop's ribbons", () => {
  const notes = S.laneNotes(S.chord("Dm7").masks.guides);
  it("centres four to eight targets on G4, highest first", () => {
    expect(notes).toEqual([77, 72, 65, 60]);
    expect(S.laneNotes(S.chord("Cmaj7").masks.penta).length).toBe(8);
  });
  it("holds still on a target and glides between, as stability says", () => {
    expect(S.pitchAt(0.2, notes, 55).note).toBe(77);           // inside the plateau
    expect(S.pitchAt(0.5, notes, 55).note).toBeCloseTo(74.5);   // halfway
    expect(S.pitchAt(0.5, notes, 0).note).toBeCloseTo(74.5);
    expect(S.pitchAt(0.1, notes, 0).note).toBeLessThan(77);     // no plateau at 0
    const locked = S.pitchAt(0.49, notes, 100);
    expect(locked.locked).toBe(true);
    expect(locked.note).toBe(77);
  });
  it("bends sideways past a small dead zone, or not at all at 100%", () => {
    expect(S.sideBend(0.03, 2)).toBe(0);
    expect(S.sideBend(1, 2)).toBe(2);
    expect(S.sideBend(-1, 1)).toBe(-1);
    const g = S.gesture({ y: 0.125, x: 0.5, dx: 1 }, notes, 100, 2);
    expect(g.note).toBe(77);
  });
  it("lands a held finger on its nearest new target", () => {
    const next = S.laneNotes(S.chord("G7").masks.guides);
    const off = S.landing(77, 0.125, next);
    const at = S.pitchAt(S.placeAt(0.125, next.length, off), next, 55);
    expect(Math.abs(at.note - 77)).toBeLessThanOrEqual(1);
  });
});

describe("Swoop's MPE", () => {
  const fakeClock = () => { let t = 0; const q = []; return { now: () => t, later: (f, ms) => { q.push([t + ms, f]); return q.length; }, cancel: () => {}, run(ms) { const end = t + ms; while (q.length) { q.sort((a, b) => a[0] - b[0]); if (q[0][0] > end) break; const [at, f] = q.shift(); t = at; f(); } t = end; } }; };
  it("sets up the lower zone with ±48 on the members", () => {
    const sent = [];
    new S.MpeOut((b) => sent.push(b)).setup();
    expect(sent.slice(0, 5)).toEqual([[176, 101, 0], [176, 100, 6], [176, 6, 15], [176, 101, 127], [176, 100, 127]]);
    expect(sent).toContainEqual([177, 6, 48]);
  });
  it("gives each voice its channel, glides its bend, and frees it", () => {
    const sent = [], clock = fakeClock(), out = new S.MpeOut((b) => sent.push(b), { clock, glide: () => 10 });
    const v = out.voice(60.5);
    expect(v.channel).toBe(1);
    expect(sent).toContainEqual([0x91, 61, 92]);
    v.set(62, 0.5, 0.5);
    clock.run(200);
    const bends = sent.filter((b) => b[0] === 0xe1);
    const last = bends.at(-1), value = (last[2] << 7) | last[1];
    expect((value - 8192) * 48 / 8192 + 61).toBeCloseTo(62, 1);
    v.off();
    expect(out.used.size).toBe(0);
    expect(sent.at(-3)).toEqual([0x81, 61, 64]);
  });
  it("says when all fifteen channels are taken", () => {
    const out = new S.MpeOut(() => {}, { clock: fakeClock() });
    for (let i = 0; i < 15; i++) out.voice(60);
    expect(out.voice(60)).toBeNull();
  });
  it("writes a take with its chord markers", () => {
    const f = S.smf([[0, S.marker("Dm7")], [10, [0x91, 60, 90]], [500, [0x81, 60, 64]]]);
    expect(String.fromCharCode(...f.slice(0, 4))).toBe("MThd");
    expect(Array.from(f)).toEqual(expect.arrayContaining([255, 6, 3, 68, 109, 55]));
  });
});

describe("Swoop's MIDI files", () => {
  it("reads the chord markers of a take back", () => {
    const f = S.smf([[0, S.marker("Dm7")], [10, [0x91, 60, 90]], [500, S.marker("G7")], [900, [0x81, 60, 64]]]);
    expect(S.markersFromSmf(f).map((m) => m.text)).toEqual(["Dm7", "G7"]);
    expect(() => S.markersFromSmf(new Uint8Array([1, 2, 3]))).toThrow(/MIDI/);
  });
});

describe("Swoop's board layout", () => {
  it("starts as built: four ribbons in order", () => {
    expect(S.shownLanes(S.DEFAULT_LAYOUT)).toEqual([0, 1, 2, 3]);
    expect(S.isDefaultLayout(undefined)).toBe(true);
    expect(S.layout({ order: [2, 2, 9], hidden: [0, 1, 2, 3] })).toEqual({ order: [2, 0, 1, 3], hidden: [] });
  });
  it("focuses on one ribbon, and back", () => {
    const f = S.focusLane(S.DEFAULT_LAYOUT, 1);
    expect(S.shownLanes(f)).toEqual([1]);
    expect(S.shownLanes(S.focusLane(f, 1))).toEqual([0, 1, 2, 3]);
    expect(S.shownLanes(S.toggleLane(f, 1))).toEqual([1]);           // the last one shown stays
  });
  it("reorders among the shown ribbons", () => {
    let l = S.moveLane(S.DEFAULT_LAYOUT, 2, -1);
    expect(S.shownLanes(l)).toEqual([0, 2, 1, 3]);
    l = S.toggleLane(l, 1);
    expect(S.shownLanes(S.moveLane(l, 3, -1))).toEqual([0, 3, 2]);   // past the hidden one
    expect(S.moveLane(l, 0, -1)).toEqual(S.layout(l));                // already first
  });
  it("gives a device its rows and its stops", () => {
    expect(S.rowsFor(S.DEFAULT_LAYOUT, 3)).toEqual([0, 1, 2]);
    expect(S.rowsFor(S.focusLane(S.DEFAULT_LAYOUT, 1), 3)).toEqual([-1, 1, -1]);   // stays under the hand
    expect(S.rowsFor(S.focusLane(S.DEFAULT_LAYOUT, 3), 3)).toEqual([3, -1, -1]);   // off the rows: takes the top one
    expect(S.stopsFor(S.DEFAULT_LAYOUT)).toEqual(["guides", "chord", "penta", "tensions", "next"]);
    expect(S.stopsFor(S.swapLanes(S.toggleLane(S.DEFAULT_LAYOUT, 1), 0, 3))).toEqual(["next", "tensions", "guides", "chord"]);
  });
  it("packs into two small numbers for a device's settings", () => {
    const l = S.toggleLane(S.swapLanes(S.DEFAULT_LAYOUT, 0, 2), 3);
    const p = S.packLayout(l);
    expect(S.unpackLayout(p.order, p.hidden)).toEqual(S.layout(l));
    expect(S.packLayout(S.DEFAULT_LAYOUT)).toEqual({ order: 228, hidden: 0 });
  });
});

describe("Swoop's line and the ribbons alongside it", () => {
  it("lets the latest finger down lead the line, and the one before take it back", () => {
    const a = { at: 1 }, b = { at: 2 }, c = { at: 3 };
    expect(S.lineLeader([a, c, b])).toBe(c);
    expect(S.lineLeader([a, b])).toBe(b);
    expect(S.lineLeader([])).toBeNull();
  });
  it("adds at most two ribbons alongside: chord tones, then guides", () => {
    let h = S.addHarmony([]);
    expect(h).toEqual([{ source: "chord", follow: false, stable: 100 }]);
    h = S.addHarmony(h);
    expect(h.map((x) => x.source)).toEqual(["chord", "guides"]);
    expect(S.addHarmony(h)).toHaveLength(2);
    expect(S.removeHarmony(h, 0).map((x) => x.source)).toEqual(["guides"]);
    expect(S.harmony([{ source: "nope", stable: 140, follow: 1 }])).toEqual([{ source: "chord", follow: true, stable: 100 }]);
  });
  it("offers a pad's sets alongside, sharing the line's edits", () => {
    const cs = S.parseChart("Dm7 G7");
    expect(S.harmonyMask(cs, 0, "chord")).toBe(cs[0].masks.chord);
    expect(S.harmonyMask(cs, 0, "guides")).toBe(cs[0].masks.guides);
    expect(S.harmonyMask(cs, 0, "next")).toBe(cs[1].masks.chord);
    cs[0].edits.penta = 5;
    expect(S.harmonyMask(cs, 0, "penta")).toBe(5);
  });
  it("follows the line by steps in its set: parallel chord tones", () => {
    const dm7 = S.chord("Dm7").masks.chord;              // D F A C
    expect(S.followNote(69, dm7, -1)).toBe(65);          // under A: F
    expect(S.followNote(69, dm7, -2)).toBe(62);          // then D
    expect(S.followNote(69, dm7, 1)).toBe(72);           // over A: C
    expect(S.followNote(69.3, dm7, -1)).toBe(65);        // a line bent a little off A still counts as on it
    expect(S.followNote(70, dm7, -1)).toBe(69);          // over B♭ (a passing note), the chord tone just under it
    expect(S.followNote(64, S.chord("Cmaj7").masks.chord, -1)).toBe(60);
    expect(S.followNote(60, dm7, 0)).toBeNull();
    expect(S.stepText(-2)).toBe("−2");
  });
});

describe("Swoop following another piece's chords", () => {
  const pads = (t) => S.parseChart(t);
  it("learns the loop from held chords: after one pass, each chord's follower", () => {
    const f = new S.ChordFollower();
    const [dm, g, c] = pads("Dm7 G7 Cmaj7");
    f.heard(dm);
    expect(f.next()).toBeNull();
    f.heard(g); f.heard(g); f.heard(c); f.heard(dm);
    expect(f.next()).toEqual({ chord: g, source: "learned" });
    f.heard(S.chord("G7"));                                   // another spelling of the same chord
    expect(f.next().chord.symbol).toBe("Cmaj7");
  });
  it("places the chord in a shared progression, by the one before when it comes twice", () => {
    const f = new S.ChordFollower();
    f.adopt(pads("C Am F G C Em F G"));
    f.heard(S.chord("F"));
    expect(f.next()).toMatchObject({ source: "progression" });
    expect(f.next().chord.symbol).toBe("G");
    f.heard(S.chord("G"));
    f.heard(S.chord("C")); f.heard(S.chord("Em"));
    expect(f.next().chord.symbol).toBe("F");
    f.heard(S.chord("Dm"));                                   // not in it, never heard before: nothing to say
    expect(f.next()).toBeNull();
  });
  it("takes a bar plan's next chord first, for as long as its chord sounds", () => {
    const f = new S.ChordFollower();
    f.adopt(pads("Dm7 G7 Cmaj7"));
    f.planned(S.chord("G7"), S.chord("E7"));
    expect(f.next()).toMatchObject({ source: "plan" });
    expect(f.next().chord.symbol).toBe("E7");
    f.heard(S.chord("Cmaj7"));
    expect(f.next().source).toBe("progression");
  });
  it("reads the suite's messages: a progression, a bar plan, a chord", () => {
    const base = { protocol: "enkerli-suite", v: 1, id: "abcdefgh", from: "proggenie", to: "*", sentAt: "2026-12-27T00:00:00Z" };
    const prog = S.fromSuiteMessage({ ...base, type: "progression", body: { prog: {} } }, () => "Dm7 | G7 | Cmaj7");
    expect(prog.progression.map((c) => c.symbol)).toEqual(["Dm7", "G7", "Cmaj7"]);
    const plan = S.fromSuiteMessage({ ...base, type: "bar-plan", body: { chords: [{ symbol: "A7", step: 0 }], next: "Dm7" } });
    expect([plan.now.symbol, plan.next.symbol]).toEqual(["A7", "Dm7"]);
    expect(S.fromSuiteMessage({ ...base, type: "chord", body: { symbol: "F7" } }).now.symbol).toBe("F7");
    expect(S.fromSuiteMessage({ ...base, type: "chord", body: { symbol: "F7", next: "B♭maj7" } }).next.symbol).toBe("B♭maj7");
    const two = S.fromSuiteMessage({ ...base, type: "bar-plan", body: { chords: [{ symbol: "Em7", step: 0 }, { symbol: "A7", step: 8 }], next: "Dm7" } });
    expect(two.next.symbol).toBe("A7");                       // the bar's second chord comes first
    expect(S.fromSuiteMessage({ ...base, type: "scale", body: { mask: 2741 } })).toBeNull();
    expect(S.fromSuiteMessage({ type: "chord", body: { symbol: "F" } })).toBeNull();
  });
});
