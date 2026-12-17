import { fxPalettes } from './palettes';
import type { Project } from '../studio/project';

const tau = Math.PI * 2;
const { sin, cos, PI } = Math;
type Context = CanvasRenderingContext2D;
export function noise(i: number) {
  const n = sin(i * 128.23 + 9.21) * 43758.5453;
  return n - Math.floor(n);
}
function halo(c: Context, x: number, y: number, r: number, color: string) {
  const gradient = c.createRadialGradient(x, y, 0, x, y, r);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, color.slice(0, 7) + '00');
  c.fillStyle = gradient;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

export function galaxy(c: Context, t: number, p: Project) {
  const pal = fxPalettes[p.palette];
  c.rotate(-0.39 + 0.14 * sin(t));
  c.globalCompositeOperation = 'lighter';
  c.save();
  c.scale(1, 0.46 + 0.12 * cos(t));
  halo(c, 0, 0, 620, pal.secondary + '80');
  const count = Math.floor(14500 * p.density);
  for (let i = 0; i < count; i++) {
    const r = 45 + 545 * noise(i) ** 1.35;
    const u = ((i % 4) * PI) / 2 + 1.6 * Math.log(r) + t + 0.45 * sin(t + r * 0.007) * p.intensity;
    const spread = (noise(i + 125) - 0.5) * 0.84;
    const angle = u + spread * (i % 7 === 0 ? 5 : 1);
    const x = cos(angle) * r,
      y = sin(angle) * r + (noise(i + 234) - 0.5) * 86;
    const size = 1 + noise(i + 236) ** 6 * 4;
    c.globalAlpha = (0.65 + 0.35 * sin(t * 3 + i)) * (1 - r / 660);
    c.fillStyle = i % 7 === 0 ? pal.accent : pal.primary;
    c.fillRect(x, y, size, size * 1.8);
  }
  halo(c, 0, 0, 310, pal.primary + 'a0');
  halo(c, 0, 0, 134, pal.accent);
  c.restore();
  halo(c, 0, 0, 84, pal.text);
}
export function typeOrbit(c: Context, t: number, p: Project) {
  const pal = fxPalettes[p.palette];
  c.rotate(-0.24 + 0.14 * cos(t));
  c.scale(0.91, 0.91);
  const rings = [];
  const text = Array.from(p.word.trim() ? p.word.trim() + ' / ' : 'AETHER / MOTION / ');
  const n = Math.max(text.length, Math.round(18 * p.density));
  for (let j = -2; j <= 2; j++) {
    for (let i = 0; i < n; i++) {
      const a = t + (tau * i) / n + 0.43 * j + 0.34 * sin(t + j) * p.intensity;
      const z = cos(a);
      rings.push({ z, a, i, j });
    }
  }
  rings.sort((a, b) => a.z - b.z);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = '900 152px Arial';
  for (const { z, a, i, j } of rings) {
    c.save();
    const u = z > 0 ? 1 : 0.18;
    c.translate(sin(a) * 403, j * 129 + z * 84);
    c.transform((z * 18) / n, (-sin(a) * 0.21 * 18) / n, 0, 1, 0, 0);
    c.globalAlpha = u * (0.35 + 0.65 * Math.abs(z));
    c.fillStyle = j === 0 ? pal.primary : pal.text;
    c.fillText(text[i % text.length], 0, 0, 136);
    c.restore();
  }
}
export function array(c: Context, t: number, p: Project) {
  const pal = fxPalettes[p.palette],
    n = Math.round(8 * p.density),
    step = 439 / n;
  const face = (x: number, y: number, dx: number, dy: number, h: number, color: string) => {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + dx, y + dy);
    c.lineTo(x + dx, y + dy + h);
    c.lineTo(x, y + h);
    c.fill();
  };
  c.translate(0, 105);
  for (let z = -n; z <= n; z++)
    for (let x = -n; x <= n; x++) {
      const r = Math.hypot(x, z) / n;
      if (r > 1.08) continue;
      const a = (x - z) * step * 0.73,
        b = (x + z) * step * 0.39;
      const height = 50 + 190 * (0.5 + 0.5 * cos(r * 9 - 2 * t)) ** 2 * p.intensity;
      const w = step * 0.68,
        h = step * 0.355;
      c.globalAlpha = 0.5;
      face(a - w, b - height, w, h, height, pal.primary);
      c.globalAlpha = 0.76;
      face(a, b - height + h, w, -h, height, pal.secondary);
      c.globalAlpha = 1;
      c.fillStyle = height > 185 ? pal.text : pal.primary;
      c.beginPath();
      c.moveTo(a - w, b - height);
      c.lineTo(a, b - height - h);
      c.lineTo(a + w, b - height);
      c.lineTo(a, b - height + h);
      c.fill();
    }
}
export function dial(c: Context, t: number, p: Project) {
  const pal = fxPalettes[p.palette];
  c.fillStyle = pal.primary;
  c.fillRect(-2400, -2400, 4800, 4800);
  c.fillStyle = '#111111';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const v = 1 - (1 - Math.min(1, (t / tau) * 1.35)) ** 3;
  const n = Math.round(120 * p.density);
  c.save();
  for (let i = 0; i <= n; i++) {
    c.save();
    c.rotate((i / n - 0.5) * 4.8);
    c.globalAlpha = i / n < v ? 1 : 0.23;
    c.fillRect(-2, -397, 4, i % 10 === 0 ? 67 : 31 + 10 * p.intensity * sin(t + i));
    c.restore();
  }
  c.rotate((v - 0.5) * 4.8);
  c.fillRect(-7, -445, 14, 42);
  c.restore();
  const len = String(p.target).length;
  const value = p.target * v;
  const width = Math.min(124, 720 / len);
  c.font = '900 ' + width * 1.72 + 'px Arial';
  c.save();
  c.beginPath();
  c.rect(-400, -width * 0.8, 800, width * 1.6);
  c.clip();
  for (let i = 0; i < len; i++) {
    const a = value / 10 ** i,
      num = Math.floor(a);
    const f = Math.min(1, Math.max(0, value - (num + 1) * 10 ** i + 1));
    for (let j = 0; j < 2; j++)
      c.fillText(String((num + j) % 10), ((len - 1) / 2 - i) * width, (j - f) * width * 1.62 + width * 0.08);
  }
  c.restore();
  c.font = 'bold 24px monospace';
  c.fillText('R E D L I N E    /    R P M', 0, 177);
}
export function scope(c: Context, t: number, p: Project) {
  const pal = fxPalettes[p.palette];
  c.strokeStyle = pal.primary + '25';
  for (let i = -10; i <= 10; i++) {
    c.beginPath();
    c.moveTo(i * 58, -480);
    c.lineTo(i * 58, 480);
    c.moveTo(-580, i * 48);
    c.lineTo(580, i * 48);
    c.stroke();
  }
  c.globalCompositeOperation = 'lighter';
  halo(c, 0, 0, 540, pal.primary + '1f');
  for (let i = 0; i < 26 * p.density; i++) {
    c.strokeStyle = i === 0 ? pal.text : pal.primary;
    c.globalAlpha = i === 0 ? 1 : 0.18;
    c.lineWidth = i === 0 ? 3 : 1.45;
    c.beginPath();
    for (let k = 0; k <= 420; k++) {
      const a = (k * tau) / 420;
      const phase = t - i * 0.014;
      c.lineTo(
        395 * cos(3 * a + phase) + p.intensity * 33 * cos(8 * a - t),
        328 * sin(4 * a) + 66 * sin(3 * phase + 6 * a),
      );
    }
    c.stroke();
  }
}
export function moire(c: Context, t: number, p: Project) {
  const pal = fxPalettes[p.palette];
  const n = Math.round(102 * p.density);
  c.strokeStyle = pal.primary;
  c.lineWidth = 2.35 / p.density;
  c.rotate(0.44 * sin(t));
  for (let i = 0; i < n; i++) {
    const u = i / n;
    c.beginPath();
    for (let j = 0; j <= 320; j++) {
      const a = (j * tau) / 320;
      const r = 180 + 224 * u + sin(t + 3 * a + u * 6) * 65 * p.intensity + 20 * cos(6 * a - t);
      c.lineTo(r * cos(a), r * sin(a) * 0.9);
    }
    c.stroke();
  }
}
export function atlas(c: Context, t: number, p: Project) {
  const pal = fxPalettes[p.palette];
  c.globalCompositeOperation = 'lighter';
  const count = Math.round(164 * p.density);
  const bins = new Array(24).fill(0);
  for (let i = 0; i < count; i++) {
    c.beginPath();
    c.moveTo(-475, 0);
    let y = 0;
    for (let j = 1; j <= 120; j++) {
      const seed = i * 151 + j;
      y += 36 * p.intensity * ((noise(seed) - 0.5) * cos(t) + (noise(seed + 41273) - 0.5) * sin(t));
      c.lineTo(j * 6.4 - 475, y);
    }
    const bin = Math.floor(y / 32) + 12;
    if (bin >= 0 && bin < bins.length) bins[bin]++;
    c.globalAlpha = i % 16 ? 0.16 : 1;
    c.lineWidth = i % 16 ? 1.2 : 2.8;
    c.strokeStyle = i % 16 ? pal.primary : pal.accent;
    c.stroke();
  }
  c.globalAlpha = 0.86;
  bins.forEach((count, i) => {
    c.fillStyle = i === 12 ? pal.text : pal.primary;
    c.fillRect(325, (i - 12) * 32, Math.min(148, count * 6), 23);
  });
}
