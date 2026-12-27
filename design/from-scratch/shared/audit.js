// SPDX-License-Identifier: CC0-1.0
/**
 * Checks for screenshots, off unless the address asks for them:
 *   ?audit=1      a small line in the bottom-left corner: the page's scroll width against the window's width,
 *                 red when the page is wider than the window (it would scroll sideways).
 *   ?theme=dark   (or light) puts the page in that theme, for a headless browser that can't be told otherwise.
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
    line.style.cssText = "position:fixed;left:6px;bottom:6px;z-index:9999;font:600 12px ui-monospace,monospace;padding:3px 8px;border-radius:6px;pointer-events:none;" + (sw > iw ? "background:#b3261e;color:#fff" : "background:#2d2b27;color:#fcfbf7");
  };
  const mount = () => { document.body.append(line); paint(); };
  if (document.body) mount(); else addEventListener("DOMContentLoaded", mount);
  addEventListener("load", () => setTimeout(paint, 400));
  addEventListener("resize", paint);
  setTimeout(paint, 1500);
}
