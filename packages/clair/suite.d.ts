// SPDX-License-Identifier: CC0-1.0
import type { Patch, ClairEvent } from './clair.mjs';
export type { Patch, ClairEvent } from './clair.mjs';
export { bank, createClair } from './clair.mjs';
export interface Point { t: number; v: number }
export interface ClairNote {
  t: number; end: number; n: number; vel?: number; cents?: number;
  bend?: Point[] | null; press?: Point[] | null; slide?: Point[] | null; pan?: number; level?: number;
}
export function clairEvents(notes: ClairNote[]): { groups: ClairEvent[][]; duration: number };
export function breathEvents(points?: Point[]): ClairEvent[];
export function playClair(ac: AudioContext, notes: ClairNote[], options?: {
  patch?: Patch; when?: number; breath?: Point[]; destination?: AudioNode; gain?: number;
}): Promise<{ stop(): void; done: Promise<void>; start: number }>;
export function renderClair(notes: ClairNote[], options?: {
  patch?: Patch; sampleRate?: number; channels?: number; tail?: number; length?: number; breath?: Point[]; gain?: number;
  also?: (ctx: OfflineAudioContext, out: AudioNode) => void | Promise<void>;
}): Promise<AudioBuffer>;
export const sounds: string[];
