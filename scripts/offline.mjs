import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';

const license = await readFile('LICENSE', 'utf8');
const notices = await Promise.all(
  [
    'react/LICENSE',
    'react-dom/LICENSE',
    'lucide-react/LICENSE',
    'motion/LICENSE.md',
    'motion-dom/LICENSE.md',
    'motion-utils/LICENSE.md',
    'framer-motion/LICENSE.md',
    'scheduler/LICENSE',
    'tslib/LICENSE.txt',
  ].map(async (name) => name + '\n' + (await readFile('node_modules/' + name, 'utf8'))),
);
const { outputFiles } = await build({
  entryPoints: ['src/covers/offline.tsx'],
  bundle: true,
  write: false,
  outdir: 'dist',
  minify: true,
  legalComments: 'inline',
  target: 'es2022',
  define: { 'process.env.NODE_ENV': '"production"' },
});
const code = outputFiles.find((f) => f.path.endsWith('.js')).text;
const css = outputFiles.find((f) => f.path.endsWith('.css')).text;
const page = `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Aether Motion • README covers</title>
<!-- ${license} ${notices.join('\n').replaceAll('--', '- -')} --><style>${css}</style><div id="root"></div>
<script>${code.replace(/<\/script/gi, '<\\/script')}</script></html>`;
await writeFile('dist/cover-maker.html', page);
