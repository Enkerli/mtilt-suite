// Fieldwork's page, its side of the shell: sending, asking and matching answers. The shell answers by calling
// window.__ENKERLI__.receive(id, payload). The Take Player's page/shell.mjs, cut down to what Fieldwork asks.
// Free of the DOM, so it is tested in Node (shell.test.mjs).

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

/** bridge: window.__ENKERLI__ ({ post(string) }); receive is set here. */
export function createShell(bridge, { timeoutMs = 20000 } = {}) {
  const waiting = [], listeners = new Map();
  bridge.receive = (id, payload) => {
    const i = waiting.findIndex((w) => w.id === id && w.match(payload || {}));
    if (i >= 0) { const [w] = waiting.splice(i, 1); clearTimeout(w.timer); w.ok(payload || {}); }
    for (const fn of listeners.get(id) || []) fn(payload || {});
  };
  const send = (id, payload = null) => bridge.post?.("enkerli " + JSON.stringify({ id, payload }));
  const ask = (id, payload, answer, match = () => true) => new Promise((ok, no) => {
    const w = { id: answer, match, ok, no };
    w.timer = setTimeout(() => { const i = waiting.indexOf(w); if (i >= 0) waiting.splice(i, 1); no(new Error(`no answer to ${id}`)); }, timeoutMs);
    waiting.push(w);
    send(id, payload);
  });
  const on = (id, fn) => { if (!listeners.has(id)) listeners.set(id, []); listeners.get(id).push(fn); };
  return { send, ask, on };
}

/** The voice's messages (page.mjs's vocabulary) as the shell's (core/FieldworkCore.hpp's). */
export function voiceMessages(m) {
  const out = [];
  if (m.study) out.push(["fieldworkStudy", { text: JSON.stringify(m.study) }]);
  if (m.midi) out.push(["fieldworkMidi", { bytes: Array.from(m.midi) }]);
  if (m.control) out.push(["fieldworkControl", { name: m.control[0], value: m.control[1] }]);
  if (m.legato !== undefined) out.push(["fieldworkLegato", { on: Boolean(m.legato) }]);
  if (m.useShape !== undefined) out.push(["fieldworkUseShape", { on: Boolean(m.useShape) }]);
  if (m.schedule) out.push(["fieldworkSchedule", { events: m.schedule.map((e) => ({ t: e.t, bytes: Array.from(e.midi) })) }]);
  if (m.stop) out.push(["fieldworkStop", null]);
  return out;
}

/** A library file name for a study item: the shell never replaces a file, so the id makes it new. */
export const libraryFileFor = (item) => `fieldwork-study-${item.id}.json`;

/** A library file name for a Sound lab preset (Menagerie's own naming: a slug of its title and the start of its id). */
export function presetFileFor(item) {
  const slug = String(item.title ?? "sound").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "sound";
  return `${slug}-${String(item.id).replace(/[^A-Za-z0-9]/g, "").slice(0, 8)}.json`;
}
