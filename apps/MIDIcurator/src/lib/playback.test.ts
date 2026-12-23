// PlaybackEngine MIDI routing: when a MidiSink is set and active, notes go to
// it (not the internal oscillators); stop() cancels pending sends and silences
// hanging notes. A minimal AudioContext stub stands in for Web Audio.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { PlaybackEngine, type MidiSink } from './playback';

// Clair, as the engine sees it: what it was asked to play, and whether it starts.
const clairCalls: { notes: { t: number; end: number; n: number; vel: number }[]; when?: number }[] = [];
let clairFails = false;
const clairStops = vi.fn();
vi.mock('@enkerli/clair', () => ({
  bank: { Clearwater: { release: 0.34 } },
  playClair: vi.fn(async (_ctx: unknown, notes: { t: number; end: number; n: number; vel: number }[], opts: { when?: number }) => {
    clairCalls.push({ notes, when: opts.when });
    if (clairFails) throw new Error('no worklet');
    return { stop: clairStops, done: new Promise(() => {}), start: opts.when };
  }),
}));
import type { Gesture, Harmonic } from '../types/clip';

let oscCount = 0;
class FakeOsc {
  frequency = { value: 0 };
  type = '';
  connect() {} start() {} stop() {}
  constructor() { oscCount++; }
}
class FakeGain { gain = { value: 0, setValueAtTime() {}, linearRampToValueAtTime() {} }; connect() {} }
class FakeAudioContext {
  currentTime = 0;
  destination = {};
  createOscillator() { return new FakeOsc(); }
  createGain() { return new FakeGain(); }
  close() {}
}

function gesture(): Gesture {
  return {
    onsets: [0, 480], durations: [240, 240], velocities: [100, 80],
    density: 0.5, syncopation_score: 0, avg_velocity: 90, velocity_variance: 10,
    avg_duration: 240, num_bars: 1, ticks_per_bar: 1920, ticks_per_beat: 480,
  };
}
function harmonic(): Harmonic { return { pitches: [60, 64], pitchClasses: [0, 4] }; }

function fakeSink(active: boolean) {
  const calls: string[] = [];
  const sink: MidiSink = {
    active: () => active,
    noteOn: (n, v, c) => calls.push(`on ${n} ${v} ${c}`),
    noteOff: (n, c) => calls.push(`off ${n} ${c}`),
    allNotesOff: (c) => calls.push(`panic ${c}`),
  };
  return { sink, calls };
}

beforeEach(() => {
  oscCount = 0;
  vi.useFakeTimers();
  (globalThis as unknown as { AudioContext: unknown }).AudioContext = FakeAudioContext;
  (globalThis as unknown as { requestAnimationFrame: unknown }).requestAnimationFrame = () => 0;
  (globalThis as unknown as { cancelAnimationFrame: unknown }).cancelAnimationFrame = () => {};
});
afterEach(() => { vi.useRealTimers(); });

/** A context with an AudioWorklet, where Clair can play. */
class WorkletAudioContext extends FakeAudioContext { audioWorklet = {}; }

describe('PlaybackEngine MIDI routing', () => {
  it('sends MIDI (not oscillators) when a sink is active', () => {
    const { sink, calls } = fakeSink(true);
    const engine = new PlaybackEngine();
    engine.setMidiOut(sink);
    engine.play(gesture(), harmonic(), 120);

    expect(oscCount).toBe(0);              // no internal oscillators
    vi.advanceTimersByTime(2000);          // let all note-on/off timers fire
    expect(calls).toContain('on 60 100 1');
    expect(calls).toContain('on 64 80 1');
    expect(calls).toContain('off 60 1');
    expect(calls).toContain('off 64 1');
  });

  it('uses oscillators when no sink / inactive sink', () => {
    const { sink } = fakeSink(false);
    const engine = new PlaybackEngine();
    engine.setMidiOut(sink);
    engine.play(gesture(), harmonic(), 120);
    expect(oscCount).toBe(2);              // two notes → two oscillators
  });

  it('stop() cancels pending sends and silences hanging notes', () => {
    const { sink, calls } = fakeSink(true);
    const engine = new PlaybackEngine();
    engine.setMidiOut(sink);
    engine.play(gesture(), harmonic(), 120);
    engine.stop();                         // before any timer fires
    const afterStop = [...calls];
    vi.advanceTimersByTime(2000);
    expect(calls).toEqual(afterStop);      // no note-ons fired after stop
    expect(afterStop).toContain('panic 1'); // …and everything was silenced
  });
});

describe('PlaybackEngine through Clair', () => {
  beforeEach(() => {
    clairCalls.length = 0; clairFails = false; clairStops.mockClear();
    (globalThis as unknown as { AudioContext: unknown }).AudioContext = WorkletAudioContext;
  });

  it('plays the notes through Clair where there is an AudioWorklet, no oscillators', async () => {
    const engine = new PlaybackEngine();
    engine.play(gesture(), harmonic(), 120);
    await Promise.resolve();
    expect(oscCount).toBe(0);
    expect(clairCalls).toHaveLength(1);
    expect(clairCalls[0]!.notes).toEqual([{ t: 0, end: 0.25, n: 60, vel: 100 }, { t: 0.5, end: 0.75, n: 64, vel: 80 }]);
    expect(clairCalls[0]!.when).toBeCloseTo(0.06);
    expect(engine.getCurrentTime()).toBe(0);   // the clock waits for the first note
  });

  it('falls back to the oscillators when Clair cannot start', async () => {
    clairFails = true;
    const engine = new PlaybackEngine();
    engine.play(gesture(), harmonic(), 120);
    for (let i = 0; i < 5; i++) await Promise.resolve();
    expect(oscCount).toBe(2);
  });

  it('stop() silences Clair', async () => {
    const engine = new PlaybackEngine();
    engine.play(gesture(), harmonic(), 120);
    await Promise.resolve(); await Promise.resolve();
    engine.stop();
    expect(clairStops).toHaveBeenCalled();
  });
});
