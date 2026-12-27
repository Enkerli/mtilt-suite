// Fingerings.hpp against the app's synthesizeFingerings (no handprints): every chord of the app's picker on every
// root, both hands, several base notes, and seeded random pitch-class sets of 1 to 7 (past five fingers), all
// suggestions compared pad for pad and score for score. runCheck(bin, synthesizeFingerings, chordPcs) returns
// { bad, report, summary }.
import { execFileSync } from "node:child_process";

function mulberry32(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function runCheck(bin, synthesizeFingerings, chordPcs) {
  const cases = [];
  for (const base of [48, 36, 41, 47, 60, 53])
    for (const hand of ["right", "left"])
      for (const pcs of chordPcs) cases.push({ base, hand, max: 10, pcs });
  const rand = mulberry32(203);
  for (let i = 0; i < 600; i++) {
    const n = 1 + Math.floor(rand() * 7);
    const pcs = [];
    for (let k = 0; k < n; k++) pcs.push(Math.floor(rand() * 12));   // repeats too
    cases.push({ base: 30 + Math.floor(rand() * 40), hand: rand() < 0.5 ? "left" : "right", max: rand() < 0.3 ? 1000 : 10, pcs });
  }
  const input = cases.map((c) => `${c.base} ${c.hand === "left" ? "L" : "R"} ${c.max} ${c.pcs.join(" ")}`).join("\n") + "\n";
  const lines = execFileSync(bin, { input, maxBuffer: 1 << 28 }).toString().split("\n");
  let bad = 0, suggestions = 0;
  const report = [];
  cases.forEach((c, i) => {
    const js = synthesizeFingerings(c.pcs, [], c.base, c.hand, c.max);
    const want = js.map((f) => [String(f.score), ...f.positions.map((p) => `${p.row},${p.col},${p.finger},${p.midiNote}`)].join(" ")).join(" ; ");
    const got = (lines[i] ?? "").split(" ; ").map((s) => { const [score, ...rest] = s.split(" "); return [String(Number(score)), ...rest].join(" "); }).join(" ; ");
    suggestions += js.length;
    if (want !== (lines[i] === "" ? "" : got)) {
      bad++;
      if (report.length < 8) report.push(`${c.base} ${c.hand} [${c.pcs}]:\n  js  ${want}\n  c++ ${lines[i]}`);
    }
  });
  return { bad, report, summary: `${cases.length} cases, ${suggestions} suggestions, ${bad} mismatched` };
}
