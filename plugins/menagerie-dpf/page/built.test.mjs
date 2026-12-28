// @vitest-environment happy-dom
// SPDX-License-Identifier: CC0-1.0
// The built one-file page (WebUI/index.html, as the plugin and the app carry it) runs: the frame mounts, its icon is
// inline, nothing points at a file beside the page, and it asks the shell for its session.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const built = readFileSync(join(import.meta.dirname, "../WebUI/index.html"), "utf8");

describe("the built page", () => {
  it("has no module scripts and no file it would fetch for its icon", () => {
    expect(built).not.toMatch(/<script[^>]*type="module"/);
    expect(built).not.toMatch(/packages\/ui\/icons\//);
    expect(built).not.toMatch(/<img[^>]*menagerie/);
  });
  it("mounts the frame and says hello to the shell", () => {
    const body = built.slice(built.indexOf("<body>") + 6, built.lastIndexOf("</body>"));
    const scripts = [...body.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    document.body.innerHTML = body.replace(/<script>[\s\S]*?<\/script>/g, "");
    const sent = [];
    window.__ENKERLI__ = { post: (s) => sent.push(JSON.parse(s.slice(8)).id) };
    for (const s of scripts) (0, eval)(s);
    expect(document.querySelector(".mtf[data-app=menagerie]").dataset.context).toBe("shell");
    expect(document.querySelector(".mtf-icon svg")).not.toBeNull();
    expect(document.querySelector("#title .es-title-name").textContent).toMatch(/Clearwater/);
    expect(built).not.toMatch(/audit\.js/);
    expect(document.getElementById("save").textContent).toBe("Export sound file…");
    expect(sent).toContain("menagerieHello");
  });
});
