// Step 1 of the refresh: asks GitHub for public activity and saves data/live.json.
// This is the only script that goes online, and it never opens the README.
// Run: GITHUB_TOKEN=... node scripts/fetch-live.mjs
import { mkdirSync, writeFileSync } from 'node:fs';

const LOGIN = 'alshadnjr', DAYS = 60;
const token = process.env.GITHUB_TOKEN;
if (!token) throw new Error('GITHUB_TOKEN is not set');

async function gql(query, variables) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(30000),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(`GitHub API ${res.status}: ${JSON.stringify(json.errors ?? json)}`);
  return json.data;
}

const { user } = await gql(`query($login:String!){user(login:$login){id
  pullRequests(states:MERGED){totalCount}
  contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}
  repositories(ownerAffiliations:OWNER,privacy:PUBLIC,isFork:false,first:100){nodes{name url defaultBranchRef{name}
    languages(first:20){edges{size node{name}}}}}}}`, { login: LOGIN });

const { user: mine } = await gql(`query($login:String!,$id:ID!){user(login:$login){
  repositories(ownerAffiliations:OWNER,privacy:PUBLIC,isFork:false,first:100){nodes{name
    defaultBranchRef{target{... on Commit{history(first:15,author:{id:$id}){nodes{messageHeadline committedDate url}}}}}}}}}`, { login: LOGIN, id: user.id });
const history = new Map(mine.repositories.nodes.map((r) => [r.name, r.defaultBranchRef?.target?.history?.nodes ?? []]));

// The public status badge needs no permissions, unlike the checks API.
async function ci(repo) {
  if (!repo.defaultBranchRef) return null;
  try {
    const url = `https://github.com/${LOGIN}/${repo.name}/actions/workflows/ci.yml/badge.svg?branch=${encodeURIComponent(repo.defaultBranchRef.name)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) return null;
    const text = await res.text();
    return /passing/.test(text) ? 'passing' : /failing/.test(text) ? 'failing' : null;
  } catch {
    return null;
  }
}

const languages = {};
for (const r of user.repositories.nodes) for (const { size, node } of r.languages.edges) languages[node.name] = (languages[node.name] ?? 0) + size;

const repos = await Promise.all(user.repositories.nodes.map(async (r) => {
  const commits = history.get(r.name);
  const work = commits.find((c) => !/^(Merge|Bump|chore\(deps)/.test(c.messageHeadline));
  return {
    name: r.name, url: r.url, ci: await ci(r), updated: commits[0]?.committedDate ?? null,
    latest: work ? { message: work.messageHeadline, date: work.committedDate, url: work.url } : null,
  };
}));

const calendar = user.contributionsCollection.contributionCalendar;
const live = {
  contributions: calendar.totalContributions,
  mergedPullRequests: user.pullRequests.totalCount,
  days: calendar.weeks.flatMap((w) => w.contributionDays).slice(-DAYS).map((d) => ({ date: d.date, count: d.contributionCount })),
  languages,
  repos: repos.sort((a, b) => a.name.localeCompare(b.name)),
};
mkdirSync(new URL('../data/', import.meta.url), { recursive: true });
writeFileSync(new URL('../data/live.json', import.meta.url), JSON.stringify(live, null, 1) + '\n');
console.log(`contributions ${live.contributions}, merged PRs ${live.mergedPullRequests}, CI passing ${repos.filter((r) => r.ci === 'passing').length}`);
