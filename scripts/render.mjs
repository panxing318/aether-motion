import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { copyFile } from 'node:fs/promises';
import { constants } from 'node:fs';
import { extname } from 'node:path';

const [input, output, at = '0'] = process.argv.slice(2);
const kind = extname(output || '')
  .slice(1)
  .toUpperCase();
if (
  !input ||
  (input !== '--list' && (!['HTML', 'PNG', 'GIF', 'MP4', 'WEBM'].includes(kind) || !Number.isFinite(+at)))
) {
  console.error(
    'npm run render -- <scene-id | "share URL"> <output.html|png|gif|mp4|webm> [seconds]\nnpm run render -- --list',
  );
  process.exit(1);
}

// Only pass a fragment to the local renderer. Never navigate to a supplied URL.
const hash = input.includes('#')
  ? input.slice(input.indexOf('#'))
  : '#studio?id=' + encodeURIComponent(input);
if (kind === 'HTML') await import('./player.mjs');
const server = await createServer({
  base: '/',
  server: { host: '127.0.0.1', port: 0, open: false },
  logLevel: 'error',
});
let browser;
try {
  await server.listen();
  browser = await chromium.launch(
    process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
  );
  const page = await browser.newPage();
  await page.route('**/render.html', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset=utf-8>' }),
  );
  await page.goto(server.resolvedUrls.local[0] + 'render.html');
  const list = await page.evaluate(async () => (await import('/src/studio/project.ts')).scenes);
  if (input === '--list') console.table(list.map(({ id, name }) => ({ id, name })));
  else {
    await page.evaluate(
      async ({ hash, kind, at }) => {
        const { decodeProject } = await import('/src/studio/project.ts');
        const { renderFile, download } = await import('/src/studio/export.ts');
        const p = decodeProject(hash);
        if (!p) throw Error('Unknown scene or invalid link. Run with --list for scene IDs.');
        if (at < 0 || at > p.duration) throw Error('Time is outside the scene.');
        const blob = await renderFile(
          p,
          ['HTML', 'PNG', 'GIF'].includes(kind) ? kind : 'Video',
          at,
          new AbortController().signal,
          () => {},
        );
        if (blob.type.split('/')[1].toUpperCase() !== kind)
          throw Error('Browser produced ' + blob.type + '. Use the matching extension.');
        window.saveRender = () => download(blob, p.id);
      },
      { hash, kind, at: +at },
    );
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.evaluate(() => window.saveRender()),
    ]);
    await copyFile(await download.path(), output, constants.COPYFILE_EXCL);
    console.log('Saved', output);
  }
} finally {
  await browser?.close();
  await server.close();
}
