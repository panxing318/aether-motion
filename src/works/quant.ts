import { tau, random, beat, type Frame, type Work } from './kit';
import {
  tailMean,
  garch,
  forward,
  hawkes,
  normalUpdate,
  kalman,
  impact,
  imbalance,
  reservation,
  remaining,
} from './models';
const { sin, cos, exp, sqrt } = Math;
const kind = 'Models';
const gaussian = (i: number) =>
  sqrt(-2 * Math.log(0.0001 + 0.9999 * random(i))) * cos(tau * random(i + 1734));
function plate(f: Frame, title: string, metric: string) {
  const { text, a, w, line, fade } = f;
  text(title, -428, -336, 35, w, 'left');
  text('SYNTHETIC', 425, -332, 18, a, 'right', 500, 'monospace');
  line(-426, -287, 426, -287, fade(w, 0.26));
  line(-426, 285, 426, 285, fade(w, 0.26));
  text(metric, -425, 333, 24, a, 'left', 500, 'monospace');
}
export const quant: Work[] = [
  {
    id: 'tail-loss',
    name: 'Tail Risk',
    kind,
    palette: 1,
    note: 'Monte Carlo · inspect the worst 2.5 percent of 2,000 seeded losses and their mean.',
    render(f) {
      const { a, b, t, amount, count, box, fade, line, text, w } = f;
      const data = Array.from(
        { length: 2000 },
        (_, i) => amount * (gaussian(i) * cos(t) + gaussian(i + 4000) * sin(t)),
      );
      const es = tailMean(data);
      plate(f, 'Monte Carlo', 'ES 97.5%     ' + es.toFixed(3) + '    /    2,000 draws');
      const n = Math.round(52 * count),
        bins = Array(n).fill(0),
        step = 840 / n;
      for (const x of data) bins[Math.max(0, Math.min(n - 1, Math.floor(((x / amount + 4) / 8) * n)))]++;
      const peak = Math.max(...bins);
      bins.forEach((v, i) => {
        const h = (v / peak) * 405;
        box(-420 + step * i, 211 - h, step - 2, h, 2, i / n > 0.74 ? a : fade(b, 0.72));
      });
      const x = (105 * es) / amount;
      line(x, -212, x, 219, w, 2);
      text('ES', x, -241, 23, w);
    },
  },
  {
    id: 'variance',
    name: 'Volatility Clusters',
    kind,
    palette: 4,
    note: 'GARCH(1,1) · each shock updates a conditional variance envelope.',
    render(f) {
      const { t, a, b, w, amount, count, trace, fade, path, line } = f;
      const n = Math.round(134 * count);
      const returns = Array.from(
        { length: n },
        (_, i) => gaussian(i) * (0.18 + 0.95 * (0.5 + 0.5 * cos((15 * i) / n + t)) ** 3) * amount,
      );
      const sigma = garch(returns).map(Math.sqrt);
      plate(f, 'GARCH (1,1)', 'σ next     ' + sigma[n - 1].toFixed(3) + '    /    α .12    β .84');
      const band = trace(n - 1, (v, i) => [824 * v - 412, Math.min(248, sigma[i] * 146)]);
      path(
        [
          ...band,
          ...band
            .slice()
            .reverse()
            .map(([x, y]): [number, number] => [x, -y]),
        ],
        fade(a, 0.15),
        1,
        true,
      );
      path(band, a);
      path(
        band.map(([x, y]) => [x, -y]),
        a,
      );
      returns.forEach((r, i) =>
        line(band[i][0], 0, band[i][0], -231 * Math.tanh(r * 0.59), r > 0 ? b : w, 3),
      );
    },
  },
  {
    id: 'regimes',
    name: 'Hidden States',
    kind,
    palette: 0,
    note: 'Hidden Markov filter · propagate a prior through three states and normalize each observation.',
    render(f) {
      const { a, b, d, w, fade, t, amount, count, dot, text, line, glow, polar } = f;
      let prob = [0.7, 0.2, 0.1];
      const trans = [
        [0.9, 0.09, 0.01],
        [0.1, 0.8, 0.1],
        [0.02, 0.12, 0.86],
      ];
      const colors = [a, d, b];
      const n = Math.round(72 * count);
      for (let i = 0; i < n; i++) {
        const x = 1 + Math.sin((i * 0.082) / count + t) * amount;
        prob = forward(
          prob,
          trans,
          [0, 1, 2].map((k) => exp(-((x - k) ** 2) * 1.5)),
        );
        let y = 247;
        prob.forEach((v, j) => {
          line((i * 814) / n - 401, y, (i * 814) / n - 401, y - 105 * v, colors[j], 710 / n);
          y -= 105 * v;
        });
      }
      plate(f, 'Hidden Markov model', 'Filtered state probability    /    ' + n + ' observations');
      const nodes = colors.map((_, j) => polar(171, (j * tau) / 3 - tau / 4, 0, -59));
      nodes.forEach(([x, y], j) => {
        line(x, y, ...nodes[(j + 1) % 3], fade(w, 0.45), 2);
      });
      nodes.forEach(([x, y], j) => {
        const r = 45 + 39 * prob[j];
        glow(x, y, r * 2, colors[j]);
        dot(x, y, r, colors[j]);
        text(Math.round(100 * prob[j]) + '%', x, y, 28, '#111');
        text(['LOW', 'MID', 'HIGH'][j], x + (j === 0 ? 126 : (j === 1 ? 1 : -1) * 144), y, 20, w);
      });
    },
  },
  {
    id: 'aftershocks',
    name: 'Aftershocks',
    kind,
    palette: 1,
    note: 'Hawkes intensity · ordered impulses lift a conditional rate which decays exponentially.',
    render(f) {
      const { t, u, count, amount, trace, path, dot, line, fade, a, b, w, glow } = f;
      const events = [0.04, 0.16, 0.19, 0.34, 0.36, 0.38, 0.39, 0.63, 0.7, 0.73, 0.89];
      const rate = (v: number) => hawkes(v, events, 0.15, amount, 17 * count);
      plate(
        f,
        'Hawkes process',
        'λ(t)   ' + rate(u).toFixed(3) + '    /    ' + events.filter((x) => x < u).length + ' events',
      );
      const graph = (v: number) => 184 - 413 * Math.tanh(rate(v) * 0.39);
      path(
        trace(540, (k) => [k * 824 - 412, graph(k)]),
        fade(w, 0.28),
      );
      path(
        trace(360, (k) => [k * u * 824 - 412, graph(k * u)]),
        a,
        4,
      );
      events.forEach((x) => {
        const X = x * 824 - 412;
        line(X, 190, X, 222, x < u ? b : fade(w, 0.3), 6);
        if (x < u) dot(X, graph(x), 9, b);
      });
      const X = u * 824 - 412;
      glow(X, graph((t / tau) % 1), 56, a);
      dot(X, graph(u), 8, w);
    },
  },
  {
    id: 'posterior',
    name: 'Posterior',
    kind,
    palette: 3,
    note: 'Bayesian inference · combine a Gaussian prior with a moving observation of known uncertainty.',
    render(f) {
      const { t, count, amount, a, b, w, d, fade, trace, path, text } = f;
      const z = 2.5 * sin(t),
        noise = 1 / count;
      const state = normalUpdate(-0.6, amount, z, noise);
      plate(
        f,
        'Bayesian update',
        'Posterior    μ ' + state.mean.toFixed(2) + '    σ² ' + state.variance.toFixed(2),
      );
      [
        [-0.6, amount, b, 'PRIOR'],
        [z, noise, d, 'DATA'],
        [state.mean, state.variance, a, 'POSTERIOR'],
      ].forEach(([m, v, col, label], i) => {
        const pts = trace(280, (k) => [
          k * 820 - 410,
          195 - (184 / sqrt(+v)) * exp(-((k * 10 - 5 - Number(m)) ** 2) / (2 * Number(v))),
        ]);
        path([...pts, [410, 195], [-410, 195]], fade(String(col), 0.17), 0, true);
        path(pts, String(col), i === 2 ? 6 : 3);
        text(String(label), i * 240 - 240, -232, 20, i === 2 ? w : String(col));
      });
    },
  },
  {
    id: 'kalman',
    name: 'Signal Recovery',
    kind,
    palette: 2,
    note: 'Kalman filter · follow a sampled signal through noisy observations and a scalar process model.',
    render(f) {
      const { a, b, w, amount, count, t, trace, path, dot, fade, line } = f;
      const z = Array.from(
        { length: 117 },
        (_, i) => sin(i * 0.067 + t) + 0.4 * sin(i * 0.16 - t) + gaussian(i) * 0.39 * amount,
      );
      const filtered = kalman(z, 0.044, count * 0.6);
      plate(f, 'Kalman filter', 'Estimate    ' + filtered[116].toFixed(3) + '     /    117 samples');
      const y = (v: number) => -233 * Math.tanh(v * 0.77);
      for (let i = 0; i < z.length; i++) {
        const x = i * 7 - 406;
        line(x, y(z[i]), x, y(filtered[i]), fade(b, 0.62));
        dot(x, y(z[i]), 3.6, w);
      }
      path(
        trace(116, (_, i) => [i * 7 - 406, y(filtered[i])]),
        a,
        5,
      );
    },
  },
  {
    id: 'price-impact',
    name: 'Impact',
    kind,
    palette: 4,
    note: 'Kyle linear impact · combine a directional order with synthetic noise and map net size through λ.',
    render(f) {
      const { t, a, b, w, amount, count, trace, path, line, dot, fade, glow } = f;
      const k = amount * 0.29;
      const points = trace(Math.round(82 * count), (v, i) => {
        const x = (v - 0.5) * 2,
          err = 0.32 * cos(t + random(i) * tau);
        return [x * 357, -325 * impact(x, err, k)];
      });
      plate(f, 'Linear impact', 'ΔP = λ(X + U)      /      λ ' + k.toFixed(3));
      line(-410, 0, 410, 0, fade(w, 0.3));
      line(0, -234, 0, 234, fade(w, 0.3));
      path(
        [
          [-357, 325 * k],
          [357, -325 * k],
        ],
        w,
        3,
      );
      points.forEach(([x, y]) => {
        glow(x, y, 17, x < 0 ? a : b, 0.31);
        dot(x, y, 5, x < 0 ? a : b);
      });
    },
  },
  {
    id: 'order-book',
    name: 'Book Pressure',
    kind,
    palette: 4,
    note: 'Order flow imbalance · compare signed changes at fixed bid and ask levels.',
    render(f) {
      const { t, a, b, w, amount, count, box, text, fade } = f;
      const n = Math.ceil(7 * count),
        h = 426 / n;
      const size = (j: number, v: number) => 176 + 85 * sin(j * 0.86 + v) + 34 * cos(1.74 * j - v) * amount;
      const v = imbalance(size(0, t) - size(0, t - 0.34), size(0, -t) - size(0, -t + 0.34));
      plate(f, 'Order flow imbalance', 'Best level Δbid − Δask     ' + v.toFixed(2));
      for (let j = 0; j < n; j++) {
        const y = -201 + h * j;
        for (const sign of [-1, 1]) {
          const n = size(j, sign * t),
            color = sign === 1 ? b : a;
          box(sign * 32, y, sign * n, h - 8, 4, fade(color, 0.74 - (0.32 * j) / 12));
          text(String(Math.round(n)), sign * 374, y + h * 0.46, 21, w);
        }
      }
      text('BID', 210, -242, 22, b);
      text('ASK', -210, -242, 22, a);
    },
  },
  {
    id: 'inventory',
    name: 'Inventory Skew',
    kind,
    palette: 0,
    note: 'Avellaneda–Stoikov reservation price · watch the inventory adjustment contract as the horizon approaches.',
    render(f) {
      const { t, u, a, b, w, line, dot, text, amount, count, fade, path, trace } = f;
      const q = amount * 4 * sin(t + 0.5),
        r = (v: number) => reservation(0, q, 0.25, count, 1 - v);
      plate(f, 'Reservation price', 'r − S     ' + r(u).toFixed(3) + '     /    q ' + q.toFixed(2));
      const y = (v: number) => -203 * Math.tanh(r(v));
      for (let i = -3; i < 4; i++) line(-405, 66 * i, 405, 66 * i, fade(w, 0.14));
      line(-405, 0, 405, 0, w);
      for (const offset of [-32, 32])
        path(
          trace(160, (v) => [810 * v - 405, y(v) + offset]),
          fade(b, 0.75),
          2,
        );
      path(
        trace(160, (v) => [810 * v - 405, y(v)]),
        a,
        5,
      );
      dot(810 * u - 405, y(u), 11, a);
      text('S', 428, 0, 20, w);
    },
  },
  {
    id: 'execution',
    name: 'Time Slices',
    kind,
    palette: 1,
    note: 'Almgren–Chriss · compare a hyperbolic inventory path with a constant-rate schedule.',
    render(f) {
      const { t, u, a, b, w, fade, line, path, dot, trace, box, count, amount } = f;
      const k = 0.25 + amount * 4 * beat(t / tau);
      plate(
        f,
        'Execution schedule',
        'κ ' + k.toFixed(2) + '    /    remaining ' + (remaining(u, k) * 100).toFixed(1) + '%',
      );
      const n = Math.round(22 * count),
        h = 799 / n;
      for (let j = 0; j < n; j++) {
        const v = j / n;
        box(-400 + j * h, 211, h - 4, -408 * remaining(v, k), 2, fade(j / n < u ? a : b, 0.52));
      }
      line(-400, -197, 400, 211, fade(w, 0.5));
      path(
        trace(180, (v) => [800 * v - 400, 211 - 408 * remaining(v, k)]),
        a,
        5,
      );
      dot(800 * u - 400, 211 - 408 * remaining(u, k), 10, w);
    },
  },
];
