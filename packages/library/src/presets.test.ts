import { describe, expect, it } from "vitest";
import {
  validateEnvelope, applyChanges, makeChange,
  wrapPresetItem, presetView, presetViews, latestVersions, isPresetItem, presetPayload,
  presetFactsLine, starWeight, wrapPresetSet, isPresetSet, presetSetMembers,
  FAVOURITE_TAG, PRESET_FACETS, RATING_MAX,
} from "./index.js";

const vane = (over = {}) => wrapPresetItem({
  piece: "vane", format: "vane-preset", title: "Breathy alto",
  text: "<VANE_STATE presetName=\"Breathy alto\"/>", mediaType: "application/xml",
  facets: { engine: "windcore", playedBy: "breath", voices: "mono", tuning: "12-TET", controller: "diosynth" },
  savedAt: "2026-12-24T10:00:00Z", ...over,
});

describe("preset items", () => {
  it("wraps a piece's file verbatim as a valid preset item", () => {
    const it0 = vane();
    expect(validateEnvelope(it0)).toEqual({ ok: true, errors: [] });
    expect(it0.kind).toBe("preset");
    expect(it0.app).toBe("vane");
    expect(it0.facets).toMatchObject({ piece: "vane", presetId: it0.id, engine: "windcore", playedBy: "breath" });
    expect(presetPayload(it0)).toEqual({ text: "<VANE_STATE presetName=\"Breathy alto\"/>" });
    expect(it0.provenance.license).toBe("CC0-1.0");
  });

  it("carries a JSON preset as it is, from the December pieces too", () => {
    const m = wrapPresetItem({ piece: "menagerie", format: "menagerie-preset", title: "Glass", payload: { format: "menagerie-preset", engine: "fm" }, facets: { engine: "fm", route: "open" } });
    expect(validateEnvelope(m).ok).toBe(true);
    expect(presetPayload(m)).toEqual({ json: { format: "menagerie-preset", engine: "fm" } });
    for (const piece of ["cushion", "trace", "flue", "clair"] as const)
      expect(validateEnvelope(wrapPresetItem({ piece, format: "x", title: "t", text: "" })).ok).toBe(true);
  });

  it("makes a private preset local only and unlicensed, whatever was asked", () => {
    const p = vane({ facets: { route: "private" }, license: "CC0-1.0" });
    expect(p.facets?.localOnly).toBe(true);
    expect(p.provenance.license).toBe("NOASSERTION");
  });

  it("needs exactly one of text or payload", () => {
    expect(() => wrapPresetItem({ piece: "vane", format: "f", title: "t" })).toThrow();
    expect(() => wrapPresetItem({ piece: "vane", format: "f", title: "t", text: "", payload: {} })).toThrow();
  });

  it("drops empty facts and keeps a version chain", () => {
    const first = vane({ facets: { engine: "windcore", controller: "" } });
    expect(first.facets).not.toHaveProperty("controller");
    const second = vane({ presetId: first.id, previous: first.id, savedAt: "2026-12-24T11:00:00Z" });
    expect(second.facets?.presetId).toBe(first.id);
    expect(second.provenance.derivedFrom).toEqual([{ id: first.id, role: "earlier-version" }]);
  });

  it("reads old Menagerie filings as presets, and nothing else filed as patch", () => {
    expect(isPresetItem({ kind: "preset", format: "anything" })).toBe(true);
    expect(isPresetItem({ kind: "patch", format: "menagerie-preset" })).toBe(true);
    expect(isPresetItem({ kind: "patch", format: "proggenie-patch" })).toBe(false);
    expect(isPresetItem(null)).toBe(false);
  });
});

describe("presets for a browser", () => {
  it("applies the musicker's rating, tags and favourite from change records", () => {
    const p = vane({ id: "p-0001-aaaa" });
    const changes = [
      { file: "a.json", change: makeChange([p.id], { rating: 4, addTags: ["Airy", FAVOURITE_TAG] }, { app: "take-player", at: "2026-12-24T12:00:00.000Z" }) },
    ];
    const [now] = applyChanges([p], changes);
    const v = presetView(now);
    expect(v.rating).toBe(4);
    expect(v.favourite).toBe(true);
    expect(v.tags).toEqual(["Airy"]);
    expect(v.piece).toBe("vane");
  });

  it("shows the newest version of each preset, keeping judgements made on earlier ones", () => {
    const a1 = { ...presetView(vane({ id: "a1-000000", presetId: "A", savedAt: "2026-12-20T10:00:00Z" })), rating: 5, favourite: true };
    const a2 = presetView(vane({ id: "a2-000000", presetId: "A", savedAt: "2026-12-22T10:00:00Z" }));
    const b1 = presetView(vane({ id: "b1-000000", presetId: "B", savedAt: "2026-12-21T10:00:00Z" }));
    const out = latestVersions([a1, b1, a2]);
    expect(out.map((v) => v.id)).toEqual(["a2-000000", "b1-000000"]);
    expect(out[0]).toMatchObject({ versions: 2, rating: 5, favourite: true });
  });

  it("keeps only presets from a mixed listing", () => {
    const set = wrapPresetSet({ title: "Breathy", presetIds: ["A"], piece: "vane" });
    expect(presetViews([vane(), set]).length).toBe(1);
  });

  it("describes a preset in one line from its facts", () => {
    expect(presetFactsLine(presetView(vane()))).toBe("windcore · breath · mono · 12-TET · diosynth");
  });

  it("offers the preset facets in a set order, controlled where the spec says", () => {
    expect(PRESET_FACETS.map((f) => f.key)).toEqual(["piece", "playedBy", "voices", "engine", "role", "controller", "tuning", "route", "made"]);
    expect(PRESET_FACETS.find((f) => f.key === "playedBy")?.values).toContain("breath");
  });
});

describe("one rating", () => {
  it("weighs stars the same way everywhere", () => {
    expect(RATING_MAX).toBe(5);
    expect(starWeight(undefined)).toBe(1);
    expect(starWeight(0)).toBe(1);
    expect(starWeight(3)).toBeCloseTo(1, 6);
    expect(starWeight(1)).toBeCloseTo(0.192, 3);
    expect(starWeight(5)).toBeCloseTo(2.152, 3);
    expect(starWeight(9)).toBe(starWeight(5));
  });
});

describe("sets", () => {
  it("is an ordered collection item of preset ids", () => {
    const s = wrapPresetSet({ title: "Breathy", presetIds: ["A", "C", "B"], piece: "vane" });
    expect(validateEnvelope(s).ok).toBe(true);
    expect(isPresetSet(s)).toBe(true);
    expect(presetSetMembers(s)).toEqual(["A", "C", "B"]);
    expect(s.facets).toMatchObject({ presets: 3, set: true });
  });
});
