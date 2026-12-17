import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';
const license = await readFile('LICENSE', 'utf8');
await build({
  entryPoints: ['src/player.ts'],
  bundle: true,
  minify: true,
  target: 'es2022',
  outfile: 'public/player.js',
  banner: { js: '/*! Aether Motion · https://github.com/panxing318/aether-motion\n' + license + '*/' },
});
