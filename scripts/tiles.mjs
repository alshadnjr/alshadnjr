// Project tiles, buttons and skill ribbons. Patterns are pure fabric: pleats, twill, weave, moiré, stitching, a loom, a belt.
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
  pair: (a, b) => {
    // The same cloth twice, before and after. One thread doesn't match.
    const len = (i) => 26 + 18 * Math.sin(i * 0.62) + 12 * Math.sin(i * 1.7), odd = 13;
    const thread = (i, y, f) => `<rect${f} x="${10 + i * 20}" y="${n1(y - len(i))}" width="9" height="${n1(len(i))}"`;
    return {
      css: `.p{fill:${b}}.o{fill:${a};transform-box:fill-box;transform-origin:bottom;transform:scaleY(.26);animation:odd 6s ease-in-out infinite}${kf('odd', { '0,18,82,100': 'transform:scaleY(1)', '34,66': 'transform:scaleY(.26)' })}
.s{fill:none;stroke:${a};stroke-width:2;stroke-dasharray:4 5}`,
      body: `${[70, 146].map((y, k) => range(20, (i) => i === odd ? `${thread(i, y, k ? ' class="o"' : ` fill="${a}"`)}/>` : `${thread(i, y, ' class="p"')}/>`) + `<path class="s" d="M0 ${y + 4}H400"/>`).join('')}`,
    };
  },
  loom: (a, b, bg) => ({
    // Two sets of warp threads trade places while the shuttle runs between them.
    css: `.h{animation:lift 3.5s ease-in-out infinite alternate}.h2{animation-delay:-3.5s}${kf('lift', { '0,20': 'transform:translateY(-9px)', '80,100': 'transform:translateY(9px)' })}
.u{transform:translateX(150px);animation:shut 7s cubic-bezier(.6,0,.4,1) infinite}${kf('shut', { '0,100': 'transform:translateX(-90px)', 50: 'transform:translateX(400px)' })}`,
    body: `${range(6, (i) => `<path d="M0 ${112 + i * 8}H400" stroke="${a}" stroke-width="4.5"/>`)}<g class="h">${range(20, (i) => `<path d="M${i * 20 + 5} -12V${FLOOR + 12}" stroke="${b}" stroke-width="3"/><circle cx="${i * 20 + 5}" cy="32" r="4.5" fill="${b}"/>`)}</g><g class="u"><path d="M0 76Q14 62 45 62T90 76Q76 90 45 90T0 76z" fill="${a}"/><rect x="26" y="70" width="38" height="12" rx="6" fill="${bg}"/></g><g class="h h2">${range(20, (i) => `<path d="M${i * 20 + 15} -12V${FLOOR + 12}" stroke="${b}" stroke-width="3"/><circle cx="${i * 20 + 15}" cy="46" r="4.5" fill="${b}"/>`)}</g>`,
  }),
  circuit: (a, b) => {
    // Conductive thread sewn like a wiring diagram, with current running through it.
    const wires = ['M-10 26H90V76H190V26H410', 'M-10 126H60V96H150V126H250V66H330V106H410', 'M190 26V-10M250 126V170M330 66V-10M90 76V170M330 106V170', 'M-10 56H40V-10M290 170V146H410'];
    return {
      css: `.c{fill:none;stroke:${b};stroke-width:5;stroke-linejoin:round}.e{fill:none;stroke:${a};stroke-width:5;stroke-linejoin:round;stroke-linecap:round;stroke-dasharray:34 86;animation:flow 4s linear infinite}${kf('flow', { 0: 'stroke-dashoffset:120', 100: 'stroke-dashoffset:0' })}`,
      body: `${wires.map((d) => `<path class="c" d="${d}"/>`).join('')}${wires.slice(0, 2).map((d) => `<path class="e" d="${d}"/>`).join('')}${[[90, 76], [190, 26], [250, 126], [330, 66], [330, 106]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="${a}"/>`).join('')}`,
    };
  },
  cinch: (a, b) => {
    // A bundle of threads with a belt round it that tightens, one notch at a time.
    const line = (i, w) => { const x = 200 + (i - 12) * 17, m = n1(200 + (i - 12) * 17 * w); return `M${x} -4C${x} 46 ${m} 44 ${m} 79S${x} 112 ${x} ${FLOOR + 4}`; };
    const belt = (w) => `transform:scaleX(${w})`;
    return {
      css: `.i{fill:none;stroke-width:3.4;animation:7s cubic-bezier(.5,0,.2,1) infinite}.y{fill:${a};transform-origin:200px 79px;${belt(0.42)};animation:belt 7s cubic-bezier(.5,0,.2,1) infinite}${kf('belt', { '0,8,94,100': belt(0.9), '20,32': belt(0.66), '44,82': belt(0.42) })}
${range(25, (i) => kf(`i${i}`, { '0,8,94,100': `d:path("${line(i, 0.9)}")`, '20,32': `d:path("${line(i, 0.66)}")`, '44,82': `d:path("${line(i, 0.42)}")` }))}`,
      body: `${range(25, (i) => `<path class="i" style="animation-name:i${i}" stroke="${i % 4 === 0 ? a : b}" d="${line(i, 0.42)}"/>`)}<rect class="y" x="-12" y="70" width="424" height="18" rx="4"/>`,
    };
  },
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
  ['IoT and systems', ['Socket.IO', 'MQTT', 'Sensor telemetry', 'Docker', 'GitHub Actions', 'Shell', 'Vercel']],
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
  'tile-undomino.svg': project('Undomino', 'stitch', green.strong, green.mist, green.mist, green.soft),
  'tile-paritylens.svg': project('ParityLens', 'pair', rose.strong, rose.mist, rose.mist, rose.soft),
  'tile-living-factory.svg': project('Living Factory', 'loom', blue.deep, blue.mist, blue.strong, blue.soft),
  'tile-live-schematic.svg': project('Live Schematic', 'circuit', violet.deep, violet.mist, violet.mist, violet.strong),
  'tile-ram-diet.svg': project('RAM Diet', 'cinch', red.soft, red.mist, red.mist, red.deep),
  'tile-detent.svg': project('Detent Relay', 'weave', rose.mist, rose.deep, rose.soft, rose.strong),
  'tile-melodymap.svg': project('MelodyMap', 'twill', blue.strong, blue.mist, blue.deep, blue.soft),
  'btn-portfolio.svg': button('Portfolio', red),
  'btn-resume.svg': button('Résumé', violet),
  'btn-email.svg': button('Email me', blue),
  'skills.svg': ribbons({ w: 880, row: 84, size: 30, labelW: 200 }),
  'skills-slim.svg': ribbons({ w: 440, row: 96, size: 27, stacked: true }),
};
