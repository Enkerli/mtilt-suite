import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { looseTake, zipImports, fileId, folderStamp, isLooseTakeFile } from "./take-import.mjs";
import { takesInZip } from "./take-zip.mjs";
import { readZip } from "./zip-read.mjs";
import { takesFrom, takeFiles } from "./take-library.mjs";

const samples = join(import.meta.dirname, "samples");
const dec = new TextDecoder();
const namesOf = (files) => [...files].map((f) => f.name);

describe("bringing takes into the library", () => {
  const when = new Date(2026, 11, 20, 12, 0, 0);
  const mid = new Uint8Array(readFileSync(join(samples, "Takes/Twirl/2026-12-13 18-30-00 Two rings/take.mid")));

  it("a loose MIDI file is a take of its own, its files named after its folder", () => {
    const t = looseTake("/Users/someone/Desktop/My riff.midi", mid, when);
    const folder = `${folderStamp(when)} My riff`;
    expect(t.piece).toBe("Imported");
    expect(t.folder).toBe(folder);
    expect(namesOf(t.files)).toEqual([`${folder}.mid`, `${folder}.json`]);
    const [entry] = takesFrom([{ name: "x.json", text: t.itemText }]);
    expect(entry).toMatchObject({ source: "mtilt", piece: "imported", folderName: folder, title: "My riff" });
    expect(takeFiles(entry, new Map([[folder, namesOf(t.files)]]))).toMatchObject({ midi: `${folder}.mid`, audio: null });
    expect(JSON.parse(dec.decode(t.files[1].data)).from).toBe("My riff.midi");
    expect(t.itemText).not.toMatch(/Users|someone/);
  });

  it("a loose sound is a take of its own too: sound alone, heard as the take's main sound", () => {
    const t = looseTake("Render.wav", new Uint8Array([82, 73, 70, 70]), when);
    const [entry] = takesFrom([{ name: "x.json", text: t.itemText }]);
    expect(takeFiles(entry, new Map([[t.folder, namesOf(t.files)]]))).toMatchObject({ midi: null, audio: `${t.folder}.wav` });
  });

  it("the same file twice is the same take; anything else isn't a take", () => {
    expect(fileId("a.mid", mid)).toBe(fileId("a.mid", mid.slice()));
    expect(fileId("a.mid", mid)).not.toBe(fileId("b.mid", mid));
    expect(looseTake("notes.txt", mid)).toBe(null);
    expect(isLooseTakeFile("x.MID") && isLooseTakeFile("x.aiff") && !isLooseTakeFile("x.json")).toBe(true);
  });

  it("a zip's takes, by their piece, leaving out what the library already has", async () => {
    const got = takesInZip(await readZip(new Uint8Array(readFileSync(join(samples, "zips/serpe-keep.zip")))));
    const all = zipImports(got);
    expect(all.map((x) => [x.piece, x.folder])).toEqual([["Serpe", "2026-12-13 23-30-00 Take 1"]]);
    expect(namesOf(all[0].files)).toEqual(expect.arrayContaining(["take.json", "take.mid", "state/patterns.json"]));
    expect(zipImports(got, new Set([all[0].id]))).toEqual([]);
  });

  it("a zipped Frankensax take goes under Frankensax", () => {
    const dir = "2026-12-20 10-00-00 Alto";
    const back = takesInZip([
      { name: `${dir}/take.json`, data: new TextEncoder().encode(JSON.stringify({ product: "Frankensax", sound: "Alto", when: "2026-12-20T15:00:00Z" })) },
      { name: `${dir}/take.mid`, data: mid },
    ]);
    expect(zipImports(back).map((x) => x.piece)).toEqual(["Frankensax"]);
  });
});
