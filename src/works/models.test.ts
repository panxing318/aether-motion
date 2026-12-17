import { expect, it } from 'vitest';
import * as m from './models';
import { drawAgentTrace } from './trace';
import { sampleTrace } from './agents';
it('selects the largest losses without mutating input', () => {
  const xs = [1, 5, 4, 3];
  expect(m.tailMean(xs, 0.5)).toBe(4.5);
  expect(xs[0]).toBe(1);
  expect(() => m.tailMean([], 1)).toThrow(RangeError);
});
it('updates variance from shocks and prior variance', () => {
  const v = m.garch([2, 0], 0.5, 0.25, 0.25);
  expect(v).toEqual([1.75, 0.9375]);
});
it('normalizes evidence after transition', () => {
  const p = m.forward(
    [1, 0],
    [
      [0.6, 0.4],
      [0, 1],
    ],
    [1, 0.5],
  );
  expect(p[0]).toBeCloseTo(0.75);
  expect(p[1]).toBeCloseTo(0.25);
  expect(() => m.forward([1], [[1]], [0])).toThrow(RangeError);
});
it('uses only past arrivals', () => expect(m.hawkes(1, [0, 1, 2], 1, 2, Math.log(2))).toBeCloseTo(2));
it('weights observations by precision', () => expect(m.normalUpdate(1, 2, 7, 1).mean).toBe(5));
it('propagates the previous estimate', () => expect(m.kalman([2, 2], 0, 1)[1]).toBeCloseTo(4 / 3));
it('maps net order flow to linear impact', () => expect(m.impact(4, -1, 0.5)).toBe(1.5));
it('nets opposing queue changes', () => expect(m.imbalance(7, -3)).toBe(10));
it('shifts a long position below mid', () => expect(m.reservation(10, 1, 0.5, 2, 1)).toBe(8));
it('handles zero urgency and terminal inventory', () => {
  expect(m.remaining(0.3, 0)).toBeCloseTo(0.7);
  expect(m.remaining(1, 3)).toBe(0);
  expect(m.remaining(0, 3)).toBe(1);
});
it('rejects invalid spans before touching canvas', () => {
  for (const span of [
    { ...sampleTrace[0], end: 0 },
    { ...sampleTrace[0], lane: 16 },
    { ...sampleTrace[0], start: NaN },
  ]) {
    expect(() => drawAgentTrace({} as CanvasRenderingContext2D, [span], 0)).toThrow(RangeError);
  }
});
