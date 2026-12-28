// SPDX-License-Identifier: CC0-1.0
// swoop_layout.h (the firmwares' layout) against packages/swoop's: the same operations give the same order, hidden
// lanes, device rows, stops and packed order. Needs a C compiler; skipped without one.
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as S from "../src/index.js";

const here = import.meta.dirname;
const cc = (() => { for (const c of [process.env.CC, "cc", "gcc", "clang"].filter(Boolean)) { try { execFileSync(c, ["--version"], { stdio: "ignore" }); return c; } catch {} } return null; })();
const STOP = { guides: 0, chord: 1, penta: 2, tensions: 3, next: 4 };

function js(ops) {
  let l = S.DEFAULT_LAYOUT;
  return ops.map((op) => {
    const [name, a, b] = op.split(":");
    if (name === "focus") l = S.focusLane(l, +a);
    else if (name === "toggle") l = S.toggleLane(l, +a);
    else if (name === "swap") l = S.swapLanes(l, +a, +b);
    else if (name === "move") l = S.moveLane(l, +a, +b);
    else if (name === "all") l = S.showAll(l);
    else if (name === "unpack") l = S.unpackLayout(+a, +b);
    const x = S.layout(l), p = S.packLayout(x);
    return `${x.order.join("")} ${p.hidden} | ${S.rowsFor(x, 3).join(" ")} | ${S.stopsFor(x).map((s) => STOP[s]).join(" ")} | ${p.order}`;
  });
}

describe.skipIf(!cc)("swoop_layout.h", () => {
  const bin = join(mkdtempSync(join(tmpdir(), "swoop-layout-")), "layout");
  execFileSync(cc, ["-std=c99", "-Wall", "-Wextra", "-Werror", join(here, "test/layout.c"), "-o", bin]);
  const c = (ops) => execFileSync(bin, ops, { encoding: "utf8" }).trim().split("\n").map((s) => s.replace(/ +/g, " ").replace(/\| \|/g, "| |"));
  const norm = (lines) => lines.map((s) => s.replace(/ +/g, " "));
  for (const ops of [
    ["all"],
    ["focus:2", "focus:2", "focus:0", "toggle:1", "toggle:3"],
    ["swap:0:2", "toggle:0", "toggle:1", "toggle:2", "toggle:3"],
    ["swap:3:0", "focus:1", "swap:1:3", "all"],
    ["toggle:0", "toggle:1", "toggle:2", "focus:3"],
    ["unpack:57:4", "unpack:0:15", "unpack:228:9", "unpack:255:0"],
    ["move:2:-1", "move:0:-1", "toggle:1", "move:3:-1", "move:3:-1", "move:0:1", "move:0:5"],
  ]) {
    it(`agrees with the page's model: ${ops.join(" ")}`, () => {
      expect(norm(c(ops))).toEqual(norm(js(ops)));
    });
  }
});
