export const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));

export const lerp = (from: number, to: number, progress: number) =>
  from + (to - from) * progress;

export const mapRange = (
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number,
) => outMin + ((clamp(value, inMin, inMax) - inMin) / (inMax - inMin)) * (outMax - outMin);

export const easeOutExpo = (value: number) =>
  value >= 1 ? 1 : 1 - 2 ** (-10 * clamp(value));
