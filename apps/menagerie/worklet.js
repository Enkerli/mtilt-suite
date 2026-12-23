// SPDX-License-Identifier: CC0-1.0
// Menagerie in an AudioWorklet: one preset on its engine, or a morph between two, with an optional drift.
import { Host } from "../../packages/menagerie/src/engine.js";
import { getEngine } from "../../packages/menagerie/src/engines/index.js";
import { MorphPlayer } from "../../packages/menagerie/src/morph.js";
import { Drift } from "../../packages/menagerie/src/evolve.js";

class MenagerieVoice extends AudioWorkletProcessor {
  constructor() {
    super();
    this.host = null; this.morph = null; this.drift = null; this.gain = 1; this.queue = [];
    this.port.onmessage = (e) => {
      const m = e.data;
      if (m.preset) {
        const p = m.preset;
        if (!this.host || this.host.engine.id !== p.engine) { this.host?.allOff(); this.host = new Host(getEngine(p.engine), sampleRate, { voices: 8 }); }
        if (p.assets) this.host.setAssets(p.assets);
        this.host.setParams(p.params); this.gain = 10 ** ((p.level ?? 0) / 20); this.morph = null;
        this.drift = m.drift ? new Drift(p, m.drift) : null;
      }
      if (m.params && this.host) { this.host.setParams(m.params); if (this.drift) this.drift = new Drift({ engine: this.host.engine.id, params: m.params }, { width: this.drift.width, rate: this.drift.rate }); }
      if (m.drift !== undefined && !m.preset && this.host) this.drift = m.drift ? new Drift({ engine: this.host.engine.id, params: this.host.params }, m.drift) : null;
      if (m.plan) { this.host?.allOff(); this.morph = new MorphPlayer(m.plan, sampleRate); this.morph.setT(m.t ?? 0); this.gain = 1; this.drift = null; }
      if (m.t !== undefined && this.morph) this.morph.setT(m.t);
      if (m.midi) this.midi(m.midi);
      if (m.report && this.host) this.port.postMessage({ params: { ...this.host.params } });
      if (m.schedule) { for (const ev of m.schedule) this.queue.push({ at: currentTime + 0.05 + ev.t, midi: ev.midi }); this.queue.sort((a, b) => a.at - b.at); }
      if (m.stop) { this.queue = []; this.host?.allOff(); if (this.morph) for (let n = 0; n < 128; n++) this.morph.noteOff(n); }
    };
  }
  midi(d) {
    if (this.morph) {
      const k = d[0] & 0xf0;
      if (k === 0x90 && d[2] > 0) this.morph.noteOn(d[1], d[2] / 127);
      else if (k === 0x80 || k === 0x90) this.morph.noteOff(d[1]);
      else if (k === 0xb0 && d[1] === 1) { this.morph.setT(d[2] / 127); this.port.postMessage({ t: d[2] / 127 }); } // the mod wheel moves the morph
      else if (k === 0xb0 && (d[1] === 2 || d[1] === 11)) this.morph.setExpr("press", d[2] / 127);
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
    if (this.drift && this.host) this.host.setParams(this.drift.step(L.length / sampleRate));
    for (let i = 0; i < L.length; i++) { const v = L[i] * 0.5 * this.gain; L[i] = v / Math.sqrt(1 + v * v); }
    for (let c = 1; c < out.length; c++) out[c].set(L);
    return true;
  }
}
registerProcessor("menagerie-voice", MenagerieVoice);
