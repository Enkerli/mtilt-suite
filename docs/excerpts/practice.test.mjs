import { describe, expect, it } from "vitest";
import {
  parseChord, chordScale, nearestIn, snapNotes, starterLine, comparePass, nextHint, adoptions, adopt, keepNote,
  echoPhrase, answer, stepBy, lineFromTake, takeBarCount, placeOf, practiceSmf, loopBeats, STARTERS,
  roleOf, parseChart, simpleCall, rhythmCall, hearings, emptyFeel, teachFeel, loadFeel, describeFeel, expressFeel, guide,
  relayCells, relayBar, relaySignature, closestTake, borrowEnding, guideChords, vocabularyEntry, fromVocabulary, readVocabulary, mergeVocabulary, vocabularyJson,
} from "./practice.mjs";

const pcs = (c) => c.tones.slice().sort((a, b) => a - b);

describe("chords and their scales", () => {
  it("reads the common names", () => {
    expect(pcs(parseChord("Dm7"))).toEqual([0, 2, 5, 9]);
    expect(pcs(parseChord("G7"))).toEqual([2, 5, 7, 11]);
    expect(pcs(parseChord("Cmaj7"))).toEqual([0, 4, 7, 11]);
    expect(pcs(parseChord("Bm7b5"))).toEqual([2, 5, 9, 11]);
    expect(pcs(parseChord("F#"))).toEqual([1, 6, 10]);
    expect(pcs(parseChord("Bbm"))).toEqual([1, 5, 10]);
    expect(parseChord("NC")).toBeNull();
    expect(parseChord("")).toBeNull();
  });
  it("pairs a chord with its usual scale, its own tones always in it", () => {
    expect(chordScale(parseChord("Dm7"))).toEqual([0, 2, 4, 5, 7, 9, 11]);      // D dorian
    expect(chordScale(parseChord("G7"))).toEqual([0, 2, 4, 5, 7, 9, 11]);       // G mixolydian
    expect(chordScale(parseChord("A7"))).toEqual([1, 2, 4, 6, 7, 9, 11]);       // A mixolydian
    expect(chordScale(parseChord("Bm7b5"))).toContain(0);                       // B locrian has C
  });
  it("finds the nearest pitch in a set, the lower one on a tie", () => {
    expect(nearestIn(61, [0, 4, 7])).toBe(60);
    expect(nearestIn(62, [0, 4, 7])).toBe(60);
    expect(nearestIn(63, [0, 4, 7])).toBe(64);
  });
});

describe("snapping, each toggle on its own", () => {
  const chords = [{ start: 0, len: 4, name: "C" }, { start: 4, len: 4, name: "Am" }];
  const played = [{ start: 0.07, len: 1, pitch: 61, vel: 90 }, { start: 4.42, len: 1, pitch: 66, vel: 90 }];
  it("leaves the notes alone when both are off", () => {
    expect(snapNotes(played, { chords })).toEqual(played);
  });
  it("snaps time only with Beat", () => {
    const s = snapNotes(played, { beat: 0.5, chords });
    expect(s.map((n) => n.start)).toEqual([0, 4.5]);
    expect(s.map((n) => n.pitch)).toEqual([61, 66]);
  });
  it("pulls part of the way with a strength below 1", () => {
    expect(snapNotes(played, { beat: 0.5, strength: 0.5 })[0].start).toBeCloseTo(0.035);
  });
  it("snaps pitch into the chord's scale only with Scale", () => {
    const s = snapNotes(played, { scale: true, chords });
    expect(s.map((n) => n.start)).toEqual([0.07, 4.42]);
    expect(s[0].pitch).toBe(60);          // C# into C major: C
    expect(s[1].pitch).toBe(65);          // F# into A aeolian (a plain minor triad): F, the lower of F and G
  });
  it("never moves a groove's kit pieces", () => {
    expect(snapNotes([{ start: 0, len: 0.2, pitch: 37 }], { scale: true, chords, kind: "groove" })[0].pitch).toBe(37);
  });
  it("doesn't change what was given", () => {
    const copy = JSON.parse(JSON.stringify(played));
    snapNotes(played, { beat: 0.25, scale: true, chords });
    expect(played).toEqual(copy);
  });
});

describe("how a pass sits against the line", () => {
  const line = starterLine("melody");
  it("marks every note with when the line is played as written", () => {
    const { marks, extras } = comparePass(line, line.notes.map((n) => ({ ...n })));
    expect(marks.every((m) => m.status === "with" && m.offset === 0)).toBe(true);
    expect(extras).toEqual([]);
  });
  it("calls notes not played open, and notes of one's own new, never wrong", () => {
    const played = line.notes.slice(1).map((n) => ({ ...n }));
    played.push({ start: 3, len: 1, pitch: 74, vel: 80 });
    const { marks, extras } = comparePass(line, played);
    expect(marks[0].status).toBe("open");
    expect(extras).toHaveLength(1);
    expect(extras[0].status).toBe("new");
    expect(JSON.stringify({ marks, extras })).not.toMatch(/wrong|miss|error/i);
  });
  it("hears another register as the same note", () => {
    const played = [{ ...line.notes[0], pitch: line.notes[0].pitch + 12 }];
    const m = comparePass(line, played).marks[0];
    expect(m.status).toBe("with");
    expect(m.octave).toBe(true);
  });
  it("measures early and late, and a pickup across the loop's end", () => {
    const played = [{ ...line.notes[0], start: loopBeats(line) - 0.1 }];
    expect(comparePass(line, played).marks[0].offset).toBeCloseTo(-0.1);
  });
});

describe("hints: at most one, only for what keeps happening", () => {
  const line = starterLine("melody");
  const pass = (shift) => comparePass(line, line.notes.map((n, i) => ({ ...n, start: i === 2 ? n.start + shift : n.start })));
  it("says nothing after one pass", () => {
    expect(nextHint([pass(-0.15)], line)).toBeNull();
  });
  it("names the place of a note that keeps arriving early, and offers keeping it", () => {
    const h = nextHint([pass(-0.15), pass(-0.12), pass(0)], line);
    expect(h.index).toBe(2);
    expect(h.text).toMatch(/beat 3 of bar 1/);
    expect(h.text).toMatch(/early/);
    expect(h.text).toMatch(/keeping it/);
  });
  it("says nothing when the note leans both ways (that's feel)", () => {
    expect(nextHint([pass(-0.15), pass(0.15), pass(-0.12), pass(0.14)].slice(-3), line)).toBeNull();
  });
  it("says nothing about small leans", () => {
    expect(nextHint([pass(-0.04), pass(-0.05)], line)).toBeNull();
  });
});

describe("the line follows the musicker", () => {
  const line = starterLine("melody");
  const withMine = () => {
    const p = line.notes.filter((_, i) => i !== 1).map((n) => ({ ...n }));
    p.push({ start: 1.02, len: 1, pitch: 69, vel: 88 });    // an A where the line has a G, again and again
    return p;
  };
  it("takes on a change made in two of the last three passes, in place of the open note", () => {
    const played = [withMine(), withMine()];
    const hist = played.map((p) => comparePass(line, p));
    const ch = adoptions(hist, played, line);
    expect(ch).toHaveLength(1);
    expect(ch[0]).toMatchObject({ start: 1, pitch: 69, replaces: 1 });
    const next = adopt(line, ch[0]);
    expect(next.notes.find((n) => n.start === 1).pitch).toBe(69);
    expect(next.notes).toHaveLength(line.notes.length);
    expect(line.notes[1].pitch).toBe(67);                  // the old line is untouched
  });
  it("waits for a second time", () => {
    const played = [withMine()];
    expect(adoptions(played.map((p) => comparePass(line, p)), played, line)).toEqual([]);
  });
  it("keeps a tapped note beside the rest", () => {
    const next = keepNote(line, { start: 3.47, len: 0.5, pitch: 74, vel: 80 });
    expect(next.notes).toHaveLength(line.notes.length + 1);
    expect(next.notes.some((n) => n.start === 3.5 && n.pitch === 74)).toBe(true);
  });
});

describe("trading turns", () => {
  const line = starterLine("melody");
  const phrase = [{ start: 0, len: 1, pitch: 64, vel: 90 }, { start: 1, len: 1, pitch: 67, vel: 90 }, { start: 2, len: 2, pitch: 72, vel: 90 }];
  it("echoes the phrase over the next chord, each note keeping how it sat (C to Am: E G C becomes C E A)", () => {
    const e = echoPhrase(phrase, { from: 0, to: 4, chords: line.chords, length: 16 });
    expect(e.map((n) => n.start)).toEqual([4, 5, 6]);
    expect(e.map((n) => n.pitch)).toEqual([60, 64, 69]);
  });
  it("answers with the echo at lean 0", () => {
    const a = answer(phrase, line, { lean: 0, from: 0, to: 4, turn: 4, seed: 3 });
    expect(a.map((n) => n.pitch)).toEqual([60, 64, 69]);
  });
  it("is the same for the same seed, and keeps the rhythm when wandering", () => {
    const a = answer(phrase, line, { lean: 1, from: 0, to: 4, seed: 7 });
    expect(answer(phrase, line, { lean: 1, from: 0, to: 4, seed: 7 })).toEqual(a);
    expect(a.map((n) => n.start)).toEqual([4, 5, 6]);
    for (const n of a) expect(n.pitch).toBeGreaterThan(40);
  });
  it("plays the shared line when the musicker leaves the turn empty", () => {
    const a = answer([], line, { from: 0, to: 4, turn: 4 });
    expect(a).toEqual(line.notes.filter((n) => n.start >= 4 && n.start < 8));
  });
  it("keeps a groove's kit pieces whatever the lean, and answers with one stroke of its own", () => {
    const g = starterLine("groove");
    const phrase = g.notes.filter((n) => n.start < 4);
    const a = answer(phrase, g, { lean: 1, from: 0, to: 4, seed: 2 });
    for (const n of phrase) expect(a.some((m) => m.pitch === n.pitch && Math.abs(m.start - (n.start + 4)) < 1e-9)).toBe(true);
    expect(a.length).toBe(phrase.length + 1);
    expect([38, 47, 43, 42]).toContain(a.find((m) => !phrase.some((n) => n.pitch === m.pitch && Math.abs(m.start - (n.start + 4)) < 1e-9)).pitch);
  });
  it("keeps the opening of the phrase intact below the far end", () => {
    const long = [60, 62, 64, 65, 67, 69, 71, 72].map((p, i) => ({ start: i * 0.5, len: 0.5, pitch: p, vel: 90 }));
    const line = { ...starterLine("melody"), chords: [{ start: 0, len: 16, name: "C" }] };
    for (let seed = 1; seed < 20; seed++) {
      const a = answer(long, line, { lean: 0.6, from: 0, to: 4, seed });
      expect(a.slice(0, 4).map((n) => n.pitch)).toEqual([60, 62, 64, 65]);
    }
  });
  it("steps along a scale", () => {
    expect(stepBy(60, [0, 2, 4, 5, 7, 9, 11], 2)).toBe(64);
    expect(stepBy(60, [0, 2, 4, 5, 7, 9, 11], -1)).toBe(59);
  });
});

describe("seeds", () => {
  it("has one starter of each kind, each a whole number of bars", () => {
    expect(STARTERS.map((s) => s.id)).toEqual(["melody", "bass", "comping", "groove"]);
    for (const s of STARTERS) for (const n of s.notes) expect(n.start).toBeLessThan(s.bars * s.beatsPerBar);
  });
  it("cuts a line out of a take's notes, from the first note's bar, with its chords", () => {
    const notes = [{ t: 2.1, end: 2.4, n: 60, vel: 90, part: 0 }, { t: 2.7, end: 3, n: 62, vel: 90, part: 0 }, { t: 9, end: 9.5, n: 64, vel: 90, part: 0 }];
    const l = lineFromTake(notes, { bpm: 120, bars: 2, chordSpans: [{ t: 2, end: 4, name: "C" }, { t: 4, end: 6, name: "G" }] });
    expect(l.notes.map((n) => n.start)).toEqual([0.2, 1.4]);         // bar 2 starts at 2 s (beat 4)
    expect(l.chords).toEqual([{ start: 0, len: 4, name: "C" }, { start: 4, len: 4, name: "G" }]);
  });
  it("moves the window along the take, and counts its bars", () => {
    const notes = [{ t: 2.1, end: 2.4, n: 60, vel: 90, part: 0 }, { t: 2.7, end: 3, n: 62, vel: 90, part: 0 }, { t: 9, end: 9.5, n: 64, vel: 90, part: 0 }];
    expect(takeBarCount(notes, { bpm: 120 })).toBe(4);                // bars 2 to 5 of the file: the first note's bar to the last's
    const later = lineFromTake(notes, { bpm: 120, bars: 2, fromBar: 3 });
    expect(later.notes).toEqual([{ start: 2, len: 1, pitch: 64, vel: 90 }]);   // its bar 4 is the file's bar 5, from 8 s
    expect(takeBarCount([], { bpm: 120 })).toBe(0);
  });
  it("says where a beat is in plain words", () => {
    expect(placeOf(0)).toBe("beat 1 of bar 1");
    expect(placeOf(5.5)).toBe('the "and" of beat 2 of bar 2');
  });
});

describe("keeping the practice", () => {
  it("writes a type-1 MIDI file with one track per part and the chords as markers", () => {
    const b = practiceSmf([{ name: "Line", notes: [{ start: 0, len: 1, pitch: 60 }] }, { name: "You", notes: [] }], { chords: [{ start: 0, len: 4, name: "C" }] });
    const s = String.fromCharCode(...b);
    expect(s.slice(0, 4)).toBe("MThd");
    expect(b[11]).toBe(3);                                  // conductor + two parts
    expect(s).toContain("Line");
    expect(s.split("MTrk")).toHaveLength(4);
  });
  it("keeps breath (CC2) with a part", () => {
    const b = practiceSmf([{ name: "You", notes: [{ start: 0, len: 1, pitch: 60 }], cc: [{ start: 0.5, value: 99 }] }]);
    const i = [...b].findIndex((x, k) => x === 0xb0 && b[k + 1] === 2 && b[k + 2] === 99);
    expect(i).toBeGreaterThan(0);
  });
});

describe("from Motifs Exchange: roles, charts and calls", () => {
  it("tells the role of a line", () => {
    expect(roleOf(starterLine("melody"))).toBe("lead");
    expect(roleOf(starterLine("bass"))).toBe("bass");
    expect(roleOf(starterLine("comping"))).toBe("comp");
    expect(roleOf(starterLine("groove"))).toBe("kit");
  });
  it("reads a chart of one to four bars, one or two chords a bar", () => {
    expect(parseChart("Dm7 G7 | Cmaj7").chords).toEqual([{ start: 0, len: 2, name: "Dm7" }, { start: 2, len: 2, name: "G7" }, { start: 4, len: 4, name: "Cmaj7" }]);
    expect(() => parseChart("C | D | E | F | G")).toThrow(/one to four bars/);
    expect(() => parseChart("C D E")).toThrow(/One or two chords/);
    expect(() => parseChart("Xyz")).toThrow(/isn't a chord/);
  });
  it("makes a simple call for each role over a chart, inside each chord's scale", () => {
    const { chords, bars } = parseChart("Dm7 | G7 | Cmaj7 | A7");
    for (const role of ["lead", "bass", "comp", "kit"]) {
      const c = simpleCall({ chords, bars, role });
      expect(c.notes.length).toBeGreaterThan(0);
      expect(c.role).toBe(role);
      for (const n of c.notes) expect(n.start).toBeLessThan(16);
    }
    const lead = simpleCall({ chords, bars, role: "lead" });
    expect(lead.notes[0].pitch % 12).toBe(2);        // D, the root of Dm7, on the downbeat
  });
  it("lays a Serpe rhythm over each bar", () => {
    const { chords, bars } = parseChart("Dm7 | G7");
    const c = rhythmCall({ chords, bars, role: "lead", steps: [1, 0, 0, 1, 0, 0, 1, 0], accents: [1, 0, 0, 0, 0, 0, 0, 0] });
    expect(c.notes.map((n) => n.start)).toEqual([0, 1.5, 3, 4, 5.5, 7]);
    expect(c.notes[0].vel).toBeGreaterThan(c.notes[1].vel);
    expect(() => rhythmCall({ chords, bars, steps: [0, 0, 0, 0] })).toThrow(/no onsets/);
  });
});

describe("hearings: one possible hearing of the differences", () => {
  const call = [{ start: 0, len: 1, pitch: 62, vel: 90 }, { start: 1, len: 1, pitch: 65, vel: 90 }, { start: 2, len: 1, pitch: 69, vel: 90 }, { start: 3, len: 1, pitch: 67, vel: 90 }];
  it("hears another colour, a note behind, a note added and room left, and never judges", () => {
    const take = [{ start: 0, len: 1, pitch: 62 }, { start: 1.2, len: 1, pitch: 68 }, { start: 2.25, len: 1, pitch: 69 }, { start: 3.6, len: 0.3, pitch: 74 }];
    const h = hearings(call, take, { chords: [{ start: 0, len: 4, name: "Dm7" }], bpm: 80 });
    const kinds = h.map((x) => x.kind);
    expect(kinds).toContain("colour");
    expect(kinds).toContain("time");
    expect(kinds).toContain("added");
    expect(kinds).toContain("room");
    expect(h.find((x) => x.kind === "colour").text).toBe("A♭4 in place of F4 over Dm7. Hear both colours.");
    expect(h.find((x) => x.kind === "time").text).toMatch(/sits about 188 ms behind the call/);
    expect(h.map((x) => x.text).join(" ")).not.toMatch(/wrong|mistake|error|should/i);
  });
  it("says nothing when nothing was played", () => {
    expect(hearings(call, [])).toEqual([]);
  });
});

describe("a taught feel (Motifs Exchange's format)", () => {
  const late = [0, 1, 2, 3].map((b) => ({ start: b + 0.06, len: 0.4, pitch: 60, vel: 70 }));
  it("learns timing, velocity and length per place in the bar, never pitches", () => {
    const f = teachFeel(emptyFeel(), late, { role: "lead", step: 0.5 });
    expect(f.parts["lead-240"].takes).toBe(1);
    expect(f.parts["lead-240"].slots["0"]).toEqual([1, 29, 70, 192]);
    expect(JSON.stringify(f)).not.toMatch(/"pitch"|60,/);
    expect(describeFeel(f)).toBe("Melody in eighths, from 1 take");
  });
  it("opens its own JSON and refuses what isn't one", () => {
    const f = teachFeel(emptyFeel(), late, { role: "lead", step: 0.5 });
    expect(loadFeel(JSON.stringify(f))).toEqual(f);
    expect(() => loadFeel('{"format":"other"}')).toThrow(/isn't a feel profile/);
    expect(() => loadFeel(JSON.stringify({ format: "motifs-exchange-1", parts: { "lead-999": { takes: 1, slots: {} } } }))).toThrow();
  });
  it("leans notes toward the feel, and the beat guide toward its pocket", () => {
    const f = teachFeel(emptyFeel(), late, { role: "lead", step: 0.5 });
    const plain = [{ start: 1, len: 1, pitch: 64, vel: 100 }];
    const e = expressFeel(plain, f, { role: "lead", step: 0.5, amount: 1 });
    expect(e[0].start).toBeCloseTo(1 + 29 / 480);
    expect(e[0].vel).toBe(70);
    expect(e[0].pitch).toBe(64);
    const g = guide([{ start: 1.12, len: 0.5, pitch: 64 }], { beat: true, step: 0.5, strength: 1, pocket: true, feel: f });
    expect(g[0].start).toBeCloseTo(1 + 29 / 480);
    expect(guide([{ start: 1.12, len: 0.5, pitch: 64 }], { beat: true, step: 0.5, strength: 0.5 })[0].start).toBeCloseTo(1.06);
  });
});

describe("passing a bar round the band (after Motifs Relay)", () => {
  // Relay's own first example, Blue hinge: D, a slightly late A♭, A, G over Dm7, the A♭ protected.
  const T = (t) => t / 480;
  const hinge = [[0, 300, 62, 91], [530, 154, 68, 96], [755, 296, 69, 75], [1380, 408, 67, 61]].map(([t, d, p, v]) => ({ start: T(t), len: T(d), pitch: p, vel: v }));
  const dm7 = [{ start: 0, len: 4, name: "Dm7" }];
  const pcs = (ns) => ns.map((n) => ((n.pitch % 12) + 12) % 12);
  it("hears the gesture as degrees above the root, one per attack group", () => {
    const c = relayCells(hinge, { chords: dm7, pin: 1 });
    expect(c.map((z) => z.degree)).toEqual([0, 6, 7, 5]);
    expect(c.map((z) => z.pin)).toEqual([false, true, false, false]);
  });
  it("the bass takes it up over G7 as G, D♭, D, C, the protected A♭ kept as D♭", () => {
    const c = relayCells(hinge, { chords: dm7, pin: 1 });
    const { parts, pinned } = relayBar(c, { chords: [{ start: 0, len: 4, name: "G7" }], solo: "bass", scale: true });
    expect(pcs(parts.bass)).toEqual([7, 1, 2, 0]);
    expect(parts.lead).toEqual([]);
    expect(pinned[0].chord).toBe("G7");
  });
  it("released, the chord scale pulls D♭ up to D", () => {
    const c = relayCells(hinge, { chords: dm7 });
    expect(pcs(relayBar(c, { chords: [{ start: 0, len: 4, name: "G7" }], solo: "bass", scale: true }).parts.bass)).toEqual([7, 2, 2, 0]);
    expect(pcs(relayBar(c, { chords: [{ start: 0, len: 4, name: "G7" }], solo: "bass", scale: false }).parts.bass)).toEqual([7, 1, 2, 0]);
  });
  it("the whole band shares the rhythm over Cmaj7, and the protected note becomes F♯", () => {
    const c = relayCells(hinge, { chords: dm7, pin: 1 });
    const { parts, pinned } = relayBar(c, { chords: [{ start: 0, len: 4, name: "Cmaj7" }], ensemble: true, solo: "bass" });
    expect(pcs(parts.lead)).toEqual([0, 6, 7, 5]);
    expect(pinned[0].pitch % 12).toBe(6);
    for (const r of ["comp", "bass", "kit"]) expect(parts[r].length).toBeGreaterThan(0);
    expect(parts.lead.map((n) => n.start)).toEqual(c.map((z) => z.t));
  });
  it("displaces the reply one step, round the bar", () => {
    const c = relayCells(hinge, { chords: dm7 });
    const a = relayBar(c, { chords: dm7, solo: "lead", shift: true, step: 0.5 }).parts.lead;
    expect(a[0].start).toBeCloseTo(0.5);
  });
  it("borrows the ending of the most similar other take, keeping the protected attack", () => {
    const late = { role: "bass", notes: [[0, 285, 36, 105], [698, 155, 43, 72], [1010, 236, 46, 94], [1305, 103, 45, 65], [1550, 255, 43, 81]].map(([t, d, p, v]) => ({ start: T(t), len: T(d), pitch: p, vel: v })) };
    const me = { role: "lead", notes: hinge };
    expect(closestTake(me, [me, late])).toBe(late);
    expect(closestTake(me, [me])).toBeNull();
    const cells = relayCells(hinge, { chords: dm7, pin: 1 });
    const donor = relayCells(late.notes, { chords: [{ start: 0, len: 4, name: "Cm7" }] });
    const spliced = borrowEnding(cells, donor);
    expect(spliced.some((z) => z.pin)).toBe(true);
    expect(spliced.filter((z) => z.t >= 2).length).toBe(donor.filter((z) => z.t >= 2).length);
    expect(relaySignature(hinge).v).toHaveLength(16);
  });
  it("lays guide chords quietly under each chord", () => {
    const g = guideChords([{ start: 0, len: 4, name: "Dm7" }]);
    expect(g).toHaveLength(3);
    expect(g.every((n) => n.vel < 50)).toBe(true);
  });
  it("keeps a vocabulary in Relay's own format, checks every phrase, and merges without duplicates", () => {
    const e = vocabularyEntry({ name: "Blue hinge", role: "lead", chords: dm7, bpm: 84, pin: 1, notes: hinge, cc: [{ start: 0.5, value: 70 }] });
    expect(e.raw[1]).toEqual([530, 154, 68, 96]);
    expect(e.grid).toBe("Dm7");
    const text = vocabularyJson([e]);
    const back = readVocabulary(text);
    expect(back).toEqual([e]);
    expect(fromVocabulary(back[0]).notes[1].start).toBeCloseTo(530 / 480);
    expect(() => readVocabulary('{"format":"motifs-relay/1","phrases":[{"name":"x"}]}')).toThrow(/details/);
    expect(() => readVocabulary('{"format":"other"}')).toThrow(/vocabulary/);
    const m = mergeVocabulary([e], [e, { ...e, name: "Other", grid: "G7" }]);
    expect(m.list).toHaveLength(2);
    expect(m.skipped).toBe(1);
  });
});
