import { beat, fract, tau, random, clamp, ease, type Frame, type Work, type Point } from './kit';
const { sin, cos } = Math;
const kind = 'Agent UI';

export type TraceSpan = { name: string; start: number; end: number; lane: number };
export const sampleTrace: TraceSpan[] = [
  { name: 'Plan', start: 0, end: 0.23, lane: 0 },
  { name: 'Collect', start: 0.17, end: 0.58, lane: 1 },
  { name: 'Parse', start: 0.21, end: 0.5, lane: 2 },
  { name: 'Verify', start: 0.53, end: 0.77, lane: 3 },
  { name: 'Draft', start: 0.61, end: 0.9, lane: 4 },
  { name: 'Commit', start: 0.87, end: 1, lane: 5 },
];
export function drawTrace(f: Frame, spans: readonly TraceSpan[], now: number) {
  const { a, b, w, d, line, box, text, fade, glow, count, amount } = f;
  const end = Math.max(...spans.map((s) => s.end));
  const lanes = Math.max(1, ...spans.map((s) => s.lane + 1)),
    row = 584 / lanes;
  const x = (t: number) => -224 + 645 * clamp(t / end);
  for (let j = 0; j <= 10; j++) line(x((end * j) / 10), -277, x((end * j) / 10), 294, fade(w, 0.16));
  for (const s of spans) {
    const y = -267 + s.lane * row,
      h = row * 0.58;
    text(s.name, -429, y + h / 2, Math.min(27, row * 0.45), w, 'left', 600, 'Arial', 182);
    box(x(s.start), y, x(s.end) - x(s.start), h, 8, fade(w, 0.12));
    if (now > s.start)
      box(x(s.start), y, Math.min(x(now), x(s.end)) - x(s.start), h, 8, [a, b, d][s.lane % 3]);
  }
  line(x(now), -305, x(now), 307, w, 2 * count);
  glow(x(now), -305, 42 * amount, a);
  text('TRACE', -427, -359, 29, w, 'left');
  text(Math.round(100 * clamp(now / end)) + '%', 420, -359, 30, a, 'right', 500, 'monospace');
}
function node(f: Frame, x: number, y: number, name: string, phase: number, width = 219) {
  const { w, bg, a, fade, box, dot, text, glow } = f;
  const col = phase < 0 ? fade(w, 0.3) : phase < 0.23 ? a : w;
  box(x - width / 2, y - 43, width, 86, 18, bg);
  box(x - width / 2, y - 43, width, 86, 18, col, 2.5);
  dot(x - width / 2 + 28, y, 7, col);
  if (phase > 0 && phase < 0.23) glow(x - width / 2 + 28, y, 35, col, 0.8);
  text(name, x + 10, y, 26, col, 'center', 600, 'Arial', width - 65);
}
export const agents: Work[] = [
  {
    id: 'agent-tree',
    name: 'Delegation',
    kind,
    palette: 0,
    note: 'An orchestrator fans a job out to three specialists and joins their results.',
    render(f) {
      const { trace, path, dot, u, a, w, count, amount, fade } = f;
      const from: Point = [0, -290],
        to: Point = [0, 290];
      for (let j = -1; j < 2; j++) {
        const x = 306 * j;
        for (let i = 0; i < 2; i++) {
          const F = i ? [x, 0] : from,
            T = i ? to : [x, 0];
          const point = (v: number): Point => [F[0] + (T[0] - F[0]) * ease(v), F[1] + 290 * v];
          path(trace(60, point), fade(w, 0.36), 2 * count);
          const v = clamp((u - i * 0.46 - 0.09 * (j + 1)) * 3);
          if (v > 0 && v < 1) dot(...point(v), 10 * amount, a);
        }
        node(f, x, 0, ['Research', 'Code', 'Check'][j + 1], u - 0.17 - 0.09 * (j + 1));
      }
      node(f, ...from, 'Planner', u);
      node(f, ...to, 'Combine', u - 0.76);
    },
  },
  {
    id: 'trace',
    name: 'Parallel Trace',
    kind,
    palette: 2,
    note: 'Six overlapping tool spans share one playhead. Pass your own timing data to drawAgentTrace.',
    render(f) {
      drawTrace(f, sampleTrace, f.u);
    },
  },
  {
    id: 'tool-call',
    name: 'Tool Call',
    kind,
    palette: 4,
    note: 'A command advances from arguments to execution and a framed result.',
    render({ text, box, dot, t, u, a, b, w, fade, count, amount, line }) {
      box(-430, -273, 860, 546, 30, fade(w, 0.065));
      box(-430, -273, 860, 546, 30, fade(w, 0.22), 2);
      [a, b, w].forEach((col, i) => dot(-375 + 30 * i, -219, 8, col));
      text('tool.run', 370, -219, 24, w, 'right', 500, 'monospace');
      line(-430, -167, 430, -167, fade(w, 0.17));
      const s = '> render(scene, frame: 24)';
      text(
        s.slice(0, Math.floor(u * 80)) + (u < 0.35 ? '▌' : ''),
        -365,
        -77,
        35,
        a,
        'left',
        600,
        'monospace',
      );
      for (let j = 0; j < 36; j++) box(-366 + j * 20, 41, 13, 32 * amount, 3, j < u * 60 ? b : fade(w, 0.12));
      text(
        u < 0.6 ? 'Rendering ' + '.'.repeat(1 + (Math.floor(t * count * 3) % 3)) : '✓  frame.png',
        -365,
        161,
        30,
        w,
        'left',
        500,
        'monospace',
      );
    },
  },
  {
    id: 'token-stream',
    name: 'Token Stream',
    kind,
    palette: 3,
    note: 'A stream fills a response line by line with per-token latency and a live caret.',
    render({ box, u, t, count, amount, a, d, w, fade, text }) {
      text('◆   RESPONSE', -418, -326, 26, a, 'left');
      let x = -416,
        y = -202;
      const n = Math.floor(41 * count);
      for (let i = 0; i < n; i++) {
        const l = 42 + (random(i) * 105) / count;
        if (x + l > 420) {
          x = -416;
          y += 67;
        }
        if (i / n > u || y > 373) break;
        box(x, y, l, 34, 8, fade(i % 7 ? w : d, 0.25 + 0.66 * random(i + 14)));
        x += l + 11;
      }
      box(x, Math.min(y, 373) - 9, 6, 51, 2, fade(a, 0.3 + 0.7 * beat(t * amount)));
      text(
        String(Math.ceil(u * n)).padStart(2, '0') + ' / ' + n,
        419,
        -326,
        27,
        w,
        'right',
        500,
        'monospace',
      );
    },
  },
  {
    id: 'context',
    name: 'Context Window',
    kind,
    palette: 0,
    note: 'A segmented capacity gauge shows how different parts of a prompt fill a fixed budget.',
    render({ u, c, a, b, d, w, fade, text, count, amount, box }) {
      const v = 0.05 + 0.89 * beat(u);
      const n = Math.round(148 * count);
      for (let j = 0; j < n; j++) {
        c.save();
        c.rotate((-0.395 + (0.79 * j) / n) * tau);
        box(-3, -365, 6, 34 * amount, 3, j / n > v ? fade(w, 0.16) : j / n < 0.22 ? b : j / n < 0.58 ? d : a);
        c.restore();
      }
      text(Math.round(v * 100) + '%', 0, -13, 145, w);
      text('CONTEXT', 0, 103, 26, a, 'center', 500, 'monospace');
      ['System', 'History', 'Output'].forEach((s, i) => text(s, (i - 1) * 223, 342, 28, [b, d, a][i]));
    },
  },
  {
    id: 'dispatch',
    name: 'Model Router',
    kind,
    palette: 3,
    note: 'A routing hub scores candidate paths and sends a pulse to the selected model.',
    render(f) {
      const { a, b, w, t, glow, path, trace, dot, fade, amount, count } = f;
      const k = (t / tau) * 5,
        m = Math.floor(k) % 5;
      for (let i = 0; i < 5; i++) {
        const y = (i - 2) * 143;
        const arc = (v: number): Point => [-230 + 460 * v, y * ease(v)];
        path(trace(55, arc), i === m ? b : fade(w, 0.26), i === m ? 6 * count : 2);
        if (i === m) {
          glow(...arc(fract(k)), 52 * amount, a);
          dot(...arc(fract(k)), 10, w);
        }
        node(f, 326, y, ['Vision', 'Text', 'Tools', 'Search', 'Code'][i], i === m ? 0.1 : -1, 190);
      }
      node(f, -322, 0, 'Router', 0.1, 190);
    },
  },
  {
    id: 'approval',
    name: 'Human Review',
    kind,
    palette: 2,
    note: 'A request expands, checks a permission boundary and resolves into a decision.',
    render({ u, c, w, bg, a, b, text, dot, line, amount, count, box, fade }) {
      const v = ease((u - 0.48) * 4);
      const r = 134 + 14 * amount * sin(tau * u);
      dot(0, -74, r, fade(a, 0.13));
      dot(0, -74, r, fade(w, 0.35), 3);
      c.beginPath();
      c.arc(0, -74, r, -tau / 4, tau * (clamp(1.65 * u) - 0.25));
      c.lineWidth = 11 * count;
      c.strokeStyle = a;
      c.stroke();
      if (v < 0.5) text('?', 0, -67, 137, w);
      else {
        line(-54, -73, -9, -27, w, 14);
        line(-9, -27, 63, -119, w, 14);
      }
      text(v < 0.5 ? 'Review required' : 'Approved', 0, 156, 51, w);
      box(-211, 250, 422, 66, 33, v < 0.5 ? b : a);
      text(v < 0.5 ? 'Pending' : 'Continue', 0, 284, 25, bg);
    },
  },
  {
    id: 'retrieval',
    name: 'Vector Search',
    kind,
    palette: 4,
    note: 'A moving query highlights the nearest embeddings by exact squared distance.',
    render({ dot, glow, a, b, w, amount, count, t, fade, line, text }) {
      const x = 234 * sin(t),
        y = 182 * cos(2 * t);
      const pts = Array.from({ length: Math.floor(365 * count) }, (_, i) => {
        const X = random(i) * 816 - 408,
          Y = random(i + 836) * 576 - 288;
        return { X, Y, dist: (x - X) ** 2 + (y - Y) ** 2 };
      }).sort((l, r) => l.dist - r.dist);
      const k = Math.floor(14 * amount);
      dot(x, y, Math.sqrt(pts[k - 1].dist), fade(a, 0.16));
      pts.forEach(({ X, Y }, i) => {
        if (i < k) line(X, Y, x, y, fade(b, 0.49));
        dot(X, Y, i < k ? 6 : 3, i < k ? b : fade(w, 0.46));
      });
      glow(x, y, 50, a);
      dot(x, y, 10, w);
      text('NEAREST    /    ' + k, -404, -364, 26, w, 'left', 500, 'monospace');
    },
  },
  {
    id: 'queue',
    name: 'Worker Pool',
    kind,
    palette: 1,
    note: 'Packets leave a common queue and fan into workers with independent completion cycles.',
    render({ line, box, a, b, w, fade, u, count, amount, dot, text }) {
      for (let i = 0; i < 5; i++) {
        const y = (i - 2) * 122,
          v = fract(2 * u + i * 0.2);
        line(-152, y, 65, y, fade(w, 0.29), 2);
        line(-152, y, -152, 0, fade(w, 0.33), 2);
        box(65, y - 39, 345, 78, 12, fade(w, 0.08));
        box(65, y - 39, 345 * ease((v - 0.27) * 1.44), 78, 12, fade(b, 0.76));
        text('W0' + (i + 1), 97, y, 25, w, 'left', 500, 'monospace');
        if (v < 0.27) dot(-152 + 804 * v, y, 14 * amount, a);
      }
      for (let i = 0; i < Math.ceil(6 * count); i++)
        box(-176 - ((i + 1 - fract(10 * u)) * 24) / count, -29, 14 / count, 58, 4, a);
    },
  },
  {
    id: 'attention',
    name: 'Attention',
    kind,
    palette: 2,
    note: 'A causal mask reveals rows of normalized attention weights as the active token advances.',
    render({ u, a, b, w, box, fade, text, amount, count }) {
      const n = Math.round(13 * count) + 4,
        step = 688 / n;
      const index = Math.min(n - 1, Math.floor(n * u));
      for (let i = 0; i < n; i++) {
        const r = Array.from({ length: i + 1 }, (_, j) =>
          Math.exp(amount * (3 * cos(i * 0.64 - j) + random(i * n + j))),
        );
        const sum = r.reduce((s, v) => s + v, 0);
        for (let j = 0; j < n; j++) {
          const alpha = j > i ? 0.035 : i > index ? 0.075 : 0.14 + 0.85 * Math.sqrt(r[j] / sum);
          box(
            -340 + step * j,
            -326 + i * step,
            step * 0.88,
            step * 0.88,
            4,
            fade(i === index ? b : a, alpha),
          );
        }
      }
      text('Q × Kᵀ    /    ' + (index + 1), -340, -398, 26, w, 'left', 500, 'monospace');
    },
  },
];
