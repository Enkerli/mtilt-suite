// Fieldwork: listening, studies, the voice, the catalogue's two routes.
import { describe, it, expect } from "vitest";
import { readWav, writeWav } from "./wav.js";
import { yin } from "./dsp.js";
import { analyzeAudio, findNotes } from "./analyze.js";
import { listen, learnStudy, velocityOf } from "./study.js";
import { renderStudy, articulationDemo, StudySynth } from "./voice.js";
import { closeness } from "./compare.js";
import { explainStudy, toClair } from "./words.js";
import { makeItem, openCheck, routeFor, rate, weightOf, mergeItems, parseCatalogue, serializeCatalogue, dataCard, normaliseLicence } from "./catalogue.js";
import { renderClairOffline, clairBank, probePlan } from "./probe.js";
import { studyFromProbe, noteFeatures } from "./learn.js";
import { commonsEntries, guessAbout } from "./node.js";

const SR = 22050;
/** A held tone: odd-heavy harmonics, a vibrato, a breath of noise, a fade. */
function tone({ f = 220, seconds = 1.5, attack = 0.06, vib = 0.004, seed = 1 } = {}) {
  const x = new Float32Array(Math.round(SR * seconds));
  let ph = 0, r = seed;
  const rnd = () => ((r = (r * 1103515245 + 12345) % 2147483648) / 2147483648) - 0.5;
  for (let i = 0; i < x.length; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * f * (1 + vib * Math.sin(2 * Math.PI * 5.5 * t))) / SR;
    const env = Math.min(1, t / attack) * Math.min(1, Math.max(0, (seconds - t) / 0.25));
    let s = 0; for (let k = 1; k < 12; k++) s += Math.sin(ph * k) / (k % 2 ? k : 4 * k);
    x[i] = env * (0.3 * s + 0.01 * rnd());
  }
  return x;
}

describe("wav", () => {
  it("writes and reads back 16-bit PCM", () => {
    const x = new Float32Array([0, 0.5, -0.5, 0.25]);
    const back = readWav(writeWav(x, 44100));
    expect(back.sampleRate).toBe(44100);
    expect(Array.from(back.channels[0]).map((v) => Math.round(v * 100) / 100)).toEqual([0, 0.5, -0.5, 0.25]);
  });
});

describe("listening", () => {
  it("finds the pitch of a tone", () => {
    const x = tone({ f: 330, vib: 0 });
    expect(yin(x, 4000, 2048, SR).f0).toBeCloseTo(330, 0);
  });
  it("splits a legato move into two notes and marks the second as slurred", () => {
    const a = tone({ f: 220, seconds: 0.8, vib: 0 }), b = tone({ f: 261.63, seconds: 0.8, vib: 0, attack: 0.001 });
    const x = new Float32Array(a.length + b.length);
    x.set(a.subarray(0, a.length - Math.round(0.25 * SR)));  // no fade between them
    x.set(b, a.length - Math.round(0.25 * SR));
    const notes = findNotes(analyzeAudio(x, SR)).filter((n) => n.pitch !== null);
    expect(notes.map((n) => Math.round(n.pitch))).toEqual([57, 60]);
  });
});

describe("a study", () => {
  const study = learnStudy([listen(tone(), SR, { id: "t", title: "tone", licence: "CC0-1.0", route: "open" })], { name: "Tone" });
  it("hears the shape of the sound", () => {
    const z = study.zones[0];
    expect(z.note).toBe(57);
    expect(study.kind).toBe("sustained");
    expect(z.envelope.attack).toBeGreaterThan(0.03);
    expect(z.envelope.attack).toBeLessThan(0.1);
    expect(z.harm[2]).toBeGreaterThan(z.harm[1] + 6);   // the 3rd harmonic is stronger than the 2nd
    expect(study.vibrato.rate).toBeGreaterThan(4.5);
    expect(study.vibrato.rate).toBeLessThan(6.5);
  });
  it("plays back close to what it heard", () => {
    const x = tone();
    const src = listen(x, SR, {});
    const notes = src.notes.map((n) => ({ t: n.t0, end: n.t1, n: n.pitch, vel: 112 }));
    const c = closeness(x, renderStudy(study, notes, { sampleRate: SR, tail: 0.2 }), SR);
    expect(c.score).toBeGreaterThan(70);
  });
  it("plays every articulation without blowing up", () => {
    const y = renderStudy(study, articulationDemo(study), { sampleRate: SR });
    let peak = 0, bad = 0;
    for (const v of y) { if (!Number.isFinite(v)) bad++; peak = Math.max(peak, Math.abs(v)); }
    expect(bad).toBe(0);
    expect(peak).toBeGreaterThan(0.05);
    expect(peak).toBeLessThan(1.5);
  });
  it("glides on a slur instead of attacking again", () => {
    const s = new StudySynth(SR, { study }); s.legato = true;
    s.noteOn(57, 100);
    const buf = new Float32Array(SR / 2); s.render(buf);
    s.noteOn(60, 100);
    expect(s.voices.filter((v) => v.active)).toHaveLength(1);
    s.render(new Float32Array(SR / 2));
    expect(s.voices.find((v) => v.active).pitch).toBeCloseTo(60, 1);
  });
  it("explains itself and sketches a Clair patch", () => {
    const words = explainStudy(study);
    expect(words.map((w) => w.about)).toContain("envelope");
    expect(words.find((w) => w.about === "harmonics").heard).toMatch(/odd harmonics/);
    const p = toClair(study);
    expect(p.ratio).toBeGreaterThanOrEqual(3);
    expect(p.decay).toBeGreaterThan(0);
  });
  it("reads velocity from a dynamic marking", () => {
    expect(velocityOf({ dynamic: "ff" })).toBe(112);
    expect(velocityOf({ velocity: 64 })).toBe(64);
    expect(velocityOf({})).toBeNull();
  });
});

describe("a probe of Clair", () => {
  it("learns a struck sound from Clair's Clearwater", () => {
    const plan = probePlan({ low: 48, high: 72, step: 12, velocities: [60, 110], legato: false, swell: false });
    const x = renderClairOffline(plan.notes, { patch: clairBank.Clearwater, sampleRate: SR, tail: 1 });
    const { study, sources } = studyFromProbe(x, SR, plan, { name: "Clearwater" });
    expect(study.kind).toBe("struck");
    expect(study.range).toEqual({ low: 48, high: 72 });
    const feats = sources.flatMap((s) => noteFeatures(s));
    expect(feats.length).toBeGreaterThanOrEqual(6);
    expect(feats[0].frames.harm[0]).toHaveLength(40);
  }, 30000);
});

describe("the catalogue's two routes", () => {
  const pd = { kind: "audio", title: "Flute C4", licence: "CC0", source: { name: "Somewhere", url: "https://example.org/flute" }, about: { instrument: "flute", note: 60 } };
  it("opens only what is public domain, sourced and described", () => {
    expect(routeFor(pd).route).toBe("open");
    expect(routeFor({ ...pd, licence: "GPL-3.0" }).route).toBe("private");
    expect(routeFor({ ...pd, licence: "CC-BY-4.0" }).reasons[0]).toMatch(/not public domain/);
    expect(routeFor({ ...pd, source: {} }).route).toBe("private");
    expect(routeFor({ ...pd, about: {} }).reasons.join()).toMatch(/too little/);
  });
  it("never opens a take its musicker hasn't opened", () => {
    expect(openCheck(makeItem({ ...pd, kind: "take", route: "open" })).ok).toBe(false);
    expect(openCheck(makeItem({ ...pd, kind: "take", route: "open", consent: { open: true } })).ok).toBe(true);
  });
  it("keeps private entries local and private when merged with an open copy", () => {
    const a = makeItem({ ...pd, route: "open", sha256: "abc" }), b = makeItem({ ...pd, route: "private", sha256: "abc" });
    const m = mergeItems([a], [b]);
    expect(m).toHaveLength(1);
    expect(m[0].route).toBe("private");
    expect(m[0].localOnly).toBe(true);
  });
  it("keeps ratings on different things apart and weighs by them", () => {
    let x = makeItem({ ...pd, route: "open" });
    x = rate(rate(x, "sound", 5), "labels", 1);
    expect(x.ratings).toHaveLength(2);
    expect(weightOf(x)).toBeGreaterThan(2);
    expect(weightOf(x, ["labels"])).toBeLessThan(0.3);
  });
  it("round-trips as JSON lines, and writes a data card that names what was left out", () => {
    const items = [makeItem({ ...pd, route: "open" }), makeItem({ ...pd, title: "Mystery", licence: "unknown", route: "open" })];
    expect(parseCatalogue(serializeCatalogue(items)).items).toHaveLength(2);
    const card = dataCard(items, { route: "open" });
    expect(card).toMatch(/1 entry/);
    expect(card).toMatch(/Mystery: its licence/);
  });
  it("folds licence spellings", () => {
    expect(normaliseLicence("Public domain")).toBe("public-domain");
    expect(normaliseLicence("CC0 1.0")).toBe("CC0-1.0");
    expect(normaliseLicence("CC BY-SA 4.0")).toBe("CC BY-SA 4.0");
  });
});

describe("gathering helpers", () => {
  it("reads note and dynamic from a sample's name", () => {
    expect(guessAbout("Flute.nonvib.ff.C4.wav")).toEqual({ note: 60, dynamic: "ff" });
    expect(guessAbout("horn_Bb2_pp.wav")).toEqual({ note: 46, dynamic: "pp" });
  });
  it("keeps Commons's licence and evidence for each file", () => {
    const answer = { query: { pages: { 1: { title: "File:Oboe A4.wav", imageinfo: [{ url: "https://upload.example/oboe.wav", mime: "audio/wav", size: 10, descriptionurl: "https://commons.example/File:Oboe_A4.wav", extmetadata: { LicenseShortName: { value: "Public domain" }, Artist: { value: "<a>Someone</a>" } } }] } } } };
    const [e] = commonsEntries(answer);
    expect(e.licence).toBe("public-domain");
    expect(e.source.author).toBe("Someone");
    expect(e.about.note).toBe(69);
    expect(routeFor({ kind: "audio", title: e.title, licence: e.licence, source: e.source, about: e.about }).route).toBe("open");
  });
});

describe("a study in the suite library", async () => {
  const { wrapStudy } = await import("./learn.js");
  const { validateEnvelope } = await import("@enkerli/library");
  it("is a valid library item, private unless every source is open", () => {
    const study = learnStudy([listen(tone(), SR, { id: "t", title: "tone", licence: "CC0-1.0", route: "open" })], { name: "Tone" });
    study.route = "private";
    const item = wrapStudy(study, { id: "11111111-2222-3333-4444-555555555555" });
    const v = validateEnvelope(item);
    expect(v.errors).toEqual([]);
    expect(v.ok).toBe(true);
    expect(item.facets.localOnly).toBe(true);
    expect(item.provenance.license).toBe("NOASSERTION");
  });
});

describe("the shape model", async () => {
  const { makeNet, train, forward, saveNet, loadNet } = await import("./net.js");
  const { learnShapeModel, predictShape, fillInCheck, withShapeModel, shapeError } = await import("./articulate.js");
  it("is a network that learns", () => {
    const net = makeNet([2, 12, 1], 3);
    const ex = Array.from({ length: 300 }, (_, i) => { const a = Math.sin(i * 1.7), b = Math.cos(i * 0.9); return { x: [a, b], y: [a * b] }; });
    const losses = train(net, ex, { epochs: 40 });
    expect(losses[losses.length - 1]).toBeLessThan(losses[0] / 5);
    const back = loadNet(saveNet(net));
    expect(forward(back, [0.3, 0.4])[0]).toBeCloseTo(forward(net, [0.3, 0.4])[0], 3);
  });
  it("skips values that weren't measured", () => {
    const net = makeNet([1, 4, 2], 3);
    const ex = Array.from({ length: 100 }, () => ({ x: [0.5], y: [1, 999], mask: [1, 0] }));
    train(net, ex, { epochs: 30 });
    expect(forward(net, [0.5])[0]).toBeCloseTo(1, 1);
    expect(Math.abs(forward(net, [0.5])[1])).toBeLessThan(10);
  });
  it("fills in a note it never heard better than blending the study's nearest notes", () => {
    const plan = probePlan({ low: 48, high: 72, step: 6, velocities: [60, 110], legato: false, swell: false });
    const x = renderClairOffline(plan.notes, { patch: clairBank["Ice Lantern"], sampleRate: SR, tail: 1 });
    const { study, sources } = studyFromProbe(x, SR, plan, { name: "Ice Lantern" });
    const check = fillInCheck(sources, { epochs: 25 });
    expect(check.rows.length).toBeGreaterThanOrEqual(3);
    expect(check.model).toBeLessThan(check.study);
    withShapeModel(study, sources, { epochs: 20 });
    const p = predictShape(study.shape, { pitch: 63, velocity: 90, t: 0.3, loudness: -3 });
    expect(p.harm).toHaveLength(40);
    const y = renderStudy(study, [{ t: 0, end: 0.6, n: 63, vel: 90 }], { sampleRate: SR });
    expect(y.every(Number.isFinite)).toBe(true);
    expect(Math.max(...y.map(Math.abs))).toBeGreaterThan(0.01);
  }, 60000);
  it("measures shape, not level", () => {
    expect(shapeError([0, -10, -20, -30], [5, -5, -15, -25])).toBe(0);
  });
});
