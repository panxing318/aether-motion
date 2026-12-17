import { forms, surfaceBody, material } from '../works/forms';
import { light } from '../works/light';
import { atmosphere, plane } from '../art/atmosphere';

const modules = import.meta.glob<string>(
  ['../works/*.ts', '!../works/*.test.ts', '../art/*.ts', './draw.ts'],
  { query: '?raw', import: 'default', eager: true },
);
export function sceneCode(id: string) {
  if (forms.some((s) => s[0] === id)) return surfaceBody(id).vertex + '\n\n' + material;
  const effect = light.find((s) => s[0] === id);
  if (effect) return plane + '\n\n' + atmosphere(effect[4]);
  const file = Object.keys(modules).find(
    (key) => key.startsWith('../works/') && new RegExp('id:\\s*[\'"]' + id + '[\'"]').test(modules[key]),
  );
  if (file) {
    const raw = modules[file];
    const block = raw.match(new RegExp('\\{\\s*id:\\s*[\'"]' + id + '[\'"][\\s\\S]*?\\n  \\},'))?.[0];
    // Keep the module's helpers and the selected entry for a checkout-ready example.
    const start = raw.indexOf('[\n  {', raw.indexOf(': Work[] ='));
    const end = raw.indexOf('\n];', start);
    const excerpt =
      block && start >= 0 && end > start ? raw.slice(0, start) + '[\n  ' + block + raw.slice(end) : raw;
    return '// ' + file + '\n' + excerpt;
  }
  if (id === 'prism-fold' || id === 'golden-hour') return modules['../art/surface.ts'];
  if (id === 'eclipse' || id === 'silk-ridge') return modules['../art/atmosphere.ts'];
  return modules[id === 'solar-weave' ? './draw.ts' : '../art/ink.ts'];
}
