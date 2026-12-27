import { defineConfig } from "vitest/config";

// Explicit test roots. Without this, vitest's default glob sweeps anything
// nested in the checkout — plugin repos cloned inside the monorepo (the
// supported "nested" layout), their build trees, and JUCE's own example
// tests under _deps/juce-src — producing phantom failures and duplicate
// runs (seen on the Linux miniPC, 2026-07-19: 5 "failed" files, none ours).
export default defineConfig({
  test: {
    include: [
      "apps/**/*.test.{js,jsx,ts,tsx}",
      "packages/**/*.test.{js,jsx,ts,tsx}",
      // examples/: prototypes outside the app inventory, with tests of their pure cores.
      "examples/**/*.test.{js,jsx,ts,tsx}",
      // tools/ holds cross-repo checks (the WebView bridge audit) that need to
      // run with the normal suite, not as a thing someone remembers to invoke.
      "tools/**/*.test.mjs",
      // docs/excerpts: the Take Player's pure parts (reading the suite library).
      "docs/excerpts/**/*.test.mjs",
      // The GloriArp plugin's page (formerly Learner): its logic, and the built page in a DOM.
      "plugins/gloriarp-dpf/page/**/*.test.ts",
      // The Take Player plugin's page: its side of the shell's messages.
      "plugins/takeplayer-dpf/page/**/*.test.mjs",
      // Practice's page (the practice partner): its side of the shell's messages, the takes it starts from, the built page.
      "plugins/practice-dpf/page/**/*.test.mjs",
      // The Take Player's C++ take reader (core/TakeFile.hpp, for the Cardenza) against the pages' readers.
      "plugins/takeplayer-dpf/tests/**/*.test.mjs",
      // Fieldwork's page: its side of the shell's messages.
      "plugins/fieldwork-dpf/page/**/*.test.mjs",
      // Trace's page: its side of the shell's messages.
      "plugins/trace-dpf/page/**/*.test.mjs",
      // Flue's page (the Breath Router's) in a DOM, on the DPF shell's wire.
      "plugins/flue-dpf/page/**/*.test.mjs",
      // Menagerie's page: its side of the shell's messages, and the page itself in a DOM.
      "plugins/menagerie-dpf/page/**/*.test.mjs",
      // The Lab's page: on the site, and in the plugin on Menagerie's core.
      "plugins/lab-dpf/page/**/*.test.mjs",
      // Swoop's page: its side of the shell's messages, and the built page in a DOM.
      "plugins/swoop-dpf/page/**/*.test.mjs",
    ],
    exclude: [
      "**/node_modules/**",
      "**/dist/**",
      "**/build*/**",
      "**/_deps/**",
    ],
  },
});
