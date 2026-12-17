import { tau, random, fract, type Frame, type Work } from './kit';
const { sin, cos, sqrt } = Math;
type Seed = (i: number, n: number) => [x: number, y: number, z: number, size: number, band: number];
const kind = 'Particles';

// Perspective-project procedural 3D samples and add soft footprints in screen space.
// No model assets, trained radiance field or external GPU runtime is required.
const stamps = new Map<string, HTMLCanvasElement>();
function stamp(color: string) {
  const existing = stamps.get(color);
  if (existing) return existing;
  const el = document.createElement('canvas');
  el.width = el.height = 32;
  const ctx = el.getContext('2d', { willReadFrequently: true })!,
    g = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, color);
  g.addColorStop(0.22, color + 'a0');
  g.addColorStop(0.6, color + '22');
  g.addColorStop(1, color + '00');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 32, 32);
  stamps.set(color, el);
  return el;
}
function cloud(f: Frame, base: number, yaw: number, pitch: number, fn: Seed) {
  const { c, a, b, d, w, count } = f,
    n = Math.round(base * count);
  const brushes = [a, b, d, w].map(stamp);
  const cy = cos(yaw),
    sy = sin(yaw),
    cx = cos(pitch),
    sx = sin(pitch);
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const [x, y, z, r, color] = fn(i, n);
    const X = x * cy + z * sy,
      Z = z * cy - x * sy;
    const depth = Z * cx + y * sx;
    const zoom = 1420 / (1420 - depth);
    const size = r * zoom;
    c.globalAlpha = Math.min(0.92, 0.46 * zoom * zoom);
    c.drawImage(brushes[color], zoom * X - size * 0.5, zoom * (y * cx - Z * sx) - size * 0.5, size, size);
  }
}
export const clouds: Work[] = [
  {
    id: 'medusa',
    name: 'Medusa',
    kind,
    palette: 2,
    note: 'A pulsing jellyfish bell drives phase-delayed filaments through a cloud of luminous samples.',
    render(f) {
      const { t, amount, glow, b } = f;
      glow(0, -142, 448, b, 0.28);
      cloud(f, 12100, t, 0.14, (i, n) => {
        const angle = i * 2.39996,
          v = i / n;
        if (v < 0.54) {
          const h = (v / 0.54) * 1.68,
            r = 268 * sin(h) * (1 + 0.08 * sin(t) * amount + 0.053 * cos(13 * angle));
          return [
            r * cos(angle),
            -82 - 216 * cos(h) + 16 * sin(angle * 13) + 24 * cos(t),
            r * sin(angle),
            6 + 4 * random(i),
            i % 7 === 0 ? 3 : 0,
          ];
        }
        const k = i % 26,
          q = (v - 0.54) / 0.46,
          a = (k * tau) / 26,
          r = 202 - 145 * q + 37 * cos(q * 6 + t);
        return [
          r * cos(a) + 35 * q * sin(q * 12 + t + a),
          -72 + q * (329 + 131 * random(k)) + 22 * cos(t),
          r * sin(a),
          9 - 3 * q,
          k % 3 ? 1 : 2,
        ];
      });
    },
  },
  {
    id: 'helix',
    name: 'Base Pairs',
    kind,
    palette: 4,
    note: 'Rotating backbone strands carry regularly spaced rungs through the depth plane.',
    render(f) {
      const { t, amount, c } = f;
      c.rotate(-0.53);
      cloud(f, 6900, t, 0.12, (i, n) => {
        const v = i / n,
          q = i % 4 < 2 ? v : Math.floor(v * 31) / 31;
        const a = q * tau * 2 + sin(t) * amount * 0.47;
        const r = i % 4 < 2 ? (i % 2 ? 1 : -1) * (163 + 14 * random(i)) : 322 * (random(i) - 0.5);
        return [r * cos(a), q * 810 - 405, r * sin(a), i % 4 < 2 ? 9 : 5, i % 4 < 2 ? i % 2 : 2];
      });
    },
  },
  {
    id: 'saturn',
    name: 'Cassini',
    kind,
    palette: 1,
    note: 'A tilted ring system passes behind a shaded planet with differential orbital speed.',
    render(f) {
      const { t, amount, c, glow, b } = f;
      c.rotate(-0.33);
      glow(0, 0, 338, b, 0.31);
      cloud(f, 18500, 0.1 * sin(t), 0.32 + 0.12 * cos(t), (i, n) => {
        if (i / n < 0.47) {
          const y = i / n / 0.235 - 1,
            r = sqrt(1 - y * y),
            a = i * 2.39996 + t;
          const h = 154 + 4 * sin(41 * y);
          return [
            h * r * cos(a),
            y * 154,
            h * r * sin(a),
            6 + 4 * Math.max(0, -r * cos(a) - y * 0.4),
            sin(y * 31) > 0 ? 0 : 1,
          ];
        }
        const radius = 231 + random(i) * 184;
        const a = i * 2.39996 + t * (radius < 331 ? 2 : 1),
          z = radius * sin(a),
          x = radius * cos(a);
        const hidden =
          (z < 0 && x * x + (z * sin(0.32 + 0.12 * cos(t))) ** 2 < 23100) || Math.abs(radius - 324) < 9;
        return [
          x,
          random(i) * 6,
          z,
          hidden ? 0 : amount * (4 + 2.5 * cos(radius * 0.18)),
          radius < 324 ? 1 : 3,
        ];
      });
    },
  },
  {
    id: 'skyline',
    name: 'Night Census',
    kind,
    palette: 3,
    note: 'Procedural towers rotate past the camera. Their window grids blink in traveling bands.',
    render(f) {
      const { t, amount } = f;
      cloud(f, 15400, t, 0.31, (i) => {
        const k = i % 105,
          x = ((k % 11) - 5) * 57,
          z = (Math.floor(k / 11) - 4) * 59;
        const height = 48 + (180 + 169 * amount) * random(k) * Math.exp(-0.000011 * (x * x + z * z));
        const j = Math.floor(i / 105),
          side = j % 4;
        const y = 231 - (Math.floor(j / 4) / 36) * height;
        const dx = side === 0 ? -19 : side === 1 ? 19 : ((j % 5) - 2) * 9,
          dz = side === 2 ? -19 : side === 3 ? 19 : ((j % 5) - 2) * 9;
        return [x + dx, y, z + dz, 4 + 3.6 * random(i), cos(y * 0.027 + t + k) > 0.84 ? 2 : side % 2];
      });
    },
  },
  {
    id: 'sonar',
    name: 'Depth Survey',
    kind,
    palette: 0,
    note: 'A scan plane reveals peaks in a sampled terrain as the camera banks.',
    render(f) {
      const { t, amount } = f;
      cloud(f, 14300, 0.4 * sin(t), 0.53, (i, n) => {
        const width = Math.floor(sqrt(n)),
          x = 379 * ((2 * (i % width)) / width - 1),
          z = (Math.floor(i / width) / width - 0.5) * 622;
        const h =
          216 * Math.exp(-(((x - 62) / 195) ** 2 + (z / 129) ** 2)) +
          53 * sin(x * 0.022 + cos(z * 0.036)) +
          44 * cos(z * 0.03);
        const ray = Math.abs(z - 310 * sin(t));
        return [x, 110 - h * amount, z, ray < 11 ? 11 : 4, ray < 11 ? 3 : h > 141 ? 2 : 0];
      });
    },
  },
  {
    id: 'plume',
    name: 'Updraft',
    kind,
    palette: 1,
    note: 'Rising sparks wind around a helical vortex and diffuse into drifting embers.',
    render(f) {
      const { t, u, amount, a, glow } = f;
      glow(0, 384, 337, a, 0.55);
      cloud(f, 10600, t, 0, (i) => {
        const v = fract(random(i) + u);
        const r = 21 + v * v * 261 * random(i + 23) * amount;
        const phi = v * 10 + i * 2.4;
        return [
          cos(phi) * r + 91 * sin(v * 9 + t),
          410 - 840 * v,
          r * sin(phi),
          12 - 7 * v,
          v < 0.3 ? 1 : i % 4 ? 0 : 2,
        ];
      });
    },
  },
  {
    id: 'orbital-density',
    name: 'Petal Cloud',
    kind,
    palette: 3,
    note: 'A spherical harmonic redistributes particles across intersecting lobes.',
    render(f) {
      const { t, amount } = f;
      cloud(f, 13000, t, 0.44, (i, n) => {
        const y = (2 * i) / n - 1,
          r = sqrt(1 - y * y),
          a = 2.39996 * i;
        const size =
          61 + 342 * Math.abs(sin(a * 3 + t) * r * r * y * 2.5) * (0.7 + 0.3 * random(i)) * amount ** 0.4;
        return [
          size * r * cos(a),
          size * y,
          size * r * sin(a),
          4 + 6 * random(i + 5),
          sin(a * 3 + t) * y > 0 ? 0 : 2,
        ];
      });
    },
  },
  {
    id: 'dandelion',
    name: 'Seed Flight',
    kind,
    palette: 5,
    note: 'Radial seed heads detach from a sphere and drift on a periodic wind.',
    render(f) {
      const { t, amount } = f;
      cloud(f, 11300, 0.5 * sin(t), -0.28, (i) => {
        const k = i % 234,
          y = k / 117 - 1,
          h = sqrt(1 - y * y),
          a = 2.39996 * k;
        const u = random(i),
          r = 76 + 181 * u;
        const v = Math.max(0, sin(t + 0.016 * k)) ** 3 * amount;
        const spread = u > 0.78 ? 24 : 0;
        return [
          r * h * cos(a) + cos(i * 8) * spread + v * 176,
          r * y + sin(i * 8) * spread - v * 79,
          r * h * sin(a),
          u > 0.78 ? 7 : 3.5,
          0,
        ];
      });
    },
  },
];
