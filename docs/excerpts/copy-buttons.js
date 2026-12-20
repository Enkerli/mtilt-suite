/**
 * The Copy buttons on the excerpts index (index.html, written by
 * tools/player-kit/excerpt.mjs --index). Each button carries the embed code it
 * copies in data-copy.
 *
 * Kept in a file rather than inline so the page's Content Security Policy can
 * refuse inline script (tools/csp.mjs). The clipboard can be refused (an
 * insecure context, or a browser asking first); the button then says to select
 * and copy by hand rather than claiming it worked.
 */
for (const b of document.querySelectorAll("[data-copy]")) b.onclick = async () => {
  try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Copied"; } catch { b.textContent = "Select and copy"; }
  setTimeout(() => (b.textContent = "Copy"), 1600);
};
