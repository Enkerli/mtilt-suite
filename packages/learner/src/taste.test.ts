import { describe, expect, it } from "vitest";
import { TASTES, tasteOf } from "./taste.js";
import { AXES, transferScore } from "./axes.js";

describe("tastes and textures on the shared axes", () => {
  it("names each in English and French, with a place on every axis", () => {
    expect(TASTES).toHaveLength(8);
    expect(tasteOf("Sucré")!.id).toBe("sweet");
    expect(tasteOf("onctueux")!.id).toBe("creamy");
    expect(tasteOf("cheesy")).toBeNull();
    for (const t of TASTES) for (const { id } of AXES) expect(Math.abs(t.prior[id])).toBeLessThanOrEqual(1);
  });

  it("puts sweet toward bright and smooth, and bitter toward dark and heavy", () => {
    const brightSmooth = { bright: 0.9, rough: 0.1, heavy: 0.5, tense: 0.5, onward: 0.5 };
    const darkHeavy = { bright: 0.1, rough: 0.6, heavy: 0.9, tense: 0.5, onward: 0.5 };
    expect(transferScore(tasteOf("sweet")!.prior, brightSmooth)).toBeGreaterThan(transferScore(tasteOf("sweet")!.prior, darkHeavy));
    expect(transferScore(tasteOf("bitter")!.prior, darkHeavy)).toBeGreaterThan(transferScore(tasteOf("bitter")!.prior, brightSmooth));
  });
});
