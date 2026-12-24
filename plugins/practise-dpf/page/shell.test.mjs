// page/shell.mjs against a pretend shell: answers matched to their questions when several are out at once,
// files decoded whole, the session kept with the project, a shell that never answers.
import { describe, it, expect } from "vitest";
import { createShell, b64ToBytes, bytesToB64, TAKE_FORMATS } from "./shell.mjs";

function pretend(answers) {
  const bridge = { posted: [] };
  bridge.post = (s) => {
    const { id, payload } = JSON.parse(s.slice("enkerli ".length));
    bridge.posted.push({ id, payload });
    const a = answers(id, payload);
    if (a) for (const [aid, p, later = 0] of Array.isArray(a[0]) ? a : [a]) setTimeout(() => bridge.receive(aid, p), later);
  };
  return bridge;
}

describe("Practise's page, its side of the shell", () => {
  it("round-trips base64, large and empty", () => {
    const u8 = new Uint8Array(100000).map((_, i) => (i * 7) & 255);
    expect([...b64ToBytes(bytesToB64(u8))]).toEqual([...u8]);
    expect(b64ToBytes(bytesToB64(new Uint8Array(0))).length).toBe(0);
  });

  it("asks for take items only, and loads each one", async () => {
    const bridge = pretend((id, p) => id === "enkerliLibraryList" ? ["enkerliLibrary", { dir: "/lib", items: [{ file: "a.json" }, { file: "b.json" }] }]
      : id === "enkerliLibraryLoad" ? ["enkerliLibraryItem", p.file === "a.json" ? { file: "a.json", text: "{\"id\":\"a\"}" } : { file: "b.json", error: "gone" }] : null);
    const got = await createShell(bridge).libraryTakes();
    expect(bridge.posted[0].payload.formats).toEqual(TAKE_FORMATS);
    expect(got).toEqual([{ name: "a.json", text: "{\"id\":\"a\"}" }]);
  });

  it("lists the score-line models by their titles", async () => {
    const bridge = pretend((id, p) => id === "enkerliLibraryList" ? ["enkerliLibrary", { items: [{ file: "m.json", title: "Folk lines" }, { file: "n.json" }] }]
      : id === "enkerliLibraryLoad" ? ["enkerliLibraryItem", { file: p.file, text: "{}" }] : null);
    const got = await createShell(bridge).libraryScoreModels();
    expect(bridge.posted[0].payload).toEqual({ formats: ["score-line-model"] });
    expect(got.map((m) => m.title)).toEqual(["Folk lines", "n.json"]);
  });

  it("matches answers that come back out of order", async () => {
    const enc = (s) => Buffer.from(s).toString("base64");
    // The first question is answered last.
    const bridge = pretend((id, p) => id === "enkerliTakeRead" ? ["enkerliTakeFile", { path: p.path, file: p.file, b64: enc(p.file) }, p.file === "take.json" ? 30 : 0] : null);
    const sh = createShell(bridge);
    const [a, b] = await Promise.all([sh.read("/t", "take.json"), sh.read("/t", "take.mid")]);
    expect(new TextDecoder().decode(a)).toBe("take.json");
    expect(new TextDecoder().decode(b)).toBe("take.mid");
  });

  it("turns a refused read into an error, and gives up on a shell that never answers", async () => {
    const sh = createShell(pretend((id, p) => id === "enkerliTakeRead" ? ["enkerliTakeFile", { path: p.path, file: p.file, error: "outside the takes folders" }] : null), { timeoutMs: 50 });
    await expect(sh.read("/etc", "passwd")).rejects.toThrow("outside the takes folders");
    await expect(sh.takeFolders()).rejects.toThrow("no answer to enkerliTakesList");
  });

  it("asks for the session, and opens on nothing when no shell answers", async () => {
    const bridge = pretend((id) => id === "practiseHello" ? ["practiseSession", { store: { "tp-practice": "{\"bpm\":96}" } }] : null);
    const sh = createShell(bridge);
    expect(await sh.session()).toEqual({ "tp-practice": "{\"bpm\":96}" });
    sh.remember("tp-practice", "{}");
    expect(bridge.posted.at(-1)).toEqual({ id: "practiseRemember", payload: { key: "tp-practice", value: "{}" } });
    expect(await createShell(pretend(() => null)).session(30)).toEqual({});
  });

  it("brings a practice into the library, matched by its folder", async () => {
    const bridge = pretend((id, p) => id === "enkerliTakeImport" ? [["enkerliTakeImported", { folder: "other", ok: false }], ["enkerliTakeImported", { folder: p.folder, ok: true }, 5]] : null);
    const r = await createShell(bridge).importTake({ piece: "Practise", folder: "f", files: [{ name: "f.mid", data: new Uint8Array([77, 84]) }], itemText: "{}" });
    expect(r).toEqual({ folder: "f", ok: true });
    expect(bridge.posted[0].payload.files).toEqual([{ name: "f.mid", b64: "TVQ=" }]);
  });

  it("hands over a file the musicker opened", async () => {
    const bridge = pretend((id) => id === "enkerliOpenFile" ? ["fileOpened", { name: "Alto line.mid", b64: "TVRoZA==" }] : null);
    const got = await createShell(bridge).openFile("*.mid;*.midi");
    expect(bridge.posted[0].payload.patterns).toBe("*.mid;*.midi");
    expect(got.name).toBe("Alto line.mid");
    expect(String.fromCharCode(...got.bytes)).toBe("MThd");
  });
});
