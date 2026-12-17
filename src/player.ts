import { drawFrame } from './studio/draw';
import { supportsScene } from './art/gpu';
import type { Project } from './studio/project';

const project: Project = JSON.parse(document.getElementById('settings')!.textContent!);
const canvas = document.querySelector('canvas')!;
const ctx = canvas.getContext('2d', { alpha: false })!;
const button = document.querySelector('button')!;
const aspect = [16 / 9, 1, 9 / 16][project.format];
let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
let elapsed = 0,
  last = 0,
  frame = 0;
function paint(now: number) {
  if (last && playing && !document.hidden) elapsed = (elapsed + (now - last) / 1000) % project.duration;
  last = now;
  drawFrame(ctx, project, elapsed);
  if (playing && !document.hidden) frame = requestAnimationFrame(paint);
}
function restart() {
  cancelAnimationFrame(frame);
  last = 0;
  button.textContent = playing ? 'Pause' : 'Play';
  paint(performance.now());
}
function resize() {
  const w = Math.min(innerWidth, innerHeight * aspect);
  canvas.style.width = w + 'px';
  canvas.style.height = w / aspect + 'px';
  canvas.width = Math.round(Math.min(1920, 1920 * aspect, w * Math.min(devicePixelRatio, 2)));
  canvas.height = Math.round(canvas.width / aspect);
  restart();
}
if (supportsScene(project.id)) {
  button.onclick = () => {
    playing = !playing;
    restart();
  };
  document.addEventListener('visibilitychange', restart);
  window.addEventListener('resize', resize);
  resize();
} else {
  button.disabled = true;
  button.textContent = 'This artwork needs WebGL 2';
}
