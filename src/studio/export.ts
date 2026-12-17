import { standalone } from './standalone';
import { drawFrame } from './draw';
import type { Project } from './project';

export type Output = 'HTML' | 'PNG' | 'GIF' | 'Video';
export function dimensions(format: number, long: number) {
  const short = Math.round((long * 9) / 16);
  return format === 0 ? [long, short] : format === 1 ? [long, long] : [short, long];
}
async function record(
  canvas: HTMLCanvasElement,
  draw: (t: number) => void,
  duration: number,
  signal: AbortSignal,
) {
  const mimeType = ['video/mp4;codecs=avc1.42001f', 'video/webm;codecs=vp9', 'video/webm'].find((type) =>
    MediaRecorder.isTypeSupported(type),
  );
  if (!mimeType) throw Error('No video encoder');
  const stream = canvas.captureStream(30);
  try {
    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 6000000 });
    const chunks: Blob[] = [];
    return await new Promise<Blob>((resolve, reject) => {
      let frame = 0;
      const stop = () => {
        cancelAnimationFrame(frame);
        if (recorder.state !== 'inactive') recorder.stop();
      };
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onerror = () => {
        stop();
        reject(Error('Recording failed'));
      };
      recorder.onstop = () => {
        signal.removeEventListener('abort', stop);
        resolve(new Blob(chunks, { type: mimeType.split(';')[0] }));
      };
      signal.addEventListener('abort', stop, { once: true });
      recorder.start();
      const start = performance.now();
      function tick() {
        const time = (performance.now() - start) / 1000;
        if (time >= duration) {
          stop();
          return;
        }
        try {
          draw(time);
          frame = requestAnimationFrame(tick);
        } catch (error) {
          stop();
          reject(error);
        }
      }
      tick();
    });
  } finally {
    stream.getTracks().forEach((track) => track.stop());
  }
}

export async function renderFile(
  project: Project,
  kind: Output,
  time: number,
  signal: AbortSignal,
  report: (n: number) => void,
) {
  if (kind === 'HTML') {
    const result = await fetch(import.meta.env.BASE_URL + 'player.js', { signal });
    if (!result.ok) throw Error('Player unavailable');
    return new Blob([standalone(project, await result.text())], { type: 'text/html' });
  }
  const canvas = document.createElement('canvas');
  const [w, h] = dimensions(project.format, kind === 'GIF' ? 640 : kind === 'PNG' ? 1920 : 1280);
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { alpha: false, willReadFrequently: kind === 'GIF' })!;
  if (kind === 'PNG') {
    drawFrame(ctx, project, time);
    return new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(Error('PNG failed')))),
    );
  }
  if (kind === 'Video') {
    return record(
      canvas,
      (t) => {
        drawFrame(ctx, project, t);
        report(Math.floor((t / project.duration) * 100));
      },
      project.duration,
      signal,
    );
  }
  const { GIFEncoder, quantize, applyPalette } = await import('gifenc');
  const gif = GIFEncoder();
  const frames = project.duration * 15;
  for (let i = 0; i < frames; i++) {
    signal.throwIfAborted();
    drawFrame(ctx, project, i / 15);
    const pixels = ctx.getImageData(0, 0, w, h).data;
    const palette = quantize(pixels, 256);
    const delay = (Math.round(((i + 1) * 100) / 15) - Math.round((i * 100) / 15)) * 10;
    gif.writeFrame(applyPalette(pixels, palette), w, h, { palette, delay });
    report(Math.round(((i + 1) * 100) / frames));
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  gif.finish();
  return new Blob([gif.bytes()], { type: 'image/gif' });
}

export function download(blob: Blob, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name + '.' + blob.type.split('/')[1];
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
