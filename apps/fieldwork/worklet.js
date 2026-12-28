// SPDX-License-Identifier: CC0-1.0
// Fieldwork's worklet processors: the study's voice and a recorder for probes. (Making sounds on Menagerie's
// engines is the Lab's now, apps/lab, with Menagerie's own worklet.)
import { StudySynth } from "../../packages/fieldwork/src/voice.js";

class FieldworkVoice extends AudioWorkletProcessor {
  constructor() {
    super();
    this.synth = new StudySynth(sampleRate);
    this.queue = [];
    this.port.onmessage = (e) => {
      const m = e.data;
      if (m.study) this.synth.load(m.study);
      if (m.midi) this.synth.midi(m.midi);
      if (m.control) this.synth.setControl(m.control[0], m.control[1]);
      if (m.legato !== undefined) this.synth.legato = m.legato;
      if (m.useShape !== undefined) this.synth.useShape = m.useShape;
      if (m.schedule) { for (const ev of m.schedule) this.queue.push({ at: currentTime + 0.05 + ev.t, midi: ev.midi }); this.queue.sort((a, b) => a.at - b.at); }
      if (m.stop) { this.queue = []; this.synth.allOff(true); }
    };
  }
  process(_inputs, outputs) {
    const out = outputs[0];
    const L = out[0];
    if (!L) return true;
    L.fill(0);
    const blockEnd = currentTime + L.length / sampleRate;
    let pos = 0;
    while (this.queue.length && this.queue[0].at < blockEnd) {
      const ev = this.queue.shift();
      const at = Math.max(0, Math.min(L.length, Math.round((ev.at - currentTime) * sampleRate)));
      if (at > pos) { this.synth.render(L, pos, at); pos = at; }
      this.synth.midi(ev.midi);
    }
    if (pos < L.length) this.synth.render(L, pos, L.length);
    for (let c = 1; c < out.length; c++) out[c].set(L);
    return true;
  }
}

class FieldworkRecorder extends AudioWorkletProcessor {
  constructor() { super(); this.on = false; this.port.onmessage = (e) => { this.on = Boolean(e.data.on); }; }
  process(inputs) {
    const ch = inputs[0]?.[0];
    if (this.on && ch) this.port.postMessage(ch.slice(0));
    return true;
  }
}

registerProcessor("fieldwork-voice", FieldworkVoice);
registerProcessor("fieldwork-recorder", FieldworkRecorder);
