// Project tiles, buttons and skill ribbons. Patterns are pure fabric: pleats, twill, weave, moiré, stitching.
import { P, esc, kf, n1, sheet, svg, tile } from './kit.mjs';

const W = 400, H = 220, FLOOR = 158;
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

// Each pattern returns {css, body} drawn above the name strip, using colours a (loud) and b (quiet).
const patterns = {
  moire: (a, b) => ({
    css: `.k{fill:none;stroke-width:2.2}.k1{stroke:${a};animation:o1 11s ease-in-out infinite alternate}.k2{stroke:${b};animation:o2 14s ease-in-out infinite alternate}
${kf('o1', { 0: 'transform:translate(-46px,8px)', 100: 'transform:translate(40px,-10px)' })}${kf('o2', { 0: 'transform:translate(44px,-14px)', 100: 'transform:translate(-38px,12px)' })}`,
    body: `<g class="k k1">${range(30, (i) => `<circle cx="180" cy="70" r="${6 + i * 9}"/>`)}</g><g class="k k2">${range(30, (i) => `<circle cx="226" cy="84" r="${6 + i * 9.4}"/>`)}</g>`,
  }),
  pleats: (a, b) => ({
    css: `.v{transform-box:fill-box;transform-origin:left;animation:fold 5s ease-in-out infinite alternate}${kf('fold', { 0: 'transform:scaleX(.14)', 100: 'transform:scaleX(1)' })}`,
    body: range(20, (i) => `<rect class="v" style="animation-delay:${(-i * 0.42).toFixed(2)}s" x="${i * 20}" y="0" width="18.5" height="${FLOOR}" fill="${i % 4 === 3 ? b : a}"/>`),
  }),
  twill: (a, b) => ({
    css: `.d{stroke-width:7}.d1{stroke:${a};animation:t1 6s linear infinite}.d2{stroke:${b};stroke-width:2.5;animation:t2 9s linear infinite}
${kf('t1', { 0: 'transform:translateX(0)', 100: 'transform:translateX(40px)' })}${kf('t2', { 0: 'transform:translateX(0)', 100: 'transform:translateX(-48px)' })}`,
    body: `<g class="d d1">${range(18, (i) => `<path d="M${i * 40 - 260} ${FLOOR + 10}l180 -180"/>`)}</g><g class="d d2">${range(52, (i) => `<path d="M${i * 12 - 160} -10l150 180"/>`)}</g>`,
  }),
  weave: (a, b, bg) => {
    // Vertical ribbons cross horizontal ones, alternately over and under.
    const c = 40, r = 26, o = (c - r) / 2; let over = '';
    for (let y = 0; y < 4; y++) for (let x = 0; x < 10; x++) if ((x + y) % 2) over += `<path d="M${x * c + o - 7.5} ${y * c + o}h${r + 15}v${r}h-${r + 15}z" fill="${a}"/>`;
    return {
      css: `.sh{stroke-width:${r};stroke-dasharray:70 330;animation:slide 7s linear infinite}${kf('slide', { 0: 'stroke-dashoffset:400', 100: 'stroke-dashoffset:0' })}`,
      body: `${range(4, (y) => `<path d="M0 ${y * c + 20}H400" stroke="${a}" stroke-width="${r}"/>`)}${range(10, (x) => `<path d="M${x * c + 20} 0V${FLOOR}" stroke="${bg}" stroke-width="${r + 6}"/><path d="M${x * c + 20} 0V${FLOOR}" stroke="${b}" stroke-width="${r}"/>`)}${over}
<g class="motion" style="mix-blend-mode:soft-light">${range(4, (y) => `<path class="sh" style="animation-delay:${-y * 1.6}s" d="M0 ${y * c + 20}H400" stroke="#fff"/>`)}</g>`,
    };
  },
  drape: (a, b) => ({
    css: `.x{fill:none;stroke-width:1.7}.x1{stroke:${a};animation:x1 12s linear infinite}.x2{stroke:${b};animation:x2 17s linear infinite}
${kf('x1', { 0: 'transform:translateX(0)', 100: 'transform:translateX(-400px)' })}${kf('x2', { 0: 'transform:translateX(-300px)', 100: 'transform:translateX(0)' })}`,
    body: `<defs><path id="da" d="${sheet({ period: 400, top: 14, lines: 20, gap: 7, amp: 30, twist: 0.17, seg: 10 })}"/><path id="db" d="${sheet({ period: 300, top: 10, lines: 20, gap: 7.4, amp: 26, twist: 0.2, phase: 1.8, seg: 10 })}"/></defs><g class="x x2">${tile('db', 300, W)}</g><g class="x x1">${tile('da', 400, W)}</g>`,
  }),
  spool: (a, b) => ({
    css: `.w{transform-origin:200px 79px;animation:turn 40s linear infinite}.w2{animation-duration:56s;animation-direction:reverse}${kf('turn', { 0: 'transform:rotate(0)', 100: 'transform:rotate(360deg)' })}`,
    body: `<g class="w" fill="none" stroke="${a}" stroke-width="1.6">${range(30, (i) => `<ellipse cx="200" cy="79" rx="232" ry="62" transform="rotate(${i * 6} 200 79)"/>`)}</g><g class="w w2" fill="none" stroke="${b}" stroke-width="1.6">${range(18, (i) => `<ellipse cx="200" cy="79" rx="120" ry="30" transform="rotate(${i * 10} 200 79)"/>`)}</g>`,
  }),
  snag: (a, b) => {
    // Neat rows of thread, with one that has come loose and gets pulled straight.
    const loose = 'M0 79H176C196 79 186 26 208 26S220 132 238 132S232 79 252 79H400', neat = 'M0 79H176C196 79 186 79 208 79S220 79 238 79S232 79 252 79H400';
    return {
      css: `.t{fill:none;stroke:${b};stroke-width:3.2}.l{fill:none;stroke:${a};stroke-width:5.5;stroke-linecap:round;animation:pull 8s cubic-bezier(.5,0,.2,1) infinite}${kf('pull', { '0,30,100': `d:path("${loose}")`, '46,78': `d:path("${neat}")` })}
.r{animation:sway 6s ease-in-out infinite alternate}${kf('sway', { 0: 'transform:translateX(-14px)', 100: 'transform:translateX(14px)' })}`,
      body: `<g class="t">${range(15, (i) => i === 7 ? '' : `<path class="r" style="animation-delay:${(-i * 0.7).toFixed(1)}s" stroke-dasharray="26 5" d="M-31 ${9 + i * 10}H431"/>`)}</g><path class="l" d="${loose}"/>`,
    };
  },
  stitch: (a, b) => ({
    // Each seam is sewn, unpicked back the way it came, then sewn again.
    css: `.q{fill:none;stroke:${b};stroke-width:1.6;stroke-dasharray:3 7}.z{fill:none;stroke:${a};stroke-width:7;stroke-linecap:round;stroke-dasharray:17 15}
.m{animation:sew 9s cubic-bezier(.6,0,.3,1) infinite}${kf('sew', { '0,12,88,100': 'transform:translateX(0)', '44,56': 'transform:translateX(-330px)' })}`,
    body: `<defs>${range(6, (i) => `<clipPath id="c${i}"><rect class="m" style="animation-delay:${(-i * 0.45).toFixed(2)}s" width="400" height="${FLOOR}"/></clipPath>`)}</defs>${range(6, (i) => { const d = `M8 ${17 + i * 25}H392`; return `<path class="q" d="${d}"/><path class="z" clip-path="url(#c${i})" stroke-dashoffset="${i % 2 * 16}" d="${d}"/>`; })}`,
  }),
};

function project(name, pattern, bg, ink, a, b) {
  const p = patterns[pattern](a, b, bg);
  return svg({
    w: W, h: H, title: name,
    css: `.n{font-size:32px;font-weight:800;letter-spacing:-.025em;fill:${ink}}${p.css}`,
    body: `<rect width="${W}" height="${H}" fill="${bg}"/>${p.body}<rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="${bg}"/><text class="n" x="20" y="201">${esc(name)}</text>
<path d="M362 200l14 -14m-11 0h11v11" fill="none" stroke="${ink}" stroke-width="3"/>`,
  });
}

function button(label, f) {
  return svg({
    w: 280, h: 72, title: label, radius: 14,
    css: `.n{font-size:25px;font-weight:700;letter-spacing:-.015em;fill:${f.mist}}.x{fill:none;stroke:${f.mist};stroke-opacity:.55;stroke-width:1.3;animation:x 7s linear infinite}${kf('x', { 0: 'transform:translateX(0)', 100: 'transform:translateX(-140px)' })}`,
    body: `<defs><path id="s" d="${sheet({ period: 140, top: 12, lines: 9, gap: 6.4, amp: 12, twist: 0.32, seg: 8 })}"/><linearGradient id="f"><stop offset=".38" stop-color="${f.strong}"/><stop offset=".72" stop-color="${f.strong}" stop-opacity="0"/></linearGradient></defs>
<rect width="280" height="72" fill="${f.strong}"/><g class="x">${tile('s', 140, 280)}</g><rect width="280" height="72" fill="url(#f)"/><text class="n" x="22" y="45">${esc(label)}</text>`,
  });
}

const SKILLS = [
  ['Web', ['React', 'Next.js', 'TypeScript', 'Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'Prisma', 'Three.js', 'Electron']],
  ['AI and ML', ['LLM apps', 'RAG', 'MCP', 'PyTorch', 'scikit-learn', 'LightGBM', 'YOLOv8', 'OpenCV', 'FastAPI', 'NetworkX']],
  ['IoT and systems', ['Socket.IO', 'Sensor telemetry', 'Docker', 'GitHub Actions', 'Shell', 'Vercel']],
];
// Rough advance widths, so textLength barely has to stretch anything.
const advance = (t) => [...t].reduce((a, c) => a + (/[ilj.,I' ]/.test(c) ? 0.28 : /[tfr-]/.test(c) ? 0.38 : /[mwMW]/.test(c) ? 0.86 : /[A-Z0-9]/.test(c) ? 0.68 : 0.565), 0);
function ribbons({ w, row, size, labelW, stacked }) {
  const f = P.green, h = row * 3;
  const look = [[f.strong, f.mist, f.soft], [f.mist, f.deep, f.strong], [f.soft, f.deep, f.deep]];
  let css = `.k{font-weight:700;font-size:${size}px;letter-spacing:-.015em}.lab{font-weight:600;font-size:${stacked ? 17 : 19}px}${kf('go', { 0: 'transform:translateX(0)', 100: 'transform:translateX(-50%)' })}`, body = '';
  SKILLS.forEach(([label, items], i) => {
    const [bg, ink, dot] = look[i];
    // Fixed widths (textLength) keep the loop seamless whatever font the visitor has.
    let x = 0, run = '';
    items.forEach((t) => { const tw = Math.round(advance(t) * size); run += `<text class="k" x="${x}" y="0" textLength="${tw}" lengthAdjust="spacingAndGlyphs">${esc(t)}</text><circle cx="${x + tw + size * 0.8}" cy="${n1(-size * 0.34)}" r="${n1(size * 0.13)}" fill="${dot}"/>`; x += tw + size * 1.6; });
    const y = i * row, base = stacked ? y + row - 20 : y + row / 2 + size * 0.35, start = stacked ? 18 : labelW + 24;
    css += kf(`g${i}`, i % 2 ? { 0: `transform:translateX(${n1(-x)}px)`, 100: 'transform:translateX(0)' } : { 0: 'transform:translateX(0)', 100: `transform:translateX(${n1(-x)}px)` }) + `.g${i}{animation:g${i} ${n1(x / 34)}s linear infinite}`;
    body += `<rect y="${y}" width="${w}" height="${row + 1}" fill="${bg}"/><g fill="${ink}" transform="translate(${start} ${n1(base)})"><g class="g${i}">${range(Math.ceil(w / x) + 1, (k) => `<g transform="translate(${n1(k * x)} 0)">${run}</g>`)}</g></g>` +
      (stacked ? `<text class="lab" x="18" y="${y + 30}" fill="${ink}">${label}</text>` : `<rect y="${y}" width="${labelW}" height="${row + 1}" fill="${bg}"/><path d="M${labelW} ${y}v${row}" stroke="${ink}" stroke-opacity=".5" stroke-width="1.4"/><text class="lab" x="24" y="${n1(y + row / 2 + 6.5)}" fill="${ink}">${label}</text>`);
  });
  return svg({ w, h, css, body, title: SKILLS.map(([l, t]) => `${l}: ${t.join(', ')}`).join('. ') });
}

const { red, rose, violet, blue, green } = P;
export default {
  'tile-replaylab.svg': project('Replaylab AI', 'moire', red.strong, red.mist, red.mist, red.deep),
  'tile-pii-shield.svg': project('PII Shield', 'drape', blue.mist, blue.deep, blue.strong, blue.soft),
  'tile-safar.svg': project('SAFAR', 'pleats', green.deep, green.mist, green.strong, green.soft),
  'tile-tidelint.svg': project('Tidelint', 'spool', violet.strong, violet.mist, violet.mist, violet.deep),
  'tile-bug-hunt.svg': project('LLM Bug Hunt', 'snag', violet.mist, violet.deep, violet.strong, violet.soft),
  'tile-agent-undo.svg': project('Agent Undo', 'stitch', green.strong, green.mist, green.mist, green.soft),
  'tile-detent.svg': project('Detent Relay', 'weave', rose.mist, rose.deep, rose.soft, rose.strong),
  'tile-melodymap.svg': project('MelodyMap', 'twill', blue.strong, blue.mist, blue.deep, blue.soft),
  'btn-portfolio.svg': button('Portfolio', red),
  'btn-resume.svg': button('Résumé', violet),
  'btn-email.svg': button('Email me', blue),
  'skills.svg': ribbons({ w: 880, row: 84, size: 30, labelW: 200 }),
  'skills-slim.svg': ribbons({ w: 440, row: 96, size: 27, stacked: true }),
};
