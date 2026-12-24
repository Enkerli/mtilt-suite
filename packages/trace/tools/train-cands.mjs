#!/usr/bin/env node
// SPDX-License-Identifier: CC0-1.0
/**
 * Trains the ensemble tracker's candidate judge (src/candmodel.js) on CC0 material with a known answer.
 *
 *   node packages/trace/tools/train-cands.mjs collect [--pieces 60] [--seed 1] [--part 0/1] [--skip-existing]
 *                                                    [--kinds sung,piano,saxes,chords-piano,chords-saxes]
 *   node packages/trace/tools/train-cands.mjs train [--hidden 16] [--epochs 30] [--out file.js]
 *
 * collect: takes pieces from the Mutopia Project's CC0 scores (`node tools/test-corpus.mjs fetch mutopia-cc0`),
 * those with three to five lines, leaving out every piece the evaluation (tools/poly-eval.mjs) uses; plays a
 * 12-second stretch of each sung by the synthetic choir, on VCSL's Steinway and on its saxophones, and its own
 * chords held one after another on both (block chords); runs the
 * ensemble tracker and writes, for every line's pitch at every other frame, its description and whether a
 * voice really sounds there (within 50 cents) to build/trace-cands/. train: a network with one hidden layer,
 * weighted so voices and strays count alike, a tenth of the pieces held out; writes src/models/cands.js.
 */
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync, appendFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { readScoreMidi, lines, excerpt, scoreChords } from "../src/scores.js";
import { fromScore } from "../src/bench.js";
import { trackEnsemble } from "../src/ensemble.js";
import { FEATURES, predict } from "../src/candmodel.js";
import { loadSampleSet, playSampled, findVcsl } from "../src/sampled.js";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../..");
const outDir = join(root, "build/trace-cands");
const EVAL = [/Tallis/i, /O_?Haupt|haupt/i, /BWV.?269|bwv269/i, /BWV.?347|bwv347/i, /SilverSwan|silver/i];
const SAX = { 3: ["tenorNV", "tenor", "saxello"], 4: ["tenorNV", "tenor", "saxello", "saxello"], 5: ["tenorNV", "tenor", "tenor", "saxello", "saxello"] };

/** Chords held one after another, as score lines (voice i = the i-th lowest note). */
function chordLines(chords, dur, gap) {
  return chords[0].map((_, v) => ({ name: `voice ${v + 1}`, notes: chords.map((c, i) => ({ t0: i * dur, t1: (i + 1) * dur - gap, midi: c[v] })) }));
}

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

function collect(args) {
  const opt = (n, d) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : d);
  const dir = join(root, "build/mutopia/mid");
  if (!existsSync(dir)) throw new Error("fetch the Mutopia scores first: node tools/test-corpus.mjs fetch mutopia-cc0");
  const [part, parts] = opt("part", "0/1").split("/").map(Number);
  const rand = rng(Number(opt("seed", 1)));
  const files = readdirSync(dir).filter((f) => f.endsWith(".mid") && !EVAL.some((r) => r.test(f))).sort();
  // shuffle, then keep pieces with 3 to 5 lines
  for (let i = files.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [files[i], files[j]] = [files[j], files[i]]; }
  const want = Number(opt("pieces", 60)), vcsl = findVcsl(), S = {};
  const kinds = opt("kinds", "sung,piano,saxes,chords-piano,chords-saxes").split(",");
  const skipExisting = args.includes("--skip-existing");
  const set = (n) => (S[n] ??= loadSampleSet(n, { vcsl, cacheDir: join(root, "build/trace-samples") }));
  mkdirSync(outDir, { recursive: true });
  let taken = 0;
  for (let fi = 0; fi < files.length && taken < want; fi++) {
    let ls;
    try { ls = lines(readScoreMidi(readFileSync(join(dir, files[fi])))); } catch { continue; }
    if (ls.length < 3 || ls.length > 5) continue;
    let end = 0; for (const l of ls) for (const n of l.notes) end = Math.max(end, n.t1);
    if (end < 14) continue;
    // each piece's own choices come from its own seed, so parallel parts walk the same list and split it
    const pr = rng(Number(opt("seed", 1)) * 7919 + fi);
    const from = Math.floor(pr() * Math.max(0, end - 13));
    const ex = excerpt(ls, from, 12);
    if (ex.some((l) => l.notes.length < 3)) continue;
    taken++;
    if (taken % parts !== part) continue;
    // the piece's own chords, held one after another (where every voice sounds): block chords, which moving
    // counterpoint alone never shows the judge
    const held = scoreChords(ex).filter((c) => c.midis.length === ex.length && c.t1 - c.t0 > 0.2).slice(0, 8).map((c) => c.midis);
    for (const kind of kinds) {
      if (kind !== "sung" && !vcsl) continue;
      const name = `${files[fi].replace(/\.mid$/, "")}.${kind}`;
      if (skipExisting && existsSync(join(outDir, `${name}.f32`))) continue;
      let e, voices = ex.length;
      if (kind.startsWith("chords-")) {
        if (held.length < 4) continue;
        const cl = chordLines(held, 1.2 + 0.4 * pr(), 0.05);
        e = kind === "chords-piano" ? playSampled(cl, [set("piano")], { seed: fi }) : playSampled(cl, SAX[ex.length].map(set), { seed: fi });
      } else e = kind === "sung" ? fromScore(ex, { seed: 61 + fi }) : kind === "piano" ? playSampled(ex, [set("piano")], { seed: fi }) : playSampled(ex, SAX[ex.length].map(set), { seed: fi });
      const col = [];
      const r = trackEnsemble(e.x, e.sampleRate, { voices, collect: col, model: false });
      const hop = r.voices[0].t[1];
      const rows = [];
      for (const c of col) {
        if (c.k % 2) continue;
        const t = c.k * hop, tr = e.truths.map((fn) => fn(t)).filter((x) => x > 0);
        const real = tr.some((x) => Math.abs(1200 * Math.log2(c.hz / x)) < 50) ? 1 : 0;
        rows.push(...c.f, real);
      }
      writeFileSync(join(outDir, `${name}.f32`), Buffer.from(Float32Array.from(rows).buffer));
      console.log(`${taken} ${name}: ${rows.length / (FEATURES + 1)} rows`);
    }
  }
}

function train(args) {
  const opt = (n, d) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : d);
  const H = Number(opt("hidden", 16)), epochs = Number(opt("epochs", 30)), lr = Number(opt("lr", 0.003));
  const files = readdirSync(outDir).filter((f) => f.endsWith(".f32")).sort();
  const rand = rng(7);
  const Xtr = [], Ytr = [], Xte = [], Yte = [], F = FEATURES;
  // hold out whole pieces (all three renderings of a piece together)
  const pieces = [...new Set(files.map((f) => f.replace(/\.[a-z-]+\.f32$/, "")))];
  const test = new Set(pieces.filter(() => rand() < 0.1));
  for (const f of files) {
    const b = readFileSync(join(outDir, f)), a = new Float32Array(b.buffer, b.byteOffset, b.byteLength / 4);
    const into = test.has(f.replace(/\.[a-z-]+\.f32$/, "")) ? [Xte, Yte] : [Xtr, Ytr];
    for (let i = 0; i + F < a.length; i += F + 1) { into[0].push(a.slice(i, i + F)); into[1].push(a[i + F]); }
  }
  const N = Xtr.length, mu = new Float64Array(F), sd = new Float64Array(F);
  for (const x of Xtr) for (let i = 0; i < F; i++) mu[i] += x[i] / N;
  for (const x of Xtr) for (let i = 0; i < F; i++) sd[i] += (x[i] - mu[i]) ** 2 / N;
  for (let i = 0; i < F; i++) sd[i] = Math.sqrt(sd[i]) || 1;
  const pos = Ytr.reduce((s, y) => s + y, 0), wPos = N / (2 * pos), wNeg = N / (2 * (N - pos));
  const net = { mu: Array.from(mu), sd: Array.from(sd), w1: Array.from({ length: H * F }, () => (rand() - 0.5) * 0.3), b1: new Array(H).fill(0), w2: Array.from({ length: H }, () => (rand() - 0.5) * 0.3), b2: 0 };
  const P = H * F + H + H + 1, m = new Float64Array(P), v = new Float64Array(P), g = new Float64Array(P);
  const params = () => [...net.w1, ...net.b1, ...net.w2, net.b2];
  const setParams = (p) => { let q = 0; for (let i = 0; i < H * F; i++) net.w1[i] = p[q++]; for (let i = 0; i < H; i++) net.b1[i] = p[q++]; for (let i = 0; i < H; i++) net.w2[i] = p[q++]; net.b2 = p[q++]; };
  const order = Array.from({ length: N }, (_, i) => i), B = 256, xs = new Float64Array(F), a = new Float64Array(H), th = new Float64Array(H);
  let p = params(), step = 0;
  const evalSet = (X, Y) => { let ll = 0, ok = 0, tp = 0, fp = 0, fn = 0; for (let i = 0; i < X.length; i++) { const q = Math.min(1 - 1e-6, Math.max(1e-6, predict(net, X[i]))); ll -= Y[i] ? Math.log(q) : Math.log(1 - q); const yhat = q > 0.5 ? 1 : 0; if (yhat === Y[i]) ok++; if (yhat && Y[i]) tp++; if (yhat && !Y[i]) fp++; if (!yhat && Y[i]) fn++; } return { ll: ll / X.length, acc: ok / X.length, prec: tp / (tp + fp), rec: tp / (tp + fn) }; };
  console.log(`train ${N} (voices ${(100 * pos / N).toFixed(0)}%), held out ${Xte.length} from ${test.size} pieces`);
  for (let ep = 0; ep < epochs; ep++) {
    for (let i = N - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    for (let s = 0; s < N; s += B) {
      g.fill(0);
      const end = Math.min(N, s + B);
      for (let r = s; r < end; r++) {
        const x = Xtr[order[r]], y = Ytr[order[r]], w = y ? wPos : wNeg;
        for (let i = 0; i < F; i++) xs[i] = (x[i] - mu[i]) / sd[i];
        let z = net.b2;
        for (let h = 0; h < H; h++) { let t = net.b1[h]; for (let i = 0; i < F; i++) t += net.w1[h * F + i] * xs[i]; a[h] = t; th[h] = Math.tanh(t); z += net.w2[h] * th[h]; }
        const q = 1 / (1 + Math.exp(-z)), dz = w * (q - y);
        for (let h = 0; h < H; h++) {
          g[H * F + H + h] += dz * th[h];
          const da = dz * net.w2[h] * (1 - th[h] * th[h]);
          g[H * F + h] += da;
          for (let i = 0; i < F; i++) g[h * F + i] += da * xs[i];
        }
        g[P - 1] += dz;
      }
      step++;
      const n = end - s;
      for (let i = 0; i < P; i++) { const gi = g[i] / n + (i < H * F ? 1e-4 * p[i] : 0); m[i] = 0.9 * m[i] + 0.1 * gi; v[i] = 0.999 * v[i] + 0.001 * gi * gi; p[i] -= (lr * (m[i] / (1 - 0.9 ** step))) / (Math.sqrt(v[i] / (1 - 0.999 ** step)) + 1e-8); }
      setParams(p);
    }
    if (ep % 5 === 4 || ep === epochs - 1) { const te = evalSet(Xte, Yte); console.log(`epoch ${ep + 1}: held out accuracy ${(100 * te.acc).toFixed(1)}%, precision ${(100 * te.prec).toFixed(1)}%, recall ${(100 * te.rec).toFixed(1)}%`); }
  }
  const round = (a) => a.map((x) => +x.toFixed(5));
  const out = { features: F, hidden: H, trainedOn: `${pieces.length - test.size} CC0 Mutopia pieces × sung, Steinway, saxophones`, date: new Date().toISOString().slice(0, 10), mu: round(net.mu), sd: round(net.sd), w1: round(net.w1), b1: round(net.b1), w2: round(net.w2), b2: +net.b2.toFixed(5) };
  const outFile = opt("out", join(here, "../src/models/cands.js"));
  writeFileSync(outFile, `// SPDX-License-Identifier: CC0-1.0\n// The ensemble tracker's candidate judge, written by tools/train-cands.mjs. Trained only on CC0 material.\nexport default ${JSON.stringify(out)};\n`);
  console.log(`wrote ${outFile}`);
}

const [cmd, ...rest] = process.argv.slice(2);
if (cmd === "collect") collect(rest);
else if (cmd === "train") train(rest);
else console.log("usage: train-cands.mjs collect|train");
