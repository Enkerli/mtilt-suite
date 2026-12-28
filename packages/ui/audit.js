// SPDX-License-Identifier: CC0-1.0
/**
 * Checks for screenshots, off unless the address asks for them:
 *   ?audit=1      a line at the top of the page, in the flow so it covers nothing: the page's scroll width against
 *                 the window's width, red with the excess when the page is wider than the window.
 *   ?theme=dark   (or light) puts the page in that theme for this visit, for a headless browser that can't be told
 *                 otherwise. Nothing is saved: the musicker's own choice in Display and play is left alone.
 * For development pages and screenshots. Import it for its effect: import "@enkerli/ui/audit".
 */
const q = new URLSearchParams(location.search);
const root = document.documentElement;

const theme = q.get("theme");
if (theme === "dark" || theme === "light") {
  const apply = () => { if (root.dataset.theme !== theme) root.dataset.theme = theme; };
  apply();
  // initTheme() puts the saved choice back when the page starts; the address wins
  new MutationObserver(apply).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
}

if (q.has("audit")) {
  const line = document.createElement("p");
  line.className = "es-audit-line";
  line.setAttribute("aria-hidden", "true");
  const paint = () => {
    const page = root.scrollWidth, win = innerWidth, over = page - win;
    line.textContent = `scrollWidth ${page} · innerWidth ${win} · ${over > 0 ? `${over} px too wide` : "fits"}`;
    line.style.cssText = `display:block;width:fit-content;margin:0 0 10px;padding:3px 8px;border-radius:6px;font:600 12px var(--es-font-mono, monospace);color:var(--es-bg-raised);background:var(${over > 0 ? "--es-danger" : "--es-fg"})`;
  };
  const mount = () => { document.body.prepend(line); paint(); };
  if (document.body) mount(); else addEventListener("DOMContentLoaded", mount);
  addEventListener("load", () => setTimeout(paint, 400));
  addEventListener("resize", paint);
  setTimeout(paint, 1500);
}
