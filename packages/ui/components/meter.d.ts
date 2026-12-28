// SPDX-License-Identifier: CC0-1.0
/** What a controller is sending right now, for one dimension: dot, name, bar, value. Shows only. See meter.js. */
export interface MeterOptions {
  /** Sets the colour and the defaults for the name, range and CC. Leave out for any other source. Fixed once made. */
  dimension?: "breath" | "expression" | "pressure" | "slide" | "bend" | "velocity";
  label?: string;
  /** What was last sent, or null for nothing. Default null. */
  value?: number | null;
  /** Default 0 to 127; bend is −2 to 2 semitones. */
  min?: number;
  max?: number;
  /** Where the bar starts, for a value that goes either way. Default null (it starts at min); 0 for bend. */
  centre?: number | null;
  /** A tick where something else asked the value to be: a setting beside what came out. Default null. */
  target?: number | null;
  /** The MIDI controller number it arrives on. Breath 2, expression 11 and slide 74 unless given; null for none. */
  cc?: number | null;
  /** The value as shown, e.g. "+0.5 st". */
  format?: ((value: number) => string) | null;
  /** The value as read out, e.g. "0.5 semitones up". Default: as shown. */
  words?: ((value: number) => string) | null;
  /** Hidden until a value arrives, and again when the value goes back to null. Default false. */
  whenSent?: boolean;
  hidden?: boolean;
}
export interface MeterHandle {
  readonly el: HTMLDivElement;
  readonly value: number | null;
  /** The name and value in words: "Pressure, 64". */
  readonly text: string;
  update(next: Partial<Omit<MeterOptions, "dimension">>): void;
  destroy(): void;
}
export function createMeter(host: Element, opts?: MeterOptions): MeterHandle;
