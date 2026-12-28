// Vane's page is one committed file: the plugin embeds it as it stands. The suite's own
// parts are copied into it by inline-shared.mjs, and this says when that copy is behind.
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

describe("Vane's copy of the suite's shared parts", () => {
  it("is current (if not: node apps/vane/inline-shared.mjs)", () => {
    expect(() => execFileSync(process.execPath, [fileURLToPath(new URL("./inline-shared.mjs", import.meta.url)), "--check"], { stdio: "pipe" })).not.toThrow();
  });
});
