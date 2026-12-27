// SPDX-License-Identifier: CC0-1.0
/**
 * Checks for screenshots, off unless the address asks for them:
 *   ?audit=1      a line at the top of the page, in the flow so it covers nothing (the frame's foot included):
 *                 the page's scroll width against the window's width, red when the page is wider than the window.
 *   ?theme=dark   (or light) puts the page in that theme, for a headless browser that can't be told otherwise.
 * For the accent options page (accent-options.html), which shows each option in a frame:
 *   ?stripe=ink|accent  the frame's top stripe     ?ring=ink|accent   the focus ring
 *   ?band=ink|accent    the range slider's band    ?tonic=ink|accent  the tonic pad (ink: paper with a heavy ink edge)
 *   ?click=<css>  presses that control once the page has loaded (a phrase pill, so a passage shows)
 *   ?focus=<css>  focuses that control, and draws the ring on it even where the browser wouldn't show one
 *   ?scroll=<css> scrolls that part into the middle of the window
 */
const q = new URLSearchParams(location.search);
const theme = q.get("theme");
function applyTheme() { if (theme === "dark" || theme === "light") document.documentElement.dataset.theme = theme; }
if (theme) { applyTheme(); addEventListener("load", () => setTimeout(applyTheme, 50)); setTimeout(applyTheme, 300); }
if (q.has("audit")) {
  const line = document.createElement("div");
  line.className = "audit-line";
  line.setAttribute("aria-hidden", "true");
  const paint = () => {
    const sw = document.documentElement.scrollWidth, iw = innerWidth;
    line.textContent = `scrollWidth ${sw} · innerWidth ${iw}${sw > iw ? ` · ${sw - iw} px too wide` : " · fits"}`;
    line.classList.toggle("over", sw > iw);
    line.style.cssText = "display:block;width:fit-content;margin:0 0 10px;font:600 12px ui-monospace,monospace;padding:3px 8px;border-radius:6px;" + (sw > iw ? "background:#b3261e;color:#fff" : "background:#2d2b27;color:#fcfbf7");
  };
  const mount = () => { document.body.prepend(line); paint(); };
  if (document.body) mount(); else addEventListener("DOMContentLoaded", mount);
  addEventListener("load", () => setTimeout(paint, 400));
  addEventListener("resize", paint);
  setTimeout(paint, 1500);
}

const V = { stripe: q.get("stripe"), ring: q.get("ring"), band: q.get("band"), tonic: q.get("tonic") };
if (Object.values(V).some(Boolean) || q.has("focus")) {
  const ink = (on) => (on === "ink" ? "var(--es-fg)" : "var(--es-accent)");
  const css = [];
  if (V.stripe) css.push(`.mtf-head { box-shadow: inset 0 3px 0 ${ink(V.stripe)} !important; }`);
  if (V.ring) css.push(`.mtf :focus-visible, .mtf [data-show-focus] { outline: 3px solid ${ink(V.ring)} !important; outline-offset: 2px !important; }`);
  else css.push(`.mtf [data-show-focus] { outline: 3px solid var(--es-accent); outline-offset: 2px; }`);
  if (V.band) css.push(`.es-range-band { background: ${V.band === "ink" ? "var(--es-fg-2)" : "var(--es-accent)"} !important; }`);
  if (V.tonic === "ink") css.push(`svg [aria-label$="the tonic"] { fill: var(--es-bg-raised) !important; stroke: var(--es-fg) !important; stroke-width: 4px !important; }`,
    `svg [aria-label$="the tonic"] + text { fill: var(--es-fg) !important; font-weight: 800; }`);
  const style = document.createElement("style");
  style.textContent = css.join("\n");
  document.head.append(style);
}
if (q.has("click") || q.has("focus") || q.has("scroll")) {
  const act = () => {
    if (q.has("click") && !act.clicked) { const c = document.querySelector(q.get("click")); if (c) { c.click(); act.clicked = true; } }
    if (q.has("scroll")) document.querySelector(q.get("scroll"))?.scrollIntoView({ block: "center" });
    if (q.has("focus")) { const f = document.querySelector(q.get("focus")); if (f) { f.focus({ preventScroll: true }); f.setAttribute("data-show-focus", ""); } }
  };
  addEventListener("load", () => { setTimeout(act, 1200); setTimeout(act, 2600); });
}
