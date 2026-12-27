// SPDX-License-Identifier: CC0-1.0
/**
 * Sound for the from-scratch prototypes: Menagerie's real engines, through the same AudioWorklet the Menagerie page
 * uses (apps/menagerie/worklet.js), played as MPE so that every touch has its own unquantized pitch, slide (CC74)
 * and pressure. Where the worklet can't load (an old browser, a sandbox that refuses it), a small oscillator voice
 * answers the same messages, so the layouts can still be tried; the status row says which one is playing.
 *
 *   const voice = await openVoice();            // from a click: browsers start audio only on a gesture
 *   voice.load(preset);                         // a menagerie-preset (makePreset / studyPreset)
 *   const mpe = createMpe(voice);
 *   mpe.on("touch-1", 61.37, { timbre: 0.4 }); mpe.move("touch-1", 62.1); mpe.off("touch-1");
 */
import { hz } from "./set.js";

let shared = null;

/** The one voice of the page (each prototype plays one sound at a time). */
export function openVoice() {
  if (!shared) shared = makeVoice().catch((err) => { shared = null; throw err; });
  return shared;
}

async function makeVoice() {
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AC) throw new Error("This browser can't make sound.");
  const ctx = new AC({ latencyHint: "interactive" });
  if (ctx.state === "suspended") await ctx.resume().catch(() => {});
  const out = ctx.createGain();
  out.gain.value = 0.9;
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 1024;
  out.connect(analyser);
  analyser.connect(ctx.destination);
  const listeners = new Set();
  let post, kind;
  try {
    await ctx.audioWorklet.addModule(new URL("../../../apps/menagerie/worklet.js", import.meta.url));
    const node = new AudioWorkletNode(ctx, "menagerie-voice", { numberOfInputs: 0, outputChannelCount: [2] });
    node.connect(out);
    node.port.onmessage = (e) => { for (const f of listeners) f(e.data); };
    post = (m) => node.port.postMessage(m);
    kind = "menagerie";
  } catch {
    const simple = simpleVoice(ctx, out);
    post = simple.post;
    kind = "simple";
  }
  post({ rig: { mpe: true, bend: 2, memberBend: 48 } });
  return {
    ctx, analyser, kind,
    /** Words for the status row. */
    get outputWords() { return kind === "menagerie" ? "This browser · Menagerie engines" : "This browser · simple tone (engines unavailable here)"; },
    load(preset, drift = null) { post({ preset, drift }); },
    params(params) { post({ params }); },
    drift(d) { post({ drift: d }); },
    play(p) { post({ play: p }); },
    tuning(t) { post({ tuning: t }); },
    /** Ask where a wandering sound has got to; the answer comes to onMessage as { params }. */
    report() { post({ report: true }); },
    midi(bytes) { post({ midi: bytes }); },
    /** [{ t: seconds from now, midi: [..] }] */
    schedule(events) { post({ schedule: events }); },
    stop() { post({ stop: true }); },
    onMessage(f) { listeners.add(f); return () => listeners.delete(f); },
    /** A short click for count-ins and the beat (not through the synth). */
    click(at = 0, strong = false) {
      const t = ctx.currentTime + Math.max(0, at), o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = strong ? 1760 : 1200;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(strong ? 0.35 : 0.2, t + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
      o.connect(g).connect(ctx.destination);
      o.start(t); o.stop(t + 0.06);
    },
  };
}

/**
 * MPE, lower zone: a channel per sounding note (2–16), its pitch as the nearest note plus a bend on a ±48 semitone
 * range, its slide as CC74, its pressure as channel pressure. Pitch is never rounded: 61.37 sounds as 61.37.
 */
export function createMpe(voice) {
  const free = Array.from({ length: 15 }, (_, i) => i + 1); // channel index 1..15 = MIDI channels 2..16
  const live = new Map();
  const bendBytes = (semis) => { const v = Math.max(0, Math.min(16383, Math.round(8192 + (semis / 48) * 8192))); return [v & 127, v >> 7]; };
  const send = (b) => voice.midi(b);
  return {
    get count() { return live.size; },
    on(id, pitch, { velocity = 96, timbre = 0.5, press = 0.5 } = {}) {
      if (live.has(id)) this.off(id);
      const ch = free.shift() ?? 1, note = Math.max(0, Math.min(127, Math.round(pitch)));
      const [l, m] = bendBytes(pitch - note);
      send([0xe0 | ch, l, m]);
      send([0xb0 | ch, 74, Math.round(timbre * 127)]);
      send([0xd0 | ch, Math.round(press * 127)]);
      send([0x90 | ch, note, Math.max(1, Math.min(127, velocity))]);
      live.set(id, { ch, note });
    },
    move(id, pitch, { timbre, press } = {}) {
      const v = live.get(id);
      if (!v) return;
      const [l, m] = bendBytes(pitch - v.note);
      send([0xe0 | v.ch, l, m]);
      if (timbre != null) send([0xb0 | v.ch, 74, Math.round(timbre * 127)]);
      if (press != null) send([0xd0 | v.ch, Math.round(press * 127)]);
    },
    off(id) {
      const v = live.get(id);
      if (!v) return;
      send([0x80 | v.ch, v.note, 64]);
      live.delete(id);
      if (v.ch !== 1) free.push(v.ch);
    },
    allOff() { for (const id of [...live.keys()]) this.off(id); },
  };
}

/** A plain note (quantized) on channel 1, for phrases and replies: [{ t, pitch, dur, velocity }] → schedule. */
export function phraseEvents(notes) {
  const ev = [];
  for (const n of notes) {
    const p = Math.round(n.pitch), v = n.velocity ?? 90;
    ev.push({ t: n.t, midi: [0x90, p, v] }, { t: n.t + n.dur, midi: [0x80, p, 64] });
  }
  return ev.sort((a, b) => a.t - b.t);
}

/** The fallback: one sine-and-triangle voice per channel that follows note, bend, slide and pressure. */
function simpleVoice(ctx, out) {
  const ch = Array.from({ length: 16 }, () => ({ bend: 0, timbre: 0.5, press: 0.5, voices: new Map() }));
  const queue = [];
  let timer = null;
  const apply = (v, c) => {
    const t = ctx.currentTime;
    v.osc.frequency.setTargetAtTime(hz(v.note + c.bend), t, 0.008);
    v.filter.frequency.setTargetAtTime(500 + c.timbre * 5000, t, 0.02);
    v.amp.gain.setTargetAtTime(0.12 + c.press * 0.12, t, 0.02);
  };
  const midi = (d) => {
    const k = d[0] & 0xf0, c = ch[d[0] & 15];
    if (k === 0x90 && d[2] > 0) {
      const osc = ctx.createOscillator(), filter = ctx.createBiquadFilter(), amp = ctx.createGain();
      osc.type = "triangle"; filter.type = "lowpass"; amp.gain.value = 0;
      osc.connect(filter).connect(amp).connect(out);
      const v = { osc, filter, amp, note: d[1] };
      c.voices.get(d[1])?.release?.();
      v.release = () => { const t = ctx.currentTime; amp.gain.cancelScheduledValues(t); amp.gain.setTargetAtTime(0, t, 0.08); osc.stop(t + 0.6); };
      c.voices.set(d[1], v);
      osc.start();
      apply(v, c);
    } else if (k === 0x80 || (k === 0x90 && d[2] === 0)) { c.voices.get(d[1])?.release(); c.voices.delete(d[1]); }
    else if (k === 0xe0) { c.bend = ((((d[2] << 7) | d[1]) - 8192) / 8192) * ((d[0] & 15) === 0 ? 2 : 48); for (const v of c.voices.values()) apply(v, c); }
    else if (k === 0xb0 && d[1] === 74) { c.timbre = d[2] / 127; for (const v of c.voices.values()) apply(v, c); }
    else if (k === 0xd0) { c.press = d[1] / 127; for (const v of c.voices.values()) apply(v, c); }
  };
  const pump = () => {
    const now = ctx.currentTime;
    while (queue.length && queue[0].at <= now + 0.01) midi(queue.shift().midi);
    timer = queue.length ? setTimeout(pump, 5) : null;
  };
  return {
    post(m) {
      if (m.midi) midi(m.midi);
      if (m.schedule) { for (const e of m.schedule) queue.push({ at: ctx.currentTime + 0.05 + e.t, midi: e.midi }); queue.sort((a, b) => a.at - b.at); if (!timer) pump(); }
      if (m.stop) { queue.length = 0; for (const c of ch) { for (const v of c.voices.values()) v.release(); c.voices.clear(); } }
    },
  };
}
