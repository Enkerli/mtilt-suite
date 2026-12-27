// SPDX-License-Identifier: CC0-1.0
/** The suite's progression editor. See leadsheet-editor.js for the options not named here. */
export interface LeadsheetEditorOptions {
  /** A theory Progression; wins over text. */
  progression?: object;
  /** Bar notation: "Dm7 | G7 | Cmaj7". */
  text?: string;
  key?: { tonic: string; mode: string };
  showKey?: boolean;
  editable?: boolean;
  /** Which reading leads: degrees, or chord names. */
  display?: "functional" | "absolute";
  /** False, with "absolute": names only, for a page that doesn't know the key. */
  degrees?: boolean;
  activeIndex?: number;
  onChange?: ((progression: object) => void) | null;
  [more: string]: unknown;
}
export interface LeadsheetEditorHandle {
  readonly value: object;
  getText(): string;
  update(next: Partial<LeadsheetEditorOptions>): void;
  refresh(): void;
  destroy(): void;
}
export function createLeadsheetEditor(el: Element, opts?: LeadsheetEditorOptions): LeadsheetEditorHandle;
