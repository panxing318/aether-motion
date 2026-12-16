export type ParticleShape = 'orb' | 'torus' | 'galaxy';

const TAU = Math.PI * 2;

/** Deterministic point clouds keep renders and tests reproducible. */
export function createParticlePositions(count: number, shape: ParticleShape): Float32Array {
  const safeCount = Math.max(1, Math.floor(count));
  const positions = new Float32Array(safeCount * 3);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < safeCount; i += 1) {
    const offset = i * 3;
    const seed = ((i * 16807) % 2147483647) / 2147483647;
    const angle = i * goldenAngle;

    if (shape === 'torus') {
      const tubeAngle = seed * TAU;
      const radius = 1.28 + 0.48 * Math.cos(tubeAngle);
      positions[offset] = radius * Math.cos(angle);
      positions[offset + 1] = 0.48 * Math.sin(tubeAngle);
      positions[offset + 2] = radius * Math.sin(angle);
    } else if (shape === 'galaxy') {
      const arm = i % 3;
      const radius = 0.12 + 2.05 * Math.sqrt(seed);
      const spin = radius * 2.25 + (arm * TAU) / 3;
      const jitter = Math.sin(i * 12.9898) * 0.12;
      positions[offset] = Math.cos(spin) * radius + jitter;
      positions[offset + 1] = Math.sin(i * 4.137) * 0.22 * (1 - radius / 2.4);
      positions[offset + 2] = Math.sin(spin) * radius + jitter;
    } else {
      const y = 1 - (2 * i) / Math.max(1, safeCount - 1);
      const ringRadius = Math.sqrt(Math.max(0, 1 - y * y));
      const breathingRadius = 1.58 + 0.1 * Math.sin(seed * TAU);
      positions[offset] = Math.cos(angle) * ringRadius * breathingRadius;
      positions[offset + 1] = y * breathingRadius;
      positions[offset + 2] = Math.sin(angle) * ringRadius * breathingRadius;
    }
  }

  return positions;
}
