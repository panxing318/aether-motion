import type { Project } from '../studio/project';
import type { FxPalette } from '../art/palettes';

export const tau = Math.PI * 2;
export const clamp = (v: number) => Math.max(0, Math.min(1, v));
export const fract = (v: number) => v - Math.floor(v);
export const random = (seed: number) => fract(Math.sin(456.17 * seed + 1.33) * 35688.32);
export const ease = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));
export const beat = (v: number) => 0.5 - 0.5 * Math.cos(tau * v);
export type Point = [number, number];
export type Context = CanvasRenderingContext2D;
export type Frame = ReturnType<typeof frame>;
export type Work = {
  id: string;
  name: string;
  note: string;
  kind: string;
  palette: number;
  render: (f: Frame) => void;
};
export function frame(c: Context, p: Project, t: number, pal: FxPalette) {
  const { primary: a, secondary: b, accent: d, text: w, bg } = pal;
  const fade = (color: string, k: number) =>
    color.slice(0, 7) +
    Math.round(clamp(k) * 255)
      .toString(16)
      .padStart(2, '0');
  const path = (pts: Point[], color: string, width = 2, fill = false) => {
    if (!pts.length) return;
    c.beginPath();
    for (const [x, y] of pts) c.lineTo(x, y);
    if (fill) {
      c.fillStyle = color;
      c.fill();
    } else {
      c.lineWidth = width;
      c.strokeStyle = color;
      c.stroke();
    }
  };
  const line = (x: number, y: number, X: number, Y: number, color = w, width = 2) =>
    path(
      [
        [x, y],
        [X, Y],
      ],
      color,
      width,
    );
  const dot = (x: number, y: number, r: number, color = w, stroke = 0) => {
    c.beginPath();
    c.arc(x, y, Math.max(0.01, r), 0, tau);
    if (stroke) {
      c.strokeStyle = color;
      c.lineWidth = stroke;
      c.stroke();
    } else {
      c.fillStyle = color;
      c.fill();
    }
  };
  const glow = (x: number, y: number, r: number, color = a, k = 0.5) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, fade(color, k));
    g.addColorStop(0.35, fade(color, k * 0.32));
    g.addColorStop(1, fade(color, 0));
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  };
  const box = (x: number, y: number, l: number, h: number, r: number, color: string, stroke = 0) => {
    c.beginPath();
    c.roundRect(x, y, l, h, r);
    if (stroke) {
      c.strokeStyle = color;
      c.lineWidth = stroke;
      c.stroke();
    } else {
      c.fillStyle = color;
      c.fill();
    }
  };
  const text = (
    s: string,
    x: number,
    y: number,
    size: number,
    color = w,
    align: CanvasTextAlign = 'center',
    weight = 600,
    font = 'Arial',
    max = 940,
  ) => {
    c.font = weight + ' ' + size + 'px ' + font;
    c.fillStyle = color;
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.fillText(s, x, y, max);
  };
  const polar = (r: number, u: number, x = 0, y = 0): Point => [x + r * Math.cos(u), y + r * Math.sin(u)];
  const trace = (n: number, fn: (v: number, i: number) => Point) =>
    Array.from({ length: n + 1 }, (_, i) => fn(i / n, i));
  const wash = (color: string) => {
    c.fillStyle = color;
    c.fillRect(-2400, -2400, 4800, 4800);
  };
  return {
    c,
    p,
    t,
    u: fract(t / tau),
    amount: p.intensity,
    count: p.density,
    a,
    b,
    d,
    w,
    bg,
    fade,
    path,
    line,
    dot,
    glow,
    box,
    text,
    polar,
    trace,
    wash,
  };
}
