import type { PluginFrame } from "@enkerli/ui/plugin-frame";
import type { SegmentedHandle } from "@enkerli/ui/segmented";
import type { ChordPadsHandle } from "@enkerli/ui/chord-pads";
export const FIELDS: Record<string, false | "strip" | object>;
export const SOURCES: ReadonlyArray<{ value: string; label: string; title: string }>;
export function dressPage(opts?: { shell?: boolean }): { frame: PluginFrame; mode: SegmentedHandle<string>; source: SegmentedHandle<string>; pads: ChordPadsHandle };
