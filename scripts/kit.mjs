// Shared palettes and SVG helpers for the profile artwork.
// Every family has the same four roles, light to dark.
export const P = {
  red:    { mist: '#FBE4E3', soft: '#D72638', strong: '#98111E', deep: '#3F0D12' },
  rose:   { mist: '#FADADD', soft: '#B66E79', strong: '#8C4E4F', deep: '#3B1F1B' },
  violet: { mist: '#E6C7E6', soft: '#A3779D', strong: '#663399', deep: '#2E1A47' },
  blue:   { mist: '#D6E6F3', soft: '#A6C5D7', strong: '#0F52BA', deep: '#000926' },
  green:  { mist: '#D1F2EB', soft: '#50C878', strong: '#0B6E4F', deep: '#013220' },
};
export const SANS = `-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif`;

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const n1 = (v) => String(Math.round(v * 10) / 10);

/** Keyframes from {percent: declarations}. */
export const kf = (name, stops) =>
  `@keyframes ${name}{${Object.entries(stops).map(([p, d]) => `${p.split(',').map((x) => x.trim() + '%').join(',')}{${d}}`).join('')}}`;

/** Keyframes that walk one property through every palette and back to the first. */
export const cycle = (name, prop, role, hold = 0.76) => {
  const f = Object.values(P), step = 100 / f.length, stops = {};
  f.forEach((p, i) => { stops[`${n1(i * step)},${n1((i + hold) * step)}`] = `${prop}:${p[role]}`; });
  stops[100] = `${prop}:${f[0][role]}`;
  return kf(name, stops);
};

/**
 * One horizontal period of a sheet of silk threads. The curve repeats exactly
 * every `period`, so sliding it by one period loops without a seam.
 */
export function sheet({ period, top, lines, gap, amp, twist, phase = 0, seg = 14 }) {
  let d = '';
  for (let i = 0; i < lines; i++) {
    const a = amp * (0.55 + 0.45 * Math.sin(i * twist * 1.7 + phase)), ph = i * twist + phase, w = (2 * Math.PI) / period;
    const y = (x) => top + i * gap + a * (Math.sin(w * x + ph) + 0.42 * Math.sin(2 * w * x + ph * 1.6));
    const dy = (x) => a * w * (Math.cos(w * x + ph) + 0.84 * Math.cos(2 * w * x + ph * 1.6));
    const s = period / seg, t = s / 3;
    d += `M0 ${n1(y(0))}`;
    for (let k = 0; k < seg; k++) {
      const x0 = k * s, x1 = x0 + s;
      d += `C${n1(x0 + t)} ${n1(y(x0) + dy(x0) * t)} ${n1(x1 - t)} ${n1(y(x1) - dy(x1) * t)} ${n1(x1)} ${n1(y(x1))}`;
    }
  }
  return d;
}
export const tile = (id, period, width) =>
  Array.from({ length: Math.ceil(width / period) + 1 }, (_, i) => `<use href="#${id}" x="${i * period}"/>`).join('');

/**
 * Every element rests in its finished state, so the picture still makes sense
 * if animation is unsupported or the visitor prefers less motion.
 */
export const svg = ({ w, h, title, desc = '', css = '', body, radius = 14 }) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>${desc ? `<desc>${esc(desc)}</desc>` : ''}
<style>text{font-family:${SANS}}${css}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.motion{display:none}}</style>
<clipPath id="frame"><rect width="${w}" height="${h}" rx="${radius}"/></clipPath>
<g clip-path="url(#frame)">${body}</g>
</svg>
`;
