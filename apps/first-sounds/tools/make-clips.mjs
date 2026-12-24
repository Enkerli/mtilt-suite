#!/usr/bin/env node
// SPDX-License-Identifier: CC0-1.0
/**
 * make-clips: builds First sounds' silent, captioned clips from screenshots.
 *
 *   node apps/first-sounds/tools/make-clips.mjs <folder of screenshots>
 *
 * For each clip in clips.json it writes, into apps/first-sounds/media/:
 *   <id>.mp4      the pictures cross-faded (H.264, 960×600, plays everywhere, iPad Safari included)
 *   <id>.jpg      the poster: the clip's first picture, shown before Play and when motion is reduced
 *   <id>.en.vtt   one caption per picture, in English
 *   <id>.fr.vtt   the same in French
 *
 * Needs ffmpeg with libx264 on the PATH. The clips are silent on purpose:
 * they show where to look; the sound is in the tool, one tap away.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, "..", "media");
const spec = JSON.parse(readFileSync(join(HERE, "clips.json"), "utf8"));
const src = process.argv[2];
if (!src) { console.error("Usage: make-clips.mjs <folder of screenshots>"); process.exit(1); }
mkdirSync(OUT, { recursive: true });

const { seconds: S, fade: F } = spec;
const stamp = (t) => {
  const ms = Math.round(t * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(ms % 1000).padStart(3, "0")}`;
};

for (const [id, frames] of Object.entries(spec.clips)) {
  const files = frames.map((f) => join(src, f.frame));
  const missing = files.filter((f) => !existsSync(f));
  if (missing.length) { console.error(`✗ ${id}: missing ${missing.join(", ")}`); process.exitCode = 1; continue; }

  // Each picture holds S seconds; neighbours overlap by F while one fades into the next.
  const args = ["-y", "-loglevel", "error"];
  for (const f of files) args.push("-loop", "1", "-t", String(S), "-i", f);
  const scale = files.map((_, i) => `[${i}:v]scale=960:600:flags=lanczos,format=yuv420p,setsar=1,fps=30[v${i}]`);
  let last = "v0", chain = [];
  for (let i = 1; i < files.length; i++) {
    const out = i === files.length - 1 ? "out" : `x${i}`;
    chain.push(`[${last}][v${i}]xfade=transition=fade:duration=${F}:offset=${(i * (S - F)).toFixed(3)}[${out}]`);
    last = out;
  }
  if (files.length === 1) chain = ["[v0]null[out]"];
  args.push("-filter_complex", [...scale, ...chain].join(";"), "-map", "[out]",
    "-c:v", "libx264", "-preset", "slow", "-crf", "30", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an",
    join(OUT, `${id}.mp4`));
  execFileSync("ffmpeg", args, { stdio: "inherit" });

  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", files[0], "-vf", "scale=960:600:flags=lanczos", "-q:v", "4", join(OUT, `${id}.jpg`)]);

  for (const lang of ["en", "fr"]) {
    const cues = frames.map((f, i) => {
      const start = i * (S - F), end = i === frames.length - 1 ? start + S : (i + 1) * (S - F);
      return `${i + 1}\n${stamp(start)} --> ${stamp(end)}\n${f[lang]}\n`;
    });
    writeFileSync(join(OUT, `${id}.${lang}.vtt`), `WEBVTT\n\n${cues.join("\n")}`);
  }
  console.log(`✓ ${id}: ${files.length} pictures, ${(files.length * (S - F) + F).toFixed(1)} s`);
}
