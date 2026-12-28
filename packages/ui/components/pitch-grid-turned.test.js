// @vitest-environment happy-dom
// SPDX-License-Identifier: CC0-1.0
import { describe, expect, it } from "vitest";
import { createPitchGrid, layoutCells } from "./pitch-grid.js";

const EXQUIS = { layout: "exquis", rows: 11, cols: 6, baseMidi: 48 };

describe("a pitch grid turned on its side", () => {
  it("keeps every pad's pitch, with the bottom row at the left edge", () => {
    const up = layoutCells(EXQUIS), side = layoutCells({ ...EXQUIS, turned: true });
    expect(side.map((c) => c.midi)).toEqual(up.map((c) => c.midi));
    expect(Math.max(...side.map((c) => c.x))).toBeCloseTo(8.66);
    const lowest = side.find((c) => c.row === 10 && c.col === 0);
    expect([lowest.midi, lowest.x, lowest.y]).toEqual([48, 0, 0]);
  });

  it("turns the arrow keys with it", () => {
    document.body.innerHTML = "<div></div>";
    const g = createPitchGrid(document.body.firstChild, { ...EXQUIS, turned: true, onTap() {} });
    const at = () => document.activeElement.dataset.cell;
    const press = (key) => document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
    g.el.querySelector('[data-cell="10,0"]').focus();
    press("ArrowDown"); expect(at()).toBe("10,1");
    press("ArrowRight"); expect(at()).toBe("9,1");
    press("ArrowLeft"); press("ArrowUp"); expect(at()).toBe("10,0");
    g.destroy();
  });
});
