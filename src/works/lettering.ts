import { tau, beat, fract, random, type Work } from './kit';
const { sin, cos, PI } = Math;
const kind = 'Typography';
const title = (s: string, alt: string) => s.trim() || alt;
export const lettering: Work[] = [
  {
    id: 'kinetic-press',
    name: 'Letterpress',
    kind,
    palette: 0,
    note: 'A stack of compressed headlines lends its space to one expanding row at a time.',
    render({ p, c, t, a, w, bg, wash, text, count, amount }) {
      wash(a);
      const n = Math.round(count * 4) + 3;
      const heights = Array.from({ length: n }, (_, i) => 0.22 + amount * beat(i / n + t / tau) ** 6);
      const total = heights.reduce((s, v) => s + v, 0);
      let y = -451;
      heights.forEach((h) => {
        const H = (904 * h) / total;
        c.save();
        c.translate(0, y + H * 0.53);
        c.scale(1, H / 228);
        text(title(p.word, 'PRESS'), 0, 0, 289, h > 0.95 ? w : bg, 'center', 900, 'Arial', 955);
        c.restore();
        y += H;
      });
    },
  },
  {
    id: 'type-scan',
    name: 'Scanline',
    kind,
    palette: 2,
    note: 'Successive strips of the same word refract around a traveling vertical lens.',
    render({ c, p, t, a, d, b, w, amount, count, text, box }) {
      const n = Math.floor(56 * count),
        width = 910 / n;
      for (let i = 0; i < n; i++) {
        const x = i * width - 455,
          k = Math.exp(-(((x - 324 * sin(t)) / 146) ** 2));
        c.save();
        c.beginPath();
        c.rect(x, -455, width + 0.4, 910);
        c.clip();
        c.scale(1, 0.88 + 1.36 * k * amount);
        text(title(p.word, 'GLASS'), 0, 0, 278, k > 0.6 ? d : w, 'center', 900, 'Arial', 906);
        box(x, -171, width - 2, 9, 0, k > 0.5 ? b : a);
        box(x, 158, width - 2, 9, 0, k > 0.5 ? b : a);
        c.restore();
      }
    },
  },
  {
    id: 'letter-cloud',
    name: 'Scatter',
    kind,
    palette: 4,
    note: 'A sampled glyph mask falls apart into seeded particles and assembles again.',
    render({ c, p, a, b, w, t, amount, count, dot, glow }) {
      const glyph = title(p.word, 'FORM');
      if (!glyphs.has(glyph)) {
        const el = document.createElement('canvas');
        el.width = 480;
        el.height = 200;
        const ctx = el.getContext('2d')!;
        ctx.font = '900 183px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(glyph, 240, 105, 460);
        const data = ctx.getImageData(0, 0, 480, 200).data;
        const pts: number[] = [];
        for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 120) pts.push(i / 4);
        if (glyphs.size >= 6) glyphs.delete(glyphs.keys().next().value!);
        glyphs.set(glyph, pts);
      }
      const pts = glyphs.get(glyph)!;
      c.globalCompositeOperation = 'lighter';
      glow(0, 0, 498, b, 0.17);
      const wave = beat(t / tau) ** 3;
      for (let j = 0; j < pts.length; j += Math.max(2, Math.round(5 / count))) {
        const v = pts[j],
          x = ((v % 480) - 240) * 1.95,
          y = (Math.floor(v / 480) - 100) * 1.95;
        const r = wave * 410 * random(v) * amount,
          angle = random(v + 19) * tau + t;
        dot(
          x + r * cos(angle),
          y + r * sin(angle),
          1.3 + random(v + 7) * 1.8,
          j % 3 === 0 ? a : j % 5 === 0 ? w : b,
        );
      }
    },
  },
  {
    id: 'radial-type',
    name: 'Vinyl',
    kind,
    palette: 1,
    note: 'Letters travel in concentric tracks with a counter-rotating label.',
    render({ p, c, t, a, bg, w, dot, fade, amount, count, text }) {
      const letters = Array.from(title(p.word, 'STEREO') + ' • ');
      dot(0, 0, 445, w);
      for (let i = 0; i < 6; i++) {
        const n = Math.max(1, Math.round(((36 - i * 4) / letters.length) * count)) * letters.length;
        const radius = 398 - i * 50;
        for (let j = 0; j < n; j++) {
          c.save();
          c.rotate((j * tau) / n + t * (i % 2 ? 1 : -1) + 0.44 * sin(t + i) * amount);
          text(
            letters[j % letters.length],
            0,
            -radius,
            46,
            bg,
            'center',
            900,
            'Arial',
            ((radius * tau) / n) * 0.94,
          );
          c.restore();
        }
        dot(0, 0, radius - 25, fade(bg, 0.24), 1);
      }
      dot(0, 0, 119, a);
      dot(0, 0, 13, bg);
      c.rotate(-t);
      text('33⅓', 0, 52, 32, bg);
    },
  },
  {
    id: 'after-type',
    name: 'Afterimage',
    kind,
    palette: 3,
    note: 'Successive positions of a rotating headline persist as an ink trail.',
    render({ p, c, t, a, b, w, bg, wash, text, fade, amount, count }) {
      wash('#f2ecdd');
      const n = Math.round(42 * count);
      for (let i = n; i >= 0; i--) {
        const k = i / n;
        c.save();
        c.translate(92 * amount * sin(t - 2 * k), 235 * cos(t - k * 3));
        c.rotate(0.37 * sin(t - k * 2));
        text(
          title(p.word, 'ECHO'),
          0,
          0,
          245,
          i === 0 ? bg : fade(i < n / 2 ? b : a, 0.2),
          'center',
          900,
          'Arial',
          724,
        );
        c.restore();
      }
      text('●', -431, 413, 58, b);
      text('◉', 431, -418, 62, w);
    },
  },
  {
    id: 'banner',
    name: 'Banner',
    kind,
    palette: 4,
    note: 'Alternating ribbons cross the frame on a moving diagonal.',
    render({ p, c, t, a, b, bg, w, text, box, amount, count }) {
      const n = Math.round(3 * count) + 2,
        h = 938 / n;
      c.rotate(-0.24 + 0.11 * amount * sin(t));
      for (let j = 0; j < n; j++) {
        const s = j % 2 ? 1 : -1;
        const y = (j - (n - 1) / 2) * h;
        c.save();
        c.translate(0, y);
        c.rotate(0.06 * cos(t + j));
        box(-1800, -h * 0.48, 3600, h * 0.96, 0, [a, b, w][j % 3]);
        for (let i = -4; i < 5; i++)
          text(
            title(p.word, 'SHIFT') + '  ✳',
            (i + s * fract(t / tau)) * 664,
            6,
            h * 0.89,
            bg,
            'center',
            900,
            'Arial',
            635,
          );
        c.restore();
      }
    },
  },
  {
    id: 'extrusion',
    name: 'Deep Type',
    kind,
    palette: 2,
    note: 'Stacked planes build an extruded word with a moving vanishing point.',
    render({ p, c, t, a, b, w, bg, amount, count, text, fade }) {
      const n = Math.round(46 * count);
      for (let i = n; i >= 0; i--) {
        const k = i / n;
        c.save();
        c.translate((k - 0.5) * 268 * cos(t) * amount, (k - 0.5) * 393 * sin(t));
        c.scale(1 - 0.54 * k, 1 - 0.54 * k);
        text(
          title(p.word, 'DEPTH'),
          0,
          0,
          276,
          i === 0 ? w : i % 3 === 0 ? b : fade(a, 0.83),
          'center',
          900,
          'Arial',
          789,
        );
        c.restore();
      }
      text('✦', 0, 399, 80, a);
      text('✦', 0, 398, 33, bg);
    },
  },
  {
    id: 'split-flap',
    name: 'Departures',
    kind,
    palette: 1,
    note: 'A departure board cycles individual glyphs before locking onto the chosen phrase.',
    render({ c, p, t, a, w, bg, box, text, line, count, amount }) {
      const chars = Array.from(title(p.word, 'TRANSIT')).slice(0, 14);
      const width = Math.min(164, 927 / chars.length);
      for (let j = -2; j <= 2; j++)
        chars.forEach((ch, i) => {
          const x = width * (i - (chars.length - 1) / 2),
            y = j * 141;
          const u = fract(t / tau - i * 0.027 - j * 0.125);
          const phase = u < 0.5 ? u * 2 : 1;
          const code = String.fromCharCode(65 + (Math.floor(phase * 45 * count) % 26));
          box(x - width * 0.47, y - 65, width * 0.94, 130, 8, '#262629');
          c.save();
          c.translate(x, y);
          c.scale(1, phase === 1 ? 1 : Math.max(0.12, Math.abs(cos(phase * amount * PI * 8))));
          text(phase < 1 ? code : ch, 0, 7, 119, j === 0 ? a : w, 'center', 700, 'monospace', width * 0.86);
          c.restore();
          line(x - width * 0.47, y, x + width * 0.47, y, bg, 6);
        });
    },
  },
  {
    id: 'ink-wave',
    name: 'Baseline',
    kind,
    palette: 0,
    note: 'A sine wave bends the baseline while the letters align with its local slope.',
    render({ c, p, t, a, w, bg, amount, count, text, wash, path, trace }) {
      wash(w);
      const chars = Array.from(title(p.word, 'SOUNDWAVE'));
      for (let j = -2; j <= 2; j++) {
        const f = (k: number) => j * 136 + 108 * amount * sin(k * tau * count + t + j * 0.34);
        path(
          trace(130, (k) => [k * 939 - 470, f(k) + 62]),
          j === 0 ? bg : a,
          4,
        );
        chars.forEach((ch, i) => {
          const v = (i + 0.5) / chars.length;
          c.save();
          c.translate(v * 906 - 453, f(v));
          c.rotate(Math.atan((f(v + 0.001) - f(v)) / 0.906));
          text(ch, 0, 6, 126, j === 0 ? '#6251df' : bg, 'center', 900, 'Arial', 862 / chars.length);
          c.restore();
        });
      }
    },
  },
  {
    id: 'outline',
    name: 'Contour',
    kind,
    palette: 3,
    note: 'A tunnel of stroked letters expands out of one moving point.',
    render({ p, c, t, a, w, fade, amount, count }) {
      const n = Math.round(15 * count);
      c.font = '900 232px Arial';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      for (let i = 0; i < n; i++) {
        const u = (i + fract(t / tau)) / n;
        c.save();
        c.translate(110 * (1 - u) * sin(t), 199 * amount * (1 - u) * cos(t));
        c.scale(1.14 * u, 1.8 * u);
        c.lineWidth = 2.5 / Math.max(u, 0.001);
        c.strokeStyle = fade(i % 3 === 0 ? w : a, Math.sqrt(beat(u)));
        c.strokeText(title(p.word, 'WARP'), 0, 0, 796);
        c.restore();
      }
    },
  },
];
const glyphs = new Map<string, number[]>();
