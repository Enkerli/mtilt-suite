// SPDX-License-Identifier: CC0-1.0
/**
 * The first-run door: one small link, "New here? First sounds", that a piece
 * shows the first time someone opens it on the suite's site, until they have
 * been to First sounds (apps/first-sounds) or closed the link.
 *
 * Why it lives here: every piece that mounts the shared frame (global-cluster)
 * gets it without its own code, so there is one first moment across the suite
 * (the suite review of 2026-12-23 found none, and the doodler persona needs
 * one most: docs/personas.md).
 *
 * Where it shows, and where it never does:
 *  - only on the suite's own site (mtilt.ca, or its GitHub Pages copy), on a
 *    page under /apps/, so a plugin's WebView, a local file and a test page
 *    never see it;
 *  - never once First sounds has been opened on this device (it writes
 *    "mtilt:first-sounds:seen" on its first sound) or the link was closed.
 *
 * Nothing is sent anywhere; the two marks live in this browser's storage.
 */

export const SEEN_KEY = "mtilt:first-sounds:seen";
export const CLOSED_KEY = "mtilt:first-sounds:nudge-closed";
const SITE = /(^|\.)mtilt\.ca$|^enkerli\.github\.io$/;

const storage = () => { try { return globalThis.localStorage ?? null; } catch { return null; } };

/**
 * Where First sounds is from this page, or null when the link shouldn't show.
 * @param {{protocol:string, hostname:string, pathname:string}} loc
 * @param {{getItem(k:string): string|null}|null} store
 * @returns {string|null}
 */
export function firstRunHref(loc, store = storage()) {
  if (!loc || !/^https?:$/.test(loc.protocol) || !SITE.test(loc.hostname)) return null;
  const at = loc.pathname.indexOf("/apps/");
  if (at < 0) return null;
  if (loc.pathname.slice(at).startsWith("/apps/first-sounds/")) return null;
  try { if (store?.getItem(SEEN_KEY) || store?.getItem(CLOSED_KEY)) return null; } catch { /* no storage: show it */ }
  return loc.pathname.slice(0, at) + "/apps/first-sounds/";
}

/**
 * Put the link in `host` if it should show. Returns the element, or null.
 * The link and its close button are each one tab stop, with plain words.
 * @param {HTMLElement} host
 * @param {{location?: Location, store?: Storage|null}} [opts]
 */
export function mountFirstRun(host, { location = globalThis.location, store = storage() } = {}) {
  const href = firstRunHref(location, store);
  if (!href || !host || !globalThis.document) return null;
  const box = document.createElement("span");
  box.className = "es-first-run";
  box.style.cssText = "display:inline-flex;align-items:center;gap:2px";
  const a = document.createElement("a");
  a.className = "es-btn es-small";
  a.href = href;
  a.textContent = "New here? First sounds";
  a.title = "A one-minute start: touch, draw, listen, keep it. No music words needed.";
  const x = document.createElement("button");
  x.type = "button";
  x.className = "es-btn es-small";
  x.textContent = "×";
  x.setAttribute("aria-label", "Hide the First sounds link");
  x.addEventListener("click", () => {
    try { store?.setItem(CLOSED_KEY, new Date().toISOString().slice(0, 10)); } catch { /* still hide it */ }
    box.remove();
  });
  box.append(a, x);
  host.appendChild(box);
  return box;
}
