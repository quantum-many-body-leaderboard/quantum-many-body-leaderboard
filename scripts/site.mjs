// Build the read-only site at qmbl.org into _site/.
//
// Generated from data/ by the same modules the README is generated from: units.mjs for
// every conversion, summary.mjs for which values an instance shows, readme_table.mjs for how an
// instance is named and how a number is quoted, so the site and the README show the same numbers.
//
// The front page is the picker (hero.mjs): a ring of the Hamiltonians, each opening a chart drawn
// in the browser from _site/picker/<model>.json. Below it, behind three links, are the committed
// figures/*.svg, drawn by size_accuracy.mjs and pareto.mjs from the same data/; this script inlines them, so that a mark standing for
// a row can link to that row in the table and show a card for it on hover. A figure carries
// its own title and subtitle, so the page puts nothing above it; the title and caption
// listed here are its accessible label.
// RULES.md and DATA.md are read on GitHub; /rules/ and /data/ redirect there.
//
// No dependencies and no build step: plain strings, written once. `_site/` is generated
// output and is never committed.
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { perSiteDivisor, perSiteLabel, boundLabel, stochasticExact, publishedMethod, methodLabel, methodDetail, BEST_CLASSES, H_MODELS, MOL_MODELS, classEligible } from "./units.mjs";
import { collectTDL, tdlLabel } from "./tdl.mjs";
import { collect, classBest, shownBest, bestTagOf, lowestOf, noRecordKey, summarize, rowId, sameExactRows } from "./summary.mjs";
import { THEMES, W } from "./chart.mjs";
import { citeRef, noteParts, codeRef, checkRef, libraryRef, paperYear, varbenchPaper } from "./cite.mjs";
import { sources, sourceOf } from "./enrich_sources.mjs";
import { quote, storedDigits, shorten, MODELS, BOUNDARY, boundaryLabel, instanceLabel, byGeometry, noRecordReason, gapAbove } from "./readme_table.mjs";
import { logoSvg, faviconSvg, LOGO_CSS } from "./logo.mjs";
import { hoursOrEdOf, costFigureName, flopsFigureName, paramsFigureName } from "./cost.mjs";
import { FRONTIER } from "./views.mjs";
import { pickerFacets, drawnRows } from "./ladders.mjs";
import { ROW_ALIASES } from "./row_aliases.mjs";
import { SUB_RING, pickerSlug, formula, about, modelGlyph, latticeGlyph, heroHtml, HERO_CSS } from "./hero.mjs";
import { loadOpenProblems, openProblemsLlms, score as scoreOpenProblems, OPEN_PROBLEMS_NAV_CSS } from "./open_problems.mjs";
import { arenaData, openPullRequests, arenaHtml, arenaCiteHtml, arenaCitation, agentPrompt, OP_REPO } from "./arena.mjs";

const OUT = "_site";
const REPO = "https://github.com/quantum-many-body-leaderboard/quantum-many-body-leaderboard";
const RULES = `${REPO}/blob/main/RULES.md`;
const DATA = `${REPO}/blob/main/DATA.md`;
const DOI = "10.5281/zenodo.22753734";
const ARXIV = "2610.22387";
const BUILT = new Date().toISOString().slice(0, 10);
// lastmod.json is the previous deploy's hash and date per page; the Pages workflow downloads it
// from qmbl.org into PREV_LASTMOD. A page whose hash is unchanged keeps its date, any other gets
// today's (write() below). Without the file (a local build, a failed download) every page is
// dated today. After the deploy, the workflow sends the pages dated today to IndexNow (Bing and
// others) under INDEXNOW_KEY, which IndexNow checks against /<key>.txt.
const PAGE_DATE = "@@PAGE_DATE@@";
const INDEXNOW_KEY = "732aa1d2970e26cea792f2bbc5865642";
let prevDates = {};
try { prevDates = JSON.parse(fs.readFileSync(process.env.PREV_LASTMOD ?? "", "utf8")).pages ?? {}; } catch {}

// The citation the Cite button copies and the front page prints is the paper; the data is
// cited by the concept DOI. The release year comes from CITATION.cff.
const CFF = fs.readFileSync("CITATION.cff", "utf8");
const cffField = k => CFF.match(new RegExp(`^${k}:\\s*"?([^"\\n]+)"?\\s*$`, "m"))?.[1];
const VERSION = cffField("version");
const RELEASED = cffField("date-released");
if (!VERSION || !RELEASED) throw new Error("CITATION.cff: version or date-released not found");
const CITE_HEAD = "T. Zerweck and J. Carrasquilla";
const CITE_TITLE = "QMBL: the Quantum Many-Body Leaderboard";
const CITATION = `${CITE_HEAD}, ${CITE_TITLE}, arXiv:${ARXIV} (2026). https://arxiv.org/abs/${ARXIV}`;

const cache = sources();
const instances = collect();
// QMBL's own exact energies, computed before 2026-11-24: not ranked, listed on their instance's
// page only (scripts/split_qmbl_checks.mjs, RULES.md 8.2).
const CHECKS = new Map();
for (const { instance_id, row } of fs.existsSync("data/_checks.json") ? JSON.parse(fs.readFileSync("data/_checks.json", "utf8")) : [])
  CHECKS.set(instance_id, [...(CHECKS.get(instance_id) ?? []), row]);
// The thermodynamic limit (RULES.md 14): views with n_sites = 1 (tdl.mjs), listed on the Table
// with the finite instances of their model, after the largest cluster of the same lattice.
const tdlInstances = collectTDL();
const tableLabel = inst => inst.tdl ? tdlLabel(inst) : instanceLabel(inst);
const tableOrder = (a, b) => (a.lattice === b.lattice ? (a.tdl ? 1 : 0) - (b.tdl ? 1 : 0) : 0) || byGeometry(a, b);
const summary = summarize(instances);

// ------------------------------------------------------------------------------ html
const esc = s => String(s)
  // Entities written in the source markdown (&#9675;, &dagger;) must survive escaping;
  // a bare ampersand must not.
  .replace(/&(?![#A-Za-z0-9]+;)/g, "&amp;")
  .replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// QMBL: Open Problems (open_problems.mjs), built only where its repository is checked out
// beside this one or at OPEN_PROBLEMS_DIR; without it those pages are left out. Its targets
// are this build's instances with no exact energy (the checkout's scripts/targets.mjs).
const OPEN_PROBLEMS = await loadOpenProblems(instances);
// The open pull requests that add an entry, for the arena's latest entries (arena.mjs); null offline.
const PULLS = OPEN_PROBLEMS ? await openPullRequests() : null;

// The front page is the picker (hero.mjs); the wordmark leads there, so the menu starts at the Table.
const NAV = [
  ["/instances/", "Table"],
];
// The arena's switch is the last item of the menu, after Cite. It comes drawn as a switch, and its
// position follows html.op-on (set in the head), so it does not change when a page loads.
const opButton = url => (OPEN_PROBLEMS
  ? `<a href="/?open" class="op op-toggle"><i aria-hidden="true"></i>Arena</a>` : "");

// With JavaScript the button is a switch, "Arena" (2026-11-26; "Mark open problems" since 2026-11-11): ?open in the address
// sets html.op-on, which marks the open problems (the instances with no exact energy) on every
// page that knows them: count badges on the picker, solved Hamiltonians faded, solved instances
// grey in the charts and the table. A page that marks them through CSS (data-op-live: the picker,
// the table) switches in place, so the change animates; any other page reloads. Links to other
// pages of the site carry ?open along. Without JavaScript the button leads to /?open. While on, the
// menu's Cite button copies the QMBL: Open Problems citation and the GitHub link opens its repository.
// On the front page the switch is the arena's (arena.mjs): arena.js animates the click and lets it through.
const OP_LINKS = { cite: OPEN_PROBLEMS?.citation ? arenaCitation(OPEN_PROBLEMS.citation) : null, repo: OP_REPO };
const OP_EARLY_SCRIPT = `<script>if (/[?&]open(&|=|$)/.test(location.search)) document.documentElement.classList.add("op-on");</script>`;
const OP_SWITCH_SCRIPT = `<script>
(() => {
  const root = document.documentElement, b = document.querySelector("header.site a.op");
  if (!b) return;
  const cite = document.querySelector("header.site button.cite-btn"), gh = document.querySelector("header.site a.ext"), op = ${JSON.stringify(OP_LINKS)};
  const own = { cite: cite && cite.dataset.cite, href: gh && gh.href, label: gh && gh.getAttribute("aria-label"), tip: gh && gh.title };
  const links = on => { for (const a of document.querySelectorAll('a[href^="/"]')) {
    if (a === b) continue;
    const [path, hash] = a.getAttribute("href").split("#"), bare = path.replace(/[?]open$/, "");
    if (bare.includes("?")) continue;
    a.setAttribute("href", bare + (on ? "?open" : "") + (hash != null ? "#" + hash : ""));
  } };
  const set = on => {
    root.classList.toggle("op-on", on);
    b.setAttribute("aria-pressed", String(on));
    b.title = on ? "Leave the arena" : "Enter the arena: the open problems, the instances with no exact energy";
    if (cite && op.cite) cite.dataset.cite = on ? op.cite : own.cite;
    if (gh) { gh.href = on ? op.repo : own.href; gh.setAttribute("aria-label", on ? "QMBL: Open Problems on GitHub" : own.label); gh.title = on ? "QMBL: Open Problems on GitHub" : own.tip; }
    b.href = location.pathname + (on ? "" : "?open") + location.hash;
    links(on);
  };
  set(new URLSearchParams(location.search).has("open"));
  b.addEventListener("click", e => {
    if (!root.hasAttribute("data-op-live")) return;
    e.preventDefault();
    const on = !root.classList.contains("op-on");
    history.replaceState(history.state, "", location.pathname + (on ? "?open" : "") + location.hash);
    set(on);
    dispatchEvent(new CustomEvent("qmbl:open", { detail: on }));
  });
  addEventListener("hashchange", () => { b.href = location.pathname + (root.classList.contains("op-on") ? "" : "?open") + location.hash; });
})();
</script>`;

// GitHub's mark (octicon mark-github, MIT), inline so it takes the nav's colour.
const GITHUB_MARK = `<svg viewBox="0 0 16 16" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>`;
// ETH Zurich logo (short form, black/white per the colour scheme), from ETH's eth_logo_kurz_pos.svg, cropped to the glyphs; the clear zone is the CSS margin.
const ETH_LOGO = `<svg class="eth-logo" viewBox="22.68 22.67 140.71 22.69" role="img" aria-label="ETH Zurich"><g fill="currentColor"><path d="M109.18,39.305c-0.81,4.017-3.913,4.221-4.528,4.221c-1.752,0-2.797-1.012-2.797-2.705c0-0.386,0.057-0.912,0.155-1.439 l1.919-9.562l0.008-0.037h-2.267l-1.956,9.805l-0.026,0.14c-0.084,0.443-0.163,0.863-0.163,1.408c0,2.634,1.73,4.402,4.309,4.402 c1.886,0,3.401-0.619,4.507-1.841l-0.294,1.615l-0.007,0.038h2.235l3.088-15.53l0.006-0.037h-2.299L109.18,39.305z"/><path d="M124.635,29.595c-1.752,0-3.304,0.716-4.281,1.974l0.351-1.748l0.007-0.037h-2.235l-3.089,15.529l-0.007,0.038h2.269 l1.891-9.524c0.483-2.445,2.36-4.218,4.465-4.218c0.904,0,1.616,0.356,2.176,1.087l0.021,0.028l1.841-1.649l-0.019-0.023 C127.174,30.07,126.064,29.595,124.635,29.595z"/><polygon points="87.149,31.759 87.143,31.797 94.878,31.797 84.579,43.442 84.574,43.448 84.186,45.351 95.164,45.351 95.554,43.337 87.348,43.337 97.679,31.692 97.684,31.685 98.071,29.784 87.534,29.784"/><polygon points="128.332,45.313 128.324,45.351 130.591,45.351 133.684,29.784 131.455,29.784"/><path d="M159.072,29.596c-1.865,0-3.321,0.571-4.44,1.75l1.759-8.668h-2.268l-4.555,22.676h2.268l1.891-9.525 c0.811-4.015,3.941-4.218,4.56-4.218c1.733,0,2.769,1.011,2.769,2.704c0,0.384-0.059,0.908-0.158,1.44l-1.924,9.6h2.266 l1.988-9.809c0.096-0.521,0.159-0.962,0.159-1.547C163.385,31.365,161.649,29.596,159.072,29.596z"/><path d="M144.041,29.595c-4.113,0-7,2.897-7.923,7.949c-0.166,0.846-0.224,1.792-0.224,2.397c0,3.452,2.096,5.597,5.472,5.597 c1.963,0,3.755-0.752,5.181-2.177l0.021-0.021l-1.308-1.595l-0.023-0.028l-0.024,0.027c-1.203,1.266-2.281,1.783-3.721,1.783 c-1.609,0-3.33-0.958-3.33-3.648c0-0.842,0.1-1.538,0.249-2.322c0.243-1.32,0.79-3.164,2.005-4.447 c0.966-0.996,2.111-1.5,3.406-1.5c1.352,0,2.197,0.481,3.021,1.715l0.02,0.031l1.664-1.406l0.023-0.02l-0.018-0.025 C147.396,30.306,146.01,29.595,144.041,29.595z"/><polygon points="132.296,25.512 134.568,25.512 135.133,22.677 132.869,22.677"/><polygon points="110.249,25.512 112.522,25.512 113.084,22.677 110.823,22.677"/><polygon points="104.203,25.512 106.475,25.512 107.039,22.677 104.777,22.677"/><polygon points="73.91,31.464 68.809,31.464 70.6,22.677 27.235,22.677 22.681,45.353 39.971,45.353 41.104,39.685 30.895,39.685 31.514,36.567 41.719,36.567 42.747,31.464 32.539,31.464 33.157,28.345 49.337,28.345 45.921,45.353 53.008,45.353 56.424,28.345 62.374,28.345 58.958,45.353 66.046,45.353 67.795,36.567 72.896,36.567 71.146,45.353 78.233,45.353 82.789,22.677 75.702,22.677"/></g></svg>`;

// The Cite button copies CITATION; where the clipboard is unavailable (no HTTPS, an old
// browser, a denied permission) it goes to the citing section on the front page instead,
// so the button never does nothing.
const CITE_SCRIPT = `<script>
// The sticky header's height, for the anchors and the bars that stick below it.
{ const h = document.querySelector("header.site"), set = () => document.documentElement.style.setProperty("--hdr", h.offsetHeight + "px");
  set(); new ResizeObserver(set).observe(h); }
for (const b of document.querySelectorAll("button.cite-btn")) b.addEventListener("click", () => {
  const done = () => { b.classList.add("copied"); b.querySelector("span").textContent = "Copied";
    setTimeout(() => { b.classList.remove("copied"); b.querySelector("span").textContent = "Cite"; }, 2000); };
  const fallback = () => { location.href = "/#cite"; };
  if (navigator.clipboard && navigator.clipboard.writeText)
    navigator.clipboard.writeText(b.dataset.cite).then(done, fallback);
  else fallback();
});
// The quote mark after a citation (quotedHtml): keyboard focus shows its note (CSS), a tap or
// Enter shows it until the next tap, and Escape or focus leaving the mark hides it.
const qnShut = except => { for (const o of document.querySelectorAll("button.qn.open")) if (o !== except) o.classList.remove("open"); };
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("button.qn"); qnShut(b);
  if (b) { b.classList.remove("shut"); b.classList.toggle("open"); } });
document.addEventListener("keydown", e => { if (e.key !== "Escape") return; qnShut(null);
  const a = document.activeElement; if (a && a.matches("button.qn")) a.classList.add("shut"); });
document.addEventListener("focusout", e => { if (e.target.matches && e.target.matches("button.qn")) e.target.classList.remove("open", "shut"); });
</script>`;

// schema.org Dataset for Google Dataset Search, on the front page only (one dataset, not one per instance).
function datasetLd() {
  return {
    "@context": "https://schema.org", "@type": "Dataset",
    name: "QMBL: the Quantum Many-Body Leaderboard",
    description: `Published ground-state energies: ${summary.rows} energies on ${summary.instances} Hamiltonian instances. Each row gives method, bound type, error bar where published, and its primary paper.`,
    url: "https://qmbl.org/", sameAs: [`https://doi.org/${DOI}`, `https://arxiv.org/abs/${ARXIV}`, REPO], identifier: `https://doi.org/${DOI}`,
    license: "https://www.apache.org/licenses/LICENSE-2.0",
    isAccessibleForFree: true, dateModified: PAGE_DATE,
    keywords: ["ground-state energy", "quantum many-body", "variational Monte Carlo", "neural quantum states", "DMRG", "quantum Monte Carlo", "Hubbard model", "J1-J2 model", "Heisenberg model", "benchmark"],
    creator: [
      { "@type": "Person", givenName: "Tristan", familyName: "Zerweck", name: "Tristan Zerweck" },
      { "@type": "Person", givenName: "Juan", familyName: "Carrasquilla", name: "Juan Carrasquilla" },
    ],
    version: VERSION,
    citation: CITATION,
    variableMeasured: ["ground-state energy", "ground-state energy per site", "statistical error (sigma)", "energy variance", "V-score"],
    measurementTechnique: ["variational Monte Carlo", "neural quantum states", "DMRG", "tensor networks", "quantum Monte Carlo", "exact diagonalization"],
    distribution: [
      { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: "https://qmbl.org/api/qmbl.json" },
      { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: "https://qmbl.org/api/instances.json" },
    ],
  };
}

// One instance as a schema.org Dataset, part of QMBL's, for Google Dataset Search and for
// crawlers that read JSON-LD rather than the page.
function instanceLd(inst, label, lede) {
  const papers = [...new Map(inst.rows.map(r => citeRef(r, cache)).filter(r => r.url).map(r => [r.url, r])).values()];
  return {
    "@context": "https://schema.org", "@type": "Dataset",
    name: `Ground-state energy, ${label}`, description: lede,
    url: `https://qmbl.org${instUrl(inst)}`,
    isPartOf: { "@type": "Dataset", name: CITE_TITLE, url: "https://qmbl.org/", identifier: `https://doi.org/${DOI}` },
    license: "https://www.apache.org/licenses/LICENSE-2.0", isAccessibleForFree: true, dateModified: PAGE_DATE,
    keywords: ["ground-state energy", `${modelName(inst.model)} model`, inst.lattice, "benchmark"],
    variableMeasured: "ground-state energy",
    citation: papers.map(r => `${r.text} ${r.url}`),
    distribution: [{ "@type": "DataDownload", encodingFormat: "application/json", contentUrl: `https://qmbl.org${jsonUrl(inst)}` }],
  };
}

// `css` is a page's own stylesheet, after the site's (open-problems.css). `ogTitle` is the
// link-preview title; by default a subpage's title followed by " · " and the full name. `htmlClass`
// marks a page for the stylesheet (arena-page: the front page, where the switch opens the arena).
function page({ url, title, description, body, wide = false, jsonld = null, css = null, ogTitle = null, htmlClass = null }) {
  const head = title === null ? CITE_TITLE : `${title} &middot; ${CITE_TITLE}`;
  return `<!doctype html>
<html lang="en"${htmlClass ? ` class="${htmlClass}"` : ""}>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${head}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="https://qmbl.org${url}">
<link rel="stylesheet" href="/style.css?v=${CSS_VERSION}">${OPEN_PROBLEMS ? OP_EARLY_SCRIPT : ""}${css ? `\n<link rel="stylesheet" href="${css}">` : ""}
<link rel="icon" href="/favicon.svg" type="image/svg+xml" sizes="any">
<link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:title" content="${esc(ogTitle ?? (title === null ? CITE_TITLE : `${title} · ${CITE_TITLE}`))}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
<meta property="og:url" content="https://qmbl.org${url}">
<meta property="og:image" content="https://qmbl.org/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="QMBL: the Quantum Many-Body Leaderboard">
<meta name="twitter:card" content="summary_large_image">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, "\\u003c")}</script>\n` : ""}<header class="site">
  <a class="wordmark" href="/">${logoSvg()}<b>QMBL<span class="tagline">the quantum many-body leaderboard</span></b></a>
  <nav>${NAV.map(([href, label]) =>
    `<a href="${href}"${href === url ? ' aria-current="page"' : ""}>${label}</a>`).join("")}
    <a class="ext" href="${REPO}" aria-label="QMBL on GitHub" title="Source and data on GitHub">${GITHUB_MARK}</a>
    <button class="cite-btn" type="button" data-cite="${esc(CITATION)}" title="Copy the citation">&#10077;<span>Cite</span></button>${opButton(url)}</nav>
</header>
<main class="${wide ? "wide" : ""}">
${body}
</main>
<footer class="site">
  <p><a href="/contribute/">Contribute</a> &middot; <a href="${REPO}">Source and data</a> &middot;
     Apache-2.0</p>
  <p class="developed-at">Developed at <a href="https://ethz.ch" title="ETH Zurich">${ETH_LOGO}</a></p>
</footer>
${CITE_SCRIPT}
${OPEN_PROBLEMS ? OP_SWITCH_SCRIPT : ""}
</html>
`;
}

// ---------------------------------------------------------------------- redirects
// /rules/ and /data/ forward to RULES.md and DATA.md on GitHub, fragment included, so a link
// to a section lands on that section.
function redirectPage(target, title, note = `${title} is on GitHub`) {
  return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=${target}">
<link rel="canonical" href="${target}">
<title>${title} &middot; QMBL</title>
<script>location.replace("${target}" + location.hash);</script>
<p>${note}: <a href="${target}">${target}</a></p>
</html>
`;
}

// ------------------------------------------------------------------------------- data
const instUrl = inst => `/i/${inst.instance_id}/`;
const jsonUrl = inst => `/api/${inst.tdl ? "tdl" : "i"}/${inst.instance_id}.json`;
const yearOf = r => paperYear(r, cache);
// The year column: a paper's year, or for QMBL's own runs the year the run finished.
const yearCell = r => (r.computed_by === "qmbl" || r.provenance === "unpublished" ? +(r.verified?.checked_on || "").slice(0, 4) || null : yearOf(r));

// The order every list of an instance's rows follows: the exact energy first, then the classes
// as their best values are shown (RULES.md 6), unclassified rows last.
const BOUND_ORDER = ["exact", "variational", "projected", "extrapolated", "approximate", null];
const BOUND_LABEL = {
  variational: "Strict variational upper bounds",
  projected: "Projected or fixed-node estimates",
  extrapolated: "Extrapolations",
  approximate: "Approximate methods (no bound)",
  exact: "Numerically exact",
  null: "Not yet classified",
};
const BOUND_NOTE = {
  variational: "Energies that a variational state reached (VMC, DMRG and MPS at finite bond dimension, PEPS, NQS, VQE). Each is an upper bound on the ground-state energy.",
  projected: "Variational only within a constraint: fixed-node, constrained-path, GFMC on a trial state. Each depends on its node or constraint, so two of them are not cleanly comparable to each other or to strict bounds.",
  extrapolated: "Zero-variance or bond-dimension extrapolations. These are not bounds: no ansatz reached the number.",
  approximate: "Methods that converge to a fixed approximation and not to the exact energy: RPA, finite-order perturbation theory, coupled cluster restricted to some of its terms. Their error has no known sign, so they are compared only with each other (rules &sect;4).",
  exact: "Exact diagonalization, an exact solution, or sign-problem-free QMC where that is established. An exact energy is shown first, before the best of each other class. QMC is exact only within its error bar, which it must state, and reads exact (stochastic); an exact diagonalization outranks it. For a diagonalization resolved by symmetry sector only the ground state's sector is listed; the lowest energies of the other sectors are the instance's spectrum, in its JSON, and are not shown as the exact energy.",
  null: "The method string does not say whether the energy is sign-problem-free or constrained, so no bound_type could be assigned without guessing.",
};

// The energy as the papers quote it, in the instance's own convention.
function perSite(row, inst) {
  const f = perSiteDivisor(inst) ?? 1;
  return { energy: row.energy / f, sigma: row.sigma == null ? null : row.sigma / f };
}

// One significant digit of uncertainty, the energy truncated to match. readme_table.mjs
// owns that convention; this only feeds it the converted numbers. An exact row without a sigma
// is quoted to every digit its stored value carries, up to 16 (storedDigits).
const exactDigits = row => row.bound_type === "exact" && row.sigma == null ? storedDigits(row.energy) : null;
const quoteRow = (row, inst) => quote(perSite(row, inst).energy, perSite(row, inst).sigma, exactDigits(row));

// `decimals` forces a row to be quoted at the precision of its class's best, so the two are
// readable against each other; an exact row never past its own digits.
function energyCell(row, inst, decimals) {
  const { energy, sigma } = perSite(row, inst);
  if (decimals != null && exactDigits(row) != null) decimals = Math.min(decimals, quoteRow(row, inst).decimals);
  const q = decimals == null ? quoteRow(row, inst) : { text: energy.toFixed(decimals) };
  return `<span class="num">${q.text}</span>`;
}

// A table with a sigma column prints the energy without the bracketed digit, at the
// precision its own sigma sets, so the error bar is written once.
const bareEnergyCell = (row, inst) => energyCell(row, inst, quoteRow(row, inst).decimals);

// The site prints none of the README's markers for a missing error bar (the circle, the
// dagger): the sigma column says n/a. Methods print as methodLabel (units.mjs); the published
// string, searched but not shown, loses the source's own "(this work)" or "(Ours)", since the
// source column names the paper.
const methodText = method => method.replace(/\s*\((?:this work|ours)\)/gi, "");

// A flagged row's badge names its flag, and hovering it says what that kind of flag means in
// one sentence; the row's own finding is under Flagged rows on the instance page.
const FLAGS = {
  "below-exact": ["below exact energy", "The energy lies below the exact ground-state energy, which no variational result can."],
  "below-exact-suspected": ["likely below exact", "The energy appears to lie below the exact ground-state energy, but the evidence is not conclusive."],
  "energy-variance-inconsistent": ["energy and variance disagree", "The energy is lower than its own reported variance or error bar supports."],
  "dof-mismatch": ["wrong site count (dof)", "The stored degrees of freedom do not match the instance's site count, so a V-score computed from them would be wrong."],
  "wrong-instance": ["wrong instance", "The numbers were uploaded to the wrong instance and belong to another one."],
  "sampling-nonergodic": ["non-ergodic sampling", "The Monte Carlo chains did not sample ergodically, so the low energy is a sampling artifact."],
  "trace-readout": ["read off a training trace", "The energy is read off an optimisation trace, with no separate converged measurement or variance. Its error bar covers sampling only."],
  "sigma-understated": ["error bar understated", "The printed error bar is the standard error of a resampling mean, not the uncertainty of the energy."],
  "exact-above-variational-bound": ["above a variational bound", "This exact (stochastic) energy sits above a variational upper bound by more than its error bar explains, so the bar is understated and the row is not shown as the exact energy."],
  "cluster-not-printed": ["cluster not printed", "The source does not print the cluster this energy belongs to, and other sources on this instance may use another one, so the row is not ranked."],
  "convention-not-printed": ["convention not printed", "The source does not print a convention this energy depends on, and other sources on this instance may differ in it, so the row is not ranked."],
  "source-tabulation-error": ["table cell disputed", "A later paper says this cell of the source's table comes from a different calculation, so the row is not ranked until the authors confirm it."],
  "below-ansatz-minimum": ["below its ansatz's minimum", "The energy lies below the lowest energy its own stated ansatz can reach, which no variational result can."],
};
const flagLabel = r => FLAGS[r.defect.flag]?.[0] ?? r.defect.flag;

// An instance whose rows all come from one source that does not print a fact the instance needs
// (scripts/not_printed.mjs, RULES.md 8): its rows share the source's assumption and keep their
// best values; the Table marks the instance and its page says what is missing.
const SHARED_ASSUMPTION = "The rows share whatever the source assumed, so they are compared with each other, but not necessarily on the cluster or convention this instance names.";
const notPrintedBadge = inst => inst.not_printed ? ` <span class="badge flag" title="${esc(`The source of every row here does not print ${inst.not_printed.fact}. ${SHARED_ASSUMPTION}`)}">${inst.not_printed.kind} not printed</span>` : "";
const notPrintedNote = inst => inst.not_printed ? `<b>Not printed:</b> ${esc(inst.not_printed.fact)}. ${SHARED_ASSUMPTION} ${esc(inst.not_printed.note)}` : null;

// What marks a row in a list of the instance's rows (RULES.md 6): the label of a value the
// instance shows ("exact", "best projected"), a tie with its class's best at 2 sigma, or the
// automatic flag of a non-bound more than 2 sigma below the exact energy (6.2), which is drawn
// like a flag although it is not a defect on the row.
const BELOW_EXACT = ["below exact by &gt; 2&sigma;", "This energy is not a bound and lies more than 2 sigma below the exact energy, so it cannot be the best of its class (rules §6.2). It is not a defect on the row."];
const belowBadge = () => `<span class="badge flag" title="${esc(BELOW_EXACT[1])}">${BELOW_EXACT[0]}</span>`;
const isBelow = (inst, r) => classBest(inst).below.includes(r);
// The venue of a row that is not peer reviewed (RULES.md 8.1, DATA.md `venue_type`): conference
// or workshop proceedings, a book chapter, or else a preprint. QMBL's own runs and checks (a
// `computed_by` row, or a reference to checks/) were published nowhere and get no venue badge.
const VENUE_BADGE = { proceedings: "proceedings", book_chapter: "book chapter", thesis: "thesis" };
const isQmblRow = r => r.computed_by === "qmbl" || /^QMBL, checks\//.test(r.reference || "");
const venueBadge = r => isQmblRow(r) ? "" : `<span class="badge">${VENUE_BADGE[r.venue_type] ?? "preprint"}</span>`;
function bestTag(inst, r) {
  const tag = bestTagOf(inst, r), tie = classBest(inst).ties.get(r);
  return tag ? `<span class="tag">${tag === "exact" ? boundLabel(r) : tag}</span>`
    : tie ? `<span class="tag tie">tied with best ${tie} at 2&sigma;</span>` : "";
}
const rowClass = (inst, r) => [bestTagOf(inst, r) && "is-best", (r.defect || isBelow(inst, r)) && "is-flagged"].filter(Boolean).join(" ");
const flagBadge = r => {
  const why = FLAGS[r.defect.flag]?.[1];
  return `<span class="badge flag"${why ? ` title="${esc(why)}"` : ""}>${esc(flagLabel(r))}</span>`;
};

function citeHtml(row) {
  // An unpublished row (RULES.md 8.3) cites its code at the commit and its checkpoint.
  if (row.provenance === "unpublished" && row.artifacts?.checkpoint) {
    const a = row.artifacts, repo = a.code.replace(/^https:\/\/github\.com\//, "");
    return `<a href="${esc(`${a.code}/tree/${a.commit}`)}">${esc(`${repo} @ ${a.commit}`)}</a>, <a href="${esc(a.checkpoint)}">checkpoint</a>`;
  }
  const r = citeRef(row, cache);
  const link = (r.url ? `<a href="${esc(r.url)}">${esc(r.text)}</a>` : esc(r.text)) + (r.also ? `, <a href="${esc(r.also.url)}">${esc(r.also.text)}</a>` : "");
  const [plain, nl] = noteParts(r);
  if (r.note) return `${link}<span class="muted">, ${esc(plain)}${nl ? `<a href="${esc(nl.url)}">${esc(nl.text)}</a>` : ""}</span>`;
  return r.quoted ? quotedHtml(link, r.quoted) : link;
}

// A quoted row's "quoted in" note, where the cell does not print it (cite.mjs quoteInCell): shown
// on hover of the citation as its title, like a method's detail, and behind a small quote mark
// after it, a button that keyboard and touch reach. Focusing or tapping the mark shows the note
// beside it (QUOTE_SCRIPT); a screen reader reads it as the mark's label.
function quotedHtml(link, quoted) {
  const note = quoted.charAt(0).toUpperCase() + quoted.slice(1);
  return `<span class="q" title="${esc(note)}">${link}<button type="button" class="qn" aria-label="${esc(note)}">&#10078;</button></span>`;
}

// The method cell. A row QMBL computed names the hardware it ran on, since the same
// configuration can stand twice, once per machine (checks/cost/README.md).
// The cell reads "method (ansatz)" (units.mjs methodLabel); the detail shows on hover, and
// for a row QMBL computed also the hardware it ran on.
function methodCell(r) {
  const hw = r.computed_by === "qmbl" && r.compute?.device;
  const hover = [methodDetail(r), hw].filter(Boolean).join(", ");
  return hover ? `<span class="m" title="${esc(hover)}">${esc(methodLabel(r))}</span>` : esc(methodLabel(r));
}

// The code column: the code behind the row where its source names one (DATA.md), else, in
// muted text, the libraries its source says the authors used, else empty.
function codeHtml(row) {
  const c = codeRef(row), check = checkRef(row);
  if (c) return `<a href="${esc(c.url)}">${esc(c.text)}</a>${check ? `, <a href="${esc(check.url)}">${esc(check.text)}</a>` : ""}`;
  const l = libraryRef(row);
  if (!l) return "";
  const links = l.shown.map(x => `<a href="${esc(x.url)}">${esc(x.text)}</a>`).join(", ");
  return `<span class="muted lib" title="${esc(`${l.more || l.shown.length > 1 ? "Libraries" : "Library"} the authors used: ${l.all}. They published no code of their own for this result.`)}">uses ${links}${l.more ? ` +${l.more}` : ""}</span>`;
}

// The pencil at the end of a row opens the "About a row" issue form
// (.github/ISSUE_TEMPLATE/row-feedback.yml) with the row filled in. GitHub fills a form's text
// fields from the URL but not its dropdowns, so the contributor picks what the issue is about.
const PENCIL = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round" d="M10.5 2.5l3 3-8 8H2.5v-3zM8.5 4.5l3 3"/></svg>`;
function rowIssueUrl(r, inst) {
  const id = rowId(inst, r), c = citeRef(r, cache);
  const shown = [
    `${perSiteLabel(inst)}: ${quoteRow(r, inst).text} (stored: ${r.energy}${r.sigma == null ? "" : ` ± ${r.sigma}`})`,
    `bound type: ${boundLabel(r)}`,
    `method: ${methodLabel(r)} (as published: ${publishedMethod(r)})`,
    `source: ${c.text}${c.url ? ` ${c.url}` : ""}${c.noteLink ? `, ${c.note} ${c.noteLink.url}` : ""}`,
    `on qmbl.org: https://qmbl.org/instances/#${id}`,
  ].join("\n");
  const q = new URLSearchParams({ template: "row-feedback.yml", title: `[row] ${rowTitle(r, inst)}: `, row: id, instance: inst.instance_id, shown });
  return `${REPO}/issues/new?${q}`;
}
// The issue title names the row as the table shows it. Rows that differ only past what the
// table shows (a bond dimension, a stripe orientation) would share it, so those add the method
// detail, else the published method, else the hash from the row's id.
const titleBase = (r, inst) => `${inst.instance_id}, ${methodLabel(r)}, ${quoteRow(r, inst).text}, ${citeRef(r, cache).text}`;
function rowTitle(r, inst) {
  const base = titleBase(r, inst), twins = inst.rows.filter(x => titleBase(x, inst) === base);
  if (twins.length === 1) return base;
  for (const extra of [methodDetail, x => shorten(publishedMethod(x), 60)]) {
    const e = extra(r);
    if (e && twins.filter(x => extra(x) === e).length === 1) return `${base}, ${e}`;
  }
  return `${base}, ${rowId(inst, r).match(/[0-9a-f]{8}(?:-\d+)?$/)[0]}`;
}
const editCell = (r, inst) =>
  `<td class="edit"><a href="${esc(rowIssueUrl(r, inst))}" title="Report a problem or comment on this row" aria-label="Report a problem or comment on this row">${PENCIL}</a></td>`;

// What the instance page says about its own currency: when the newest number here was
// published and, where the instance has a `coverage` entry (DATA.md), when its literature
// was last checked, how, and what that check found.
function coverage(inst) {
  const years = inst.rows.map(yearOf).filter(Boolean);
  const newest = years.length ? Math.max(...years) : null;
  const rows = newest ? `Newest published number here: <strong>${newest}</strong>.` :
    "No row here carries a publication year.";
  const last = (inst.coverage ?? []).at(-1);
  if (!last) return rows;
  const n = last.screened?.length ?? last.screened_count;
  return `${rows} Literature last checked <strong>${last.checked_on}</strong> (${last.method}): ${n} paper${n === 1 ? "" : "s"} read, ${last.found} of them with an energy on this page.`;
}

// The Hamiltonian, written out. Couplings come from the instance's own params; J1 = 1 and
// t = 1 set the energy scale.
function hamiltonian(inst) {
  const p = inst.params ?? {};
  const sum = sub => `&sum;<sub>${sub}</sub>`;
  const nn = "&#10216;ij&#10217;";
  const nnn = "&#10216;&#10216;ij&#10217;&#10217;";
  const dot = "&sigma;<sub>i</sub>&middot;&sigma;<sub>j</sub>";
  switch (inst.model) {
    case "Heisenberg":
      return { formula: `H = ${sum(nn)} ${dot}`,
        note: "Nearest-neighbour Heisenberg antiferromagnet, J = 1, written with Pauli matrices." };
    case "J1J2":
      if (p.J3 != null) return { formula: `H = ${sum(nn)} ${dot} + J<sub>2</sub> ${sum(nnn)} ${dot} + J<sub>3</sub> ${sum("&#10216;&#10216;&#10216;ij&#10217;&#10217;&#10217;")} ${dot}`,
        note: `J<sub>1</sub> = 1, J<sub>2</sub> = ${p.J2}, J<sub>3</sub> = ${p.J3}, first, second and third neighbours of the ${esc(inst.lattice.replace(/-.*$/, ""))} lattice, written with Pauli matrices.` };
      return { formula: `H = ${sum(nn)} ${dot} + J<sub>2</sub> ${sum(nnn)} ${dot}`,
        note: `J<sub>1</sub> = 1, J<sub>2</sub> = ${p.J2}, nearest and next-nearest neighbours, written with Pauli matrices.` };
    case "Kitaev": {
      // RULES.md 5 (2026-10-20): couplings as the source prints them for S = sigma/2, stored in the Pauli form.
      const s = (a, b) => `&sigma;<sup>${a}</sup><sub>i</sub>&sigma;<sup>${b}</sup><sub>j</sub>`;
      const terms = [`K ${s("&gamma;", "&gamma;")}`, p.J ? `J ${dot}` : null, p.Gamma ? `&Gamma; (${s("&alpha;", "&beta;")} + ${s("&beta;", "&alpha;")})` : null].filter(Boolean);
      return { formula: `H = ${sum("&#10216;ij&#10217;<sub>&gamma;</sub>")} [${terms.join(" + ")}]`,
        note: `Honeycomb lattice; &gamma; = x, y, z labels the three bond directions and (&alpha;, &beta;) the other two components. K = ${p.K}, J = ${p.J ?? 0}, &Gamma; = ${p.Gamma ?? 0}, the couplings of the spin-1/2 form with S = &sigma;/2, normalised to |K| = 1 (RULES.md 2.1); written here with Pauli matrices, so the stored energy is 4 times the S-operator energy and E/N in S units is E/(4N).` };
    }
    case "ShastrySutherland":
      return { formula: `H = J ${sum(nn)} ${dot} + J<sub>d</sub> ${sum("dimers")} ${dot}`,
        note: `Shastry-Sutherland lattice: a square lattice of bonds J with one diagonal bond J<sub>d</sub> in every second plaquette, the orthogonal dimers. J = ${p.J}, J<sub>d</sub> = ${p.Jd}, the couplings of the spin-1/2 form with S = &sigma;/2, normalised to J<sub>d</sub> = 1 (RULES.md 2.1); written here with Pauli matrices, so E/N in S units is E/(4N).` };
    case "TFIsing":
      return { formula: `H = &minus;${sum(nn)} &sigma;<sup>z</sup><sub>i</sub>&sigma;<sup>z</sup><sub>j</sub> &minus; h ${sum("i")} &sigma;<sup>x</sup><sub>i</sub>`,
        note: `Transverse field h = ${p.h}. Already in Pauli operators, with no S&middot;S term to rescale, so the per-site energy is E/N.` };
    case "Hubbard": {
      // The t12 and UV1V2 variants state their further couplings in params (DATA.md).
      const hop = (t, bonds) => `&minus;${t} ${sum(`${bonds},&sigma;`)} (c<sup>&dagger;</sup><sub>i&sigma;</sub>c<sub>j&sigma;</sub> + h.c.)`;
      const dd = (v, bonds) => ` + ${v} ${sum(bonds)} n<sub>i</sub>n<sub>j</sub>`;
      return { formula: `H = ${p.t2 == null ? hop("t", nn) : `${hop("t<sub>1</sub>", nn)} ${hop("t<sub>2</sub>", nnn)}`} + U ${sum("i")} n<sub>i&uarr;</sub>n<sub>i&darr;</sub>${p.V1 == null ? "" : dd("V<sub>1</sub>", nn) + dd("V<sub>2</sub>", nnn)}`,
        note: `${p.t2 == null ? "t = 1" : `t<sub>1</sub> = ${p.t1}, t<sub>2</sub> = ${p.t2}`}, U = ${p.U}${p.V1 == null ? "" : `, V<sub>1</sub> = ${p.V1}, V<sub>2</sub> = ${p.V2}`}, N<sub>&uarr;</sub> = N<sub>&darr;</sub> = ${p.Nf} on ${inst.n_sites} sites.` };
    }
    case "HEG2D": case "HEG3D": {
      // Track 2 (RULES.md 12.2): Ewald-summed Coulomb interaction with a uniform background and the Madelung term.
      const d = inst.model === "HEG3D" ? 3 : 2;
      return { formula: `H = &minus;&frac12; ${sum("i")} &nabla;<sub>i</sub><sup>2</sup> + ${sum("i&lt;j")} v<sub>E</sub>(r<sub>i</sub> &minus; r<sub>j</sub>) + N&xi;/2`,
        note: `Homogeneous electron gas in ${d}D: N<sub>&uarr;</sub> = ${p.N_up}, N<sub>&darr;</sub> = ${p.N_dn} in a periodic ${esc(inst.lattice)} cell at r<sub>s</sub> = ${p.rs} bohr, ${p.twist && p.twist !== "Gamma" ? `twist ${esc(String(p.twist))}` : "&Gamma; point"}. v<sub>E</sub> is the Ewald-summed Coulomb interaction with a uniform neutralizing background, &xi; the Madelung term. Hartree atomic units; the energy per electron is E/N.` };
    }
    case "Hchain": case "Hsheet": {
      // Track 3 (RULES.md 13.2): fixed protons, all Coulomb terms, the nuclear repulsion kept.
      const where = inst.model === "Hchain" ? `${inst.n_sites} protons equally spaced on a line` : `${inst.n_sites} protons on a ${Math.sqrt(inst.n_sites)} &times; ${Math.sqrt(inst.n_sites)} square grid`;
      return { formula: `H = &minus;&frac12; ${sum("i")} &nabla;<sub>i</sub><sup>2</sup> &minus; ${sum("i,I")} 1/|r<sub>i</sub> &minus; R<sub>I</sub>| + ${sum("i&lt;j")} 1/|r<sub>i</sub> &minus; r<sub>j</sub>| + ${sum("I&lt;J")} 1/|R<sub>I</sub> &minus; R<sub>J</sub>|`,
        note: `Hydrogen ${inst.model === "Hchain" ? "chain" : "sheet"}: ${where}, spacing R = ${+(+p.R).toPrecision(6)} bohr, ${inst.boundary === "O" ? "open (a finite molecule)" : `periodic, ${p.twist && p.twist !== "Gamma" ? `twist ${esc(String(p.twist))}` : "&Gamma; point"}`}; N<sub>&uarr;</sub> = ${p.N_up}, N<sub>&darr;</sub> = ${p.N_dn}. ${p.basis === "none" ? "Basis-free: the continuum Born&ndash;Oppenheimer Hamiltonian with point protons." : `Projected onto the ${esc(p.basis)} basis set; full CI in it is this instance's exact energy.`} Hartree atomic units, nuclear repulsion included; the energy per atom is E/N.` };
    }
    case "Solid": {
      // Track 3 (RULES.md 13.1, 13.2): fixed protons in a periodic cell, every Coulomb term Ewald-summed over the images.
      return { formula: `H = &minus;&frac12; ${sum("i")} &nabla;<sub>i</sub><sup>2</sup> &minus; ${sum("i,I")} 1/|r<sub>i</sub> &minus; R<sub>I</sub>| + ${sum("i&lt;j")} 1/|r<sub>i</sub> &minus; r<sub>j</sub>| + ${sum("I&lt;J")} 1/|R<sub>I</sub> &minus; R<sub>J</sub>|`,
        note: `Solid hydrogen: ${inst.n_sites} protons fixed on a ${esc(p.structure)} lattice, ${esc(p.supercell)} conventional cubic cells, at r<sub>s</sub> = ${p.rs} bohr (cell volume N &middot; 4&pi;r<sub>s</sub><sup>3</sup>/3), periodic, ${p.twist && p.twist !== "Gamma" ? `twist ${esc(String(p.twist))}` : "&Gamma; point"}; N<sub>&uarr;</sub> = ${p.N_up}, N<sub>&darr;</sub> = ${p.N_dn}. Every Coulomb sum runs over all periodic images (Ewald), each particle's interaction with its own images included. ${p.basis === "none" ? "Basis-free: the continuum Born&ndash;Oppenheimer Hamiltonian with point protons." : `Projected onto the ${esc(p.basis)} basis set.`} Hartree atomic units, proton repulsion included; the energy per atom is E/N.` };
    }
    case "tV":
      return { formula: `H = &minus;t ${sum(nn)} (c<sup>&dagger;</sup><sub>i</sub>c<sub>j</sub> + h.c.) + V ${sum(nn)} n<sub>i</sub>n<sub>j</sub>`,
        note: `Spinless fermions, t = 1, V = ${p.V}, ${p.Nf} particles on ${inst.n_sites} sites.` };
    case "tJ": {
      // RULES.md 2.1 and 5 (2026-10-22): t = 1, projected hopping (no double occupancy), the exchange
      // with or without -n_i n_j / 4 as the instance states, t' and t'' where the instance has them.
      const hop = (t, bonds) => `&minus;${t} ${sum(`${bonds},&sigma;`)} P(c<sup>&dagger;</sup><sub>i&sigma;</sub>c<sub>j&sigma;</sub> + h.c.)P`;
      const third = "&#10216;&#10216;&#10216;ij&#10217;&#10217;&#10217;";
      const ex = `J ${sum(nn)} (S<sub>i</sub>&middot;S<sub>j</sub>${p.nn_term === false ? "" : " &minus; n<sub>i</sub>n<sub>j</sub>/4"})`;
      const holes = inst.n_sites - p.N_up - p.N_dn;
      return { formula: `H = ${hop("t", nn)}${p.t2 != null ? ` ${hop("t&prime;", nnn)}` : ""}${p.t3 != null ? ` ${hop("t&Prime;", third)}` : ""} + ${ex}`,
        note: `t-J model: P projects out doubly occupied sites, S = &sigma;/2. t = 1, J = ${+Number(p.J).toPrecision(6)}${p.t2 != null ? `, t&prime; = ${p.t2}` : ""}${p.t3 != null ? `, t&Prime; = ${p.t3}` : ""}; ${p.nn_term === false ? "the exchange term has no &minus;n<sub>i</sub>n<sub>j</sub>/4" : "the exchange term includes &minus;n<sub>i</sub>n<sub>j</sub>/4"}. N<sub>&uarr;</sub> = ${p.N_up}, N<sub>&darr;</sub> = ${p.N_dn} on ${inst.n_sites} sites (${holes} hole${holes === 1 ? "" : "s"}).${inst.cluster ? ` Cluster: ${esc(inst.cluster)}.` : ""}` };
    }
    case "Holstein": case "HubbardHolstein": {
      // RULES.md 2.1 (2026-11-16): t = 1, one dispersionless phonon of frequency ω per site, coupled
      // to n_i (not n_i - ρ), the phonon term without zero-point energy.
      const s = p.spinless ? "" : "&sigma;", ne = p.N ?? p.N_up + p.N_dn;
      const hop = `&minus;t ${sum(p.spinless ? nn : `${nn},&sigma;`)} (c<sup>&dagger;</sup><sub>i${s}</sub>c<sub>j${s}</sub> + h.c.)`;
      return { formula: `H = ${hop} + &omega; ${sum("i")} b<sup>&dagger;</sup><sub>i</sub>b<sub>i</sub> + g ${sum("i")} n<sub>i</sub>(b<sup>&dagger;</sup><sub>i</sub> + b<sub>i</sub>)${p.U != null ? ` + U ${sum("i")} n<sub>i&uarr;</sub>n<sub>i&darr;</sub>` : ""}`,
        note: `${inst.model === "Holstein" ? "Holstein" : "Hubbard-Holstein"} model: ${p.spinless ? `${ne} spinless fermion${ne === 1 ? "" : "s"}` : `N<sub>&uarr;</sub> = ${p.N_up}, N<sub>&darr;</sub> = ${p.N_dn}`} on ${inst.n_sites} sites, one dispersionless phonon mode per site. t = 1${p.U != null ? `, U = ${p.U}` : ""}, &omega; = ${+(+p.w).toPrecision(6)}, g = ${+(+p.g).toPrecision(6)}. The coupling is to n<sub>i</sub> and the phonon term has no zero-point energy; a source written with n<sub>i</sub> &minus; &rho; or &omega;(b<sup>&dagger;</sup>b + &frac12;) is shifted by a constant (shown on its row). A dimensionless &lambda; is converted to g with the source's own definition. Exact diagonalization with a phonon cutoff is variational.${inst.cluster ? ` Cluster: ${esc(inst.cluster)}.` : ""}` };
    }
    case "BoseHubbard":
      // RULES.md 2.1 (2026-11-11): t = 1, on-site (U/2) n(n - 1), fixed boson number.
      return { formula: `H = &minus;t ${sum(nn)} (b<sup>&dagger;</sup><sub>i</sub>b<sub>j</sub> + h.c.) + (U/2) ${sum("i")} n<sub>i</sub>(n<sub>i</sub> &minus; 1)`,
        note: `Bose-Hubbard model: ${p.N_b} bosons on ${inst.n_sites} sites (n = ${+(p.N_b / inst.n_sites).toPrecision(6)}), t = 1, U = ${p.U}. Sources that call the hopping J are in units of J = t; a source written with U n(n &minus; 1) and no &frac12; has U = 2 &times; its coupling. A cutoff on the occupation per site is a subspace: exact diagonalization in it is variational.${inst.cluster ? ` Cluster: ${esc(inst.cluster)}.` : ""}` };
    case "QDot2D":
      // Track 5 (RULES.md 16.2): a strictly 2D harmonic trap with the bare Coulomb interaction, no field.
      return { formula: `H = ${sum("i")} (&minus;&frac12; &nabla;<sub>i</sub><sup>2</sup> + &frac12; &omega;<sup>2</sup> r<sub>i</sub><sup>2</sup>) + ${sum("i&lt;j")} 1/|r<sub>i</sub> &minus; r<sub>j</sub>|`,
        note: `Two-dimensional quantum dot: N<sub>&uarr;</sub> = ${p.N_up}, N<sub>&darr;</sub> = ${p.N_dn} electrons in an isotropic harmonic trap of frequency &omega; = ${+(+p.omega).toPrecision(6)}, no magnetic field, in effective atomic units (&hbar; = m* = e<sup>2</sup>/&epsilon; = 1). The energy is the lowest at these electron numbers over all angular momenta. Sources that print energies in units of &hbar;&omega;, or set the interaction strength &lambda; = 1/&radic;&omega;, are converted by the loader.` };
    default:
      return { formula: null,
        note: `An impurity model from VarBench (<code>${esc(inst.lattice)}</code>). VarBench defines its Hamiltonian, so it is not restated here. It has no meaningful per-site energy.` };
  }
}

// The Hubbard variants VarBench names by suffix. Their couplings, from VarBench's notes on these
// runs and Eq. (S6) of its supplement, are in params (corrections.mjs) and the formula above
// writes them out; this says where they come from and what the density terms couple.
function variantNote(inst) {
  const notes = `<a href="https://github.com/varbench/varbench/blob/main/Hubbard/supplements/Imada_group_overview.md">VarBench's notes on these runs</a> and Eq. (S6) of its supplement`;
  // t12 instances named with their t2 come from papers, not VarBench: H = -t sum - t' sum<<ij>> + U sum, t2 = t'.
  if (/_t12_-?[\d.]+$/.test(inst.instance_id))
    return `This instance is a <code>t12</code> variant with a next-nearest-neighbour hopping t<sub>2</sub>, written as in VarBench's Eq. (S6). t<sub>2</sub> is the t&prime; of the sources' H = &minus;t &sum;&#10216;ij&#10217; &minus; t&prime; &sum;&#10216;&#10216;ij&#10217;&#10217; + U &sum; n<sub>i&uarr;</sub>n<sub>i&darr;</sub>. The couplings are those each source prints (see the rows).`;
  if (/_UV1V2(?=_|$)/.test(inst.instance_id))
    return `This instance is the <code>t12</code> variant with the <code>UV1V2</code> interactions: a next-nearest-neighbour hopping t<sub>2</sub>, and density-density terms on nearest (V<sub>1</sub>) and next-nearest neighbours (V<sub>2</sub>), each bond once. The densities are the total densities n<sub>i</sub> = n<sub>i&uarr;</sub> + n<sub>i&darr;</sub>, as mVMC, the program behind its row, defines them; Eq. (S6) prints them between equal spins. Couplings from ${notes}.`;
  if (/_t12(?=_|$)/.test(inst.instance_id))
    return `This instance is the <code>t12</code> variant: a next-nearest-neighbour hopping t<sub>2</sub>, written as in Eq. (S6). Couplings from ${notes}.`;
  return null;
}

// An instance renamed because VarBench's name carries a different coupling or size from the one
// its rows were computed at, and the instance left holding the rows run at the named one
// (scripts/relabels.mjs).
function relabelNote(inst) {
  const link = id => `<a href="/i/${id}/"><code>${esc(id)}</code></a>`;
  // a directory or a file in the repository
  const evidence = path => { const p = path.replace(/\/$/, ""); return `<a href="${REPO}/${p === path ? "blob" : "tree"}/main/${p}">${esc(p)}</a>`; };
  if (inst.relabelled) {
    const from = instances.some(i => i.instance_id === inst.relabelled.from) ? link(inst.relabelled.from) : `<code>${esc(inst.relabelled.from)}</code>`;
    if (inst.relabelled.paper_label) return `${esc(inst.relabelled.reason)} The rows VarBench's run scripts ran are on ${from}. Evidence: ${evidence(inst.relabelled.evidence)}.`;
    return `Upstream this instance is ${from}. ${esc(inst.relabelled.reason)} Evidence: ${evidence(inst.relabelled.evidence)}.`;
  }
  if (inst.split?.to == null) return null;
  if (inst.split.paper_label) return `${esc(inst.split.reason)} The rows printed at the paper's label are on ${link(inst.split.to)}. Evidence: ${evidence(inst.split.evidence)}.`;
  if (inst.split) return `${esc(inst.split.reason)} The published results for this Hamiltonian are on ${link(inst.split.to)}. Evidence: ${evidence(inst.split.evidence)}.`;
  return null;
}

// -------------------------------------------------------------------------- home page
// The figures behind the front page's links. Each is drawn into figures/ by the build (size_accuracy.mjs,
// pareto.mjs) and committed, in a light and a dark variant for GitHub; the page inlines the
// light one and the stylesheet recolours it in dark mode (FIG_DARK). One entry per figure.
const FIGURES = [
  ["size-vs-accuracy", "The best published energies, by system size",
    "The energies on instances with an exact ground-state energy, placed by its relative gap to it so that different Hamiltonians share one axis; a better energy is lower. Colour is the kind of number, and a slashed mark is a flagged row."],
  ["size-vs-accuracy-by-family", "The best energies by system size, one panel per method family",
    "Each panel shows one family's energies in colour and all others in grey, and joins the family's best energy at each size."],
];

// A row of badges switching between panels, CSS-only: a radio input per badge, the checked
// one showing its panel, so the switch works without the script and the inputs stay in the
// keyboard order. The first badge is checked. The stylesheet is written before any page, so
// the rules for each switch come from tabRules() at module level, into TAB_CSS.
// Given a weight per item (its energies), the row keeps to one line: TAB_FIT_SCRIPT shows the
// heaviest badges that fit, the checked one first, and a "+N more" checkbox opens the rest with
// a field that narrows them by name, like the picker's chip rows. Without the script a row
// longer than TAB_MANY shows the 8 heaviest and the first. A checked badge among the rest stays
// in sight when the row closes again (tabRules).
const TAB_MANY = 12;
function tabs(id, items, lead = "", weights = null, facets = null) {
  let extra = new Set();
  if (weights && items.length > TAB_MANY) {
    let shown = items.map((_, k) => k).sort((a, b) => weights[b] - weights[a] || a - b).slice(0, 8);
    if (!shown.includes(0)) shown = [0, ...shown.slice(0, 7)];
    extra = new Set(items.map((_, k) => k).filter(k => !shown.includes(k)));
  }
  const more = weights ? `<label class="tab-more-l" for="${id}-more"${extra.size ? "" : " hidden"}><span>+${extra.size} more</span><span>Show fewer</span></label><input class="tab-find" type="search" placeholder="Find by lattice, size or coupling" aria-label="Find an instance" autocomplete="off" spellcheck="false">` : "";
  return `${items.map((_, k) => `<input type="radio" name="${id}" id="${id}-${k}"${k ? "" : " checked"}>`).join("")}${weights ? `<input type="checkbox" class="tab-more" id="${id}-more">` : ""}
  <div class="tab-labels"${weights ? " data-fit" : ""}>${lead}${items.map(([label], k) => `<label for="${id}-${k}"${weights ? ` data-w="${weights[k]}"` : ""}${facets?.[k] ? ` data-f="${esc(JSON.stringify(facets[k]))}"` : ""}${extra.has(k) ? ' class="extra"' : ""}>${label}</label>`).join("")}${more}</div>
  <div class="tab-panels">${items.map(([, html]) => html).join("\n")}</div>`;
}
// The cost figures in the picker's rows: where every badge of a fitted row carries its facets, the row
// gives way to one chip row per facet that varies (lattice, size, couplings, boundary), each narrowing
// the next as in the picker (scripts/assets/hero.js, resolve), and the choice checks the matching
// badge's radio, which shows its figure. A row over 12 chips shows its 8 heaviest and the chosen one,
// with "+N more" and a find field. Without the script the badge row stays.
const COST_FACET_SCRIPT = `(() => {
  const root = document.currentScript.parentElement;
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  const WORD = new Set(["lattice", "size", "boundary", "shape", "variant", "problem"]);
  for (const row of root.querySelectorAll(".tab-labels[data-fit]")) {
    const labels = [...row.querySelectorAll("label[data-w]")];
    if (labels.length < 2 || labels.some(l => !l.dataset.f)) continue;
    const items = labels.map(l => ({ l, w: +l.dataset.w, f: JSON.parse(l.dataset.f) }));
    const dims = [...new Set(items.flatMap(it => it.f.map(d => d[0])))];
    const val = (it, d) => it.f.find(x => x[0] === d) || [d, "—", ""];
    const box = document.createElement("div");
    box.className = "pk-filters cost-filters";
    row.before(box);
    row.style.display = "none";
    // Each row starts on its value with most energies, as the picker's do.
    const sel = {}, open = {};
    const chip = (d, v, c, short) => '<button class="pk-chip" type="button" data-d="' + esc(d) + '" data-v="' + esc(v) + '" aria-pressed="' + (v === sel[d]) + '"' + (short.get(v) !== v ? ' title="' + esc(v) + '"' : "") + ">" + esc(short.get(v)) + "<i>" + c.get(v) + "</i></button>";
    function render() {
      let pool = items;
      const rows = [], fixed = [];
      for (const d of dims) {
        const c = new Map(), o = new Map();
        for (const it of pool) { const [, l, k] = val(it, d); c.set(l, (c.get(l) || 0) + it.w); o.set(l, k); }
        if (!c.has(sel[d])) sel[d] = [...c].sort((a, b) => b[1] - a[1])[0][0];
        const vals = [...c.keys()].sort((a, b) => { const x = o.get(a), y = o.get(b); return typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "en", { numeric: true }); });
        // A coupling prints to four digits, in full where two would then read alike (hero.js).
        const short = new Map(vals.map(v => { const k = o.get(v); return [v, typeof k === "number" && String(k) === v ? String(Number(k.toPrecision(4))) : v]; }));
        for (const [v, t] of short) if ([...short.values()].filter(x => x === t).length > 1) short.set(v, v);
        if (vals.length > 1) rows.push([d, vals, c, short]);
        else if (vals[0] !== "—") fixed.push(WORD.has(d) ? vals[0] : d + " = " + vals[0]);
        pool = pool.filter(it => val(it, d)[1] === sel[d]);
      }
      document.getElementById(pool[0].l.htmlFor).checked = true;
      box.innerHTML = rows.map(([d, vals, c, short]) => {
        let list = vals, more = "";
        if (vals.length > 12) {
          let top = [...vals].sort((a, b) => c.get(b) - c.get(a)).slice(0, 8);
          if (!top.includes(sel[d])) top = [...top.slice(0, 7), sel[d]];
          if (!open[d]) list = vals.filter(v => top.includes(v));
          more = '<button class="pk-chipmore" type="button" data-more="' + esc(d) + '">' + (open[d] ? "Show fewer" : "+" + (vals.length - list.length) + " more") + "</button>"
            + (open[d] ? '<input class="pk-find" data-find="' + esc(d) + '" placeholder="Find a value" aria-label="Find a ' + esc(d) + '">' : "");
        }
        return '<div class="pk-fg"><span class="pk-lab">' + esc(d) + "</span>" + list.map(v => chip(d, v, c, short)).join("") + more + "</div>";
      }).join("") + (fixed.length ? '<div class="pk-fg"><span class="pk-lab">setting</span><span class="pk-fixed">' + esc(fixed.join(", ")) + "</span></div>" : "");
      box.querySelectorAll(".pk-chip").forEach(b => b.addEventListener("click", () => { sel[b.dataset.d] = b.dataset.v; render(); }));
      box.querySelectorAll(".pk-chipmore").forEach(b => b.addEventListener("click", () => { open[b.dataset.more] = !open[b.dataset.more]; render(); }));
      box.querySelectorAll(".pk-find").forEach(inp => inp.addEventListener("input", () => {
        const q = inp.value.trim().toLowerCase();
        inp.closest(".pk-fg").querySelectorAll(".pk-chip").forEach(b => { b.hidden = !!q && !b.firstChild.textContent.toLowerCase().includes(q); });
      }));
    }
    render();
  }
})();`;
// One line per fitted row: badges in order of checked, then weight, each that still fits.
// It runs again when the row's width changes, which includes the row first being shown.
const TAB_FIT_SCRIPT = `(() => {
  const root = document.currentScript.parentElement;
  const radio = l => document.getElementById(l.htmlFor);
  function fit(row) {
    const box = row.previousElementSibling, more = row.querySelector(".tab-more-l");
    if (box.checked || !row.offsetWidth) return;
    const labels = [...row.querySelectorAll("label[data-w]")];
    const order = [...labels].sort((a, b) => radio(b).checked - radio(a).checked || b.dataset.w - a.dataset.w);
    const count = () => { const n = labels.filter(l => l.classList.contains("extra") && !radio(l).checked).length; more.firstChild.textContent = "+" + n + " more"; more.hidden = !n; };
    const wraps = () => { const vis = [...row.children].filter(e => e.offsetParent); const first = vis[0].getBoundingClientRect(); return vis.some(e => e.getBoundingClientRect().top >= first.bottom - 1); };
    labels.forEach(l => l.classList.add("extra"));
    for (const l of order) {
      l.classList.remove("extra"); count();
      if (wraps()) { l.classList.add("extra"); count(); }
    }
  }
  for (const row of root.querySelectorAll(".tab-labels[data-fit]")) {
    const box = row.previousElementSibling, find = row.querySelector(".tab-find");
    let width = 0;
    new ResizeObserver(() => { if (row.offsetWidth !== width) { width = row.offsetWidth; requestAnimationFrame(() => fit(row)); } }).observe(row);
    box.addEventListener("change", () => {
      if (box.checked) return;
      find.value = ""; row.querySelectorAll("label[data-w]").forEach(l => l.style.display = ""); fit(row);
    });
    find.addEventListener("input", () => {
      const q = find.value.trim().toLowerCase();
      row.querySelectorAll("label[data-w]").forEach(l => l.style.display = !q || l.textContent.toLowerCase().includes(q) ? "" : "none");
    });
  }
})();`;
const tabRules = (id, count) => [...Array(count).keys()].map(k =>
  `#${id}-${k}:checked ~ .tab-panels > :nth-child(${k + 1}) { display: block; }
#${id}-${k}:checked ~ .tab-labels > label[for="${id}-${k}"] { display: inline-block; color: var(--bg); background: var(--accent); border-color: var(--accent); }
#${id}-${k}:focus-visible ~ .tab-labels > label[for="${id}-${k}"] { outline: 2px solid var(--accent); outline-offset: 2px; }`).join("\n");

// The cost figures: one per instance with enough energies costed in hours, drawn by
// pareto.mjs into figures/cost/. Which instances have one is read off the directory, which
// pareto.mjs empties before writing, so the site never shows a figure for an instance that
// has lost its costs. Frontier instances first, in their order, then the rest by id.
const byFrontier = (a, b) => {
  const rank = i => { const k = FRONTIER.findIndex(([id]) => id === i.instance_id); return k < 0 ? FRONTIER.length : k; };
  return rank(a) - rank(b) || a.instance_id.localeCompare(b.instance_id);
};
const COST_FIGS = instances.filter(inst => fs.existsSync(`figures/${costFigureName(inst)}.svg`)).sort(byFrontier);
const costEntry = inst => [costFigureName(inst), `${modelName(inst.model)} ${instanceLabel(inst)}: the best energies at each cost`,
  "Every energy on this instance whose paper, or QMBL's own run, states its compute cost in hours, against that cost."];

// The estimated-FLOPs figures (flops.mjs): the same construction on an estimate from the
// parameter, sample and iteration counts a paper states, for the instances where two or
// more rows state all three. The estimate has its own axis, never the hours axis (DATA.md).
// Ordered like the cost figures.
const FLOPS_FIGS = instances.filter(inst => fs.existsSync(`figures/${flopsFigureName(inst)}.svg`)).sort(byFrontier);
const PARAMS_FIGS = instances.filter(inst => fs.existsSync(`figures/${paramsFigureName(inst)}.svg`)).sort(byFrontier);
const paramsEntry = inst => [paramsFigureName(inst), `${modelName(inst.model)} ${instanceLabel(inst)}: the best energies at each parameter count`,
  "Every energy on this instance whose paper states the ansatz's parameter count, against that count."];
const flopsEntry = inst => [flopsFigureName(inst), `${modelName(inst.model)} ${instanceLabel(inst)}: the best energies at each estimated cost in FLOPs`,
  "Every energy on this instance whose paper states its parameter, sample and iteration counts, against the floating-point operations those imply."];

// Front page: one section for all cost axes, in three rows of badges: the axis, then the
// model, then the instance, each row holding only what has a figure on the axis above it.
// Each axis keeps its own figures. An instance badge says only what tells it from its
// neighbours; what they all share stands once in front of the row.
const COMPUTE_AXES = [["stated hours", COST_FIGS, costEntry], ["estimated FLOPs", FLOPS_FIGS, flopsEntry], ["parameters", PARAMS_FIGS, paramsEntry]].filter(([, figs]) => figs.length);
const computeModels = figs => MODELS.map(([m]) => figs.filter(inst => inst.model === m).sort(byGeometry)).filter(g => g.length);
// An instance's label as parts, the lattice split off its size: "square 8x8, J2 = 0.5"
// is ["square", "8x8", "J2 = 0.5"].
const labelParts = inst => instanceLabel(inst).split(", ").flatMap((p, k) => (k ? [p] : p.match(/^([a-z-]+) (\d.*)$/)?.slice(1) ?? [p]));
// An instance's badges as the picker gives them (pickerFacets), with its lattice and size in front,
// so COST_FACET_SCRIPT can offer the cost figures in the picker's rows: [name, label, order] each.
function costFacets(inst) {
  const p = pickerFacets([inst])[0];
  if (!p) return null;
  const size = labelParts(inst)[1];
  return [["lattice", p.tab, p.tab], ["size", /^\d/.test(size ?? "") ? size : `${inst.n_sites} sites`, inst.n_sites], ...p.dims];
}
function computeInstances(id, group, entry) {
  const parts = group.map(labelParts);
  const shared = group.length > 1 ? parts[0].filter(p => parts.every(q => q.includes(p))) : [];
  const lead = shared.length ? `<span class="shared">${esc(shared.join(", "))}</span>` : "";
  // The lattice and the size read as one part again when both are left: "square 6x6".
  const label = ps => ps.map((p, k) => (k === 1 && !shared.includes(ps[0]) && !shared.includes(p) && /^\d+x\d/.test(p) ? " " : k ? ", " : "") + p)
    .filter((p, k) => !shared.includes(ps[k])).join("").replace(/^, /, "");
  // A badge's weight is the number of energies its figure draws.
  const figs = group.map(inst => figure(entry(inst)));
  return tabs(id, group.map((inst, k) => [esc(label(parts[k])), figs[k]]), lead, figs.map(f => (f.match(/<a class="pt"/g) ?? []).length), group.map(costFacets));
}
// `axes`, `prefix` and `hours` let /open-problems/ show the same section for its instances.
const computeTabs = (axes, prefix = "") => axes.flatMap(([, figs], a) => [[`${prefix}cost-${a}`, computeModels(figs).length],
  ...computeModels(figs).map((g, m) => [`${prefix}cost-${a}-${m}`, g.length])]);
const COMPUTE_TABS = computeTabs(COMPUTE_AXES);
// The section's lead names the axes it has, so it stays true where /open-problems/ has fewer.
const COST_AXIS_TEXT = { "stated hours": hours => `stated GPU or CPU hours (${hours} instances)`,
  "estimated FLOPs": () => "estimated FLOPs", parameters: () => "parameter count" };
const COUNT_WORDS = ["no", "one", "two", "three"];
function computeSwitcher(axes = COMPUTE_AXES, prefix = "", hours = COST_FIGS.length) {
  if (!axes.length) return "";
  const named = axes.map(([label]) => COST_AXIS_TEXT[label](hours));
  const list = named.length > 1 ? `${named.slice(0, -1).join(", ")}${named.length > 2 ? "," : ""} and ${named.at(-1)}` : named[0];
  const flops = axes.some(([label]) => label === "estimated FLOPs")
    ? ` FLOPs are estimated from the stated parameter, sample and step counts, or from the sweep schedules of public DMRG run scripts (<a href="${DATA}#how-a-flop-count-is-estimated">how</a>).` : "";
  return `<section class="tabs" id="energy-vs-compute">
  <h2>The best published energies, by cost</h2>
  <p class="muted">Cost on ${COUNT_WORDS[axes.length]} ${axes.length === 1 ? "axis" : "axes"}: ${list}.${flops}</p>
  ${tabs(`${prefix}cost-axis`, axes.map(([label, figs, entry], a) => [label, `<div class="tabs">${tabs(`${prefix}cost-${a}`, computeModels(figs).map((g, m) =>
    [esc(modelName(g[0].model)), `<div class="tabs">${computeInstances(`${prefix}cost-${a}-${m}`, g, entry)}</div>`]))}</div>`]))}
  <script>${TAB_FIT_SCRIPT}
${COST_FACET_SCRIPT}</script>
</section>`;
}
const TAB_CSS = [tabRules("cost-axis", COMPUTE_AXES.length), ...computeTabs(COMPUTE_AXES).map(([id, n]) => tabRules(id, n))].join("\n");

// The open problems (open_problems.mjs): what the menu's switch marks.
const OPEN = new Set(OPEN_PROBLEMS?.targets.map(t => t.instance_id) ?? []);
const isOpen = inst => OPEN.has(inst.instance_id);
// Dark mode for an inlined figure: an attribute selector per light colour, which beats the
// presentation attribute in the cascade. The two themes list their colours in the same
// slots, so slot k in light becomes slot k in dark; a light colour sitting in two slots
// must darken the same way in both, and a figure using a colour outside the light theme
// fails the build.
const FIG_COLOURS = new Map();
{
  const light = Object.values(THEMES.light).flat(), dark = Object.values(THEMES.dark).flat();
  light.forEach((hex, k) => {
    if (FIG_COLOURS.has(hex) && FIG_COLOURS.get(hex) !== dark[k]) throw new Error(`chart.mjs: ${hex} darkens to two colours`);
    FIG_COLOURS.set(hex, dark[k]);
  });
}
const FIG_DARK = [...FIG_COLOURS].filter(([l, d]) => l !== d)
  .map(([l, d]) => `  figure.chart [fill="${l}"] { fill: ${d}; }\n  figure.chart [stroke="${l}"] { stroke: ${d}; }`).join("\n");
// The arena's stylesheet (arena.mjs), and its figures in the dark colours whatever the scheme, on the arena's surface.
const ARENA_CSS = fs.readFileSync("scripts/assets/arena.css", "utf8") + FIG_DARK.replace(/figure\.chart/g, ".arena-page.op-on figure.chart")
  + `\n.arena-page.op-on figure.chart [fill="#fcfcfb"], .arena-page.op-on figure.chart [fill="#ffffff"] { fill: var(--surface); }\n`;

// The figure's own <title> and <desc> are dropped (a tooltip over the whole chart, and an id
// repeated per inlined figure); the entry's title and caption label it instead. Marks are
// links but not tab stops; the table is the accessible form of the same rows. `source` is a
// figure drawn with the page instead of read from figures/.
function figure([name, title, caption], cls = "", source = null) {
  const file = source == null ? `figures/${name}.svg` : `${name} (drawn with the page)`;
  if (source == null) for (const v of [name, `${name}-dark`])
    if (!fs.existsSync(`figures/${v}.svg`)) throw new Error(`figures/${v}.svg is missing; run the build first`);
  const svg = (source ?? fs.readFileSync(file, "utf8")).trim()
    .replace(/<title id="title">[^<]*<\/title>\n<desc id="desc">[^<]*<\/desc>\n/, "")
    .replace(' aria-labelledby="title desc"', () => ` aria-label="${esc(title)}. ${esc(caption)}"`)
    .replaceAll('<a class="pt" href=', () => '<a class="pt" tabindex="-1" href=');
  if (/<title|<desc|aria-labelledby/.test(svg)) throw new Error(`${file}: header not in the shape figure() expects`);
  for (const [, hex] of svg.matchAll(/(?:fill|stroke)="(#[0-9a-fA-F]{6})"/g))
    if (!FIG_COLOURS.has(hex)) throw new Error(`${file}: ${hex} is not a chart.mjs theme colour, so dark mode cannot recolour it`);
  const id = name.replace(/[^\w-]/g, "-");
  return `<figure id="${id}" class="chart${cls ? ` ${cls}` : ""}">
${svg}
</figure>`;
}

// The card a figure's mark shows on hover: the instance, the method, the energy as the
// table quotes it, the flag where the row is flagged (the mark is slashed; the row says
// why), and the paper. The figure file carries only the link; the words are written here,
// from the same helpers as the table the link lands on.
function rowCard(r, inst) {
  return `<b>${esc(modelName(inst.model))} ${esc(instanceLabel(inst))}</b>
<span>${esc(shorten(methodLabel(r), 90))}</span>
<span class="e">${energyCell(r, inst)} <span class="muted">${perSiteLabel(inst)} &middot; ${boundLabel(r)}</span>${r.defect ? ` ${flagBadge(r)}` : ""}${isBelow(inst, r) ? ` ${belowBadge()}` : ""}${bestTag(inst, r)}</span>
<span class="muted">${cardSource(r)}</span>`;
}
const cardSource = r => { const c = citeRef(r, cache); return esc([c.text, c.also?.text, c.note ?? c.quoted].filter(Boolean).join(", ")); };

// One card per row a figure links to, in a <template>; the script below shows a card in a
// floating box while its mark is hovered. A mark for several rows (`data-rows`, best first)
// shows a list that stays beside the mark, closes 200 ms after the pointer leaves both, and
// stays open after a click until a click elsewhere or Escape. Scrolling closes the box.
const FIG_SCRIPT = `<script>
(() => {
  const cards = new Map([...document.getElementById("fig-cards").content.children].map(c => [c.dataset.row, c.innerHTML]));
  const tip = document.createElement("div");
  tip.id = "fig-tip"; tip.hidden = true; tip.setAttribute("role", "tooltip");
  document.body.append(tip);
  let on = null, list = false, pinned = false, leaving = 0, next = null, resting = 0;
  const follow = e => {
    const gap = 14, w = tip.offsetWidth, h = tip.offsetHeight;
    const x = e.clientX + gap + w > innerWidth - 8 ? e.clientX - gap - w : e.clientX + gap;
    const y = e.clientY + gap + h > innerHeight - 8 ? e.clientY - gap - h : e.clientY + gap;
    tip.style.left = Math.max(8, x) + "px"; tip.style.top = Math.max(8, y) + "px";
  };
  // Right of the mark, its top a little above the mark, so the pointer crosses a few pixels
  // onto the list's head; left of it near the right edge, and pushed up to fit the viewport.
  const beside = a => {
    const r = a.getBoundingClientRect(), gap = 4, w = tip.offsetWidth, h = tip.offsetHeight;
    const x = r.right + gap + w > innerWidth - 8 ? r.left - gap - w : r.right + gap;
    const y = Math.min(r.top - 6, innerHeight - 8 - h);
    tip.style.left = Math.max(8, x) + "px"; tip.style.top = Math.max(8, y) + "px";
  };
  // An SVG <a> has no .hash, unlike an HTML one: read the attribute.
  const rowsOf = a => (a.dataset.rows ? a.dataset.rows.split(" ") : [a.getAttribute("href").split("#")[1]]).filter(r => cards.has(r));
  const stay = () => { clearTimeout(leaving); leaving = 0; };
  const unrest = () => { clearTimeout(resting); next = null; };
  const hide = () => { stay(); unrest(); on = null; list = false; pinned = false; tip.hidden = true; tip.classList.remove("list"); };
  // Called when the pointer leaves the mark or the list: the moment runs from the first
  // leaving, is not restarted by later moves, and is cancelled by a return to either.
  const leave = () => { if (list && !pinned && !leaving) leaving = setTimeout(hide, 200); };
  const show = (a, e, pin) => {
    const rows = rowsOf(a);
    if (!rows.length) return;
    stay();
    list = rows.length > 1;
    tip.innerHTML = !list
      ? cards.get(rows[0]) + '<span class="go">Click to open this row in the table</span>'
      : '<b class="count">' + (a.dataset.head || rows.length + ' energies at this point, best first') + '</b><div class="list">' +
        rows.map(r => '<a class="card" href="/instances/#' + r + '">' + cards.get(r) + "</a>").join("") +
        '</div><span class="go">' + (pin ? "Click a row to open it in the table; Escape closes the list" : "Click a row to open it in the table, or the mark to keep the list open") + "</span>";
    tip.classList.toggle("list", list);
    tip.hidden = false;
    if (list) beside(a); else follow(e);
  };
  for (const fig of document.querySelectorAll("figure.chart")) {
    fig.addEventListener("pointerover", e => {
      const a = e.target.closest("a.pt");
      if (pinned || !a) return;
      if (a === on) { stay(); return; }
      if (!list) { on = a; show(a, e, false); return; }
      // With a list open, a mark on the pointer's way to it must not take over: only a
      // mark the pointer rests on does.
      unrest(); next = a;
      resting = setTimeout(() => { next = null; on = a; show(a, e, false); }, 150);
    });
    fig.addEventListener("pointermove", e => { if (on && !list) follow(e); });
    fig.addEventListener("pointerout", e => {
      if (next && next === e.target.closest("a.pt") && !next.contains(e.relatedTarget)) unrest();
      if (!on || pinned || on.contains(e.relatedTarget) || tip.contains(e.relatedTarget)) return;
      if (list) leave(); else hide();
    });
    fig.addEventListener("click", e => {
      const a = e.target.closest("a.pt[data-rows]");
      if (!a) return;
      e.preventDefault();
      stay(); unrest(); on = a; pinned = true;
      show(a, e, true);
    });
  }
  tip.addEventListener("pointerenter", stay);
  tip.addEventListener("pointerleave", e => { if (!(on && on.contains(e.relatedTarget))) leave(); });
  document.addEventListener("click", e => { if (list && !tip.contains(e.target) && !e.target.closest("a.pt[data-rows]")) hide(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && list) hide(); });
  addEventListener("scroll", () => { if (on) hide(); }, { passive: true });
})();
</script>`;

// The per-family panels sit folded under the overview figure, behind a link-styled summary.
// The picker's data (hero.mjs, scripts/assets/hero.js): per Hamiltonian its lattice tabs, the
// badges of each instance (pickerFacets, the figures' own split) and every drawn row as
// [energy per site, method, kind, can be best, flagged, row id], with the row's card; written
// to picker/<model>.json and fetched when the reader opens that Hamiltonian.
const KIND = { variational: 0, projected: 1, extrapolated: 2, approximate: 2, exact: 3 };
// A diatomic molecule's bond length in bohr, from its id (RULES.md 13.1, R<R>); its picker axis.
const diatomicR = i => i.model === "Molecule" ? (i.instance_id.match(/^Molecule\/[A-Za-z0-9]+-R([\d.]+)_/)?.[1] ?? null) : null;
const PICKS = Map.groupBy(pickerFacets(instances), p => p.inst.model);
// An instance split off at a rounded coupling (DATA.md, Relabels) reads as a duplicate badge next to
// the grid value; its badge says why on hover, per coupling that differs from the instance it split from.
const BY_ID = new Map(instances.map(i => [i.instance_id, i]));
const splitNote = i => {
  const to = i.split && BY_ID.get(i.split.to);
  if (!to) return null;
  const keys = Object.keys(i.params ?? {}).filter(k => i.params[k] !== to.params?.[k] && typeof i.params[k] === "number");
  if (i.split.paper_label) return keys.length ? Object.fromEntries(keys.map(k => [k, `Results run at ${k} = ${i.params[k]}, as VarBench's run script sets it. The results the paper prints at ${k} = ${to.params[k]} have their own badge.`])) : null;
  return keys.length ? Object.fromEntries(keys.map(k => [k, `Results run at ${k} = ${i.params[k]}, as the upstream file name gives it. ${k} = ${to.params[k]}, the coupling that name stands for, has its own badge.`])) : null;
};
// Built on first use: rowCard needs helpers defined further down.
let pickerCache = null;
const picker = () => pickerCache ??= MODELS.filter(([m]) => PICKS.has(m)).map(([model, name]) => {
  const picks = PICKS.get(model);
  // An instance can sit in two tabs (the quantum dots' two views): counted once.
  const once = [...new Set(picks.map(p => p.inst))];
  const drawn = once.reduce((a, i) => a + drawnRows(i).length, 0);
  const tabs = [...Map.groupBy(picks, p => p.tab)].map(([label, ps]) => ({ label, count: ps.reduce((a, p) => a + drawnRows(p.inst).length, 0),
    openInst: ps.filter(p => isOpen(p.inst)).length,
    open: ps.filter(p => isOpen(p.inst)).reduce((a, p) => a + drawnRows(p.inst).length, 0) }))
    .sort((a, b) => b.count - a.count);
  const dims = [...new Set(picks.flatMap(p => p.dims.map(d => d[0])))];
  const cards = {};
  const inst = picks.map(({ inst: i, tab, dims: d, x }) => {
    const div = perSiteDivisor(i) ?? 1, b = classBest(i);
    return {
      t: tabs.findIndex(x => x.label === tab), N: i.n_sites, ...(x != null ? { x } : diatomicR(i) != null ? { x: diatomicR(i) } : {}), o: +isOpen(i), d: Object.fromEntries(d.map(([k, l, o]) => [k, [l, o]])), ...(splitNote(i) ? { n: splitNote(i) } : {}),
      r: drawnRows(i).map(r => {
        const id = rowId(i, r), flagged = !!r.defect || b.below.includes(r);
        cards[id] = rowCard(r, i);
        return [Number((r.energy / div).toPrecision(10)), methodLabel(r), KIND[r.bound_type], +(!flagged && (r.bound_type === "exact" || classEligible(r))), +flagged, id];
      }),
    };
  });
  const slug = pickerSlug(model);
  return {
    file: { model, name, unit: perSiteLabel(picks[0].inst), ...(MOL_MODELS.has(model) ? { xLabel: "results at the setting chosen above, highest energy first" } : {}),
      ...(model === "QDot2D" ? { xName: "trap frequency ω (Ha*)", xLog: true, nName: "electrons N" } : model === "Solid" ? { nName: "atoms N" } : {}), tabs: tabs.map(x => ({ ...x, glyph: latticeGlyph(model, x.label) })), dims, inst, cards },
    info: { model, slug, name, about: about(model), formula: formula(model), formulaBlock: formula(model, true), glyph: modelGlyph(model), glyphBig: modelGlyph(model, "pk-glyph pk-big"),
      energies: once.reduce((a, i) => a + i.rows.length, 0), drawn,
      open: once.filter(isOpen).length, tabs: tabs.map(x => ({ ...x, glyph: latticeGlyph(model, x.label) })) },
  };
});
const HERO_SCRIPT = fs.readFileSync("scripts/assets/hero.js", "utf8");
const ARENA_SCRIPT = fs.readFileSync("scripts/assets/arena.js", "utf8");

// The arena's panels and their data (arena.mjs), under the ring; shown while the switch is on.
// An instance is named only where it may be: open with a variational energy, or solved.
function arena(models) {
  if (!OPEN_PROBLEMS) return "";
  const { targets, entries } = scoreOpenProblems(OPEN_PROBLEMS, instances);
  const hidden = new Set(targets.filter(x => !x.row).map(x => x.t.instance_id));
  const byId = new Map(instances.map(i => [i.instance_id, i]));
  const shown = new Set(instances.map(i => i.instance_id).filter(id => !hidden.has(id)));
  const label = id => { const inst = byId.get(id); return `${modelName(inst.model)} ${instanceLabel(inst)}`; };
  const prompt = agentPrompt(OPEN_PROBLEMS.root);
  if (!prompt) throw new Error("open-problems README.md: no agent prompt (its first text block)");
  return arenaHtml({ prompt, entries, pulls: PULLS, shown, label })
    + `\n<script type="application/json" id="arena-data">${JSON.stringify(arenaData(targets, models, new Date(), inst => label(inst.instance_id), { entries, pulls: PULLS })).replace(/</g, "\\u003c")}</script>`;
}

function homePage() {
  const [overview, byFamily] = FIGURES;
  const panels = [["size", "All published energies on instances with an exact reference solution", figure(overview)],
    ["family", "Best energies by method family", figure(byFamily)],
    ["cost", "Best published energies by cost", computeSwitcher()]];
  const figures = panels.map(([, , html]) => html).join("\n");
  const linked = new Set([...[...figures.matchAll(/href="\/instances\/#(r-[\w-]+)"/g)].map(m => m[1]),
    ...[...figures.matchAll(/data-rows="([\w -]+)"/g)].flatMap(m => m[1].split(" "))]);
  const cards = instances.flatMap(inst => inst.rows.filter(r => linked.has(rowId(inst, r)))
    .map(r => `<div data-row="${rowId(inst, r)}">${rowCard(r, inst)}</div>`));
  if (cards.length !== linked.size) throw new Error(`figures link ${linked.size} rows, ${cards.length} found in data/: a figure is older than the data`);
  const models = picker().map(p => p.info);
  const data = { sub: [...SUB_RING], models, open: OPEN.size, instances: instances.length };
  const body = `
${heroHtml({ models, energies: instances.reduce((a, i) => a + i.rows.length, 0) })}
<script type="application/json" id="pk-data">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>
${arena(models)}
<div class="pk-tip-host"><div id="pk-tip" role="tooltip" hidden></div></div>
<div class="pk-more-wrap" id="pk-more-wrap">
<nav class="pk-more" aria-label="More views">
${panels.map(([id, label]) => `  <button class="pk-more-l" type="button" aria-expanded="false" aria-controls="pk-p-${id}">${label}</button>`).join("\n")}
</nav>
${panels.map(([id, , html]) => `<div class="pk-panel" id="pk-p-${id}" hidden>\n${html}\n</div>`).join("\n")}
<template id="fig-cards">${cards.join("\n")}</template>
${FIG_SCRIPT}
${OPEN_PROBLEMS?.citation ? arenaCiteHtml(OPEN_PROBLEMS.citation) : ""}
<section class="cite" id="cite">
  <h2>Citing QMBL</h2>
  <blockquote class="citation">${esc(CITE_HEAD)}, <em>${esc(CITE_TITLE)}</em>,
  <a href="https://arxiv.org/abs/${ARXIV}">arXiv:${ARXIV}</a> (2026).</blockquote>
  <p>To cite the data itself, use the concept DOI, which always resolves to the latest release:
  <a href="https://doi.org/${DOI}">${DOI}</a>.</p>
  <p>Individual energies should be cited to the primary paper named on the row, not to this site.</p>
</section>
</div>
<script>${HERO_SCRIPT}</script>${OPEN_PROBLEMS ? `\n<script>${ARENA_SCRIPT}</script>` : ""}`;
  return page({
    url: "/", title: null, body, wide: true, jsonld: datasetLd(), htmlClass: OPEN_PROBLEMS ? "arena-page" : null,
    description: `Published ground-state energies for ${summary.instances} Hamiltonian instances, with the exact energy and the best of each bound type on each, every row citing its primary paper.`,
  });
}

// ------------------------------------------------------------------------ browse page
// An instance is its exact energy and the best of each bound type, one line each; clicking it
// opens every energy published for it below, by class. The instance page keeps its stable URL for search engines, the sitemap
// and the API and is not linked from here; the JSON is.

// The badge families: the lattice name without its cell spec (kagome-36a -> kagome), and
// four size bands. Both are per model, and a band or lattice that no instance of the model
// falls in is not offered.
const latticeOf = inst => inst.lattice.replace(/-.*$/, "");
const SIZE_BANDS = [
  ["s1", n => n <= 36, "&le; 36 sites"],
  ["s2", n => n > 36 && n <= 100, "37&ndash;100"],
  ["s3", n => n > 100 && n <= 400, "101&ndash;400"],
  ["s4", n => n > 400, "&gt; 400"],
  ["s5", () => false, "infinite"],
];
const sizeBand = inst => inst.tdl ? "s5" : SIZE_BANDS.find(([, test]) => test(inst.n_sites))[0];

// The Table's text box matches words, in any order, against what an instance is and against
// the methods of one of its rows: "hubbard 16x16 U=8 afqmc". A word with a digit matches
// whole (0.5 does not find J2 = 0.55); any other word matches as a prefix ("heis"). The
// aliases are other names a reader types for the same thing (vendor/varbench for impurity codes).
//
// searchWords is the one tokeniser for both sides (the page embeds its source), so a query is
// cut into words as the index was: "U = 8", "U=8" and "u=8.0" are all the word u=8.
function searchWords(text) {
  const s = String(text).toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "")
    .replace(/&asymp;|≈|~/g, "=").replace(/[×*]/g, "x")
    .replace(/(\d)\s*x\s*(?=\d)/g, "$1x").replace(/(\d)\s+by\s+(?=\d)/g, "$1x")
    .replace(/\s*([=\/])\s*/g, "$1")
    .replace(/(\d\.\d*?)0+(?!\d)/g, "$1").replace(/(\d)\.(?!\d)/g, "$1")
    .replace(/(?<![=\d.])(\d+)[\s-]+sites?\b/g, "n=$1")
    .replace(/neural[\s-]+quantum[\s-]+states?/g, "nqs").replace(/quantum[\s-]+monte[\s-]+carlo/g, "qmc")
    .replace(/tensor[\s-]+networks?/g, "tensornetwork");
  const out = [];
  // "|" separates too: the index joins its word lists with it ("|g>", "<ψ|H|ψ>" in a method).
  for (const raw of s.split(/[\s,;:()[\]{}"'`+&!?|]+/)) {
    const word = raw.replace(/^[^\p{L}\p{N}-]+|[^\p{L}\p{N}]+$/gu, "").replace(/^-(?!\d)/, "");
    if (!word) continue;
    const parts = word.split(/[_\/=]+|(?<=\p{L})-|-(?!\d)|(?<=\d)x(?=\d)/u).filter(p => p && p !== word);
    out.push([word, parts]);
  }
  return out;
}

// Whether an instance matches a query: every query word is among the instance's own words plus
// one row's method words, the same row for all of them. A word that is not in the index whole
// may still match by its parts ("open-boundary", "half-filled"), unless it is a coupling or a
// size, where the parts alone would find the wrong instance ("u=8" is not an 8x8 at U = 4), or
// a part is one letter, which as a prefix matches nearly anything.
function searchMatch(sets, query) {
  const has = (words, w) => /\d/.test(w) && !w.includes("_") ? words.includes(w) : words.some(t => t.startsWith(w));
  const found = (words, [w, parts]) => has(words, w)
    || (!/[=\/]|\dx\d/.test(w) && parts.length > 1 && parts.every(p => p.length > 1 && has(words, p)));
  return sets.some(words => query.every(q => found(words, q)));
}

// Words a query may carry that name nothing: "square lattice", "at half filling".
const SEARCH_STOP = ["a", "an", "and", "at", "by", "for", "in", "of", "on", "the", "with", "model", "models", "lattice",
  "lattices", "hamiltonian", "hamiltonians", "boundary", "boundaries", "condition", "conditions", "system", "size",
  "instance", "instances"];

const MODEL_WORDS = {
  Heisenberg: "heisenberg",
  J1J2: "j1j2 heisenberg",
  Kitaev: "kitaev kitaev-heisenberg k-j-gamma kjg honeycomb",
  ShastrySutherland: "shastry-sutherland srcu2(bo3)2 dimer",
  Hubbard: "fermi-hubbard",
  tV: "spinless-fermions tv",
  tJ: "t-j tj t-t'-j doped-mott holes",
  Holstein: "holstein electron-phonon polaron bipolaron cdw",
  HubbardHolstein: "hubbard-holstein holstein-hubbard electron-phonon polaron bipolaron cdw",
  BoseHubbard: "bose-hubbard bosons bosonic superfluid mott",
  TFIsing: "tfim tfi",
  Impurity: "anderson dmft bath",
  HEG3D: "jellium electron-gas heg continuum 3d",
  HEG2D: "jellium electron-gas heg continuum 2d",
  Hchain: "hydrogen h-chain molecule quantum-chemistry 1d",
  Hsheet: "hydrogen h-sheet molecule quantum-chemistry 2d",
  Solid: "hydrogen solid crystal metallic-hydrogen periodic continuum 3d",
  QDot2D: "quantum-dot qdot artificial-atom harmonic-trap electrons continuum 2d",
};
const SHAPE_WORDS = { chain: "1d one-dimensional", square: "2d", rectangular: "2d rectangle", triangular: "2d triangle",
  kagome: "2d", shuriken: "2d", pyrochlore: "3d", honeycomb: "2d hexagonal", ladder: "ladder quasi-1d" };
const BOUNDARY_WORDS = { O: "open obc", P: "periodic pbc", PO: "periodic/open cylinder",
  PA: "periodic/antiperiodic antiperiodic apbc", A: "antiperiodic apbc ladder legs" };
// vendor/varbench/Impurity/README.md: SB single-band, TB the three-band Kanamori model of
// Sr2RuO4, SOC with spin-orbit coupling, MT a metal and MI a Mott insulator on the Bethe
// lattice, HF at half filling and AHF doped.
const IMPURITY_WORDS = [
  [/^SB-/, "single-band"], [/^SB-DMFT/, "bethe"], [/^TB-/, "three-band kanamori sr2ruo4 hund t2g"],
  [/SOC/, "spin-orbit-coupling"], [/-MT-/, "metal metallic"], [/-MI-/, "mott-insulator insulating"],
  [/-HF$/, "half-filling half-filled"], [/-AHF$/, "doped doping"],
];
// Method families by what the method string says; a row gets every alias whose pattern it matches.
const NEURAL = /RBM|CNN|ViT|TQS|HQT|CTWF|RNN|GRU|LSTM|\bLRU\b|NQS|\bNN\b|NNB|FNN|FFN|\bMLP\b|GNN|ResNet|ConvNext|\bACE\b|\bSCALE\b|HFDS|HFPS|NAQS|[Tt]ransformer|[Aa]ttention|[Nn]eural|[Cc]onvolution|\bconv\b|[Hh]idden.[Ff]ermion|[Aa]utoregressive/;
const METHOD_WORDS = [
  [/[Ee]xact [Dd]iagonali[sz]ation|\bED\b/, "ed exact-diagonalization exact-diagonalisation"],
  [/QMC|stochastic series|GFMC/i, "qmc monte-carlo"],
  [/AFQMC/i, "afqmc auxiliary-field"],
  [/\bSSE\b|stochastic series/, "sse stochastic-series-expansion"],
  [/VMC|variational monte carlo/i, "vmc variational-monte-carlo"],
  [/RBM/, "rbm restricted-boltzmann-machine"],
  [/CNN|[Cc]onvolution|\bconv\b|ConvNext/, "cnn convolutional"],
  [/ViT/, "vit vision-transformer"],
  [/ViT|[Tt]ransformer|[Aa]ttention|TQS|HQT|CTWF/, "transformer"],
  [/RNN|GRU|LSTM|[Rr]ecurrent|\bLRU\b/, "rnn recurrent"],
  [/GNN|[Gg]raph neural/, "gnn graph-neural-network"],
  [/DMRG/, "dmrg mps tensor-network"],
  [/PEPS/, "peps tensor-network"],
  [/tensor product states|\bT-MPS\b/, "tensor-network"],
  [/VQE/, "vqe"],
  [/Hartree|\bHF\b/, "hf hartree-fock"],
  [NEURAL, "nqs neural-network"],
];

// An infinite instance's words: "infinite", "thermodynamic limit", its couplings and filling,
// then the method lists as for a finite one (methodWords).
function tdlSearchIndex(inst, own, add) {
  const p = inst.params ?? {};
  add("infinite lattice thermodynamic limit tdl n=∞ ∞");
  if (p.J2 != null) add(`j2=${p.J2} j2/j1=${p.J2}`);
  if (p.h != null) add(`h=${p.h} h/j=${p.h}`);
  if (p.U != null) add(`u=${p.U} u/t=${p.U}`);
  if (p.V != null) add(`v=${p.V} v/t=${p.V}`);
  if (p.S != null) add(`s=${p.S} spin-${p.S}`);
  if (p.n != null) {
    add(`n=${p.n}`);
    if (inst.model === "Hubbard" && p.n === 1) add("half-filling half-filled");
    else if (inst.model === "Hubbard") add(`doped doping=${Number((1 - p.n).toFixed(4))}`);
  }
  return methodWords(inst, own);
}

// The index of one instance: its own words, and one word list per distinct row method, each
// holding only words that start with a letter so a method's "bond dimension = 100" is not a
// size of 100. "16 sites" is the word n=16, so it does not find a 16x32 cylinder.
function searchIndex(inst, name) {
  const own = new Set();
  const add = text => { for (const [w, parts] of searchWords(text)) for (const x of [w, ...parts]) own.add(x); };
  const whole = word => own.add(word.toLowerCase());
  add(`${name} ${MODEL_WORDS[inst.model] ?? ""} ${tableLabel(inst)} ${inst.lattice} ${latticeOf(inst)} ${SHAPE_WORDS[latticeOf(inst)] ?? ""}`);
  whole(inst.instance_id);
  if (inst.boundary) add(BOUNDARY_WORDS[inst.boundary] ?? "");
  if (inst.boundary === "P" && /2d/.test(SHAPE_WORDS[latticeOf(inst)] ?? "")) add("torus");
  if (inst.tdl) return tdlSearchIndex(inst, own, add);
  const n = inst.n_sites, side = Math.sqrt(n);
  add(`${n} n=${n} sites`);
  const dims = inst.lattice.match(/^[a-z]+-(\d+(?:x\d+)+)$/)?.[1].split("x")
    ?? (/^(square|triangular)$/.test(inst.lattice) && Number.isInteger(side) ? [side, side] : null);
  if (dims) add(`${dims.join("x")} ${[...dims].reverse().join("x")}`);
  if (/^(square|triangular)$/.test(inst.lattice) && Number.isInteger(side)) add(`l=${side}`);
  if (inst.lattice === "chain") add(`l=${n}`);
  const p = inst.params ?? {};
  if (p.J2 != null) add(`j2=${p.J2} j2/j1=${p.J2}`);
  if (p.h != null) add(`h=${p.h} h/j=${p.h} γ=${p.h} gamma=${p.h}`);
  if (p.U != null) add(`u=${p.U} u/t=${p.U} ${p.U < 0 ? "attractive" : p.U > 0 ? "repulsive" : ""}`);
  if (p.V != null) add(`v=${p.V} v/t=${p.V}`);
  if (inst.model === "Solid") add(`h${n} ${p.structure} ${p.supercell} rs=${p.rs} r_s=${p.rs} ${p.basis === "none" ? "basis-free continuum" : p.basis}`);
  else if (H_MODELS.has(inst.model)) add(`h${n} r=${p.R} ${p.basis === "none" ? "basis-free continuum cbs" : `${p.basis} ${p.basis.toLowerCase().replace(/[^a-z0-9]/g, "")}`}`);
  if (inst.model === "Holstein" || inst.model === "HubbardHolstein") {
    const ne = p.N ?? p.N_up + p.N_dn;
    add(`w=${p.w} ω=${p.w} omega=${p.w} g=${p.g} ${p.spinless ? "spinless" : "spinful"} electrons=${ne} ${ne === 1 ? "polaron" : ne === 2 ? "bipolaron" : ""}`);
    if (ne === n && !p.spinless) add("half-filling half-filled");
  }
  if (inst.model === "QDot2D") add(`electrons=${n} ω=${+(+p.omega).toPrecision(6)} omega=${+(+p.omega).toPrecision(6)} w=${+(+p.omega).toPrecision(6)} ${p.N_up === p.N_dn ? "unpolarized closed-shell" : p.N_dn === 0 ? "polarized" : ""}`);
  if (inst.model === "BoseHubbard") {
    add(`bosons=${p.N_b} n=${+(p.N_b / n).toPrecision(6)} u/j=${p.U}`);
    if (p.N_b === n) add("unit-filling unit-density");
  }
  if (inst.model === "tJ") {
    const holes = n - p.N_up - p.N_dn;
    add(`j=${+Number(p.J).toPrecision(6)} j/t=${+Number(p.J).toPrecision(6)} holes=${holes} ${holes}-hole doping=${Number((holes / n).toFixed(4))}`);
    if (p.t2 != null) add(`t'=${p.t2} t2=${p.t2}`);
  }
  if (p.Nf != null) {
    const fill = Number(((inst.model === "Hubbard" ? 2 * p.Nf : p.Nf) / n).toFixed(4));
    add(`n=${fill}`);
    if (fill === (inst.model === "Hubbard" ? 1 : 0.5)) add("half-filling half-filled");
    else if (inst.model === "Hubbard") {
      const doping = Number((1 - fill).toFixed(4)), k = Math.round(1 / Math.abs(doping));
      add(`doped doping=${doping}`);
      if (Math.abs(1 / Math.abs(doping) - k) < 1e-9) whole(`1/${k}`);
    }
  }
  if (inst.model === "Impurity") for (const [re, words] of IMPURITY_WORDS) if (re.test(inst.lattice)) add(words);
  return methodWords(inst, own);
}

// A row's entry is its method words, "~", and the numbers of its papers in PAPER_WORDS. Rows
// with the same entry share it; ROW_ENTRY keeps each row's place in the instance's list, so the
// opened instance can mark the rows a paper search found.
const ROW_ENTRY = new WeakMap();
function methodWords(inst, own) {
  const add = text => { for (const [w, parts] of searchWords(text)) for (const x of [w, ...parts]) own.add(x); };
  if (!shownBest(inst).length) add("no best value");
  const entries = new Map();
  for (const r of inst.rows) {
    // The method, ansatz and detail, and the string as published, so a search for a paper's
    // own spelling ("HB K=1", "Exact Diagonalization") still finds the row.
    const text = `${methodLabel(r)} ${methodDetail(r)} ${methodText(publishedMethod(r))}`;
    const aliases = METHOD_WORDS.filter(([re]) => re.test(text)).map(([, words]) => words);
    if (r.bound_type === "exact" || r.bound_type === "extrapolated") aliases.push(r.bound_type);
    const words = new Set();
    for (const [w, parts] of searchWords(`${text} ${aliases.join(" ")}`))
      for (const x of [w, ...parts]) if (/^\p{L}/u.test(x)) words.add(x);
    const key = `${[...words].join(" ")}~${rowPapers(r).join(",")}`;
    if (!entries.has(key)) entries.set(key, entries.size);
    ROW_ENTRY.set(r, entries.get(key));
  }
  return { own: [...own].join(" "), methods: [...entries.keys()].join("|") };
}

// The papers behind the rows, listed once on the Table page: each one's authors, title, year,
// arXiv identifier and DOI, so the text box finds a paper or an author ("sandvik",
// "entanglement renormalization kagome", "0904.3383"). Title words follow the method rule (a
// word starting with a letter, and no coupling: a title's "U=8" is not this instance's U);
// identifiers and the year match whole. Only the paper the source cell names counts: a quoted
// row is not its quoting paper's ("carrasquilla" does not find Choo et al. read in Moss et al.).
// A row with no resolved paper has the names, title and year its reference and source cell
// print as its paper ("Y. Kwon, D. M. Ceperley & R. M. Martin, Effects of ...", "Poilblanc (unpublished)"),
// without the clause that names where it was read.
const PAPER_NO = new Map(), PAPER_WORDS = [];
function paperNo(key, text, ids) {
  if (!PAPER_NO.has(key)) {
    const words = new Set();
    for (const [w, parts] of searchWords(text))
      for (const x of [w, ...parts]) if ((/^\p{L}/u.test(x) && !/[=<>]/.test(x)) || /^(1[89]|20)\d\d$/.test(x)) words.add(x);
    for (const [w] of searchWords(ids)) if (!/[<>]/.test(w)) words.add(w);
    PAPER_NO.set(key, PAPER_WORDS.length);
    PAPER_WORDS.push([...words].join(" "));
  }
  return PAPER_NO.get(key);
}
function rowPapers(r) {
  const papers = [sourceOf(r, cache) ?? varbenchPaper(r, cache)].filter(Boolean).map(s => {
    const arxiv = s.key.startsWith("arxiv:") ? s.key.slice(6)
      : s.resolved_via?.startsWith("10.48550/arXiv.") ? s.resolved_via.slice(15) : null;
    // A DOI matches whole, and not when it is the arXiv one (10.48550/arXiv.<id>).
    const doi = s.doi && !/^10\.48550\//i.test(s.doi) ? s.doi : "";
    return paperNo(s.key, `${(s.authors ?? []).join(" ")} ${s.title ?? ""}`, `${s.year ?? ""} ${arxiv ? `arxiv ${arxiv}` : ""} ${doi}`);
  });
  if (papers.length) return papers;
  const ref = (r.reference || "").replace(/https?:\/\/\S+/g, " ")
    .replace(/\([^()]*\b(?:cited|quoted|printed)\b[^()]*\)/gi, " ").replace(/\b(?:printed|quoted|cited) in\s+.+$/i, " ");
  const c = citeRef(r, cache), text = `${ref} ${c.text} ${c.also?.text ?? ""}`;
  return [paperNo(`ref:${text}`, text, "")];
}


// The row this one is measured against: the best of its class, or for an exact row the exact
// energy the instance shows. Null for a flagged or unclassified row, and where the class has
// no best.
const classRef = (inst, r) => r.defect || !r.bound_type ? null : classBest(inst)[r.bound_type] ?? null;

// Distance to the best of the row's class, per site: 0 on the best and on every
// diagonalization that states the exact energy shown to its own printed digits, the gap to it for an
// unflagged row of that class, n/a elsewhere. A row below the best (one the automatic flag
// passes over, RULES.md 6.2) shows a negative distance. Classes are different claims and are
// not measured against each other. The Table's opened row and the instance page use it.
function distanceCell(r, inst) {
  const ref = classRef(inst, r);
  if (r === ref || sameExactRows(inst).includes(r)) return "0";
  if (!ref) return '<span class="muted">n/a</span>';
  const f = perSiteDivisor(inst) ?? 1, decimals = quoteRow(ref, inst).decimals;
  if (r.energy < ref.energy) return esc(`−${gapAbove(r, ref, f, decimals).replace(/^\+/, "")}`);
  return esc(gapAbove(ref, r, f, decimals).replace(/^\+/, ""));
}

// An instance's rows in the order the lists print them: by class (BOUND_ORDER), then energy.
// The later diagonalizations that state the exact energy shown (the earliest, RULES.md 6)
// follow it, oldest first.
const byClass = inst => {
  const ex = classBest(inst).exact, same = sameExactRows(inst);
  const at = r => same.includes(r) ? ex.energy : r.energy;
  return BOUND_ORDER.flatMap(b => inst.rows.filter(r => (r.bound_type ?? null) === b)
    .sort((x, y) => at(x) - at(y) || (same.includes(x) && same.includes(y) ? same.indexOf(x) - same.indexOf(y) : 0) || x.energy - y.energy));
};

// Every row of the instance by class, the shown values marked, with sigma and the distance to
// the best of the row's class. A diagonalization that states the exact energy shown prints as it
// does (a total rounded to fewer digits can round the other way per site). Var(E) and the
// V-score are on the instance page; the method detail shows on hover.
function allRows(inst) {
  const shown = shownBest(inst).length > 0;
  const rows = byClass(inst).map(r => {
    const ref = classRef(inst, r), isBest = r === ref;
    const { sigma } = perSite(r, inst);
    return `<tr id="${rowId(inst, r)}" class="${rowClass(inst, r)}"${ROW_ENTRY.has(r) ? ` data-k="${ROW_ENTRY.get(r)}"` : ""}>
      <td class="record">${isBest || !ref ? bareEnergyCell(r, inst) : sameExactRows(inst).includes(r) ? bareEnergyCell(ref, inst) : energyCell(r, inst, quoteRow(ref, inst).decimals)}${bestTag(inst, r)}</td>
      <td class="num">${distanceCell(r, inst)}</td>
      <td class="num">${sigma == null ? '<span class="muted">n/a</span>' : sigma.toExponential(1)}</td>
      <td><span class="badge">${boundLabel(r)}</span>${r.defect ? ` ${flagBadge(r)}` : ""}${isBelow(inst, r) ? ` ${belowBadge()}` : ""}</td>
      <td>${methodCell(r)}</td>
      <td>${citeHtml(r)}</td>
      <td class="code">${codeHtml(r)}</td>
      <td class="num">${yearCell(r) ?? '<span class="muted">n/a</span>'}</td>
      ${editCell(r, inst)}
    </tr>`;
  }).join("");
  return `${shown ? "" : `
    <p class="muted">No best value: ${esc(noRecordReason(inst))}.</p>`}
    <table class="next"><thead><tr><th>${perSiteLabel(inst)}</th><th>distance to class best</th><th>&sigma;</th><th>bound type</th><th>method</th><th>source</th><th>code</th><th>year</th><th><span class="sr">comment</span></th></tr></thead><tbody>${rows}</tbody></table>
    <p class="links"><a href="${jsonUrl(inst)}">JSON</a><a href="${REPO}/issues/new?template=new-result.yml&amp;instance=${encodeURIComponent(inst.instance_id)}">add a result</a></p>`;
}

// The Table's lines for an instance: its exact energy and the best of each bound type
// (shownBest), or on an instance with none of them its lowest row, labelled "none" so it is not
// read as a best value. Why there is none shows when the instance opens.
function tableLines(inst) {
  const shown = shownBest(inst).map(([tag, r]) => [tag === "exact" ? boundLabel(r) : tag, r]);
  return shown.length ? shown : [["none", [...inst.rows].sort((a, b) => a.energy - b.energy)[0]]];
}

function instancesPage() {
  const sections = MODELS.map(([model, name]) => {
    const group = [...instances, ...tdlInstances].filter(i => i.model === model).sort(tableOrder);
    if (!group.length) return "";
    // One tbody per instance: a line per value it shows, the name and the count spanning
    // them, and the opened rows last.
    const rows = group.map(inst => {
      const label = tableLabel(inst);
      const search = searchIndex(inst, name);
      const lines = tableLines(inst);
      const id = `x-${inst.instance_id.replace(/[^\w-]/g, "_")}`;
      const span = lines.length > 1 ? ` rowspan="${lines.length}"` : "";
      const tr = lines.map(([tag, r], k) => `<tr class="line${k === lines.length - 1 ? " last" : ""}">${k ? "" : `
        <th scope="row" class="span"${span}><button type="button" aria-expanded="false" aria-controls="${id}">${esc(label)}</button>${notPrintedBadge(inst)}</th>`}
        <td class="kind">${tag}</td><td class="record">${energyCell(r, inst)}</td><td>${methodCell(r)}</td><td>${citeHtml(r)}</td><td class="code">${codeHtml(r)}</td>${k ? "" : `<td class="num span"${span}>${inst.rows.length}</td>`}</tr>`).join("");
      return `<tbody class="inst"${isOpen(inst) ? ' data-open="1"' : ""} data-search="${esc(search.own)}" data-methods="${esc(search.methods)}" data-lattice="${esc(latticeOf(inst))}" data-size="${sizeBand(inst)}">${tr}
      <tr class="more" id="${id}" hidden><td colspan="7">${allRows(inst)}</td></tr></tbody>`;
    });
    const lattices = [...new Set(group.map(latticeOf))].sort();
    const bands = SIZE_BANDS.filter(([key]) => group.some(i => sizeBand(i) === key));
    const badges = `<div class="quick">
      <span class="muted">${model === "QDot2D" ? "trap" : "lattice"}</span>${lattices.map(l => `<button type="button" data-lattice="${esc(l)}">${esc(l)}</button>`).join("")}
      ${bands.length > 1 ? `<span class="muted">size</span>${bands.map(([key, , label]) => `<button type="button" data-size="${key}">${model === "QDot2D" ? label.replace("sites", "electrons") : label}</button>`).join("")}` : ""}
    </div>`;
    return `<section data-model="${model}">
      <h2 id="${model.toLowerCase()}">${esc(name)}<a class="anchor" href="#${model.toLowerCase()}" aria-label="Link to this section">#</a></h2>
      <p class="muted"><span class="count">${group.length} instances</span>, energies as <code>${perSiteLabel(group[0])}</code></p>
      ${badges}
      <div class="scroll"><table class="leaderboard">
        <thead><tr><th>instance</th><th>value</th><th>energy</th><th>method</th><th>source</th><th>code</th><th>energies</th></tr></thead>
        ${rows.join("")}</table></div>
    </section>`;
  }).join("\n");

  const body = `
<h1>Table</h1>
<p class="search"><input id="filter" type="search" placeholder="Filter by Hamiltonian, lattice, size, coupling, method, author or paper…" autocomplete="off" spellcheck="false">
<span id="filter-count" class="muted"></span></p>
<div class="quick models"><span class="muted">Hamiltonian</span>${MODELS.filter(([m]) => [...instances, ...tdlInstances].some(i => i.model === m))
    .map(([m, n]) => `<button type="button" data-model="${m}">${esc(n)}</button>`).join("")}</div>
<nav class="jump" aria-label="Jump to a Hamiltonian">
  <button class="jump-more left" type="button" aria-label="Earlier Hamiltonians" hidden>&lsaquo;</button>
  <div class="jump-list">${MODELS.filter(([m]) => [...instances, ...tdlInstances].some(i => i.model === m))
    .map(([m, n]) => `<a href="#${m.toLowerCase()}" data-model="${m}">${esc(n)}</a>`).join("")}</div>
  <button class="jump-more right" type="button" aria-label="More Hamiltonians" hidden>&rsaquo;</button>
</nav>
${sections}
<script>
const box = document.getElementById("filter");
const count = document.getElementById("filter-count");
const sections = [...document.querySelectorAll("section[data-model]")];
const total = document.querySelectorAll("tbody.inst").length;
// The Open Problems switch (OP_SWITCH_SCRIPT) marks this page through CSS: solved instances grey.
document.documentElement.setAttribute("data-op-live", "");

// The words of the text box against each instance's index; see searchIndex in scripts/site.mjs.
const searchWords = ${searchWords};
const searchMatch = ${searchMatch};
const STOP = new Set(${JSON.stringify(SEARCH_STOP)});
const PAPERS = ${JSON.stringify(PAPER_WORDS)}.map(p => p.split(" "));
// Per row entry (methodWords) two word lists: without its papers' words, and with them.
const index = new Map([...document.querySelectorAll("tbody.inst")].map(row => {
  const own = row.dataset.search.split(" ");
  return [row, (row.dataset.methods || "~").split("|").map(m => {
    const [words, papers] = m.split("~"), plain = own.concat(words ? words.split(" ") : []);
    return [plain, papers ? plain.concat(...papers.split(",").map(p => PAPERS[p])) : plain];
  })];
}));
// A paper search (a match that needs a paper's words) opens the instances it finds, up to this
// many, with the rows of that paper marked; more stay closed, still marked when opened.
const OPEN_MAX = 40;
function closeAuto(row) {
  if (!row.dataset.auto) return;
  delete row.dataset.auto;
  row.querySelector("tr.more").hidden = true;
  row.querySelector("button").setAttribute("aria-expanded", "false");
  row.classList.remove("open");
}

// One selection per badge row (the Hamiltonian row on top, lattice and size per section); a badge
// toggles, and the text box applies on top.
function apply() {
  const q = box.value.trim();
  const words = searchWords(q).filter(([w]) => !STOP.has(w));
  const model = document.querySelector(".models button.on")?.dataset.model;
  let shown = 0;
  const found = [];
  for (const section of sections) {
    const outside = model && section.dataset.model !== model;
    const lattice = section.querySelector(".quick button[data-lattice].on")?.dataset.lattice;
    const size = section.querySelector(".quick button[data-size].on")?.dataset.size;
    const rows = [...section.querySelectorAll("tbody.inst")];
    let n = 0;
    for (const row of rows) {
      const entries = index.get(row);
      const hit = !outside && (!words.length || searchMatch(entries.map(e => e[1]), words))
        && (!lattice || row.dataset.lattice === lattice)
        && (!size || row.dataset.size === size);
      row.hidden = !hit;
      const more = row.querySelector("tr.more");
      if (!hit) { more.hidden = true; row.querySelector("button").setAttribute("aria-expanded", "false"); }
      if (hit) n++;
      const byPaper = hit && words.length > 0 && !searchMatch(entries.map(e => e[0]), words);
      if (byPaper || row.dataset.hits) {
        const ks = new Set(byPaper ? entries.flatMap((e, k) => searchMatch([e[1]], words) ? [String(k)] : []) : []);
        for (const tr of more.querySelectorAll("tr[data-k]")) tr.classList.toggle("hit", ks.has(tr.dataset.k));
        if (byPaper) row.dataset.hits = "1"; else delete row.dataset.hits;
      }
      if (byPaper) found.push(row); else closeAuto(row);
    }
    shown += n;
    section.hidden = outside || (!n && !lattice && !size);
    section.querySelector(".count").textContent = (n === rows.length ? "" : n + " of ") + rows.length + " instances";
  }
  for (const row of found) {
    const more = row.querySelector("tr.more");
    if (found.length > OPEN_MAX) closeAuto(row);
    else if (more.hidden) {
      more.hidden = false;
      row.querySelector("button").setAttribute("aria-expanded", "true");
      row.classList.add("open");
      row.dataset.auto = "1";
    }
  }
  count.textContent = q || model ? shown + " of " + total + " instances" : "";
}
box.addEventListener("input", apply);
// A page restored by Back, or a reload, can come with the box emptied or refilled while the
// marks and open instances stay as they were: filter again so both follow the box.
addEventListener("pageshow", () => { if (box.value.trim() || document.querySelector("tbody.inst[hidden], tr.hit")) apply(); });
// The bar under the header, once the badges above have scrolled away: the Hamiltonian in view is marked and kept in sight in the bar,
// a Hamiltonian that the filters hide leaves it, and where the list runs past an edge it fades
// out there under an arrow that scrolls it on.
const jump = document.querySelector("nav.jump"), jumpLinks = [...jump.querySelectorAll(".jump-list a")];
const list = jump.querySelector(".jump-list"), [moreL, moreR] = jump.querySelectorAll(".jump-more");
function edges() {
  const l = list.scrollLeft > 2, r = list.scrollLeft + list.clientWidth < list.scrollWidth - 2;
  moreL.hidden = !l; moreR.hidden = !r; list.classList.toggle("fade-l", l); list.classList.toggle("fade-r", r);
}
list.addEventListener("scroll", edges, { passive: true });
// The bar spans the window but its links line up with the table below.
const align = () => { const m = document.querySelector("main").getBoundingClientRect(), cs = getComputedStyle(document.querySelector("main"));
  jump.style.paddingLeft = m.left + parseFloat(cs.paddingLeft) + "px"; jump.style.paddingRight = innerWidth - m.right + parseFloat(cs.paddingRight) + "px"; };
addEventListener("resize", () => { align(); edges(); });
align();
moreL.addEventListener("click", () => list.scrollBy({ left: -list.clientWidth * 0.6, behavior: "smooth" }));
moreR.addEventListener("click", () => list.scrollBy({ left: list.clientWidth * 0.6, behavior: "smooth" }));
function markJump() {
  // A section counts as in view once its heading reaches the line where a jump lands it
  // (scroll-margin-top of the headings: the header and 4rem), a few pixels of slack below.
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const y = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hdr")) || 0) + 4 * rem + 12;
  let cur = null;
  for (const s of sections) if (!s.hidden && s.querySelector("h2").getBoundingClientRect().top <= y) cur = s.dataset.model;
  // At the bottom of the page a short last section can't scroll up to that line: the lowest
  // heading in view counts then.
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2)
    for (const s of sections) if (!s.hidden && s.querySelector("h2").getBoundingClientRect().top < innerHeight) cur = s.dataset.model;
  for (const a of jumpLinks) {
    const on = a.dataset.model === cur;
    if (on !== a.hasAttribute("aria-current")) {
      a.toggleAttribute("aria-current", on);
      if (on) a.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    }
    a.hidden = sections.find(s => s.dataset.model === a.dataset.model).hidden;
  }
  // The bar shows only once the search box and the Hamiltonian badges have scrolled away under the header.
  const hdr = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hdr")) || 0;
  jump.classList.toggle("show", document.querySelector(".quick.models").getBoundingClientRect().bottom < hdr);
  edges();
}
addEventListener("scroll", markJump, { passive: true });
document.addEventListener("click", e => { if (e.target.closest(".quick button")) requestAnimationFrame(markJump); });
box.addEventListener("input", () => requestAnimationFrame(markJump));
markJump();
for (const b of document.querySelectorAll(".quick button")) b.addEventListener("click", () => {
  const on = b.classList.contains("on");
  const key = ["model", "lattice", "size"].find(k => k in b.dataset);
  for (const o of b.parentElement.querySelectorAll("button[data-" + key + "]")) o.classList.remove("on");
  if (!on) b.classList.add("on");
  apply();
});
for (const row of document.querySelectorAll("tbody.inst")) row.addEventListener("click", e => {
  if (e.target.closest("a") || e.target.closest("tr.more")) return;
  const more = row.querySelector("tr.more");
  more.hidden = !more.hidden;
  delete row.dataset.auto;
  row.querySelector("button").setAttribute("aria-expanded", String(!more.hidden));
  row.classList.toggle("open", !more.hidden);
});

// A figure's mark links here as #r-<instance>-<row>: open the instance holding that row,
// clear any filter hiding it, and bring the row into view, marked. A retired anchor opens the row it names now.
const ALIASES = ${JSON.stringify(ROW_ALIASES)};
function reveal() {
  const id = location.hash.slice(1), row = location.hash.startsWith("#r-") && document.getElementById(ALIASES[id] ?? id);
  if (!row) return;
  const more = row.closest("tr.more"), inst = more.closest("tbody.inst");
  if (inst.hidden) {
    box.value = "";
    for (const on of document.querySelectorAll(".quick button.on")) on.classList.remove("on");
    apply();
  }
  for (const old of document.querySelectorAll("tr.target")) old.classList.remove("target");
  more.hidden = false;
  inst.classList.add("open");
  inst.querySelector("button").setAttribute("aria-expanded", "true");
  row.classList.add("target");
  row.scrollIntoView({ block: "center" });
}
// Once now so the row is open at first paint, and again on load, because the browser's own
// scroll to the fragment comes after this script and would pin the row to the top edge.
addEventListener("hashchange", reveal);
addEventListener("load", reveal);
reveal();
</script>`;
  return page({ url: "/instances/", title: "Table", body, wide: true,
    ogTitle: "QMBL: the Quantum Many-Body Leaderboard",
    description: `Every Hamiltonian instance in QMBL: ${summary.instances} instances across ${MODELS.filter(([m]) => instances.some(i => i.model === m)).length} models, with the exact energy and the best of each bound type for each.` });
}

// ---------------------------------------------------------------------- instance page
function rowTable(rows, inst) {
  const head = `<thead><tr><th>${perSiteLabel(inst)}</th><th>distance to class best</th><th>&sigma;</th><th>Var(E)</th><th>V-score</th>
    <th>method</th><th>source</th><th>code</th><th>year</th><th><span class="sr">comment</span></th></tr></thead>`;
  const body = rows.map(r => {
    const badges = [
      r.defect ? flagBadge(r) : "",
      isBelow(inst, r) ? belowBadge() : "",
      r.baseline ? '<span class="badge">VarBench reference run</span>' : "",
      r.computed_by === "qmbl" ? '<span class="badge">QMBL run</span>' : "",
      r.provenance === "secondary" ? '<span class="badge">quoted from another paper</span>' : "",
      r.peer_reviewed === true ? '<span class="badge">peer reviewed</span>' : "",
      r.provenance === "unpublished" ? '<span class="badge">unpublished, re-evaluated by QMBL</span>' : "",
      r.peer_reviewed === false && r.provenance !== "unpublished" ? venueBadge(r) : "",
      r.submitted_by?.system ? `<span class="badge">submitted by ${esc(r.submitted_by.system)}${r.submitted_by.human_checked ? ", checked by a person" : ""}</span>` : "",
    ].filter(Boolean).join(" ");
    const { sigma } = perSite(r, inst);
    return `<tr id="${rowId(inst, r)}" class="${rowClass(inst, r)}">
      <td class="record">${bareEnergyCell(r, inst)}${bestTag(inst, r)}</td>
      <td class="num">${distanceCell(r, inst)}</td>
      <td class="num">${sigma == null ? '<span class="muted">n/a</span>' : sigma.toExponential(1)}</td>
      <td class="num">${r.energy_variance == null ? '<span class="muted">n/a</span>' : r.energy_variance.toExponential(2)}</td>
      <td class="num">${r.v_score == null ? '<span class="muted">n/a</span>' : r.v_score.toExponential(1)}</td>
      <td>${methodCell(r)}${badges ? `<div class="badges">${badges}</div>` : ""}</td>
      <td>${citeHtml(r)}</td>
      <td class="code">${codeHtml(r)}</td>
      <td class="num">${yearCell(r) ?? '<span class="muted">n/a</span>'}</td>
      ${editCell(r, inst)}
    </tr>`;
  }).join("");
  return `<div class="scroll"><table class="rows">${head}<tbody>${body}</tbody></table></div>`;
}

const modelName = model => MODELS.find(([m]) => m === model)?.[1] ?? model;

function instancePage(inst) {
  const label = `${modelName(inst.model)} ${instanceLabel(inst)}`;
  const shown = shownBest(inst);
  const lede = ledeText(inst, shown);
  const ham = hamiltonian(inst);
  const variant = variantNote(inst), relabel = relabelNote(inst), unprinted = notPrintedNote(inst);
  const sorted = [...inst.rows].sort((a, b) => a.energy - b.energy);

  const groups = BOUND_ORDER.map(bound => {
    const rows = sorted.filter(r => (r.bound_type ?? null) === bound);
    if (!rows.length) return "";
    return `<section class="bound bound-${bound ?? "unclassified"}">
      <h3>${BOUND_LABEL[String(bound)]} <span class="muted">(${rows.length})</span></h3>
      <p class="muted">${BOUND_NOTE[String(bound)]}</p>
      ${rowTable(rows, inst)}
    </section>`;
  }).join("");

  const checks = (CHECKS.get(inst.instance_id) ?? []).map(r => `<tr><td class="record">${bareEnergyCell(r, inst)}</td><td>${methodCell(r)}</td><td>${citeHtml(r)}</td></tr>`).join("");
  const flagged = sorted.filter(r => r.defect).map(r => `
    <details class="defect">
      <summary><b>${esc(flagLabel(r))}</b>, ${esc(shorten(methodLabel(r), 60))}, ${energyCell(r, inst)}</summary>
      <p><b>Finding.</b> ${esc(r.defect.finding)}</p>
      ${r.defect.diagnosis ? `<p><b>Diagnosis.</b> ${esc(r.defect.diagnosis)}</p>` : ""}
      ${r.defect.ruled_out ? `<p><b>Ruled out.</b> ${esc(r.defect.ruled_out)}</p>` : ""}
      ${r.defect.evidence ? `<p><b>Evidence.</b> ${esc(r.defect.evidence)}</p>` : ""}
    </details>`).join("");

  const verified = sorted.filter(r => r.verified).map(r => `
    <details class="verified">
      <summary>${energyCell(r, inst)}, ${esc(shorten(methodLabel(r), 60))}</summary>
      <p class="muted">Checked ${esc(r.verified.checked_on)} &middot; ${esc(r.verified.method)}</p>
      ${r.verified.reported_as ? `<p><b>Reported as.</b> ${esc(r.verified.reported_as)}</p>` : ""}
      ${r.verified.note ? `<p>${esc(r.verified.note)}</p>` : ""}
    </details>`).join("");

  // The values the instance shows (RULES.md 6), one line each: the exact energy first, then
  // the best of each bound type, each with what kind of number it is.
  const WHAT = {
    variational: "a strict variational bound", projected: "a projected estimate, which depends on its node or constraint",
    extrapolated: "an extrapolation, not a bound", approximate: "an approximate method, whose error has no known sign",
  };
  const bestBox = shown.length
    ? `<div class="best-box">
        <p class="eyebrow">${shown[0][0] === "exact" ? "Exact energy and best values" : "Best values"}
          (<a href="${RULES}#6-best-values-and-ties">rules &sect;6</a>)</p>
        <table class="best"><tbody>${shown.map(([tag, r]) => `<tr>
          <th scope="row">${tag === "exact" ? boundLabel(r) : tag}</th>
          <td class="num big">${quoteRow(r, inst).text}</td>
          <td>${methodCell(r)}<div class="muted">${citeHtml(r)} &middot; ${r.bound_type === "exact"
            ? stochasticExact(r) ? "sign-problem-free QMC, exact within its error bar" : "the instance is solved"
            : `the lowest unflagged ${r.bound_type} energy, ${WHAT[r.bound_type]}`}</div></td></tr>`).join("")}</tbody></table>
        <p class="muted">Energies as <code>${perSiteLabel(inst)}</code>. Classes are different claims and are not ranked against each other.</p>
        ${inst.not_printed ? `<p>${notPrintedBadge(inst).trim()} The source does not print ${esc(inst.not_printed.fact)}; see <a href="#hamiltonian">The Hamiltonian</a>.</p>` : ""}
      </div>`
    : `<div class="best-box none">
        <p class="eyebrow">No best value</p>
        <p class="big">&mdash;</p>
        <p>${esc(noRecordReason(inst))} (<a href="${RULES}#6-best-values-and-ties">rules &sect;6</a>).
        Every row is still listed below.</p>
      </div>`;

  // A long word-valued parameter (a molecule's geometry source, a variant) is prose: it takes its
  // own line and wraps. A molecule's nuclei (RULES.md 13, bohr) fold into a list under their count.
  const nuclei = g => `<details><summary>${g.length} nuclei, positions in bohr</summary><pre class="nuclei">${g.map(({ el, r }) =>
    `${el.padEnd(3)}${r.map(x => x.toFixed(6).padStart(13)).join("")}`).join("\n")}</pre></details>`;
  // Holstein and Hubbard-Holstein (2026-11-16): symbols keep their case (an uppercased ω is Ω), the
  // spin flag reads as spinless or spin-1/2, and the electron count is not confused with the site count.
  const hol = /Holstein$/.test(inst.model) || inst.model === "BoseHubbard" || inst.model === "QDot2D"; // their symbols keep their case
  const HOL_DT = { t: "t", w: "ω", g: "g", U: "U", N_up: "N↑", N_dn: "N↓", N_b: "N<sub>b</sub>", omega: "ω" };
  // A solid's structure is already the first fact (inst.lattice).
  const params = Object.entries(inst.params ?? {}).filter(([k]) => !(inst.model === "Solid" && k === "structure"))
    .map(([k, v]) => hol && k === "spinless"
      ? `<div><dt>spin</dt><dd>${v ? "spinless" : "spin-1/2"}</dd></div>`
      : hol && k === "N"
      ? `<div><dt>particles</dt><dd class="num">${esc(v)}</dd></div>`
      : hol && k in HOL_DT
      ? `<div><dt class="sym">${HOL_DT[k]}</dt><dd class="num">${esc(inst.model === "QDot2D" && k === "omega" ? +(+v).toPrecision(6) : v)}</dd></div>`
      : k === "cell" && Array.isArray(v)
      ? `<div class="long"><dt>cell</dt><dd><details><summary>3 cell vectors, bohr</summary><pre class="nuclei">${v.map(r => r.map(x => x.toFixed(6).padStart(13)).join("")).join("\n")}</pre></details></dd></div>`
      : k === "geometry" && Array.isArray(v)
      ? `<div class="long"><dt>${esc(k)}</dt><dd>${nuclei(v)}</dd></div>`
      : typeof v === "string" && v.length > 40
      ? `<div class="long"><dt>${esc(k.replace(/_/g, " "))}</dt><dd>${esc(v)}</dd></div>`
      : `<div><dt>${esc(k.replace(/_/g, " "))}</dt><dd class="num">${esc(v)}</dd></div>`).join("");

  const body = `
<p class="crumbs"><a href="/instances/">All instances</a> / <a href="/instances/#${inst.model.toLowerCase()}">${esc(modelName(inst.model))}</a></p>
<h1>${esc(label)}</h1>
<p class="lede">${lede}</p>

${bestBox}

<section class="hamiltonian" id="hamiltonian">
  <h2>The Hamiltonian</h2>
  ${ham.formula ? `<p class="formula">${ham.formula}</p>` : ""}
  <p>${ham.note}</p>
  ${variant ? `<p>${variant}</p>` : ""}
  ${relabel ? `<p>${relabel}</p>` : ""}
  ${unprinted ? `<p>${unprinted}</p>` : ""}
  <dl class="facts">
    <div><dt>${/^HEG/.test(inst.model) ? "cell" : inst.model === "Solid" ? "structure" : H_MODELS.has(inst.model) ? "geometry" : inst.model === "QDot2D" ? "trap" : "lattice"}</dt><dd>${esc(inst.lattice)}</dd></div>
    <div><dt>${/^HEG/.test(inst.model) || inst.model === "QDot2D" ? "electrons" : H_MODELS.has(inst.model) || MOL_MODELS.has(inst.model) ? "atoms" : "sites"}</dt><dd class="num">${inst.n_sites}</dd></div>
    ${inst.model === "QDot2D" ? "" : `<div><dt>boundary</dt><dd>${inst.boundary ? esc(boundaryLabel(inst) ?? "periodic") : "&mdash;"}</dd></div>`}
    ${params}
    <div><dt>energies</dt><dd class="num">${inst.rows.length}</dd></div>
  </dl>
  <p class="muted">${/^HEG/.test(inst.model)
    ? `Stored as a total energy in Hartree (<a href="${RULES}#12-track-2-the-homogeneous-electron-gas">rules &sect;12</a>); quoted here as
    <code>${perSiteLabel(inst)}</code>, the energy per electron`
    : H_MODELS.has(inst.model)
    ? `Stored as a total energy in Hartree, nuclear repulsion included (<a href="${RULES}#13-track-3-atoms-molecules-and-solids">rules &sect;13</a>); quoted here as
    <code>${perSiteLabel(inst)}</code>, the energy per atom`
    : inst.model === "QDot2D"
    ? `Stored and quoted as the total energy in effective Hartree (<a href="${RULES}#16-track-5-two-dimensional-quantum-dots">rules &sect;16</a>), <code>${perSiteLabel(inst)}</code>`
    : `Stored as a total energy; quoted here as
    <code>${perSiteLabel(inst)}</code>, which is what the papers report`}
    (<a href="${DATA}#units-and-conventions">how the conversion works</a>).</p>
</section>

<section>
  <h2>Every published energy</h2>
  <p>Grouped by what the number is. The exact energy comes first where there is one; in every other group the lowest unflagged energy is its best value, and each row's distance is to that best (<a href="${RULES}#6-best-values-and-ties">rules &sect;6</a>).</p>
  ${groups}
</section>

${flagged ? `<section><h2>Flagged rows</h2>
  <p>A flagged row stays listed in rank order but cannot be the best of its class.
  <a href="${RULES}#10-review-and-objections">Rules &sect;10</a> says how a flag is lifted or upheld.</p>
  ${flagged}</section>` : ""}

${checks ? `<section><h2>QMBL's own checks</h2>
  <p>Energies QMBL computed itself before it became a collection of published results only (2026-11-24). They are not ranked and are no best value: they serve as a check that no published energy here lies below the ground state (<a href="${RULES}#82-baseline-collected-versus-computed">rules &sect;8.2</a>).</p>
  <table class="next"><thead><tr><th>${perSiteLabel(inst)}</th><th>method</th><th>computation</th></tr></thead><tbody>${checks}</tbody></table></section>` : ""}

${verified ? `<section><h2>How these numbers were read</h2>
  <p>Where each number below was read, and how it was checked.</p>
  ${verified}</section>` : ""}

<section>
  <h2>Coverage</h2>
  <p>${coverage(inst)}</p>
</section>

<section class="machine">
  <h2>This instance as data</h2>
  <p><a href="${jsonUrl(inst)}">JSON</a> &middot;
     <a href="${REPO}/blob/main/data/${inst.instance_id}.json">source file on GitHub</a> &middot;
     <a href="${REPO}/issues/new?template=new-result.yml&amp;instance=${encodeURIComponent(inst.instance_id)}">add a result</a> &middot;
     <a href="${REPO}/issues/new?title=${encodeURIComponent(`[${inst.instance_id}] `)}">open an issue about this instance</a></p>
</section>`;

  const recText = shown.length ? `${shown.map(([tag, r]) => `${tag === "exact" ? "Exact" : tag[0].toUpperCase() + tag.slice(1)} ${quoteRow(r, inst).text} by ${shorten(methodLabel(r), 40)}`).join("; ")} (${perSiteLabel(inst)}).` : "No row is shown as a best value.";
  return page({ url: instUrl(inst), title: `Ground-state energy, ${label}`, body, wide: true,
    jsonld: instanceLd(inst, label, lede.replace(/<[^>]+>/g, "").replace(/&[a-z]+;/g, " ")),
    description: `${label}: ${inst.rows.length} published ground-state energies. ${recText}` });
}

// The answer to "what is the ground-state energy of ...", in one sentence of full names, first on
// the page: what a search snippet or a language model quotes. The model as people search for it,
// the boundary said even when periodic, then the values the instance shows (RULES.md 6).
const MODEL_PHRASE = {
  Heisenberg: "the spin-1/2 Heisenberg antiferromagnet", J1J2: "the J1-J2 Heisenberg model", Kitaev: "the Kitaev (K-J-&Gamma;) model",
  ShastrySutherland: "the Shastry-Sutherland model", Hubbard: "the Hubbard model", tV: "the spinless t-V model", tJ: "the t-J model",
  Holstein: "the Holstein model", HubbardHolstein: "the Hubbard-Holstein model", BoseHubbard: "the Bose-Hubbard model",
  TFIsing: "the transverse-field Ising model", Impurity: "the impurity model", HEG3D: "the 3D homogeneous electron gas",
  HEG2D: "the 2D homogeneous electron gas", Hchain: "the hydrogen chain", Hsheet: "the hydrogen sheet", Solid: "solid hydrogen", QDot2D: "the two-dimensional quantum dot",
};
function ledeText(inst, shown) {
  const lattice = !/^HEG|^H(chain|sheet)$|^Solid$|^Impurity$|^QDot2D$/.test(inst.model);
  const where = esc(instanceLabel(inst)) + (lattice && !BOUNDARY[inst.boundary] ? ", periodic boundaries" : "");
  const n = inst.rows.length;
  const said = ([tag, r]) => {
    const c = citeRef(r, cache);
    return `${tag === "exact" ? (stochasticExact(r) ? "exact energy (stochastic)" : "exact energy") : `${tag} energy`} is ${quoteRow(r, inst).text}, by ${esc(shorten(methodLabel(r), 40))} in ${esc(c.text)}`;
  };
  const values = shown.length
    ? `The ${shown.map(said).join("; the ").replace(/; the (?!.*; the )/, "; and the ")}.${shown[0][0] === "exact" ? "" : " QMBL has no exact energy for this instance."} Energies as ${perSiteLabel(inst)}.`
    : `None of them is a best value: ${esc(noRecordReason(inst))}.`;
  return `QMBL lists ${n} published ground-state energ${n === 1 ? "y" : "ies"} for ${MODEL_PHRASE[inst.model] ?? esc(modelName(inst.model))} (${where}). ${values}`;
}

// --------------------------------------------------------------------- contribute page
function contributePage() {
  const b = summary.sampled_no_sigma;
  const costed = instances.flatMap(i => i.rows).filter(r => r.compute?.gpu_hours != null || r.compute?.cpu_core_hours != null || r.compute?.parameters != null).length;
  const body = `
<h1>Contribute</h1>
<p>Everything goes through <a href="${REPO}/issues">GitHub issues</a>.</p>
<ul>
  <li>To add a missing result, use the <a href="${REPO}/issues/new?template=new-result.yml">new result form</a>.
  Give the instance, the energy as printed, its error bar, the method, and where in the paper it is.
  A missing field shows as <code>n/a</code> and does not block the row
  (<a href="${RULES}#3-required-fields">rules &sect;3</a>).</li>
  <li>To add a missing instance, use the <a href="${REPO}/issues/new?template=new-instance.yml">new instance form</a>.
  For a lattice model, give the Hamiltonian, cluster, boundaries, couplings and sector. For the
  homogeneous electron gas, give the dimension, cell, electron numbers, <code>rs</code> and twist
  (<a href="${RULES}#121-instance">rules &sect;12.1</a>). In both cases, give the paper that defines it.</li>
  <li>To correct a row, send its error bar or its cost, or comment on it, open the row on the
  <a href="/instances/">Table</a> page and click the pencil at its end. It opens the
  <a href="${REPO}/issues/new?template=row-feedback.yml">about-a-row form</a> with the row filled in.
  Rows are corrected in place; git keeps the history.</li>
  <li>If you know an error bar we could not find, tell us. ${b.rows} sampled energies on ${b.instances}
  instances are listed without one, because the source we read gives none. They rank like
  any other row; with an error bar, results that agree within it share a rank
  (<a href="${RULES}#6-best-values-and-ties">rules &sect;6</a>).</li>
  <li>To object to a row, open an issue on a technical ground, for example a wrong symmetry sector,
  a misdeclared <code>bound_type</code> or an error bar with no autocorrelation correction.
  <a href="${RULES}#10-review-and-objections">Rules &sect;10</a> lists the grounds and gives the process.</li>
  <li>To add what a number cost, give the GPU or CPU hours with the device, the parameter count, or the wall-clock time.
  ${costed} energies state GPU or CPU hours or a parameter count; the
  <a href="/#energy-vs-compute">energy-versus-cost figures</a> use them
  (<a href="${DATA}#what-a-number-cost-the-compute-block">format</a>). Parameter,
  sample and iteration counts together, or a DMRG run's sweep schedule, let the site
  <a href="/#energy-vs-compute">estimate a FLOP count</a> where no hours are stated.</li>
</ul>`;
  return page({ url: "/contribute/", title: "Contribute", body,
    description: "How to correct a row, add a published result, supply a missing error bar, or object to a row in QMBL." });
}

function notFoundPage() {
  // QMBL in the Ticks Slant figlet font, generated by scripts/ascii.mjs. The stripes the letters sit on
  // run out EXT columns each side (keeping the slant) so the banner fills the column at the largest font size.
  const EXT = 16;
  const ticks = esc(fs.readFileSync("figures/qmbl-ticks-slant.txt", "utf8").replace(/\s+$/, "").split("\n").map(l => {
    const sp = l.match(/^ */)[0].length;
    return l.slice(0, sp) + "_".repeat(EXT) + l.slice(sp) + "_".repeat(EXT);
  }).join("\n"));
  return page({ url: "/404.html", title: "Not found", description: "Page not found.", body: `
<pre class="ticks" aria-hidden="true">${ticks}</pre>
<h1>Not found</h1>
<p class="lead">That page does not exist.</p>` });
}

// ------------------------------------------------------------------------ machine api
// The fields the API had until 2026-10-23, kept for one release beside the new ones and filled
// with the old value: the exact energy, else the lowest unflagged energy of any class
// (summary.mjs, lowestOf). llms.txt and api/qmbl.json mark them deprecated.
const DEPRECATED = "Deprecated since 2026-10-23, kept for one release: `record` and `no_record_reason` in api/i/*.json, "
  + "`record_energy_per_site`, `record_method`, `record_method_detail` and `record_bound_type` in api/instances.json, "
  + "and the `records` block in api/summary.json. "
  + "They hold the old value, the exact energy or else the lowest unflagged energy of any class. Use `best` (api/i) and "
  + "`exact_*` / `best_<class>_*` (api/instances.json): an instance has no single record (RULES.md section 6).";
function apiInstance(inst) {
  const b = classBest(inst);
  const f = perSiteDivisor(inst);
  const value = r => r ? {
    energy: r.energy, sigma: r.sigma, method: r.method, ansatz: r.ansatz ?? null, method_detail: r.method_detail, reference: r.reference,
    bound_type: r.bound_type, energy_per_site: f == null ? null : r.energy / f,
  } : null;
  return {
    ...inst,
    url: `https://qmbl.org${instUrl(inst)}`,
    per_site_divisor: f,
    per_site_label: perSiteLabel(inst),
    // RULES.md 6: the exact energy and the best of each bound type, each null where absent;
    // below_exact lists the rows the automatic flag passes over (6.2).
    best: { exact: value(b.exact), ...Object.fromEntries(BEST_CLASSES.map(c => [c, value(b[c])])), below_exact: b.below.map(value) },
    no_best_reason: shownBest(inst).length ? null : noRecordReason(inst),
    // Deprecated (DEPRECATED above).
    record: value(lowestOf(inst)),
    no_record_reason: lowestOf(inst) ? null : noRecordReason(inst),
  };
}

// llms.txt is the agent's entry point: what the data means and how to query it, no data. The
// instance list is in api/instances.json and the instance pages in sitemap.xml.
const MCP_RAW = `https://raw.githubusercontent.com/${REPO.replace("https://github.com/", "")}/main/mcp/server.mjs`;
function llmsTxt() {
  const models = [...new Set(instances.map(i => i.model))];
  const lines = [
    "# QMBL: the Quantum Many-Body Leaderboard",
    "",
    `> The best published ground-state energies for ${summary.instances} Hamiltonian instances: lattice models, hydrogen chains and sheets, the electron gas, atoms and molecules (${summary.rows} energies, ${summary.best.exact} of the instances solved exactly). Read-only, generated from the repository's data/ directory, Apache-2.0.`,
    "",
    "## What a row means",
    "",
    "Every row is one published claim about one Hamiltonian instance and carries the energy, its",
    "error bar, the method, the primary reference, and a `bound_type`: strict variational bound,",
    "projected/fixed-node estimate, zero-variance or bond-dimension extrapolation, approximate",
    "method, or numerically exact. Sign-problem-free QMC is labelled exact (stochastic): it is exact",
    "within its stated error bar. Each instance shows its exact energy where one exists, then one",
    "best value per bound type (best variational, projected, extrapolated, approximate): the lowest",
    "unflagged energy of that class, with or without an error bar. There is no single record. A",
    "projected, extrapolated or approximate energy more than 2 sigma below the exact energy is not a",
    "best (RULES.md section 6). Energies are stored as totals and quoted per site in the model's",
    "convention (DATA.md, Units and conventions). An energy that no paper prints is admitted only",
    "after QMBL has re-evaluated the released state behind it (RULES.md section 8.3); such rows are",
    "marked unpublished.",
    "",
    "## How to answer a question",
    "",
    `1. https://qmbl.org/api/models.json: the ${models.length} models (${models.join(", ")}), each with its lattices, boundaries, size range and parameter names.`,
    "2. https://qmbl.org/api/m/<model>.json: every instance of one model, one line each: id, size, boundary, parameters, `has_exact`, `open`, the exact energy per site and the best energy per site of each bound type with its method. Filter here by size, boundary or parameter. https://qmbl.org/api/open.json holds the same lines for the open instances (no exact row, flagged or not: the Open Problems list).",
    "3. https://qmbl.org/api/i/<instance_id>.json: one instance with every published energy (sigma, method, bound type, reference, defects, cost where known) and its `best` block. Example: https://qmbl.org/api/i/J1J2/square_100_P_0.5.json.",
    "",
    "`has_exact`, not `exact_energy_per_site`, says whether an exact energy exists: Impurity instances have no per-site energy. The per-model files are up to about 300 KB; a fetch tool that summarizes or truncates pages should download them raw, or use the per-instance files, which are small.",
    "",
    "Open Problems: https://qmbl.org/api/open-problems.json gives each open instance with its best values and whether the verifier can measure it yet, every verified entry with its gap to the best variational value, and the systems' scores. How to enter: https://github.com/quantum-many-body-leaderboard/open-problems.",
    "",
    "Other files: https://qmbl.org/api/instances.json (every instance line, about 1.3 MB), https://qmbl.org/api/qmbl.json (every instance and row, about 30 MB), https://qmbl.org/api/summary.json (the headline counts), https://qmbl.org/api/tdl/<instance_id>.json (infinite lattices).",
    "",
    "## MCP server",
    "",
    `A local MCP server (stdio, one Node file, no dependencies) with the tools \`list_models\`, \`search_instances\`, \`best_values\`, \`get_instance\` and \`list_open_problems\`. To install it, download ${MCP_RAW} and register it as a local stdio MCP server named "qmbl" that runs \`node <path to server.mjs>\`. Details: ${REPO}/tree/main/mcp.`,
    "",
    "## Pages",
    "",
    ...(OPEN_PROBLEMS ? openProblemsLlms(OPEN_PROBLEMS) : []),
    "- [Leaderboard](https://qmbl.org/): the accuracy, energy and cost figures, and how to cite.",
    `- [Table](https://qmbl.org/instances/): every one of the ${summary.instances} instances, with its exact energy, its best values and every energy.`,
    `- [Rules](${RULES}): which values are shown, ties, provenance, objections.`,
    `- [Data](${DATA}): row format, units and conventions, error metrics, defects, the API files.`,
    "- [Contribute](https://qmbl.org/contribute/): corrections, missing results, missing error bars.",
    `- [CONTRIBUTING.md](${REPO}/blob/main/CONTRIBUTING.md): how people and AI systems submit corrections and results, including through the GitHub API.`,
    `- [Repository](${REPO}): source data, build scripts, rules.`,
    "",
    "## Citing",
    "",
    "- Cite each energy to the primary paper named on its row, not to QMBL.",
    `- QMBL itself: https://arxiv.org/abs/${ARXIV}. The data: https://doi.org/${DOI} (concept DOI, always the latest release).`,
    "",
    "## Deprecated fields",
    "",
    DEPRECATED,
    "",
  ];
  return lines.join("\n");
}

// ------------------------------------------------------------------------------- css
const CSS = `:root {
  --bg: #fcfcfb; --surface: #ffffff; --ink: #0b0b0b; --ink2: #52514e; --muted: #898781;
  --grid: #e1e0d9; --accent: #104281; --flag: #eb6834; --exact: #1baf7a; --record: #104281;
  --sans: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif;
  --serif: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif;
  --mono: ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace;
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #1a1a19; --surface: #211f1e; --ink: #ffffff; --ink2: #c3c2b7; --muted: #898781;
    --grid: #2c2c2a; --accent: #9ec5f4; --flag: #d95926; --exact: #199e70; --record: #9ec5f4;
  }
}
* { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; }
body {
  margin: 0; background: var(--bg); color: var(--ink); font-family: var(--sans);
  font-size: 16px; line-height: 1.6; text-rendering: optimizeLegibility;
}
a { color: var(--accent); text-decoration-thickness: 1px; text-underline-offset: 2px; }
a:hover { text-decoration-thickness: 2px; }
code { font-family: var(--mono); font-size: 0.9em; }
h1, h2, h3 { font-family: var(--serif); font-weight: 600; line-height: 1.2; letter-spacing: -0.01em; }
h1 { font-size: 2.1rem; margin: 0 0 0.6rem; }
h2 { font-size: 1.45rem; margin: 2.6rem 0 0.6rem; }
h3 { font-size: 1.1rem; margin: 2rem 0 0.4rem; }
p { margin: 0.8rem 0; max-width: 46em; }
.muted { color: var(--muted); }
.lead { font-size: 1.15rem; color: var(--ink2); max-width: 42em; }
.num { font-family: var(--mono); font-variant-numeric: tabular-nums; }

header.site {
  display: flex; flex-wrap: wrap; gap: 1rem 2rem; align-items: baseline;
  justify-content: space-between; padding: 1.4rem clamp(1rem, 4vw, 3rem);
  border-bottom: 1px solid var(--grid);
  /* sticky on every page (2026-11-11); its height is --hdr (CITE_SCRIPT), for what sticks below it */
  position: sticky; top: 0; z-index: 20; background: var(--bg);
}
:target { scroll-margin-top: calc(var(--hdr, 0px) + 1rem); }
.wordmark {
  display: flex; align-items: center; gap: 0.7rem;
  font-family: var(--serif); font-size: 1.3rem; font-weight: 600; color: var(--ink);
  text-decoration: none; letter-spacing: 0.02em;
}
.wordmark b { font-weight: inherit; }
.wordmark .logo { width: 34px; height: 34px; flex: none; }
.wordmark .tagline {
  display: block; font-family: var(--sans); font-size: 0.72rem; font-weight: 400;
  letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted);
}
header.site nav { display: flex; flex-wrap: wrap; gap: 1.2rem; align-items: center; font-size: 0.95rem; }
header.site nav a { color: var(--ink2); text-decoration: none; }
header.site nav a:hover { color: var(--accent); }
header.site nav a[aria-current] { color: var(--ink); box-shadow: inset 0 -2px 0 var(--accent); }
header.site nav a.ext { color: var(--muted); display: inline-flex; }
header.site nav a.ext:hover { color: var(--ink); }
header.site nav a.ext svg { display: block; }
/* The Cite button is the grey quote mark alone (2026-11-26); its word stays for screen readers, and
   the title says what a click does. A copy turns the mark green for 2 s. */
button.cite-btn {
  font: inherit; font-size: 1.15rem; line-height: 1; cursor: pointer;
  display: inline-flex; align-items: center; padding: 0.25rem 0.3rem;
  color: var(--muted); background: none; border: 0; border-radius: 3px;
}
button.cite-btn:hover { color: var(--ink); }
button.cite-btn.copied { color: var(--exact); }
button.cite-btn span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

main { padding: 2.4rem clamp(1rem, 4vw, 3rem) 4rem; max-width: 52rem; margin: 0 auto; }
main.wide { max-width: 78rem; }

footer.site {
  border-top: 1px solid var(--grid); padding: 1.6rem clamp(1rem, 4vw, 3rem) 3rem;
  font-size: 0.9rem; color: var(--ink2); text-align: center;
}
footer.site p { margin: 0.3rem auto; }
footer.site p.developed-at { margin-top: 1.2rem; display: flex; align-items: center; justify-content: center; gap: 0.6rem; }
footer.site p.developed-at a { color: var(--ink); line-height: 0; padding: 0.5rem; }
footer.site svg.eth-logo { height: 1.1rem; width: auto; display: block; }

figure { margin: 2.2rem 0 0; }
figure.chart svg { display: block; width: 100%; max-width: 920px; height: auto; border: 1px solid var(--grid); border-radius: 3px; background: var(--surface); }
/* A figure is drawn 920 wide; on a phone it keeps 720 of that, so its text stays readable, and scrolls sideways in its box. */
@media (max-width: 640px) { figure.chart { overflow-x: auto; } figure.chart svg { min-width: 720px; } }
figure.chart a.pt { cursor: pointer; }
figure.chart a.pt > :nth-child(2) { transform-box: fill-box; transform-origin: center; transition: transform 80ms; }
figure.chart a.pt:hover > :nth-child(2) { transform: scale(1.45); }
#fig-tip {
  position: fixed; z-index: 10; pointer-events: none; max-width: 24rem; padding: 0.55rem 0.75rem;
  font-size: 0.82rem; line-height: 1.45; color: var(--ink); background: var(--surface);
  border: 1px solid var(--grid); border-radius: 3px; box-shadow: 0 6px 20px rgb(0 0 0 / 0.14);
}
#fig-tip > b, #fig-tip > span { display: block; }
#fig-tip > b { font-weight: 600; }
#fig-tip .e { margin: 0.2rem 0; }
#fig-tip .e .num { font-weight: 600; color: var(--record); }
#fig-tip .go { margin-top: 0.3rem; font-size: 0.75rem; color: var(--accent); }
#fig-tip.list { pointer-events: auto; }
#fig-tip .list { max-height: 22rem; overflow-y: auto; margin-top: 0.3rem; }
#fig-tip .card { display: block; padding: 0.35rem 0; border-top: 1px solid var(--grid); color: inherit; text-decoration: none; }
#fig-tip .card > b, #fig-tip .card > span { display: block; }
#fig-tip a.card:hover { background: var(--grid); }

/* Positioned, so a table's screen-reader text (.sr, absolute) is clipped with it rather than widening the page. */
.scroll { overflow-x: auto; margin: 1.2rem 0; position: relative; }
table { border-collapse: collapse; width: 100%; font-size: 0.9rem; }
th, td { text-align: left; vertical-align: top; padding: 0.55rem 0.8rem 0.55rem 0; border-bottom: 1px solid var(--grid); }
thead th {
  font-size: 0.78rem; letter-spacing: 0.04em; color: var(--muted);
  font-weight: 500; border-bottom: 1px solid var(--ink2); white-space: nowrap;
}
tbody tr:hover { background: var(--surface); }
tbody th { font-weight: 500; }
td.num, td .num { font-family: var(--mono); font-variant-numeric: tabular-nums; white-space: nowrap; }
/* The code label is short (owner/repo or "run script") and reads as one link. */
td.code { white-space: nowrap; }
td.code .lib a { color: var(--muted); }
td.record .num { font-weight: 600; color: var(--record); }
.leaderboard th[scope="row"] { min-width: 14rem; }
.rows tr.is-best td { background: color-mix(in srgb, var(--accent) 7%, transparent); }
.rows tr.is-flagged td:first-child { box-shadow: inset 3px 0 0 var(--flag); }
.tag {
  margin-left: 0.5rem; font-family: var(--sans); font-size: 0.65rem; text-transform: uppercase;
  letter-spacing: 0.08em; color: var(--accent);
}
.tag { white-space: nowrap; }
.tag.tie { color: var(--muted); }
.leaderboard td.kind { font-size: 0.78rem; color: var(--muted); white-space: nowrap; }
/* On a phone the instance name and the value kind wrap in narrower columns, so the energy is in view without scrolling the table. */
@media (max-width: 640px) { .leaderboard th[scope="row"] { min-width: 0; width: 7rem; } .leaderboard td.kind { white-space: normal; width: 4.5rem; padding-left: 0.3rem; padding-right: 0.3rem; } .leaderboard td.record .num { font-size: 0.85em; } }
.badges { margin-top: 0.3rem; display: flex; flex-wrap: wrap; gap: 0.3rem; }
.badge {
  font-size: 0.7rem; color: var(--ink2); border: 1px solid var(--grid);
  border-radius: 999px; padding: 0.05rem 0.5rem; white-space: nowrap;
}
.badge.flag { color: var(--flag); border-color: var(--flag); }
.badge.flag[title] { cursor: help; }
.citation { max-width: none; }

section[data-model] h2 { font-size: 2.1rem; margin-top: 3rem; scroll-margin-top: calc(var(--hdr, 0px) + 4rem); }
/* The table's sticky bar (instancesPage): every Hamiltonian, the one in view marked, and Top. */
nav.jump { position: fixed; top: var(--hdr, 0px); left: 0; right: 0; z-index: 15; display: flex; align-items: center; gap: 0.8rem;
  padding: 0.5rem clamp(1rem, 4vw, 3rem); background: var(--bg); border-bottom: 1px solid var(--grid); box-shadow: 0 6px 12px -10px rgb(0 0 0 / 0.25);
  opacity: 0; transform: translateY(-0.5rem); pointer-events: none; transition: opacity .25s ease, transform .25s ease; }
nav.jump.show { opacity: 1; transform: none; pointer-events: auto; }
nav.jump .jump-list { display: flex; gap: 0.3rem; overflow-x: auto; scrollbar-width: none; flex: 1; min-width: 0; }
nav.jump .jump-list::-webkit-scrollbar { display: none; }
nav.jump .jump-list a { flex: none; padding: 0.2rem 0.65rem; border-radius: 999px; font-size: 0.85rem; color: var(--ink2); text-decoration: none; white-space: nowrap; }
nav.jump .jump-list a:hover { color: var(--accent); }
nav.jump .jump-list a[aria-current] { color: var(--bg); background: var(--accent); }
nav.jump { gap: 0.2rem; }
nav.jump .jump-list.fade-r { -webkit-mask-image: linear-gradient(to right, #000 calc(100% - 3rem), transparent); mask-image: linear-gradient(to right, #000 calc(100% - 3rem), transparent); }
nav.jump .jump-list.fade-l { -webkit-mask-image: linear-gradient(to left, #000 calc(100% - 3rem), transparent); mask-image: linear-gradient(to left, #000 calc(100% - 3rem), transparent); }
nav.jump .jump-list.fade-l.fade-r { -webkit-mask-image: linear-gradient(to right, transparent, #000 3rem, #000 calc(100% - 3rem), transparent); mask-image: linear-gradient(to right, transparent, #000 3rem, #000 calc(100% - 3rem), transparent); }
nav.jump .jump-more { flex: none; width: 1.9rem; height: 1.9rem; border-radius: 50%; border: 1px solid var(--grid); background: var(--surface); color: var(--ink2); font: inherit; font-size: 1.2rem; line-height: 1; cursor: pointer; display: grid; place-items: center; padding: 0 0 0.15rem; }
nav.jump .jump-more:hover { border-color: var(--accent); color: var(--accent); }
nav.jump .jump-more[hidden] { display: none; }
tr.target, tbody.inst { scroll-margin-top: calc(var(--hdr, 0px) + 4rem); }
@media (prefers-reduced-motion: reduce) { nav.jump { transition: none; } }
main > p.lead:first-child { margin-top: 0; }

.quick { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem; margin: 0.6rem 0 0; font-size: 0.85rem; }
.quick .muted { margin-right: 0.2rem; }
.quick .muted:not(:first-child) { margin-left: 0.8rem; }
.quick button {
  font: inherit; font-size: 0.8rem; line-height: 1.2; cursor: pointer; padding: 0.2rem 0.65rem;
  color: var(--ink2); background: var(--surface); border: 1px solid var(--grid); border-radius: 999px;
}
.quick button:hover { border-color: var(--accent); color: var(--accent); }
.quick button.on { color: var(--bg); background: var(--accent); border-color: var(--accent); }

tbody.inst { cursor: pointer; }
tbody.inst tr.line:not(.last) > :not(.span) { border-bottom-color: transparent; }
tbody.inst tr.line > td { vertical-align: baseline; }
tbody.inst tr.line:not(.last) > td { padding-bottom: 0.15rem; }
tbody.inst tr.line + tr.line > td { padding-top: 0.15rem; }
tbody tr.line:hover { background: none; }
tbody.inst:hover tr.line > * { background: var(--surface); }
tbody.inst th button {
  font: inherit; color: var(--accent); background: none; border: 0; padding: 0; cursor: pointer;
  text-align: left; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 2px;
}
tbody.inst th button::before {
  content: ""; display: inline-block; width: 0.4em; height: 0.4em; margin-right: 0.5em;
  border-right: 1.5px solid var(--muted); border-bottom: 1.5px solid var(--muted);
  transform: rotate(-45deg) translateY(-0.1em); transition: transform 0.1s;
}
tbody.inst.open th button::before { transform: rotate(45deg) translateY(-0.2em); }
tbody.inst.open tr.line > * { background: var(--surface); border-bottom-color: transparent; }
tr.more > td { padding: 0.6rem 0 1.2rem 1.4rem; background: var(--surface); }
tr.more:hover { background: none; }
tr.more p { margin: 0.4rem 0; font-size: 0.88rem; }
tr.more p.links a { margin-right: 1rem; }
table.next { width: auto; min-width: 60%; font-size: 0.85rem; margin: 0.4rem 0 0.6rem; }
table.next th, table.next td { padding: 0.35rem 1.2rem 0.35rem 0; }
/* The pencil opens the "About a row" issue form; quiet until the row is hovered. */
td.edit { padding-right: 0; }
td.edit a { color: var(--muted); opacity: 0.45; display: inline-block; line-height: 0; padding: 0.15rem; }
tr:hover > td.edit a, td.edit a:focus-visible { opacity: 1; }
td.edit a:hover { color: var(--accent); }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
table.next tr.is-flagged td:first-child { box-shadow: inset 3px 0 0 var(--flag); }
/* The flag and target bars are drawn inside the first cell; the padding keeps them off the energy's minus sign. */
table.next tr > :first-child, .rows tr > :first-child { padding-left: 0.6rem; }
table.next tr.is-best td { background: color-mix(in srgb, var(--accent) 7%, transparent); }
table.next tr.target > td, .rows tr:target > td {
  background: color-mix(in srgb, var(--accent) 18%, transparent); animation: row-in 1.6s ease-out;
}
table.next tr.target > td:first-child, .rows tr:target > td:first-child { box-shadow: inset 3px 0 0 var(--accent); }
/* The rows a paper or author search found in an opened instance. */
table.next tr.hit > td { background: color-mix(in srgb, var(--accent) 14%, transparent); }
table.next tr.hit > td:first-child { box-shadow: inset 3px 0 0 var(--accent); }
@keyframes row-in { from { background: color-mix(in srgb, var(--accent) 45%, transparent); } }

.best-box {
  background: var(--surface); border: 1px solid var(--grid); border-left: 3px solid var(--accent);
  border-radius: 3px; padding: 1rem 1.2rem; margin: 1.6rem 0;
}
.best-box.none { border-left-color: var(--muted); }
.best-box p { margin: 0.25rem 0; }
.best-box table.best { width: auto; margin: 0.4rem 0; }
.best-box table.best th { font-size: 0.78rem; color: var(--muted); font-weight: 500; white-space: nowrap; padding-right: 1.2rem; }
.best-box table.best td.big { font-size: 1.25rem; padding-right: 1.2rem; }
.best-box table.best tr:hover { background: none; }
.eyebrow { font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--muted); }
.big { font-family: var(--mono); font-size: 1.8rem; font-weight: 600; }
.big .unit { font-family: var(--sans); font-size: 0.8rem; font-weight: 400; color: var(--muted); margin-left: 0.5rem; }

.crumbs { font-size: 0.85rem; color: var(--muted); margin: 0 0 0.6rem; }
.lede { max-width: 46rem; margin: 0 0 1.2rem; }
.crumbs a { color: var(--muted); }
.formula {
  font-family: var(--mono); font-size: 1.05rem; background: var(--surface);
  border: 1px solid var(--grid); border-radius: 3px; padding: 0.9rem 1rem; overflow-x: auto;
}
dl.facts { display: flex; flex-wrap: wrap; gap: 0.4rem 2rem; margin: 1rem 0; }
dl.facts dt { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--muted); }
dl.facts dd { margin: 0; }
dl.facts dt.sym { text-transform: none; font-size: 0.85rem; }
dl.facts .long { flex-basis: 100%; }
dl.facts .long dd { overflow-wrap: anywhere; max-width: 70ch; }
dl.facts summary { cursor: pointer; color: var(--accent); }
pre.nuclei { font-family: var(--mono); font-size: 0.8rem; margin: 0.4rem 0 0; overflow-x: auto; }

section.bound { margin: 1.8rem 0; }
section.bound h3 { margin-bottom: 0.2rem; }
section.bound p.muted { font-size: 0.88rem; max-width: 46em; margin: 0.2rem 0 0.6rem; }

details { border-top: 1px solid var(--grid); padding: 0.6rem 0; }
details summary { cursor: pointer; }
details[open] summary { margin-bottom: 0.4rem; }
details p { max-width: 46em; font-size: 0.92rem; }
details.defect summary b { color: var(--flag); }
details.fig-more { border-top: 0; padding: 0; margin-top: 0.6rem; }
details.fig-more summary { display: inline; list-style: none; color: var(--accent); text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 2px; }
details.fig-more summary::-webkit-details-marker { display: none; }
details.fig-more summary:hover { text-decoration-thickness: 2px; }
details.fig-more summary:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
details.fig-more figure { margin-top: 1rem; }

.cite { background: var(--surface); border: 1px solid var(--grid); border-radius: 3px; padding: 0.4rem 1.2rem 1.2rem; margin-top: 2.4rem; }
.cite h2 { margin-top: 1.2rem; }
blockquote.citation { margin: 1rem 0; padding: 0 1em; border-left: 0.25em solid var(--muted); color: var(--ink2); max-width: 46em; }

p.search { display: flex; flex-wrap: wrap; align-items: center; gap: 0.6rem 1rem; max-width: none; }
#filter {
  font: inherit; font-size: 1.25rem; padding: 0.85rem 1.1rem; flex: 1 1 20rem; min-width: 0;
  background: var(--surface); color: var(--ink); border: 1px solid var(--grid); border-radius: 3px;
}
#filter-count { font-size: 0.95rem; min-width: 11em; }
.quick.models { margin-top: 1rem; }

.anchor {
  margin-left: 0.4rem; color: var(--grid); text-decoration: none; font-size: 0.8em;
  opacity: 0; transition: opacity 0.1s;
}
h1:hover .anchor, h2:hover .anchor, h3:hover .anchor, h4:hover .anchor { opacity: 1; color: var(--muted); }
pre.ticks { font-family: var(--mono); font-size: clamp(7px, 1.6vw, 13px); line-height: 1.2; color: var(--muted);
  margin: 0 0 2rem; overflow: hidden; white-space: pre; }
.tabs > input { position: absolute; opacity: 0; width: 1px; height: 1px; }
.tab-labels { display: flex; flex-wrap: wrap; gap: 0.4rem; margin: 0.6rem 0 0.8rem; font-size: 0.8rem; }
.tab-labels label {
  line-height: 1.2; cursor: pointer; padding: 0.2rem 0.65rem;
  color: var(--ink2); background: var(--surface); border: 1px solid var(--grid); border-radius: 999px;
}
.tab-labels label:hover { border-color: var(--accent); color: var(--accent); }
.tab-panels > * { display: none; }
.tab-panels > .tabs > .tab-labels { margin-top: 0; }
.tab-labels .shared { align-self: center; color: var(--muted); margin-right: 0.2rem; }
.tab-more:not(:checked) ~ .tab-labels > label.extra { display: none; }
.tab-labels label.tab-more-l, .tab-labels label.tab-more-l:hover { border-color: transparent; background: none; color: var(--accent); }
.tab-more:checked ~ .tab-labels > .tab-more-l > :first-child, .tab-more:not(:checked) ~ .tab-labels > .tab-more-l > :last-child { display: none; }
.tab-more:focus-visible ~ .tab-labels > .tab-more-l { outline: 2px solid var(--accent); outline-offset: 2px; }
.tab-labels .tab-find { display: none; font: inherit; padding: 0.15rem 0.6rem; border: 1px solid var(--grid); border-radius: 999px;
  background: var(--surface); color: var(--ink); min-width: 17rem; max-width: 100%; }
.tab-more:checked ~ .tab-labels > .tab-find { display: inline-block; }
@media (max-width: 640px) {
/* An exact energy to 16 digits leaves no room for the method beside it: the method goes below. */
.best-box table.best tr { display: grid; grid-template-columns: auto 1fr; align-items: baseline; padding-bottom: 0.5rem; }
.best-box table.best td:last-child { grid-column: 1 / -1; }
}
${TAB_CSS}
tr.more figure.chart { margin: 0.4rem 0 0.8rem; }
@media (prefers-color-scheme: dark) {
${FIG_DARK}
}
/* A method label with a detail behind it (units.mjs methodDetail), shown on hover. */
span.m[title]:not([title=""]) { text-decoration: underline dotted; text-underline-offset: 3px; cursor: help; }
/* A citation whose "quoted in" note is on hover (quotedHtml): the note is the title, and the quote
   mark after the citation shows it on focus or tap, in a box below the mark. */
span.q { position: relative; }
button.qn { font: inherit; font-size: 0.8em; line-height: 1; color: var(--muted); background: none; border: 0;
  padding: 0 0.15em; margin-left: 0.1em; cursor: help; vertical-align: 0.15em; }
button.qn:hover, button.qn.open { color: var(--accent); }
button.qn:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; border-radius: 2px; }
button.qn.open::after, button.qn:focus-visible:not(.shut)::after {
  content: attr(aria-label); position: absolute; left: 0; top: calc(100% + 0.25rem); z-index: 5;
  width: max-content; max-width: 16rem; white-space: normal; text-align: left;
  font-family: var(--sans); font-size: 0.8rem; line-height: 1.35; color: var(--ink);
  background: var(--surface); border: 1px solid var(--grid); border-radius: 4px;
  padding: 0.3rem 0.5rem; box-shadow: 0 2px 8px rgb(0 0 0 / 0.12); }
` + LOGO_CSS + HERO_CSS + (OPEN_PROBLEMS ? OPEN_PROBLEMS_NAV_CSS + ARENA_CSS + `
/* the Arena switch (OP_SWITCH_SCRIPT), drawn by opButton; on while html.op-on */
/* one round pill around the switch and the word; on, both in the arena's amber on every page */
header.site nav a.op.op-toggle, header.site nav a.op.op-toggle:hover { position: relative; background: none; border: 1px solid var(--ink2); border-radius: 999px; padding: 0.2rem 0.85rem 0.2rem 0.25rem; color: var(--ink); font-weight: 600; gap: 0.5rem; font-size: 0.92rem; }
header.site nav a.op.op-toggle:hover { border-color: var(--flag); }
header.site nav a.op.op-toggle::before { content: none; }
header.site nav a.op.op-toggle i { width: 34px; height: 20px; border-radius: 999px; background: var(--grid); position: relative; transition: background .2s; flex: none; }
header.site nav a.op.op-toggle i::after { content: ""; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%; background: var(--surface); box-shadow: 0 1px 2px rgb(0 0 0 / 0.3); transition: transform .2s; }
.op-on header.site nav a.op.op-toggle { color: var(--ink); border-color: #ffb454; }
.op-on header.site nav a.op.op-toggle i { background: #ffb454; }
.op-on header.site nav a.op.op-toggle i::after { transform: translateX(14px); }
/* the table while marking: a solved instance greys out */
.leaderboard tbody.inst { transition: opacity .5s ease; }
.op-on .leaderboard tbody.inst:not([data-open]) { opacity: 0.35; }
@media (prefers-reduced-motion: reduce) { header.site nav a.op.op-toggle i, header.site nav a.op.op-toggle i::after, .leaderboard tbody.inst { transition: none; } }
` : "");
// /open-problems/'s own rules and those of its figure switches, in open-problems.css, which only
// that page links: every page carries the menu button, but not that page's figures.

// The stylesheet's URL carries a hash of its contents, so a new page never loads an old
// stylesheet from the cache.
const CSS_VERSION = createHash("sha1").update(CSS).digest("hex").slice(0, 10);

// ----------------------------------------------------------------------------- output
// A page's date is the day its content last changed, not the build's: write() hashes the page
// with PAGE_DATE where the date goes and without the stylesheet version, which changes on every
// build, keeps the previous deploy's date where the hash is the same (prevDates, from
// lastmod.json; see the sitemap below) and puts that date in. The sitemap's lastmod and the
// JSON-LD's dateModified are that date.
const pageDates = {};
function write(rel, content) {
  if (rel.endsWith("index.html")) {
    const u = "/" + rel.replace(/index\.html$/, "");
    const hash = createHash("sha1").update(content.replaceAll(CSS_VERSION, "")).digest("hex").slice(0, 16);
    const prev = prevDates[u];
    pageDates[u] = { hash, date: prev && prev.hash === hash ? prev.date : BUILT };
    content = content.replaceAll(PAGE_DATE, pageDates[u].date);
  }
  const file = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

fs.rmSync(OUT, { recursive: true, force: true });

write("index.html", homePage());
for (const p of picker()) write(`picker/${pickerSlug(p.file.model)}.json`, JSON.stringify(p.file));
{
  const page = instancesPage();
  for (const [from, to] of Object.entries(ROW_ALIASES)) {
    if (!page.includes(`id="${to}"`)) throw new Error(`row alias ${from}: no row ${to}`);
    if (page.includes(`id="${from}"`)) throw new Error(`row alias ${from}: the anchor is live again`);
  }
  write("instances/index.html", page);
}
// /tdl/ was the infinite lattices' own page until 2026-10-27; it forwards to the Table.
write("tdl/index.html", `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=/instances/">
<link rel="canonical" href="https://qmbl.org/instances/">
<title>Table &middot; QMBL</title>
<script>location.replace("/instances/" + location.hash);</script>
<p>The infinite lattices are on the <a href="/instances/">Table</a>.</p>
</html>
`);
for (const inst of tdlInstances)
  write(`api/tdl/${inst.instance_id}.json`, JSON.stringify({ ...apiInstance(inst), n_sites: "inf", tdl: undefined, url: `https://qmbl.org/instances/#x-${inst.instance_id.replace(/[^\w-]/g, "_")}` }, null, 2) + "\n");
write("rules/index.html", redirectPage(RULES, "Rules"));
write("data/index.html", redirectPage(DATA, "Data"));
write("contribute/index.html", contributePage());
// Open Problems is a switch on QMBL's own pages since 2026-11-11 (OP_SWITCH_SCRIPT): its old
// addresses, linked from the Open Problems README and papers, forward to the switched views.
if (OPEN_PROBLEMS) {
  write("open-problems/index.html", redirectPage("/?open", "Open Problems", "QMBL: Open Problems is QMBL with the Arena switch on"));
  write("open-problems/table/index.html", redirectPage("/instances/?open", "Open Problems: Table", "The open problems are QMBL's table with the Arena switch on"));
}
write("404.html", notFoundPage());
write("style.css", CSS);
write("favicon.svg", faviconSvg());
// Rendered once from favicon.svg (scripts/assets/); Safari and share sheets do not take SVG icons.
for (const png of ["apple-touch-icon.png", "favicon-32.png", "og.png"])
  fs.copyFileSync(path.join("scripts/assets", png), path.join(OUT, png));
fs.mkdirSync(path.join(OUT, "figures"), { recursive: true });
for (const [name] of FIGURES) for (const v of [name, `${name}-dark`])
  fs.copyFileSync(`figures/${v}.svg`, path.join(OUT, "figures", `${v}.svg`));
write("llms.txt", llmsTxt());
write(".nojekyll", "");
write("robots.txt", "User-agent: *\nAllow: /\nSitemap: https://qmbl.org/sitemap.xml\n");

for (const inst of instances) {
  write(`i/${inst.instance_id}/index.html`, instancePage(inst));
  write(`api/i/${inst.instance_id}.json`, JSON.stringify(apiInstance(inst), null, 2) + "\n");
}

// The API's summary keeps the `records` block for one release (DEPRECATED above), counted as
// until 2026-10-23: per instance the exact energy or else the lowest unflagged energy of any
// class (lowestOf), by its bound type, and why an instance has none (noRecordKey).
// data/_summary.json no longer carries it.
function deprecatedRecords() {
  const r = { held: 0, held_by_exact: 0, held_by_variational: 0, held_by_projected: 0, held_by_extrapolated: 0, held_by_approximate: 0,
    none_flagged: 0, none_sector_only: 0, none_unclassified: 0, none_no_rows: 0 };
  for (const inst of instances) {
    const rec = lowestOf(inst);
    if (rec) { r.held++; r[`held_by_${rec.bound_type}`]++; } else r[`none_${noRecordKey(inst)}`]++;
  }
  return r;
}
const apiSummary = { ...summary, records: deprecatedRecords() };
write("api/summary.json", JSON.stringify(apiSummary, null, 2) + "\n");
// One line per instance: api/instances.json, and without the deprecated fields the query files
// below (api/models.json, api/m/<model>.json, api/open.json).
function indexEntry(i, { deprecated = true } = {}) {
  const b = classBest(i);
  const f = perSiteDivisor(i);
  const perSiteOf = r => r && f != null ? r.energy / f : null;
  return {
    instance_id: i.instance_id, label: instanceLabel(i), model: i.model, lattice: i.lattice,
    n_sites: i.n_sites, boundary: i.boundary ?? null, params: i.params ?? {}, rows: i.rows.length,
    url: `https://qmbl.org${instUrl(i)}`, json: `https://qmbl.org${jsonUrl(i)}`,
    // has_exact, not exact_energy_per_site, says whether an exact energy exists: Impurity has no per-site energy.
    has_exact: b.exact != null,
    // Open Problems' rule (its scripts/targets.mjs isSolved): any exact row, flagged or not, solves an instance.
    open: !i.rows.some(r => r.bound_type === "exact"),
    exact_energy_per_site: perSiteOf(b.exact), exact_method: b.exact?.method ?? null, exact_ansatz: b.exact?.ansatz ?? null,
    ...Object.fromEntries(BEST_CLASSES.flatMap(c => [[`best_${c}_energy_per_site`, perSiteOf(b[c])], [`best_${c}_method`, b[c]?.method ?? null], [`best_${c}_ansatz`, b[c]?.ansatz ?? null]])),
    // Deprecated (DEPRECATED above).
    ...(deprecated ? {
      record_energy_per_site: perSiteOf(lowestOf(i)),
      record_method: lowestOf(i)?.method ?? null, record_ansatz: lowestOf(i)?.ansatz ?? null, record_method_detail: lowestOf(i)?.method_detail ?? null,
      record_bound_type: lowestOf(i)?.bound_type ?? null,
    } : {}),
  };
}
write("api/instances.json", JSON.stringify(instances.map(i => indexEntry(i)), null, 2) + "\n");

// The query files: static slices of api/instances.json, so a reader fetches one model or the
// open instances instead of the whole index. Same instances (finite lattices; the infinite
// ones stay in api/tdl/), same values, no deprecated fields.
const queryMeta = { built: BUILT, note: "Individual energies should be cited to the primary paper named on the row." };
const byModel = Map.groupBy(instances, i => i.model);
write("api/models.json", JSON.stringify({ ...queryMeta, models: [...byModel].map(([model, list]) => {
  const sizes = list.map(i => i.n_sites).filter(n => typeof n === "number");
  return {
    model, instances: list.length, rows: list.reduce((n, i) => n + i.rows.length, 0),
    exact: list.filter(i => classBest(i).exact).length, open: list.filter(i => indexEntry(i).open).length,
    lattices: [...new Set(list.map(i => i.lattice))].sort(), boundaries: [...new Set(list.map(i => i.boundary ?? null))],
    n_sites_min: sizes.length ? Math.min(...sizes) : null, n_sites_max: sizes.length ? Math.max(...sizes) : null,
    params: [...new Set(list.flatMap(i => Object.keys(i.params ?? {})))].sort(),
    json: `https://qmbl.org/api/m/${model}.json`,
  };
}) }, null, 2) + "\n");
for (const [model, list] of byModel)
  write(`api/m/${model}.json`, JSON.stringify({ ...queryMeta, model, instances: list.map(i => indexEntry(i, { deprecated: false })) }, null, 2) + "\n");
write("api/open.json", JSON.stringify({ ...queryMeta, note: `${queryMeta.note} Open: no exact row, flagged or not (the Open Problems list).`,
  instances: instances.map(i => indexEntry(i, { deprecated: false })).filter(i => i.open) }, null, 2) + "\n");

// QMBL: Open Problems as data: each target with its best values and whether the verifier can build
// it, every verified entry scored against the live target, every system scored (open_problems.mjs
// score, the same numbers as the pages and the Open Problems README).
if (OPEN_PROBLEMS) {
  const { targets, entries, systems } = scoreOpenProblems(OPEN_PROBLEMS, instances);
  const value = (r, inst) => {
    const f = perSiteDivisor(inst);
    return { bound_type: r.bound_type, energy_per_site: f == null ? null : r.energy / f, sigma_per_site: f == null || r.sigma == null ? null : r.sigma / f,
      method: r.method, ansatz: r.ansatz ?? null, reference: r.reference };
  };
  const entryOf = s => ({ instance_id: s.e.instance_id, system: s.e.system, team: s.e.team, ai_involvement: s.e.ai_involvement,
    ai_model: s.e.ai_model ?? null, harness: s.e.harness ?? null,
    energy_per_site: s.e.energy_per_site, sigma_per_site: s.e.sigma_per_site ?? null, measured: s.e.measured ?? null,
    gap: s.gap ?? null, new_record: !!s.record, first_state: !!s.first, solved: !!s.solved, live: !!s.live, flags: s.e.flags ?? [],
    compute: s.e.compute ?? null, links: s.e.links ?? null });
  write("api/open-problems.json", JSON.stringify({ ...queryMeta,
    note: `${queryMeta.note} The bar for an entry is the best variational value; the other best values are not upper bounds. How to enter: https://github.com/quantum-many-body-leaderboard/open-problems.`,
    targets: targets.map(x => ({ ...Object.fromEntries(Object.entries(indexEntry(x.inst, { deprecated: false })).filter(([k]) => !k.startsWith("best_") && !k.startsWith("exact_"))),
      best_variational: x.row ? value(x.row, x.inst) : null,
      first_state: x.first ? entryOf(entries.find(s => s.e === x.first)) : null,
      other_best: x.others.map(([, r]) => value(r, x.inst)),
      verifier: x.t.verifier })),
    entries: entries.map(entryOf), systems }, null, 2) + "\n");
}
write("api/qmbl.json", JSON.stringify({
  name: "QMBL: the Quantum Many-Body Leaderboard",
  url: "https://qmbl.org/", repository: REPO, license: "Apache-2.0", doi: DOI,
  built: BUILT, note: "Individual energies should be cited to the primary paper named on the row.",
  deprecated: DEPRECATED,
  summary: apiSummary, instances: instances.map(apiInstance),
}, null, 2) + "\n");

const urls = ["/", "/instances/", "/contribute/", ...instances.map(instUrl)];
write(`${INDEXNOW_KEY}.txt`, INDEXNOW_KEY);
write("lastmod.json", JSON.stringify({ built: BUILT, indexnow_key: INDEXNOW_KEY, pages: Object.fromEntries(urls.map(u => [u, pageDates[u]])) }) + "\n");
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>https://qmbl.org${u}</loc><lastmod>${pageDates[u].date}</lastmod></url>`).join("\n")}
</urlset>
`);

console.log(`${OUT}/: ${urls.length} pages (${instances.length} instances), ${summary.rows} energies, ${summary.best.exact} exact, ${BEST_CLASSES.map(c => summary.best[c]).join("/")} best ${BEST_CLASSES.join("/")}`);
