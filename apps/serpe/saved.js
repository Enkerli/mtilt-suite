/**
 * What this page remembers between visits, in the browser's storage, under "serpe.".
 *
 * The storage holds text and nothing else. A switch turned off came back as the text "false", which counts as on, and
 * the lanes' routing came back as "[object Object]": so a switch is read with flag() and anything with parts with
 * json(), never with get().
 */
const at = (k) => `serpe.${k}`;
const read = (k) => { try { return localStorage.getItem(at(k)); } catch { return null; } };

export const saved = {
  get: (k, d) => read(k) ?? d,
  flag: (k, d = false) => { const v = read(k); return v == null ? d : v === 'true' || v === '1'; },
  number: (k, d) => { const v = read(k); const n = v == null || v === '' ? NaN : Number(v); return Number.isFinite(n) ? n : d; },
  json: (k, d) => { try { return JSON.parse(read(k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(at(k), typeof v === 'object' && v !== null ? JSON.stringify(v) : String(v)); } catch { /* storage unavailable */ } },
};
