#!/usr/bin/env node
/**
 * sync-cardenza — copy each Cardenza port's store listing into the site.
 *
 * Every firmware in firmware/cardenza-<id>/ carries what the 203 community
 * page shows for it: 203.json (name, code, summary, licence), version.txt,
 * docs/description.md, docs/cover.png and docs/screens/*.png. The site's
 * Cardenza page (docs/cardenza.html, written by docs/build-site.mjs) reads
 * copies of those from docs/cardenza/<id>/, because the site is the docs/
 * folder and nothing outside it is published.
 *
 * This copies them over, so the page says what the store says. It never
 * touches description.fr.md, the French text, which lives only in the site.
 * A port whose firmware folder isn't in this checkout (one still on its own
 * branch) keeps the copy already in docs/cardenza/.
 *
 *   node tools/sync-cardenza.mjs           # copy, and say what changed
 *   node tools/sync-cardenza.mjs --check   # exit 1 if a copy differs
 *
 * deploy-pages.yml runs it before build-site, so a merged firmware change
 * reaches mtilt.ca without anyone running this by hand.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const FIRMWARE = join(ROOT, "firmware");
const SITE = join(ROOT, "docs", "cardenza");

/** The files of one port that the site copies, as [from (in the firmware folder), to (in docs/cardenza/<id>/)]. */
export function listingFiles(fwDir) {
  const files = [["203.json", "203.json"], ["version.txt", "version.txt"], ["docs/description.md", "description.md"], ["docs/cover.png", "cover.png"]];
  const screens = join(fwDir, "docs", "screens");
  if (existsSync(screens)) {
    for (const f of readdirSync(screens).filter((n) => n.endsWith(".png")).sort()) files.push([`docs/screens/${f}`, `screens/${f}`]);
  }
  return files.filter(([from]) => existsSync(join(fwDir, from)));
}

/** The ports this checkout has firmware for: the <id> of each firmware/cardenza-<id>/ with a 203.json. */
export function firmwarePorts(fw = FIRMWARE) {
  if (!existsSync(fw)) return [];
  return readdirSync(fw)
    .filter((d) => d.startsWith("cardenza-") && existsSync(join(fw, d, "203.json")))
    .map((d) => d.slice("cardenza-".length))
    .sort();
}

function sync({ check }) {
  const changed = [];
  for (const id of firmwarePorts()) {
    const fwDir = join(FIRMWARE, `cardenza-${id}`);
    const outDir = join(SITE, id);
    const wanted = listingFiles(fwDir);
    const wantedScreens = new Set(wanted.filter(([, to]) => to.startsWith("screens/")).map(([, to]) => to));
    for (const [from, to] of wanted) {
      const src = readFileSync(join(fwDir, from));
      const dst = join(outDir, to);
      if (existsSync(dst) && readFileSync(dst).equals(src)) continue;
      changed.push(`${id}/${to}`);
      if (!check) { mkdirSync(dirname(dst), { recursive: true }); writeFileSync(dst, src); }
    }
    // A screen the store no longer shows goes from the site too.
    const shotsDir = join(outDir, "screens");
    if (existsSync(shotsDir)) {
      for (const f of readdirSync(shotsDir)) {
        if (wantedScreens.has(`screens/${f}`)) continue;
        changed.push(`${id}/screens/${f} (removed)`);
        if (!check) rmSync(join(shotsDir, f));
      }
    }
  }
  return changed;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const check = process.argv.includes("--check");
  const changed = sync({ check });
  if (!changed.length) {
    console.log(`✓ docs/cardenza matches the firmware folders (${firmwarePorts().join(", ")})`);
  } else if (check) {
    console.log(`✗ docs/cardenza differs from the firmware in ${changed.length} file(s):\n  ${changed.join("\n  ")}\nRun: npm run sync-cardenza`);
    process.exit(1);
  } else {
    console.log(`✓ copied ${changed.length} file(s) into docs/cardenza:\n  ${changed.join("\n  ")}`);
  }
}
