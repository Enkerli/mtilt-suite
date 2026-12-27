#!/usr/bin/env node
/**
 * build-site — regenerate the site from the single source file `docs/site.md`.
 *
 * Reads docs/site.md (the one place all site copy lives) and writes:
 *   - docs/index.html            (the frontpage: hero, app cards, docs, note)
 *   - docs/content/<slug>.md      (each documentation page body)
 *   - docs/cardenza.html          (the Cardenza ports, from docs/cardenza/; see cardenzaHtml)
 *
 * The HTML *structure* lives here in the template; the *words* live in
 * site.md. Edit prose there, run `npm run build-site`, commit docs/.
 *
 * site.md is a sequence of blocks, each introduced by an HTML-comment marker
 * `<!-- kind [id] [key=value …] -->`. Everything until the next marker is that
 * block's body (plain Markdown). Markers: meta, nav, hero, apps, card, docs,
 * doclink, download, note, footer, page, and cardenza, cgroup, port for the
 * Cardenza page (docs/cardenza.html, see cardenzaHtml below).
 *
 * The Download section's links come from docs/downloads.json when it exists: a
 * copy of https://mtilt.ca/downloads/latest.json, which enkerli-juce's
 * tools/downloads-site writes beside the installers and deploy-pages.yml
 * fetches just before running this. Without it (a fresh checkout, or before the
 * host is set up) the section says where the installers are instead, so the
 * page never links to a file that isn't there. MTILT_DOWNLOADS=FILE reads
 * another copy, for trying the section out.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const SRC = join(HERE, "site.md");

// thread: a group of tools (embed=PATH puts that page in an iframe above its cards, height=PX) that work together (heading, a sentence, a `flow:` line); the cards after it are its own.
// sides / side: the side quests and supporting work, as compact rows.
// docgroup: a heading over the doclinks that follow it (start here, pieces in depth, plans…), so the
// documentation reads as a few short shelves instead of one long grid. Doclinks before any docgroup
// render as before, ungrouped.
// cardenza / cgroup / port: the Cardenza page (docs/cardenza.html), one card per published port.
const KINDS = "meta|nav|hero|thread|card|sides|side|docs|docgroup|doclink|download|note|footer|page|cardenza|cgroup|port";
const MARKER = new RegExp(`^<!--\\s+(${KINDS})\\b([^>]*?)-->\\s*$`);

// ── Parse site.md into a flat list of blocks ──
function parse(text) {
  const blocks = [];
  let cur = null;
  for (const line of text.split("\n")) {
    const m = line.match(MARKER);
    if (m) {
      cur = { kind: m[1], attrs: parseAttrs(m[2]), body: [] };
      blocks.push(cur);
    } else if (cur) {
      cur.body.push(line);
    }
  }
  for (const b of blocks) b.text = b.body.join("\n").trim();
  return blocks;
}

// "the-story link=apps/x/ app=exquisite" → { id, link, app }
function parseAttrs(spec) {
  const out = {};
  for (const tok of spec.trim().split(/\s+/).filter(Boolean)) {
    const eq = tok.indexOf("=");
    if (eq === -1) out.id = tok;
    else out[tok.slice(0, eq)] = tok.slice(eq + 1);
  }
  return out;
}

// ── Tiny inline Markdown → HTML (escape, then code / link / bold / italic) ──
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function inline(s) {
  return esc(s)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");
}

// first non-empty line + the rest, for "heading / sub" style blocks
function headSub(text) {
  const lines = text.split("\n").filter((l) => l.trim() !== "");
  return { head: lines[0] ?? "", sub: lines.slice(1).join(" ") };
}

function parseKeyed(text) {
  const o = {};
  for (const line of text.split("\n")) {
    const m = line.match(/^(\w+):\s*(.*)$/);
    if (m) (o[m[1]] ??= []).push(m[2]);
  }
  return o; // values are arrays (a key may repeat, e.g. link / cta)
}

// ── Build ──
const blocks = parse(readFileSync(SRC, "utf8"));
const first = (k) => blocks.find((b) => b.kind === k);
const all = (k) => blocks.filter((b) => b.kind === k);

const meta = (() => { const k = parseKeyed(first("meta").text); return { title: k.title[0], description: k.description[0] }; })();

const nav = (() => {
  const k = parseKeyed(first("nav").text);
  const links = (k.link ?? []).map((s) => { const [label, href] = s.split("->").map((x) => x.trim()); return { label, href }; });
  return { brand: k.brand[0], links };
})();

const hero = (() => {
  const b = first("hero");
  const k = parseKeyed(b.text);
  const ctas = (k.cta ?? []).map((s) => {
    const primary = /\bprimary\s*$/.test(s);
    const m = s.replace(/\s*primary\s*$/, "").match(/\[([^\]]+)\]\(([^)]+)\)/);
    return { label: m[1], href: m[2], primary };
  });
  // lede = the prose lines (everything that isn't a known key:)
  const lede = b.text.split("\n").filter((l) => l.trim() && !/^(eyebrow|heading|cta):/.test(l)).join(" ");
  return { eyebrow: k.eyebrow[0], heading: k.heading[0], ctas, lede };
})();

const docs = headSub(first("docs").text);

const nameBlurb = (b) => {
  const lines = b.text.split("\n").filter((l) => l.trim() !== "");
  return { name: lines[0], blurb: lines.slice(1).join(" ") };
};
const toCard = (b) => ({
  id: b.attrs.id, app: b.attrs.app ?? b.attrs.id, link: b.attrs.link, docs: b.attrs.docs, repo: b.attrs.repo,
  kind: b.attrs.kind ?? "app", runs: b.attrs.runs ? b.attrs.runs.split(",") : [], ...nameBlurb(b),
});
// Where a piece runs (a card's runs=web,mac,ipad,… attribute), in words: one line under its blurb, so the
// cross-platform picture is on the front page and not only in PLATFORMS.md. Keep the two in step.
const RUNS = { web: "browser", mac: "Mac", ipad: "iPad", linux: "Linux", windows: "Windows", module: "Workspace module", cli: "command line", fm1: "FM-1", cardenza: "Cardenza" };

// Threads, each with the cards that follow it (up to the next thread or the side quests).
const threads = [];
for (const b of blocks) {
  if (b.kind === "thread") {
    const lines = b.text.split("\n").filter((l) => l.trim() !== "");
    const flow = lines.filter((l) => l.startsWith("flow:")).map((l) => l.slice(5).trim());
    const rest = lines.filter((l) => !l.startsWith("flow:"));
    threads.push({ id: b.attrs.id, head: rest[0] ?? "", sub: rest.slice(1).join(" "), flow, embed: b.attrs.embed, embedHeight: b.attrs.height, cards: [] });
  } else if (b.kind === "card") {
    if (!threads.length) throw new Error(`card ${b.attrs.id} comes before any thread`);
    threads[threads.length - 1].cards.push(toCard(b));
  } else if (b.kind === "sides") break;
}
const cards = threads.flatMap((t) => t.cards);
const sides = headSub(first("sides").text);
const sideRows = all("side").map((b) => ({ id: b.attrs.id, link: b.attrs.link, repo: b.attrs.repo, ...nameBlurb(b) }));

// Doclinks, in shelves: each docgroup starts one; doclinks before the first docgroup go on an unnamed shelf.
const docShelves = [];
for (const b of blocks) {
  if (b.kind === "docgroup") docShelves.push({ head: headSub(b.text).head, sub: headSub(b.text).sub, links: [] });
  else if (b.kind === "doclink") {
    if (!docShelves.length) docShelves.push({ head: "", sub: "", links: [] });
    const lines = b.text.split("\n").filter((l) => l.trim() !== "");
    docShelves[docShelves.length - 1].links.push({ page: b.attrs.page ?? b.attrs.id, label: lines[0], blurb: lines.slice(1).join(" ") });
  }
}

// ── Download: what the block says, and the installers, if the host has published any ──
const PLATFORM_NAMES = { mac: "Mac", linux: "Linux", windows: "Windows", ipad: "iPad" };
const download = (() => {
  const b = first("download");
  if (!b) return null;
  const k = parseKeyed(b.text);
  const prose = b.text.split("\n").filter((l) => l.trim() && !/^\w+:/.test(l));
  return { id: b.attrs.id ?? "download", base: b.attrs.base, head: prose[0] ?? "", sub: prose.slice(1).join(" "),
    notes: Object.fromEntries(Object.keys(PLATFORM_NAMES).filter((p) => k[p]).map((p) => [p, k[p].join(" ")])),
    pending: (k.pending ?? []).join(" ") };
})();
// The manifest comes off the network at deploy time, so nothing in it reaches the page unchecked:
// paths must look like the ones downloads-site writes, and the base must be the one site.md names.
const SAFE_PATH = /^(mac|linux|windows)\/[a-z0-9][a-z0-9._-]*$/;
function readDownloads() {
  const file = process.env.MTILT_DOWNLOADS ?? join(HERE, "downloads.json");
  if (!download || !existsSync(file)) return null;
  let m;
  try { m = JSON.parse(readFileSync(file, "utf8")); } catch { console.warn(`! ${file} is not JSON; Download section shows its pending text`); return null; }
  if (m?.format !== "mtilt-downloads" || m.version !== 1 || !Array.isArray(m.files)) {
    console.warn(`! ${file} is not a downloads manifest this build knows; Download section shows its pending text`);
    return null;
  }
  const files = m.files.filter((f) => typeof f.path === "string" && SAFE_PATH.test(f.path) && Number.isFinite(f.bytes));
  return { generated: String(m.generated ?? "").slice(0, 10), files };
}
const dlManifest = readDownloads();
const humanSize = (n) => (n >= 1 << 30 ? `${(n / (1 << 30)).toFixed(1)} GB` : n >= 1 << 20 ? `${Math.round(n / (1 << 20))} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const KIND_LABEL = { pkg: ".pkg", deb: ".deb", tar: ".tar.gz", exe: "setup .exe" };
function downloadHtml() {
  if (!download) return "";
  const d = download;
  let body;
  if (dlManifest) {
    const suite = dlManifest.files.filter((f) => f.slug === "mtilt-suite");
    const col = (p) => {
      const mine = suite.filter((f) => f.platform === p);
      const links = mine.map((f, i) =>
        `<a class="btn${i === 0 ? " primary" : ""}" href="${d.base}${f.path}">MTILT Suite <span class="dl-meta">${esc(KIND_LABEL[f.kind] ?? f.kind)} · ${humanSize(f.bytes)}</span></a>`).join("\n      ");
      return `    <div class="dl">
      <h3>${PLATFORM_NAMES[p]}</h3>
      ${links || "<p>Not built for this platform yet.</p>"}
      ${d.notes[p] ? `<p>${inline(d.notes[p])}</p>` : ""}
    </div>`;
    };
    body = `  <div class="dl-grid">
${["mac", "linux", "windows"].map(col).join("\n")}
${d.notes.ipad ? `    <div class="dl">\n      <h3>iPad</h3>\n      <p>${inline(d.notes.ipad)}</p>\n    </div>` : ""}
  </div>
  <p class="dl-all"><a class="btn" href="${d.base}">Every piece, one at a time, with checksums →</a>${dlManifest.generated ? ` <span class="dl-meta">Built ${esc(dlManifest.generated)}.</span>` : ""}</p>`;
  } else {
    body = `  <p class="note">${inline(d.pending)}</p>`;
  }
  return `<section class="downloads" id="${d.id}"><div class="wrap">
  <h2>${esc(d.head)}</h2>
  <p class="sub">${inline(d.sub)}</p>
${body}
</div></section>`;
}

const note = first("note").text;
const footer = first("footer").text;
// A page's body is its block's text, or, with `src=FILE.md`, a file in docs/ (so a page kept in the repo
// for maintainers is the site's page too, with one copy to keep up). Relative links in such a file point at
// other repo files, which the site serves only as raw text: they go to GitHub instead, which renders them.
const REPO_DOCS = "https://github.com/Enkerli/mtilt-suite/blob/main/docs/";
const siteLinks = (md) =>
  md.replace(/\]\(([^)\s]+)\)/g, (m, href) =>
    /^(https?:|mailto:|#|doc\.html|assets\/)/.test(href) ? m : `](${new URL(href, REPO_DOCS).href})`);
// (assets/ stays relative: the site serves docs/assets/, and doc.html sits beside it, as the .md files do)
const pages = all("page").map((b) => ({
  slug: b.attrs.id,
  body: b.attrs.src ? siteLinks(readFileSync(join(HERE, b.attrs.src), "utf8")) : b.text,
}));

// ── Render index.html ──
// What a card's main button says, by what it opens.
const OPEN = { app: "Open app ↗", page: "Open page ↗", repo: "Repository ↗", plugin: "About the plugin ↗" };
const has = (rel) => existsSync(join(HERE, rel));
const cardHtml = (c) => {
  const docsChip = c.docs ? `<a class="chip" href="${c.docs.includes("/") || c.docs.includes(".") ? c.docs : `doc.html?p=${c.docs}`}">Docs</a>` : "";
  const repoChip = c.repo ? `<a class="chip" href="${c.repo}">Code</a>` : "";
  if (!OPEN[c.kind]) throw new Error(`card ${c.id}: kind=${c.kind} (one of ${Object.keys(OPEN).join(", ")})`);
  if (!has(`assets/icons/${c.id}.svg`)) throw new Error(`card ${c.id}: no assets/icons/${c.id}.svg`);
  // A screenshot when there is one; otherwise the icon, large (a tool with no page to show).
  const shot = has(`assets/screenshots/${c.id}.png`)
    ? `<div class="shot"><img src="assets/screenshots/${c.id}.png" alt="${esc(c.name)}"><span class="ph">${esc(c.name)}</span></div>`
    : `<div class="shot shot-icon"><img class="ok" src="assets/icons/${c.id}.svg" alt=""></div>`;
  return `    <article class="card">
      ${shot}
      <div class="card-body">
        <div class="card-head"><img src="assets/icons/${c.id}.svg" alt=""><h3>${esc(c.name)}</h3></div>
        <p>${inline(c.blurb)}</p>
${c.runs.length ? `        <p class="runs"><span>Runs on:</span> ${c.runs.map((r) => { if (!RUNS[r]) throw new Error(`card ${c.id}: runs=${r} (one of ${Object.keys(RUNS).join(", ")})`); return RUNS[r]; }).join(" · ")}</p>\n` : ""}        <div class="card-links"><a class="chip open" data-app="${c.app}" href="${c.link}">${OPEN[c.kind]}</a>${docsChip}${repoChip}</div>
      </div>
    </article>`;
};
const threadHtml = (t) => `<section class="thread" id="${t.id}"><div class="wrap">
  <h2>${esc(t.head)}</h2>
  <p class="sub">${inline(t.sub)}</p>
${t.flow.map((f) => `  <p class="flow">${inline(f)}</p>`).join("\n")}
${t.embed ? `  <iframe class="embed" src="${t.embed}" title="${esc(t.head)}: an excerpt" height="${t.embedHeight ?? 600}" loading="lazy"></iframe>\n` : ""}  <div class="apps">

${t.cards.map(cardHtml).join("\n\n")}

  </div>
</div></section>`;
const sideHtml = (s) => {
  const icon = has(`assets/icons/${s.id}.svg`) ? `<img src="assets/icons/${s.id}.svg" alt="">` : `<span class="side-dot" aria-hidden="true"></span>`;
  const code = s.repo ? ` <a class="side-code" href="${s.repo}">code</a>` : "";
  return `    <li>${icon}<div><a class="side-name" href="${s.link}">${esc(s.name)}</a>${code}<span>${inline(s.blurb)}</span></div></li>`;
};

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.description)}">
<link rel="stylesheet" href="style.css">
<link rel="icon" href="favicon.ico" sizes="32x32">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<script src="site.js" defer></script>
<!-- GENERATED FROM site.md — do not edit this file directly.
     Edit docs/site.md and run \`npm run build-site\`. -->
</head>
<body>

<div class="topbar"><div class="wrap">
  <a class="brand" href="index.html">${esc(nav.brand).replace(/ /g, "&nbsp;")}</a>
  <nav class="topnav">
${nav.links.map((l) => `    <a href="${l.href}">${esc(l.label)}</a>`).join("\n")}
  </nav>
</div></div>

<header class="hero"><div class="wrap">
  <p class="eyebrow">${esc(hero.eyebrow)}</p>
  <h1>${inline(hero.heading)}</h1>
  <p class="lede">${inline(hero.lede)}</p>
  <div class="cta">
${hero.ctas.map((c) => `    <a class="btn${c.primary ? " primary" : ""}" href="${c.href}">${esc(c.label)}</a>`).join("\n")}
  </div>
</div></header>

<main>

<nav class="threads-nav wrap" aria-label="Threads">
${threads.map((t) => `  <a href="#${t.id}">${esc(t.head)}</a>`).join("\n")}
${download ? `  <a href="#${download.id}">${esc(download.head)}</a>\n` : ""}  <a href="#side-quests">${esc(sides.head)}</a>
</nav>

${threads.map(threadHtml).join("\n\n")}

${downloadHtml()}

<section id="side-quests"><div class="wrap">
  <h2>${esc(sides.head)}</h2>
  <p class="sub">${inline(sides.sub)}</p>
  <ul class="sides">
${sideRows.map(sideHtml).join("\n")}
  </ul>
</div></section>

<section><div class="wrap">
  <h2>${esc(docs.head)}</h2>
  <p class="sub">${inline(docs.sub)}</p>
${docShelves.map((g) => `${g.head ? `  <h3 class="docgroup">${esc(g.head)}</h3>\n` : ""}${g.sub ? `  <p class="sub">${inline(g.sub)}</p>\n` : ""}  <div class="docs">
${g.links.map((d) => `    <a class="doc" href="doc.html?p=${d.page}"><b>${esc(d.label)}</b><span>${esc(d.blurb)}</span></a>`).join("\n")}
  </div>`).join("\n")}
</div></section>

<section><div class="wrap">
  <p class="note">${inline(note)}</p>
</div></section>

</main>

<footer><div class="wrap">
  ${inline(footer)}
</div></footer>

</body>
</html>
`;

// ── The Cardenza page: docs/cardenza.html ──
// One card per `port` block, in its `cgroup`. What a card says comes from the port's store listing,
// copied into docs/cardenza/<id>/ by tools/sync-cardenza.mjs (203.json, version.txt, description.md,
// cover.png, screens/), and its French from docs/cardenza/<id>/description.fr.md (summary: line, ---,
// then the same Markdown shape). Both languages are in the page; cardenza.js shows one (English
// without script), so the page needs no inline script and no second file to keep in step.
const CARDENZA_DIR = "cardenza";
const LICENCES = { "CC0-1.0": "CC0 (public domain)", "Unlicense": "Unlicense (public domain)", "GPL-3.0-only": "GPL-3.0" };
const LICENCES_FR = { "CC0-1.0": "CC0 (domaine public)", "Unlicense": "Unlicense (domaine public)", "GPL-3.0-only": "GPL-3.0" };
const SAFE_ID = /^[a-z0-9][a-z0-9-]*$/;

// A store description's Markdown → HTML: paragraphs, "- " lists, "## " headings (one level down, h4).
function miniMarkdown(md) {
  const out = [];
  let list = null, para = [];
  const flushPara = () => { if (para.length) out.push(`<p>${inline(para.join(" "))}</p>`); para = []; };
  const flushList = () => { if (list) out.push(`<ul>${list.map((li) => `<li>${inline(li)}</li>`).join("")}</ul>`); list = null; };
  for (const raw of md.split("\n")) {
    const line = raw.trim();
    if (!line) { flushPara(); flushList(); continue; }
    if (line.startsWith("## ")) { flushPara(); flushList(); out.push(`<h4>${inline(line.slice(3))}</h4>`); continue; }
    if (line.startsWith("- ")) { flushPara(); (list ??= []).push(line.slice(2)); continue; }
    flushList(); para.push(line);
  }
  flushPara(); flushList();
  return out.join("\n");
}
// The part before the first heading (the store's opening paragraph or two), and the rest.
function splitIntro(md) {
  const i = md.search(/^## /m);
  const intro = (i === -1 ? md : md.slice(0, i)).trim();
  const rest = i === -1 ? "" : md.slice(i).trim();
  // Take Player's listing has no headings: its first paragraph is the intro, the others the rest.
  if (!rest) { const parts = intro.split(/\n\s*\n/); return { intro: parts[0], rest: parts.slice(1).join("\n\n") }; }
  return { intro, rest };
}
function readFr(dir) {
  const file = join(dir, "description.fr.md");
  if (!existsSync(file)) return null;
  const text = readFileSync(file, "utf8");
  const m = text.match(/^summary:\s*(.+)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${file}: starts with "summary: …", then a line "---", then the description`);
  return { summary: m[1].trim(), body: m[2].trim() };
}
// "3-ice-lantern.png" → "ice lantern"
const screenLabel = (f) => f.replace(/^.*\//, "").replace(/\.png$/, "").replace(/^\d+-/, "").replace(/-/g, " ");

function readPort(b) {
  const id = b.attrs.id;
  if (!SAFE_ID.test(id ?? "")) throw new Error(`port ${id}: an id of lowercase letters, digits and dashes`);
  const rel = `${CARDENZA_DIR}/${id}`;
  const dir = join(HERE, rel);
  for (const f of ["203.json", "version.txt", "description.md", "cover.png"]) {
    if (!existsSync(join(dir, f))) throw new Error(`port ${id}: no docs/${rel}/${f} (run npm run sync-cardenza)`);
  }
  const listing = JSON.parse(readFileSync(join(dir, "203.json"), "utf8"));
  if (!/^[A-Z0-9]{6}$/.test(listing.code ?? "")) throw new Error(`port ${id}: 203.json has no six-character community code`);
  const images = (listing.publish?.images ?? []).map((p) => p.replace(/^docs\//, ""));
  for (const img of images) if (!existsSync(join(dir, img))) throw new Error(`port ${id}: 203.json shows ${img}, missing from docs/${rel}/`);
  const fr = readFr(dir);
  if (!fr) throw new Error(`port ${id}: no docs/${rel}/description.fr.md (the French text)`);
  if (b.attrs.icon && !has(`assets/icons/${b.attrs.icon}.svg`)) throw new Error(`port ${id}: no assets/icons/${b.attrs.icon}.svg`);
  return {
    id, rel, name: listing.name, code: listing.code, summary: listing.summary, licence: listing.license,
    version: readFileSync(join(dir, "version.txt"), "utf8").trim(),
    en: splitIntro(readFileSync(join(dir, "description.md"), "utf8")), fr: { summary: fr.summary, ...splitIntro(fr.body) },
    images, icon: b.attrs.icon, suite: b.attrs.suite, branch: b.attrs.branch,
  };
}

// Two spans, one per language; cardenza.js shows the one in use.
const both = (en, fr, tag = "span") => `<${tag} class="l-en">${en}</${tag}><${tag} class="l-fr" lang="fr">${fr}</${tag}>`;

function cardenzaHtml() {
  const head = first("cardenza");
  if (!head) return null;
  const k = parseKeyed(head.text);
  const key = (name) => { if (!k[name]) throw new Error(`cardenza block: no ${name}:`); return k[name].join(" "); };
  const groups = [];
  for (const b of blocks) {
    if (b.kind === "cgroup") {
      const g = parseKeyed(b.text);
      const [en, enSub = ""] = (g.en?.[0] ?? "").split("|").map((s) => s.trim());
      const [fr, frSub = ""] = (g.fr?.[0] ?? "").split("|").map((s) => s.trim());
      groups.push({ id: b.attrs.id, en, enSub, fr, frSub, ports: [] });
    } else if (b.kind === "port") {
      if (!groups.length) throw new Error(`port ${b.attrs.id} comes before any cgroup`);
      groups[groups.length - 1].ports.push(readPort(b));
    }
  }
  const ports = groups.flatMap((g) => g.ports);
  const n = String(ports.length);
  const fill = (s) => s.replaceAll("{n}", n);
  const base = head.attrs.base;
  if (!/^https:\/\/[a-z0-9.-]+\/$/.test(base ?? "")) throw new Error("cardenza block: base=https://host/ (the 203 community)");
  const profile = `${base}${head.attrs.profile ?? ""}`;
  const REPO = "https://github.com/Enkerli/mtilt-suite/tree/";

  const portHtml = (p) => {
    const shots = ["cover.png", ...p.images];
    const thumbs = shots.map((s, i) => {
      const label = i === 0 ? "cover" : screenLabel(s);
      const labelFr = i === 0 ? "couverture" : screenLabel(s);
      const altEn = `${p.name}: ${label}${i ? ` (screen ${i} of ${shots.length - 1})` : ""}`;
      const altFr = `${p.name} : ${labelFr}${i ? ` (écran ${i} sur ${shots.length - 1})` : ""}`;
      return `<a class="thumb" href="${p.rel}/${s}" aria-current="${i === 0}" data-alt-en="${esc(altEn)}" data-alt-fr="${esc(altFr)}"><img src="${p.rel}/${s}" alt="${esc(altEn)}" loading="lazy"></a>`;
    }).join("");
    const icon = p.icon ? `<img src="assets/icons/${p.icon}.svg" alt="">` : `<span class="side-dot" aria-hidden="true"></span>`;
    const code = p.branch ? `${REPO}${p.branch}/firmware/cardenza-${p.id}` : `${REPO}main/firmware/cardenza-${p.id}`;
    const suite = p.suite ? `<a class="chip" href="${p.suite}">${both("In the suite", "Dans la suite")}</a>` : "";
    return `    <article class="card port" id="${p.id}">
      <div class="shot port-shot"><img class="ok" src="${p.rel}/cover.png" alt="${esc(`${p.name}: cover`)}" data-alt-en="${esc(`${p.name}: cover`)}" data-alt-fr="${esc(`${p.name} : couverture`)}"></div>
      <div class="thumbs" role="group" aria-label="${esc(p.name)}">${thumbs}</div>
      <div class="card-body">
        <div class="card-head">${icon}<h3>${esc(p.name)}</h3></div>
        ${both(inline(p.summary), inline(p.fr.summary), "p")}
        <div class="port-intro">${both(miniMarkdown(p.en.intro), miniMarkdown(p.fr.intro), "div")}</div>
${p.en.rest ? `        <details class="port-more"><summary>${both("What it does, and how to start", "Ce qu’il fait, et pour commencer")}</summary>${both(miniMarkdown(p.en.rest), miniMarkdown(p.fr.rest), "div")}</details>\n` : ""}        <p class="runs">${both(`<span>Version</span> ${esc(p.version)} · ${esc(LICENCES[p.licence] ?? p.licence)} · <span>code</span> <code>${p.code}</code>`, `<span>Version</span> ${esc(p.version)} · ${esc(LICENCES_FR[p.licence] ?? p.licence)} · <span>code</span> <code>${p.code}</code>`)}</p>
        <div class="card-links"><a class="chip open" href="${base}${p.code}">${both("Install or try it ↗", "Installer ou essayer ↗")}</a>${suite}<a class="chip" href="${code}">Code</a></div>
      </div>
    </article>`;
  };
  const navLinks = nav.links.map((l) => ({ ...l, href: l.href.startsWith("#") ? `index.html${l.href}` : l.href }));
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(key("title"))}</title>
<meta name="description" content="${esc(fill(key("lede")))}">
<link rel="stylesheet" href="style.css">
<link rel="icon" href="favicon.ico" sizes="32x32">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<script src="cardenza.js" defer></script>
<!-- GENERATED FROM site.md and docs/cardenza/ — do not edit this file directly.
     Edit docs/site.md (or run npm run sync-cardenza), then npm run build-site. -->
</head>
<body class="cardenza-page" data-title-en="${esc(key("title"))}" data-title-fr="${esc(key("title_fr"))}">

<div class="topbar"><div class="wrap">
  <a class="brand" href="index.html">${esc(nav.brand).replace(/ /g, "&nbsp;")}</a>
  <nav class="topnav">
${navLinks.map((l) => `    <a href="${l.href}"${l.href === "cardenza.html" ? ' aria-current="page"' : ""}>${esc(l.label)}</a>`).join("\n")}
    <button class="lang-btn" id="langBtn" type="button" hidden><span class="l-en" lang="fr">Français</span><span class="l-fr" lang="en">English</span></button>
  </nav>
</div></div>

<header class="hero"><div class="wrap">
  <p class="eyebrow">${both(esc(key("eyebrow")), esc(key("eyebrow_fr")))}</p>
  <h1>${both(inline(fill(key("heading"))), inline(fill(key("heading_fr"))))}</h1>
  <p class="lede">${both(inline(fill(key("lede"))), inline(fill(key("lede_fr"))))}</p>
  <div class="cta">
    <a class="btn primary" href="${profile}">${both(esc(fill(key("cta"))), esc(fill(key("cta_fr")))) }</a>
    <a class="btn" href="${head.attrs.guide}">${both(esc(key("guide")), esc(key("guide_fr")))}</a>
    <a class="btn" href="index.html#wind">${both(esc(key("back")), esc(key("back_fr")))}</a>
  </div>
</div></header>

<main>

<nav class="threads-nav wrap" aria-label="Groups">
${groups.map((g) => `  <a href="#${g.id}">${both(esc(g.en), esc(g.fr))}</a>`).join("\n")}
</nav>

${groups.map((g) => `<section class="thread" id="${g.id}"><div class="wrap">
  <h2>${both(esc(g.en), esc(g.fr))}</h2>
  <p class="sub">${both(inline(g.enSub), inline(g.frSub))}</p>
  <div class="apps ports">

${g.ports.map(portHtml).join("\n\n")}

  </div>
</div></section>`).join("\n\n")}

<section><div class="wrap">
  <p class="note">${both(inline(key("note")), inline(key("note_fr")))}</p>
</div></section>

</main>

<footer><div class="wrap">
  ${inline(footer)} · ${both(esc(key("not")), esc(key("not_fr")))}
</div></footer>

</body>
</html>
`;
}
const cardenzaPage = cardenzaHtml();

writeFileSync(join(HERE, "index.html"), html);
console.log("✓ docs/index.html");
if (cardenzaPage) { writeFileSync(join(HERE, "cardenza.html"), cardenzaPage); console.log("✓ docs/cardenza.html"); }
for (const p of pages) {
  writeFileSync(join(HERE, "content", `${p.slug}.md`), p.body.trim() + "\n");
  console.log(`✓ docs/content/${p.slug}.md`);
}
console.log(dlManifest ? `✓ Download section: ${dlManifest.files.length} installers listed` : "· Download section: no downloads.json, showing the pending text");
console.log(`\nDone — ${cards.length} cards, ${pages.length} doc pages. Commit docs/ to publish.`);
