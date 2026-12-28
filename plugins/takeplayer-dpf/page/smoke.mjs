// The built page (WebUI/index.html) in headless Chromium, behind a pretend shell that answers from
// docs/excerpts/samples (a copy, in a temporary folder) the way core/TakePlayerCore.hpp does. Checks the
// whole round: the takes listed, one played, rated (curation.json written through the shell), shared as a
// .zip and as one HTML file (both through the save dialog's message), and the open take remembered.
// The C++ side of the same messages is checked by tests/core_test.cpp; this checks the page.
//
// Run by WebUI/build.mjs after a build when Playwright is installed, or: node page/smoke.mjs
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, basename } from "node:path";
import { pathToFileURL } from "node:url";

export async function smoke(playwright, pageFile, monorepo) {
  const samples = join(monorepo, "docs/excerpts/samples");
  const tmp = mkdtempSync(join(tmpdir(), "takeplayer-smoke-"));
  cpSync(join(samples, "Takes"), join(tmp, "Takes"), { recursive: true });
  const items = join(samples, "Library/items");
  const folders = [];
  const walk = (d, depth) => {
    const names = readdirSync(d);
    if (names.includes("take.json") || names.includes("take.mid") || names.includes(`${basename(d)}.json`) || names.includes(`${basename(d)}.mid`)) {
      const files = [];
      for (const n of names) {
        const p = join(d, n);
        if (n.startsWith(".")) continue;
        if (statSync(p).isDirectory()) { if (n === "lanes" || n === "state") for (const m of readdirSync(p)) files.push(`${n}/${m}`); }
        else files.push(n);
      }
      folders.push({ path: d, name: basename(d), files: files.sort() });
      return;
    }
    if (depth < 3) for (const n of names.sort()) if (statSync(join(d, n)).isDirectory()) walk(join(d, n), depth + 1);
  };
  walk(join(tmp, "Takes"), 0);

  const posted = [], saved = [];
  const answer = (msg) => {
    const { id, payload: p } = JSON.parse(msg.slice("enkerli ".length));
    posted.push(id);
    switch (id) {
      case "takePlayerHello": return ["takePlayerSession", { take: session }];
      case "takePlayerRemember": session = p.take; return null;
      case "enkerliLibraryList": {   // as LibraryMessages.hpp's listing: items as they are now, the trash apart
        const list = [];
        for (const file of readdirSync(items)) {
          const it = JSON.parse(readFileSync(join(items, file), "utf8")), st = edits.get(it.id) || {};
          if (st.removed || !!st.trashed !== !!(p && p.trash)) continue;
          list.push({ file, id: it.id, kind: it.kind, format: it.format, title: st.title || it.title, savedAt: it.savedAt, app: it.app,
            tags: st.tags || it.tags, rating: st.rating, trashed: st.trashed, trashedAt: st.trashedAt, changedAt: st.changedAt });
        }
        return ["enkerliLibrary", { dir: items, items: list }];
      }
      case "enkerliLibraryChange": {   // the rules themselves are checked in packages/library; this records what was asked
        changes.push(p);
        for (const id of p.items) {
          const it = JSON.parse(readFileSync(join(items, readdirSync(items).find((f) => readFileSync(join(items, f), "utf8").includes(`"${id}"`))), "utf8"));
          const st = edits.get(id) || { tags: [...(it.tags || [])] };
          if (p.addTags) st.tags = [...st.tags, ...p.addTags];
          if (p.removeTags) st.tags = st.tags.filter((t) => !p.removeTags.includes(t));
          if (p.rating !== undefined) st.rating = p.rating || undefined;
          if (p.title) st.title = p.title;
          if (p.trash !== undefined) { st.trashed = p.trash; st.trashedAt = p.trash ? new Date().toISOString() : undefined; }
          st.changedAt = new Date().toISOString();
          edits.set(id, st);
        }
        return ["enkerliLibraryChanged", { ok: true, items: p.items }];
      }
      case "enkerliLibraryEmptyTrash": {
        let n = 0;
        for (const [id, st] of edits) if (st.trashed && !st.removed && (!p.items.length || p.items.includes(id))) { st.removed = true; n++; }
        return ["enkerliLibraryEmptied", { ok: true, items: n, takeFolders: 0, takeFoldersInSystemTrash: 0, kept: [] }];
      }
      case "enkerliLibraryLoad": return ["enkerliLibraryItem", { file: p.file, text: readFileSync(join(items, p.file), "utf8") }];
      case "enkerliTakesList": return ["enkerliTakes", { roots: [join(tmp, "Takes")], folders }];
      case "enkerliTakeRead": {
        const f = folders.find((x) => x.path === p.path);
        if (!f || !f.files.includes(p.file)) return ["enkerliTakeFile", { path: p.path, file: p.file, error: "no such file" }];
        return ["enkerliTakeFile", { path: p.path, file: p.file, b64: readFileSync(join(p.path, p.file)).toString("base64") }];
      }
      case "enkerliTakeWrite":
        if (p.file !== "curation.json") return ["enkerliTakeWritten", { path: p.path, file: p.file, ok: false, error: "no" }];
        writeFileSync(join(p.path, p.file), p.text);
        return ["enkerliTakeWritten", { path: p.path, file: p.file, ok: true }];
      case "enkerliSaveFile": saved.push({ name: p.name, bytes: Buffer.from(p.b64, "base64") }); return null;
      case "enkerliOpenFile": return toOpen ? ["fileOpened", toOpen] : null;
      case "enkerliTakeImport":   // checked by tests/core_test.cpp; here, refused, so the file still plays as before
        imports.push(p);
        return ["enkerliTakeImported", { folder: p.folder, ok: false, error: "not in this test" }];
      case "enkerliTakeAddSound": {   // as TakeMessages.hpp's addTakeSound, minus the checks it has its own tests for
        const f = folders.find((x) => x.path === p.path);
        if (!f) return ["enkerliTakeSoundAdded", { path: p.path, ok: false, error: "not a take folder" }];
        writeFileSync(join(p.path, p.name), Buffer.from(p.b64, "base64"));
        const lanes = { format: "mtilt-take-lanes", formatVersion: 1, piece: "musicker", lanes: [{ id: "musicker-1", kind: "audio", name: p.name.replace(/\.\w+$/, ""), file: p.name, role: "render", start: 0 }] };
        mkdirSync(join(p.path, "lanes"), { recursive: true });
        writeFileSync(join(p.path, "lanes", "musicker.json"), JSON.stringify(lanes));
        f.files = [...new Set([...f.files, p.name, "lanes/musicker.json"])].sort();
        return ["enkerliTakeSoundAdded", { path: p.path, ok: true, file: p.name }];
      }
      case "takePlayerHostLoad": hostLoads.push(p); return ["takePlayerHostLoaded", { ok: true, seconds: p.length }];
      default: return null;
    }
  };
  let session = "", toOpen = null;
  const edits = new Map(), changes = [];   // the pretend library's change records, by item id
  const hostLoads = [], imports = [];

  const browser = await playwright.chromium.launch();
  const fail = [];
  const check = (ok, what) => { if (!ok) fail.push(what); else console.log("  ok:", what); };
  try {
    const run = async (expectTake) => {
      const page = await browser.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(String(e)));
      page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
      await page.exposeFunction("__shell", async (msg) => {
        const a = answer(msg);
        if (a) await page.evaluate(([id, pl]) => window.__ENKERLI__.receive(id, pl), a);
      });
      await page.addInitScript(() => { window.__ENKERLI__ = { framework: "test", post: (s) => window.__shell(s) }; });
      await page.goto(pathToFileURL(pageFile).href);
      await page.waitForFunction(() => document.querySelectorAll("#lib-list button").length > 0, null, { timeout: 15000 });
      return { page, errors };
    };

    console.log("the Take Player page, behind a pretend shell");
    let { page, errors } = await run();
    if (process.env.SHOT) await page.setViewportSize({ width: 900, height: 680 });
    const rows = await page.$$eval("#lib-list button b", (bs) => bs.map((b) => b.textContent));
    check(rows.some((t) => /Two rings/.test(t)) && rows.length >= 2, `the sample takes listed (${rows.join(", ")})`);
    const across = await page.evaluate(() => { const r = document.querySelector(".lab-found").getBoundingClientRect(), l = document.querySelector(".lab-find").getBoundingClientRect(); return innerWidth - (r.right - l.left); });
    check(across < 60, `before a take is open, the takes have the whole width (${Math.round(across)} px left)`);
    if (process.env.SHOTDIR) await page.screenshot({ path: `${process.env.SHOTDIR}/take-none.png` });
    await page.click("#lib-list button:has-text('Two rings')");
    await page.waitForSelector("#player .vp-views, #player canvas", { timeout: 15000 });
    check(true, "the Twirl take plays in the player");
    const head = page.locator(".mtf-slot .es-transport-btn");
    check(/Two rings/.test(await page.textContent(".mtf-current")) && await head.getAttribute("aria-label") === "Play", "the suite's frame names it, with Play in its head");
    await page.waitForFunction(() => !document.querySelector(".mtf-slot .es-transport-btn").hasAttribute("aria-disabled"), null, { timeout: 15000 });
    await head.click();
    await page.waitForFunction(() => document.querySelector(".mtf-slot .es-transport-btn").getAttribute("aria-label") === "Pause", null, { timeout: 5000 }).catch(() => {});
    check(await page.evaluate(() => !document.querySelector("#player audio").paused), "and that button plays the take");
    await head.click();
    check(await page.evaluate(() => [...document.querySelectorAll(".mtf-body :is([role=status], [aria-live])")].filter((n) => !n.closest(".es-transport")).length) === 0,
      "what happened is said in one place, the foot");
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT, fullPage: true });
    check(posted.includes("enkerliTakeRead") && posted.includes("takePlayerRemember"), "its files read through the shell, and the take remembered");
    // The sketch takes a moment (Clair renders on the page): the take may go to the plugin first with its notes
    // only, then again with the sketch's sound.
    const sounded = () => hostLoads.at(-1)?.sounds?.some((x) => x.on && x.wav);
    for (let i = 0; i < 150 && !sounded(); i++) await page.waitForTimeout(100);
    const fed = hostLoads.at(-1);
    check(fed && fed.sounds?.some((x) => x.on && x.wav.length > 1000) && fed.events.some((e) => (e[1] & 0xf0) === 0x90) && posted.includes("takePlayerHostFollow"),
      "the take goes to the plugin for the host: its sounds as WAVs and its notes");
    // The Twirl take has notes and no recorded sound of its own: Clair sketches it (the label turns back to the
    // plain synth's when Clair couldn't run or came out silent).
    const outLabel = await page.textContent("#player .vp-out-label");
    check(/Clair/.test(outLabel), `Clair sketches a take that has no recorded sound (${outLabel})`);
    // And it is heard: the sketch's WAV, as it goes to the plugin, isn't silence (the label alone said Clair
    // while TakePlayer.app's sketch came out silent, Dec 22).
    const peakOf = (b64) => { const b = Buffer.from(b64, "base64"); let p = 0; for (let o = 44; o + 1 < b.length; o += 2) p = Math.max(p, Math.abs(b.readInt16LE(o))); return p; };
    const peaks = (fed?.sounds || []).filter((x) => x.on && x.wav).map((x) => peakOf(x.wav));
    check(peaks.length && Math.max(...peaks) > 300, `the sketch is heard, not silence (peaks ${peaks.join(", ")} of 32767)`);
    check(await page.isChecked("#host-tempo") && posted.includes("takePlayerHostTempo"), "following the host's tempo, unless turned off");
    check(await page.evaluate(() => document.querySelector("#player audio")?.muted === true) && await page.isChecked("#host-on"),
      "and the page's own sound is quiet (Play through the host is on)");
    // Display and play turns the page dark: the lanes are drawn again in the dark colours.
    const ground = () => page.evaluate(() => { const c = document.querySelector("#player canvas.vp-roll"); return [...c.getContext("2d").getImageData(c.width - 3, 3, 1, 1).data].join(); });
    const inLight = await ground();
    await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
    await page.waitForTimeout(200);
    check(await ground() !== inLight, "the lanes follow Display and play's light and dark");
    await page.evaluate(() => { delete document.documentElement.dataset.theme; });
    if (process.env.SHOTDIR) for (const [w, h] of [[1280, 800], [390, 844], [320, 700]]) for (const scheme of ["light", "dark"]) {
      await page.setViewportSize({ width: w, height: h });
      await page.emulateMedia({ colorScheme: scheme });
      await page.waitForTimeout(400);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      check(wide <= 0, `nothing wider than the window at ${w} px, ${scheme} (${wide})`);
      await page.screenshot({ path: `${process.env.SHOTDIR}/take-${w}${scheme}.png`, fullPage: true });
      if (w === 1280) { await page.evaluate(() => { document.querySelectorAll("#player details").forEach((d) => { d.open = true; }); document.querySelector(".tp-main").scrollTop = 1e5; }); await page.screenshot({ path: `${process.env.SHOTDIR}/take-low-${scheme}.png` }); await page.evaluate(() => { document.querySelectorAll("#player details").forEach((d) => { d.open = false; }); }); }
    }
    if (process.env.SHOTDIR) { await page.setViewportSize({ width: 1280, height: 720 }); await page.emulateMedia({ colorScheme: null }); }
    await page.click("label[for='cur-star-4']");
    await page.waitForTimeout(300);
    const twirl = folders.find((f) => /Two rings/.test(f.name)).path;
    const cur = existsSync(join(twirl, "curation.json")) ? JSON.parse(readFileSync(join(twirl, "curation.json"), "utf8")) : {};
    check(cur.format === "mtilt-take-curation" && cur.rating === 4, "four stars written to the take's curation.json");
    check(changes.some((c) => c.rating === 4 && c.items.length === 1), "and to the library, as a change record (LIBRARY_SPEC §11)");

    await page.click("#share-zip");   // the sample takes are private: the first press asks
    check(/marked private/.test(await page.textContent("#share-out")) && !saved.length, "a private take asks before it is shared");
    await page.click("#share-zip");
    await page.waitForFunction(() => /MB/.test(document.getElementById("share-out").textContent), null, { timeout: 15000 });
    // The page says it's done before the shell has the bytes (the message crosses after): wait for those.
    for (let i = 0; i < 50 && !saved.some((s) => s.name.endsWith(".mtilt-take.zip")); i++) await page.waitForTimeout(100);
    const zip = saved.find((s) => s.name.endsWith(".mtilt-take.zip"));
    check(!!zip, "Share this take as .zip goes to the save dialog");
    if (zip) {
      const { readZip } = await import(pathToFileURL(join(monorepo, "docs/excerpts/zip-read.mjs")).href);
      const entries = await readZip(new Uint8Array(zip.bytes));
      const names = entries.map((e) => e.name);
      check(names.some((n) => /^Takes\/Twirl\/.+\/take\.json$/.test(n)) && names.some((n) => /cushion-wet\.wav$/.test(n)) && names.some((n) => /^Library\/items\//.test(n)),
        "the zip holds the take, its add-on sound and its item");
      const text = new TextDecoder().decode(zip.bytes);
      check(!text.includes(tmp), "no path of this computer in the zip");
      check(names.some((n) => /curation\.json$/.test(n)), "with its rating");
    }

    await page.click("#player details summary:has-text('Details')").catch(() => {});
    const html = page.locator("#player button", { hasText: /One HTML file/ }).first();
    await html.click();
    await page.waitForTimeout(100);
    check(!saved.some((s) => s.name.endsWith(".html")), "and so does the player's own download");
    await html.click();
    await page.waitForFunction(() => /MB/.test(document.querySelector("#player .vp-dl-out, #player [role=status]")?.textContent || "") || true);
    for (let i = 0; i < 50 && !saved.some((s) => s.name.endsWith(".html")); i++) await page.waitForTimeout(100);
    const one = saved.find((s) => s.name.endsWith(".html"));
    check(!!one, "One HTML file goes to the save dialog");
    if (one) {
      const t = one.bytes.toString("utf8");
      check(t.includes("data-vane-player") && t.includes("data:audio/midi;base64") && !t.includes("enkerliTakesList"),
        "the HTML file holds the player and the take, and none of the plugin's own code");
    }
    console.log("the library out of the way, and files the musicker brings");
    await page.setViewportSize({ width: 900, height: 800 });
    await page.click("#lib-list button:has-text('Two rings')");
    await page.waitForTimeout(300);
    check(await page.isHidden("#tp-lib") && await page.isVisible("#tp-toggle"), "on a narrow window the takes fold away while one plays");
    await page.click("#tp-toggle");
    check(await page.isVisible("#tp-lib"), "and Show the takes brings them back");
    await page.setViewportSize({ width: 1300, height: 800 });
    await page.click("#lib-list button:has-text('Take 1')");
    await page.waitForTimeout(500);
    check(await page.isVisible("#tp-lib"), "on a wide window they stay, as a column beside the player");
    const box = await page.$eval("#tp-lib", (e) => e.getBoundingClientRect().right), pbox = await page.$eval("#player", (e) => e.getBoundingClientRect().left);
    check(box <= pbox + 1, "to its left");
    const serpe = folders.find((f) => /Take 1/.test(f.name)).path;
    toOpen = { name: "Logic bounce.wav", b64: readFileSync(join(twirl, "cushion-wet.wav")).toString("base64") };
    await page.click("#add-sound");
    await page.waitForFunction(() => /kept with the take/.test(document.getElementById("add-out").textContent), null, { timeout: 15000 });
    check(existsSync(join(serpe, "Logic bounce.wav")) && existsSync(join(serpe, "lanes", "musicker.json")), "Add a sound… keeps it in the take's folder, with its lane");
    await page.waitForFunction(() => /Logic bounce/.test(document.getElementById("player").textContent), null, { timeout: 15000 }).catch(() => {});
    check(/Logic bounce/.test(await page.textContent("#player")), "and it plays as a lane beside the others");
    const options = await page.$$eval("#player .vp-add-view option", (os) => os.map((o) => o.value));
    check(options.includes("spectrogram"), "with a spectrogram to show, now that the take has a sound");
    await page.waitForFunction(() => /Logic bounce/.test(document.querySelector(".mtf-status").textContent), null, { timeout: 5000 }).catch(() => {});
    const told = await page.textContent(".mtf-status");
    check(hostLoads.at(-1)?.sounds?.[0]?.wav?.length > 1000 && /Logic bounce/.test(told) && !/sketch/.test(told), `and the host hears the render, not the sketch synth (${told})`);
    {
      const order = () => page.$$eval("#player .vp-lanes > [data-lane]:not([hidden])", (ls) => ls.map((l) => l.dataset.lane));
      await page.setViewportSize({ width: 1300, height: 1500 });
      const g = await page.$("#player .vp-lane-notes .vp-grip"), target = await page.$("#player [data-lane^='sound:']");
      // The page may still be settling (a status line wrapping above the player moved the grip 25 px once, and the
      // press missed it): measure until two looks 100 ms apart agree.
      let a = await g.boundingBox();
      for (let i = 0; i < 20; i++) { await page.waitForTimeout(100); const again = await g.boundingBox(); if (again.y === a.y) break; a = again; }
      const b = await target.boundingBox();
      await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
      await page.mouse.down();
      await page.mouse.move(a.x + a.width / 2, b.y + b.height - 2, { steps: 8 });
      await page.mouse.up();
      const o = await order();
      check(o.indexOf("notes") > o.indexOf("out"), `dragging the Notes grip moves the lane down (${o.join(", ")})`);
      if (process.env.SHOTDIR) await page.screenshot({ path: `${process.env.SHOTDIR}/lanes-moved.png`, fullPage: true });
    }
    toOpen = { name: "Loose.mid", b64: readFileSync(join(twirl, "take.mid")).toString("base64") };
    await page.click("#midi-open");
    await page.waitForFunction(() => /Loose/.test(document.querySelector("#player h2, #player h3")?.textContent || ""), null, { timeout: 15000 }).catch(() => {});
    check(/Loose/.test(await page.textContent("#player")), "Open files… plays a file it couldn't bring into the library");
    const asked = imports.at(-1);
    check(asked && asked.piece === "Imported" && / Loose$/.test(asked.folder) && asked.files.map((f) => f.name).join() === `${asked.folder}.mid,${asked.folder}.json`
      && JSON.parse(asked.item).format === "mtilt-take", "and asked first to bring it in as a take of its own, its files named after its folder");
    toOpen = { name: "Loose render.wav", b64: toOpen.b64 && readFileSync(join(twirl, "cushion-dry.wav")).toString("base64") };
    await page.click("#add-sound");
    await page.waitForFunction(() => /Loose render/.test(document.getElementById("player").textContent), null, { timeout: 15000 }).catch(() => {});
    check(/Loose render/.test(await page.textContent("#player")) && /for now/.test(await page.textContent("#add-out")), "and its render, for this visit");

    console.log("managing the library");
    await page.click("#mg-open");
    // five sample items: Twirl's take, Serpe's take and its two patterns, the group take (LIBRARY_SPEC §8.5)
    await page.waitForFunction(() => document.querySelectorAll("#mg-list li").length === 5, null, { timeout: 15000 }).catch(() => {});
    check(await page.$$eval("#mg-list li", (l) => l.length) === 5 && await page.isHidden("#lib-list"), "Manage the library lists every item, in the takes list's place");
    check(await page.isDisabled("#mg-trash") && await page.isDisabled("#mg-rename"), "with nothing chosen, nothing can be done to nothing");
    await page.fill("#mg-q", "serpe");
    await page.waitForTimeout(100);
    const serpeRows = await page.$$eval("#mg-list li", (l) => l.length);
    await page.click("#mg-all");
    check(/3 chosen/.test(await page.textContent("#mg-count")), `Find, then Choose all shown, chooses what is shown (${serpeRows} shown)`);
    await page.fill("#mg-tags", "groove, smoke");
    await page.click("#mg-tag-add");
    await page.waitForFunction(() => /Tagged 3 items/.test(document.getElementById("mg-status").textContent), null, { timeout: 15000 }).catch(() => {});
    check(changes.length && JSON.stringify(changes.at(-1).addTags) === '["groove","smoke"]' && changes.at(-1).items.length === 3,
      "Add to chosen tags all three in one change");
    check(/groove, smoke/.test(await page.textContent("#mg-list")), "and the list shows their tags");
    if (process.env.SHOTDIR) await page.locator("#tp-lib").screenshot({ path: `${process.env.SHOTDIR}/manage.png` });
    await page.click("#mg-trash");
    await page.waitForFunction(() => /Moved 3 items to the trash/.test(document.querySelector(".toast")?.textContent || ""), null, { timeout: 15000 }).catch(() => {});
    await page.fill("#mg-q", "");
    await page.waitForTimeout(100);
    check(await page.$$eval("#mg-list li", (l) => l.length) === 2 && /Undo/.test(await page.textContent(".toast")), "Move chosen to the trash takes them out of the library, and offers Undo");
    await page.click("#mg-shelf .es-seg-item:has-text('The trash')");
    await page.waitForFunction(() => document.querySelectorAll("#mg-list li").length === 3, null, { timeout: 15000 }).catch(() => {});
    check(await page.$$eval("#mg-list li", (l) => l.length) === 3 && /in the trash since/.test(await page.textContent("#mg-list")), "The trash shows them, and since when");
    await page.click("#mg-list label:has-text('Take 1')");   // the take the reopened project below expects
    await page.click("#mg-restore");
    await page.waitForFunction(() => /Put 1 item back/.test(document.getElementById("mg-status").textContent), null, { timeout: 15000 }).catch(() => {});
    check(await page.$$eval("#mg-list li", (l) => l.length) === 2, "Put chosen back takes one out of the trash");
    await page.click("#mg-empty");
    check(await page.isVisible("#mg-confirm") && /Remove 2 items for good/.test(await page.textContent("#mg-confirm-q")) && !posted.includes("enkerliLibraryEmptyTrash"),
      "Empty the trash asks first, in the page, and sends nothing yet");
    await page.click("#mg-keep");
    check(!posted.includes("enkerliLibraryEmptyTrash") && await page.isHidden("#mg-confirm"), "Keep them keeps them");
    await page.click("#mg-empty");
    await page.click("#mg-remove");
    await page.waitForFunction(() => /Removed 2 items/.test(document.getElementById("mg-status").textContent), null, { timeout: 15000 }).catch(() => {});
    check(/Removed 2 items/.test(await page.textContent("#mg-status")) && await page.textContent("#mg-list") === "", "Remove for good empties it, and says what went");
    await page.click("#mg-close");
    await page.waitForTimeout(300);
    check(await page.isHidden("#mg") && await page.isVisible("#lib-list"), "Back to the takes gives the takes list back");
    check(!errors.length, `no page errors${errors.length ? ": " + errors.join("; ") : ""}`);
    await page.close();

    console.log("a host project reopened");
    ({ page, errors } = await run());
    await page.waitForFunction(() => document.querySelector("#lib-list button[aria-current='true']"), null, { timeout: 15000 }).catch(() => {});
    const currentRow = await page.$eval("#lib-list button[aria-current='true'] b", (b) => b.textContent).catch(() => "");
    check(/Take 1/.test(currentRow), "opens on the last take that was open (a loose file is not remembered)");
    await page.close();
  } finally {
    await browser.close();
    rmSync(tmp, { recursive: true, force: true });
  }
  if (fail.length) throw new Error("smoke run failed:\n  " + fail.join("\n  "));
  console.log("smoke run (Chromium): ok");
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { createRequire } = await import("node:module");
  const here = import.meta.dirname, monorepo = resolve(here, "../../..");
  const playwright = createRequire(import.meta.url)("playwright");
  await smoke(playwright, resolve(here, "../WebUI/index.html"), monorepo);
}
