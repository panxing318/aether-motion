import { useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';
import type { FxDefinition, FxPalette } from '../../fx/catalog';
import { prepareFxCanvas, renderers } from '../../fx/renderers';
import { useMotionControl } from '../ui/MotionProvider';

interface FxCanvasProps {
  effect: FxDefinition;
  palette: FxPalette;
  speed?: number;
  intensity?: number;
  density?: number;
  playing?: boolean;
  thumbnail?: boolean;
  className?: string;
}

export function FxCanvas({
  effect,
  palette,
  speed = 1,
  intensity = 1,
  density = 1,
  playing = true,
  thumbnail = false,
  className = '',
}: FxCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const effectRef = useRef(effect);
  const drawOnceRef = useRef<(() => void) | null>(null);
  const reduceMotion = useReducedMotion();
  const { paused } = useMotionControl();
  const settingsRef = useRef({ speed, intensity, density, palette, playing: true });
  effectRef.current = effect;
  settingsRef.current = { speed, intensity, density, palette, playing: playing && !paused && !reduceMotion };

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let frame = 0;
    let visible = !thumbnail;
    let elapsed = effectRef.current.number * 0.17;
    let lastTime = performance.now();
    let lastPaint = 0;
    let disposed = false;

    const resize = () => {
      const bounds = host.getBoundingClientRect();
      const dpr = thumbnail ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.max(1, Math.round(bounds.width * dpr));
      const height = Math.max(1, Math.round(bounds.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      return dpr;
    };

    const draw = (now: number) => {
      if (disposed) return;
      const settings = settingsRef.current;
      const delta = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      if (settings.playing) elapsed += delta * settings.speed;
      const dpr = resize();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const width = canvas.width / dpr;
      const height = canvas.height / dpr;
      const current = effectRef.current;
      prepareFxCanvas(ctx, width, height, settings.palette);
      renderers[current.family](ctx, {
        variant: current.variant,
        time: elapsed,
        width,
        height,
        pointer: pointerRef.current,
        intensity: settings.intensity,
        density: settings.density,
        thumbnail,
      }, settings.palette);
    };

    const animate = (now: number) => {
      const interval = 1000 / (thumbnail ? 24 : 60);
      if (now - lastPaint >= interval) {
        draw(now);
        lastPaint = now;
      }
      if (visible && settingsRef.current.playing && !disposed) frame = requestAnimationFrame(animate);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      lastTime = performance.now();
      draw(lastTime);
      if (visible && settingsRef.current.playing && !disposed) {
        lastPaint = 0;
        frame = requestAnimationFrame(animate);
      }
    };
    drawOnceRef.current = start;

    const pointerRef = { current: { x: 0, y: 0 } };
    const onPointerMove = (event: PointerEvent) => {
      if (thumbnail) return;
      const bounds = host.getBoundingClientRect();
      pointerRef.current.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
      pointerRef.current.y = -(((event.clientY - bounds.top) / bounds.height) * 2 - 1);
    };
    const onPointerLeave = () => { pointerRef.current = { x: 0, y: 0 }; };
    host.addEventListener('pointermove', onPointerMove, { passive: true });
    host.addEventListener('pointerleave', onPointerLeave, { passive: true });

    const resizeObserver = new ResizeObserver(start);
    resizeObserver.observe(host);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start(); else cancelAnimationFrame(frame);
    }, { rootMargin: thumbnail ? '100px' : '0px' });
    intersectionObserver.observe(host);
    start();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      host.removeEventListener('pointermove', onPointerMove);
      host.removeEventListener('pointerleave', onPointerLeave);
      drawOnceRef.current = null;
    };
  }, [thumbnail]);

  useEffect(() => {
    drawOnceRef.current?.();
  }, [effect, palette, speed, intensity, density, playing, paused, reduceMotion]);

  return (
    <div ref={hostRef} className={`fx-canvas ${className}`} role="img" aria-label={`${effect.name} generative effect`}>
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  );
}
