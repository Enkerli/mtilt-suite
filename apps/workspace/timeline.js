/**
 * Things to do at times to come, that can be held and taken up again.
 *
 * Every player on the page (a pattern, a groove, a tape) schedules off absolute times so that a loop never drifts.
 * Holding keeps what was still to come and moves it later by as long as the pause lasted, so Play goes on from the very
 * place where Pause stopped, in every lane at once. The clock and the timers can be given, for tests.
 */
export function createTimeline({ now = () => Date.now(), schedule = (fn, ms) => setTimeout(fn, ms), clear = (t) => clearTimeout(t) } = {}) {
  const coming = new Set(); // { at, fn, timer }
  let heldAt = null, shift = 0;

  function arm(entry) {
    entry.timer = schedule(() => { coming.delete(entry); entry.fn(); }, Math.max(0, entry.at + shift - now()));
  }
  return {
    /** The time as the music counts it: it stands still while held. */
    now: () => (heldAt ?? now()) - shift,
    at(at, fn) { const entry = { at, fn, timer: null }; coming.add(entry); if (heldAt === null) arm(entry); },
    hold() { if (heldAt !== null) return; heldAt = now(); for (const e of coming) clear(e.timer); },
    resume() { if (heldAt === null) return; shift += now() - heldAt; heldAt = null; for (const e of [...coming]) arm(e); },
    clear() { for (const e of coming) clear(e.timer); coming.clear(); heldAt = null; shift = 0; },
    get held() { return heldAt !== null; },
  };
}
