// SPDX-License-Identifier: CC0-1.0
// The suite's shared parts that Vane's page uses. inline-shared.mjs bundles this file into apps/vane/index.html as one
// classic script (window.VaneUI), because the plugin embeds that page whole and can load nothing beside it.
export { mountPluginFrame } from "../../packages/ui/components/plugin-frame.js";
export { createSlider } from "../../packages/ui/components/slider.js";
export { createSegmented } from "../../packages/ui/components/segmented.js";
export { createTabs } from "../../packages/ui/components/tabs.js";
export { createMeter } from "../../packages/ui/components/meter.js";
export { createToggle } from "../../packages/ui/components/toggle.js";
export { toast } from "../../packages/ui/components/toast.js";
