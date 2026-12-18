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
  const chrome = process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : { channel: 'chrome' };
  browser = await chromium.launch(chrome);
  let page = await browser.newPage({ locale: 'en-US', permissions: ['clipboard-read', 'clipboard-write'] });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const home = server.resolvedUrls.local[0];
  await page.goto(home);
  await page.waitForSelector('.drawing svg');
  await page.fill('input[name=title]', '🚀 你好 <test> & "JS"');
  await page.click('.patterns button:has-text("Tide")');
  await page.click('button[aria-label="Flip layout"]');
  await page.click('[data-copy="share"]');
  const link = await page.evaluate(() => navigator.clipboard.readText());
  await page.goto(link);
  await page.reload();
  await page.waitForSelector('.drawing svg');
  assert.equal(await page.inputValue('input[name=title]'), '🚀 你好 <test> & "JS"');
  assert.equal(await page.getAttribute('button[aria-label="Flip layout"]', 'aria-pressed'), 'true');
  await page.click('button[aria-label="Pause"]');
  await page.waitForFunction(() =>
    document
      .querySelector('.drawing')
      .shadowRoot.getAnimations()
      .every((a) => a.playState === 'paused'),
  );
  await page.click('button[aria-label="Play"]');
  await page.waitForFunction(() =>
    document
      .querySelector('.drawing')
      .shadowRoot.getAnimations()
      .some((a) => a.playState === 'running'),
  );
  await page.route('https://api.github.com/repos/example/test', (r) =>
    r.fulfill({
      json: { name: 'Demo', description: 'Live editing', owner: { login: 'example' }, language: 'Rust' },
    }),
  );
  await page.click('.import-btn');
  await page.fill('dialog input', 'example/test');
  await page.click('dialog .save-cover');
  await page.waitForFunction(() => document.querySelector('input[name=title]').value === 'Demo');
  await page.click('[data-copy="markdown"]');
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), '![Demo](./cover.svg)');
  // Load the exported byte strings as SVG images, outside the editor and its styles.
  async function createImages() {
    await page.setContent('<div id="grid" style="display:grid;grid-template-columns:repeat(4,300px)"></div>');
    await page.setViewportSize({ width: 1300, height: 2600 });
    return page.evaluate(async () => {
      const { designs, palettes, renderCover } = await import('/src/covers/core.ts');
      const grid = document.getElementById('grid');
      const names = [];
      for (const { id } of designs)
        for (const [i, color] of palettes.entries()) {
          const src = renderCover({ design: id, color, flip: i % 2 === 0 });
          if (new DOMParser().parseFromString(src, 'image/svg+xml').querySelector('parsererror'))
            throw Error('Bad XML ' + id);
          const img = new Image(300, 100);
          img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
          grid.appendChild(img);
          names.push(id + ' ' + color);
        }
      await Promise.all([...document.images].map((el) => el.decode()));
      return names;
    });
  }
  const images = await createImages();
  const capture = async () =>
    page.evaluate(() => {
      const c = document.createElement('canvas');
      c.width = 300;
      c.height = 100;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      return [...document.images].map((img) => {
        ctx.drawImage(img, 0, 0, 300, 100);
        const pixels = new Uint32Array(ctx.getImageData(0, 0, 300, 100).data.buffer);
        if (new Set(pixels).size < 25) throw Error('Blank artwork');
        return pixels.reduce((a, b) => Math.imul(a ^ b, 16777619), 2166136261);
      });
    });
  await page.waitForTimeout(300);
  const before = await capture();
  await page.waitForTimeout(1050);
  const after = await capture();
  assert.deepEqual(
    images.filter((_, i) => before[i] === after[i]),
    [],
  );
  // Emulation affects the page, but SVG image documents read Chromium's process preference.
  await browser.close();
  browser = await chromium.launch({ ...chrome, args: ['--force-prefers-reduced-motion'] });
  page = await browser.newPage();
  await page.goto(home);
  assert.deepEqual(await createImages(), images);
  await page.waitForTimeout(300);
  const stopped = await capture();
  await page.waitForTimeout(650);
  const again = await capture();
  assert.deepEqual(
    images.filter((_, i) => stopped[i] !== again[i]),
    [],
  );
  assert.deepEqual(errors, []);
  console.log(
    images.length +
      ' animated SVG combinations passed image, motion and reduced-motion checks. Editor and repo fixture passed.',
  );
} finally {
  await browser?.close();
  await server.close();
}
