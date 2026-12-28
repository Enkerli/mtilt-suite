// Practice's page, its side of the shell (core/PracticeCore.hpp; LIBRARY_SPEC §7 and §8.4): asking, and
// matching each answer to its question. The shell answers by calling window.__ENKERLI__.receive(id, payload);
// several questions of the same kind can be out at once (one item load per take), so an answer is matched by
// what it names (a file, a folder and a file), not by order. The Take Player's page/shell.mjs, cut to what
// Practice asks: the takes to start from, the score-line models, a take's MIDI file, keeping a practice as a
// take, the dialogs and the session.
//
// Kept free of the DOM so it can be tested in Node with a pretend shell (shell.test.mjs).

/** The library item formats that are takes, as take-library.mjs's takesFrom reads them, and lines (phrase items with their chords). */
export const TAKE_FORMATS = ["mtilt-take", "vane-take", "learner-take", "accompaniment-phrase"];

export function b64ToBytes(b64) {
  const bin = atob(b64), out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
export function bytesToB64(u8) {
  let s = "";
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return btoa(s);
}

/**
 * bridge: window.__ENKERLI__ ({ post(string) }); receive is set here. Returns the questions the page asks.
 * `timeoutMs`: how long to wait for an answer before giving up (a shell that doesn't know the message).
 */
export function createShell(bridge, { timeoutMs = 20000 } = {}) {
  const waiting = [];   // { id, match(payload), ok, no, timer }
  const listeners = new Map();
  bridge.receive = (id, payload) => {
    const i = waiting.findIndex((w) => w.id === id && w.match(payload || {}));
    if (i >= 0) { const [w] = waiting.splice(i, 1); clearTimeout(w.timer); w.ok(payload || {}); }
    for (const fn of listeners.get(id) || []) fn(payload || {});
  };
  const send = (id, payload = null) => bridge.post?.("enkerli " + JSON.stringify({ id, payload }));
  const ask = (id, payload, answer, match = () => true, ms = timeoutMs) => new Promise((ok, no) => {
    const w = { id: answer, match, ok, no };
    w.timer = setTimeout(() => { const i = waiting.indexOf(w); if (i >= 0) waiting.splice(i, 1); no(new Error(`no answer to ${id}`)); }, ms);
    waiting.push(w);
    send(id, payload);
  });
  const on = (id, fn) => { if (!listeners.has(id)) listeners.set(id, []); listeners.get(id).push(fn); };
  const loadAll = async (query) => {
    const list = await ask("enkerliLibraryList", query, "enkerliLibrary");
    const out = [];
    for (const it of list.items || []) {
      const got = await ask("enkerliLibraryLoad", { file: it.file }, "enkerliLibraryItem", (p) => p.file === it.file);
      if (typeof got.text === "string") out.push({ it, text: got.text });
    }
    return out;
  };

  return {
    send, on, ask,
    /** What the host keeps for this page (PracticeCore's store: { key: text }), or {} when no shell answers soon. */
    async session(ms = 1500) {
      try { const p = await ask("practiceHello", null, "practiceSession", () => true, ms); return p.store && typeof p.store === "object" ? p.store : {}; }
      catch { return {}; }
    },
    /** Keeps key = text with the host's project ("" forgets it). */
    remember: (key, value) => send("practiceRemember", { key, value }),
    /** The library's takes as [{ name, text }], the shape take-library.mjs's takesFrom reads (the trash left out by the shell). */
    async libraryTakes() {
      return (await loadAll({ formats: TAKE_FORMATS })).map(({ it, text }) => ({ name: it.file, text }));
    },
    /** The score-line models GloriArp keeps in the library (score-line-model), for replies: [{ title, text }]. */
    async libraryScoreModels() {
      return (await loadAll({ formats: ["score-line-model"] })).map(({ it, text }) => ({ title: it.title || it.file, text }));
    },
    takeFolders: () => ask("enkerliTakesList", {}, "enkerliTakes"),
    async read(path, file) {
      const got = await ask("enkerliTakeRead", { path, file }, "enkerliTakeFile", (p) => p.path === path && p.file === file);
      if (typeof got.b64 !== "string") throw new Error(got.error || "unreadable");
      return b64ToBytes(got.b64);
    },
    /**
     * Brings a take into the library (TakeMessages.hpp, enkerliTakeImport): `files` [{ name, data: Uint8Array }]
     * into Takes/<piece>/<folder>, then its item. Resolves with { ok, path?, item?, already?, error? }.
     */
    importTake: ({ piece, folder, files, itemText }) => ask("enkerliTakeImport",
      { piece, folder, files: files.map((f) => ({ name: f.name, b64: bytesToB64(f.data) })), item: itemText },
      "enkerliTakeImported", (p) => p.folder === folder),
    saveFile: (name, bytes) => send("enkerliSaveFile", { name, b64: bytesToB64(bytes) }),
    /** The open dialog; resolves with { name, bytes }, or never, when the musicker cancels (no answer comes). */
    openFile: (patterns) => new Promise((ok) => {
      const once = (p) => { const l = listeners.get("fileOpened"); l.splice(l.indexOf(once), 1); ok({ name: p.name || "file", bytes: b64ToBytes(p.b64 || "") }); };
      on("fileOpened", once);
      send("enkerliOpenFile", { patterns });
    }),
  };
}
