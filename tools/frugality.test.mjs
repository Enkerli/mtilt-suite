// SPDX-License-Identifier: CC0-1.0
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BUDGET, markdown, measure } from "./frugality.mjs";

describe("digital frugality", () => {
  const rows = measure();
  it("keeps every shipped model within the budget", () => {
    for (const r of rows.filter((x) => x.shipped)) expect(r.over, r.name).toEqual([]);
    expect(BUDGET.params).toBe(250_000);
  });
  it("says where each model learned from, how it trains and where it runs", () => {
    for (const r of rows) for (const k of ["learnedFrom", "training", "runsOn"]) expect(r[k], `${r.id} ${k}`).toBeTruthy();
  });
  it("FRUGALITY.md holds the table the models give today", () => {
    const doc = readFileSync(new URL("../docs/FRUGALITY.md", import.meta.url), "utf8");
    const table = doc.split("<!-- frugality:table -->")[1].split("<!-- /frugality:table -->")[0].trim();
    expect(table).toBe(markdown(rows));
  });
});
