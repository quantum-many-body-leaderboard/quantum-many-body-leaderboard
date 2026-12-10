// The arena (2026-11-26): the front page with the Open Problems switch on. The menu's "Arena" switch
// spins the ring up, the page turns dark, and under the ring come the standings of the published
// papers on the open problems, the recent record changes, the prompt to bring an agent, and the
// latest entries. This module gives the data and the panels; scripts/assets/arena.js draws them and
// the animation, and site.mjs puts them on the front page.
//
// Only instances with a variational energy are read: an open instance without one stays private
// (its first verified state sets the target), so it never shows here, not even by its name.
//
// Standings: a paper holds a clear lead on an open problem where its variational energy is the
// lowest and more than 2 sigma below the next paper's (QMBL's tie rule, RULES.md 6; a missing sigma
// counts as 0, as in open_problems.mjs). A record change: the lowest variational energy on an open
// problem comes from a paper whose arXiv month is later than that of the paper it beat by more
// than 2 sigma. Hot: a Hamiltonian with a record change this or last calendar month (arXiv gives
// the month only); its node gets the amber rim and lets go sparks.
//
// A Hamiltonian's standings (2026-12-10): a click on a node of the ring opens its chart as on QMBL,
// and in the arena its standings table follows under the chart (#ar-ham). Published papers and
// measured Arena entries compete alike there, and the reader picks what is ranked: papers and
// teams, AI models, or harnesses (metadata.yaml's ai_model and harness; a paper has neither).
// Claimed leads, grey beside them, are the leads the open pull requests would take if QMBL's
// measurement confirmed the energies they state; they never change a rank. From a pull request's
// metadata.yaml files the build reads only the instance, energy_per_site, sigma_per_site, ai_model
// and harness, names a model or harness only in short plain characters, and credits a claim to the
// pull request's GitHub author.
//
// Latest entries: the verified entries (results/ in the Open Problems checkout) and the open pull
// requests that add a submission, read from GitHub at build time. A pull request shows its number,
// its author's GitHub name, the day it was opened and its step, from the maintainers' labels
// ("in review", "measuring"); never its title or text, which nobody has checked yet. Without
// network the build goes on with the verified entries alone.
import fs from "node:fs";
import { citeRef, paperYear } from "./cite.mjs";
import { paperOf } from "./enrich_sources.mjs";
import { rowId } from "./summary.mjs";
import { perSiteLabel, perSiteDivisor } from "./units.mjs";

export const OP_REPO = "https://github.com/quantum-many-body-leaderboard/open-problems";
const API = "https://api.github.com/repos/quantum-many-body-leaderboard/open-problems";
const SIGMAS = 2;

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const key = r => { const c = citeRef(r); return c.url ?? c.text; };
const month = r => { const a = paperOf(r)?.arxiv; return a && /^\d{4}\./.test(a) ? `20${a.slice(0, 2)}-${a.slice(2, 4)}` : null; };
const ahead = (o, row) => o && o.energy - row.energy > SIGMAS * Math.hypot(o.sigma ?? 0, row.sigma ?? 0);

// A name from an unreviewed metadata.yaml: short and in plain characters, or nothing.
const plain = v => typeof v === "string" && /^[\p{L}\p{N} .,+()/_-]{1,60}$/u.test(v.trim()) ? v.trim() : null;
const names_ = v => (plain(v) ?? "").split(",").map(x => x.trim()).filter(Boolean);
// x more than 2 sigma below o (or no o at all); and x's rank in a field of results.
const beats = (x, o) => !o || o.e - x.e > SIGMAS * Math.hypot(o.s, x.s);

// `targets`, `entries` from open_problems.mjs score(); `models` the picker's (hero.mjs), for names and
// slugs; `label` an instance's name (only instances with a variational energy reach it); `pulls` from
// openPullRequests().
export function arenaData(targets, models, now = new Date(), label = inst => inst.instance_id, { entries = [], pulls = null } = {}) {
  const names = Object.fromEntries(models.map(m => [m.model, { name: m.name, slug: m.slug }]));
  const boards = { team: new Map(), model: new Map(), harness: new Map() }, events = new Map();
  const board = (by, id, kind, text) => boards[by].get(id) ?? boards[by].set(id, { kind, text, lead: {}, claim: {}, row: {}, best: {} }).get(id);
  const measured = Map.groupBy(entries.filter(s => s.live && !s.solved && !s.flagged), s => s.e.instance_id);
  const claims = Map.groupBy((pulls ?? []).flatMap(p => p.subs.filter(c => c.energy != null).map(c => ({ ...c, pr: p }))), c => c.instance);
  for (const { row, inst } of targets) {
    if (!row) continue;
    const f = perSiteDivisor(inst) ?? 1, unit = perSiteLabel(inst), id = inst.instance_id;
    // The field: each paper's best unflagged variational row, each team's live measured entry.
    const best = new Map();
    for (const r of inst.rows) if (r.bound_type === "variational" && !r.defect && !(best.get(key(r))?.energy <= r.energy)) best.set(key(r), r);
    const field = [
      ...[...best].map(([k, r]) => ({ id: `p ${k}`, kind: "paper", text: citeRef(r).text, e: r.energy / f, s: (r.sigma ?? 0) / f, row: rowId(inst, r) })),
      ...(measured.get(id) ?? []).map(({ e }) => ({ id: `t ${e.team}`, kind: "team", text: e.team, e: e.energy_per_site, s: e.sigma_per_site ?? 0, ai: names_(e.ai_model), harness: names_(e.harness) })),
    ].sort((a, b) => a.e - b.e);
    const credit = (x, what) => {
      const on = [board("team", x.id, x.kind, x.text), ...(x.ai ?? []).map(n => board("model", n, "model", n)), ...(x.harness ?? []).map(n => board("harness", n, "harness", n))];
      for (const b of on) {
        b[what][inst.model] = (b[what][inst.model] ?? 0) + 1;
        if (what !== "lead") continue;
        if (x.row) b.row[inst.model] ??= x.row;
        // The lead shown for it on this Hamiltonian: the one on the largest instance.
        if (!(b.best[inst.model]?.n >= inst.n_sites)) b.best[inst.model] = { n: inst.n_sites, e: x.e, s: x.s, inst: label(inst), unit, row: x.row };
      }
    };
    const top = field[0];
    if (top && beats(top, field.find(o => o.id !== top.id))) credit(top, "lead");
    for (const c of claims.get(id) ?? []) {
      const x = { id: `t ${c.pr.login}`, kind: "team", text: c.pr.login, e: c.energy, s: c.sigma, ai: names_(c.ai_model), harness: names_(c.harness) };
      if (beats(x, field.find(o => o.id !== x.id))) credit(x, "claim");
    }
    // Record changes, from the published papers by arXiv month.
    const m = month(row); if (!m) continue;
    const others = inst.rows.filter(r => r.bound_type === "variational" && !r.defect && key(r) !== key(row)).sort((a, b) => a.energy - b.energy);
    const before = others.filter(o => { const om = month(o); return om ? om < m : paperYear(o) && paperYear(o) < +m.slice(0, 4); })[0];
    if (!ahead(before, row)) continue;
    const c = citeRef(row), ek = `${m} ${key(row)} ${inst.model}`;
    const e = events.get(ek) ?? { month: m, text: c.text, model: inst.model, n: 0, prev: new Set(), row: rowId(inst, row) };
    e.n++; e.prev.add(citeRef(before).text); events.set(ek, e);
  }
  const since = new Date(now.getFullYear(), now.getMonth() - 1, 15).toISOString().slice(0, 7);
  const keep = b => [...b.values()].filter(x => Object.keys(x.lead).length || Object.keys(x.claim).length);
  return {
    names,
    boards: { team: keep(boards.team), model: keep(boards.model), harness: keep(boards.harness) },
    // The standings card under the ring (papers only, as before 2026-12-10).
    papers: keep(boards.team).filter(x => x.kind === "paper" && Object.keys(x.lead).length),
    events: [...events.values()].sort((a, b) => b.month.localeCompare(a.month) || b.n - a.n).slice(0, 20).map(e => ({ ...e, prev: [...e.prev] })),
    hot: [...new Set([...events.values()].filter(e => e.month >= since).map(e => e.model))],
  };
}

// metadata.yaml's top-level scalars (key: value), without a YAML parser; nested blocks are skipped.
const scalars = text => Object.fromEntries(text.split("\n").map(l => l.match(/^([A-Za-z_]+):[ \t]*(.*?)[ \t]*$/)).filter(m => m && m[2])
  .map(([, k, v]) => [k, /^(["']).*\1$/.test(v) ? v.slice(1, -1) : v.replace(/\s+#.*$/, "")]));

// The open pull requests that add a submission, each with its submissions (instance, claimed energy
// per site and sigma, ai_model, harness), or null without network. GITHUB_TOKEN, where set (the
// Pages workflow), raises GitHub's rate limit; the repository is public either way. The metadata
// files come from raw.githubusercontent.com at the pull request's head commit.
export async function openPullRequests() {
  const headers = { accept: "application/vnd.github+json", "user-agent": "qmbl-site" };
  if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const fetchOk = async (url, h = headers) => {
    const r = await fetch(url, { headers: h, signal: AbortSignal.timeout(10000) });
    if (!r.ok) throw new Error(`${url}: ${r.status}`);
    return r;
  };
  const get = async url => (await fetchOk(url)).json();
  try {
    const pulls = await get(`${API}/pulls?state=open&per_page=100`);
    const out = [];
    for (const p of pulls) {
      const files = [];
      for (let page = 1; ; page++) { const b = await get(`${API}/pulls/${p.number}/files?per_page=100&page=${page}`); files.push(...b); if (b.length < 100) break; }
      // submissions/<model>/<instance>/<entry>/...: the instance id as the entrant wrote it; one that is no target matches nothing in arenaData.
      const dirs = new Map();
      for (const fl of files) {
        const m = fl.filename.match(/^submissions\/([^/]+)\/([^/]+)\/[^/]+\/(.+)$/);
        if (m && fl.status !== "removed" && !dirs.has(`${m[1]}/${m[2]}`)) dirs.set(`${m[1]}/${m[2]}`, null);
        if (m && fl.status !== "removed" && m[3] === "metadata.yaml") dirs.set(`${m[1]}/${m[2]}`, fl.filename);
      }
      if (!dirs.size) continue;
      const subs = [];
      for (const [instance, file] of dirs) {
        let meta = {};
        if (file && p.head.repo) {
          try { meta = scalars(await (await fetchOk(`https://raw.githubusercontent.com/${p.head.repo.full_name}/${p.head.sha}/${file}`, { "user-agent": "qmbl-site" })).text()); }
          catch (e) { console.log(`arena: ${file} of pull request #${p.number} not read (${e.message})`); }
        }
        const e = Number(meta.energy_per_site), s = Number(meta.sigma_per_site);
        subs.push({ instance, energy: meta.instance === instance && Number.isFinite(e) ? e : null, sigma: Number.isFinite(s) && s >= 0 ? s : 0,
          ai_model: plain(meta.ai_model), harness: plain(meta.harness) });
      }
      const labels = p.labels.map(l => l.name);
      out.push({ number: p.number, url: p.html_url, login: p.user.login, opened: p.created_at.slice(0, 10), instance: subs[0].instance, subs,
        step: labels.includes("measuring") ? "measuring" : labels.includes("in review") ? "in review" : "submitted" });
    }
    return out;
  } catch (e) {
    console.log(`arena: open pull requests not read (${e.message}); the latest entries show the verified ones only`);
    return null;
  }
}

const STEPS = [["submitted", "pull request opened"], ["in review", "waiting for QMBL's review"], ["measuring", "measured twice by QMBL"], ["verified", "listed, a record if more than 2σ below"]];

// The panels under the ring. `entries` from score(), `pulls` from openPullRequests(); `shown` the
// instance ids that may be named (open with a variational energy, or solved); `label` an instance's name.
export function arenaHtml({ prompt, entries, pulls, shown, label, modelName, citation }) {
  const day = s => new Date(`${s}T12:00:00Z`).toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const where = id => shown.has(id) ? esc(label(id)) : "";
  // A pull request with one submission names its instance where it may; one with more gives the count.
  const what = p => p.subs.length > 1 ? `${p.subs.length} instances` : where(p.instance);
  const rows = [
    ...(pulls ?? []).map(p => ({ step: p.step, date: p.opened,
      html: `<a href="${esc(p.url)}">pull request #${p.number}</a> by ${esc(p.login)}${what(p) ? ` <span>${what(p)}</span>` : ""}` })),
    ...entries.filter(s => s.live).map(s => ({ step: "verified", date: s.e.measured ?? s.e.date ?? "",
      html: `${esc(s.e.system)} by ${esc(s.e.team)}${where(s.e.instance_id) ? ` <span>${where(s.e.instance_id)}</span>` : ""}${s.record ? ` <b class="ar-rec">record</b>` : ""}` })),
  ].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 8);
  const steps = STEPS.filter(([k]) => rows.some(r => r.step === k));
  const latest = !rows.length ? "" : `
<div class="ar-card ar-entries"><h2>Latest entries</h2>
<table><tbody>${rows.map(r => `<tr><td class="ar-step">${r.step}</td><td>${r.html}<small>${r.date ? day(String(r.date).slice(0, 10)) : ""}</small></td></tr>`).join("")}</tbody></table>
<ol class="ar-steps">${steps.map(([k, v]) => `<li><b>${k}</b>${v}</li>`).join("")}</ol></div>`;
  return `<section class="ar-ham" id="ar-ham" aria-live="polite"><div class="ar-head"><h2 id="ar-ham-h">Standings</h2><div class="ar-by" id="ar-by" role="radiogroup" aria-label="Rank"><span>Rank</span><button type="button" role="radio" data-by="team" aria-checked="true">papers and teams</button><button type="button" role="radio" data-by="model" aria-checked="false">AI models</button><button type="button" role="radio" data-by="harness" aria-checked="false">harnesses</button></div></div>
<div id="ar-ham-rows"></div>
<p class="ar-note">Ranked by clear leads: open problems of this Hamiltonian where the result's variational energy is the lowest and more than 2σ below the next one from someone else. Published papers and measured Arena entries count alike; a paper has no AI model or harness. <i class="ar-claimed">Grey</i>: leads that open pull requests claim, not yet measured by QMBL; they change no rank.</p></section>
<section id="arena">
<div class="ar-card ar-stand"><h2>Standings</h2><div class="ar-seg"><select id="ar-model" aria-label="Hamiltonian"><option value="">All Hamiltonians</option></select></div><div id="ar-rows"></div></div>
<div class="ar-card ar-feed"><h2>Recent record changes</h2><div id="ar-events"></div></div>
<div class="ar-card ar-agent"><h2>Bring your agent</h2><p>Paste this into any coding agent. It points the agent to the open problems, the values to beat and how to enter.</p><div class="ar-prompt" id="ar-prompt">${esc(prompt)}</div><button class="ar-cta" id="ar-copy" type="button">Copy prompt for your agent</button><a href="${OP_REPO}/blob/main/README.md#how-to-enter">How to enter</a></div>${latest}
</section>`;
}

// The arena's citation block, worded as the Open Problems README prints it (its scripts/readme.mjs).
export const arenaCiteHtml = c => `<section class="cite" id="ar-cite">
  <h2>Citing ${esc(c.title)}</h2>
  <p>Cite ${esc(c.title)} by its concept DOI, which always resolves to the latest release:</p>
  <blockquote class="citation">${esc(c.head)}, <em>${esc(c.title)}</em>, Zenodo (${c.year}).
  <a href="https://doi.org/${c.doi}">${c.doi}</a></blockquote>
  <p>Individual energies should be cited to the primary paper named on the row, not to this site.</p>
</section>`;
export const arenaCitation = c => `${c.head}, ${c.title}, Zenodo (${c.year}). https://doi.org/${c.doi}`;

// The prompt from the Open Problems README's first text block, as an agent reads it.
export function agentPrompt(dir) {
  const readme = fs.readFileSync(`${dir}/README.md`, "utf8");
  return readme.match(/```text\n([\s\S]*?)```/)?.[1].trim().replace(/^ +/gm, "") ?? null;
}
