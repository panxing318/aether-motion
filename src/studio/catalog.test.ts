import { readFileSync } from 'node:fs';
import { it, expect } from 'vitest';
import { scenes, projectFor } from './project';
import { sceneCode } from './source';
import { standalone } from './standalone';
it('ships unique JPEG previews and readable source for every entry', () => {
  const images = new Set();
  for (const scene of scenes) {
    const data = readFileSync('public/art/' + scene.id + '.jpg');
    expect(data.readUInt16BE()).toBe(0xffd8);
    images.add(data.toString('base64'));
    expect(sceneCode(scene.id).length).toBeGreaterThan(400);
  }
  expect(images.size).toBe(scenes.length);
  expect(sceneCode('trace')).toContain('drawTrace');
  expect(sceneCode('trace')).not.toContain("id: 'agent-tree'");
  expect(sceneCode('kalman')).toContain('normalUpdate');
  expect(sceneCode('black-hole')).toContain('bend');
});
it('keeps text inert in standalone exports', () => {
  const word = '</script><script>alert(1)</script>';
  const page = standalone({ ...projectFor('banner'), word }, 'const closing="</script>"');
  expect(page.match(/<\/script>/g)).toHaveLength(2);
  expect(JSON.parse(page.split('application/json">')[1].split('</script>')[0]).word).toBe(word);
});

it('keeps the downloadable manifest and renderer links in sync', () => {
  const entries = JSON.parse(readFileSync('public/scenes.json', 'utf8'));
  expect(entries).toMatchObject(scenes);
  for (const entry of entries) {
    const path = entry.source.split('/blob/main/')[1];
    expect(readFileSync(path, 'utf8').length).toBeGreaterThan(200);
    expect(entry.studio).toContain('#studio?id=' + entry.id);
  }
});
