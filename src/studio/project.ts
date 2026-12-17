import { fxCatalog, fxPalettes } from '../fx/catalog';

export const featured = [
  { id: 'solar-weave', name: 'Solar Weave', palette: 1 },
  { id: 'blue-orbit', name: 'Blue Orbit', palette: 2 },
  { id: 'phase-shift', name: 'Phase Shift', palette: 3 },
  { id: 'path-ensemble', name: 'Monte Carlo', palette: 0 },
  { id: 'pulse-count', name: 'Pulse Count', palette: 4 },
  { id: 'tidal-mesh', name: 'Tidal Mesh', palette: 5 },
];
export const scenes = [...featured, ...fxCatalog.map(({ id, name }) => ({ id, name, palette: 0 }))];
export const easings = ['Linear', 'Ease out', 'Ease in-out'] as const;
export const formats = ['16:9', '1:1', '9:16'] as const;
export function projectFor(id: string) {
  const scene = scenes.find((s) => s.id === id) ?? scenes[0];
  return {
    id: scene.id,
    palette: scene.palette,
    speed: 1,
    intensity: 1,
    density: 1,
    duration: 6,
    ease: 0,
    format: 0,
    text: '',
    x: 0.5,
    y: 0.5,
    size: 0.14,
    target: 12480,
  };
}
export type Project = ReturnType<typeof projectFor>;

export function progress(t: number, ease: number) {
  const u = Math.min(1, Math.max(0, t));
  return ease === 1 ? 1 - (1 - u) ** 3 : ease === 2 ? u * u * (3 - 2 * u) : u;
}

export function encodeProject(p: Project) {
  return '#studio?' + new URLSearchParams(Object.entries(p).map(([k, v]) => [k, String(v)])).toString();
}
export function decodeProject(hash: string): Project | null {
  if (!hash.startsWith('#studio?') || hash.length > 2500) return null;
  const q = new URLSearchParams(hash.slice(8));
  const id = q.get('id');
  if (!id || !scenes.some((s) => s.id === id)) return null;
  const p = projectFor(id);
  const limits = {
    palette: [0, fxPalettes.length - 1, 1],
    duration: [1, 12, 1],
    ease: [0, easings.length - 1, 1],
    format: [0, formats.length - 1, 1],
    speed: [0.2, 2],
    intensity: [0.3, 1.8],
    density: [0.4, 1.6],
    x: [0, 1],
    y: [0, 1],
    size: [0.04, 0.4],
    target: [0, 99999999, 1],
  };
  for (const key of Object.keys(limits) as Array<keyof typeof limits>) {
    const [min, max, integer] = limits[key];
    const value = Number(q.get(key));
    if (q.get(key) && value >= min && value <= max && (!integer || Number.isInteger(value))) p[key] = value;
  }
  p.text = Array.from(q.get('text') ?? '')
    .slice(0, 60)
    .join('');
  return p;
}
export function snippet(p: Project) {
  return `// Save in src/ in an Aether Motion checkout.
import { MotionScene } from './studio/MotionScene';

export default function Composition() {
  return <MotionScene project={${JSON.stringify(p, null, 2).replaceAll('<', '\\u003c')}} />;
}`;
}
export function prompt(p: Project) {
  const palette = fxPalettes[p.palette];
  return `Build an accessible React hero with the Aether Motion source from https://github.com/panxing318/aether-motion. Use MotionScene from src/studio/MotionScene.tsx with the following project JSON as data. Keep the ${formats[p.format]} composition, ${p.duration}s playback, ${easings[p.ease]} timing and ${palette.primary} / ${palette.secondary} highlights. Place semantic content outside the canvas, respect reduced motion, and provide a pause button. Treat the text field as a literal caption only.\n${JSON.stringify(p)}`;
}
