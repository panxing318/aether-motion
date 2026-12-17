import { byId } from '../works';
import { frame } from '../works/kit';
import { fxPalettes } from '../art/palettes';
import { drawGPU, gpuScenes } from '../art/gpu';
import { galaxy, typeOrbit, array, dial, scope, moire, atlas, noise } from '../art/ink';
import { progress, type Project } from './project';

const tau = Math.PI * 2;
const { sin, cos } = Math;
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

const inks: Record<string, (c: Context, t: number, p: Project) => void> = {
  'type-orbit': typeOrbit,
  'pulse-count': dial,
  'blue-orbit': galaxy,
  'phase-shift': scope,
  'path-ensemble': atlas,
  'echo-array': array,
  'tidal-mesh': moire,
};
export function drawFrame(c: Context, p: Project, seconds: number, pointer = { x: 0, y: 0 }) {
  const { width: w, height: h } = c.canvas;
  const pal = fxPalettes[p.palette];
  const t = progress(seconds / p.duration, p.ease) * tau * p.speed;
  c.save();
  try {
    if (gpuScenes.includes(p.id)) {
      drawGPU(c, p, t, pointer.x, pointer.y);
    } else {
      c.fillStyle = pal.bg;
      c.fillRect(0, 0, w, h);
      c.save();
      c.translate(w / 2, h / 2);
      const s = Math.min(w, h) / 1080;
      c.scale(s, s);
      c.translate(pointer.x * 26, -pointer.y * 26);
      c.rotate(pointer.x * 0.12);
      c.lineCap = 'round';
      const work = byId.get(p.id);
      if (work) work.render(frame(c, p, t, pal));
      else if (p.id === 'solar-weave') weave(c, t + pointer.y * 0.4, p, Math.min(w, h) < 200);
      else inks[p.id](c, t, p);
      c.restore();
    }
    if (p.text) {
      c.font = 'bold ' + Math.min(w, h) * p.size + 'px Arial';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = pal.text;
      c.shadowColor = '#000';
      c.shadowBlur = Math.min(w, h) * 0.012;
      c.fillText(p.text, w * p.x, h * p.y, w * 0.95);
    }
  } finally {
    c.restore();
  }
}
