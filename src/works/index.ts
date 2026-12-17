import { clouds } from './clouds';
import { forms } from './forms';
import { light } from './light';
import { mechanics } from './mechanics';
import { agents } from './agents';
import { lettering } from './lettering';
import { quant } from './quant';
import type { Work } from './kit';

export const canvasWorks = [...clouds, ...mechanics, ...agents, ...lettering, ...quant];
export const byId = new Map(canvasWorks.map((w) => [w.id, w]));
export const studies: Omit<Work, 'render'>[] = [
  ...forms.map(([id, name, palette, note]) => ({ id, name, palette, note, kind: 'Sculpture' })),
  ...light.map(([id, name, palette, note]) => ({ id, name, palette, note, kind: 'Light' })),
  ...canvasWorks.map(({ id, name, palette, note, kind }) => ({ id, name, palette, note, kind })),
];
