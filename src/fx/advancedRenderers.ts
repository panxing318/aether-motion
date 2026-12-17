import type { FxPalette } from './catalog';
import type { FxRenderState } from './renderers';

type AdvancedRenderer = (ctx: CanvasRenderingContext2D, s: FxRenderState, p: FxPalette) => void;
const TAU = Math.PI * 2;
const hash = (value: number) => { const n = Math.sin(value * 12.9898 + 78.233) * 43758.5453; return n - Math.floor(n); };
const mod = (value: number, divisor: number) => ((value % divisor) + divisor) % divisor;
const colors = (p: FxPalette) => [p.primary, p.secondary, p.accent];
function polygon(ctx: CanvasRenderingContext2D, points: Array<{ x: number; y: number }>) {
  ctx.beginPath();
  points.forEach((point, index) => { if (index === 0) ctx.moveTo(point.x, point.y); else ctx.lineTo(point.x, point.y); });
  ctx.closePath();
}

const metaballs: AdvancedRenderer = (ctx, s, p) => {
  const palette = colors(p); const count = 8 + s.variant * 2; const cx = s.width / 2; const cy = s.height / 2;
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < count; i += 1) {
    const angle = i * TAU / count + s.time * (0.16 + s.variant * 0.04);
    const orbit = (55 + (i % 3) * 48) * s.intensity;
    const x = cx + Math.cos(angle * (s.variant === 3 ? 2 : 1)) * orbit + s.pointer.x * 25;
    const y = cy + Math.sin(angle) * orbit * 0.65 + s.pointer.y * 20;
    const radius = 42 + hash(i) * 58 + Math.sin(s.time + i) * 10;
    const gradient = ctx.createRadialGradient(x - radius * 0.25, y - radius * 0.3, 2, x, y, radius);
    gradient.addColorStop(0, p.text); gradient.addColorStop(0.16, palette[i % 3]); gradient.addColorStop(0.65, palette[(i + 1) % 3]); gradient.addColorStop(1, 'transparent');
    ctx.globalAlpha = 0.68; ctx.fillStyle = gradient; ctx.beginPath(); ctx.arc(x, y, radius, 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.65; ctx.strokeStyle = p.text; ctx.lineWidth = 1;
    if (s.variant >= 2) { ctx.beginPath(); ctx.arc(x, y, radius * 0.72, 0, TAU); ctx.stroke(); }
  }
  ctx.globalAlpha = 0.18; ctx.filter = 'blur(16px)'; ctx.fillStyle = p.primary;
  ctx.beginPath(); ctx.arc(cx, cy, Math.min(s.width, s.height) * 0.36, 0, TAU); ctx.fill();
};

const refraction: AdvancedRenderer = (ctx, s, p) => {
  const palette = colors(p); const size = 72 - s.variant * 9;
  for (let y = -size; y < s.height + size; y += size) {
    for (let x = -size; x < s.width + size; x += size) {
      const seed = hash(x * 0.13 + y * 0.27); const wave = Math.sin(x * 0.015 + y * 0.02 + s.time * 1.4);
      const px = x + wave * 12 * s.intensity + s.pointer.x * 8; const py = y + Math.cos(x * 0.02 + s.time) * 8;
      const gradient = ctx.createLinearGradient(px, py, px + size, py + size);
      gradient.addColorStop(0, palette[mod(Math.round(x / size + y / size), 3)]); gradient.addColorStop(0.48, p.bg); gradient.addColorStop(1, palette[mod(Math.round(x / size) + 1, 3)]);
      ctx.save(); ctx.translate(px + size / 2, py + size / 2); ctx.rotate(wave * 0.08 * s.intensity + (s.variant === 3 ? Math.PI / 4 : 0));
      ctx.globalAlpha = 0.24 + seed * 0.34; ctx.fillStyle = gradient; ctx.strokeStyle = p.text; ctx.lineWidth = 0.6;
      ctx.beginPath(); ctx.roundRect(-size * 0.44, -size * 0.44, size * 0.88, size * 0.88, 8 + seed * 15); ctx.fill(); ctx.globalAlpha = 0.4; ctx.stroke();
      ctx.globalAlpha = 0.45; ctx.strokeStyle = p.text; ctx.beginPath(); ctx.moveTo(-size * 0.32, size * 0.24); ctx.lineTo(size * 0.25, -size * 0.3); ctx.stroke(); ctx.restore();
    }
  }
};

const holographic: AdvancedRenderer = (ctx, s, p) => {
  const palette = colors(p); const rows = 17 + s.variant * 2; const columns = 22 + s.variant * 3;
  const point = (x: number, y: number) => ({ x, y: y + Math.sin(x * 0.012 + s.time * 1.8 + y * 0.009) * 26 * s.intensity + Math.cos(y * 0.025 - s.time) * 13 });
  const gradient = ctx.createLinearGradient(0, 0, s.width, s.height);
  gradient.addColorStop(0, p.secondary); gradient.addColorStop(0.35, p.primary); gradient.addColorStop(0.65, p.accent); gradient.addColorStop(1, p.secondary);
  ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = gradient;
  for (let row = 0; row <= rows; row += 1) {
    ctx.globalAlpha = 0.22 + (row % 4 === 0 ? 0.35 : 0); ctx.lineWidth = row % 4 === 0 ? 2 : 0.7; ctx.beginPath();
    for (let column = 0; column <= columns; column += 1) { const q = point(column / columns * s.width, row / rows * s.height); if (column === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y); }
    ctx.stroke();
  }
  for (let column = 0; column <= columns; column += 1) {
    ctx.globalAlpha = 0.18; ctx.lineWidth = 0.7; ctx.beginPath();
    for (let row = 0; row <= rows; row += 1) { const q = point(column / columns * s.width, row / rows * s.height); if (row === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y); }
    ctx.stroke();
  }
  ctx.filter = 'blur(14px)'; ctx.lineWidth = 45; ctx.globalAlpha = 0.16; ctx.strokeStyle = palette[s.variant % 3];
  ctx.beginPath(); ctx.moveTo(0, s.height * 0.3); ctx.bezierCurveTo(s.width * 0.3, s.height * 0.8, s.width * 0.7, -s.height * 0.1, s.width, s.height * 0.6); ctx.stroke();
};

const stainedGlass: AdvancedRenderer = (ctx, s, p) => {
  const palette = colors(p); const columns = 7 + s.variant; const rows = 5 + (s.variant % 2);
  const points: Array<Array<{ x: number; y: number }>> = [];
  for (let row = 0; row <= rows; row += 1) {
    points[row] = [];
    for (let column = 0; column <= columns; column += 1) {
      const seed = row * 91 + column * 17;
      points[row][column] = { x: column / columns * s.width + (hash(seed) - 0.5) * 35 + Math.sin(s.time + seed) * 5, y: row / rows * s.height + (hash(seed * 3) - 0.5) * 35 + Math.cos(s.time + seed) * 5 };
    }
  }
  for (let row = 0; row < rows; row += 1) for (let column = 0; column < columns; column += 1) {
    const a = points[row][column]; const b = points[row][column + 1]; const c = points[row + 1][column + 1]; const d = points[row + 1][column];
    const drawCell = (vertices: Array<{ x: number; y: number }>, seed: number) => {
      ctx.globalAlpha = 0.2 + hash(seed) * 0.5; ctx.fillStyle = palette[mod(seed + s.variant, 3)]; polygon(ctx, vertices); ctx.fill();
      ctx.globalAlpha = 0.85; ctx.strokeStyle = p.bg; ctx.lineWidth = 3 + s.variant; ctx.stroke();
      ctx.globalAlpha = 0.2; ctx.strokeStyle = p.text; ctx.lineWidth = 0.8; ctx.stroke();
    };
    if (s.variant >= 2) { drawCell([a, b, d], row * columns + column); drawCell([b, c, d], row * columns + column + 1); }
    else drawCell([a, b, c, d], row * columns + column);
  }
};

const lightVeils: AdvancedRenderer = (ctx, s, p) => {
  const palette = colors(p); const veils = 7 + s.variant;
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < veils; i += 1) {
    const gradient = ctx.createLinearGradient(0, 0, s.width, 0);
    gradient.addColorStop(0, 'transparent'); gradient.addColorStop(0.35, palette[i % 3]); gradient.addColorStop(0.65, palette[(i + 1) % 3]); gradient.addColorStop(1, 'transparent');
    ctx.strokeStyle = gradient; ctx.lineWidth = 25 + hash(i) * 70; ctx.globalAlpha = 0.08 + hash(i * 3) * 0.1; ctx.filter = `blur(${6 + s.variant * 3}px)`;
    ctx.beginPath(); ctx.moveTo(-80, s.height * (0.15 + i * 0.085));
    ctx.bezierCurveTo(s.width * 0.25, s.height * (0.1 + i * 0.09) + Math.sin(s.time + i) * 100 * s.intensity, s.width * 0.7, s.height * (0.7 - i * 0.05) + Math.cos(s.time * 0.8 + i) * 80, s.width + 80, s.height * (0.25 + i * 0.07)); ctx.stroke();
  }
  ctx.filter = 'none';
  for (let i = 0; i < 60; i += 1) { ctx.globalAlpha = hash(i) * 0.5; ctx.fillStyle = p.text; ctx.fillRect(hash(i * 2) * s.width, mod(hash(i * 4) * s.height + s.time * 4, s.height), 1, 1); }
};

const dotGlobe: AdvancedRenderer = (ctx, s, p) => {
  const palette = colors(p); const radius = Math.min(s.width, s.height) * 0.34; const cx = s.width / 2 + s.pointer.x * 20; const cy = s.height / 2 + s.pointer.y * 15;
  const latitudes = 13 + s.variant * 2; const longitudes = 28 + s.variant * 4; ctx.globalCompositeOperation = 'lighter';
  for (let lat = 1; lat < latitudes; lat += 1) for (let lon = 0; lon < longitudes; lon += 1) {
    const phi = lat / latitudes * Math.PI; const theta = lon / longitudes * TAU + s.time * (0.18 + s.variant * 0.035);
    const land = Math.sin(phi * 5 + theta * 2) + Math.cos(theta * 3 - phi * 4);
    if (s.variant === 0 && land < 0.2) continue;
    const x3 = Math.sin(phi) * Math.cos(theta); const y3 = Math.cos(phi); const z3 = Math.sin(phi) * Math.sin(theta);
    const tilt = -0.28 + s.variant * 0.12; const y2 = y3 * Math.cos(tilt) - z3 * Math.sin(tilt); const z2 = y3 * Math.sin(tilt) + z3 * Math.cos(tilt);
    const perspective = 0.85 + (z2 + 1) * 0.13; const x = cx + x3 * radius * perspective; const y = cy + y2 * radius * perspective;
    ctx.globalAlpha = z2 > 0 ? 0.35 + z2 * 0.6 : 0.08; ctx.fillStyle = palette[mod(lat + lon + s.variant, 3)];
    ctx.beginPath(); ctx.arc(x, y, (z2 > 0 ? 1.2 : 0.6) + (s.density - 0.4), 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 0.5; ctx.strokeStyle = p.primary; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, cy, radius * 1.03, 0, TAU); ctx.stroke();
};

const voxelCube: AdvancedRenderer = (ctx, s, p) => {
  const palette = colors(p); const n = 2 + s.variant; const spacing = Math.min(s.width, s.height) * 0.085; const cubes: Array<{ x: number; y: number; z: number; seed: number }> = [];
  for (let x = -n; x <= n; x += 1) for (let y = -n; y <= n; y += 1) for (let z = -n; z <= n; z += 1) {
    if (s.variant === 2 && hash(x * 31 + y * 47 + z * 71) < 0.18) continue;
    cubes.push({ x, y, z, seed: hash(x * 7 + y * 13 + z * 19) });
  }
  const angle = s.time * 0.28 + s.pointer.x * 0.4; const tilt = 0.48 + s.pointer.y * 0.15;
  const project = (x: number, y: number, z: number) => {
    const explosion = s.variant === 2 ? 1 + (0.5 + 0.5 * Math.sin(s.time * 1.4)) * 0.65 : 1;
    const wave = s.variant === 3 ? Math.sin(x * 0.8 + z * 0.6 + s.time * 2) * 0.4 : 0;
    const px = (x * Math.cos(angle) - z * Math.sin(angle)) * explosion; const pz = (x * Math.sin(angle) + z * Math.cos(angle)) * explosion;
    const py = (y + wave) * explosion; const ry = py * Math.cos(tilt) - pz * Math.sin(tilt); const rz = py * Math.sin(tilt) + pz * Math.cos(tilt);
    const scale = 1 / (1 + rz * 0.045);
    return { x: s.width / 2 + px * spacing * scale, y: s.height / 2 + ry * spacing * scale, depth: rz, scale };
  };
  cubes.sort((a, b) => project(a.x, a.y, a.z).depth - project(b.x, b.y, b.z).depth);
  for (const cube of cubes) {
    const { x, y, z, seed } = cube; const half = 0.43;
    const face = (vertices: Array<[number, number, number]>, color: string, alpha: number) => {
      polygon(ctx, vertices.map(([vx, vy, vz]) => project(vx, vy, vz))); ctx.fillStyle = color; ctx.globalAlpha = alpha; ctx.fill(); ctx.strokeStyle = p.bg; ctx.lineWidth = 0.6; ctx.stroke();
    };
    face([[x - half, y - half, z + half], [x + half, y - half, z + half], [x + half, y + half, z + half], [x - half, y + half, z + half]], palette[mod(Math.round(seed * 3), 3)], 0.65);
    face([[x - half, y - half, z - half], [x + half, y - half, z - half], [x + half, y - half, z + half], [x - half, y - half, z + half]], p.accent, 0.45);
    face([[x + half, y - half, z - half], [x + half, y + half, z - half], [x + half, y + half, z + half], [x + half, y - half, z + half]], p.secondary, 0.38);
  }
};

const neuralNetwork: AdvancedRenderer = (ctx, s, p) => {
  const palette = colors(p); const layers = 5 + s.variant; const nodes = 6; const graph: Array<Array<{ x: number; y: number }>> = [];
  for (let layer = 0; layer < layers; layer += 1) {
    graph[layer] = [];
    for (let node = 0; node < nodes; node += 1) graph[layer][node] = { x: s.width * (0.1 + layer / (layers - 1) * 0.8), y: s.height * (node + 1) / (nodes + 1) + Math.sin(s.time * 1.5 + layer + node) * 12 * s.intensity };
  }
  ctx.globalCompositeOperation = 'lighter';
  for (let layer = 0; layer < layers - 1; layer += 1) for (let a = 0; a < nodes; a += 1) for (let b = 0; b < nodes; b += 1) {
    if (hash(layer * 81 + a * 13 + b) < 0.35) continue;
    const start = graph[layer][a]; const end = graph[layer + 1][b]; const seed = hash(layer * 33 + a * 7 + b * 3);
    ctx.globalAlpha = 0.08 + seed * 0.15; ctx.strokeStyle = palette[(layer + a) % 3]; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(start.x, start.y); ctx.lineTo(end.x, end.y); ctx.stroke();
    const progress = mod(s.time * (0.3 + seed * 0.4) + seed, 1); ctx.globalAlpha = 0.9; ctx.fillStyle = p.accent;
    ctx.beginPath(); ctx.arc(start.x + (end.x - start.x) * progress, start.y + (end.y - start.y) * progress, 1.5 + seed * 2, 0, TAU); ctx.fill();
  }
  graph.flat().forEach((node, index) => { ctx.globalAlpha = 0.85; ctx.fillStyle = palette[index % 3]; ctx.shadowColor = palette[index % 3]; ctx.shadowBlur = 13; ctx.beginPath(); ctx.arc(node.x, node.y, 3 + Math.sin(s.time * 2 + index) * 1.2, 0, TAU); ctx.fill(); });
};

const physicsDrop: AdvancedRenderer = (ctx, s, p) => {
  const palette = colors(p); const count = Math.floor((28 + s.variant * 8) * s.density * (s.thumbnail ? 0.6 : 1));
  ctx.globalAlpha = 0.3; ctx.strokeStyle = p.primary; ctx.beginPath(); ctx.moveTo(0, s.height * 0.9); ctx.lineTo(s.width, s.height * 0.9); ctx.stroke();
  for (let i = 0; i < count; i += 1) {
    const seed = hash(i * 3); const size = 8 + hash(i * 7) * (15 + s.variant * 5);
    const x = hash(i) * s.width + Math.sin(s.time + i) * (s.variant === 1 ? 45 : 12) + s.pointer.x * 15;
    const phase = s.time * (0.65 + seed * 0.5) + hash(i * 11) * 12; const bounce = Math.abs(Math.sin(phase * 1.7));
    const y = s.height * 0.9 - bounce * (s.height * (0.45 + seed * 0.35)) - size;
    ctx.globalAlpha = 0.08 + (1 - bounce) * 0.15; ctx.fillStyle = p.text; ctx.beginPath(); ctx.ellipse(x, s.height * 0.9, size * (1.3 - bounce * 0.4), size * 0.25, 0, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(x, y); ctx.rotate(s.time * (seed - 0.5) * 2 + i); ctx.globalAlpha = 0.65 + seed * 0.35; ctx.fillStyle = palette[i % 3];
    if (i % 3 === 0) { ctx.beginPath(); ctx.arc(0, 0, size, 0, TAU); ctx.fill(); }
    else if (i % 3 === 1) ctx.fillRect(-size, -size, size * 2, size * 2);
    else { polygon(ctx, [{ x: 0, y: -size * 1.2 }, { x: size, y: size }, { x: -size, y: size }]); ctx.fill(); }
    ctx.restore();
  }
};

const sparkTrails: AdvancedRenderer = (ctx, s, p) => {
  const palette = colors(p); const bursts = 4 + s.variant; const particles = Math.floor(32 * s.density * (s.thumbnail ? 0.55 : 1));
  ctx.globalCompositeOperation = 'lighter';
  for (let burst = 0; burst < bursts; burst += 1) {
    const age = mod(s.time * (0.18 + s.variant * 0.025) + burst / bursts, 1); const cx = (0.18 + hash(burst * 7) * 0.64) * s.width; const cy = (0.18 + hash(burst * 11) * 0.45) * s.height;
    for (let i = 0; i < particles; i += 1) {
      const angle = i / particles * TAU + hash(i + burst * 91) * 0.15; const velocity = 50 + hash(i * 3 + burst) * Math.min(s.width, s.height) * 0.55;
      const radius = age * velocity * s.intensity; const x = cx + Math.cos(angle) * radius; const y = cy + Math.sin(angle) * radius + age * age * 100;
      const tail = 10 + velocity * 0.06; ctx.globalAlpha = (1 - age) * (0.35 + hash(i) * 0.65); ctx.strokeStyle = palette[(i + burst) % 3]; ctx.lineWidth = 0.7 + hash(i) * 2;
      ctx.beginPath(); ctx.moveTo(x - Math.cos(angle) * tail, y - Math.sin(angle) * tail); ctx.lineTo(x, y); ctx.stroke();
    }
    ctx.globalAlpha = (1 - age) * 0.6; ctx.fillStyle = p.text; ctx.beginPath(); ctx.arc(cx, cy, 4 + age * 14, 0, TAU); ctx.fill();
  }
};

const kineticRing: AdvancedRenderer = (ctx, s, p) => {
  const words = ['AETHER MOTION · ', 'DESIGN IN MOTION · ', 'NO END IN SIGHT · ', 'MAKE IT MOVE · ']; const text = words[s.variant];
  const radiusX = s.width * (0.29 + s.variant * 0.015); const radiusY = s.height * (0.11 + s.variant * 0.015); const cx = s.width / 2; const cy = s.height / 2;
  const letters = text.split('').map((char, index) => ({ char, angle: index / text.length * TAU + s.time * (0.35 + s.variant * 0.06) })).sort((a, b) => Math.sin(a.angle) - Math.sin(b.angle));
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalCompositeOperation = 'lighter';
  for (const item of letters) {
    const depth = Math.sin(item.angle); const x = cx + Math.cos(item.angle) * radiusX; const y = cy + depth * radiusY;
    const scale = 0.55 + (depth + 1) * 0.32; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.cos(item.angle) * 0.16 * s.intensity); ctx.scale(scale, scale);
    ctx.globalAlpha = 0.18 + (depth + 1) * 0.4; ctx.fillStyle = depth > 0 ? p.primary : p.secondary; ctx.font = `900 ${Math.min(s.width, s.height) * 0.105}px Arial`; ctx.fillText(item.char, 0, 0); ctx.restore();
  }
  ctx.globalAlpha = 0.25; ctx.strokeStyle = p.accent; ctx.beginPath(); ctx.ellipse(cx, cy, radiusX, radiusY, 0, 0, TAU); ctx.stroke();
};

const cutoutType: AdvancedRenderer = (ctx, s, p) => {
  const words = ['CREATE', 'DESIGN', 'MOTION', 'SHIP IT']; const text = words[s.variant]; const palette = colors(p);
  const fontSize = Math.min(s.width / (text.length * 0.85), s.height * 0.2); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 0; i < text.length; i += 1) {
    const seed = hash(i + s.variant * 30); const x = s.width / 2 + (i - (text.length - 1) / 2) * fontSize * 0.78; const y = s.height / 2 + Math.sin(s.time * 2 + i) * 22 * s.intensity;
    ctx.save(); ctx.translate(x, y); ctx.rotate((seed - 0.5) * 0.35 + Math.sin(s.time + i) * 0.04); ctx.globalAlpha = 0.95; ctx.fillStyle = palette[i % 3];
    if (i % 2) { ctx.beginPath(); ctx.arc(0, 0, fontSize * 0.43, 0, TAU); ctx.fill(); }
    else { ctx.beginPath(); ctx.roundRect(-fontSize * 0.39, -fontSize * 0.46, fontSize * 0.78, fontSize * 0.92, fontSize * 0.08); ctx.fill(); }
    ctx.fillStyle = p.bg; ctx.font = `${i % 3 === 0 ? '900' : '700'} ${fontSize * 0.7}px ${i % 2 ? 'Georgia' : 'Arial'}`; ctx.fillText(text[i], 0, fontSize * 0.03); ctx.restore();
  }
};

const asciiPointCache = new Map<string, Array<{ x: number; y: number; seed: number }>>();
function asciiPoints(width: number, height: number, text: string, step: number) {
  const key = `${Math.round(width)}:${Math.round(height)}:${text}:${step}`; const cached = asciiPointCache.get(key); if (cached) return cached;
  const canvas = document.createElement('canvas'); canvas.width = Math.round(width); canvas.height = Math.round(height); const context = canvas.getContext('2d', { willReadFrequently: true })!;
  const size = Math.min(width / (text.length * 0.62), height * 0.36); context.font = `900 ${size}px Arial`; context.textAlign = 'center'; context.textBaseline = 'middle'; context.fillStyle = '#fff'; context.fillText(text, width / 2, height / 2);
  const data = context.getImageData(0, 0, canvas.width, canvas.height).data; const points: Array<{ x: number; y: number; seed: number }> = [];
  for (let y = 0; y < canvas.height; y += step) for (let x = 0; x < canvas.width; x += step) if (data[(y * canvas.width + x) * 4 + 3] > 100) points.push({ x, y, seed: hash(x * 3 + y * 7) });
  asciiPointCache.set(key, points); return points;
}
const asciiType: AdvancedRenderer = (ctx, s, p) => {
  const words = ['AETHER', 'TERMINAL', 'MONO', 'RASTER']; const step = s.thumbnail ? 8 : 6; const points = asciiPoints(s.width, s.height, words[s.variant], step); const chars = '01<>[]{}*#@'; const palette = colors(p);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `${step * 1.65}px monospace`; ctx.globalCompositeOperation = 'lighter';
  points.forEach((point, index) => {
    const wave = Math.sin(point.y * 0.05 + s.time * 3 + point.x * 0.01); const x = point.x + (s.variant >= 2 ? wave * 8 * s.intensity : 0); const y = point.y + (s.variant === 1 ? wave * 5 : 0);
    ctx.globalAlpha = 0.35 + (wave + 1) * 0.3; ctx.fillStyle = palette[index % 3]; ctx.fillText(chars[Math.floor(point.seed * chars.length)], x, y);
  });
  ctx.globalAlpha = 0.12; ctx.fillStyle = p.primary; for (let y = 0; y < s.height; y += 5) ctx.fillRect(0, y, s.width, 1);
};

const waveType: AdvancedRenderer = (ctx, s, p) => {
  const words = ['WAVE TYPE', 'SINE WAVE', 'ELASTIC', 'FLOW STATE']; const text = words[s.variant]; const fontSize = Math.min(s.width / (text.length * 0.73), s.height * 0.22);
  ctx.font = `900 ${fontSize}px Arial`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 0; i < text.length; i += 1) {
    const phase = i * (0.52 + s.variant * 0.1) + s.time * (1.8 + s.variant * 0.2); const x = s.width / 2 + (i - (text.length - 1) / 2) * fontSize * 0.69; const y = s.height / 2 + Math.sin(phase) * 55 * s.intensity;
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.cos(phase) * 0.22 * s.intensity); ctx.scale(1, 1 + Math.sin(phase) * 0.15); ctx.globalAlpha = 0.9; ctx.fillStyle = i % 2 ? p.primary : p.accent; ctx.shadowColor = p.primary; ctx.shadowBlur = 12; ctx.fillText(text[i], 0, 0); ctx.restore();
  }
};

const glitchType: AdvancedRenderer = (ctx, s, p) => {
  const words = ['GLITCH', 'SIGNAL', 'RGB//', 'DATAMOSH']; const text = words[s.variant]; const fontSize = Math.min(s.width / (text.length * 0.66), s.height * 0.32);
  ctx.font = `900 ${fontSize}px Arial`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const channels = ['#ff365f', '#47ffb1', '#4c8cff']; ctx.globalCompositeOperation = 'screen';
  for (let strip = 0; strip < 18; strip += 1) {
    const top = strip / 18 * s.height; const height = s.height / 18 + 1; const jitter = (hash(strip + Math.floor(s.time * 8)) - 0.5) * 55 * s.intensity;
    ctx.save(); ctx.beginPath(); ctx.rect(0, top, s.width, height); ctx.clip();
    for (let channel = 0; channel < 3; channel += 1) { ctx.globalAlpha = 0.35 + hash(strip * channel) * 0.4; ctx.fillStyle = channels[channel]; ctx.fillText(text, s.width / 2 + jitter + (channel - 1) * 8, s.height / 2 + Math.sin(s.time + strip) * 3); }
    ctx.restore();
  }
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.3; ctx.fillStyle = p.text;
  for (let i = 0; i < 12; i += 1) ctx.fillRect(hash(i) * s.width, hash(i * 4 + Math.floor(s.time * 5)) * s.height, 15 + hash(i * 7) * 100, 1 + hash(i) * 3);
};

const reactionDiffusion: AdvancedRenderer = (ctx, s, p) => {
  const palette = colors(p); const cell = (s.thumbnail ? 11 : 8) - s.variant;
  for (let y = 0; y < s.height; y += cell) for (let x = 0; x < s.width; x += cell) {
    const field = Math.sin(x * 0.025 + Math.sin(y * 0.035 + s.time * 0.5) * 2) + Math.cos(y * 0.03 + Math.sin(x * 0.018 - s.time * 0.4) * 2) + Math.sin((x + y) * 0.012 + s.time * 0.25);
    const threshold = -0.15 + s.variant * 0.2; if (field < threshold) continue;
    const normalized = Math.min(1, (field - threshold) / (3 - threshold)); ctx.globalAlpha = 0.15 + normalized * 0.75; ctx.fillStyle = palette[mod(Math.floor(normalized * 4) + s.variant, 3)];
    ctx.beginPath(); ctx.arc(x, y, cell * (0.18 + normalized * 0.48) * s.intensity, 0, TAU); ctx.fill();
  }
};

const curlNoise: AdvancedRenderer = (ctx, s, p) => {
  const palette = colors(p); const lines = Math.floor(58 * s.density * (s.thumbnail ? 0.55 : 1)); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < lines; i += 1) {
    let x = hash(i) * s.width; let y = hash(i * 3) * s.height; ctx.strokeStyle = palette[i % 3]; ctx.globalAlpha = 0.18 + hash(i) * 0.35; ctx.lineWidth = 0.5 + hash(i) * 1.5; ctx.beginPath(); ctx.moveTo(x, y);
    for (let step = 0; step < 26; step += 1) {
      const angle = Math.sin(x * 0.009 + s.time * 0.35) * 2 + Math.cos(y * 0.012 - s.time * 0.25) * 2 + s.variant * 0.45;
      x += Math.cos(angle) * 7 * s.intensity; y += Math.sin(angle) * 7 * s.intensity; ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
};

const moire: AdvancedRenderer = (ctx, s, p) => {
  const palette = colors(p); ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 0.7;
  if (s.variant === 1 || s.variant === 3) {
    for (let set = 0; set < 2; set += 1) {
      const cx = s.width / 2 + (set ? 1 : -1) * (35 + Math.sin(s.time) * 20) + s.pointer.x * 20; const cy = s.height / 2 + s.pointer.y * 20;
      for (let ring = 1; ring < 48; ring += 1) { ctx.globalAlpha = 0.18 + (ring % 4 === 0 ? 0.2 : 0); ctx.strokeStyle = palette[(ring + set) % 3]; ctx.beginPath(); ctx.arc(cx, cy, ring * (6 + s.variant) + Math.sin(s.time + ring) * 2, 0, TAU); ctx.stroke(); }
    }
  } else {
    for (let set = 0; set < 2; set += 1) {
      ctx.save(); ctx.translate(s.width / 2, s.height / 2); ctx.rotate((set ? -1 : 1) * (0.12 + Math.sin(s.time * 0.4) * 0.05));
      for (let line = -55; line <= 55; line += 1) { ctx.globalAlpha = 0.22; ctx.strokeStyle = palette[mod(line + set, 3)]; ctx.beginPath(); ctx.moveTo(line * (9 + set * 1.5), -s.height); ctx.lineTo(line * (9 + set * 1.5), s.height); ctx.stroke(); }
      ctx.restore();
    }
  }
};

const circuitBoard: AdvancedRenderer = (ctx, s, p) => {
  const palette = colors(p); const traces = Math.floor(22 * s.density * (s.thumbnail ? 0.6 : 1)); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < traces; i += 1) {
    const points = [{ x: hash(i) * s.width, y: i % 2 ? 0 : s.height }]; let current = points[0];
    for (let segment = 0; segment < 5; segment += 1) {
      const next = segment % 2 === 0 ? { x: hash(i * 31 + segment) * s.width, y: current.y } : { x: current.x, y: (segment + 1) / 6 * s.height };
      points.push(next); current = next;
    }
    ctx.globalAlpha = 0.25 + hash(i) * 0.35; ctx.strokeStyle = palette[i % 3]; ctx.lineWidth = 1 + hash(i) * 1.5; ctx.beginPath(); points.forEach((point, index) => { if (index === 0) ctx.moveTo(point.x, point.y); else ctx.lineTo(point.x, point.y); }); ctx.stroke();
    const progress = mod(s.time * (0.25 + hash(i) * 0.4) + hash(i * 5), 1) * (points.length - 1); const segment = Math.min(points.length - 2, Math.floor(progress)); const local = progress - segment; const a = points[segment]; const b = points[segment + 1];
    ctx.globalAlpha = 0.9; ctx.fillStyle = p.accent; ctx.beginPath(); ctx.arc(a.x + (b.x - a.x) * local, a.y + (b.y - a.y) * local, 2.5, 0, TAU); ctx.fill();
    points.slice(1).forEach((point) => { ctx.globalAlpha = 0.5; ctx.strokeStyle = palette[i % 3]; ctx.beginPath(); ctx.arc(point.x, point.y, 4, 0, TAU); ctx.stroke(); });
  }
  ctx.globalAlpha = 0.5; ctx.fillStyle = p.bg; ctx.strokeStyle = p.primary; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(s.width * 0.4, s.height * 0.38, s.width * 0.2, s.height * 0.24, 8); ctx.fill(); ctx.stroke();
};

const crystalGrowth: AdvancedRenderer = (ctx, s, p) => {
  const palette = colors(p); const branches = 10 + s.variant * 2; const cx = s.width / 2; const cy = s.height / 2;
  ctx.translate(cx, cy); ctx.rotate(s.time * 0.045); ctx.globalCompositeOperation = 'lighter';
  for (let branch = 0; branch < branches; branch += 1) {
    const angle = branch / branches * TAU; const length = Math.min(s.width, s.height) * (0.25 + hash(branch) * 0.2);
    for (let segment = 0; segment < 7; segment += 1) {
      const progress = (segment + 1) / 7; const radius = length * progress * (0.8 + 0.2 * Math.sin(s.time + branch)); const width = (1 - progress) * 18 + 2;
      const x = Math.cos(angle) * radius; const y = Math.sin(angle) * radius; ctx.globalAlpha = 0.2 + progress * 0.55; ctx.fillStyle = palette[(branch + segment) % 3];
      polygon(ctx, [{ x: x + Math.cos(angle) * width * 1.8, y: y + Math.sin(angle) * width * 1.8 }, { x: x + Math.cos(angle + 1.7) * width, y: y + Math.sin(angle + 1.7) * width }, { x: x - Math.cos(angle) * width, y: y - Math.sin(angle) * width }, { x: x + Math.cos(angle - 1.7) * width, y: y + Math.sin(angle - 1.7) * width }]); ctx.fill();
      if (s.variant >= 2) { const side = angle + (segment % 2 ? 0.5 : -0.5); ctx.strokeStyle = p.accent; ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(side) * 28, y + Math.sin(side) * 28); ctx.stroke(); }
    }
  }
};

const tunnelRush: AdvancedRenderer = (ctx, s, p) => {
  const palette = colors(p); const cx = s.width / 2 + s.pointer.x * s.width * 0.15; const cy = s.height / 2 + s.pointer.y * s.height * 0.15; const frames = 24;
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < frames; i += 1) {
    const depth = mod(i / frames + s.time * (0.16 + s.variant * 0.025), 1); const radius = depth * depth * Math.max(s.width, s.height) * 0.72 + 2;
    ctx.globalAlpha = depth * 0.75; ctx.strokeStyle = palette[i % 3]; ctx.lineWidth = 0.5 + depth * 3;
    if (s.variant === 1) { ctx.beginPath(); ctx.arc(cx, cy, radius, 0, TAU); ctx.stroke(); }
    else { const sides = s.variant === 2 ? 6 : 4; ctx.beginPath(); for (let side = 0; side <= sides; side += 1) { const angle = side / sides * TAU + depth * (s.variant === 3 ? 2 : 0) + Math.PI / 4; const x = cx + Math.cos(angle) * radius; const y = cy + Math.sin(angle) * radius; if (side === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke(); }
  }
  for (let i = 0; i < 36; i += 1) {
    const angle = hash(i) * TAU; const start = mod(hash(i * 3) + s.time * 0.6, 1) * Math.max(s.width, s.height) * 0.5;
    ctx.globalAlpha = 0.2 + hash(i) * 0.5; ctx.strokeStyle = palette[i % 3]; ctx.beginPath(); ctx.moveTo(cx + Math.cos(angle) * start, cy + Math.sin(angle) * start); ctx.lineTo(cx + Math.cos(angle) * (start + 35 + hash(i) * 90), cy + Math.sin(angle) * (start + 35 + hash(i) * 90)); ctx.stroke();
  }
};

const oceanWaves: AdvancedRenderer = (ctx, s, p) => {
  const palette = colors(p); const horizon = s.height * 0.28; const sky = ctx.createLinearGradient(0, 0, 0, s.height);
  sky.addColorStop(0, p.bg); sky.addColorStop(0.5, p.secondary); sky.addColorStop(1, p.bg); ctx.globalAlpha = 0.4; ctx.fillStyle = sky; ctx.fillRect(0, 0, s.width, s.height);
  const sunX = s.width * 0.65 + s.pointer.x * 35; const sunY = horizon * 0.65 + s.pointer.y * 15; const glow = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, 100);
  glow.addColorStop(0, p.text); glow.addColorStop(0.15, p.primary); glow.addColorStop(1, 'transparent'); ctx.globalAlpha = 0.8; ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sunX, sunY, 100, 0, TAU); ctx.fill();
  for (let layer = 0; layer < 13; layer += 1) {
    const progress = layer / 12; const baseY = horizon + progress * (s.height - horizon); ctx.globalAlpha = 0.18 + progress * 0.3; ctx.fillStyle = layer % 2 ? p.bg : palette[layer % 3]; ctx.beginPath(); ctx.moveTo(0, s.height);
    for (let x = 0; x <= s.width; x += 10) { const y = baseY + Math.sin(x * (0.012 + progress * 0.01) + s.time * (0.8 + progress) + layer) * (6 + progress * 24) * s.intensity; ctx.lineTo(x, y); }
    ctx.lineTo(s.width, s.height); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 0.35 + progress * 0.35; ctx.strokeStyle = palette[layer % 3]; ctx.lineWidth = 1; ctx.stroke();
  }
  for (let i = 0; i < 55; i += 1) { const y = horizon + hash(i * 3) * (s.height - horizon); ctx.globalAlpha = hash(i) * 0.45; ctx.fillStyle = p.text; ctx.fillRect(hash(i * 7) * s.width + Math.sin(s.time + i) * 12, y, 2 + hash(i) * 12, 1); }
};

const cloudscape: AdvancedRenderer = (ctx, s, p) => {
  const palette = colors(p); const sky = ctx.createLinearGradient(0, 0, 0, s.height); sky.addColorStop(0, p.bg); sky.addColorStop(0.55, p.secondary); sky.addColorStop(1, p.primary);
  ctx.globalAlpha = 0.42; ctx.fillStyle = sky; ctx.fillRect(0, 0, s.width, s.height);
  if (s.variant !== 2) for (let i = 0; i < 80; i += 1) { ctx.globalAlpha = hash(i) * 0.7; ctx.fillStyle = p.text; ctx.fillRect(hash(i * 3) * s.width, hash(i * 7) * s.height * 0.65, 1.2, 1.2); }
  const sun = ctx.createRadialGradient(s.width * 0.72, s.height * 0.25, 0, s.width * 0.72, s.height * 0.25, 120); sun.addColorStop(0, p.text); sun.addColorStop(0.2, p.accent); sun.addColorStop(1, 'transparent'); ctx.globalAlpha = 0.75; ctx.fillStyle = sun; ctx.beginPath(); ctx.arc(s.width * 0.72, s.height * 0.25, 120, 0, TAU); ctx.fill();
  ctx.filter = `blur(${5 + s.variant * 2}px)`;
  for (let i = 0; i < 22; i += 1) {
    const x = mod(hash(i) * s.width * 1.4 + s.time * (5 + hash(i) * 12), s.width * 1.4) - s.width * 0.2 + s.pointer.x * (i % 3) * 8; const y = (0.25 + hash(i * 3) * 0.65) * s.height + s.pointer.y * 10; const radius = 35 + hash(i * 5) * 85;
    const cloud = ctx.createRadialGradient(x, y, 0, x, y, radius); cloud.addColorStop(0, i % 3 ? p.text : palette[i % 3]); cloud.addColorStop(1, 'transparent'); ctx.globalAlpha = 0.12 + hash(i) * 0.25; ctx.fillStyle = cloud; ctx.beginPath(); ctx.arc(x, y, radius, 0, TAU); ctx.fill();
  }
};

const terrainFlyover: AdvancedRenderer = (ctx, s, p) => {
  const palette = colors(p); const rows = 19; const columns = 24; const horizon = s.height * 0.25;
  const point = (column: number, row: number) => {
    const depth = mod(row / rows + s.time * (0.045 + s.variant * 0.008), 1); const y = horizon + depth * depth * (s.height - horizon);
    const x = s.width / 2 + (column / columns - 0.5) * s.width * (0.2 + depth * 1.25) + s.pointer.x * depth * 25;
    const elevation = (Math.sin(column * 0.75 + row * 0.6 + Math.floor(s.time * 2)) * 22 + Math.cos(column * 0.32 - row * 0.8) * 28) * depth * s.intensity;
    return { x, y: y - elevation };
  };
  ctx.globalCompositeOperation = 'lighter';
  for (let row = 0; row < rows; row += 1) { ctx.globalAlpha = 0.15 + row / rows * 0.45; ctx.strokeStyle = palette[row % 3]; ctx.lineWidth = 0.7 + row / rows; ctx.beginPath(); for (let column = 0; column <= columns; column += 1) { const q = point(column, row); if (column === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y); } ctx.stroke(); }
  for (let column = 0; column <= columns; column += 1) { ctx.globalAlpha = 0.22; ctx.strokeStyle = palette[column % 3]; ctx.beginPath(); for (let row = 0; row < rows; row += 1) { const q = point(column, row); if (row === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y); } ctx.stroke(); }
};

const auroraSky: AdvancedRenderer = (ctx, s, p) => {
  const palette = colors(p); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 110; i += 1) { ctx.globalAlpha = 0.2 + hash(i) * 0.7; ctx.fillStyle = p.text; ctx.beginPath(); ctx.arc(hash(i * 3) * s.width, hash(i * 7) * s.height * 0.75, 0.5 + hash(i) * 1.2, 0, TAU); ctx.fill(); }
  for (let band = 0; band < 8; band += 1) {
    const gradient = ctx.createLinearGradient(0, 0, s.width, 0); gradient.addColorStop(0, 'transparent'); gradient.addColorStop(0.3, palette[band % 3]); gradient.addColorStop(0.7, palette[(band + 1) % 3]); gradient.addColorStop(1, 'transparent');
    ctx.strokeStyle = gradient; ctx.globalAlpha = 0.09 + hash(band) * 0.12; ctx.lineWidth = 25 + band * 7; ctx.filter = `blur(${7 + s.variant * 2}px)`; ctx.beginPath();
    for (let x = -20; x <= s.width + 20; x += 14) { const y = s.height * (0.2 + band * 0.045) + Math.sin(x * (0.006 + s.variant * 0.001) + s.time * 0.65 + band * 0.5) * 55 * s.intensity + Math.cos(x * 0.013 - s.time * 0.3) * 20; if (x === -20) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    ctx.stroke();
  }
  ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.9; ctx.fillStyle = p.bg; ctx.beginPath(); ctx.moveTo(0, s.height);
  for (let x = 0; x <= s.width; x += 30) ctx.lineTo(x, s.height * 0.82 - hash(x * 0.2) * s.height * 0.16); ctx.lineTo(s.width, s.height); ctx.closePath(); ctx.fill();
};

export const advancedRenderers: Record<string, AdvancedRenderer> = {
  metaballs, refraction, holographic, stainedGlass, lightVeils,
  dotGlobe, voxelCube, neuralNetwork, physicsDrop, sparkTrails,
  kineticRing, cutoutType, asciiType, waveType, glitchType,
  reactionDiffusion, curlNoise, moire, circuitBoard, crystalGrowth,
  tunnelRush, oceanWaves, cloudscape, terrainFlyover, auroraSky,
};
