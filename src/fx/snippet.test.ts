import { describe, expect, it } from 'vitest';
import { fxCatalog, fxPalettes } from './catalog';
import { createFxSnippet } from './snippet';

describe('FX preset snippets', () => {
  it('copies the selected effect, palette and live controls into runnable TSX', () => {
    const effect = fxCatalog[124];
    const snippet = createFxSnippet(effect, fxPalettes[2], { speed: 1.3, intensity: 0.8, density: 1.5 });
    expect(effect.name).toBe('Voxel Cube');
    expect(snippet).toContain('export function VoxelCubePreset()');
    expect(snippet).toContain('"id": "voxelCube-voxel-cube"');
    expect(snippet).toContain('"family": "voxelCube"');
    expect(snippet).toContain(fxPalettes[2].primary);
    expect(snippet).toContain('speed={1.3}');
    expect(snippet).toContain('intensity={0.8}');
    expect(snippet).toContain('density={1.5}');
    expect(snippet).toContain('<FxCanvas');
    expect(snippet).toContain('<MotionProvider>');
  });
});
