import type { Gesture, Harmonic } from '../types/clip';
import { playClair, bank } from '@enkerli/clair';

/**
 * Optional MIDI destination for playback. When one is set AND active, notes
 * are sent to it (external synth / another suite app) instead of the internal
 * oscillators — never both, so you don't hear a doubled, flammed clip.
 */
export interface MidiSink {
  active(): boolean;
  noteOn(note: number, velocity: number, channel?: number): void;
  noteOff(note: number, channel?: number): void;
  allNotesOff(channel?: number): void;
}

/**
 * WebAudio-based MIDI playback engine.
 * Schedules notes from gesture+harmonic data through Clair (packages/clair, a
 * sample-free electric piano in an AudioWorklet), or through triangle
 * oscillators where the browser has no AudioWorklet or Clair fails, or sends
 * them to a MIDI output when one is selected.
 * Pure class — no React dependency.
 */

/** How far ahead the notes start, so Clair's worklet is ready for the first one. */
const LEAD = 0.06;

export type PlaybackState = 'stopped' | 'playing' | 'paused';

export type PlaybackListener = (state: PlaybackState, currentTime: number) => void;

export class PlaybackEngine {
  private ctx: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private scheduledNodes: OscillatorNode[] = [];
  private state: PlaybackState = 'stopped';
  private startTime = 0;
  private pauseOffset = 0;
  private listener: PlaybackListener | null = null;
  private rafId: number | null = null;
  private totalDuration = 0;
  private midiOut: MidiSink | null = null;
  private midiTimers: ReturnType<typeof setTimeout>[] = [];
  private midiRouted = false; // did the current run send to MIDI (→ allNotesOff on stop)
  private clair: { stop(): void } | null = null;
  private run = 0; // which run a late Clair belongs to

  setListener(listener: PlaybackListener | null) {
    this.listener = listener;
  }

  /** Attach (or clear) a MIDI output destination. Takes effect next play(). */
  setMidiOut(sink: MidiSink | null) {
    this.midiOut = sink;
  }

  getState(): PlaybackState {
    return this.state;
  }

  getCurrentTime(): number {
    if (this.state === 'playing' && this.ctx) {
      return Math.max(0, this.ctx.currentTime - this.startTime) + this.pauseOffset;
    }
    return this.pauseOffset;
  }

  /**
   * Schedule and play all notes from a clip.
   */
  play(gesture: Gesture, harmonic: Harmonic, bpm: number) {
    // If paused, resume from where we left off
    if (this.state === 'paused' && this.ctx) {
      this.scheduleNotes(gesture, harmonic, bpm, this.pauseOffset);
      return;
    }

    // Fresh start
    this.stop();
    this.pauseOffset = 0;
    this.scheduleNotes(gesture, harmonic, bpm, 0);
  }

  private scheduleNotes(
    gesture: Gesture,
    harmonic: Harmonic,
    bpm: number,
    offsetSeconds: number,
  ) {
    this.ctx = new AudioContext();
    this.gainNode = this.ctx.createGain();
    this.gainNode.gain.value = 0.15; // Keep it gentle
    this.gainNode.connect(this.ctx.destination);

    const beatsPerSecond = bpm / 60;
    const ticksPerSecond = beatsPerSecond * gesture.ticks_per_beat;
    const offsetTicks = offsetSeconds * ticksPerSecond;

    this.scheduledNodes = [];
    this.midiTimers = [];
    // Decide the destination once per run: MIDI out (external synth / another
    // suite app) when a port is selected, else Clair, else the oscillators.
    this.midiRouted = !!this.midiOut && this.midiOut.active();
    const viaClair = !this.midiRouted && 'audioWorklet' in this.ctx;
    const t0 = this.ctx.currentTime + (this.midiRouted ? 0 : LEAD);   // MIDI out is timed from now
    const clairNotes: { t: number; end: number; n: number; vel: number }[] = [];
    let maxEndTime = 0;

    for (let i = 0; i < gesture.onsets.length; i++) {
      const onset = gesture.onsets[i]!;
      const duration = gesture.durations[i]!;
      const velocity = gesture.velocities[i]!;
      const pitch = harmonic.pitches[i]!;

      const noteStartTick = onset;
      const noteEndTick = onset + duration;

      // Skip notes that ended before our offset
      if (noteEndTick <= offsetTicks) continue;

      const startSec = Math.max(0, (noteStartTick - offsetTicks) / ticksPerSecond);
      const endSec = (noteEndTick - offsetTicks) / ticksPerSecond;

      if (endSec > maxEndTime) maxEndTime = endSec;

      if (this.midiRouted) {
        // Schedule MIDI note-on/off relative to now (startTime ≈ ctx.currentTime).
        const sink = this.midiOut!;
        this.midiTimers.push(setTimeout(() => sink.noteOn(pitch, velocity, 1), startSec * 1000));
        this.midiTimers.push(setTimeout(() => sink.noteOff(pitch, 1), endSec * 1000));
        continue;
      }

      if (viaClair) {
        clairNotes.push({ t: startSec, end: endSec, n: pitch, vel: velocity });
        continue;
      }
      this.oscillatorNote(pitch, velocity, t0 + startSec, t0 + endSec);
    }

    if (viaClair) this.playThroughClair(clairNotes, t0);
    this.totalDuration = offsetSeconds + maxEndTime;
    this.startTime = t0;
    this.state = 'playing';
    this.notify();
    this.startAnimationLoop();
  }

  /** Clair, or the oscillators for this run's notes if it can't start. */
  private playThroughClair(notes: { t: number; end: number; n: number; vel: number }[], t0: number) {
    const run = ++this.run, ctx = this.ctx!;
    playClair(ctx, notes, { patch: bank.Clearwater, when: t0, destination: this.gainNode!, gain: 4 })
      .then((h) => { if (run === this.run && this.ctx === ctx) this.clair = h; else h.stop(); })
      .catch((e) => {
        if (run !== this.run || this.ctx !== ctx) return;
        console.warn('Clair is unavailable here: the oscillators play instead', e);
        const now = ctx.currentTime;
        for (const n of notes) if (t0 + n.end > now) this.oscillatorNote(n.n, n.vel, Math.max(now, t0 + n.t), t0 + n.end);
      });
  }

  /** A triangle oscillator note, from `start` to `end` on the context's clock. */
  private oscillatorNote(pitch: number, velocity: number, start: number, end: number) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const noteGain = ctx.createGain();

    // Frequency from MIDI note
    osc.frequency.value = 440 * Math.pow(2, (pitch - 69) / 12);
    osc.type = 'triangle';

    // Velocity envelope
    const vol = (velocity / 127) * 0.8;
    noteGain.gain.setValueAtTime(0, start);
    noteGain.gain.linearRampToValueAtTime(vol, start + 0.005);
    noteGain.gain.setValueAtTime(vol * 0.7, end - 0.01);
    noteGain.gain.linearRampToValueAtTime(0, end);

    osc.connect(noteGain);
    noteGain.connect(this.gainNode!);

    osc.start(start);
    osc.stop(end + 0.01);

    this.scheduledNodes.push(osc);
  }

  pause() {
    if (this.state !== 'playing') return;
    this.pauseOffset = this.getCurrentTime();
    this.stopAudio();
    this.state = 'paused';
    this.notify();
  }

  stop() {
    this.stopAudio();
    this.pauseOffset = 0;
    this.state = 'stopped';
    this.notify();
  }

  private stopAudio() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    for (const osc of this.scheduledNodes) {
      try { osc.stop(); } catch { /* already stopped */ }
    }
    this.scheduledNodes = [];
    this.run++;   // a Clair still starting for this run stops when it arrives
    this.clair?.stop();
    this.clair = null;
    // Cancel any pending MIDI sends and silence notes already sounding.
    for (const t of this.midiTimers) clearTimeout(t);
    this.midiTimers = [];
    if (this.midiRouted && this.midiOut) this.midiOut.allNotesOff(1);
    if (this.ctx) {
      this.ctx.close();
      this.ctx = null;
    }
    this.gainNode = null;
  }

  private startAnimationLoop() {
    const tick = () => {
      if (this.state !== 'playing') return;

      const currentTime = this.getCurrentTime();
      this.notify();

      // Auto-stop at end
      if (currentTime >= this.totalDuration) {
        this.stop();
        return;
      }

      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private notify() {
    this.listener?.(this.state, this.getCurrentTime());
  }

  dispose() {
    this.stop();
    this.listener = null;
  }
}
