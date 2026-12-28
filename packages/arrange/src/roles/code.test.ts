import { describe, expect, it } from "vitest";
import { ROLE_LIBRARY } from "./library.js";
import { CODE_TARGETS, noemiLine, roleAsCode, ruleOf } from "./code.js";
import { realizeRole } from "./realize.js";
import type { RoleSpec } from "./schema.js";

const TPB = 480;
const C = { symbol: "C", rootPc: 0, pcs: [0, 4, 7] };
const byId = (id: string) => ROLE_LIBRARY.find((r) => r.id === id)! as RoleSpec;
const mine = (r: Partial<RoleSpec>): RoleSpec => ({ schemaVersion: 1, id: "mine", name: "Mine", ...r } as RoleSpec);

/** Two bars of C, one voiced note in each: what Consort's engine plays in the role. */
function engine(spec: RoleSpec) {
  const frames = [0, 1].map((b) => ({ start: b * 4 * TPB, end: (b + 1) * 4 * TPB, chord: C }));
  const voiced = [0, 1].map((b) => ({ startTick: b * 4 * TPB, durationTicks: 4 * TPB, pitch: 48, velocity: 90 }));
  return realizeRole(spec, voiced, { frames: frames as never, part: { range: [28, 60], comfortable: [36, 55] }, lead: voiced, ticksPerBeat: TPB, beatsPerBar: 4 });
}

const RULES: RoleSpec[] = [
  byId("funky"),
  byId("comping"),
  mine({ rhythm: { kind: "pattern", upi: "E(3,8)", cycleBeats: 4 }, duration: { kind: "gate", fraction: 0.5 }, pitch: { kind: "degrees", cycle: ["R"] } }),
  mine({ rhythm: { kind: "pattern", upi: "E(5,8)", cycleBeats: 2, phase: 1 }, duration: { kind: "beats", beats: 0.25 }, pitch: { kind: "degrees", cycle: ["R", "3", "5", "8"] } }),
  mine({ rhythm: { kind: "beats", every: 0.5 }, duration: { kind: "untilNext" }, pitch: { kind: "degrees", cycle: ["R", "3", "5", "♭7"] } }),
];

describe("the rule form", () => {
  it("reads the funky bass as the study does: four attacks per two beats, the degrees taking turns over the chord", () => {
    const r = ruleOf(byId("funky"));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.cell.attacks.map((a) => a.beat)).toEqual([0, 0.75, 1.25, 1.5, 2, 2.75, 3.25, 3.5]);
    expect(r.cell.attacks.map((a) => a.degree)).toEqual(["R", "R", "♭7", "8", "R", "R", "♭7", "8"]);
    expect(r.cell.attacks.slice(0, 4).map((a) => a.length)).toEqual([0.375, 0.25, 0.125, 0.25]);
    expect(r.cell.offsets).toEqual([0, 0, 10, 12]);
  });

  it("plays what Consort plays in the first bar: the same onsets, lengths and pitch classes", () => {
    for (const spec of RULES) {
      const r = ruleOf(spec);
      expect(r.ok, spec.id).toBe(true);
      if (!r.ok) continue;
      const bar = engine(spec).filter((n) => n.startTick < 4 * TPB);
      expect(bar.map((n) => n.startTick), JSON.stringify(spec.rhythm)).toEqual(r.cell.attacks.map((a) => Math.round(a.beat * TPB)));
      expect(bar.map((n) => n.durationTicks), JSON.stringify(spec.duration)).toEqual(r.cell.attacks.map((a) => Math.round(a.length * TPB)));
      expect(bar.map((n) => n.pitch % 12), JSON.stringify(spec.pitch)).toEqual(r.cell.attacks.map((a) => a.offset % 12));
    }
  });

  it("says why a role that listens to the melody, the voicing or the next chord has no rule form", () => {
    for (const id of ["held", "pulse", "walking", "tamdilam", "unison", "ethiopiques"]) {
      const r = ruleOf(byId(id));
      expect(r.ok, id).toBe(false);
      if (!r.ok) expect(r.why.length, id).toBeGreaterThan(20);
    }
  });

  it("matches the study's Noemi line for the funky bass, twice over a four-beat cell", () => {
    const text = roleAsCode(byId("funky"), "noemi").text;
    const study = "36@3 ~@3 36@2 ~@2 46 ~ 48@2 ~@2";
    expect(text).toContain(`${study} ${study}`);
  });
});

describe("every target, every role", () => {
  const notes = [
    { startTick: 0, durationTicks: 240, pitch: 36, velocity: 90 },
    { startTick: 480, durationTicks: 960, pitch: 43, velocity: 80 },
    { startTick: 1920, durationTicks: 480, pitch: 41, velocity: 85 },
  ];
  for (const t of CODE_TARGETS) {
    it(`${t.name}: a rule when it can be one, the notes otherwise, never undefined`, () => {
      for (const role of [...ROLE_LIBRARY, ...RULES] as RoleSpec[]) {
        const asked = roleAsCode(role, t.id, { notes, tune: "a test", chords: "C | F" });
        expect(asked.form, role.id).toBe(ruleOf(role).ok ? "rule" : "notes");
        expect(asked.text, role.id).not.toMatch(/undefined|NaN|\[object/);
        const plain = roleAsCode(role, t.id, { form: "notes", notes });
        expect(plain.form).toBe("notes");
        expect(plain.text).toContain(t.id === "pd" ? "600 43 80 1200" : "43");
      }
    });
  }
});

describe("the Pd patch", () => {
  it("connects only boxes that exist, with the notes in the text define", () => {
    for (const form of ["rule", "notes"] as const) {
      const text = roleAsCode(byId("funky"), "pd", { form, notes: [{ startTick: 0, durationTicks: 240, pitch: 36 }] }).text;
      const lines = text.trim().split("\n");
      expect(lines[0]).toMatch(/^#N canvas/);
      const boxes = lines.filter((l) => /^#X (obj|msg|text|floatatom)/.test(l));
      const define = lines.findIndex((l) => l.includes("text define -k"));
      expect(lines[define + 1]).toMatch(/^#A set .* \\;;$/);
      for (const l of lines.filter((x) => x.startsWith("#X connect"))) {
        const [a, , b] = l.replace(/;$/, "").split(" ").slice(2).map(Number);
        expect(a).toBeLessThan(boxes.length);
        expect(b).toBeLessThan(boxes.length);
        expect(boxes[a!]).not.toMatch(/^#X text/);
        expect(boxes[b!]).not.toMatch(/^#X text/);
      }
      // No unescaped comma or semicolon inside a box, which would split it.
      for (const l of boxes) expect(l.slice(0, -1).replace(/\\[,;$]/g, "")).not.toMatch(/[,;]/);
    }
  });
});

describe("Noemi lines", () => {
  it("adds up to the cycle, rests included", () => {
    const line = noemiLine([{ start: 0, len: 120, pitch: 36 }, { start: 480, len: 480, pitch: 43 }], 1920);
    expect(line).toBe("36 ~@3 43@4 ~@8");
  });
});
