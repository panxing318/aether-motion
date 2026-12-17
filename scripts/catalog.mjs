import { createServer } from 'vite';
import { writeFile } from 'node:fs/promises';

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const { scenes } = await server.ssrLoadModule('/src/studio/project.ts');
  const { gpuScenes } = await server.ssrLoadModule('/src/art/gpu.ts');
  const { canvasWorks } = await server.ssrLoadModule('/src/works/index.ts');
  const added = new Set(canvasWorks.map((s) => s.id));
  const files = {
    Mechanics: 'mechanics',
    Typography: 'lettering',
    Particles: 'clouds',
    Models: 'quant',
    'Agent UI': 'agents',
  };
  const home = 'https://panxing318.github.io/aether-motion/';
  const source = 'https://github.com/panxing318/aether-motion/blob/main/src/';
  const manifest = scenes.map((s) => {
    const gpu = gpuScenes.includes(s.id);
    let file = 'art/ink';
    if (added.has(s.id)) file = 'works/' + files[s.kind];
    if (gpu) file = s.kind === 'Sculpture' ? 'works/forms' : 'works/light';
    if (['prism-fold', 'golden-hour'].includes(s.id)) file = 'art/surface';
    if (['eclipse', 'silk-ridge'].includes(s.id)) file = 'art/atmosphere';
    if (s.id === 'solar-weave') file = 'studio/draw';
    return {
      ...s,
      renderer: gpu ? 'WebGL 2' : 'Canvas 2D',
      preview: home + 'art/' + s.id + '.jpg',
      studio: home + '#studio?id=' + s.id,
      source: source + file + '.ts',
    };
  });
  await writeFile('public/scenes.json', JSON.stringify(manifest, null, 2) + '\n');
  const lines = [
    '# Scene index',
    '',
    'Open a title in Studio or follow its renderer link to the source. Use the ID with the CLI or `projectFor`. [JSON manifest](' +
      home +
      'scenes.json) · [Setup](../README.md#run-locally)',
    '',
    '| Preview | Work | ID | Renderer | Technique |',
    '| --- | --- | --- | --- | --- |',
  ];
  for (const s of manifest)
    lines.push(
      `| [<img width="130" alt="" src="../public/art/${s.id}.jpg">](${s.studio}) | [${s.name}](${s.studio}) | \`${s.id}\` | [${s.renderer}](${s.source}) | ${s.note} |`,
    );
  await writeFile('docs/catalog.md', lines.join('\n') + '\n');
} finally {
  await server.close();
}
