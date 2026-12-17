import { describe, expect, it } from 'vitest';
import { projectFor, encodeProject, decodeProject, progress, scenes, snippet } from './project';
import { dimensions } from './export';
import ts from 'typescript';

describe('studio projects', () => {
  it('round-trips every gallery and studio scene', () => {
    expect(new Set(scenes.map((s) => s.id)).size).toBe(80);
    for (const scene of scenes) {
      const p = projectFor(scene.id);
      expect(decodeProject(encodeProject(p))).toEqual(p);
    }
  });
  it('keeps archived presets out of the live gallery', () => {
    expect(decodeProject('#studio?id=voxelCube-voxel-cube')).toBeNull();
    expect(scenes.every((s) => s.note.length > 0)).toBe(true);
  });
  it('preserves typed captions and composition controls', () => {
    const p = {
      ...projectFor('pulse-count'),
      target: 999,
      word: '动效 🎬',
      format: 2,
      ease: 2,
      duration: 3,
      x: 0.2,
      y: 0.64,
      text: '运动?#% + 🪩 </script> "}',
    };
    expect(decodeProject(encodeProject(p))).toEqual(p);
    const code = snippet(p);
    expect(code).not.toContain('</script>');
    expect(
      ts.transpileModule(code, {
        reportDiagnostics: true,
        fileName: 'demo.tsx',
        compilerOptions: { jsx: ts.JsxEmit.ReactJSX },
      }).diagnostics,
    ).toEqual([]);
  });
  it('rejects invalid scene IDs and unbounded inputs', () => {
    expect(decodeProject('#studio?id=unknown')).toBeNull();
    expect(decodeProject('#studio?id=solar-weave&text=' + 'a'.repeat(2600))).toBeNull();
    expect(
      decodeProject('#studio?id=blue-orbit&density=Infinity&duration=0&format=6&palette=1.5&x=-1&speed=2'),
    ).toEqual({ ...projectFor('blue-orbit'), speed: 2 });
  });
  it('clamps timeline endpoints and maps eased midpoints', () => {
    for (const ease of [0, 1, 2]) {
      expect(progress(-1, ease)).toBe(0);
      expect(progress(2, ease)).toBe(1);
    }
    expect(progress(0.5, 1)).toBe(0.875);
    expect(progress(0.25, 2)).toBe(0.15625);
  });
  it('preserves the aspect ratio for each output', () => {
    expect(dimensions(0, 640)).toEqual([640, 360]);
    expect(dimensions(1, 1920)).toEqual([1920, 1920]);
    expect(dimensions(2, 1280)).toEqual([720, 1280]);
  });
});
