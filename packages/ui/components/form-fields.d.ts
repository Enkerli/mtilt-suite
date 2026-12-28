// SPDX-License-Identifier: CC0-1.0
/** The suite's slider, pill toggle and strip over a page's own form fields, which keep the value. See form-fields.js. */
import type { SliderHandle, SliderOptions } from "./slider.js";
import type { ToggleHandle, ToggleOptions } from "./toggle.js";
import type { SegmentedHandle, SegmentedOptions } from "./segmented.js";

export interface FormField<F extends HTMLElement, C> {
  /** The control's box, standing where the field stood; the field is inside it. */
  readonly el: HTMLElement;
  readonly field: F;
  readonly control: C;
  /** Read the field again (setting its properties, its attributes or its options already does). */
  sync(): void;
  destroy(): void;
}
type Extra = { className?: string };
export function sliderField(input: HTMLInputElement, opts?: Partial<SliderOptions> & Extra): FormField<HTMLInputElement, SliderHandle>;
export function toggleField(input: HTMLInputElement, opts?: Partial<ToggleOptions> & Extra): FormField<HTMLInputElement, ToggleHandle>;
export function stripField(select: HTMLSelectElement, opts?: Partial<SegmentedOptions<string>> & Extra & {
  /** Shorter words for some choices, by their value. */
  words?: Record<string, string>;
}): FormField<HTMLSelectElement, SegmentedHandle<string>>;
export function suiteFields(root: ParentNode, byId?: Record<string, false | "strip" | object>): Record<string, FormField<HTMLElement, unknown>>;
