import { tau, random, fract, beat, type Work, type Point } from './kit';
const { sin, cos, PI } = Math;
const kind = 'Mechanics';
export const mechanics: Work[] = [
  {
    id: 'fourier',
    name: 'Square Signal',
    kind,
    palette: 2,
    note: 'Chain odd harmonics to reconstruct a square wave. Density sets the number of oscillators.',
    render({ t, a, w, b, d, fade, dot, line, path, trace, polar, glow, count, amount }) {
      const n = Math.round(7 * count);
      const tip = (v: number, paint = false): Point => {
        let x = -262,
          y = 0;
        for (let j = 0; j < n; j++) {
          const k = 2 * j + 1,
            r = (158 * amount ** 0.4) / k;
          const [xx, yy] = polar(r, k * v, x, y);
          if (paint) {
            dot(x, y, r, fade(w, 0.32), 1.5);
            line(x, y, xx, yy, j % 2 ? d : b, 3);
            dot(x, y, 4, w);
          }
          x = xx;
          y = yy;
        }
        return [x, y];
      };
      const [x, y] = tip(t, true);
      line(-470, 0, 485, 0, fade(w, 0.18));
      line(x, y, 65, y, fade(w, 0.6));
      path(
        trace(420, (u) => [65 + 410 * u, tip(t - u * 8)[1]]),
        a,
        5,
      );
      glow(x, y, 52, a);
      dot(x, y, 7, w);
      dot(65, y, 6, a);
    },
  },
  {
    id: 'cradle',
    name: 'Impulse',
    kind,
    palette: 1,
    note: 'A pendulum transfers its momentum through a row of suspended masses.',
    render({ c, t, amount, count, line, glow, dot, a, b, bg, w, fade }) {
      const n = Math.round(5 * count) + 2,
        r = 282 / n;
      line(-344, -340, 344, -340, fade(w, 0.5), 8);
      for (let i = 0; i < n; i++) {
        const x = (2 * i - n + 1) * r;
        const angle =
          (i === 0 ? Math.min(0, cos(t)) : i === n - 1 ? Math.max(0, cos(t)) : 0) * 0.44 * amount ** 0.45;
        const X = x + 458 * sin(angle),
          Y = 458 * cos(angle) - 340;
        line(x - 24, -340, X, Y, fade(w, 0.47));
        line(x + 24, -340, X, Y, fade(a, 0.5));
        glow(X, Y, r * 2.3, a, 0.27);
        const g = c.createRadialGradient(X - r * 0.38, Y - r * 0.47, 1, X, Y, r);
        [w, b, a, bg, a].forEach((v, i) => g.addColorStop([0, 0.2, 0.51, 0.91, 1][i], v));
        c.fillStyle = g;
        c.beginPath();
        c.arc(X, Y, r, 0, tau);
        c.fill();
        dot(X - r * 0.32, Y - r * 0.47, r * 0.11, w);
      }
    },
  },
  {
    id: 'pendulum',
    name: 'Phase Choir',
    kind,
    palette: 3,
    note: 'A bank of pendulums with integer frequency offsets repeatedly loses and recovers alignment.',
    render({ t, a, b, w, fade, line, dot, glow, count, amount }) {
      const n = Math.round(23 * count);
      for (let i = n - 1; i >= 0; i--) {
        const x = (i / n - 0.5) * 495,
          y = -307 - i * 2;
        const v = sin((3 + i) * t) * 0.37 * amount ** 0.5;
        const X = x + 553 * sin(v),
          Y = y + 553 * cos(v) + i * 6;
        line(x, y, X, Y, fade(w, 0.43));
        dot(x, y, 4, w);
        glow(X, Y, 61, i % 2 ? a : b);
        dot(X, Y, 13, a);
        dot(X - 3, Y - 4, 5, w);
      }
    },
  },
  {
    id: 'roulette',
    name: 'Rolling Proof',
    kind,
    palette: 0,
    note: 'Trace a trochoid from an offset pin on a rolling wheel.',
    render({ a, w, b, t, u, line, path, trace, dot, glow, fade, count, amount }) {
      const r = 117,
        h = 143,
        travel = tau * r;
      const pin = (v: number): Point => [(v - PI) * r - r * sin(v) * amount, h - r + r * cos(v) * amount];
      const x = (u - 0.5) * travel,
        [X, Y] = pin(t);
      for (let i = 0; i <= 24; i++) line((i - 12) * 38, h, (i - 12) * 38 - 16, h + 20, fade(w, 0.48));
      line(-475, h, 475, h, w, 3);
      dot(x, h - r, r, fade(b, 0.24));
      dot(x, h - r, r, w, 3);
      path(
        trace(270, (k) => pin(k * tau)),
        fade(a, 0.22),
        3,
      );
      path(
        trace(270, (k) => pin(k * t)),
        a,
        5 * count,
      );
      line(x, h - r, X, Y, w, 3);
      dot(x, h - r, 7, w);
      glow(X, Y, 69, a);
      dot(X, Y, 11, w);
    },
  },
  {
    id: 'tesseract',
    name: 'Fourth Axis',
    kind,
    palette: 4,
    note: 'Rotate in two orthogonal four-dimensional planes and project the hypercube down to the screen.',
    render({ t, amount, count, glow, dot, line, a, b, w }) {
      const points = Array.from({ length: 16 }, (_, i) => {
        const [x, y, z, k] = [1, 2, 4, 8].map((bit) => (i & bit ? 1 : -1));
        const h = t + 0.26 * amount;
        const U = x * cos(t) - k * sin(t),
          W = x * sin(t) + k * cos(t),
          V = y * cos(h) - z * sin(h),
          Z = z * cos(h) + y * sin(h);
        const s = 166 / (1 - 0.22 * W - 0.17 * Z);
        return [(U * 0.86 - V * 0.5) * s, (V * 0.86 + U * 0.5) * s];
      });
      points.forEach(([x, y], i) => {
        for (const bit of [1, 2, 4, 8])
          if (!(i & bit)) {
            const [X, Y] = points[i + bit];
            line(x, y, X, Y, bit === 8 ? w : i & 8 ? a : b, 3 * count);
          }
        glow(x, y, 47, a);
        dot(x, y, 7, w);
      });
    },
  },
  {
    id: 'prism-ray',
    name: 'Dispersion',
    kind,
    palette: 5,
    note: 'A swept white beam separates into a continuous angular spectrum across a glass wedge.',
    render({ c, path, line, glow, fade, w, a, t, amount, count }) {
      const y = 55 * sin(t),
        spread = 142 * amount;
      const X = -(y + 293) * 0.55,
        Y = (y + 293) * 0.55;
      glow(0, 0, 411, a, 0.13);
      path(
        [
          [0, -293],
          [-286, 227],
          [286, 227],
          [0, -293],
        ],
        fade(w, 0.12),
        1,
        true,
      );
      path(
        [
          [0, -293],
          [-286, 227],
          [286, 227],
          [0, -293],
        ],
        fade(w, 0.76),
        3,
      );
      line(-1000, y + 100, X, y, w, 6);
      glow(X, y, 52, w);
      const n = Math.floor(108 * count);
      c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < n; i++) {
        const q = i / n - 0.5,
          dy = 40 * q;
        const col = 'hsla(' + Math.round((264 * i) / n) + ',94%,58%,.42)';
        line(X, y, Y + dy * 0.55, y + dy, col, 2);
        line(Y + dy * 0.55, y + dy, 1000, y + 99 + q * spread * 4, col, 6);
      }
    },
  },
  {
    id: 'rosette',
    name: 'Spirograph',
    kind,
    palette: 1,
    note: 'An inner gear traces a hypotrochoid with a selectable pen offset.',
    render({ t, amount, count, a, w, b, d, path, trace, polar, dot, line, glow, fade }) {
      const R = 346,
        r = (R * 3) / 11,
        pen = r * amount;
      const f = (v: number): Point => [
        (R - r) * cos(v) + pen * cos((v * 8) / 3),
        (R - r) * sin(v) - pen * sin((v * 8) / 3),
      ];
      const v = t * 3,
        [x, y] = polar(R - r, v),
        [X, Y] = f(v);
      dot(0, 0, R, fade(w, 0.26), 2);
      dot(x, y, r, fade(b, 0.85), 3);
      for (let i = 0; i < 18 * count; i++)
        path(
          trace(600, (k) => f(v - k * PI * 6 * (1 - i * 0.025))),
          fade(a, 0.081),
          1 + i * 0.68,
        );
      path(
        trace(700, (k) => f(v - k * PI * 6)),
        d,
        2,
      );
      line(x, y, X, Y, w, 3);
      dot(x, y, 6, w);
      glow(X, Y, 62, b);
      dot(X, Y, 9, w);
    },
  },
  {
    id: 'kepler',
    name: 'Equal Areas',
    kind,
    palette: 2,
    note: 'Solve Kepler’s equation and shade equal-time sectors while a planet changes speed.',
    render({ a, b, w, t, d, count, amount, line, path, dot, trace, glow, fade }) {
      const e = Math.min(0.84, 0.51 * amount),
        R = 395;
      const f = (m: number): Point => {
        let E = m;
        for (let j = 0; j < 7; j++) E -= (E - e * sin(E) - m) / (1 - e * cos(E));
        return [R * cos(E), R * Math.sqrt(1 - e * e) * sin(E) * 0.74];
      };
      const n = 2 * Math.ceil(5 * count),
        x = R * e;
      for (let j = 0; j < n; j += 2) {
        const pts = trace(60, (k) => f(t + ((j + k) * tau) / n));
        path([[x, 0], ...pts], fade(b, 0.29), 0, true);
        line(x, 0, ...pts[0], fade(a, 0.48));
      }
      path(
        trace(200, (k) => f(tau * k)),
        a,
        2,
      );
      glow(x, 0, 138, d);
      dot(x, 0, 25, w);
      const [X, Y] = f(t);
      glow(X, Y, 56, a);
      dot(X, Y, 13, a);
    },
  },
  {
    id: 'lens-bench',
    name: 'Convergence',
    kind,
    palette: 0,
    note: 'Parallel light rays pass through a biconvex lens and meet at a moving focal plane.',
    render({ t, a, b, w, amount, count, fade, line, path, trace, glow, c }) {
      const f = 244 + 115 * sin(t) * amount;
      const half = (v: number) => 62 * (1 - (v / 333) ** 2);
      const rim = trace(180, (v) => {
        const y = 333 * sin(v * tau);
        return [Math.sign(cos(v * tau)) * half(y), y];
      });
      path(rim, fade(b, 0.3), 0, true);
      path(rim, w, 2);
      c.globalCompositeOperation = 'lighter';
      const n = Math.ceil(12 * count);
      for (let i = -n; i <= n; i++) {
        const y = (i * 285) / n;
        line(-475, y, -half(y), y, fade(a, 0.57));
        line(-half(y), y, 0, y, fade(w, 0.6));
        line(0, y, 480, Math.max(-480, Math.min(480, y * (1 - 480 / f))), fade(a, 0.65));
        const x = fract(t / tau + i * 0.023) * 930 - 465;
        glow(x, x > 0 ? y * (1 - x / f) : y, 13, b, 0.9);
      }
      glow(f, 0, 95, w);
    },
  },
  {
    id: 'brownian',
    name: 'Diffusion',
    kind,
    palette: 3,
    note: 'Seeded particles disperse from a central source. Short trails reveal the last diffusion steps.',
    render({ u, c, a, b, d, count, amount, line, dot, fade, glow }) {
      c.globalCompositeOperation = 'lighter';
      glow(0, 0, 225, b, 0.45);
      for (let i = 0; i < 620 * count; i++) {
        const age = fract(u + random(i)),
          n = age * 38;
        let x = 0,
          y = 0;
        for (let j = 0; j < n; j++) {
          const angle = random(i * 113 + j) * tau,
            step = Math.min(1, n - j) * 38 * amount;
          const X = x + step * cos(angle),
            Y = y + step * sin(angle);
          if (j > n - 6) line(x, y, X, Y, fade(i % 3 ? a : d, (j - n + 6) * 0.064 * beat(age)), 1.5);
          x = X;
          y = Y;
        }
        dot(x, y, 3 * beat(age), i % 3 ? a : d);
      }
    },
  },
];
