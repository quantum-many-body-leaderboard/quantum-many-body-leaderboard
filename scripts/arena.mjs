// The arena (2026-11-26): the front page with the Open Problems switch on. The menu's "Arena" switch
// spins the ring up, the page turns dark, and under the ring come the standings (papers and teams,
// or AI agents), one Latest list of the papers' record changes and the Arena entries, and the prompt
// to bring an agent; a click on a Hamiltonian shows its own standings in place of QMBL's chart
// (2026-12-19). This module gives the data and the panels; scripts/assets/arena.js draws them and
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
// teams, or AI agents (metadata.yaml's ai_model and harness together, agentsOf; a paper has none).
// Claimed leads, grey beside them, are the leads the open pull requests would take if QMBL's
// measurement confirmed the energies they state; they never change a rank. From a pull request's
// metadata.yaml files the build reads only the instance, energy_per_site, sigma_per_site, team,
// ai_model and harness, and names a team, model or harness only in short plain characters (a team
// that is not falls back to the pull request's GitHub author).
//
// Arena entries in Latest: the verified entries (results/ in the Open Problems checkout) and the open pull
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
// A QMBL row copied from a verified open-problems entry (source "open-problems:...", added as an
// unpublished row since 2026-12-19, QMBL 4dc34653): the arena counts the entry itself, so the row is
// left out; counted twice, the two tie and neither holds the lead.
const fromArena = r => String(r.source ?? "").startsWith("open-problems:");
const ahead = (o, row) => o && o.energy - row.energy > SIGMAS * Math.hypot(o.sigma ?? 0, row.sigma ?? 0);

// A name from an unreviewed metadata.yaml: short and in plain characters, or nothing.
const plain = v => typeof v === "string" && /^[\p{L}\p{N} .,+()/_-]{1,60}$/u.test(v.trim()) ? v.trim() : null;
// An entry's AI agents: each AI model it names (several split at "," or "+") with its harness as one name ("Claude Opus 5.5 ·
// Claude Code"), so an entry that lists two models counts for both; the harness alone where the
// model is not given or is the harness itself. A name open-problems' agents.json lists, in any of
// its spellings, becomes that listed name (`agentName`, open_problems.mjs), so one agent is one row;
// another name stays as written. A name is looked up in both lists, since an agent product such as
// Devin appears as model or as harness. "none", "unknown" and "n/a" count as not given.
const agentsOf = (model, harness, agentName) => {
  const name = (v, field) => { const p = plain(v); return !p || /^(none|unknown|n\/a)$/i.test(p) ? null : agentName?.(field, p) ?? agentName?.(field === "harness" ? "ai_model" : "harness", p) ?? p; };
  const h = name(harness, "harness"), ms = (plain(model) ?? "").split(/[,+]/).map(m => name(m, "ai_model")).filter(Boolean);
  return [...new Set(ms.length ? ms.map(m => !h || m === h ? m : `${m} · ${h}`) : h ? [h] : [])];
};
// x more than 2 sigma below o (or no o at all); and x's rank in a field of results.
const beats = (x, o) => !o || o.e - x.e > SIGMAS * Math.hypot(o.s, x.s);

// `targets`, `entries` from open_problems.mjs score(); `models` the picker's (hero.mjs), for names and
// slugs; `label` an instance's name (only instances with a variational energy reach it); `pulls` from
// openPullRequests().
export function arenaData(targets, models, now = new Date(), label = inst => inst.instance_id, { entries = [], pulls = null, agentName = null } = {}) {
  const names = Object.fromEntries(models.map(m => [m.model, { name: m.name, slug: m.slug }]));
  const boards = { team: new Map(), agent: new Map() }, events = new Map();
  const board = (by, id, kind, text) => boards[by].get(id) ?? boards[by].set(id, { kind, text, lead: {}, claim: {}, jump: {}, jumpClaim: {}, row: {}, url: {}, best: {} }).get(id);
  const measured = Map.groupBy(entries.filter(s => s.live && !s.solved && !s.flagged), s => s.e.instance_id);
  const claims = Map.groupBy((pulls ?? []).flatMap(p => p.subs.filter(c => c.energy != null).map(c => ({ ...c, pr: p }))), c => c.instance);
  for (const { row, inst } of targets) {
    if (!row) continue;
    const f = perSiteDivisor(inst) ?? 1, unit = perSiteLabel(inst), id = inst.instance_id;
    // The field: each paper's best unflagged variational row, each team's live measured entry.
    const best = new Map();
    for (const r of inst.rows) if (r.bound_type === "variational" && !r.defect && !fromArena(r) && !(best.get(key(r))?.energy <= r.energy)) best.set(key(r), r);
    const field = [
      ...[...best].map(([k, r]) => ({ id: `p ${k}`, kind: "paper", text: citeRef(r).text, e: r.energy / f, s: (r.sigma ?? 0) / f, row: rowId(inst, r) })),
      ...(measured.get(id) ?? []).map(({ e }) => ({ id: `t ${e.team}`, kind: "team", text: e.team, e: e.energy_per_site, s: e.sigma_per_site ?? 0, agents: agentsOf(e.ai_model, e.harness, agentName), url: `${OP_REPO}/blob/main/results/${e.file}`, date: String(e.measured ?? e.date ?? "").slice(0, 10) || null })),
    ].sort((a, b) => a.e - b.e);
    // A lead's jump: how far below the next result from someone else, relative to that result
    // ((E_next - E) / |E_next|); summed per Hamiltonian, so the page shows the mean on hover. A lead
    // with no other result on its instance (a first state) has no jump.
    const credit = (x, what, next) => {
      const on = [board("team", x.id, x.kind, x.text), ...(x.agents ?? []).map(n => board("agent", n, "agent", n))];
      for (const b of on) {
        // An Arena team's or AI agent's first entry, measured or claimed: its month shows beside its name.
        if (x.date && !(b.since <= x.date)) b.since = x.date;
        b[what][inst.model] = (b[what][inst.model] ?? 0) + 1;
        const jk = what === "lead" ? "jump" : "jumpClaim";
        if (next) b[jk][inst.model] = (b[jk][inst.model] ?? 0) + (next.e - x.e) / Math.abs(next.e);
        // Where its name links on this Hamiltonian: a paper's table row, else its first verified
        // entry, else (only claims) its first pull request.
        if (what === "claim") { b.url[inst.model] ??= x.url; continue; }
        if (x.row) b.row[inst.model] ??= x.row;
        else if (x.url && !b.best[inst.model]?.url) b.url[inst.model] = x.url;
        // The lead shown for it on this Hamiltonian: the one on the largest instance.
        if (!(b.best[inst.model]?.n >= inst.n_sites)) b.best[inst.model] = { n: inst.n_sites, e: x.e, s: x.s, inst: label(inst), unit, row: x.row, url: x.url };
      }
    };
    const top = field[0];
    const next = top && field.find(o => o.id !== top.id);
    if (top && beats(top, next)) credit(top, "lead", next);
    for (const c of claims.get(id) ?? []) {
      const x = { id: `t ${c.team}`, kind: "team", text: c.team, e: c.energy, s: c.sigma, agents: agentsOf(c.ai_model, c.harness, agentName), url: c.pr.url, date: c.pr.opened };
      const o = field.find(o => o.id !== x.id);
      if (beats(x, o)) credit(x, "claim", o);
    }
    // Record changes, from the published papers by arXiv month.
    const m = month(row); if (!m) continue;
    const others = inst.rows.filter(r => r.bound_type === "variational" && !r.defect && !fromArena(r) && key(r) !== key(row)).sort((a, b) => a.energy - b.energy);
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
    boards: { team: keep(boards.team), agent: keep(boards.agent) },
    // The standings card under the ring (papers only, as before 2026-12-10).
    papers: keep(boards.team).filter(x => x.kind === "paper" && Object.keys(x.lead).length),
    events: [...events.values()].sort((a, b) => b.month.localeCompare(a.month) || b.n - a.n).slice(0, 20).map(e => ({ ...e, prev: [...e.prev] })),
    hot: [...new Set([...events.values()].filter(e => e.month >= since).map(e => e.model))],
  };
}

// metadata.yaml's top-level scalars (key: value), without a YAML parser; nested blocks are skipped.
const scalars = text => Object.fromEntries(text.split("\n").map(l => l.match(/^([A-Za-z_]+):[ \t]*(.*?)[ \t]*$/)).filter(m => m && m[2])
  .map(([, k, v]) => [k, /^(["']).*\1$/.test(v) ? v.slice(1, -1) : v.replace(/\s+#.*$/, "")]));

// The files of a unified diff: each path, whether the diff deletes it, and its added lines (the
// whole file where the diff creates it).
const diffFiles = text => text.split(/^diff --git /m).slice(1).map(chunk => {
  const at = chunk.search(/^@@/m);
  return { path: chunk.match(/^\+\+\+ b\/(.+)$/m)?.[1] ?? chunk.match(/^a\/\S+ b\/(\S+)/)?.[1], gone: /^deleted file mode/m.test(chunk),
    created: /^new file mode/m.test(chunk), text: at < 0 ? "" : chunk.slice(at).split("\n").filter(l => l.startsWith("+")).map(l => l.slice(1)).join("\n") };
});

// The open pull requests that add a submission, each with its submissions (instance, claimed energy
// per site and sigma, team, ai_model, harness), or null without network. One call to GitHub's API lists
// them (GITHUB_TOKEN, where set in the Pages workflow, raises its rate limit; the repository is
// public either way); each one's files and new metadata.yaml come from its .diff, which does not
// count against that limit, and a metadata.yaml the diff only changes from raw.githubusercontent.com
// at the pull request's head commit. A pull request that cannot be read is listed with one
// submission and no claim, so it still shows in Latest.
export async function openPullRequests() {
  const headers = { accept: "application/vnd.github+json", "user-agent": "qmbl-site" };
  if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  // GitHub took 10.8 s for the list of 65 pull requests on 2026-12-19, so 30 s. Its .diff pages
  // answer 429 after some 50 in a row, and now and then 503 (2026-12-19): then wait as told (Retry-After, else 60 s, at
  // most 2 min) and try again, three times in all; a dropped connection or a timeout after 10 s.
  // The body is read inside the retry too: GitHub also cuts a response off halfway ("terminated").
  const fetchOk = async (url, h = headers) => {
    for (let k = 1; ; k++) {
      let r, body;
      try { r = await fetch(url, { headers: h, signal: AbortSignal.timeout(30000) }); if (r.ok) body = await r.text(); }
      catch (e) { if (k === 3) throw e; await new Promise(go => setTimeout(go, 10000)); continue; }
      if (r.ok) return { json: async () => JSON.parse(body), text: async () => body };
      if ((r.status !== 429 && r.status < 500) || k === 3) throw new Error(`${url}: ${r.status}`);
      await new Promise(go => setTimeout(go, Math.min(120, Number(r.headers.get("retry-after")) || 60) * 1000));
    }
  };
  let pulls = [];
  try {
    for (let page = 1; ; page++) { const b = await (await fetchOk(`${API}/pulls?state=open&per_page=100&page=${page}`)).json(); pulls.push(...b); if (b.length < 100) break; }
  } catch (e) {
    console.log(`arena: open pull requests not read (${e.message}); Latest shows the verified entries only`);
    return null;
  }
  const out = [];
  for (const p of pulls) {
    const labels = p.labels.map(l => l.name);
    const pr = { number: p.number, url: p.html_url, login: p.user.login, opened: p.created_at.slice(0, 10),
      step: labels.includes("measuring") ? "measuring" : labels.includes("in review") ? "in review" : "submitted" };
    let files;
    try { files = diffFiles(await (await fetchOk(`${p.html_url}.diff`, { "user-agent": "qmbl-site" })).text()); }
    catch (e) { console.log(`arena: pull request #${p.number} not read (${e.message})`); out.push({ ...pr, instance: null, subs: [{ instance: null, energy: null }] }); continue; }
    // submissions/<model>/<instance>/<entry>/...: the instance id as the entrant wrote it; one that is no target matches nothing in arenaData.
    const dirs = new Map();
    for (const f of files) {
      const m = f.path?.match(/^submissions\/([^/]+)\/([^/]+)\/[^/]+\/(.+)$/);
      if (!m || f.gone) continue;
      if (!dirs.has(`${m[1]}/${m[2]}`)) dirs.set(`${m[1]}/${m[2]}`, null);
      if (m[3] === "metadata.yaml") dirs.set(`${m[1]}/${m[2]}`, f);
    }
    if (!dirs.size) continue;
    const subs = [];
    for (const [instance, f] of dirs) {
      let meta = {};
      if (f?.created) meta = scalars(f.text);
      else if (f && p.head.repo) {
        try { meta = scalars(await (await fetchOk(`https://raw.githubusercontent.com/${p.head.repo.full_name}/${p.head.sha}/${f.path}`, { "user-agent": "qmbl-site" })).text()); }
        catch (e) { console.log(`arena: ${f.path} of pull request #${p.number} not read (${e.message})`); }
      }
      const e = Number(meta.energy_per_site), s = Number(meta.sigma_per_site);
      subs.push({ instance, energy: meta.instance === instance && Number.isFinite(e) ? e : null, sigma: Number.isFinite(s) && s >= 0 ? s : 0,
        team: plain(meta.team) ?? p.user.login, ai_model: meta.ai_model, harness: meta.harness });
    }
    out.push({ ...pr, instance: subs[0].instance, subs });
  }
  return out;
}

// Under a Hamiltonian's standings (Tristan's wording, 2026-12-19).
const RANK_NOTE = "Ranking the number of state-of-the-art variational energies for Hamiltonians without exact solutions. A clear lead is more than 2σ below the next energy from someone else.";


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
    // Verified entries of one system and team measured on one day: one row, with the count.
    ...[...Map.groupBy(entries.filter(s => s.live), s => `${s.e.system}\n${s.e.team}\n${String(s.e.measured ?? s.e.date ?? "").slice(0, 10)}`).values()].map(g => {
      const s = g[0], n = g.length, rec = g.filter(x => x.record).length;
      return { step: "verified", date: s.e.measured ?? s.e.date ?? "",
        html: `${esc(s.e.system)} by ${esc(s.e.team)}${n > 1 ? ` <span>${n} instances</span>` : where(s.e.instance_id) ? ` <span>${where(s.e.instance_id)}</span>` : ""}${rec ? ` <b class="ar-rec">${n > 1 ? `${rec} record${rec === 1 ? "" : "s"}` : "record"}</b>` : ""}` };
    }),
  ].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  // The Arena entries for the feed, which arena.js merges with the record changes of the papers.
  const feed = rows.map(r => ({ date: String(r.date).slice(0, 10), day: r.date ? day(String(r.date).slice(0, 10)) : "", step: r.step, html: r.html }));
  const latest = `
<div class="ar-card ar-feed"><div class="ar-head"><h2>Latest</h2><div class="ar-by" id="ar-feed-by" role="radiogroup" aria-label="Show"><button type="button" role="radio" data-k="" aria-checked="true">all</button><button type="button" role="radio" data-k="paper" aria-checked="false">papers</button><button type="button" role="radio" data-k="arena" aria-checked="false">Arena entries</button></div></div>
<div id="ar-events"></div></div>
<script type="application/json" id="arena-feed">${JSON.stringify(feed).replace(/</g, "\\u003c")}</script>`;
  return `<a class="ar-down" id="ar-down" href="#arena" hidden>Standings and latest ↓</a>
<section class="ar-ham" id="ar-ham" aria-live="polite"><div class="ar-head"><h2 id="ar-ham-h">Standings</h2><div class="ar-by" id="ar-by" role="radiogroup" aria-label="Rank"><span>Rank</span><button type="button" role="radio" data-by="team" aria-checked="true">papers and teams</button><button type="button" role="radio" data-by="agent" aria-checked="false">AI agents</button></div></div>
<div id="ar-ham-rows"></div>
<p class="ar-note">${RANK_NOTE}</p></section>
<section id="arena">
<div class="ar-card ar-stand"><div class="ar-head"><h2>Standings</h2><div class="ar-by" id="ar-by2" role="radiogroup" aria-label="Rank"><span>Rank</span><button type="button" role="radio" data-by="team" aria-checked="true">papers and teams</button><button type="button" role="radio" data-by="agent" aria-checked="false">AI agents</button></div></div><div class="ar-seg"><select id="ar-model" aria-label="Hamiltonian"><option value="">All Hamiltonians</option></select></div><div id="ar-rows"></div></div>
${latest}
<div class="ar-card ar-agent"><h2>Bring your agent</h2><p>Paste this into any coding agent. It points the agent to the open problems, the values to beat and how to enter.</p><div class="ar-prompt" id="ar-prompt">${esc(prompt)}</div><button class="ar-cta" id="ar-copy" type="button">Copy prompt for your agent</button><a href="${OP_REPO}/blob/main/README.md#how-to-enter">How to enter</a></div>
</section>`;
}

// The prompt from the Open Problems README's first text block, as an agent reads it.
export function agentPrompt(dir) {
  const readme = fs.readFileSync(`${dir}/README.md`, "utf8");
  return readme.match(/```text\n([\s\S]*?)```/)?.[1].trim().replace(/^ +/gm, "") ?? null;
}
