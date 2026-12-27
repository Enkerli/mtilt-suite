// SPDX-License-Identifier: CC0-1.0
/** The frame around every piece of the suite. See plugin-frame.js. */
export interface FrameAction { label: string; run: () => unknown }
export type StatusItem = string | { text: string; on?: boolean; open?: () => void; word?: string } | null;
export interface FrameOptions {
  /** A piece's id: a key of FRAME_PIECES. */
  app: string;
  name?: string; kind?: string; side?: "play" | "study";
  shell?: boolean;
  content?: Element;
  midi?: object | null;
  library?: object | null;
  /** What the foot says when nothing has happened yet. */
  idle?: string;
}
export interface PluginFrame {
  readonly root: HTMLElement; readonly head: HTMLElement; readonly slot: HTMLElement; readonly body: HTMLElement;
  readonly status: HTMLElement; readonly foot: HTMLElement; readonly shell: boolean;
  /** Display and play, MIDI, Library. */
  readonly cluster: { update(next: { midi?: object | null; library?: object | null }): void; destroy(): void } | null;
  setCurrent(now?: { label?: string; detail?: string; changed?: boolean }): void;
  setStatus(status?: { input?: StatusItem; output?: StatusItem; clock?: StatusItem; extra?: StatusItem }): void;
  setLevel(level: { peak: number; rms?: number } | null): void;
  say(text: string): void;
  confirm(text: string, actions?: FrameAction[]): void;
}
export function mountPluginFrame(o: FrameOptions): PluginFrame;
export const FRAME_PIECES: Readonly<Record<string, { name: string; kind: string; side: "play" | "study"; icon: string }>>;
