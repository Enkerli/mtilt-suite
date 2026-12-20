import { describe, it, expect } from "vitest";
import { createMultiTrackSMF } from "@enkerli/midi";
import { consortTakeEntries, folderStamp } from "./take.js";
import { makeZip } from "./zip.js";
import { readZip } from "../../../docs/excerpts/zip-read.mjs";
import { takesInZip } from "../../../docs/excerpts/take-zip.mjs";
import { takesFrom, takeFiles } from "../../../docs/excerpts/take-library.mjs";

const enc = new TextEncoder();

describe("Consort's chosen version as a take", () => {
  const midi = createMultiTrackSMF([
    { name: "Lead", notes: [{ pitch: 72, startTick: 0, durationTicks: 480, channel: 0 }] },
    { name: "Bass", notes: [{ pitch: 36, startTick: 0, durationTicks: 960, channel: 1 }] },
  ], { bpm: 100, ticksPerBeat: 480, markers: [{ tick: 0, text: "Dm7" }] });
  const when = new Date(2026, 11, 20, 10, 30, 0);
  const entries = consortTakeEntries({ midi, tracks: ["Lead", "Bass"], title: "The Kesh / reel", when, bpm: 100, meter: "4/4", seconds: 9.6, chords: "Dm7 G7", id: "abc", prefix: "Consort all" });

  it("lays the take out as the Take Player opens it", () => {
    const dir = `Consort all/Takes/Consort/${folderStamp(when)} The Kesh reel`;
    expect(entries.map((e) => e.name)).toEqual([`${dir}/take.json`, `${dir}/take.mid`, "Consort all/Library/items/abc.json"]);
    const take = JSON.parse(entries[0].data);
    expect(take).toMatchObject({ format: "mtilt-take", piece: "consort", clock: { bpm: 100, meter: "4/4" } });
    expect(take.lanes.map((l) => [l.kind, l.name, l.track])).toEqual([["chords", "Chords", 0], ["notes", "Lead", 1], ["notes", "Bass", 2]]);
    expect(JSON.stringify(JSON.parse(entries[2].data))).not.toMatch(/\/Users\/|\/home\//);
  });

  it("opens in the Take Player from Consort's zip, as a Consort take with its parts", async () => {
    const zip = makeZip([...entries, { name: "Consort all/session.consort.json", data: "{}" }]);
    const back = takesInZip(await readZip(zip));
    const [t] = takesFrom(back.items);
    expect(t).toMatchObject({ source: "mtilt", piece: "consort", folderName: `${folderStamp(when)} The Kesh reel`, bpm: 100, chords: "Dm7 G7" });
    const names = new Map([...back.folders].map(([k, m]) => [k, [...m.keys()]]));
    expect(takeFiles(t, names)).toMatchObject({ midi: "take.mid", audio: null });
    expect(back.folders.get(t.folderName).get("take.mid")).toEqual(midi);
  });

  it("names a take with no title", () => {
    const [j] = consortTakeEntries({ midi: enc.encode("MThd"), tracks: [], title: "", when, bpm: 120, seconds: 1 });
    expect(j.name).toBe(`Takes/Consort/${folderStamp(when)} Version/take.json`);
  });
});
