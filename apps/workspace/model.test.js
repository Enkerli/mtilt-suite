import { describe, it, expect } from "vitest";
import { groupParams, paramSet, commandInvoke, formatValue } from "./model.js";

const cutoff = { id: "filter-cutoff", label: "Filter Cutoff", unit: "hz", min: 20, max: 20000, default: 1128, step: 10, scale: "log" };
const morph = { id: "morph", label: "Morph", unit: "ratio", min: 0, max: 1, default: 0, step: 0.001 };

describe("groups of settings", () => {
  const p = (label) => ({ label });
  it("puts three or more that begin alike together, and the rest under Main, in the manifest's order", () => {
    const groups = groupParams(["Morph", "Vowel", "Vowel Front", "Filter Cutoff", "Vowel Round", "Filter Resonance"].map(p));
    expect(groups.map((g) => [g.title, g.params.map((x) => x.label)])).toEqual([
      ["Main", ["Morph", "Filter Cutoff", "Filter Resonance"]], ["Vowel", ["Vowel", "Vowel Front", "Vowel Round"]]]);
  });
});

describe("message builders", () => {
  it("paramSet targets the app with a set message", () => {
    const m = paramSet("external", "vane", "morph", 0.7);
    expect(m.type).toBe("param");
    expect(m.to).toBe("vane");
    expect(m.body).toMatchObject({ mode: "set", id: "morph", value: 0.7 });
  });
  it("commandInvoke carries named args", () => {
    const m = commandInvoke("external", "serpe", "mutate", { amount: 0.3 });
    expect(m.type).toBe("command");
    expect(m.body).toMatchObject({ name: "mutate", args: { amount: 0.3 } });
  });
});

describe("formatValue", () => {
  it("formats by unit", () => {
    expect(formatValue(cutoff, 2500)).toBe("2.50 kHz");
    expect(formatValue({ unit: "cents" }, 12)).toBe("+12 ¢");
    expect(formatValue({ unit: "count" }, 16)).toBe("16");
    expect(formatValue(morph, 0.5)).toBe("0.500");
  });
});
