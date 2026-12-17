import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import assert from 'node:assert/strict';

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
  await page.route('**/test.html', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html><canvas></canvas>' }),
  );
  await page.goto(server.resolvedUrls.local[0] + 'test.html');
  const results = await page.evaluate(async () => {
    const { scenes, projectFor } = await import('/src/studio/project.ts');
    const { drawFrame } = await import('/src/studio/draw.ts');
    const canvas = document.querySelector('canvas');
    const c = canvas.getContext('2d', { willReadFrequently: true });
    const rows = [];
    const { drawAgentTrace } = await import('/src/works/trace.ts');
    const spans = [
      { name: 'Read', start: 0, end: 150, lane: 0 },
      { name: 'Write', start: 120, end: 210, lane: 1 },
    ];
    drawAgentTrace(c, spans, 40);
    const before = canvas.toDataURL();
    drawAgentTrace(c, spans, 160);
    if (before === canvas.toDataURL()) throw new Error('External trace did not advance');
    const signatures = new Set();
    for (const s of scenes) {
      const p = projectFor(s.id);
      for (const [w, h] of [
        [400, 225],
        [280, 280],
        [225, 400],
      ]) {
        canvas.width = w;
        canvas.height = h;
        function pixels(time) {
          drawFrame(c, p, time);
          return new Uint32Array(c.getImageData(0, 0, w, h).data.buffer);
        }
        const a = pixels(1.25),
          b = pixels(3.75),
          again = pixels(1.25);
        const key = w + '-' + a.reduce((hash, v) => Math.imul(hash ^ v, 16777619), 2166136261);
        if (signatures.has(key)) throw new Error('Duplicate frame for ' + s.id);
        signatures.add(key);
        const moves = a.some((n, i) => n !== b[i]);
        const stable = a.every((n, i) => n === again[i]);
        const filled = new Set(a).size > 40;
        rows.push({ id: s.id, w, h, moves, stable, filled });
      }
    }
    return rows;
  });
  assert.deepEqual(
    results.filter((r) => !r.moves || !r.stable || !r.filled),
    [],
  );
  console.log(results.length + ' scene/format combinations passed motion, seek and nonblank checks.');
} finally {
  await browser?.close();
  await server.close();
}
