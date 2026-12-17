import type { FxPalette, RendererId } from './catalog';
import { advancedRenderers } from './advancedRenderers';

export interface FxRenderState {
  variant: number;
  time: number;
  width: number;
  height: number;
  pointer: { x: number; y: number };
  intensity: number;
  density: number;
  thumbnail: boolean;
}

type Renderer = (ctx: CanvasRenderingContext2D, state: FxRenderState, palette: FxPalette) => void;
const TAU = Math.PI * 2;
const hash = (value: number) => {
  const result = Math.sin(value * 12.9898 + 78.233) * 43758.5453;
  return result - Math.floor(result);
};
const mod = (value: number, divisor: number) => ((value % divisor) + divisor) % divisor;
const colors = (palette: FxPalette) => [palette.primary, palette.secondary, palette.accent];

export function prepareFxCanvas(ctx: CanvasRenderingContext2D, width: number, height: number, palette: FxPalette) {
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.filter = 'none';
  ctx.shadowBlur = 0;
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, width, height);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
}

function polygon(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, sides: number, rotation = 0) {
  ctx.beginPath();
  for (let index = 0; index <= sides; index += 1) {
    const angle = rotation + (index / sides) * TAU;
    const px = x + Math.cos(angle) * radius;
    const py = y + Math.sin(angle) * radius;
    if (index === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

const textPointCache = new Map<string, Array<{ x: number; y: number; seed: number }>>();
function getTextPoints(width: number, height: number, text: string, step: number) {
  const key = `${Math.round(width)}:${Math.round(height)}:${text}:${step}`;
  const cached = textPointCache.get(key);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const fontSize = Math.min(width / (text.length * 0.62), height * 0.38);
  ctx.fillStyle = '#fff';
  ctx.font = `900 ${fontSize}px Arial`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, width / 2, height / 2);
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const points: Array<{ x: number; y: number; seed: number }> = [];
  for (let y = 0; y < canvas.height; y += step) {
    for (let x = 0; x < canvas.width; x += step) {
      if (pixels[(y * canvas.width + x) * 4 + 3] > 100) points.push({ x, y, seed: hash(points.length + 11) });
    }
  }
  textPointCache.set(key, points);
  if (textPointCache.size > 40) textPointCache.delete(textPointCache.keys().next().value!);
  return points;
}

const lenticular: Renderer = (ctx, s, p) => {
  const palette = colors(p);
  const count = Math.floor(48 * s.density * (s.thumbnail ? 0.65 : 1)) + 20;
  const strip = s.width / count;
  ctx.translate(s.width / 2, s.height / 2);
  ctx.rotate((s.variant - 1.5) * 0.055 * s.intensity);
  ctx.translate(-s.width / 2, -s.height / 2);
  for (let i = -8; i < count + 8; i += 1) {
    const wave = Math.sin(i * 0.43 + s.time * (1.3 + s.variant * 0.2));
    ctx.globalAlpha = 0.55 + 0.45 * Math.abs(wave);
    ctx.fillStyle = palette[mod(i + s.variant, 3)];
    const offset = wave * 45 * s.intensity + s.pointer.y * 18;
    ctx.fillRect(i * strip + s.pointer.x * 12, -s.height + offset, strip + 1, s.height * 3);
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = p.bg;
    ctx.fillRect(i * strip + strip * 0.72, -s.height, Math.max(1, strip * 0.18), s.height * 3);
  }
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = p.text;
  ctx.lineWidth = 1;
  for (let y = 0; y < s.height; y += 7 + s.variant) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s.width, y); ctx.stroke();
  }
};

const iris: Renderer = (ctx, s, p) => {
  const cx = s.width / 2 + s.pointer.x * s.width * 0.12;
  const cy = s.height / 2 + s.pointer.y * s.height * 0.12;
  const blades = 10 + s.variant * 2;
  const maxRadius = Math.max(s.width, s.height) * 0.72;
  const palette = colors(p);
  ctx.translate(cx, cy);
  ctx.rotate(s.time * 0.08 * (s.variant % 2 ? -1 : 1));
  for (let i = 0; i < blades; i += 1) {
    const angle = (i / blades) * TAU;
    const breathing = 0.5 + 0.5 * Math.sin(s.time * 1.4 + i * 0.5);
    const inner = 24 + breathing * 45 * s.intensity + s.variant * 9;
    ctx.globalAlpha = 0.18 + (i % 3) * 0.13;
    ctx.fillStyle = palette[i % 3];
    ctx.beginPath();
    ctx.arc(0, 0, maxRadius, angle, angle + TAU / blades * 0.86);
    ctx.arc(0, 0, inner, angle + TAU / blades * 0.68, angle + TAU / blades * 0.1, true);
    ctx.closePath(); ctx.fill();
  }
  ctx.globalCompositeOperation = 'lighter';
  for (let ring = 0; ring < 6; ring += 1) {
    ctx.globalAlpha = 0.75 - ring * 0.1;
    ctx.strokeStyle = palette[ring % 3];
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, 0, 30 + ring * 26 + Math.sin(s.time + ring) * 6, 0, TAU); ctx.stroke();
  }
};

const concave: Renderer = (ctx, s, p) => {
  const cx = s.width / 2 + s.pointer.x * s.width * 0.16;
  const cy = s.height / 2 + s.pointer.y * s.height * 0.16;
  const palette = colors(p);
  const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(s.width, s.height) * 0.65);
  gradient.addColorStop(0, p.secondary); gradient.addColorStop(0.3, p.bg); gradient.addColorStop(1, p.bg);
  ctx.globalAlpha = 0.45; ctx.fillStyle = gradient; ctx.fillRect(0, 0, s.width, s.height);
  const rings = Math.floor(26 * s.density) + 8;
  for (let i = 1; i <= rings; i += 1) {
    const progress = i / rings;
    const radius = progress * Math.max(s.width, s.height) * 0.68 + mod(s.time * 18, 28);
    ctx.globalAlpha = (1 - progress) * 0.85;
    ctx.strokeStyle = palette[i % 3];
    ctx.lineWidth = 1 + progress * 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, radius * (1 + 0.1 * Math.sin(s.time + i)), radius * (0.28 + s.variant * 0.13), s.time * 0.03 + s.variant * 0.45, 0, TAU);
    ctx.stroke();
  }
};

const loupe: Renderer = (ctx, s, p) => {
  const palette = colors(p);
  const drawPattern = () => {
    const gap = 30 - s.variant * 3;
    ctx.lineWidth = 1;
    for (let x = -s.width; x < s.width * 2; x += gap) {
      for (let y = -s.height; y < s.height * 2; y += gap) {
        const seed = hash(x * 0.7 + y * 1.3);
        ctx.globalAlpha = 0.25 + seed * 0.55;
        ctx.fillStyle = palette[Math.floor(seed * 3)];
        if (s.variant % 2) { ctx.fillRect(x, y, gap * 0.45, gap * 0.45); }
        else { ctx.beginPath(); ctx.arc(x, y, gap * (0.1 + seed * 0.2), 0, TAU); ctx.fill(); }
      }
    }
  };
  drawPattern();
  const cx = s.width / 2 + (Math.abs(s.pointer.x) > 0.01 ? s.pointer.x : Math.sin(s.time * 0.7) * 0.55) * s.width * 0.3;
  const cy = s.height / 2 + (Math.abs(s.pointer.y) > 0.01 ? s.pointer.y : Math.cos(s.time * 0.6) * 0.45) * s.height * 0.28;
  const radius = Math.min(s.width, s.height) * (0.17 + s.variant * 0.018);
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, radius, 0, TAU); ctx.clip();
  ctx.fillStyle = p.bg; ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  ctx.translate(cx, cy); ctx.scale(1.8 + s.variant * 0.35, 1.8 + s.variant * 0.35); ctx.translate(-cx, -cy);
  drawPattern(); ctx.restore();
  ctx.globalAlpha = 1; ctx.strokeStyle = p.primary; ctx.lineWidth = 3;
  ctx.shadowColor = p.primary; ctx.shadowBlur = 20;
  ctx.beginPath(); ctx.arc(cx, cy, radius, 0, TAU); ctx.stroke();
  ctx.shadowBlur = 0; ctx.beginPath(); ctx.moveTo(cx - 12, cy); ctx.lineTo(cx + 12, cy); ctx.moveTo(cx, cy - 12); ctx.lineTo(cx, cy + 12); ctx.stroke();
};

const chromatic: Renderer = (ctx, s, p) => {
  const palette = ['#ff365f', '#47ffb1', '#4c8cff'];
  ctx.globalCompositeOperation = 'screen';
  const shapes = 7 + s.variant;
  for (let channel = 0; channel < 3; channel += 1) {
    ctx.fillStyle = palette[channel];
    ctx.strokeStyle = palette[channel];
    for (let i = 0; i < shapes; i += 1) {
      const baseX = hash(i * 4.1) * s.width;
      const baseY = hash(i * 7.3) * s.height;
      const offset = (channel - 1) * (8 + 18 * s.intensity) * (0.5 + 0.5 * Math.sin(s.time + i));
      const size = 25 + hash(i * 9.2) * Math.min(s.width, s.height) * 0.22;
      ctx.globalAlpha = 0.2 + hash(i) * 0.35;
      if (s.variant === 1) ctx.fillRect(baseX + offset, baseY + Math.sin(s.time * 4 + i) * 25, size * 1.8, 8 + hash(i) * 25);
      else if (s.variant === 2) { ctx.lineWidth = 3; polygon(ctx, baseX + offset, baseY, size, 3 + (i % 4), s.time * 0.15 + i); ctx.stroke(); }
      else { ctx.beginPath(); ctx.arc(baseX + offset, baseY, size, 0, TAU); ctx.fill(); }
    }
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 0.16; ctx.fillStyle = p.text;
  for (let y = 0; y < s.height; y += 5) ctx.fillRect(0, y, s.width, 1);
};

const particleTeam: Renderer = (ctx, s, p) => {
  const palette = colors(p);
  const count = Math.floor((105 + s.variant * 25) * s.density * (s.thumbnail ? 0.55 : 1));
  const points: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < count; i += 1) {
    const angle = i * 2.39996 + s.time * (0.12 + s.variant * 0.035);
    let x = s.width / 2 + Math.cos(angle) * (45 + (i % 4) * 42) * s.intensity;
    let y = s.height / 2 + Math.sin(angle) * (45 + (i % 4) * 42) * s.intensity;
    if (s.variant === 1) {
      const columns = Math.ceil(Math.sqrt(count * s.width / s.height));
      x = mod(i, columns) / Math.max(1, columns - 1) * s.width + Math.sin(s.time * 2 + i) * 12;
      y = Math.floor(i / columns) / Math.ceil(count / columns) * s.height + Math.cos(s.time + i) * 18;
    } else if (s.variant === 2) {
      const attractor = i % 2 ? -0.22 : 0.22;
      x = s.width * (0.5 + attractor) + Math.cos(angle * 1.8) * (30 + hash(i) * 110);
      y = s.height / 2 + Math.sin(angle * 1.8) * (30 + hash(i * 2) * 110);
    } else if (s.variant === 3) {
      const radius = 25 + (i / count) * Math.min(s.width, s.height) * 0.5;
      x = s.width / 2 + Math.cos(angle * 2.4) * radius;
      y = s.height / 2 + Math.sin(angle * 2.4) * radius * 0.55;
    }
    x += s.pointer.x * 20 * Math.sin(i); y += s.pointer.y * 20 * Math.cos(i);
    points.push({ x, y });
  }
  ctx.lineWidth = 0.7;
  for (let i = 0; i < points.length; i += 1) {
    const point = points[i];
    const other = points[(i + 3) % points.length];
    const distance = Math.hypot(point.x - other.x, point.y - other.y);
    if (distance < 95) {
      ctx.globalAlpha = (1 - distance / 95) * 0.4; ctx.strokeStyle = palette[i % 3];
      ctx.beginPath(); ctx.moveTo(point.x, point.y); ctx.lineTo(other.x, other.y); ctx.stroke();
    }
    ctx.globalAlpha = 0.65 + hash(i) * 0.35; ctx.fillStyle = palette[i % 3];
    ctx.beginPath(); ctx.arc(point.x, point.y, 1.2 + hash(i * 3) * 2.5, 0, TAU); ctx.fill();
  }
};

const particleText: Renderer = (ctx, s, p) => {
  const words = ['AETHER', 'BITMAP', 'DISSOLVE', 'ASSEMBLE'];
  const step = Math.max(3, Math.round((s.thumbnail ? 7 : 5) / s.density));
  const points = getTextPoints(s.width, s.height, words[s.variant], step);
  const palette = colors(p);
  const scatter = (0.5 + 0.5 * Math.sin(s.time * 1.4)) * (s.variant === 2 ? 130 : 25) * s.intensity;
  for (let i = 0; i < points.length; i += 1) {
    const point = points[i];
    let x = point.x + Math.cos(i * 2.4 + s.time) * scatter * point.seed;
    let y = point.y + Math.sin(i * 1.7 + s.time) * scatter * point.seed;
    if (s.variant === 3) x += (1 - (0.5 + 0.5 * Math.sin(s.time * 1.2))) * (point.seed - 0.5) * s.width;
    const dx = x - (s.width / 2 + s.pointer.x * s.width / 2);
    const dy = y - (s.height / 2 + s.pointer.y * s.height / 2);
    const distance = Math.max(20, Math.hypot(dx, dy));
    if (distance < 110) { x += (dx / distance) * (110 - distance) * 0.55; y += (dy / distance) * (110 - distance) * 0.55; }
    ctx.globalAlpha = 0.5 + point.seed * 0.5; ctx.fillStyle = palette[i % 3];
    const size = 1 + point.seed * 2.1;
    ctx.fillRect(x, y, size, size);
  }
};

const stipple: Renderer = (ctx, s, p) => {
  const palette = colors(p);
  const count = Math.floor(720 * s.density * (s.thumbnail ? 0.45 : 1));
  for (let i = 0; i < count; i += 1) {
    let x = hash(i * 1.17) * s.width;
    let y = hash(i * 2.31) * s.height;
    const field = Math.sin(x * 0.018 + s.time) + Math.cos(y * 0.021 - s.time * 0.8) + Math.sin((x + y) * 0.008);
    if (s.variant === 3) {
      const angle = field * 0.18 * s.intensity;
      const dx = x - s.width / 2; const dy = y - s.height / 2;
      x = s.width / 2 + dx * Math.cos(angle) - dy * Math.sin(angle);
      y = s.height / 2 + dx * Math.sin(angle) + dy * Math.cos(angle);
    }
    if (hash(i * 7.7) > 0.62 + field * 0.12) continue;
    ctx.globalAlpha = 0.2 + hash(i * 4.2) * 0.75; ctx.fillStyle = palette[mod(i + s.variant, 3)];
    ctx.beginPath(); ctx.arc(x + Math.sin(s.time + i) * 3, y, 0.6 + hash(i) * (2 + s.variant), 0, TAU); ctx.fill();
  }
};

const flowField: Renderer = (ctx, s, p) => {
  const palette = colors(p);
  const count = Math.floor(100 * s.density * (s.thumbnail ? 0.55 : 1));
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < count; i += 1) {
    ctx.strokeStyle = palette[i % 3]; ctx.lineWidth = 0.5 + hash(i) * 1.4;
    ctx.beginPath();
    for (let trail = 0; trail < 10; trail += 1) {
      const localTime = s.time - trail * 0.035;
      const velocity = 18 + hash(i * 2) * 55;
      const x = mod(hash(i) * s.width + localTime * velocity, s.width);
      const field = Math.sin(x * (0.008 + s.variant * 0.002) + localTime + i) * 55 * s.intensity;
      const y = mod(hash(i * 3) * s.height + field + Math.cos(localTime * 0.8 + i) * 35 + s.pointer.y * 25, s.height);
      ctx.globalAlpha = (1 - trail / 10) * 0.65;
      if (trail === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
};

const orbitSystem: Renderer = (ctx, s, p) => {
  const palette = colors(p);
  const cx = s.width / 2 + s.pointer.x * 25; const cy = s.height / 2 + s.pointer.y * 25;
  const rings = 5 + s.variant;
  ctx.translate(cx, cy);
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < rings; i += 1) {
    const radius = 38 + i * Math.min(s.width, s.height) * 0.055;
    const rotation = i * 0.63 + s.variant * 0.24;
    const squash = 0.28 + (i % 3) * 0.15;
    ctx.globalAlpha = 0.3; ctx.strokeStyle = palette[i % 3]; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(0, 0, radius, radius * squash, rotation, 0, TAU); ctx.stroke();
    const angle = s.time * (0.35 + i * 0.1) * (s.variant % 2 ? -1 : 1) + i * 1.7;
    const ex = Math.cos(angle) * radius; const ey = Math.sin(angle) * radius * squash;
    const x = ex * Math.cos(rotation) - ey * Math.sin(rotation);
    const y = ex * Math.sin(rotation) + ey * Math.cos(rotation);
    ctx.globalAlpha = 0.9; ctx.fillStyle = palette[i % 3]; ctx.shadowColor = palette[i % 3]; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(x, y, 2.5 + (Math.sin(angle) + 1) * 2, 0, TAU); ctx.fill();
  }
  ctx.shadowBlur = 25; ctx.fillStyle = p.primary; ctx.globalAlpha = 0.8;
  ctx.beginPath(); ctx.arc(0, 0, 12 + Math.sin(s.time * 2) * 3, 0, TAU); ctx.fill();
};

const vaporType: Renderer = (ctx, s, p) => {
  const words = ['VAPOR', 'SMOKE', 'MIST', 'CLOUD'];
  const fontSize = Math.min(s.width / (words[s.variant].length * 0.62), s.height * 0.36);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `900 ${fontSize}px Arial`;
  for (let layer = 0; layer < 7; layer += 1) {
    ctx.filter = `blur(${3 + layer * 2.5}px)`;
    ctx.globalAlpha = 0.12 + (6 - layer) * 0.06;
    ctx.fillStyle = layer % 2 ? p.secondary : p.primary;
    const x = s.width / 2 + Math.sin(s.time * 0.7 + layer) * 9 * s.intensity;
    const y = s.height / 2 + Math.cos(s.time * 0.5 + layer) * 8 * s.intensity;
    ctx.fillText(words[s.variant], x, y);
  }
  ctx.filter = 'none';
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 10; i += 1) {
    ctx.globalAlpha = 0.06; ctx.fillStyle = p.accent;
    ctx.beginPath(); ctx.arc(hash(i) * s.width + Math.sin(s.time + i) * 25, hash(i * 3) * s.height, 20 + hash(i * 5) * 65, 0, TAU); ctx.fill();
  }
};

const elasticType: Renderer = (ctx, s, p) => {
  const words = ['ELASTIC', 'JELLY', 'BOUNCE', 'SPRING'];
  const text = words[s.variant];
  const fontSize = Math.min(s.width / (text.length * 0.7), s.height * 0.32);
  ctx.font = `900 ${fontSize}px Arial`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 0; i < text.length; i += 1) {
    const phase = s.time * (2.2 + s.variant * 0.2) + i * 0.65;
    const x = s.width / 2 + (i - (text.length - 1) / 2) * fontSize * 0.7;
    const y = s.height / 2 + Math.sin(phase) * 32 * s.intensity + s.pointer.y * 12;
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(phase) * 0.09 * s.intensity);
    ctx.scale(1 + Math.cos(phase) * 0.08, 1 + Math.sin(phase) * 0.22 * s.intensity);
    ctx.globalAlpha = 0.95; ctx.fillStyle = i % 2 ? p.primary : p.accent;
    ctx.shadowColor = p.primary; ctx.shadowBlur = 12;
    ctx.fillText(text[i], 0, 0); ctx.restore();
  }
};

const textMorph: Renderer = (ctx, s, p) => {
  const pairs = [['MORPH', 'SHIFT'], ['SLICE', 'SHIFT'], ['KINETIC', 'TYPE'], ['FLUID', 'FORM']];
  const words = pairs[s.variant]; const progress = 0.5 + 0.5 * Math.sin(s.time * 1.3);
  const fontSize = Math.min(s.width / 6.5, s.height * 0.3);
  ctx.font = `900 ${fontSize}px Arial`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const strips = 14;
  for (let strip = 0; strip < strips; strip += 1) {
    const top = (strip / strips) * s.height; const stripHeight = s.height / strips + 1;
    ctx.save(); ctx.beginPath(); ctx.rect(0, top, s.width, stripHeight); ctx.clip();
    for (let word = 0; word < 2; word += 1) {
      const alpha = word === 0 ? 1 - progress : progress;
      ctx.globalAlpha = alpha; ctx.fillStyle = word === 0 ? p.primary : p.accent;
      const direction = word === 0 ? -1 : 1;
      const offset = Math.sin(strip * 1.7 + s.time * 2) * 28 * s.intensity + direction * (progress - 0.5) * 120;
      ctx.fillText(words[word], s.width / 2 + offset, s.height / 2 + direction * (progress - 0.5) * 55);
    }
    ctx.restore();
  }
};

const gravityType: Renderer = (ctx, s, p) => {
  const words = ['GRAVITY', 'RAIN', 'PENDULUM', 'ORBIT']; const text = words[s.variant];
  const fontSize = Math.min(s.width / (text.length * 0.68), s.height * 0.24);
  ctx.font = `900 ${fontSize}px Arial`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 0; i < text.length; i += 1) {
    const baseX = s.width / 2 + (i - (text.length - 1) / 2) * fontSize * 0.66;
    let x = baseX; let y = s.height * 0.25 + Math.abs(Math.sin(s.time * 1.7 + i * 0.45)) * s.height * 0.5;
    let rotation = Math.sin(s.time + i) * 0.12;
    if (s.variant === 1) { y = mod(s.time * (75 + i * 8) + i * 93, s.height + 160) - 80; x += Math.sin(s.time + i) * 22; }
    if (s.variant === 2) { y = s.height * 0.45 + Math.cos(s.time * 1.5 + i * 0.3) * 80; rotation = Math.sin(s.time * 1.5 + i * 0.3) * 0.65; }
    if (s.variant === 3) { const angle = s.time * 0.7 + i * TAU / text.length; x = s.width / 2 + Math.cos(angle) * s.width * 0.3; y = s.height / 2 + Math.sin(angle) * s.height * 0.3; rotation = angle + Math.PI / 2; }
    ctx.save(); ctx.translate(x, y); ctx.rotate(rotation); ctx.fillStyle = i % 2 ? p.primary : p.accent;
    ctx.globalAlpha = 0.9; ctx.shadowColor = p.primary; ctx.shadowBlur = 10; ctx.fillText(text[i], 0, 0); ctx.restore();
  }
};

const asciiRipple: Renderer = (ctx, s, p) => {
  const characters = '01<>*+#@%=~-'; const cell = s.thumbnail ? 17 : 14;
  ctx.font = `${Math.max(9, cell - 3)}px monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const cx = s.width / 2 + s.pointer.x * s.width * 0.25; const cy = s.height / 2 + s.pointer.y * s.height * 0.25;
  for (let y = 0; y < s.height + cell; y += cell) {
    for (let x = 0; x < s.width + cell; x += cell) {
      const distance = Math.hypot(x - cx, y - cy);
      let wave = Math.sin(distance * 0.055 - s.time * 3) + Math.sin(x * 0.025 + s.time);
      if (s.variant === 1) wave = Math.sin(y * 0.05 - s.time * 5 + hash(x) * 8);
      if (s.variant === 2) wave = Math.sin(x * 0.04 + s.time * 2) + Math.cos(y * 0.04 - s.time);
      if (s.variant === 3) wave = Math.sin((x + y) * 0.03 - s.time * 4);
      const normalized = Math.max(0, Math.min(0.999, (wave + 2) / 4));
      const charIndex = Math.floor(normalized * characters.length);
      ctx.globalAlpha = 0.16 + normalized * 0.8; ctx.fillStyle = normalized > 0.68 ? p.primary : p.secondary;
      const offsetY = s.variant === 1 ? mod(s.time * 35 + hash(x) * 40, cell) : 0;
      ctx.fillText(characters[charIndex], x, y + offsetY);
    }
  }
};

const dither: Renderer = (ctx, s, p) => {
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cell = Math.max(4, Math.round((10 - s.variant) / s.density)) * (s.thumbnail ? 1.3 : 1);
  const palette = colors(p);
  for (let y = 0; y < s.height; y += cell) {
    for (let x = 0; x < s.width; x += cell) {
      const wave = Math.sin(x * 0.018 + s.time) + Math.cos(y * 0.022 - s.time * 0.7) + Math.sin((x + y) * 0.008 + s.time * 0.4);
      const normalized = (wave + 3) / 6;
      const threshold = bayer[(mod(Math.round(y / cell), 4)) * 4 + mod(Math.round(x / cell), 4)] / 16;
      if (normalized < threshold) continue;
      const glitch = s.variant >= 2 ? (hash(Math.round(y / cell) + Math.floor(s.time * 5)) - 0.5) * 28 * s.intensity : 0;
      ctx.globalAlpha = 0.25 + normalized * 0.7; ctx.fillStyle = palette[Math.min(2, Math.floor(normalized * 3))];
      const size = Math.max(1, cell * normalized * 0.9);
      ctx.fillRect(x + glitch, y, size, size);
    }
  }
};

const infiniteGrid: Renderer = (ctx, s, p) => {
  const horizon = s.height * (0.24 + s.variant * 0.04) + s.pointer.y * 25;
  const vanishX = s.width / 2 + s.pointer.x * s.width * 0.2;
  const palette = colors(p);
  ctx.globalCompositeOperation = 'lighter';
  for (let i = -14; i <= 14; i += 1) {
    ctx.globalAlpha = 0.3 + (i % 3 === 0 ? 0.25 : 0); ctx.strokeStyle = palette[mod(i, 3)]; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(vanishX, horizon); ctx.lineTo(s.width / 2 + i * s.width * 0.13, s.height); ctx.stroke();
  }
  const rows = 25;
  for (let i = 0; i < rows; i += 1) {
    const z = mod(i / rows + s.time * (0.07 + s.variant * 0.015), 1);
    const y = horizon + z * z * (s.height - horizon);
    ctx.globalAlpha = z * 0.85; ctx.strokeStyle = palette[i % 3]; ctx.lineWidth = 0.5 + z * 2;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s.width, y); ctx.stroke();
  }
  if (s.variant === 3) {
    for (let i = 0; i < 16; i += 1) {
      ctx.globalAlpha = 0.2; ctx.fillStyle = palette[i % 3];
      ctx.fillRect(hash(i) * s.width, horizon + hash(i * 3) * (s.height - horizon), 8 + hash(i) * 25, 8 + hash(i) * 25);
    }
  }
};

const halftone: Renderer = (ctx, s, p) => {
  const step = Math.max(9, 18 - s.variant * 2) * (s.thumbnail ? 1.25 : 1);
  const palette = colors(p); const cx = s.width / 2 + s.pointer.x * s.width * 0.25; const cy = s.height / 2 + s.pointer.y * s.height * 0.25;
  for (let y = step / 2; y < s.height; y += step) {
    for (let x = step / 2; x < s.width; x += step) {
      const distance = Math.hypot(x - cx, y - cy);
      const wave = 0.5 + 0.5 * Math.sin(distance * 0.045 - s.time * 2.5 + Math.sin(x * 0.01));
      ctx.globalAlpha = 0.2 + wave * 0.75; ctx.fillStyle = palette[mod(Math.round(x / step + y / step) + s.variant, 3)];
      ctx.beginPath(); ctx.arc(x, y, Math.max(0.3, wave * step * 0.48 * s.intensity), 0, TAU); ctx.fill();
    }
  }
};

const swirlBlend: Renderer = (ctx, s, p) => {
  const palette = colors(p); const lines = Math.floor(38 * s.density * (s.thumbnail ? 0.6 : 1));
  const cx = s.width / 2 + s.pointer.x * 35; const cy = s.height / 2 + s.pointer.y * 35;
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < lines; i += 1) {
    ctx.strokeStyle = palette[i % 3]; ctx.lineWidth = 0.6 + hash(i) * 2.2; ctx.globalAlpha = 0.16 + hash(i) * 0.34;
    ctx.beginPath();
    for (let step = 0; step <= 24; step += 1) {
      const progress = step / 24; const radius = progress * Math.max(s.width, s.height) * 0.58;
      const angle = hash(i) * TAU + progress * (2.2 + s.variant * 0.8) + s.time * 0.14 + Math.sin(progress * 5 + s.time) * 0.3 * s.intensity;
      const x = cx + Math.cos(angle) * radius; const y = cy + Math.sin(angle) * radius * (0.55 + s.variant * 0.08);
      if (step === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
};

const fractal: Renderer = (ctx, s, p) => {
  const palette = colors(p); ctx.globalCompositeOperation = 'lighter';
  if (s.variant === 0) {
    const branch = (x: number, y: number, length: number, angle: number, depth: number) => {
      if (depth <= 0 || length < 2) return;
      const endX = x + Math.cos(angle) * length; const endY = y + Math.sin(angle) * length;
      ctx.globalAlpha = depth / 6; ctx.strokeStyle = palette[depth % 3]; ctx.lineWidth = depth * 0.55;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(endX, endY); ctx.stroke();
      const sway = Math.sin(s.time * 0.8 + depth) * 0.13 * s.intensity;
      branch(endX, endY, length * 0.72, angle - 0.43 + sway, depth - 1);
      branch(endX, endY, length * 0.72, angle + 0.43 + sway, depth - 1);
    };
    branch(s.width / 2, s.height, s.height * 0.25, -Math.PI / 2, s.thumbnail ? 5 : 7);
  } else if (s.variant === 1) {
    const triangle = (x: number, y: number, radius: number, depth: number) => {
      if (depth <= 0) return;
      ctx.globalAlpha = 0.15 + depth * 0.12; ctx.strokeStyle = palette[depth % 3]; ctx.lineWidth = 1;
      polygon(ctx, x, y, radius, 3, s.time * 0.05 + depth); ctx.stroke();
      for (let i = 0; i < 3; i += 1) { const angle = i * TAU / 3 + s.time * 0.05 + depth; triangle(x + Math.cos(angle) * radius * 0.5, y + Math.sin(angle) * radius * 0.5, radius * 0.5, depth - 1); }
    };
    triangle(s.width / 2, s.height / 2, Math.min(s.width, s.height) * 0.4, s.thumbnail ? 3 : 4);
  } else if (s.variant === 2) {
    for (let seed = 0; seed < 18; seed += 1) {
      let x = (hash(seed) - 0.5) * 1.5; let y = (hash(seed * 3) - 0.5) * 1.5;
      ctx.strokeStyle = palette[seed % 3]; ctx.globalAlpha = 0.3; ctx.beginPath();
      for (let i = 0; i < 90; i += 1) {
        const nextX = x * x - y * y + Math.cos(s.time * 0.2) * 0.35; y = 2 * x * y + Math.sin(s.time * 0.2) * 0.35; x = nextX;
        if (Math.abs(x) + Math.abs(y) > 8) break;
        const px = s.width / 2 + x * s.width * 0.28; const py = s.height / 2 + y * s.height * 0.28;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else {
    ctx.translate(s.width / 2, s.height / 2); ctx.rotate(s.time * 0.06);
    for (let ring = 1; ring < 18; ring += 1) {
      ctx.globalAlpha = 0.15 + ring * 0.03; ctx.strokeStyle = palette[ring % 3]; ctx.lineWidth = 1;
      polygon(ctx, 0, 0, ring * Math.min(s.width, s.height) * 0.025, 3 + (ring % 6), ring * s.time * 0.015); ctx.stroke();
    }
  }
};

const elasticReel: Renderer = (ctx, s, p) => {
  const ribbons = 9 + s.variant * 3;
  const gradient = ctx.createLinearGradient(0, 0, s.width, 0);
  gradient.addColorStop(0, p.secondary); gradient.addColorStop(0.5, p.primary); gradient.addColorStop(1, p.accent);
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < ribbons; i += 1) {
    ctx.globalAlpha = 0.15 + (i / ribbons) * 0.45; ctx.strokeStyle = gradient; ctx.lineWidth = Math.max(1, s.height / (ribbons * 4));
    ctx.beginPath();
    for (let x = -20; x <= s.width + 20; x += 12) {
      const y = (i + 1) / (ribbons + 1) * s.height + Math.sin(x * (0.009 + s.variant * 0.002) + s.time * 2 + i * 0.5) * 30 * s.intensity + s.pointer.y * 18;
      if (x === -20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
};

const ripple: Renderer = (ctx, s, p) => {
  const palette = colors(p); const centers = 3 + s.variant; const maxRadius = Math.max(s.width, s.height) * 0.65;
  ctx.globalCompositeOperation = 'lighter';
  for (let center = 0; center < centers; center += 1) {
    const cx = center === 0 ? s.width / 2 + s.pointer.x * s.width * 0.3 : hash(center * 3) * s.width;
    const cy = center === 0 ? s.height / 2 + s.pointer.y * s.height * 0.3 : hash(center * 7) * s.height;
    for (let ring = 0; ring < 7; ring += 1) {
      const radius = mod(s.time * (38 + center * 4) + ring * 55 + center * 31, maxRadius);
      ctx.globalAlpha = (1 - radius / maxRadius) * 0.65; ctx.strokeStyle = palette[mod(center + ring, 3)]; ctx.lineWidth = 1 + (1 - radius / maxRadius) * 2;
      ctx.beginPath(); ctx.ellipse(cx, cy, radius, radius * (s.variant === 3 ? 0.55 : 1), 0, 0, TAU); ctx.stroke();
    }
  }
};

const depthCard: Renderer = (ctx, s, p) => {
  const palette = colors(p); const cards = 4 + s.variant;
  for (let i = cards - 1; i >= 0; i -= 1) {
    const width = s.width * 0.38; const height = s.height * 0.48;
    const x = s.width / 2 + (i - cards / 2) * 24 + s.pointer.x * i * 14;
    const y = s.height / 2 + (i - cards / 2) * 13 + s.pointer.y * i * 10;
    ctx.save(); ctx.translate(x, y); ctx.rotate(s.pointer.x * 0.08 + (i - cards / 2) * 0.045 + Math.sin(s.time + i) * 0.015);
    ctx.globalAlpha = 0.5 + i / cards * 0.4; ctx.fillStyle = p.bg; ctx.strokeStyle = palette[i % 3]; ctx.lineWidth = 1.5;
    ctx.shadowColor = palette[i % 3]; ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.roundRect(-width / 2, -height / 2, width, height, 15); ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0; ctx.globalAlpha = 0.35; ctx.fillStyle = palette[i % 3]; ctx.fillRect(-width * 0.35, -height * 0.25, width * 0.7, height * 0.3);
    ctx.globalAlpha = 0.9; ctx.fillStyle = p.text; ctx.font = `700 ${Math.max(11, width * 0.055)}px monospace`; ctx.textAlign = 'left';
    ctx.fillText(`AETHER / 0${i + 1}`, -width * 0.35, height * 0.25);
    ctx.globalAlpha = 0.4; ctx.fillRect(-width * 0.35, height * 0.32, width * 0.5, 2); ctx.restore();
  }
};

const blurredRays: Renderer = (ctx, s, p) => {
  const palette = colors(p); const cx = s.width / 2 + s.pointer.x * s.width * 0.2; const cy = s.height / 2 + s.pointer.y * s.height * 0.2;
  const rays = 11 + s.variant * 3; const maxRadius = Math.max(s.width, s.height) * 1.2;
  ctx.translate(cx, cy); ctx.rotate(s.time * 0.04); ctx.globalCompositeOperation = 'lighter'; ctx.filter = `blur(${5 + s.variant * 3}px)`;
  for (let i = 0; i < rays; i += 1) {
    const angle = i * TAU / rays; const spread = 0.025 + hash(i) * 0.075 * s.intensity;
    ctx.globalAlpha = 0.1 + hash(i * 3) * 0.22; ctx.fillStyle = palette[i % 3];
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, maxRadius, angle - spread, angle + spread); ctx.closePath(); ctx.fill();
  }
  ctx.filter = 'none'; const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 80);
  glow.addColorStop(0, p.text); glow.addColorStop(0.15, p.primary); glow.addColorStop(1, 'transparent');
  ctx.globalAlpha = 0.85; ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, 80, 0, TAU); ctx.fill();
};

const warpGrid: Renderer = (ctx, s, p) => {
  const palette = colors(p); const rows = 12 + s.variant * 2; const columns = 17 + s.variant * 3;
  const point = (x: number, y: number) => {
    const dx = x - (s.width / 2 + s.pointer.x * s.width * 0.3); const dy = y - (s.height / 2 + s.pointer.y * s.height * 0.3);
    const distance = Math.max(40, Math.hypot(dx, dy));
    const wave = Math.sin(x * 0.018 + s.time * 2 + y * 0.012) * 18 * s.intensity + Math.sin(distance * 0.04 - s.time * 3) * 15;
    return { x: x + (s.variant >= 2 ? wave * 0.5 : 0), y: y + wave };
  };
  ctx.globalCompositeOperation = 'lighter';
  for (let row = 0; row <= rows; row += 1) {
    ctx.strokeStyle = palette[row % 3]; ctx.globalAlpha = 0.35; ctx.lineWidth = 1; ctx.beginPath();
    for (let column = 0; column <= columns; column += 1) {
      const current = point(column / columns * s.width, row / rows * s.height);
      if (column === 0) ctx.moveTo(current.x, current.y); else ctx.lineTo(current.x, current.y);
    }
    ctx.stroke();
  }
  for (let column = 0; column <= columns; column += 1) {
    ctx.strokeStyle = palette[column % 3]; ctx.globalAlpha = 0.22; ctx.beginPath();
    for (let row = 0; row <= rows; row += 1) {
      const current = point(column / columns * s.width, row / rows * s.height);
      if (row === 0) ctx.moveTo(current.x, current.y); else ctx.lineTo(current.x, current.y);
    }
    ctx.stroke();
  }
};

const coreRenderers = {
  lenticular, iris, concave, loupe, chromatic,
  particleTeam, particleText, stipple, flowField, orbitSystem,
  vaporType, elasticType, textMorph, gravityType, asciiRipple,
  dither, infiniteGrid, halftone, swirlBlend, fractal,
  elasticReel, ripple, depthCard, blurredRays, warpGrid,
};

export const renderers = { ...coreRenderers, ...advancedRenderers } as Record<RendererId, Renderer>;
