// SPDX-License-Identifier: CC0-1.0
// Menagerie in an AudioWorklet: one preset on its engine, or a morph between two, with an optional drift, played
// through the expressive player (MPE, breath, legato and glide, the pedal, a tuning: packages/menagerie/src/player.js).
import { getEngine } from "../../packages/menagerie/src/engines/index.js";
import { MorphPlayer } from "../../packages/menagerie/src/morph.js";
import { Drift } from "../../packages/menagerie/src/evolve.js";
import { Player } from "../../packages/menagerie/src/player.js";
import { playFor, normalizePlay, normalizeRig } from "../../packages/menagerie/src/play.js";

class MenagerieVoice extends AudioWorkletProcessor {
  constructor() {
    super();
    this.host = null; this.morph = null; this.drift = null; this.gain = 1; this.level = 1; this.queue = [];
    this.play = normalizePlay(); this.rig = normalizeRig(); this.tuning = null;
    this.port.onmessage = (e) => {
      const m = e.data;
      if (m.level !== undefined) this.level = m.level <= -60 ? 0 : 10 ** (m.level / 20);   // the output, after the sound's trim
      if (m.rig) { this.rig = normalizeRig(m.rig, this.rig); for (const p of this.players()) p.setRig(this.rig); }
      if (m.tuning !== undefined) { this.tuning = m.tuning?.pitches ?? null; for (const p of this.players()) p.setTuning(this.tuning); }
      if (m.preset) {
        const p = m.preset, was = this.morph ? [...this.morph.hosts.values()][0] : this.host;
        this.play = playFor(p);
        if (!this.host || this.morph || this.host.engine.id !== p.engine) {
          for (const x of this.players()) x.allOff();
          this.host = this.player(getEngine(p.engine));
          if (was) this.host.takeControllers(was);
        } else this.host.setPlay(this.play);
        if (p.assets) this.host.setAssets(p.assets);
        this.host.setParams(p.params); this.gain = 10 ** ((p.level ?? 0) / 20); this.morph = null;
        this.drift = m.drift ? new Drift(p, m.drift) : null;
      }
      if (m.play && !m.preset) { this.play = normalizePlay(m.play, this.play); for (const p of this.players()) p.setPlay(this.play); }
      if (m.params && this.host) { this.host.setParams(m.params); if (this.drift) this.drift = new Drift({ engine: this.host.engine.id, params: m.params }, { width: this.drift.width, rate: this.drift.rate }); }
      if (m.drift !== undefined && !m.preset && this.host) this.drift = m.drift ? new Drift({ engine: this.host.engine.id, params: this.host.params }, m.drift) : null;
      if (m.plan) {
        for (const x of this.players()) x.allOff();
        this.play = playFor(m.plan.a);
        this.morph = new MorphPlayer(m.plan, sampleRate, { make: (engine, sr) => this.player(engine, sr) });
        this.morph.setT(m.t ?? 0); this.gain = 1; this.drift = null;
      }
      if (m.t !== undefined && this.morph) this.morph.setT(m.t);
      if (m.midi) this.midi(m.midi);
      if (m.report && this.host && !this.morph) this.port.postMessage({ params: { ...this.host.params } });
      if (m.schedule) { for (const ev of m.schedule) this.queue.push({ at: currentTime + 0.05 + ev.t, midi: ev.midi }); this.queue.sort((a, b) => a.at - b.at); }
      if (m.stop) { this.queue = []; for (const p of this.players()) p.allOff(); }
    };
  }
  player(engine, sr = sampleRate) {
    const p = new Player(engine, sr, { play: this.play, rig: this.rig });
    if (this.tuning) p.setTuning(this.tuning);
    return p;
  }
  players() { return this.morph ? [...this.morph.hosts.values()] : this.host ? [this.host] : []; }
  midi(d) {
    if (this.morph) {
      // the mod wheel moves the morph
      if ((d[0] & 0xf0) === 0xb0 && d[1] === 1) { this.morph.setT(d[2] / 127); this.port.postMessage({ t: d[2] / 127 }); return; }
      this.morph.midi(d);
      return;
    }
    this.host?.midi(d);
  }
  process(_in, outputs) {
    const out = outputs[0], L = out[0];
    if (!L) return true;
    L.fill(0);
    const end = currentTime + L.length / sampleRate;
    let pos = 0;
    const render = (a, b) => { if (this.morph) this.morph.render(L, a, b); else this.host?.render(L, a, b); };
    while (this.queue.length && this.queue[0].at < end) {
      const ev = this.queue.shift(), at = Math.max(0, Math.min(L.length, Math.round((ev.at - currentTime) * sampleRate)));
      if (at > pos) { render(pos, at); pos = at; }
      this.midi(ev.midi);
    }
    if (pos < L.length) render(pos, L.length);
    if (this.drift && this.host && !this.morph) this.host.setParams(this.drift.step(L.length / sampleRate));
    for (let i = 0; i < L.length; i++) { const v = L[i] * 0.5 * this.gain * this.level; L[i] = v / Math.sqrt(1 + v * v); }
    for (let c = 1; c < out.length; c++) out[c].set(L);
    return true;
  }
}
registerProcessor("menagerie-voice", MenagerieVoice);
