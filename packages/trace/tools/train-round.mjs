#!/usr/bin/env node
// SPDX-License-Identifier: CC0-1.0
/**
 * One training round for the ensemble tracker's candidate judge, start to finish, on any machine with Node
 * and git (no cloud service, no GPU). Safe to run from cron.
 *
 *   node packages/trace/tools/train-round.mjs [--pieces 40] [--jobs 3] [--epochs 15] [--commit] [--push]
 *
 * 1. Makes sure the material is here: the Mutopia Project's CC0 scores (tools/test-corpus.mjs) and the CC0
 *    VCSL notes it plays them on (a sparse clone into build/vcsl, only the folders used).
 * 2. Plays `--pieces` more CC0 pieces, not yet played, in five ways (sung, Steinway, saxophones, and their
 *    held chords on both), `--jobs` at a time, adding to build/trace-cands/. Each round takes other pieces.
 * 3. Trains a new judge on everything gathered so far (build/trace-rounds/<round>/cands.js).
 * 4. Scores it on the evaluation's 20 pieces (tools/poly-eval.mjs) beside the scores in eval/poly-scores.json.
 * 5. Keeps it only if it does better: the mean of within 50 cents, within 10, chord names and voicings rises,
 *    and within 50 cents doesn't fall. Then it replaces src/models/cands.js and the recorded scores;
 *    `--commit` commits that (on the branch checked out), `--push` pushes it too.
 *
 * Every round, kept or not, adds a line to build/trace-rounds/rounds.jsonl and writes report.md in its
 * folder. Exit code: 0 kept, 3 not better (nothing changed), 1 something failed.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync, appendFileSync, copyFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync, spawn } from "node:child_process";
import { SAMPLE_SETS } from "../src/sampled.js";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../..");
const args = process.argv.slice(2);
const opt = (n, d) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : d);
const has = (n) => args.includes(`--${n}`);
const node = process.execPath;
const round = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const dir = join(root, "build/trace-rounds", round);
mkdirSync(dir, { recursive: true });
const log = (s) => { const line = `[${new Date().toISOString().slice(11, 19)}] ${s}`; console.log(line); appendFileSync(join(dir, "log.txt"), line + "\n"); };
const run = (cmd, a, o = {}) => execFileSync(cmd, a, { cwd: root, stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 26, ...o }).toString();

function ensureMaterial() {
  if (!existsSync(join(root, "build/mutopia/mid"))) { log("fetching the Mutopia CC0 scores"); run(node, ["tools/test-corpus.mjs", "fetch", "mutopia-cc0"]); }
  const vcslEnv = process.env.VCSL_DIR, vdir = vcslEnv || join(root, "build/vcsl");
  const folders = [...new Set(Object.values(SAMPLE_SETS).map((s) => s.dir))];
  if (!existsSync(join(vdir, ".git")) && !vcslEnv) {
    log("cloning VCSL (CC0), only the folders used");
    run("git", ["clone", "-q", "--depth", "1", "--filter=blob:none", "--no-checkout", "https://github.com/sgossner/VCSL", vdir]);
  }
  if (existsSync(join(vdir, ".git"))) {
    const missing = folders.filter((f) => !existsSync(join(vdir, f)));
    if (missing.length) {
      log(`checking out ${missing.length} VCSL folders`);
      const cur = run("git", ["-C", vdir, "sparse-checkout", "list"]).split("\n").filter(Boolean);
      run("git", ["-C", vdir, "sparse-checkout", "set", "--no-cone", "/LICENSE*", ...new Set([...cur, ...folders.map((f) => `/${f}/`)])]);
      run("git", ["-C", vdir, "checkout", "-q"]);
    }
  }
  return vdir;
}

function collect(vcsl, pieces, jobs) {
  const before = existsSync(join(root, "build/trace-cands")) ? readdirSync(join(root, "build/trace-cands")).length : 0;
  const seed = String(Math.floor(Date.now() / 1000) % 1e6);
  log(`playing ${pieces} more CC0 pieces, ${jobs} at a time (seed ${seed})`);
  const env = { ...process.env, VCSL_DIR: vcsl };
  return Promise.all(Array.from({ length: jobs }, (_, p) => new Promise((ok, fail) => {
    const ch = spawn(node, [join(here, "train-cands.mjs"), "collect", "--pieces", String(pieces), "--part", `${p}/${jobs}`, "--seed", seed, "--skip-existing"], { cwd: root, env, stdio: ["ignore", "pipe", "inherit"] });
    ch.stdout.on("data", (d) => appendFileSync(join(dir, `collect-${p}.txt`), d));
    ch.on("exit", (c) => (c === 0 ? ok() : fail(new Error(`collect part ${p} exited ${c}`))));
  }))).then(() => {
    const after = readdirSync(join(root, "build/trace-cands")).length;
    log(`gathered ${after - before} new recordings (${after} in all)`);
    return after - before;
  });
}

const score = (s) => (s.in50 + s.in10 + s.names + s.voicings) / 4;

async function main() {
  const t0 = Date.now();
  const vcsl = ensureMaterial();
  const added = await collect(vcsl, Number(opt("pieces", 40)), Number(opt("jobs", 3)));
  log("training a new judge on everything gathered");
  const trainOut = run(node, [join(here, "train-cands.mjs"), "train", "--epochs", opt("epochs", "15"), "--out", join(dir, "cands.js")]);
  writeFileSync(join(dir, "train.txt"), trainOut);
  const acc = trainOut.match(/held out accuracy ([\d.]+)%/g)?.at(-1) ?? "";
  log(`trained: ${acc}`);
  log("scoring it on the 20 evaluation pieces");
  run(node, [join(here, "poly-eval.mjs"), "--model", join(dir, "cands.js"), "--json", join(dir, "eval.json")], { env: { ...process.env, VCSL_DIR: vcsl } });
  const cand = JSON.parse(readFileSync(join(dir, "eval.json"), "utf8")).summary;
  const cur = JSON.parse(readFileSync(join(here, "../eval/poly-scores.json"), "utf8")).summary;
  const kept = score(cand) > score(cur) + 0.002 && cand.in50 >= cur.in50 - 0.002;
  const pct = (v) => `${(100 * v).toFixed(1)}%`;
  const line = (s) => `within 50 ${pct(s.in50)}, within 10 ${pct(s.in10)}, chord names ${pct(s.names)}, voicings ${pct(s.voicings)}`;
  log(`current:   ${line(cur)}`);
  log(`candidate: ${line(cand)}`);
  let commit = "";
  if (kept) {
    log("better: keeping it");
    copyFileSync(join(dir, "cands.js"), join(here, "../src/models/cands.js"));
    // the scores just measured become the recorded ones (no second run)
    const ev = JSON.parse(readFileSync(join(dir, "eval.json"), "utf8"));
    let head = ""; try { head = run("git", ["rev-parse", "--short", "HEAD"]).trim(); } catch {}
    writeFileSync(join(here, "../eval/poly-scores.json"), JSON.stringify({ commit: head, date: new Date().toISOString().slice(0, 10), summary: ev.summary, results: ev.results }, null, 1) + "\n");
    appendFileSync(join(here, "../eval/history.jsonl"), JSON.stringify({ commit: head, date: new Date().toISOString(), note: `training round ${round}: ${added} new recordings`, ...ev.summary }) + "\n");
    if (has("commit") || has("push")) {
      run("git", ["add", "packages/trace/src/models/cands.js", "packages/trace/eval/poly-scores.json", "packages/trace/eval/history.jsonl"]);
      run("git", ["commit", "-q", "-m", `Trace: training round ${round}\n\n${line(cur)}\n→ ${line(cand)}`]);
      commit = run("git", ["rev-parse", "--short", "HEAD"]).trim();
      log(`committed ${commit}`);
      if (has("push")) { run("git", ["push", "-q"]); log("pushed"); }
    }
  } else log("not better: the judge in the repository stays");
  const rec = { round, kept, added, minutes: +((Date.now() - t0) / 60000).toFixed(1), current: cur, candidate: cand, commit };
  appendFileSync(join(root, "build/trace-rounds/rounds.jsonl"), JSON.stringify(rec) + "\n");
  writeFileSync(join(dir, "report.md"), `# Training round ${round}\n\n${kept ? "Kept" : "Not kept"} (${added} new recordings, ${rec.minutes} minutes; ${acc}).\n\n- Before: ${line(cur)}\n- This round: ${line(cand)}\n${commit ? `\nCommitted ${commit}.\n` : ""}`);
  process.exit(kept ? 0 : 3);
}

main().catch((e) => { log(`failed: ${e.message}`); process.exit(1); });
