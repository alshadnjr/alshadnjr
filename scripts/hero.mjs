import { P, cycle, kf, n1, sheet, svg, tile } from './kit.mjs';

/** ALSHADH as single-stroke letters in a w x h box (centre lines, s = stroke width). */
function letters(w, h, s) {
  const a = s / 2, x = w - a, t = a, b = h - a, m = h / 2, r = Math.min(s * 0.85, (w - s) / 2);
  const q = Math.min(r, (m - t) / 2);
  const A = [`M${a} ${h}V${t + r}Q${a} ${t} ${a + r} ${t}H${x - r}Q${x} ${t} ${x} ${t + r}V${h}`, `M${a} ${m + s * 0.35}H${x}`];
  const H = [`M${a} 0V${h}`, `M${x} 0V${h}`, `M${a} ${m}H${x}`];
  const L = [`M${a} 0V${b - r}Q${a} ${b} ${a + r} ${b}H${w}`];
  const S = [`M${w} ${t}H${a + q}Q${a} ${t} ${a} ${t + q}V${m - q}Q${a} ${m} ${a + q} ${m}H${x - q}Q${x} ${m} ${x} ${m + q}V${b - q}Q${x} ${b} ${x - q} ${b}H0`];
  const D = [`M${a} 0V${h}`, `M0 ${t}H${x - r}Q${x} ${t} ${x} ${t + r}V${b - r}Q${x} ${b} ${x - r} ${b}H0`];
  return [A, L, S, H, A, D, H];
}

const LOOP = 35; // seconds for all five palettes

function hero({ w, h, name, cells, rules, head, silk }) {
  const gap = name.gap, lw = (w - 2 * name.x - 6 * gap) / 7;
  let word = '', groove = '', k = 0;
  letters(lw, name.h, name.s).forEach((paths, i) => {
    const at = `translate(${n1(name.x + i * (lw + gap))} ${name.y})`, ripple = (i * 0.16).toFixed(2);
    word += `<g transform="${at}">` + paths.map((d, j) => `<path class="l" pathLength="1" style="animation-delay:${(0.15 + i * 0.13 + j * 0.16).toFixed(2)}s,${ripple}s" d="${d}"/>`).join('') + '</g>';
    groove += `<g transform="${at}">` + paths.map((d) => `<path class="g" style="animation-delay:1.6s,${ripple}s" d="${d}"/><path class="q motion" pathLength="100" style="animation-delay:${(2 + k++ * 0.22).toFixed(2)}s,${ripple}s" d="${d}"/>`).join('') + '</g>';
  });
  const css = `
.bg{fill:${P.red.deep};animation:bg ${LOOP}s linear infinite}${cycle('bg', 'fill', 'deep')}
.a,.b{fill:none}
.a{stroke:${P.red.strong};stroke-width:${silk.sw * 1.5};animation:st ${LOOP}s linear infinite}${cycle('st', 'stroke', 'strong')}
.b{stroke:${P.red.soft};stroke-width:${silk.sw};animation:so ${LOOP}s linear infinite}${cycle('so', 'stroke', 'soft')}
.ma{animation:ma ${silk.ta}s linear infinite}${kf('ma', { 0: 'transform:translateX(0)', 100: `transform:translateX(${-silk.pa}px)` })}
.mb{animation:mb ${silk.tb}s linear infinite}${kf('mb', { 0: `transform:translateX(${-silk.pb}px)`, 100: 'transform:translateX(0)' })}
.br{transform-origin:50% ${n1(silk.mid)}px;animation:br 13s ease-in-out infinite alternate}${kf('br', { 0: 'transform:scaleY(.72)', 100: 'transform:scaleY(1.18)' })}
.l{fill:none;stroke:${P.red.mist};stroke-width:${name.s};stroke-linejoin:round;stroke-dasharray:1 1;animation:draw .95s cubic-bezier(.65,0,.2,1) backwards,mi ${LOOP}s linear infinite}${cycle('mi', 'stroke', 'mist')}
${kf('draw', { 0: 'stroke-dashoffset:1;opacity:0', 1: 'opacity:1', 100: 'stroke-dashoffset:0' })}
.g{fill:none;stroke:${P.red.deep};stroke-width:${name.g};animation:in .6s ease-out backwards,de ${LOOP}s linear infinite}${cycle('de', 'stroke', 'deep')}${kf('in', { 0: 'opacity:0' })}
.q{fill:none;stroke:${P.red.strong};stroke-width:${n1(name.g * 2)};stroke-linecap:round;stroke-dasharray:22 200;stroke-dashoffset:24;animation:run 6s linear infinite,st ${LOOP}s linear infinite}
${kf('run', { 0: 'stroke-dashoffset:24', '50,100': 'stroke-dashoffset:-102' })}
.t{font-size:${head.size}px;font-weight:600;fill:${P.red.mist};animation:mf ${LOOP}s linear infinite}${cycle('mf', 'fill', 'mist')}
.r{stroke:${P.red.mist};stroke-width:1.4;stroke-opacity:.55;fill:none;animation:mi ${LOOP}s linear infinite}`;
  return svg({
    w, h, css,
    title: 'Alshadh. Full-stack, machine learning and IoT. Jain University, Bengaluru. Open to internships.',
    desc: 'Silk threads ripple behind the name while the colours move through five palettes: red, rose, violet, blue and green.',
    body: `<defs><path id="sa" d="${sheet(silk.a)}"/><path id="sb" d="${sheet(silk.b)}"/></defs>
<rect class="bg" width="${w}" height="${h}"/>
<g class="br"><g class="a"><g class="ma">${tile('sa', silk.pa, w)}</g></g><g class="b"><g class="mb">${tile('sb', silk.pb, w)}</g></g></g>
<rect class="bg" width="${w}" height="${head.h}"/><path class="r" d="M0 ${head.h}H${w}${rules}"/>
${cells.map((c) => `<text class="t" x="${c[1]}" y="${c[2]}">${c[0]}</text>`).join('')}
${word}${groove}`,
  });
}

export const heroWide = () => hero({
  w: 880, h: 500, head: { h: 54, size: 17 }, rules: 'M330 0V54M622 0V54',
  cells: [['Full-stack, machine learning, IoT', 24, 33], ['Jain University, Bengaluru', 354, 33], ['Open to internships', 646, 33]],
  name: { x: 24, y: 296, h: 180, s: 37, g: 3, gap: 13 },
  silk: { sw: 1.1, pa: 880, pb: 660, ta: 26, tb: 34, mid: 240,
    a: { period: 880, top: 90, lines: 34, gap: 9, amp: 62, twist: 0.115 },
    b: { period: 660, top: 100, lines: 30, gap: 9.6, amp: 54, twist: 0.13, phase: 2.1 } },
});
export const heroSlim = () => hero({
  w: 440, h: 440, head: { h: 100, size: 18 }, rules: 'M0 50H440M190 50V100',
  cells: [['Full-stack, machine learning, IoT', 18, 32], ['Jain University', 18, 82], ['Open to internships', 208, 82]],
  name: { x: 18, y: 304, h: 118, s: 18.5, g: 1.8, gap: 8 },
  silk: { sw: 0.9, pa: 440, pb: 330, ta: 20, tb: 27, mid: 250,
    a: { period: 440, top: 125, lines: 30, gap: 8, amp: 38, twist: 0.12 },
    b: { period: 330, top: 130, lines: 26, gap: 8.6, amp: 34, twist: 0.14, phase: 2.1 } },
});
