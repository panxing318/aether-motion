import type { Art, Ink } from './art';

const copies = (n: number, make: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => make(i)).join('');
const round = (n: number) => Math.round(n * 10) / 10;
function gradient(id: string, colors: string[], attrs = '') {
  return `<linearGradient id="${id}" ${attrs}>${colors.map((c, i) => `<stop offset="${round((100 * i) / (colors.length - 1))}%" stop-color="${c}"/>`).join('')}</linearGradient>`;
}
function halo(color: string, r: number, alpha: number) {
  return `<radialGradient id="aura"><stop stop-color="${color}" stop-opacity="${alpha}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient><circle r="${r}" fill="url(#aura)"/>`;
}
function radial(id: string, n: number) {
  return copies(n, (i) => `<use href="#${id}" transform="rotate(${round((360 * i) / n)})"/>`);
}
const spin = '@keyframes spin{to{transform:rotate(360deg)}}';

function torus({ base, ink, a, b, c }: Ink) {
  // One lobe of a trefoil. Offset the strands along the centerline normal.
  function strand(v: number) {
    const points = Array.from({ length: 25 }, (_, i) => {
      const t = ((i - 9) * Math.PI) / 36,
        { sin, cos, hypot } = Math;
      const x = 48 * (2 * sin(2 * t) - sin(t)),
        y = -48 * (2 * cos(2 * t) + cos(t));
      const dx = 4 * cos(2 * t) - cos(t),
        dy = 4 * sin(2 * t) + sin(t);
      const d = (v + 6 * sin(6 * t) * (1 - (v / 32) ** 2)) / hypot(dx, dy);
      return [round(x + d * dy), round(y - d * dx)];
    });
    // Quadratic B-spline with clamped endpoints.
    return (
      'M' +
      points[0] +
      'Q' +
      points
        .slice(1)
        .map(([x, y], i) => {
          const [u, w] = points[i + 2] ?? [x, y];
          return x + ',' + y + ' ' + round((u + x) / 2) + ',' + round((w + y) / 2);
        })
        .join(' ')
    );
  }
  return `<style>${spin}@keyframes stream{to{stroke-dashoffset:-120}}.spin{animation:spin 42s linear infinite}.stream{animation:stream 5s linear infinite}</style>
 <defs>
 ${gradient('metal', [c, base, b, ink, a, b, base, c], 'x2="95%" y2="38%"')}
 ${gradient('sheen', [ink, a, b, c, a, ink, c], 'x1="0" x2="55%" y2="90%"')}
 <clipPath id="over"><rect x="15" y="-195" width="150" height="219"/></clipPath>
 <path id="axis" pathLength="120" d="${strand(0)}"/>
 <g id="lobe" fill="none">
 <use href="#axis" stroke="${base}" stroke-width="70"/>
 <use href="#axis" stroke="url(#metal)" stroke-width="68"/>
 <use href="#axis" stroke="${base}" opacity=".54" stroke-width="63"/>
 ${copies(13, (i) => `<path pathLength="120" stroke="url(#sheen)" stroke-width="${i % 4 === 0 ? 2.75 : 1.2}" d="${strand(32 * Math.sin(((i - 6) * Math.PI) / 12))}" opacity="${i % 4 === 0 ? 0.96 : 0.69}"/>`)}
 <use href="#axis" class="stream" stroke="${ink}" stroke-width="4" stroke-dasharray="2 24 1 3 4 26" opacity=".8"/>
 </g>
 </defs>
 <g transform="translate(897 200)">
 ${halo(b, 328, 0.32)}
 <g fill="none" stroke="${b}" opacity=".32"><circle r="193"/><circle r="217" stroke-dasharray="1 7"/><circle r="255" opacity=".4"/></g>
 <g class="spin">${radial('lobe', 3)}<g id="front"><use href="#lobe" clip-path="url(#over)"/></g><use href="#front" transform="rotate(120)"/><use href="#front" transform="rotate(240)"/></g>
 </g>`;
}
function bloom({ ink, a, b, c, base }: Ink) {
  return `<style>${spin}.flower{animation:spin 65s linear infinite}.corolla{animation:spin 53s linear infinite reverse}.bud{animation:spin 26s linear infinite}</style>
 <defs>
 ${gradient('silk', [a, base, b, c, base, a, ink], 'x1="0" x2="94%" y2="35%"')}
 ${gradient('rim', [ink, c, a, b, ink, c], 'x2="36%" y2="100%"')}
 <g id="petal" stroke="url(#rim)" fill="none">
 <path d="M0 0Q-96-73 0-187Q84-81 0 0Z" fill="url(#silk)" fill-opacity=".36" stroke-width="1.3"/>
 <path d="M0 0Q-16-73 0-187Q84-81 0 0Z" fill="url(#silk)" fill-opacity=".27" stroke-width=".6"/>
 ${copies(8, (i) => `<path opacity=".62" stroke-width=".55" d="M0 0Q${-87 + 20 * i}-73 0-187"/>`)}
 <circle cy="-187" r="1.45" stroke="none" fill="${ink}"/>
 </g>
 <g id="layer">${radial('petal', 16)}</g>
 <g id="fringe"><path stroke="${a}" opacity=".25" d="M0-174V-217"/><circle cy="-206" r="1.5" fill="${c}"/></g>
 </defs>
 <g transform="translate(900 200)">
 ${halo(b, 327, 0.36)}
 <g class="flower"><use href="#layer"/>${radial('fringe', 32)}</g>
 <g transform="scale(.71) rotate(10)"><use class="corolla" href="#layer"/></g>
 <g transform="scale(.44)"><use class="bud" href="#layer"/></g>
 <g transform="scale(.27) rotate(-6)"><use class="flower" href="#layer"/></g>
 </g>`;
}

function signal({ base, a, b, c, ink }: Ink) {
  // Hermite interpolation keeps both position and velocity periodic at the repeat.
  const width = 624,
    steps = 12;
  const wave = copies(25, (i) => {
    const v = (i - 12) / 12;
    function sample(j: number) {
      const t = (j * 2 * Math.PI) / steps;
      const p = t + v * 0.74,
        q = 2 * t - v * 0.58,
        r = 3 * t + v * 0.8;
      const y = 104 * Math.sin(p) + 42 * Math.sin(q) + 16 * Math.cos(r) + v * 15;
      const slope = ((104 * Math.cos(p) + 84 * Math.cos(q) - 48 * Math.sin(r)) * 2 * Math.PI) / steps / 3;
      return { y, slope };
    }
    const d =
      'M0 ' +
      round(sample(0).y) +
      'C' +
      copies(steps, (j) => {
        const start = sample(j),
          end = sample(j + 1);
        const x = (width * j) / steps;
        return (
          [x + 17, round(start.y + start.slope), x + 35, round(end.y - end.slope), x + 52, round(end.y)].join(
            ' ',
          ) + ' '
        );
      });
    return `<path d="${d}"${i % 6 === 0 ? ' stroke-width="2"' : ''}/>`;
  });
  return `<style>
 @keyframes drift{to{transform:translateX(-${width}px)}}
 .wave{animation:drift 13s linear infinite}.wake{animation:drift 19s linear infinite reverse}.swell{animation:drift 10s linear infinite}
 </style><defs>
 <linearGradient id="mist"><stop stop-color="${base}" offset=".43"/><stop stop-color="${base}" offset=".534" stop-opacity=".91"/><stop stop-color="${base}" offset=".69" stop-opacity="0"/></linearGradient>
 ${gradient('pulse', [c, ink, c, b, a, ink, a], 'gradientUnits="userSpaceOnUse" x2="0" y1="-160" y2="160"')}
 <pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1" fill="${b}"/></pattern>
 <g id="bundle" fill="none">${wave}</g>
 <g id="train"><use href="#bundle"/><use href="#bundle" x="${width}"/><use href="#bundle" x="${2 * width}"/></g>
 </defs>
 <g transform="translate(890 210)">${halo(b, 380, 0.3)}</g>
 <path d="M0 0H1200V400H0Z" fill="url(#dots)" opacity=".45"/>
 <g transform="translate(0 190)">
 <g transform="scale(1 -1.22)" stroke="${c}" opacity=".32" stroke-width=".95" stroke-dasharray=".8 5" stroke-linecap="round"><use class="wake" href="#train"/></g>
 <g transform="translate(60 -20) scale(1 .72)" stroke="${a}" opacity=".42" stroke-width=".75"><use class="swell" href="#train"/></g>
 <use class="wave" href="#train" stroke="url(#pulse)" stroke-width="1.2"/>
 </g>
 <path d="M0 0H1200V400H0Z" fill="url(#mist)"/>`;
}

function prism({ base, ink, a, b, c }: Ink) {
  const glass = 'M0-173 132 14 -19 173 -132-17Z';
  const rays = copies(35, (i) => {
    const y = (i - 17) * 11 + 10;
    return `<path d="M-45 13L316 ${y}" opacity="${i % 5 === 0 ? 0.88 : 0.42}" stroke="${i < 10 ? c : i < 19 ? b : i < 30 ? a : ink}" stroke-width="${i % 5 === 0 ? 2 : 0.85}"/>`;
  });
  return `<style>
 @keyframes levitate{50%{transform:translateY(-12px)}}
 @keyframes flash{0%,100%{opacity:.4}50%{opacity:1}}
 @keyframes trace{to{stroke-dashoffset:-100}}
 .prism{animation:levitate 6s ease-in-out infinite}.beam{animation:flash 3s ease-in-out infinite}.edge{animation:trace 6s linear infinite}
 </style><defs>
 ${gradient('upper', [b, a, base, b, c, ink], 'x2=".95" y2=".46"')}
 ${gradient('lower', [base, b, c, base, a, b, ink], 'x1=".83" y1=".1" x2=".27" y2=".86"')}
 ${gradient('ice', [base, a, ink, c, b, base, c], 'x2=".25" y2=".84"')}
 ${gradient('ray', [base, base, a, ink])}
 ${gradient('fan', [c, b, a, ink], 'x2="0" y2="1"')}
 <path id="cut" d="${glass}" pathLength="100"/>
 <path id="star" d="M0-11 1-1 9 0 1 1 0 11 -1 1 -9 0 -1-1Z" fill="${ink}"/>
 </defs>
 <g transform="translate(900 205)">
 ${halo(b, 350, 0.24)}
 <g stroke="${b}" opacity=".35" fill="none"><path d="M0-195 V195 M-220 0H220" stroke-dasharray="2 5"/><circle r="170"/><circle r="195" stroke-dasharray="1 7"/></g>
 <g class="prism">
 <path d="M-376 20 -132-17 -45 13" stroke-width="1.6" stroke="url(#ray)" fill="none"/>
 <g fill="url(#upper)">
 <path d="M0-173 132 14 -38 51Z"/>
 <path d="M0-173 -38 51 -132-17Z" fill="url(#lower)"/>
 <path d="M-132-17 -38 51 -19 173Z" fill="url(#ice)"/>
 <path d="M132 14 -38 51 -19 173Z" fill="url(#lower)"/>
 <path d="M0-173 -132-17 24-52 132 14Z" fill="${base}" opacity=".66"/>
 <path d="M-132-17 24-52 -19 173Z" opacity=".7"/>
 <path d="M-38 51 24-52 132 14Z" fill="url(#ice)" opacity=".56"/>
 <path d="M24-52 90 36 -19 173Z" fill="url(#ice)" opacity=".64"/>
 <path d="M-38 51 -132-17 -16-79Z" opacity=".9"/>
 <path d="M0-173 -38 51 24-52Z" fill="${ink}" opacity=".17"/>
 <path d="M-132-17 -38 51 132 14 -19 173Z" fill="${base}" opacity=".32"/>
 </g>
 <path d="M-45 13L316-183V199Z" fill="url(#fan)" opacity=".17"/>
 ${rays}
 <path d="M-132-17 -45 13" stroke="${ink}" stroke-width="2"/>
 <g fill="none" stroke="${ink}">
 <path d="M-132-17 -38 51 132 14 24-52Z M0-173 -38 51 -19 173 24-52Z" opacity=".56"/>
 <use href="#cut" opacity=".68"/>
 <use href="#cut" class="edge" stroke-width="2.8" stroke-dasharray="6 19"/>
 </g>
 <g class="beam"><use href="#star" x="-132" y="-17"/><use href="#star" x="-45" y="13"/><use href="#star" x="132" y="14"/><use href="#star" y="-173"/></g>
 </g></g>`;
}

export const forms: Art[] = [
  { id: 'torus', name: 'Torus', draw: torus },
  { id: 'bloom', name: 'Bloom', draw: bloom },
  { id: 'signal', name: 'Signal', draw: signal },
  { id: 'prism', name: 'Prism', draw: prism },
];
