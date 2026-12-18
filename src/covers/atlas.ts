import type { Art, Ink } from './art';

const repeat = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('');
const round = (v: number) => Number(v.toFixed(1));
// Keep each export deterministic, including the sky and the finer edges of the ridges.
function noise(i: number) {
  const x = Math.sin(i * 161.1 + 71.5) * 4193;
  return x - Math.floor(x);
}
function vertical(id: string, ...colors: string[]) {
  return `<linearGradient id="${id}" x2="0" y2="1">${repeat(colors.length, (i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${colors[i]}"/>`)}</linearGradient>`;
}
function glow(id: string, color: string) {
  return `<radialGradient id="${id}"><stop stop-color="${color}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
}
function stars(ink: string) {
  return `<style>@keyframes glint{50%{opacity:.24}}</style><g fill="${ink}">${repeat(
    3,
    (j) =>
      `<path style="animation:glint ${3 + j}s ease-in-out infinite" d="${repeat(40, (i) => {
        const x = Math.round(525 + 700 * noise(j * 40 + i)),
          y = Math.round(255 * noise(j * 40 + i + 400));
        return (
          `M${x} ${y}` +
          (i < 3 ? 'm0 -4l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z' : i < 10 ? 'l1 1-1 1-1-1Z' : 'h1v1h-1Z')
        );
      })}"/>`,
  )}</g>`;
}
function ridge(points: [number, number][], rough: number) {
  return (
    points
      .map(([x, y], i) => {
        if (!i) return `M${x} ${y}`;
        const [X, Y] = points[i - 1];
        const steps = Math.ceil((x - X) / 5);
        return repeat(steps, (j) => {
          const t = (j + 1) / steps;
          return ` ${Math.round(X + t * (x - X))} ${Math.round(Y + t * (y - Y) + (t < 1 ? rough * (noise(j + x) - 0.5) : 0))}`;
        });
      })
      .join('') + 'V410H480Z'
  );
}

// Fade the hard edges of full-bleed geometry outside the image crop.
function edge(base: string) {
  return `<defs><linearGradient id="veil"><stop stop-color="${base}"/><stop offset=".42" stop-color="${base}"/><stop offset="1" stop-color="${base}" stop-opacity="0"/></linearGradient></defs><path d="M319 0h382v400H319Z" fill="url(#veil)"/>`;
}
function summit({ base, ink, a, b, c }: Ink) {
  const pines = repeat(42, (i) => {
    const x = Math.round(i * 16.3 + 556),
      y = 376 + Math.round(36 * Math.cos((x - 920) / 94));
    const h = 19 + Math.round((75 * noise(i) * Math.abs(x - 904)) / 322);
    return `<use href="#pine" transform="translate(${x} ${y}) scale(${round(h / 89)})"/>`;
  });
  const peak = ridge(
    [
      [480, 254],
      [673, 215],
      [727, 134],
      [786, 184],
      [844, 123],
      [858, 132],
      [901, 82],
      [982, 168],
      [1023, 156],
      [1070, 208],
      [1122, 197],
      [1210, 243],
    ],
    11,
  );
  return `<defs>
 ${glow('haze', b)}${vertical('snow', ink, a, b)}${vertical('dusk', a, b, base)}${vertical('moon', ink, c)}
 <path id="pine" d="M0 -95l-9 30 5-2-10 23 8-3-15 22 11-2-14 24 22-4v10h4v-10l18 6-11-23 10 1-14-24 9 3-11-22 5 1Z"/>
 <clipPath id="face"><path d="${peak}"/></clipPath>
 <path id="mist" d="M640 259q24-6 57-7 10-14 45-8 10-6 29 1 50 0 69 8h46q12-7 34-5t19-6q17-10 44-1 35-10 62 4l78 4-36 3h-32q-37 10-72 4l-96 3-26 6-145-7Z"/>
 </defs>
 <style>@keyframes mist{50%{transform:translateX(75px)}}@keyframes flight{50%{transform:translate(-54px,14px)}}.mist{animation:mist 18s ease-in-out infinite}</style>
 <ellipse cx="926" cy="230" rx="445" ry="380" opacity=".72" fill="url(#haze)"/>
 ${stars(ink)}
 <circle cx="924" cy="159" r="127" fill="url(#moon)"/>
 <circle cx="924" cy="159" r="138" fill="none" stroke="${ink}" stroke-opacity=".45"/>
 <g transform="translate(50 -130) scale(.96 .82)" opacity=".58" fill="${c}"><use class="mist" href="#mist"/></g>
 <path fill="${b}" d="${ridge(
   [
     [480, 284],
     [634, 179],
     [718, 218],
     [830, 142],
     [925, 221],
     [1020, 127],
     [1079, 153],
     [1160, 74],
     [1215, 138],
   ],
   12,
 )}"/>
 <path fill="${a}" opacity=".52" d="M1160 74l-37 66 20-12-38 75-78-48-36 26 29-55 59 26Z"/>
 <path fill="url(#dusk)" d="${peak}"/>
 <g clip-path="url(#face)">
 <path fill="url(#snow)" d="M663 250l80-130-17 46 14 23-10 24 27-18 2 36 22-15 83-129-24 58 11-4-60 116 76-96 47-104-17 58 19 45-5 17 14 24-34-22-12 7-15-6-28 40 20-9-17 24 15 9-42 27-96-2Z"/>
 <path fill="${base}" opacity=".54" d="M895 125l57 83-37-76 52 48-65-98 4 26Zm-20 27-10 40 25-37-18 17Zm-18 133 37-96 16 13 10 27 4-13 19 30 72-77 26 23-22 4-34 80Z"/>
 <path fill="${ink}" d="M818 155l30-38-12 36-2-11-32 45Zm46-35 45-43-30 58-7-6-39 62Z"/>
 </g>
 <g fill="${ink}" opacity=".55"><use href="#mist" class="mist"/><g transform="translate(380 35) scale(.7 .78)"><use href="#mist" class="mist"/></g></g>
 <path fill="${base}" opacity=".67" d="${ridge(
   [
     [480, 263],
     [716, 207],
     [813, 253],
     [890, 294],
     [979, 257],
     [1065, 268],
     [1213, 166],
   ],
   9,
 )}"/>
 <path fill="${base}" opacity=".69" d="${ridge(
   [
     [480, 341],
     [672, 270],
     [753, 282],
     [892, 341],
     [1038, 287],
     [1130, 298],
     [1210, 251],
   ],
   7,
 )}"/>
 <g fill="${base}"><path d="M498 392L${repeat(44, (i) => {
   const x = 556 + i * 16;
   return `${x} ${369 + Math.round(36 * Math.cos((x - 920) / 94))} `;
 })}V410H498Z"/>${pines}</g>
 <path fill="${base}" style="animation:flight 11s ease-in-out infinite" d="M981 92q9 0 11 3 5-8 16-8-10 2-15 12-4-5-12-7m-25-9q6-3 8 0 3-5 11-4-7 0-10 7-2-4-9-3m37-14q9-1 10 3 5-6 9-6l-9 9Z"/>${edge(base)}`;
}

function sundown({ base, ink, a, b, c }: Ink) {
  const rails = repeat(43, (i) => `M909 223L${100 * (i - 21) + 909} 406`);
  const rows = repeat(11, (i) => `M468 ${round(230 + 4 * 1.5 ** i)}H1230`);
  const stripes = repeat(13, (i) => `M756 ${95 + 11 * i}h300v${round(10.5 - 0.66 * i)}h-300Z`);
  return `<defs>
 ${glow('heat', c)}${vertical('sun', a, c, b)}${vertical('grid', c, b, a)}
 <clipPath id="stripe"><path d="M740 0H1070V95H740Z${stripes}"/></clipPath>
 <clipPath id="ground"><rect x="470" y="235" width="730" height="165"/></clipPath>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="${b}" stop-opacity="0"/><stop offset=".72" stop-color="${b}" stop-opacity=".58"/><stop offset="1" stop-color="${c}"/></linearGradient>
 <path id="flare" d="M0 0l120-5L240 0 120 4Z"/>
 </defs>
 <style>@keyframes drive{to{transform:scaleY(1.5)}}.road{transform-origin:909px 230px;animation:drive 1.6s linear infinite}@keyframes burn{50%{opacity:.65}}@keyframes comet{0%,54%{transform:translateX(260px);opacity:0}65%{opacity:.92}79%,100%{transform:translateX(-480px);opacity:0}}</style>
 <rect x="475" width="730" height="237" fill="url(#sky)"/>
 <ellipse cx="912" cy="139" rx="267" ry="222" fill="url(#heat)" style="animation:burn 4s ease infinite"/>
 ${stars(ink)}
 <g transform="translate(1080 62) rotate(-27)" fill="${ink}"><use href="#flare" style="animation:comet 6s linear infinite"/></g>
 <circle cx="907" cy="151" r="125" fill="url(#sun)" clip-path="url(#stripe)"/>
 <path fill="${b}" d="${ridge(
   [
     [480, 140],
     [653, 183],
     [741, 158],
     [870, 231],
     [935, 249],
     [1037, 181],
     [1114, 212],
     [1190, 140],
     [1205, 155],
   ],
   8,
 )}"/>
 <path fill="${base}" d="${ridge(
   [
     [480, 164],
     [622, 206],
     [677, 189],
     [718, 208],
     [767, 212],
     [864, 233],
     [955, 233],
     [1027, 208],
     [1075, 214],
     [1156, 176],
     [1206, 182],
   ],
   6,
 )}"/>
 <g fill="none" stroke="url(#grid)" opacity=".75" clip-path="url(#ground)">
 <path d="${rails}"/><path class="road" d="${rows}"/></g>
 <ellipse cx="910" cy="235" rx="270" ry="8" fill="url(#heat)"/>
 <ellipse cx="910" cy="235" rx="260" ry="1.3" fill="${ink}"/>
 <g transform="translate(910 235) scale(1 .43)" style="opacity:.63"><circle r="214" fill="url(#heat)" style="animation:burn 4s ease infinite"/></g>${edge(base)}`;
}
function tide({ base, ink, a, b, c }: Ink) {
  const curls = [
    [806, 109, 1.18, -32],
    [835, 79, 0.94, -20],
    [871, 65, 1.45, -10],
    [911, 62, 1.32, 9],
    [955, 77, 1.06, 30],
    [981, 96, 1.18, 39],
    [1008, 121, 0.91, 58],
    [792, 134, 0.78, -56],
    [840, 127, 0.8, 18],
    [884, 123, 0.56, 32],
    [962, 261, 0.71, 16],
    [1006, 250, 1, 3],
    [1046, 252, 1.08, 17],
    [1120, 292, 0.69, 5],
  ];
  const droplets = repeat(
    3,
    (k) =>
      `<path fill="${k === 2 ? a : ink}" style="animation:spray 3.2s -${k}s ease-in-out infinite" d="${repeat(
        47,
        (i) => {
          const t = 3.5 * noise(i + 103 * k) - 1.85,
            r = 99 + 61 * noise(i * 27 + k);
          return `M${Math.round(882 + r * Math.sin(t))} ${Math.round(152 - r * Math.cos(t))}a2 3 24 1 0 1 1Z`;
        },
      )}"/>`,
  );
  // Two converging families of flowing strokes follow the leading and trailing edges.
  const streams = repeat(26, (i) => {
    const t = i / 25;
    return `M${Math.round(754 + 490 * t)} 423C${Math.round(1019 + 102 * t)} ${Math.round(319 - 132 * t)} ${Math.round(985 - 61 * t)} ${Math.round(36 - 126 * t)} 778 152`;
  });
  const undertow = repeat(
    13,
    (i) => `M510 ${249 + 15 * i}Q${939 - 12 * i} ${395 + 10 * i} 938 ${195 - i * 4}`,
  );
  return `<defs>
 ${vertical('wave', a, b, base)}${vertical('disc', c, b)}
 <path id="break" d="M-34 22q-6-22 15-22-1-18 15-12 8-12 23 1-8-1-5 8l16 7-4 15q-8-16-17-3-7-18-21-9 7-1 5 9-9-10-18 2 2-7-1-8-7 2-8 12Z"/>
 <path id="current" d="${streams}"/>
 <clipPath id="breaker"><path d="M719 417C1030 308 987 32 778 152C925-90 1074 203 1167 254L1260 282V440H719Z"/></clipPath>
 <path id="ripple" d="M571 421Q712 285 952 365T1288 322"/>
 </defs>
 <style>@keyframes crest{50%{transform:translate(-12px,-8px) rotate(-3deg)}}.crest{transform-origin:898px 384px;animation:crest 6.4s ease-in-out infinite}@keyframes foam{to{stroke-dashoffset:420}}.foam{animation:foam 7.5s linear infinite}@keyframes spray{0%,100%{opacity:.2}50%{transform:translate(-22px,-14px);opacity:.96}}@keyframes roll{50%{transform:translateX(-32px)}}</style>
 <circle cx="762" cy="216" r="91" fill="url(#disc)"/>
 <circle cx="762" cy="216" r="100" fill="none" stroke="${c}" stroke-width="2" stroke-dasharray="1 5"/>
 <path stroke="${ink}" fill="none" stroke-opacity=".48" d="M546 224h216m-32 11H562m33 11h271m-240 12h139M955 87h330m-150 10h75m-195 14h211"/>
 <path fill="url(#wave)" d="M467 237Q712 241 821 296T1210 275V422H467Z"/>
 <g class="crest">
 <path fill="${base}" d="M470 264Q879 355 920 210Q944 94 775 153C900-84 1071 191 1173 251L1250 259V445H470Z"/>
 <path fill="none" stroke="${a}" stroke-opacity=".62" stroke-width="1.6" d="${undertow}"/>
 <g clip-path="url(#breaker)">
 <path fill="url(#wave)" d="M498 16H1260V441H498Z"/>
 <use href="#current" fill="none" stroke="${base}" stroke-width="2.6"/>
 <use href="#current" class="foam" fill="none" stroke="${a}" stroke-width="2" stroke-dasharray="49 371"/>
 </g>
 <path fill="${ink}" d="M784 153Q810 41 904 63T1024 151Q988 94 930 86T842 105Q870 97 904 119Q866 111 820 139Q850 135 861 154Q824 134 784 153ZM862 290Q979 208 1094 276L1176 291Q1093 305 1058 281Q993 252 920 277Z"/>
 <g fill="${ink}">${curls.map(([x, y, s, r]) => `<use href="#break" transform="translate(${x} ${y}) rotate(${r}) scale(${s})"/>`).join('')}</g>
 ${droplets}</g>
 <g fill="none" stroke="${a}" style="animation:roll 4.8s ease-in-out infinite">
 ${repeat(10, (i) => `<use href="#ripple" transform="translate(${8 * i} ${9 * i})" stroke-width="${round(0.7 + i * 0.26)}"/>`)}
 <use href="#ripple" class="foam" stroke="${ink}" stroke-width="3" stroke-dasharray="110 30"/></g>${edge(base)}`;
}

function eclipse({ base, ink, a, b, c }: Ink) {
  const rays = repeat(123, (i) => {
    const theta = (2 * i * Math.PI) / 123,
      r = 156 + noise(i) * 277;
    const x = Math.cos(theta),
      y = Math.sin(theta);
    return `M${Math.round(x * 130)} ${Math.round(y * 130)}L${Math.round(x * r)} ${Math.round(y * r)}`;
  });
  return `<defs>
 ${glow('atmosphere', b)}${glow('flare', a)}${glow('corona', ink)}
 <radialGradient id="planet" cx=".34" cy=".64" r=".72">
 <stop offset=".55" stop-color="${base}"/><stop offset=".84" stop-color="${b}" stop-opacity=".27"/><stop offset=".96" stop-color="${a}" stop-opacity=".73"/><stop offset="1" stop-color="${ink}"/></radialGradient>
 <linearGradient id="rings"><stop stop-color="${c}"/><stop offset=".38" stop-color="${c}" stop-opacity=".19"/><stop offset=".82" stop-color="${a}"/><stop offset="1" stop-color="${ink}"/></linearGradient>
 <path id="horizon" d="M-335 0A335 47 0 0 0 335 0"/>
 <g id="belts" stroke="url(#rings)" fill="none">${repeat(17, (i) => `<use href="#horizon" transform="scale(${round(90 - i * 2) / 100})" stroke-width="${i % 5 === 0 ? 2 : 1}" opacity="${i % 5 === 0 ? 0.97 : 0.52}"/>`)}</g>
 <path id="spokes" d="${rays}" stroke="url(#flare)" stroke-width="2"/>
 </defs>
 <style>@keyframes axis{to{transform:rotate(360deg)}}.axis{animation:axis 94s linear infinite}@keyframes sunspot{50%{transform:rotate(23deg)}}@keyframes spinbelt{50%{transform:rotate(-8deg)}}.ring{animation:spinbelt 17s ease-in-out infinite}@keyframes pulse{50%{opacity:.4;transform:scale(.9)}}</style>
 ${stars(ink)}
 <g transform="translate(913 196)">
 <circle r="387" fill="url(#atmosphere)" opacity=".8"/>
 <g class="axis" opacity=".24"><use href="#spokes"/></g>
 <circle r="148" fill="none" stroke="${b}" stroke-width="13" opacity=".51"/>
 <g transform="rotate(-25)">
 <g class="ring"><use href="#belts" transform="scale(1 -1)"/></g>
 <circle r="145" fill="${base}" stroke="${a}" stroke-width="2"/>
 <circle r="145" fill="url(#planet)"/>
 <g class="ring"><use href="#belts"/><path d="M-325 0A325 46 0 0 0 325 0" fill="none" stroke="${ink}" stroke-width="1" stroke-dasharray="1 8"/></g>
 </g>
 <g style="animation:sunspot 14s ease-in-out infinite"><g transform="translate(85 -118)">
 <circle r="94" fill="url(#flare)"/><circle r="41" fill="url(#corona)"/>
 <g style="animation:pulse 3.6s ease-in-out infinite"><ellipse rx="312" ry="5" fill="url(#corona)"/><ellipse rx="274" ry="15" fill="url(#flare)"/><ellipse ry="85" rx="4" fill="url(#corona)"/></g>
 </g></g>
 <g class="axis"><g transform="translate(-167 -69)"><circle r="17" fill="${base}"/><circle r="17" fill="url(#planet)"/></g></g>
 </g>`;
}
export const atlas: Art[] = [
  { id: 'summit', name: 'Summit', draw: summit },
  { id: 'sundown', name: 'Sundown', draw: sundown },
  { id: 'tide', name: 'Tide', draw: tide },
  { id: 'eclipse', name: 'Eclipse', draw: eclipse },
];
