import type { Ink } from './art';
import { studioArt } from './studio';
import { forms } from './forms';
import { atlas } from './atlas';

export const schemes = {
  ion: ['#080d1d', '#f7faff', '#63f6ff', '#6a62ff', '#ff9dd6'],
  ember: ['#180c12', '#fff3e7', '#ffdd88', '#ff6031', '#ff3499'],
  lime: ['#0a100f', '#f4fff4', '#e4ff66', '#128960', '#7fffbf'],
  pearl: ['#f1efff', '#191237', '#3d2dfe', '#ea639c', '#29bec7'],
  glacier: ['#0c1623', '#e3f3ff', '#d2ffff', '#286bca', '#2adbc4'],
  dune: ['#fff0d8', '#351e18', '#b52a31', '#fa7b22', '#5c3695'],
  orchid: ['#150927', '#fff0ff', '#fe88ee', '#7139ed', '#ffb464'],
  silver: ['#0d0e11', '#ffffff', '#e9eff7', '#585d73', '#bfcadf'],
} as const;
export type Scheme = keyof typeof schemes;
export const palettes = Object.keys(schemes) as Scheme[];
export function ink(color: Scheme): Ink {
  const [base, ink, a, b, c] = schemes[color];
  return { base, ink, a, b, c };
}
export const typefaces = ['Sans', 'Serif', 'Mono'] as const;
const families = {
  Sans: 'Helvetica Neue,Arial,sans-serif',
  Serif: 'Georgia,Times New Roman,serif',
  Mono: 'SFMono-Regular,Consolas,Liberation Mono,monospace',
};
export const pairings: Record<string, Scheme> = {
  torus: 'lime',
  summit: 'ember',
  mosaic: 'pearl',
  turbine: 'ion',
  stack: 'glacier',
  tide: 'ion',
  bloom: 'orchid',
  sundown: 'ember',
  contour: 'silver',
  signal: 'dune',
  eclipse: 'glacier',
  prism: 'orchid',
};
const featured = [
  'torus',
  'summit',
  'mosaic',
  'turbine',
  'stack',
  'tide',
  'bloom',
  'sundown',
  'contour',
  'signal',
  'eclipse',
  'prism',
];
export const designs = [...studioArt, ...atlas, ...forms].sort(
  (a, b) => featured.indexOf(a.id) - featured.indexOf(b.id),
);
export type Cover = {
  design: string;
  color: Scheme;
  title: string;
  subtitle: string;
  label: string;
  font: (typeof typefaces)[number];
  speed: number;
  flip: boolean;
};
export const initialCover: Cover = {
  design: 'torus',
  color: 'lime',
  title: 'Aether Motion',
  subtitle: 'Animated covers for GitHub',
  label: 'OPEN SOURCE   /   MIT',
  font: 'Sans',
  speed: 1,
  flip: false,
};
export const limits = { title: 38, subtitle: 88, label: 34 };
export const rates = [0, 0.5, 1, 1.5, 2];
export const clean = (s: string, n: number) =>
  Array.from(s.replace(/[\u0000-\u001f\u007f\ud800-\udfff\ufffe\uffff]/gu, ' '))
    .slice(0, n)
    .join('');
export function escapeText(s: string) {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}
export function configure(input: Partial<Cover> = {}): Cover {
  const p = { ...initialCover, ...input };
  if (input.design && !input.color && designs.some((d) => d.id === input.design))
    p.color = pairings[input.design];
  const text = (k: keyof typeof limits) =>
    clean(typeof p[k] === 'string' ? p[k] : initialCover[k], limits[k]);
  return {
    design: designs.some((d) => d.id === p.design) ? p.design : initialCover.design,
    color: palettes.includes(p.color) ? p.color : initialCover.color,
    title: text('title'),
    subtitle: text('subtitle'),
    label: text('label'),
    font: typefaces.includes(p.font) ? p.font : initialCover.font,
    speed: rates.includes(p.speed) ? p.speed : 1,
    flip: p.flip === true,
  };
}
export function coverHash(input: Partial<Cover>) {
  const q = new URLSearchParams();
  for (const [key, value] of Object.entries(configure(input))) q.set(key, String(value));
  return '#covers?' + q.toString();
}
export function readCover(hash: string) {
  if (!hash.startsWith('#covers?') || hash.length > 3000) return null;
  const q = new URLSearchParams(hash.slice(8));
  return configure({
    ...Object.fromEntries(q),
    speed: Number(q.get('speed') ?? 1),
    flip: q.get('flip') === 'true',
  });
}
// Read only our versioned settings. Never mount or evaluate any imported markup.
export function restoreCover(source: string): Cover | null {
  if (source.length > 512000) return null;
  const hash = source.match(/<metadata id="aether-v1">(#covers\?[^<]{1,4160})<\/metadata>/)?.[1];
  if (!hash) return null;
  const decoded = readCover(hash.replaceAll('&amp;', '&'));
  return decoded && escapeText(coverHash(decoded)) === hash ? decoded : null;
}
export function coverMarkdown(input: Partial<Cover>) {
  const alt = configure(input).title.trim() || 'Project cover';
  return '![' + alt.replace(/[\\`*_{}[\]()<>#+.!|&~]/g, '\\$&') + '](./cover.svg)';
}

// Approximate widths before a browser is available. Clamp long lines to a fixed SVG text box.
function advance(text: string, font: Cover['font'] = 'Sans') {
  return Array.from(text).reduce(
    (w, ch) =>
      w +
      (/[\u2e80-\uffef]|\p{Extended_Pictographic}/u.test(ch)
        ? 1.05
        : font === 'Mono'
          ? 0.615
          : /[ilI.t :|]/.test(ch)
            ? 0.29
            : /[MW@%mw]/.test(ch)
              ? 0.89
              : /[A-Z]/.test(ch)
                ? 0.7
                : 0.56),
    0,
  );
}
function lines(value: string) {
  const chars = Array.from(value);
  if (advance(value) < 22) return [value];
  let i = Math.floor(chars.length / 2);
  const gap = chars.findIndex((ch, j) => j >= i - 5 && j <= i + 6 && ch === ' ');
  if (gap > 0) i = gap;
  return [chars.slice(0, i).join('').trim(), chars.slice(i).join('').trim()];
}
function capped(width: number, max = 551) {
  return width > max ? ` textLength="${max}" lengthAdjust="spacingAndGlyphs"` : '';
}
function titleGroup(p: Cover, colors: Ink) {
  const { title, subtitle, label, font, flip } = p;
  const h = Math.min(
    100,
    Math.max(44, Math.floor(558 / Math.max(1, advance(title, font) - title.length * 0.035))),
  );
  const size = font === 'Mono' ? h * 0.91 : h;
  const sub = lines(subtitle);
  const baseline = 200 + size * 0.36 + (label ? 24 : 0) - (subtitle ? 18 * sub.length : 0);
  const titleY = title ? baseline : 192;
  const labelY = titleY - (title ? size * 0.85 + 23 : 26);
  const subY = titleY + (title ? 58 : 24);
  return `<g transform="translate(${flip ? 1132 : 68} 0)" text-anchor="${flip ? 'end' : 'start'}" fill="${colors.ink}" font-family="${families.Sans}">
 ${label ? `<g transform="translate(0 ${fix(labelY)})"><path d="M0 0h${flip ? -35 : 35}" stroke="${colors.a}" stroke-width="3"/><text x="${flip ? -50 : 50}" y="6" font-family="${families.Mono}" font-size="17" font-weight="600" letter-spacing="2" fill="${colors.ink}" xml:space="preserve"${capped(advance(label, 'Mono') * 17 + label.length * 2, 490)}>${escapeText(label)}</text></g>` : ''}
 ${title ? `<text y="${fix(titleY)}" font-family="${families[font]}" font-size="${fix(size)}" font-weight="${font === 'Serif' ? 500 : 700}" letter-spacing="-.045em"${capped((advance(title, font) - Array.from(title).length * 0.035) * size)}>${escapeText(title)}</text>` : ''}
 ${subtitle ? sub.map((s, i) => `<text y="${fix(subY + 36 * i)}" font-size="27" opacity=".82"${capped(advance(s) * 27)}>${escapeText(s)}</text>`).join('') : ''}
 </g>`;
}
function fix(v: number) {
  return Number(v.toFixed(1));
}
export function renderCover(
  input: Partial<Cover> = {},
  options: { paused?: boolean; artOnly?: boolean; forceMotion?: boolean } = {},
) {
  const p = configure(input),
    colors = ink(p.color);
  const art = designs.find((item) => item.id === p.design)!;
  const body = art
    .draw(colors)
    .replace(
      /(-?(?:\d+\.?\d*|\.\d+))s\b/g,
      (_, n: string) => Number((Number(n) / (p.speed || 1)).toFixed(4)) + 's',
    );
  const paused = '*{animation-play-state:paused!important}';
  const motion = !p.speed
    ? '*{animation:none!important}'
    : options.paused
      ? paused
      : options.forceMotion
        ? ''
        : '@media (prefers-reduced-motion: reduce){' + paused + '}';
  const alt = escapeText([p.title, p.subtitle].filter(Boolean).join(' — ') || art.name);
  const crop = options.artOnly;
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${crop ? 620 : 1200}" height="400" viewBox="${crop ? '580' : '0'} 0 ${crop ? 620 : 1200} 400" role="img" aria-label="${alt}">
 <title>${alt}</title>
 ${crop ? '' : '<metadata id="aether-v1">' + escapeText(coverHash(p)) + '</metadata>'}
 <rect width="1200" height="400" fill="${colors.base}"/>
 <g${p.flip && !crop ? ' transform="translate(1200 0) scale(-1 1)"' : ''}>${body}
 ${crop ? '' : `<defs><linearGradient id="readability"><stop offset="0" stop-color="${colors.base}"/><stop offset=".38" stop-color="${colors.base}" stop-opacity=".92"/><stop offset=".6" stop-color="${colors.base}" stop-opacity="0"/></linearGradient></defs><rect width="1200" height="400" fill="url(#readability)"/>`}</g>
 ${crop ? '' : titleGroup(p, colors)}
 <style>${motion}</style>
</svg>`;
}
