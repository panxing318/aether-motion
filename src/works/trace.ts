import { fxPalettes } from '../art/palettes';
import { projectFor } from '../studio/project';
import { drawTrace, type TraceSpan } from './agents';
import { frame } from './kit';

/** Paint one frame. Timestamps are relative to zero and use the same units as now. */
export function drawAgentTrace(
  c: CanvasRenderingContext2D,
  spans: readonly TraceSpan[],
  now: number,
  palette = 0,
) {
  if (!Number.isFinite(now) || !Number.isInteger(palette) || !fxPalettes[palette])
    throw new RangeError('Invalid time or palette');
  if (
    !spans.length ||
    spans.length > 1024 ||
    spans.some(
      (s) =>
        !Number.isFinite(s.start) ||
        !Number.isFinite(s.end) ||
        s.start < 0 ||
        s.end <= s.start ||
        !Number.isInteger(s.lane) ||
        s.lane < 0 ||
        s.lane >= 16,
    )
  )
    throw new RangeError('Use 1–1024 spans with 0 ≤ start < end and integer lanes 0–15');
  const { width, height } = c.canvas,
    scale = Math.min(width, height) / 1080,
    pal = fxPalettes[palette];
  c.save();
  try {
    c.resetTransform();
    c.fillStyle = pal.bg;
    c.fillRect(0, 0, width, height);
    c.setTransform(scale, 0, 0, scale, width / 2, height / 2);
    drawTrace(frame(c, { ...projectFor('trace'), palette }, 0, pal), spans, now);
  } finally {
    c.restore();
  }
}
