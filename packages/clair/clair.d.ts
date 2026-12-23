// SPDX-License-Identifier: CC0-1.0
// Types for clair.mjs (Clair EP 0.1's own module, built from src/).
export interface Patch {
  body: number; bell: number; ratio: number; stretch: number; strike: number; decay: number;
  ring: number; release: number; shimmer: number; space: number; tremolo: number;
  sustain: number; slide: number; press: number; breath: number; velocity: number; trim: number;
}
export const base: Patch;
export const bank: Record<string, Patch>;
export const limits: Record<keyof Patch, [number, number]>;
export function patch(src: Partial<Patch>, from?: Patch): Patch;
export function equal(n: number): number;
export function just(root?: number): number[];
export interface ClairEvent { time: number; data: number[]; pan?: number; level?: number }
export interface ClairSettings {
  patch?: Partial<Patch>; tuning?: ArrayLike<number>; zones?: [number, number] | [number, number, number];
  legato?: boolean; glideMs?: number; volume?: number; breath?: number; voices?: number;
}
export interface ClairHandle {
  node: AudioWorkletNode;
  set(settings: ClairSettings): void;
  midi(data: ArrayLike<number>): void;
  schedule(events: ClairEvent[], at?: number): void;
  stop(): void;
  dispose(): void;
}
export function createClair(context: BaseAudioContext, options?: ClairSettings): Promise<ClairHandle>;
