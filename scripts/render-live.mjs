// Step 2 of the refresh: turns data/live.json into assets/live*.svg and fills the
// text between <!-- live:* --> markers in README.md. Works offline.
// Run: node scripts/render-live.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { P, esc, kf, n1, svg } from './kit.mjs';

const live = JSON.parse(readFileSync(new URL('../data/live.json', import.meta.url), 'utf8'));
const LOGIN = 'alshadnjr', TZ = 'Asia/Kolkata', f = P.blue;
const format = (options) => (d) => new Intl.DateTimeFormat('en-GB', { ...options, timeZone: TZ }).format(new Date(d.length === 10 ? `${d}T12:00:00Z` : d));
const day = format({ day: 'numeric', month: 'short' });
const dayYear = format({ day: 'numeric', month: 'short', year: 'numeric' });

const { days } = live;
const passing = live.repos.filter((r) => r.ci === 'passing').length;
const allBytes = Object.values(live.languages).reduce((a, b) => a + b, 0) || 1;
const main = [['TypeScript', f.mist], ['JavaScript', f.soft], ['Python', f.strong]].map(([name, color]) => ({ name, color, share: (live.languages[name] ?? 0) / allBytes }));
const langs = [...main, { name: 'Other', color: '#46536F', share: 1 - main.reduce((a, l) => a + l.share, 0) }];

function panel({ w, h, pad, stat, chart, bar, slim }) {
  const max = Math.max(1, ...days.map((d) => d.count));
  const step = (w - 2 * pad) / days.length, tw = Math.min(6, step * 0.5), base = chart.y + chart.h;
  const peak = days.reduce((a, d, i) => (d.count > days[a].count ? i : a), 0);
  const cx = (i) => pad + step * (i + 0.5);
  // One thread per day. They grow in once, then get plucked in a wave.
  const threads = days.map((d, i) => {
    if (!d.count) return `<circle cx="${n1(cx(i))}" cy="${base - 1.5}" r="1.5" fill="${f.soft}" fill-opacity=".5"/>`;
    const len = Math.max(5, (d.count / max) * chart.h);
    return `<g class="up" style="animation-delay:${(i * 0.018).toFixed(2)}s"><rect class="th" style="animation-delay:${(1.8 + i * 0.05).toFixed(2)}s" x="${n1(cx(i) - tw / 2)}" y="${n1(base - len)}" width="${n1(tw)}" height="${n1(len)}" rx="${n1(tw / 2)}" fill="${i === days.length - 1 ? f.mist : f.soft}"/></g>`;
  }).join('');
  const px = cx(peak), end = px > w * 0.6;
  const stats = [
    [live.contributions, slim ? 'contributions' : 'contributions in the past year'],
    [live.mergedPullRequests, slim ? 'PRs merged' : 'pull requests merged'],
    [passing, slim ? 'passing CI' : 'projects passing CI'],
  ];
  let x = pad;
  const seg = langs.map((l) => { const sw = l.share * (w - 2 * pad), at = x; x += sw; return `<rect x="${n1(at)}" y="${bar.y}" width="${n1(Math.max(0, sw - 3))}" height="12" rx="3" fill="${l.color}"/>`; }).join('');
  const key = langs.map((l, i) => {
    const kx = pad + (slim ? (i % 2) * 205 : i * 208), ky = bar.y + 40 + (slim ? Math.floor(i / 2) * 28 : 0);
    return `<rect x="${kx}" y="${ky - 11}" width="12" height="12" rx="3" fill="${l.color}"/><text class="s" x="${kx + 20}" y="${ky}">${esc(l.name)} ${Math.round(l.share * 100)}%</text>`;
  }).join('');
  return svg({
    w, h,
    title: `${live.contributions} contributions in the past year, ${live.mergedPullRequests} pull requests merged, ${passing} projects passing CI. Code by language: ${langs.map((l) => `${l.name} ${Math.round(l.share * 100)}%`).join(', ')}.`,
    css: `.s{fill:${f.soft};font-size:${stat.label}px;font-weight:500}.num{fill:${f.mist};font-size:${stat.size}px;font-weight:800;letter-spacing:-.03em}.pk{fill:${f.mist};font-size:${stat.label}px;font-weight:600}
.up{transform-box:fill-box;transform-origin:bottom;animation:up .9s cubic-bezier(.2,.8,.2,1) backwards}${kf('up', { 0: 'transform:scaleY(0)' })}
.th{transform-box:fill-box;transform-origin:bottom;animation:pluck 7s ease-out infinite}${kf('pluck', { '0,12,100': 'transform:scale(1,1)', 2: 'transform:scale(1.7,.93)', 5: 'transform:scale(.8,1.03)', 8: 'transform:scale(1.15,.99)' })}`,
    body: `<rect width="${w}" height="${h}" fill="${f.deep}"/>
${stats.map(([v, l], i) => `<text class="num" x="${stat.x[i]}" y="${stat.y}">${v.toLocaleString('en-US')}</text><text class="s" x="${stat.x[i]}" y="${stat.y + stat.label * 1.5}">${l}</text>`).join('')}
${threads}<path d="M${pad} ${base + 6}H${w - pad}" stroke="${f.soft}" stroke-opacity=".35"/>
<text class="pk" x="${n1(px + (end ? tw / 2 : -tw / 2))}" y="${chart.y - 9}" text-anchor="${end ? 'end' : 'start'}">${max} on ${day(days[peak].date)}</text>
<text class="s" x="${pad}" y="${base + 28}">${day(days[0].date)}</text><text class="s" x="${w - pad}" y="${base + 28}" text-anchor="end">${slim ? day(days.at(-1).date) : `Contributions per day, up to ${dayYear(days.at(-1).date)}`}</text>
${seg}${key}`,
  });
}

const save = (name, content) => writeFileSync(new URL(`../assets/${name}`, import.meta.url), content);
save('live.svg', panel({
  w: 880, h: 400, pad: 28, stat: { x: [28, 330, 610], y: 66, size: 48, label: 16 }, chart: { y: 138, h: 112 }, bar: { y: 324 },
}));
save('live-slim.svg', panel({
  slim: true, w: 440, h: 440, pad: 20, stat: { x: [20, 165, 310], y: 60, size: 40, label: 17 }, chart: { y: 132, h: 126 }, bar: { y: 330 },
}));

// README text. Commit messages are untrusted input, so markup in them is escaped.
const md = (s) => esc(s).replace(/[\\`*_{}[\]|#~]/g, '\\$&').replace(/@/g, '@&#8203;');
const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
const file = new URL('../README.md', import.meta.url);
let readme = readFileSync(file, 'utf8');
const put = (key, text) => {
  const re = new RegExp(`(<!-- live:${key} -->)[\\s\\S]*?(<!-- /live -->)`);
  if (!re.test(readme)) throw new Error(`README marker missing: live:${key}`);
  readme = readme.replace(re, (_, open, close) => open + text + close);
};
for (const [, name] of [...readme.matchAll(/<!-- live:repo:([\w.-]+) -->/g)]) {
  const r = live.repos.find((x) => x.name === name);
  put(`repo:${name}`, r ? [r.ci && `CI ${r.ci}`, r.updated && `updated ${day(r.updated)}`].filter(Boolean).join(', ') : '');
}
const rows = live.repos.filter((r) => r.latest && r.name !== LOGIN)
  .sort((a, b) => b.latest.date.localeCompare(a.latest.date)).slice(0, 5)
  .map((r) => `| [${r.name}](${r.url}) | [${md(clip(r.latest.message, 72))}](${r.latest.url}) | ${day(r.latest.date)} |`);
put('latest', `\n\n| Project | Latest change | When |\n| :-- | :-- | :-- |\n${rows.join('\n')}\n\n`);
writeFileSync(file, readme);
