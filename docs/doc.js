// The docs page's loader, moved out of doc.html so the page's Content
// Security Policy can say script-src 'self' with no 'unsafe-inline'
// (security and privacy audit 2026-12-13, finding 4). marked is vendored in
// vendor/ at a fixed version for the same reason: it used to load from
// cdn.jsdelivr.net with no version and no integrity check, so whoever
// controlled that path could run code on the whole enkerli.github.io origin.

// Whitelist of doc pages -> content/<slug>.md. Keeps ?p= from fetching anything else.
var PAGES = {
  "suite-guide":     "A Guide to the Suite",
  "the-story":       "The Suite",
  "proggenie-story": "Progression Studio — the story",
  "user-guide":      "User Guide",
  "control-plane":   "Connecting & Automating the Tools",
  "architecture":    "Architecture",
  "history":         "ProgGenie — History & Roadmap",
  "big-bets":        "Arranging, Tuning and a Warm Room",
  "platforms":       "Where Each Tool Runs",
  "licences":        "Licences",
  "library-guide":   "The Shared Library",
  "roadmap":         "Roadmap, Wishlist and Backlog",
  "personas":        "Who It's For: Six Personas",
  "testing-plan":    "Testing Plan",
  "mtilt-model":     "The MTILT Model: a Plan",
  "arranging-examples": "Arrangements from Lead Sheets",
  "harmonize":       "Chords for a Melody",
  "practice":        "Practice: a Practice Partner",
  "small-local-model": "A Small Local Model for the Suite",
  "twirl-guide":     "Twirl — Guide",
  "twirl-guide-fr":  "Twirl — Guide (français)"
};
// A page in another language than English (its site.md marker says lang=…)
var LANGS = { "twirl-guide-fr": "fr" };
// Old page ids that still open the page they became (practise: Practice's page until 2026-12-27).
var ALIASES = { "practise": "practice" };
var prose = document.getElementById("prose");
var p = new URLSearchParams(location.search).get("p") || "the-story";
if (ALIASES.hasOwnProperty(p)) p = ALIASES[p];
if (!PAGES.hasOwnProperty(p)) p = "the-story";
document.documentElement.lang = LANGS[p] || "en";

fetch("content/" + p + ".md")
  .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
  .then(function (md) {
    prose.innerHTML = marked.parse(md);
    var h1 = prose.querySelector("h1");
    document.title = (h1 ? h1.textContent : PAGES[p]) + " — MTILT";
  })
  .catch(function (e) {
    prose.innerHTML = "<h1>Couldn't load this page</h1><p>The document <code>" +
      p + "</code> failed to load (" + e.message + "). " +
      "<a href='index.html'>Back to home</a>.</p>";
  });
