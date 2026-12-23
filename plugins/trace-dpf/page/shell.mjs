// Trace's page, its side of the shell: sending, asking and matching answers. The shell answers by calling
// window.__ENKERLI__.receive(id, payload). Fieldwork's page/shell.mjs, cut down to what Trace asks.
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

/**
 * Gathers the shell's traceTake pieces into one recording. add(piece) returns
 * { sampleRate, channels: [Float32Array] } once the last piece is in, else null.
 */
export function takeCollector() {
  let pieces = [], count = 0;
  return {
    add(p) {
      if (p.index === 0) { pieces = []; count = p.count; }
      pieces[p.index] = p.b64 ? b64ToBytes(p.b64) : new Uint8Array(0);
      if (pieces.filter(Boolean).length < count) return null;
      const n = pieces.reduce((s, b) => s + b.length / 4, 0), x = new Float32Array(n);
      let at = 0;
      for (const b of pieces) { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); for (let i = 0; i < b.length; i += 4) x[at++] = v.getFloat32(i, true); }
      pieces = []; count = 0;
      return { sampleRate: p.sampleRate, channels: [x] };
    },
  };
}
