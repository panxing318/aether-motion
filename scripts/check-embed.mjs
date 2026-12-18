import './embed.mjs';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const manifest = JSON.parse(await readFile('public/scenes.json', 'utf8'));
const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
);
try {
  const page = await browser.newPage({ deviceScaleFactor: 3, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => errors.push('Unexpected network request: ' + request.url()));
  await page.setContent(
    '<aether-motion scene="banner" controls style="width:160px" word="OPEN"></aether-motion>',
  );
  await page.addScriptTag({ path: 'public/embed.js' });
  await page.addScriptTag({ path: 'public/embed.js' });
  const host = page.locator('aether-motion');
  const button = host.getByRole('button');
  const canvas = host.getByRole('img');
  const time = () => host.evaluate((el) => el.currentTime);
  const paint = () =>
    page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
    );
  const pixels = () => canvas.evaluate((el) => el.toDataURL());
  await button.waitFor();
  await page.waitForFunction(
    () => document.querySelector('aether-motion').shadowRoot.querySelector('canvas').width === 320,
  );
  await paint();
  assert.equal(await button.textContent(), 'Play');
  assert.equal(await time(), 0);
  const before = await pixels();
  const input = '文 & <img src=x> " 😊';
  await host.evaluate((el, word) => el.setAttribute('word', word), input);
  await paint();
  assert((await canvas.getAttribute('aria-label')).includes(input));
  assert(before !== (await pixels()), 'Edited text did not redraw');
  await button.click();
  await page.waitForFunction(() => document.querySelector('aether-motion').currentTime > 0);
  await button.press('Space');
  const pausedAt = await time();
  await paint();
  assert.equal(await time(), pausedAt);
  assert(await host.evaluate((el) => el.hasAttribute('paused')));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  assert.equal(await button.textContent(), 'Play');
  await host.evaluate((el) => el.play());
  await page.waitForFunction((t) => document.querySelector('aether-motion').currentTime > t, pausedAt);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Play' }).waitFor();
  await host.evaluate((el) => {
    el.setAttribute('format', '2');
    el.setAttribute('density', 'Infinity');
    el.removeAttribute('controls');
    el.style.width = '270px';
  });
  await page.waitForFunction(
    () => document.querySelector('aether-motion').shadowRoot.querySelector('canvas').height === 960,
  );
  assert.equal(await button.count(), 0);
  await host.evaluate((el) => {
    el.style.width = '2200px';
    el.setAttribute('format', '0');
  });
  await page.waitForFunction(
    () => document.querySelector('aether-motion').shadowRoot.querySelector('canvas').width === 1920,
  );
  await host.evaluate((el) => {
    el.style.width = '160px';
    el.setAttribute('scene', 'bad');
  });
  assert.match(await host.getByRole('status').textContent(), /Unknown/);
  const failures = await host.evaluate(async (el, scenes) => {
    el.removeAttribute('word');
    const canvas = el.shadowRoot.querySelector('canvas');
    const failed = [];
    const context = canvas.getContext('2d');
    for (const scene of scenes) {
      context.clearRect(0, 0, canvas.width, canvas.height);
      el.setAttribute('scene', scene.id);
      await new Promise((resolve) => requestAnimationFrame(resolve));
      const pixels = new Uint32Array(context.getImageData(0, 0, canvas.width, canvas.height).data.buffer);
      if (
        canvas.hidden ||
        canvas.getAttribute('aria-label') !== scene.name ||
        !pixels.some((n) => n !== pixels[0])
      )
        failed.push(scene.id);
    }
    return failed;
  }, manifest);
  assert.deepEqual(failures, []);
  await host.evaluate((el) => {
    el.setAttribute('scene', 'medusa');
    el.play();
  });
  await page.waitForFunction(() => document.querySelector('aether-motion').currentTime > 0);
  await host.evaluate((el) => (el.style.marginTop = '200vh'));
  await paint();
  const offscreen = await time();
  await page.waitForTimeout(100);
  assert.equal(await time(), offscreen);
  await host.evaluate((el) => (el.style.marginTop = '0'));
  await page.waitForFunction((t) => document.querySelector('aether-motion').currentTime > t, offscreen);
  const detached = await host.elementHandle();
  const stoppedAt = await detached.evaluate((el) => {
    el.remove();
    return el.currentTime;
  });
  await page.waitForTimeout(100);
  assert.equal(await detached.evaluate((el) => el.currentTime), stoppedAt);
  await detached.evaluate((el) => document.body.append(el));
  await page.waitForFunction((t) => document.querySelector('aether-motion').currentTime > t, stoppedAt);
  await host.evaluate((el) => el.pause());
  await page.evaluate(() => {
    const other = document.createElement('aether-motion');
    other.setAttribute('controls', '');
    document.body.append(other);
    other.play();
  });
  await page.waitForFunction(() => document.querySelectorAll('aether-motion')[1].currentTime > 0);
  assert(await host.first().evaluate((el) => el.paused));
  assert.deepEqual(errors, []);
  const fallback = await browser.newPage();
  await fallback.evaluate(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind === 'webgl2' ? null : get.call(this, kind, ...args);
    };
  });
  await fallback.addScriptTag({ path: 'public/embed.js' });
  await fallback.setContent('<aether-motion scene="black-hole" controls></aether-motion>');
  await fallback.getByRole('status').waitFor();
  assert.match(await fallback.getByRole('status').textContent(), /WebGL 2/);
  await fallback.locator('aether-motion').evaluate((el) => el.setAttribute('scene', 'banner'));
  await fallback.getByRole('button').waitFor();
  console.log(
    `Embed passed for ${manifest.length} scenes, controls, live changes, motion preference, resize, visibility, reconnection, multiple instances and WebGL fallback.`,
  );
} finally {
  await browser.close();
}
