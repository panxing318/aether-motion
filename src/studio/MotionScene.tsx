import { useEffect, useRef } from 'react';
import { useMotionControl } from '../components/ui/MotionProvider';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { drawFrame } from './draw';
import { formats, scenes, type Project } from './project';

export interface MotionSceneProps {
  project: Project;
  className?: string;
  playing?: boolean;
  time?: number;
  onTime?: (seconds: number) => void;
  onMove?: (x: number, y: number) => void;
  interactive?: boolean;
}

export function MotionScene({
  project,
  className,
  playing,
  time,
  onTime,
  onMove,
  interactive = true,
}: MotionSceneProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { paused } = useMotionControl();
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const running = !paused && (playing ?? !reduced);
  const elapsed = useRef(0);
  const callback = useRef(onTime);
  callback.current = onTime;
  const pointer = useRef({ x: 0, y: 0 });
  const last = useRef(project.id);
  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext('2d', { alpha: false });
    if (!ctx) return;
    if (!interactive || !running) pointer.current = { x: 0, y: 0 };
    if (last.current !== project.id) {
      elapsed.current = 0;
      last.current = project.id;
    }
    if (time !== undefined) elapsed.current = time;
    elapsed.current = Math.min(elapsed.current, project.duration);
    let visible = false,
      frame = 0,
      prev = 0,
      report = 0;
    const draw = () =>
      drawFrame(ctx, project, elapsed.current, interactive && running ? pointer.current : undefined);
    function animate(now: number) {
      if (prev && now - prev < 1000 / 35) {
        frame = requestAnimationFrame(animate);
        return;
      }
      if (prev) elapsed.current = (elapsed.current + Math.min(0.2, (now - prev) / 1000)) % project.duration;
      prev = now;
      draw();
      if (now - report > 60) {
        callback.current?.(elapsed.current);
        report = now;
      }
      frame = requestAnimationFrame(animate);
    }
    function sync() {
      cancelAnimationFrame(frame);
      prev = 0;
      if (visible && running && !document.hidden) frame = requestAnimationFrame(animate);
    }
    const ro = new ResizeObserver(() => {
      const dpr = Math.min(2, window.devicePixelRatio, 1920 / Math.max(el.clientWidth, el.clientHeight, 1));
      el.width = Math.max(1, Math.round(el.clientWidth * dpr));
      el.height = Math.max(1, Math.round(el.clientHeight * dpr));
      draw();
    });
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    ro.observe(el);
    io.observe(el);
    document.addEventListener('visibilitychange', sync);
    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [running, project, time, interactive]);
  return (
    <canvas
      className={className}
      ref={canvas}
      aria-label={scenes.find((s) => s.id === project.id)?.name}
      style={{
        display: 'block',
        width: '100%',
        aspectRatio: formats[project.format].replace(':', '/'),
        touchAction: onMove ? 'none' : 'auto',
      }}
      onPointerDown={(e) => {
        if (onMove) e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerLeave={() => {
        pointer.current = { x: 0, y: 0 };
      }}
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        const x = Math.min(1, Math.max(0, (e.clientX - box.left) / box.width));
        const y = Math.min(1, Math.max(0, (e.clientY - box.top) / box.height));
        if (onMove && e.currentTarget.hasPointerCapture(e.pointerId)) onMove(+x.toFixed(3), +y.toFixed(3));
        else if (interactive && !reduced) pointer.current = { x: x * 2 - 1, y: 1 - y * 2 };
      }}
    />
  );
}
