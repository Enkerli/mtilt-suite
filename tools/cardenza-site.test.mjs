// Checks for the site's Cardenza page (docs/cardenza.html): every published port has a card, and
// every card has what it shows. The page itself is written by docs/build-site.mjs, from the `port`
// blocks in docs/site.md and the listings tools/sync-cardenza.mjs copies into docs/cardenza/.
import { describe, it, expect } from "vitest";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { firmwarePorts, listingFiles } from "./sync-cardenza.mjs";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const SITE = join(ROOT, "docs", "cardenza");
const siteMd = readFileSync(join(ROOT, "docs", "site.md"), "utf8");
const cardIds = [...siteMd.matchAll(/^<!--\s+port\s+([a-z0-9-]+)\b[^>]*-->\s*$/gm)].map((m) => m[1]);
const copied = readdirSync(SITE, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);

describe("the Cardenza page", () => {
  it("has a card for every port the site holds a listing for, and no card without one", () => {
    expect([...cardIds].sort()).toEqual([...copied].sort());
    expect(new Set(cardIds).size).toBe(cardIds.length);
  });

  it("has a card for every Cardenza firmware in the tree", () => {
    for (const id of firmwarePorts()) expect(cardIds, `firmware/cardenza-${id} has no port block in docs/site.md`).toContain(id);
  });

  it.each(copied)("%s: listing, cover, screens and French text are all there", (id) => {
    const dir = join(SITE, id);
    const listing = JSON.parse(readFileSync(join(dir, "203.json"), "utf8"));
    expect(listing.code).toMatch(/^[A-Z0-9]{6}$/);
    expect(listing.name).toBeTruthy();
    expect(readFileSync(join(dir, "version.txt"), "utf8").trim()).toMatch(/^\d+\.\d+\.\d+$/);
    expect(existsSync(join(dir, "cover.png"))).toBe(true);
    const shown = (listing.publish?.images ?? []).map((p) => p.replace(/^docs\//, ""));
    expect(shown.length).toBeGreaterThan(0);
    for (const img of shown) expect(existsSync(join(dir, img)), `${id}: ${img}`).toBe(true);
    const fr = readFileSync(join(dir, "description.fr.md"), "utf8");
    expect(fr).toMatch(/^summary: .+\n---\n\S/);
  });

  it("copies exactly what the firmware's store listing holds", () => {
    // Only for ports whose firmware is in this checkout; the others keep the copy from their branch.
    for (const id of firmwarePorts()) {
      const fw = join(ROOT, "firmware", `cardenza-${id}`);
      for (const [from, to] of listingFiles(fw)) {
        expect(readFileSync(join(SITE, id, to)).equals(readFileSync(join(fw, from))), `${id}/${to} differs from ${from}: run npm run sync-cardenza`).toBe(true);
      }
    }
  });

  it("is linked from the landing page's navigation", () => {
    expect(siteMd).toMatch(/^link: Cardenza -> cardenza\.html$/m);
  });
});
