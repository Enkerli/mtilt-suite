import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { readSmfNotes } from "@enkerli/midi";
import { validateEnvelope } from "@enkerli/library";
import { readDrumModel, playDrums } from "./drummodel.js";
import {
  playBand, planBar, playBar, builtInKit, kitFromDrums, stepsOf, bandChart, describePlan, chordTones,
  BAND_STYLES, BAND_BAR, BAND_CHANNELS, type BandRole,
} from "./band.js";
import { emptyBandProfile, trainBandProfile, readBandProfile, wrapBandProfile, isBandProfileItem, profileCounts } from "./bandprofile.js";

const here = dirname(fileURLToPath(import.meta.url));
// Motifs Band 0.3's practice clip and the profile it learned from it (both CC0):
// four bars of Cm7, bass on channel 2 (1001001000100010), keys on 3
// (0010001000010000), drums on 10.
const lesson = new Uint8Array(readFileSync(join(here, "fixtures/band-lesson.mid")));
const motifsProfile = JSON.parse(readFileSync(join(here, "fixtures/band-lesson-profile.motifs.json"), "utf8"));
const drumModel = readDrumModel(JSON.parse(readFileSync(join(here, "fixtures/drum-grooves-tiny.json"), "utf8")));

const chart = "Dm7 | G7 | Cmaj7 | Em7 A7";
const channel = (role: BandRole) => BAND_CHANNELS[role] - 1;

describe("the band: three parts that plan each bar together", () => {
  it("plays every feel as valid MIDI, bar by bar, the bass on each chord's root", () => {
    for (const style of BAND_STYLES) {
      const t = playBand({ chords: chart, bars: 16, style, fillEvery: 8 });
      expect(t.plans).toHaveLength(16);
      const roots = [2, 7, 0, 4];
      for (let b = 0; b < 16; b++) {
        const first = t.notes.filter((n) => n.channel === channel("bass") && n.start >= b * BAND_BAR && n.start < (b + 1) * BAND_BAR)[0]!;
        expect(first.start - b * BAND_BAR).toBeLessThanOrEqual(35);
        expect(first.pitch % 12).toBe(roots[b % 4]);
      }
      const end = new Map<string, number>();
      for (const n of t.notes) {
        expect([n.start, n.dur, n.pitch, n.vel].every(Number.isInteger)).toBe(true);
        expect(n.dur).toBeGreaterThan(0);
        expect(n.vel).toBeGreaterThanOrEqual(1);
        expect(n.vel).toBeLessThan(128);
        // nothing crosses its barline, and no note overlaps itself
        expect(Math.floor(n.start / BAND_BAR)).toBe(Math.floor((n.start + n.dur - 1) / BAND_BAR));
        const k = `${n.channel}:${n.pitch}`;
        expect(end.get(k) ?? 0).toBeLessThanOrEqual(n.start);
        end.set(k, n.start + n.dur);
      }
    }
  });

  it("gives the same take for the same chords, settings and seed", () => {
    const a = playBand({ chords: chart, bars: 8, leader: "bass", seed: 5 });
    expect(playBand({ chords: chart, bars: 8, leader: "bass", seed: 5 })).toEqual(a);
    expect(playBand({ chords: chart, bars: 8, leader: "bass", seed: 6 }).notes).not.toEqual(a.notes);
  });

  it("with drums leading, the bass joins the kick more as Follow rises, and the drums don't change", () => {
    for (const style of ["Funk", "Rock", "New Orleans"] as const) {
      const off = playBand({ chords: chart, bars: 64, style, follow: 0, seed: 17 });
      const on = playBand({ chords: chart, bars: 64, style, follow: 0.8, seed: 17 });
      expect(on.locked.withBass).toBeGreaterThan(off.locked.withBass);
      const kit = (t: typeof on) => t.notes.filter((n) => n.channel === channel("kit"));
      expect(kit(on)).toEqual(kit(off));
    }
  });

  it("with bass leading, the kick picks up the bass's accents", () => {
    const off = playBand({ chords: chart, bars: 32, leader: "bass", follow: 0, seed: 3 });
    const on = playBand({ chords: chart, bars: 32, leader: "bass", follow: 1, seed: 3 });
    expect(on.locked.kicks).toBeGreaterThan(off.locked.kicks);
    expect(on.locked.withBass / on.locked.kicks).toBeGreaterThan(off.locked.withBass / off.locked.kicks);
  });

  it("with keys leading, bass and kick underline the keys", () => {
    const on = playBand({ chords: chart, bars: 32, leader: "keys", follow: 1, seed: 9 });
    const shared = on.plans.reduce((n, p) => n + stepsOf(p.accents.keys, p.steps).filter((i) => stepsOf(p.accents.bass, p.steps).includes(i)).length, 0);
    const off = playBand({ chords: chart, bars: 32, leader: "keys", follow: 0, seed: 9 });
    const sharedOff = off.plans.reduce((n, p) => n + stepsOf(p.accents.keys, p.steps).filter((i) => stepsOf(p.accents.bass, p.steps).includes(i)).length, 0);
    expect(shared).toBeGreaterThan(sharedOff);
  });

  it("the leader plays a musicker's rhythm when one is heard, and the others listen to it", () => {
    const heard = [0, 3, 6, 10, 14];
    const req = { bar: 0, chords: ["G7"], next: "Cmaj7", seed: 5, follow: 1 };
    const keys = planBar({ ...req, leader: "keys", heard });
    expect(keys.keys).toEqual(heard);
    expect(heard.filter((i) => keys.bass.includes(i)).length).toBe(heard.length);
    const bass = planBar({ ...req, leader: "bass", heard: [...heard, 99, -1] });
    expect(bass.bass).toEqual(heard);
    const kit = planBar({ ...req, leader: "kit", heard });
    expect(stepsOf(kit.plan.accents.kick, 16)).toEqual(heard);
    // Without it, the band is the band it was.
    expect(planBar({ ...req, leader: "keys" })).toEqual(planBar({ ...req, leader: "keys", heard: [] }));
  });

  it("a silent part still shapes the plan", () => {
    const all = playBand({ chords: chart, bars: 8, leader: "bass", follow: 1 });
    const quiet = playBand({ chords: chart, bars: 8, leader: "bass", follow: 1, playing: ["kit", "keys"] });
    expect(quiet.plans).toEqual(all.plans);
    expect(quiet.notes.some((n) => n.channel === channel("bass"))).toBe(false);
    expect(quiet.notes).toEqual(all.notes.filter((n) => n.channel !== channel("bass")));
  });

  it("plays a fill on the last beat of every run", () => {
    const t = playBand({ chords: chart, bars: 4, fillEvery: 4 });
    expect(t.plans.map((p) => p.fill)).toEqual([false, false, false, true]);
    const toms = t.notes.filter((n) => n.channel === channel("kit") && [43, 47, 50].includes(n.pitch));
    expect(toms.length).toBeGreaterThanOrEqual(3);
    expect(toms.every((n) => n.start >= 3 * BAND_BAR + 3 * 480 - 32)).toBe(true);
  });

  it("anticipates the next root on the last beat, straight, and approaches it by a half step, swung", () => {
    const straight = playBand({ chords: "Dm7 | G7", bars: 32, style: "Funk", seed: 2 });
    const swung = playBand({ chords: "Dm7 | G7", bars: 32, style: "Swing", seed: 2 });
    // the bar's last bass note, when it falls on the last beat
    const lastBeat = (t: typeof straight) => {
      const bass = t.notes.filter((n) => n.channel === channel("bass"));
      return bass.filter((n, k) => n.start % BAND_BAR >= 3 * 480 + 40 && Math.floor((bass[k + 1]?.start ?? Infinity) / BAND_BAR) !== Math.floor(n.start / BAND_BAR));
    };
    const nextRoot = (n: { start: number }) => (Math.floor(n.start / BAND_BAR) % 2 === 0 ? 7 : 2);
    const s = lastBeat(straight);
    expect(s.length).toBeGreaterThan(0);
    expect(s.every((n) => n.pitch % 12 === nextRoot(n))).toBe(true);
    const w = lastBeat(swung);
    expect(w.length).toBeGreaterThan(0);
    expect(w.every((n) => [1, 11].includes(((n.pitch - nextRoot(n)) % 12 + 12) % 12))).toBe(true);
  });

  it("keys move little from one voicing to the next", () => {
    const t = playBand({ chords: "Dm7 | G7 | Cmaj7 | Cmaj7", bars: 16, seed: 4, playing: ["keys"] });
    const chordsAt = new Map<number, number[]>();
    for (const n of t.notes) chordsAt.set(n.start, [...(chordsAt.get(n.start) ?? []), n.pitch]);
    const v = [...chordsAt.values()];
    let moves = 0, total = 0;
    for (let i = 1; i < v.length; i++) if (v[i]!.length === v[i - 1]!.length) { moves++; total += v[i]!.reduce((s, p, k) => s + Math.abs(p - v[i - 1]![k]!), 0); }
    expect(total / moves).toBeLessThan(5); // semitones across all voices, on average
  });

  it("publishes a plan whose accents are the steps the parts play", () => {
    const pb = planBar({ bar: 0, chords: ["Em7", "A7"], next: "Dm7", seed: 11, leader: "kit", follow: 0.9 });
    expect(pb.plan.chords).toEqual([{ symbol: "Em7", step: 0 }, { symbol: "A7", step: 8 }]);
    expect(stepsOf(pb.plan.accents.bass, 16)).toEqual(pb.bass);
    expect(stepsOf(pb.plan.accents.keys, 16)).toEqual(pb.keys);
    expect(pb.bass).toContain(0);
    expect(pb.bass).toContain(8);
    expect(describePlan(pb.plan)).toMatch(/^Bar 1: Em7 A7 → Dm7; drums lead/);
    const played = playBar(pb);
    const kicks = stepsOf(pb.plan.accents.kick, 16).map((i) => i * 120);
    for (const k of kicks) expect(played.notes.some((n) => n.role === "kit" && n.pitch === 36 && Math.abs(n.start - k) <= 32)).toBe(true);
  });

  it("can play the groove model's drums under the band", () => {
    const r = playDrums(drumModel, { bars: 4, seed: 7 });
    const drums = kitFromDrums(r, drumModel.spec.gm, "Funk");
    const t = playBand({ chords: chart, bars: 4, drums, myStyle: 0 });
    expect(t.plans.every((p) => p.sources.kit === "model")).toBe(true);
    const swung = playBand({ chords: chart, bars: 4, style: "Swing", drums: kitFromDrums(r, drumModel.spec.gm, "Swing") });
    expect(swung.plans.every((p) => p.steps === 12)).toBe(true);
  });

  it("reads the built-in vocabulary as a profile would be read", () => {
    for (const style of BAND_STYLES) {
      const kit = builtInKit(style);
      for (const beat of kit.beats) expect(Object.values(beat).reduce((a, b) => a + b, 0)).toBe(kit.bars);
    }
    expect(bandChart("Dm7 | G7 C7")).toEqual([["Dm7"], ["G7", "C7"]]);
    expect(chordTones("Em7♭5").pcs).toEqual([4, 7, 10, 2]);
  });
});

describe("a musicker's rhythm profile, with My style", () => {
  const trained = () => {
    const p = emptyBandProfile();
    for (const [role, ch] of [["bass", 2], ["keys", 3], ["kit", 10]] as const) {
      expect(trainBandProfile(p, "Funk", role, lesson, { channel: ch }).bars).toBe(4);
    }
    return p;
  };

  it("learns the lesson clip, four bars for each part", () => {
    const p = trained();
    expect(profileCounts(p, "Funk")).toEqual({ kit: 4, bass: 4, keys: 4 });
    expect(profileCounts(p, "Rock")).toEqual({ kit: 0, bass: 0, keys: 0 });
  });

  it("plays the trained rhythm over new chords: the bass's pattern from G, the keys on their subdivisions", () => {
    const p = trained();
    const t = playBand({ chords: "G7 | Cmaj7", bars: 1, profile: p, follow: 0, energy: 0.5 });
    const bass = t.notes.filter((n) => n.channel === channel("bass"));
    expect(bass.map((n) => n.start)).toEqual([0, 360, 720, 1200, 1680]);
    expect(bass[0]!.pitch % 12).toBe(7);
    expect([...new Set(t.notes.filter((n) => n.channel === channel("keys")).map((n) => n.start))]).toEqual([240, 720, 1320]);
    expect(t.plans[0]!.sources).toEqual({ kit: "mine", bass: "mine", keys: "mine" });
  });

  it("at My style 0 the built-in parts play; in between, some bars are mine", () => {
    const p = trained();
    const none = playBand({ chords: chart, bars: 16, profile: p, myStyle: 0 });
    expect(none.plans.every((x) => Object.values(x.sources).every((s) => s === "built-in"))).toBe(true);
    const some = playBand({ chords: chart, bars: 32, profile: p, myStyle: 0.5 });
    const mine = some.plans.filter((x) => x.sources.bass === "mine").length;
    expect(mine).toBeGreaterThan(4);
    expect(mine).toBeLessThan(28);
  });

  it("keeps no chords and no pitches, and reads back what it saved", () => {
    const p = trained();
    const text = JSON.stringify(p);
    expect(text).not.toContain("Cm7");
    const back = readBandProfile(JSON.parse(text));
    expect(back).toEqual(p);
    const item = wrapBandProfile(p, { name: "Lesson", id: "band-profile-test", savedAt: "2026-12-21T12:00:00Z" });
    expect(validateEnvelope(item).ok).toBe(true);
    expect(isBandProfileItem(item)).toBe(true);
    expect(item.facets).toMatchObject({ localOnly: true, band: true });
    expect(readBandProfile(item)).toEqual(p);
  });

  it("opens Motifs Band's own profile, and it plays as the one learned here", () => {
    const fromMotifs = readBandProfile(motifsProfile);
    const here = trained();
    expect(profileCounts(fromMotifs, "Funk")).toEqual(profileCounts(here, "Funk"));
    expect(fromMotifs.styles.Funk!.bass!.slots.map((s) => s.count)).toEqual(here.styles.Funk!.bass!.slots.map((s) => s.count));
    expect(fromMotifs.styles.Funk!.keys!.slots.map((s) => s.count)).toEqual(here.styles.Funk!.keys!.slots.map((s) => s.count));
    const o = { chords: "G7 | Cmaj7", bars: 2, follow: 0.6 } as const;
    expect(playBand({ ...o, profile: fromMotifs }).notes).toEqual(playBand({ ...o, profile: here }).notes);
  });

  it("refuses what it can't learn from, and changes nothing", () => {
    const p = emptyBandProfile();
    expect(() => trainBandProfile(p, "Funk", "bass", lesson.slice(0, 35), { channel: 2 })).toThrow();
    expect(() => trainBandProfile(p, "Funk", "bass", lesson, { channel: 7 })).toThrow(/No usable notes/);
    expect(p.styles).toEqual({});
    expect(() => readBandProfile({ format: "mtilt-band-profile", v: 1, styles: { Polka: {} } })).toThrow(/Unknown feel/);
    // the lesson really is what the fixture says it is
    const notes = readSmfNotes(lesson).notes;
    expect(new Set(notes.map((n) => n.channel))).toEqual(new Set([2, 3, 10]));
  });
});
