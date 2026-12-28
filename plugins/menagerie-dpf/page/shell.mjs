// Menagerie's page, its side of the shell: sending, asking and matching answers, and the page's worklet messages
// (apps/menagerie/worklet.js) in the shell's words (core/MenagerieCore.hpp). The shell answers by calling
// window.__ENKERLI__.receive(id, payload). Fieldwork's page/shell.mjs, with Menagerie's messages.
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

/**
 * The library's file name for an item (LIBRARY_SPEC: the title's plain letters, then the start of the id), as
 * SuiteLibrary.hpp accepts it: letters, digits, dots, dashes and underscores, ending in .json.
 */
export function libraryFileName(title, id, fallback = "sound") {
  const slug = String(title).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss").replace(/[Øø]/g, "o").replace(/[Œœ]/g, "oe")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || fallback;
  const tail = String(id).replace(/[^A-Za-z0-9]/g, "").slice(0, 8);
  return `${slug}-${tail}.json`;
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

/** Recordings as the shell takes them: each zone's Float32 samples as base64 (little-endian, as every browser). */
export function wireAssets(assets) {
  if (!assets) return null;
  const out = { ...assets };
  if (assets.samples) out.samples = assets.samples.map(({ data, ...z }) => (data ? { ...z, b64: bytesToB64(new Uint8Array(data.buffer, data.byteOffset, data.byteLength)) } : z));
  return out;
}
export const wirePreset = (p) => (p ? { ...p, assets: wireAssets(p.assets) } : p);

/** A preset that came back from the shell (the session): its recordings as Float32Arrays again. */
export function unwirePreset(p) {
  if (!p?.assets?.samples) return p;
  return { ...p, assets: { ...p.assets, samples: p.assets.samples.map(({ b64, ...z }) => {
    if (!b64) return z;
    const b = b64ToBytes(b64);
    return { ...z, data: new Float32Array(b.buffer, b.byteOffset, b.byteLength >> 2) };
  }) } };
}

/** The worklet's messages (page.mjs's vocabulary) as the shell's. */
export function workletMessages(m) {
  const out = [];
  if (m.preset) out.push(["menageriePreset", { preset: wirePreset(m.preset), drift: m.drift ?? null }]);
  else if (m.params) out.push(["menagerieParams", { params: m.params }]);
  if (m.drift !== undefined && !m.preset) out.push(["menagerieDrift", { drift: m.drift }]);
  if (m.plan) {
    const plan = { ...m.plan, a: wirePreset(m.plan.a), b: wirePreset(m.plan.b), ...(m.plan.bridge ? { bridge: wirePreset(m.plan.bridge) } : {}) };
    out.push(["menagerieMorph", { plan, t: m.t ?? 0 }]);
  } else if (m.t !== undefined) out.push(["menagerieT", { t: m.t }]);
  if (m.midi) out.push(["menagerieMidi", { bytes: Array.from(m.midi) }]);
  if (m.schedule) out.push(["menagerieSchedule", { events: m.schedule.map((e) => ({ t: e.t, bytes: Array.from(e.midi) })) }]);
  if (m.play && !m.preset) out.push(["menageriePlay", { play: m.play }]);
  if (m.rig) out.push(["menagerieRig", { rig: m.rig }]);
  if (m.tuning !== undefined) out.push(["menagerieTuning", { name: m.tuning?.name ?? "", pitches: m.tuning?.pitches ?? null, followMts: m.tuning?.followMts !== false }]);
  if (m.level !== undefined) out.push(["menagerieLevel", { db: m.level }]);
  if (m.report) out.push(["menagerieReport", null]);
  if (m.stop) out.push(["menagerieStop", null]);
  return out;
}
