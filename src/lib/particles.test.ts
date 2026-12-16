import { describe, expect, it } from 'vitest';
import { createParticlePositions } from './particles';
import { clamp, easeOutExpo, lerp, mapRange } from './math';

describe('motion math', () => {
  it('clamps and interpolates values', () => {
    expect(clamp(4)).toBe(1);
    expect(clamp(-1)).toBe(0);
    expect(lerp(10, 20, 0.25)).toBe(12.5);
    expect(mapRange(5, 0, 10, 0, 100)).toBe(50);
    expect(easeOutExpo(1)).toBe(1);
  });
});

describe('particle geometry', () => {
  it.each(['orb', 'torus', 'galaxy'] as const)('creates a finite %s point cloud', (shape) => {
    const positions = createParticlePositions(128, shape);
    expect(positions).toHaveLength(128 * 3);
    expect(Array.from(positions).every(Number.isFinite)).toBe(true);
  });

  it('is deterministic and handles unsafe counts', () => {
    expect(createParticlePositions(16, 'orb')).toEqual(createParticlePositions(16, 'orb'));
    expect(createParticlePositions(0, 'orb')).toHaveLength(3);
    expect(createParticlePositions(10.8, 'galaxy')).toHaveLength(30);
  });
});
