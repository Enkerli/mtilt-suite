// The suite's shared playhead (plain JS).
declare module "@enkerli/ui/playhead" {
  export interface PlayheadFrame { beat: number | null; drawAt: number | null; text: string }
  export function createPlayhead(opts: {
    read: () => { playing?: boolean; beat?: number; bpm?: number; at?: number; travel?: number; direction?: string } | null;
    onFrame: (frame: PlayheadFrame) => void;
    lengthBeats?: () => number;
    beatsPerBar?: number;
    now?: () => number;
  }): { stop(): void; tick(): void };
}
