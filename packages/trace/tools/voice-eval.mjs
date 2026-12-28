#!/usr/bin/env node
// SPDX-License-Identifier: CC0-1.0
/**
 * Trace on real singing whose pitch curve is known: the first test on voices that aren't synthetic.
 *
 *   node packages/trace/tools/voice-eval.mjs fetch [vocadito] [csd]   download and unzip (needs open internet: a Mac)
 *   node packages/trace/tools/voice-eval.mjs list                     what was found, per set
 *   node packages/trace/tools/voice-eval.mjs run [options]            score Trace, print Markdown
 *
 * run options:
 *   --set vocadito,csd-solo,csd-quartet   which tests (default: all three)
 *   --limit N        at most N recordings per test (quick look)
 *   --seconds S      quartets: the first S seconds of each piece (default 30; 0 = whole piece)
 *   --opts JSON      options for the mono tracker (track), over preset "voice"
 *   --pyin           also librosa's pYIN (tools/pyin.py; needs python3 with librosa and soundfile)
 *   --record [note]  write packages/trace/eval/voice-scores.json and add a line to eval/voice-history.jsonl
 *   --dir <folder>   where the data lives (default build/voice-data, never committed)
 *
 * The sets (licences from their Zenodo pages; nothing of either is committed, only the scores):
 * - vocadito (Bittner, Pasalo, Bosch, Meseguer-Brocal, Rubinstein, 2021), CC BY 4.0, 58.5 MB: 40 solo
 *   excerpts, 29 singers, seven languages, close-miked, with an f0 curve made in Tony (pYIN) and corrected by hand.
 * - Choral Singing Dataset (Cuesta, Gómez, Martorell, Loáiciga, 2018), CC BY-NC 4.0, 1.1 GB: three a cappella
 *   pieces sung by 16 singers (four per part), each on their own microphone, each with their own f0 curve. Each
 *   singer is a solo test (csd-solo, with the others faint on the microphone); one singer from each part mixed
 *   together is a real vocal quartet with a known curve per voice (csd-quartet).
 *
 * Scores are on the reference's own frames, as mir_eval does: Trace's curve is read at each reference time
 * (nearest frame for voiced or not, pitch interpolated between voiced frames). Per recording: voicing recall and
 * false alarms, raw pitch accuracy within 50, 10 and 5 cents (share of the reference's voiced frames), raw chroma
 * accuracy (octave errors forgiven), octave errors, and median and 95th-percentile error in cents where both sound.
 * Quartets add a multi-pitch score: at each moment, how many of the four sung pitches some traced voice holds,
 * whichever voice it is, so a voice handed the wrong line is told apart from a pitch never found.
 *
 * Both references come from pYIN, corrected by hand, so pYIN starts with an advantage over any other tracker:
 * read its column with that in mind.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, statSync, appendFileSync, createReadStream, mkdtempSync } from "node:fs";
import { join, dirname, resolve, basename, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { readWav, mixDown, writeWav } from "../src/wav.js";
import { track } from "../src/track.js";
import { trackEnsemble } from "../src/ensemble.js";

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, "../../..");

/** The two sets, as their Zenodo records give them. */
export const SETS = {
  vocadito: {
    title: "vocadito: solo vocals with f0, note and lyric annotations (v3)",
    licence: "CC BY 4.0",
    page: "https://zenodo.org/records/5578807",
    url: "https://zenodo.org/records/5578807/files/vocadito.zip?download=1",
    file: "vocadito.zip",
    md5: "dea40fd18f14d899643c4ba221b33a46",
    cite: "R. Bittner, K. Pasalo, J. J. Bosch, G. Meseguer-Brocal, D. Rubinstein, vocadito: A dataset of solo vocals with f0, note, and lyric annotations, 2021.",
  },
  csd: {
    title: "Choral Singing Dataset (v5)",
    licence: "CC BY-NC 4.0",
    page: "https://zenodo.org/records/2649950",
    url: "https://zenodo.org/records/2649950/files/ChoralSingingDataset.zip?download=1",
    file: "ChoralSingingDataset.zip",
    md5: "7a9643609a1c3902b5255d78dbba3303",
    cite: "H. Cuesta, E. Gómez, A. Martorell, F. Loáiciga, Analysis of intonation in unison choir singing, ICMPC 2018.",
  },
};

// ---------------------------------------------------------------------------------------------- reading the sets

/** Every file under a folder (skips dot-folders and macOS's __MACOSX). */
export function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (name.startsWith(".") || name === "__MACOSX") continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

/**
 * A reference f0 file: lines of time and hertz (comma, semicolon, tab or space between; a third column, such as
 * a confidence, is ignored). Lines that aren't numbers (a header) are skipped. Zero or less is silent; Dagstuhl-style
 * negative values (unvoiced, pitch kept) count as silent too.
 */
export function readF0(text) {
  const t = [], hz = [];
  for (const line of text.split(/\r?\n/)) {
    const c = line.trim().split(/[\s,;]+/);
    if (c.length < 2) continue;
    const a = Number(c[0]), b = Number(c[1]);
    if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
    t.push(a); hz.push(b > 0 ? b : 0);
  }
  return { t: Float64Array.from(t), hz: Float64Array.from(hz) };
}

const stem = (p) => basename(p).replace(/\.[^.]+$/, "");

/** vocadito: each `<name>_f0.csv` with the WAV of the same name beside it or anywhere in the set. */
export function findVocadito(dir) {
  const files = walk(dir);
  const wavs = new Map(files.filter((f) => /\.wav$/i.test(f)).map((f) => [stem(f).toLowerCase(), f]));
  const out = [];
  for (const f of files.filter((f) => /_f0\.(csv|txt)$/i.test(f))) {
    const id = stem(f).replace(/_f0$/i, "");
    const wav = wavs.get(id.toLowerCase());
    if (wav) out.push({ id, wav, f0: f });
  }
  return out.sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }));
}

const PART = /^(.*?)[_ -]?(soprano|alto|tenor|bass)[_ -]?(\d+)$/i;
export const PARTS = ["bass", "tenor", "alto", "soprano"]; // low to high, as Trace returns voices

/**
 * The Choral Singing Dataset: each singer's WAV (`<piece>_<part>_<n>.wav`) with the f0 file of the same name
 * (any of .csv, .f0, .txt; one in a folder named for f0 is preferred over a notes or score file of that name).
 */
export function findCsd(dir) {
  const files = walk(dir);
  const notesLike = (f) => /note|score|midi|onset/i.test(relative(dir, f));
  const f0Like = (f) => /f0|pitch|pyin/i.test(relative(dir, dirname(f))) || /f0/i.test(basename(f));
  const refs = new Map();
  for (const f of files.filter((f) => /\.(csv|f0|txt)$/i.test(f))) {
    const s = stem(f).replace(/[_-]?f0$/i, "").toLowerCase();
    if (!PART.test(s)) continue;
    const prev = refs.get(s);
    const rank = (g) => (f0Like(g) ? 2 : 0) - (notesLike(g) ? 1 : 0);
    if (!prev || rank(f) > rank(prev)) refs.set(s, f);
  }
  const singers = [];
  for (const w of files.filter((f) => /\.wav$/i.test(f))) {
    const m = stem(w).match(PART);
    if (!m) continue;
    const f0 = refs.get(stem(w).toLowerCase());
    if (f0 && !notesLikeOnly(f0)) singers.push({ id: stem(w), piece: m[1].replace(/[_ -]+$/, ""), part: m[2].toLowerCase(), n: Number(m[3]), wav: w, f0 });
  }
  function notesLikeOnly(f) { return notesLike(f) && !f0Like(f); }
  return singers.sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }));
}

/** Quartets: per piece, singer n of each part, for every n all four parts have. */
export function quartets(singers) {
  const byPiece = new Map();
  for (const s of singers) {
    if (!byPiece.has(s.piece)) byPiece.set(s.piece, []);
    byPiece.get(s.piece).push(s);
  }
  const out = [];
  for (const [piece, list] of byPiece) {
    const ns = [...new Set(list.map((s) => s.n))].sort((a, b) => a - b);
    for (const n of ns) {
      const four = PARTS.map((p) => list.find((s) => s.part === p && s.n === n));
      if (four.every(Boolean)) out.push({ id: `${piece} ${n}`, piece, singers: four });
    }
  }
  return out;
}

export function loadWav(path) {
  const { sampleRate, channels } = readWav(new Uint8Array(readFileSync(path)));
  return { sampleRate, x: mixDown(channels) };
}

/** Each track brought to the same loudness (RMS) and summed, to the shortest; peak at 0.9. */
export function mix(tracks, { seconds = 0 } = {}) {
  const sr = tracks[0].sampleRate;
  if (tracks.some((t) => t.sampleRate !== sr)) throw new Error("tracks at different sample rates");
  let n = Math.min(...tracks.map((t) => t.x.length));
  if (seconds > 0) n = Math.min(n, Math.round(seconds * sr));
  const out = new Float32Array(n);
  for (const { x } of tracks) {
    let s = 0; for (let i = 0; i < n; i++) s += x[i] * x[i];
    const g = 1 / Math.max(1e-9, Math.sqrt(s / n));
    for (let i = 0; i < n; i++) out[i] += x[i] * g;
  }
  let peak = 0; for (const v of out) peak = Math.max(peak, Math.abs(v));
  if (peak > 0) for (let i = 0; i < n; i++) out[i] *= 0.9 / peak;
  return { sampleRate: sr, x: out };
}

// ---------------------------------------------------------------------------------------------- scoring

/** A curve ({ t, hz }, evenly spaced) read at time t: voiced as its nearest frame, pitch between voiced frames. */
export function sampleAt(curve, t) {
  const n = curve.hz.length;
  if (!n) return 0;
  const hop = n > 1 ? curve.t[1] - curve.t[0] : 1;
  const k = (t - curve.t[0]) / hop;
  const near = Math.round(k);
  if (near < 0 || near >= n || !(curve.hz[near] > 0)) return 0;
  const k0 = Math.floor(k), k1 = k0 + 1;
  if (k0 < 0 || k1 >= n || !(curve.hz[k0] > 0) || !(curve.hz[k1] > 0)) return curve.hz[near];
  const a = k - k0;
  return 2 ** ((1 - a) * Math.log2(curve.hz[k0]) + a * Math.log2(curve.hz[k1]));
}

const cents = (a, b) => 1200 * Math.log2(a / b);
const chroma = (d) => { const r = ((d % 1200) + 1200) % 1200; return Math.min(r, 1200 - r); };

/** Counts for one recording against its reference, on the reference's frames (sum them to pool recordings). */
export function score(ref, est, { until = Infinity } = {}) {
  const c = { refVoiced: 0, refSilent: 0, hit: 0, falseAlarm: 0, in50: 0, in10: 0, in5: 0, chroma50: 0, octave: 0, correct: 0, frames: 0, errs: [] };
  for (let k = 0; k < ref.t.length; k++) {
    const t = ref.t[k];
    if (t > until) break;
    const f = ref.hz[k], e = sampleAt(est, t);
    c.frames++;
    if (f > 0) {
      c.refVoiced++;
      if (e > 0) {
        c.hit++;
        const d = cents(e, f), ad = Math.abs(d);
        c.errs.push(ad);
        if (ad <= 50) { c.in50++; c.correct++; }
        if (ad <= 10) c.in10++;
        if (ad <= 5) c.in5++;
        if (chroma(d) <= 50) { c.chroma50++; if (ad > 600) c.octave++; }
      }
    } else {
      c.refSilent++;
      if (e > 0) c.falseAlarm++; else c.correct++;
    }
  }
  return c;
}

/** Pool counts. */
export function pool(list) {
  const p = { refVoiced: 0, refSilent: 0, hit: 0, falseAlarm: 0, in50: 0, in10: 0, in5: 0, chroma50: 0, octave: 0, correct: 0, frames: 0, errs: [] };
  for (const c of list) {
    for (const k of Object.keys(p)) if (k !== "errs") p[k] += c[k];
    for (const e of c.errs) p.errs.push(e);
  }
  return p;
}

/** Counts as shares (of the reference's voiced frames unless named otherwise). */
export function summary(c) {
  const errs = Float64Array.from(c.errs).sort();
  const q = (p) => (errs.length ? errs[Math.min(errs.length - 1, Math.floor(p * errs.length))] : NaN);
  const r = (v) => Math.round(v * 1000) / 1000;
  const v = Math.max(1, c.refVoiced);
  return {
    recall: r(c.hit / v), falseAlarm: r(c.refSilent ? c.falseAlarm / c.refSilent : 0),
    rpa50: r(c.in50 / v), rpa10: r(c.in10 / v), rpa5: r(c.in5 / v), rca50: r(c.chroma50 / v), octave: r(c.octave / v),
    overall: r(c.correct / Math.max(1, c.frames)),
    medianCents: Math.round(q(0.5) * 10) / 10, p95Cents: Math.round(q(0.95) * 10) / 10, voicedFrames: c.refVoiced,
  };
}

/**
 * Multi-pitch, for an ensemble: at each reference time, the sung pitches against the traced ones, paired closest
 * first; a sung pitch counts as found when some traced pitch is within 50 cents (10 for in10).
 */
export function multiPitch(refs, ests, { until = Infinity } = {}) {
  const c = { sung: 0, traced: 0, found50: 0, found10: 0 };
  const T = refs[0].t;
  for (let k = 0; k < T.length; k++) {
    const t = T[k];
    if (t > until) break;
    const R = refs.map((r) => (r.t[k] === t ? r.hz[k] : sampleAt(r, t))).filter((f) => f > 0);
    const E = ests.map((e) => sampleAt(e, t)).filter((f) => f > 0);
    c.sung += R.length; c.traced += E.length;
    const pairs = [];
    for (let i = 0; i < R.length; i++) for (let j = 0; j < E.length; j++) pairs.push([Math.abs(cents(E[j], R[i])), i, j]);
    pairs.sort((a, b) => a[0] - b[0]);
    const ur = new Set(), ue = new Set();
    for (const [d, i, j] of pairs) {
      if (ur.has(i) || ue.has(j)) continue;
      ur.add(i); ue.add(j);
      if (d <= 50) c.found50++;
      if (d <= 10) c.found10++;
    }
  }
  return c;
}

// ---------------------------------------------------------------------------------------------- trackers

let fieldwork = null;
try { fieldwork = await import("../../fieldwork/src/analyze.js"); } catch { /* not beside it */ }

const VOICE = { fMin: 60, fMax: 1400 };

/** Fieldwork's YIN, frame by frame: the suite's simplest tracker, as a floor. */
export function yinCurve(x, sampleRate) {
  if (!fieldwork) return null;
  const a = fieldwork.analyzeAudio(x, sampleRate, { hopSeconds: 0.004, ...VOICE });
  return { t: a.frames.map((f) => f.t), hz: a.frames.map((f) => (f.voiced ? f.f0 : 0)) };
}

/** librosa's pYIN through tools/pyin.py, or null with the reason when it can't run. */
export function pyinCurve(x, sampleRate, tmp) {
  const wav = join(tmp, `pyin-${Date.now()}-${Math.random().toString(36).slice(2)}.wav`), csv = wav.replace(/\.wav$/, ".csv");
  writeFileSync(wav, writeWav(x, sampleRate, { float: true }));
  execFileSync("python3", ["-I", join(here, "pyin.py"), wav, String(VOICE.fMin), String(VOICE.fMax), "0.004", csv], { stdio: "pipe" });
  const rows = readFileSync(csv, "utf8").trim().split("\n").map((l) => l.split(",").map(Number));
  return { t: rows.map((l) => l[0]), hz: rows.map((l) => l[1]) };
}

/** One solo recording: Trace, YIN, and pYIN when asked. */
export function runSolo(item, { opts = {}, pyin = false, tmp = null } = {}) {
  const { sampleRate, x } = loadWav(item.wav);
  const ref = readF0(readFileSync(item.f0, "utf8"));
  const t0 = Date.now();
  const out = { id: item.id, seconds: Math.round((x.length / sampleRate) * 10) / 10 };
  out.trace = score(ref, track(x, sampleRate, { preset: "voice", ...opts }));
  out.traceMs = Date.now() - t0;
  const y = yinCurve(x, sampleRate);
  if (y) out.yin = score(ref, y);
  if (pyin) {
    try { out.pyin = score(ref, pyinCurve(x, sampleRate, tmp)); } catch (e) { out.pyinError = String(e.message).split("\n")[0]; }
  }
  return out;
}

/** One quartet: the four singers mixed, traced as four voices, default and "sung". */
export function runQuartet(q, { seconds = 30, presets = [null, "sung"] } = {}) {
  const tracks = q.singers.map((s) => loadWav(s.wav));
  const m = mix(tracks, { seconds });
  const refs = q.singers.map((s) => readF0(readFileSync(s.f0, "utf8")));
  const until = m.x.length / m.sampleRate;
  const out = { id: q.id, seconds: Math.round(until * 10) / 10, runs: {} };
  for (const preset of presets) {
    const t0 = Date.now();
    const { voices } = trackEnsemble(m.x, m.sampleRate, { voices: 4, ...(preset ? { preset } : {}) });
    out.runs[preset ?? "default"] = {
      ms: Date.now() - t0,
      voices: voices.map((v, i) => ({ part: PARTS[i], ...score(refs[i], v, { until }) })),
      multi: multiPitch(refs, voices, { until }),
    };
  }
  return out;
}

// ---------------------------------------------------------------------------------------------- report

const pct = (v) => (v == null || Number.isNaN(v) ? "–" : (100 * v).toFixed(1));
const cn = (v) => (v == null || Number.isNaN(v) ? "–" : v.toFixed(1));

/** Pooled summaries for solo results, per tracker. */
export function soloSummary(results) {
  const s = {};
  for (const k of ["trace", "yin", "pyin"]) {
    const l = results.map((r) => r[k]).filter(Boolean);
    if (l.length) s[k] = { ...summary(pool(l)), items: l.length };
  }
  return s;
}

export function soloTable(name, results) {
  const s = soloSummary(results);
  const lines = [`### ${name} (${results.length} recordings, pooled over every reference frame)`, "",
    "| Tracker | Within 50 · 10 · 5 cents | Octave-free (50) | Octave errors | Median · 95th pct (cents) | Voicing recall · false alarm |",
    "|---|---|---|---|---|---|"];
  const label = { trace: "Trace (preset voice)", yin: "Fieldwork YIN", pyin: "librosa pYIN (the reference's own start)" };
  for (const [k, v] of Object.entries(s)) lines.push(`| ${label[k]} | ${pct(v.rpa50)} · ${pct(v.rpa10)} · ${pct(v.rpa5)} | ${pct(v.rca50)} | ${pct(v.octave)} | ${cn(v.medianCents)} · ${cn(v.p95Cents)} | ${pct(v.recall)} · ${pct(v.falseAlarm)} |`);
  const worst = results.filter((r) => r.trace).map((r) => ({ id: r.id, ...summary(r.trace) })).sort((a, b) => a.rpa50 - b.rpa50).slice(0, 5);
  lines.push("", `Weakest for Trace (within 50 · 10, octave errors, recall): ${worst.map((w) => `${w.id} ${pct(w.rpa50)} · ${pct(w.rpa10)}, ${pct(w.octave)}, ${pct(w.recall)}`).join("; ")}`);
  return lines.join("\n");
}

export function quartetSummary(results) {
  const s = {};
  const presets = [...new Set(results.flatMap((r) => Object.keys(r.runs)))];
  for (const p of presets) {
    const runs = results.map((r) => r.runs[p]).filter(Boolean);
    const perPart = Object.fromEntries(PARTS.map((part, i) => [part, summary(pool(runs.map((r) => r.voices[i])))]));
    const all = summary(pool(runs.flatMap((r) => r.voices)));
    const m = runs.reduce((a, r) => ({ sung: a.sung + r.multi.sung, traced: a.traced + r.multi.traced, found50: a.found50 + r.multi.found50, found10: a.found10 + r.multi.found10 }), { sung: 0, traced: 0, found50: 0, found10: 0 });
    s[p] = { all, perPart, multi: { recall50: m.found50 / Math.max(1, m.sung), recall10: m.found10 / Math.max(1, m.sung), precision50: m.found50 / Math.max(1, m.traced) }, items: runs.length };
  }
  return s;
}

export function quartetTable(results) {
  const s = quartetSummary(results);
  const lines = [`### Real vocal quartets (${results.length}: one singer per part, mixed)`, "",
    "| Setting | Each voice, within 50 · 10 | Bass · tenor · alto · soprano (within 50) | Any voice holds the pitch (50 · 10) | Traced pitches that are sung (50) | Octave errors |",
    "|---|---|---|---|---|---|"];
  for (const [p, v] of Object.entries(s)) lines.push(`| ${p} | ${pct(v.all.rpa50)} · ${pct(v.all.rpa10)} | ${PARTS.map((q) => pct(v.perPart[q].rpa50)).join(" · ")} | ${pct(v.multi.recall50)} · ${pct(v.multi.recall10)} | ${pct(v.multi.precision50)} | ${pct(v.all.octave)} |`);
  return lines.join("\n");
}

// ---------------------------------------------------------------------------------------------- fetch

function md5(path) {
  return new Promise((ok, no) => {
    const h = createHash("md5");
    createReadStream(path).on("data", (d) => h.update(d)).on("end", () => ok(h.digest("hex"))).on("error", no);
  });
}

async function fetchSet(id, dir) {
  const s = SETS[id];
  const to = join(dir, id);
  mkdirSync(to, { recursive: true });
  const zip = join(to, s.file);
  if (!existsSync(zip) || (await md5(zip)) !== s.md5) {
    console.log(`${id}: downloading ${s.file} from Zenodo (${s.licence})`);
    execFileSync("curl", ["-L", "--fail", "-C", "-", "--retry", "3", "-o", zip, s.url], { stdio: "inherit" });
    const got = await md5(zip);
    if (got !== s.md5) throw new Error(`${id}: md5 ${got}, expected ${s.md5} (delete ${zip} and fetch again)`);
  }
  console.log(`${id}: unzipping`);
  execFileSync("unzip", ["-q", "-o", zip, "-d", to], { stdio: "inherit" });
  writeFileSync(join(to, "LICENCE.txt"), `${s.title}\n${s.licence}\n${s.page}\n${s.cite}\n`);
}

// ---------------------------------------------------------------------------------------------- main

async function main() {
  const args = process.argv.slice(2);
  const opt = (n, d) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : d);
  const dir = resolve(opt("dir", join(repo, "build/voice-data")));
  const cmd = args[0] ?? "list";
  if (cmd === "fetch") {
    const ids = args.slice(1).filter((a) => SETS[a]);
    for (const id of ids.length ? ids : Object.keys(SETS)) await fetchSet(id, dir);
    return;
  }
  const voc = findVocadito(join(dir, "vocadito"));
  const csd = findCsd(join(dir, "csd"));
  const qs = quartets(csd);
  if (cmd === "list") {
    console.log(`vocadito: ${voc.length} recordings with an f0 curve`);
    console.log(`csd: ${csd.length} singers with an f0 curve, ${qs.length} quartets (${[...new Set(csd.map((s) => s.piece))].join(", ")})`);
    for (const [name, root] of [["vocadito", join(dir, "vocadito")], ["csd", join(dir, "csd")]]) {
      if ((name === "vocadito" ? voc : csd).length) continue;
      const files = walk(root).map((f) => relative(root, f));
      console.log(`\n${name}: nothing matched in ${root}. ${files.length ? `Its first files:\n  ${files.slice(0, 30).join("\n  ")}` : "Empty: run fetch first."}`);
    }
    return;
  }
  if (cmd !== "run") throw new Error(`unknown command ${cmd} (fetch, list, run)`);
  const sets = opt("set", "vocadito,csd-solo,csd-quartet").split(",");
  const limit = Number(opt("limit", 0)) || Infinity;
  const seconds = Number(opt("seconds", 30));
  const opts = JSON.parse(opt("opts", "{}"));
  const pyin = args.includes("--pyin");
  const tmp = mkdtempSync(join(tmpdir(), "voice-eval-"));
  const out = { commit: null, date: new Date().toISOString(), opts, seconds, sets: {} };
  try { out.commit = execFileSync("git", ["-C", repo, "rev-parse", "--short=8", "HEAD"]).toString().trim(); } catch { /* not a checkout */ }
  const md = [];
  const progress = (s) => process.stderr.write(`${s}\n`);
  if (sets.includes("vocadito")) {
    if (!voc.length) throw new Error("no vocadito recordings found: run `fetch vocadito`, then `list`");
    const res = voc.slice(0, limit).map((it, i) => { const r = runSolo(it, { opts, pyin, tmp }); progress(`vocadito ${i + 1}/${Math.min(limit, voc.length)} ${it.id}`); return r; });
    out.sets.vocadito = res;
    md.push(soloTable("Solo singers (vocadito)", res));
  }
  if (sets.includes("csd-solo")) {
    if (!csd.length) throw new Error("no Choral Singing Dataset singers found: run `fetch csd`, then `list`");
    const res = csd.slice(0, limit).map((it, i) => { const r = runSolo(it, { opts, pyin, tmp }); progress(`csd-solo ${i + 1}/${Math.min(limit, csd.length)} ${it.id}`); return r; });
    out.sets["csd-solo"] = res;
    md.push(soloTable("Choir singers, each on their own microphone (Choral Singing Dataset)", res));
  }
  if (sets.includes("csd-quartet")) {
    if (!qs.length) throw new Error("no quartets: the Choral Singing Dataset needs all four parts");
    const res = qs.slice(0, limit).map((q, i) => { const r = runQuartet(q, { seconds }); progress(`csd-quartet ${i + 1}/${Math.min(limit, qs.length)} ${q.id}`); return r; });
    out.sets["csd-quartet"] = res;
    md.push(quartetTable(res), "", `(First ${seconds || "all"} seconds of each piece.)`);
  }
  console.log(md.join("\n\n"));
  if (args.includes("--record")) {
    const note = (() => { const v = opt("record", ""); return v && !v.startsWith("--") ? v : ""; })();
    const strip = (o) => JSON.parse(JSON.stringify(o, (k, v) => (k === "errs" ? undefined : v)));
    const summaries = {};
    if (out.sets.vocadito) summaries.vocadito = soloSummary(out.sets.vocadito);
    if (out.sets["csd-solo"]) summaries["csd-solo"] = soloSummary(out.sets["csd-solo"]);
    if (out.sets["csd-quartet"]) summaries["csd-quartet"] = quartetSummary(out.sets["csd-quartet"]);
    const evalDir = join(here, "../eval");
    writeFileSync(join(evalDir, "voice-scores.json"), JSON.stringify(strip({ ...out, summaries, sets: Object.fromEntries(Object.entries(out.sets).map(([k, l]) => [k, l.map((r) => strip(r))])) }), null, 1) + "\n");
    appendFileSync(join(evalDir, "voice-history.jsonl"), JSON.stringify({ commit: out.commit, date: out.date, note, opts, summaries }) + "\n");
    console.log("\nRecorded in packages/trace/eval/voice-scores.json and voice-history.jsonl.");
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch((e) => { console.error(e.message); process.exit(1); });
