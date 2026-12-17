import { fxCatalog, fxPalettes } from '../fx/catalog';
import { prepareFxCanvas, renderers } from '../fx/renderers';
import { progress, type Project } from './project';

const tau = Math.PI * 2;
const { sin, cos, PI } = Math;
function noise(i: number) {
  const n = sin(i * 128.23 + 9.21) * 43758.5453;
  return n - Math.floor(n);
}
type Context = CanvasRenderingContext2D;

// A bundle of filaments along a trefoil, twisted around the local radial axis.
function weave(c: Context, phase: number, p: Project, small: boolean) {
  const pal = fxPalettes[p.palette];
  const count = Math.round((small ? 64 : 198) * p.density);
  const steps = small ? 140 : 360;
  const turn = 0.52 * sin(phase) * p.intensity;
  const tilt = 0.35 + 0.32 * cos(phase);
  const gradient = c.createLinearGradient(-380, 260, 320, -380);
  [pal.primary, pal.secondary, pal.primary, pal.accent, pal.primary, pal.secondary].forEach((a, i) =>
    gradient.addColorStop(i / 5, a),
  );
  c.globalCompositeOperation = 'lighter';
  const path = Array.from({ length: steps }, (_, j) => {
    const t = (tau * j) / steps;
    const a = 2 * t + turn - 0.45;
    const b = 3 * t + 0.7 * sin(phase + 0.5);
    const twist = 3 * t + phase + 0.6 * sin(5 * t - phase);
    const r = 254 + 94 * cos(b);
    const z = 134 * sin(b);
    const dx = cos(a),
      dy = sin(a);
    return { dx, dy, r, z, dr: cos(twist), dz: sin(twist), b };
  });
  for (let i = 0; i < count; i++) {
    const v = (2 * i) / (count - 1) - 1;
    const spread = (i % 9 === 0 ? 1.3 : 1) * (116 + 26 * sin(phase)) * p.intensity ** 0.45;
    const u = v * spread;
    const warp = 28 * sin(v * 4 + phase);
    c.beginPath();
    for (const f of path) {
      const radius = f.r + f.dr * u + f.dz * warp + 14 * cos(f.b * 2 + v * 4);
      const z = f.z + f.dz * u - f.dr * warp;
      const x = f.dx * radius;
      const y = f.dy * radius * cos(tilt) + z * sin(tilt);
      c.lineTo(x * 1.07, y);
    }
    c.closePath();
    c.strokeStyle = i % 17 === 0 ? pal.text : gradient;
    c.globalAlpha = (0.055 + 0.34 * noise(i) ** 3 + 0.1 * (1 + cos(v * 28))) * (small ? 1.8 : 1);
    c.lineWidth = small ? 3.8 : i % 13 === 0 ? 1.65 : 0.92;
    c.stroke();
  }
}

function orbit(c: Context, t: number, p: Project) {
  const pal = fxPalettes[p.palette];
  c.rotate(-0.33);
  c.globalCompositeOperation = 'lighter';
  const count = Math.floor(7500 * p.density);
  for (let i = 0; i < count; i++) {
    const y = (2 * i) / count - 1;
    const a = i * 2.399963 + t;
    const r = Math.sqrt(1 - y * y);
    const z = r * sin(a);
    const k = (354 / (1 - 0.28 * z)) * (1 + 0.055 * p.intensity * cos(y * 16 + 3 * t + a * 4));
    const size = (z + 1.4) * 1.7;
    c.globalAlpha = 0.2 + 0.76 * (z + 1) * 0.5;
    c.fillStyle = i % 5 ? pal.secondary : pal.primary;
    c.fillRect(k * r * cos(a), k * y, size, size);
  }
}
function signal(c: Context, t: number, p: Project) {
  const pal = fxPalettes[p.palette];
  c.scale(0.83, 0.83);
  const r = 190 * p.intensity ** 0.5;
  const x = -325 + r * cos(t),
    y = r * sin(t);
  c.lineWidth = 2;
  c.strokeStyle = pal.secondary;
  c.beginPath();
  c.arc(-325, 0, r, 0, tau);
  c.stroke();
  c.beginPath();
  c.moveTo(-560, 0);
  c.lineTo(565, 0);
  c.moveTo(-325, 0);
  c.lineTo(x, y);
  c.lineTo(-45, y);
  c.stroke();
  c.globalCompositeOperation = 'lighter';
  for (let j = 0; j < 40 * p.density; j++) {
    c.strokeStyle = j === 0 ? pal.text : pal.primary;
    c.lineWidth = j === 0 ? 4 : 1.6;
    c.globalAlpha = j === 0 ? 1 : 0.45;
    c.beginPath();
    for (let i = 0; i <= 600; i += 3) c.lineTo(i - 45, r * sin(t - i * 0.014 + j * i * 0.000045));
    c.stroke();
  }
  c.globalAlpha = 1;
  c.fillStyle = pal.accent;
  for (const cx of [x, -45]) {
    c.beginPath();
    c.arc(cx, y, 12, 0, tau);
    c.fill();
  }
}
function paths(c: Context, t: number, p: Project) {
  const pal = fxPalettes[p.palette];
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 110 * p.density; i++) {
    c.beginPath();
    c.moveTo(-450, 0);
    let y = 0;
    for (let j = 1; j <= 150; j++) {
      const seed = i * 151 + j;
      y += 42 * p.intensity * ((noise(seed) - 0.5) * cos(t) + (noise(seed + 41273) - 0.5) * sin(t));
      c.lineTo(j * 6 - 450, y);
    }
    c.globalAlpha = i % 13 ? 0.24 : 1;
    c.lineWidth = i % 13 ? 1.4 : 3;
    c.strokeStyle = i % 4 ? pal.primary : pal.accent;
    c.stroke();
  }
}
function counter(c: Context, u: number, p: Project) {
  const pal = fxPalettes[p.palette];
  const v = progress(u * 1.35, 1);
  const n = Math.floor(120 * p.density);
  c.rotate(-PI / 2);
  for (let i = 0; i < n; i++) {
    c.rotate(tau / n);
    c.fillStyle = i / n < v ? pal.primary : pal.secondary;
    c.globalAlpha = i / n < v ? 1 : 0.22;
    c.fillRect(374, 0, 12 + 42 * p.intensity * (0.5 + 0.5 * sin(i * 0.2 - u * 20)), 5);
  }
  c.rotate(PI / 2);
  c.globalAlpha = 1;
  c.fillStyle = pal.text;
  c.font = 'bold 160px Arial';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(Math.round(v * p.target).toLocaleString('en-US'), 0, 0, 680);
}
function mesh(c: Context, t: number, p: Project) {
  const pal = fxPalettes[p.palette];
  c.rotate(-0.22);
  c.lineWidth = 1.5;
  for (let j = 0; j < 80 * p.density; j++) {
    const v = j / (80 * p.density);
    c.strokeStyle = j % 5 ? pal.primary : pal.secondary;
    c.globalAlpha = 0.3 + 0.7 * v;
    c.beginPath();
    for (let x = -450; x <= 450; x += 4) {
      const y =
        350 * (v - 0.5) +
        p.intensity * (118 * sin(x * 0.009 - t + v * 4) + 78 * cos(x * 0.013 + t * 2 + v * 5));
      c.lineTo(x, y);
    }
    c.stroke();
  }
}

export function drawFrame(c: Context, p: Project, seconds: number, pointer = { x: 0, y: 0 }) {
  const { width: w, height: h } = c.canvas;
  const pal = fxPalettes[p.palette];
  const fx = fxCatalog.find((f) => f.id === p.id);
  const elapsed = progress(seconds / p.duration, p.ease) * p.duration * p.speed;
  c.save();
  prepareFxCanvas(c, w, h, pal);
  c.save();
  if (fx) {
    renderers[fx.family](
      c,
      {
        variant: fx.variant,
        width: w,
        height: h,
        time: elapsed,
        pointer,
        intensity: p.intensity,
        density: p.density,
        thumbnail: false,
      },
      pal,
    );
  } else {
    const s = Math.min(w, h) / 1000;
    c.fillStyle = '#080808';
    c.fillRect(0, 0, w, h);
    c.translate(w / 2, h / 2);
    c.scale(s, s);
    const glow = c.createRadialGradient(0, 0, 10, 0, 0, 550);
    glow.addColorStop(0, pal.primary + '20');
    glow.addColorStop(1, pal.primary + '00');
    c.fillStyle = glow;
    c.fillRect(-550, -550, 1100, 1100);
    c.fillStyle = pal.secondary;
    const t = (elapsed / p.duration) * tau;
    for (let i = 0; i < 1050; i++) {
      c.globalAlpha = noise(i + 30) * 0.65;
      const size = 1 + noise(i + 60) * 1.6;
      c.fillRect(
        noise(i) * 1400 - 700 + 15 * sin(t + i),
        noise(i + 200) * 1000 - 500 + 9 * cos(t + i),
        size,
        size,
      );
    }
    c.globalAlpha = 1;
    c.translate(pointer.x * 26, -pointer.y * 26);
    c.rotate(pointer.x * 0.12);
    switch (p.id) {
      case 'solar-weave':
        weave(c, t + pointer.y * 0.4, p, Math.min(w, h) < 200);
        break;
      case 'blue-orbit':
        orbit(c, t, p);
        break;
      case 'phase-shift':
        signal(c, t, p);
        break;
      case 'path-ensemble':
        paths(c, t, p);
        break;
      case 'pulse-count':
        counter(c, elapsed / p.duration, p);
        break;
      case 'tidal-mesh':
        mesh(c, t, p);
        break;
    }
  }
  c.restore();
  if (p.text) {
    c.font = 'bold ' + Math.min(w, h) * p.size + 'px Arial';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = pal.text;
    c.shadowColor = '#000';
    c.shadowBlur = 8;
    c.fillText(p.text, w * p.x, h * p.y, w * 0.95);
  }
  c.restore();
}
