import { build } from 'esbuild';
import { readFile, chmod } from 'node:fs/promises';
const license = await readFile('LICENSE', 'utf8');
await build({
  entryPoints: ['src/covers/cli.ts'],
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'esm',
  outfile: 'dist-lib/aether-cover.mjs',
  banner: {
    js:
      '#!/usr/bin/env node\n/*! Aether Motion · https://github.com/panxing318/aether-motion\n' +
      license +
      '*/',
  },
});
await chmod('dist-lib/aether-cover.mjs', 0o755);
