// SPDX-License-Identifier: CC0-1.0
// The lesson's sound: a small choir of oscillators, looping over the tune. Notes are asked for a moment before they
// sound, so a change to the role is heard at once, without stopping.
const AHEAD = 0.12, EVERY = 25;

export function makePlayer({ beat, end, bpm = 92, notes }) {
  const perTick = 60 / bpm / beat;
  let ac = null, out = null, timer = null, zero = 0, done = 0, held = null;   // held: the tick a pause waits at

  function sound({ pitch, durationTicks, loud, bass }, when) {
    const hz = 440 * 2 ** ((pitch - 69) / 12), stop = when + Math.max(0.06, durationTicks * perTick);
    const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
    o.type = bass ? "sawtooth" : "triangle";
    o.frequency.value = hz;
    f.type = "lowpass"; f.frequency.value = bass ? Math.max(500, hz * 5) : 1800;
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(loud, when + (bass ? 0.008 : 0.04));
    g.gain.setTargetAtTime(loud * 0.7, when + 0.05, 0.2);
    g.gain.setTargetAtTime(0, stop, bass ? 0.03 : 0.07);
    o.connect(f).connect(g).connect(out);
    o.start(when); o.stop(stop + 0.5);
  }

  // Ticks run on without wrapping; `done` is how far notes have been asked for.
  function fill() {
    const to = (ac.currentTime + AHEAD - zero) / perTick;
    if (to <= done) return;
    // A page asleep in the background wakes up late: skip what is already past.
    done = Math.max(done, (ac.currentTime - zero) / perTick);
    for (let loop = Math.floor(done / end); loop * end < to; loop++) {
      for (const n of notes()) {
        const t = loop * end + n.startTick;
        if (t >= done && t < to) sound(n, zero + t * perTick);
      }
    }
    done = to;
  }

  return {
    get playing() { return timer !== null; },
    /** Where the tune is now, in ticks: where a pause waits, or null before it has played. */
    tick() { return timer === null ? held : Math.max(0, (ac.currentTime - zero) / perTick) % end; },
    async start() {
      if (timer !== null) return;
      ac ??= new AudioContext();
      await ac.resume();
      if (timer !== null) return;
      out = ac.createGain(); out.gain.value = 0.8; out.connect(ac.destination);
      const from = held ?? 0;   // a pause goes on from where it was
      zero = ac.currentTime + 0.08 - from * perTick; done = from; held = null;
      timer = setInterval(fill, EVERY);
      fill();
    },
    /** Back to the start, playing or not. */
    rewind() {
      if (timer === null) { held = null; return; }
      zero = ac.currentTime + 0.05; done = 0;
    },
    pause() {
      if (timer === null) return;
      held = this.tick();
      clearInterval(timer); timer = null;
      const old = out;
      old.gain.setTargetAtTime(0, ac.currentTime, 0.02);
      setTimeout(() => old.disconnect(), 300);
    },
  };
}
