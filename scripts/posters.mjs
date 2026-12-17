import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { writeFile } from 'node:fs/promises';
const options = process.argv.slice(2);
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
  await page.route('**/poster.html', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><canvas width="600" height="375"></canvas>',
    }),
  );
  await page.goto(server.resolvedUrls.local[0] + 'poster.html');
  const ids = await page.evaluate(async () =>
    (await import('/src/studio/project.ts')).scenes.map((s) => s.id),
  );
  for (const id of ids) {
    if (options.length && !options.includes(id)) continue;
    const image = await page.evaluate(async (id) => {
      const { drawFrame } = await import('/src/studio/draw.ts');
      const { projectFor } = await import('/src/studio/project.ts');
      const canvas = document.querySelector('canvas');
      const times = { 'letter-cloud': 0.7, 'pulse-count': 6.1, 'prism-fold': 1, 'type-orbit': 1 };
      drawFrame(canvas.getContext('2d'), projectFor(id), times[id] ?? 2.35);
      return canvas.toDataURL('image/jpeg', 0.9).split(',')[1];
    }, id);
    await writeFile('public/art/' + id + '.jpg', Buffer.from(image, 'base64'));
    console.log(id);
  }
} finally {
  await browser?.close();
  await server.close();
}
