import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from 'vite';
const examples = {
  torus: ['Aether Motion', 'Animated covers for GitHub', 'OPEN SOURCE   /   MIT'],
  summit: ['Basecamp', 'An offline guide to the trails', 'FIELD NOTES   /   VOL. 04', 'Serif'],
  mosaic: ['Shape Kit', 'Components for playful interfaces', 'DESIGN SYSTEM'],
  turbine: ['Vector', 'A compact inference engine', 'RUST   /   CLI', 'Mono'],
  stack: ['Datacore', 'One query across your stack', 'DEVELOPER TOOLS'],
  tide: ['潮汐', '让每一行代码都有自己的节奏', '开源项目   /   前端', 'Serif'],
  bloom: ['Flora', 'Generative botanical studies', 'CREATIVE CODING', 'Serif'],
  sundown: ['Night Drive', 'A small radio for the open road', 'SYNTH   /   LIVE'],
  contour: ['Traverse', 'Terrain in a single binary', 'MAPS   /   GO', 'Mono'],
  signal: ['Amplitude', 'Explore sound in your browser', 'AUDIO   /   DSP', 'Serif'],
  eclipse: ['Orbit', 'Local-first satellite tracking', 'TELEMETRY'],
  prism: ['Spectrum', 'A shader workbench for the web', 'GRAPHICS   /   WEBGL'],
};
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const { designs, renderCover, coverHash } = await server.ssrLoadModule('/src/covers/core.ts');
  await mkdir('docs/covers', { recursive: true });
  const lines = [
    '# Animated SVG covers',
    '',
    'Click a cover to edit it. Each example is a self-contained SVG. Save a file and open it again in [the editor](https://panxing318.github.io/aether-motion/#covers) to keep working locally. The example names and descriptions are illustrative.',
    '',
    '[Command line](../README.md#command-line) · [Web embeds](embed.md) · [Motion library](catalog.md)',
    '',
  ];
  for (const { id, name } of designs) {
    const [title, subtitle, label, font = 'Sans'] = examples[id];
    const options = { title, subtitle, label, font, design: id };
    const svg = renderCover(options);
    await writeFile('docs/covers/' + id + '.svg', svg);
    lines.push(
      '## ' + name,
      '',
      '[![' +
        name +
        ' • ' +
        title +
        '](covers/' +
        id +
        '.svg)](https://panxing318.github.io/aether-motion/' +
        coverHash(options) +
        ')',
      '',
      '[SVG source](covers/' + id + '.svg) · ' + (Buffer.byteLength(svg) / 1024).toFixed(1) + ' KB',
      '',
    );
  }
  await writeFile('docs/covers.md', lines.join('\n'));
} finally {
  await server.close();
}
