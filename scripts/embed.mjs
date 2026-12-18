import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';

const license = await readFile('LICENSE', 'utf8');
await build({
  entryPoints: ['src/embed.ts'],
  bundle: true,
  format: 'iife',
  target: 'es2022',
  minify: true,
  outfile: 'public/embed.js',
  banner: { js: '/*! Aether Motion · https://github.com/panxing318/aether-motion\n' + license + '*/' },
});
