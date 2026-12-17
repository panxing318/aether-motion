import { describe, expect, it } from 'vitest';
import { fxCatalog, fxCategories } from './catalog';
import { renderers } from './renderers';

describe('FX200 catalog', () => {
  it('contains 200 uniquely identified and numbered effects', () => {
    expect(fxCatalog).toHaveLength(200);
    expect(new Set(fxCatalog.map((effect) => effect.id)).size).toBe(200);
    expect(new Set(fxCatalog.map((effect) => effect.name)).size).toBe(200);
    expect(fxCatalog.map((effect) => effect.number)).toEqual(Array.from({ length: 200 }, (_, index) => index + 1));
  });

  it('keeps all 20 source ideas and expands every category to 40 effects', () => {
    expect(fxCatalog.filter((effect) => effect.sourceIdea)).toHaveLength(20);
    for (const category of fxCategories) {
      expect(fxCatalog.filter((effect) => effect.category === category)).toHaveLength(40);
    }
  });

  it('has four implemented variants for every renderer', () => {
    for (const effect of fxCatalog) {
      expect(renderers[effect.family]).toBeTypeOf('function');
      expect(effect.variant).toBeGreaterThanOrEqual(0);
      expect(effect.variant).toBeLessThan(4);
    }
    expect(Object.keys(renderers)).toHaveLength(50);
  });
});
