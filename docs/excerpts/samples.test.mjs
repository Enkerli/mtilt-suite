/**
 * The sample takes in docs/excerpts/samples are what the schemas say a take is: every library item against
 * library-item.schema.json, every take manifest (take.json, or <folder>.json since 2026-12-20) against
 * mtilt-take.schema.json, every add-on (lanes/*.json) against mtilt-take-lanes.schema.json, and a keep call with
 * and without the group fields (LIBRARY_SPEC §8.1, §8.5) against mtilt-keep-call.schema.json. Then the Take
 * Player's reader still lists the group sample.
 */
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, basename, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const HERE = dirname(fileURLToPath(import.meta.url));
const SAMPLES = join(HERE, "samples");
const SCHEMAS = join(HERE, "..", "schemas");
const read = (f) => JSON.parse(readFileSync(f, "utf8"));

const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);
for (const f of readdirSync(SCHEMAS).filter((n) => n.endsWith(".schema.json"))) {
  const s = read(join(SCHEMAS, f));
  ajv.addSchema(s, f);   // so "mtilt-take.schema.json#/$defs/lane" resolves by file name too
}
const check = (schema, data) => {
  const v = ajv.getSchema(schema);
  const ok = v(data);
  return ok ? [] : v.errors.map((e) => `${e.instancePath || "(top)"} ${e.message}`);
};

const dirs = (d) => (existsSync(d) ? readdirSync(d).filter((n) => statSync(join(d, n)).isDirectory()) : []);
const takeFolders = dirs(join(SAMPLES, "Takes")).flatMap((piece) => dirs(join(SAMPLES, "Takes", piece)).map((t) => join(SAMPLES, "Takes", piece, t)));
const manifestOf = (t) => [join(t, basename(t) + ".json"), join(t, "take.json")].find(existsSync);

describe("the sample takes match the schemas", () => {
  for (const f of readdirSync(join(SAMPLES, "Library", "items")).filter((n) => n.endsWith(".json"))) {
    it(`item ${f}`, () => expect(check("library-item.schema.json", read(join(SAMPLES, "Library", "items", f)))).toEqual([]));
  }
  for (const t of takeFolders) {
    const m = manifestOf(t);
    if (!m) continue;
    const take = read(m);
    if (take.format !== "mtilt-take") continue;   // (a Serpe take's own manifest is in its item)
    it(`manifest of ${basename(t)}`, () => {
      expect(check("mtilt-take.schema.json", take)).toEqual([]);
      for (const l of take.lanes) if (l.file) expect(existsSync(join(t, l.file)), `${l.file} is there`).toBe(true);
      if (take.files?.midi) expect(existsSync(join(t, take.files.midi)), `${take.files.midi} is there`).toBe(true);
    });
    for (const a of existsSync(join(t, "lanes")) ? readdirSync(join(t, "lanes")).filter((n) => n.endsWith(".json")) : []) {
      it(`add-on ${basename(t)}/lanes/${a}`, () => {
        const addOn = read(join(t, "lanes", a));
        expect(check("mtilt-take-lanes.schema.json", addOn)).toEqual([]);
        for (const l of addOn.lanes) if (l.file) expect(existsSync(join(t, l.file)), `${l.file} is there`).toBe(true);
        if (addOn.files?.midi) expect(existsSync(join(t, addOn.files.midi)), `${addOn.files.midi} is there`).toBe(true);
      });
    }
  }
  it("a keep call, as Vane wrote it before groups and with them", () => {
    const call = { format: "mtilt-keep-call", formatVersion: 1, id: "4f0c", piece: "vane", when: "2026-12-20T20:30:00Z",
      take: "/Users/x/Music/Vane/Takes/2026-12-20 15-30-00 Alto", clock: "steady", start: 123456789000, end: 131456789000 };
    expect(check("mtilt-keep-call.schema.json", call)).toEqual([]);
    const group = { ...call, group: { id: "horns", name: "Horns" }, invite: "members", answerBy: 151456789000,
      title: "Bridge", host: { bpm: 96, meter: "4/4" }, from: "a1b2" };
    expect(check("mtilt-keep-call.schema.json", group)).toEqual([]);
    expect(check("mtilt-keep-call.schema.json", { ...call, group: { id: "Horns!" } })).not.toEqual([]);
    expect(check("mtilt-keep-call.schema.json", { ...call, invite: "everyone" })).not.toEqual([]);
  });
  it("found the group sample", () => {
    expect(takeFolders.some((t) => basename(dirname(t)) === "Groups")).toBe(true);
  });
});
