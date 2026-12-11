// Regenerate the Contributors block in README.md (2026-12-11): everyone whose issue or pull request
// led to a change in a public repository of the quantum-many-body-leaderboard organisation, as
// CONTRIBUTING.md (Credit) promises. Run by hand, `node scripts/contributors.mjs`, in the pull
// request that lands such a change; build.sh does not run it, since main takes changes through pull
// requests only and the block changes only when someone new contributes.
//
// Two sources:
// - pull requests: the author of every merged pull request, read from GitHub;
// - issues: scripts/contributors.json lists each issue that led to a change, as repository, issue
//   number and the commit or pull request that made the change. Whether an issue led to a change
//   needs a reader, so the agent or maintainer that lands the change adds the issue there, in the
//   same pull request. An issue still open, or closed without a change, is not listed.
//
// The maintainers' GitHub account ids in contributors.json are left out: QMBL's authors are
// credited under Citing. Accounts are matched by id, which survives a rename. Bots are left out.
// Contributors are shown as avatars linked to their GitHub profile, in the order of their first
// contribution, with the GitHub name as hover text. Without network the script stops and leaves
// README.md as it was. GITHUB_TOKEN, where set, raises GitHub's rate limit.
import fs from "node:fs";

const ORG = "quantum-many-body-leaderboard";
const BEGIN = "<!-- contributors:start -->";
const END = "<!-- contributors:end -->";
const PER_LINE = 10;

const headers = { accept: "application/vnd.github+json", "user-agent": "qmbl-contributors" };
if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
const get = async url => {
  const r = await fetch(url, { headers, signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r.json();
};
const getAll = async url => {
  const out = [];
  for (let page = 1; ; page++) {
    const batch = await get(`${url}${url.includes("?") ? "&" : "?"}per_page=100&page=${page}`);
    out.push(...batch);
    if (batch.length < 100) return out;
  }
};
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const config = JSON.parse(fs.readFileSync("scripts/contributors.json", "utf8"));
const maintainers = new Set(config.maintainers);

// login, id and the date of the first contribution, per account id.
const people = new Map();
const add = (user, date) => {
  if (user.type === "Bot" || maintainers.has(user.id)) return;
  const known = people.get(user.id);
  if (!known || date < known.first) people.set(user.id, { id: user.id, login: user.login, first: date });
};

const repos = (await getAll(`https://api.github.com/orgs/${ORG}/repos?type=public`)).filter(r => !r.fork && !r.archived);
for (const repo of repos) {
  for (const p of await getAll(`https://api.github.com/repos/${ORG}/${repo.name}/pulls?state=closed`)) {
    if (p.merged_at) add(p.user, p.created_at);
  }
}
for (const { repo, issue } of config.issues) {
  const i = await get(`https://api.github.com/repos/${ORG}/${repo}/issues/${issue}`);
  if (i.state !== "closed") throw new Error(`${repo}#${issue} is still open; list it in contributors.json once its change lands`);
  add(i.user, i.created_at);
}

const list = [...people.values()].sort((a, b) => a.first.localeCompare(b.first) || a.login.localeCompare(b.login));
const tiles = list.map(p => `<a href="https://github.com/${esc(p.login)}"><img src="https://avatars.githubusercontent.com/u/${p.id}?v=4&s=96" width="48" height="48" alt="${esc(p.login)}" title="${esc(p.login)}"></a>`);
const lines = [];
for (let k = 0; k < tiles.length; k += PER_LINE) lines.push(tiles.slice(k, k + PER_LINE).join(" "));

const readme = fs.readFileSync("README.md", "utf8");
const i = readme.indexOf(BEGIN);
const j = readme.indexOf(END);
if (i < 0 || j < 0) throw new Error("README.md is missing the contributors markers");
// Spliced by index, never by String.replace (see readme_table.mjs).
const block = `${BEGIN}\n${lines.join("\n")}\n${END}`;
fs.writeFileSync("README.md", readme.slice(0, i) + block + readme.slice(j + END.length));
console.log(`README.md contributors: ${list.length} (${list.map(p => `${p.login} ${p.first.slice(0, 10)}`).join(", ")}) from ${repos.length} repositories`);
