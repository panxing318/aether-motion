import type { Art, Ink } from './art';

const range = (n: number, fn: (i: number) => string) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const fix = (x: number) => Number(x.toFixed(1));
const orbit = (x: number, y: number, r: number, t: number) =>
  [fix(x + r * Math.cos(t)), fix(y + r * Math.sin(t))].join(' ');

function turbine({ base, ink, a, b, c }: Ink) {
  // A single swept blade forms a translucent, two-sided iris.
  return `<defs>
    <linearGradient id="blade" x1=".01" y1=".12" x2=".96" y2=".83">
      <stop stop-color="${ink}"/><stop offset=".19" stop-color="${a}"/>
      <stop offset=".48" stop-color="${b}" stop-opacity=".42"/>
      <stop offset=".78" stop-color="${c}" stop-opacity=".75"/>
      <stop offset="1" stop-color="${base}"/>
    </linearGradient>
    <radialGradient id="depth"><stop stop-color="${b}" stop-opacity=".6"/><stop offset=".66" stop-color="${b}" stop-opacity=".18"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient>
    <g id="vane">
      <path d="M-22 -74Q10 -141 113 -165Q174 -114 90 -14Q89 -59 -22 -74" fill="url(#blade)" fill-opacity=".67" stroke="url(#blade)" stroke-width=".9"/>
      <path d="M-22 -74Q10 -141 113 -165" fill="none" stroke="${ink}" stroke-width=".75"/>
    </g>
    <g id="iris">${range(36, (i) => `<use href="#vane" transform="rotate(${10 * i})"/>`)}</g>
  </defs>
  <style>@keyframes rotate{to{transform:rotate(360deg)}} .wheel{animation:rotate 32s linear infinite}.inner{animation:rotate 21s linear infinite reverse}</style>
  <g transform="translate(897 200)">
  <circle r="418" fill="url(#depth)"/>
  <g class="wheel"><use href="#iris"/></g>
  <g transform="scale(.73 -.73)" opacity=".8"><g class="inner"><use href="#iris"/></g></g>
  <g fill="none" stroke="${a}" opacity=".48"><circle r="250" stroke-dasharray="1 6"/><circle r="260" opacity=".4"/><circle r="45" stroke-dasharray="1 4"/></g>
  <g class="inner"><circle r="5" cy="250" fill="${a}"/><circle cx="-250" r="3" fill="${c}"/></g>
  </g>`;
}

function stack({ base, ink, a, b, c }: Ink) {
  const tracks = range(9, (i) => {
    const y = 30 + i * 18;
    return `<path d="M889 ${y}l-122 70h-60l-195 110m377 -180l122 70h60l240 140"/>`;
  });
  return `<defs>
  <linearGradient id="glass"><stop stop-color="${a}"/><stop offset=".46" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>
  <linearGradient id="edge"><stop stop-color="${a}"/><stop offset=".495" stop-color="${b}"/><stop offset=".505" stop-color="${c}"/><stop offset="1" stop-color="${b}"/></linearGradient>
  <radialGradient id="lamp"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient>
  <g id="tracks" fill="none">${tracks}</g>
  <g id="chip">
   <path fill="${base}" d="M-160 0 0 -86 160 0V20L0 106 -160 20Z"/>
   <path fill="url(#edge)" fill-opacity=".7" stroke="url(#glass)" d="M-160 0 0 86 160 0V20L0 106 -160 20Z"/>
   <path fill="url(#glass)" fill-opacity=".46" stroke="${ink}" stroke-width=".9" d="M-160 0 0 -86 160 0 0 86Z"/>
   <path fill="none" stroke="url(#glass)" stroke-width="2" d="M-132 0 0 -71 132 0 0 71Z"/>
   ${range(12, (i) => `<path d="M${-146 + i * 7} ${fix(13 + i * 3.76)}v6" stroke="${ink}" stroke-width="2"/>`)}
   ${range(4, (i) => `<circle cx="${109 + i * 11}" cy="${fix(38 - i * 5.9)}" r="2.5" fill="${ink}"/>`)}
  </g></defs>
  <style>@keyframes lift{50%{transform:translateY(-24px)}}@keyframes current{to{stroke-dashoffset:-344}}.lift{animation:lift 4s ease-in-out infinite}.current{animation:current 3s linear infinite}</style>
  <use href="#tracks" stroke="url(#glass)" opacity=".22"/><use class="current" href="#tracks" stroke="url(#glass)" stroke-width="2" stroke-dasharray="14 330"/>
  <ellipse cx="898" cy="224" rx="305" ry="212" fill="url(#lamp)" opacity=".49"/>
  ${range(4, (i) => `<g transform="translate(898 ${280 - 49 * i})"><g class="lift" style="animation-delay:-${i * 0.5}s"><use href="#chip"/>${i === 3 ? `<path fill="${ink}" d="M-77 0 0 -41 77 0 0 41Z"/><path fill="${b}" d="M-39 0 0 -21 39 0 0 21Z"/>` : ''}</g></g>`)}`;
}
function contour({ ink, a, b, c }: Ink) {
  const routes = range(9, (i) => {
    const radius = 36 + i * 9;
    const points = Array.from({ length: 96 }, (_, j) => {
      const t = (Math.PI * j) / 48;
      const r =
        radius *
        (1 +
          0.21 * Math.cos(3 * t + i * 0.11) +
          0.05 * Math.cos(6 * t) +
          0.095 * Math.sin(2 * t) +
          0.04 * Math.sin(8 * t - i * 0.08));
      return orbit(0, 0, r, t);
    });
    return `<path d="M${points.join('L')}Z"/>`;
  });
  return `<defs>
 <linearGradient id="geo" x1="0" y1="0" x2="1" y2=".44"><stop stop-color="${b}"/><stop offset=".35" stop-color="${a}"/><stop offset=".6" stop-color="${ink}"/><stop offset=".8" stop-color="${c}"/><stop offset="1" stop-color="${b}"/></linearGradient>
 <g id="iso" fill="none" stroke="url(#geo)">${routes}</g>
 </defs>
 <style>@keyframes trace{to{transform:rotate(360deg)}} .trace{animation:trace 48s linear infinite}</style>
 <g transform="translate(887 192) rotate(25) scale(1.24 .88)">
 ${range(5, (i) => `<g transform="scale(${[0.47, 0.72, 1.09, 1.7, 2.64][i]})"><g class="trace" style="animation-delay:-${i}s"><use href="#iso" stroke-width="${[2, 1.35, 1.1, 0.75, 0.55][i]}"/></g></g>`)}
 </g>`;
}

function mosaic({ ink, a, b, c }: Ink) {
  const symbols = [
    `<circle cx="40" cy="40" r="39"/>`,
    `<path d="M1 1h78v78H1Z"/>`,
    `<path d="M1 1h78L1 79Z"/>`,
    `<path d="M1 1a78 78 0 0 1 78 78H1Z"/>`,
    range(6, (i) => `<rect x="${2 + i * 13}" y="1" width="6" height="78"/>`),
    `<path fill-rule="evenodd" d="M1 1h78v78H1Zm39 10a29 29 0 1 0 .1 0Z"/>`,
  ];
  return `<style>@keyframes turn{0%,12%{transform:rotate(0)}25%,37%{transform:rotate(90deg)}50%,62%{transform:rotate(180deg)}75%,87%{transform:rotate(270deg)}100%{transform:rotate(360deg)}} .turn{transform-origin:40px 40px;animation:turn 12s cubic-bezier(.75,0,.2,1) infinite}</style>
 ${range(35, (i) => {
   const x = i % 7,
     y = Math.floor(i / 7),
     j = i * 13 + x * y * 17;
   if ((x === 0 && y !== 2) || (x === 1 && (y === 0 || y === 4))) return '';
   return `<g transform="translate(${648 + 80 * x} ${80 * y}) rotate(${(j % 4) * 90} 40 40)" fill="${[a, b, c, ink, b, a, c][j % 7]}"><g class="turn" style="animation-delay:-${(x + y) * 0.25}s">${symbols[j % 6]}</g></g>`;
 })}`;
}
export const studioArt: Art[] = [
  { id: 'turbine', name: 'Turbine', draw: turbine },
  { id: 'stack', name: 'Stack', draw: stack },
  { id: 'contour', name: 'Contour', draw: contour },
  { id: 'mosaic', name: 'Mosaic', draw: mosaic },
];
