import { expect, it } from 'vitest';
import {
  restoreCover,
  configure,
  coverHash,
  coverMarkdown,
  designs,
  initialCover,
  palettes,
  readCover,
  renderCover,
} from './core';
import { repoPath } from './repository';
import { projectFor } from '../studio/project';
import { embedCode } from '../studio/snippet';

it('makes distinct, self-contained covers for every design and palette', () => {
  const outputs = new Set();
  for (const { id } of designs)
    for (const color of palettes) {
      const input = { design: id, color };
      const svg = renderCover(input);
      expect(svg).toContain('@keyframes');
      expect(svg).toContain('prefers-reduced-motion');
      expect(svg).not.toMatch(/<script|<foreignObject|\bhref="(?!#)|url\((?!#)|@import|NaN|Infinity/i);
      expect(svg.length).toBeLessThan(60000);
      expect(svg).toBe(renderCover(input));
      outputs.add(svg);
    }
  expect(outputs.size).toBe(96);
});
it('round-trips multilingual cover settings, empty fields and punctuation', () => {
  const data = {
    ...initialCover,
    design: 'tide',
    font: 'Serif' as const,
    title: '👋 作品 ❤️ ?',
    label: '',
    subtitle: '" & < > # %',
    speed: 0,
    flip: true,
  };
  expect(readCover(coverHash(data))).toEqual(data);
  expect(readCover('#studio?id=medusa')).toBeNull();
  expect(readCover('#covers?design=summit')?.color).toBe('ember');
});
it('validates links and escapes XML and Markdown', () => {
  const p = configure({ title: '](url)<script>🌠\u0000', label: '"><image/>', subtitle: '&<test>\ud800' });
  expect(renderCover(p)).not.toMatch(/<script>|<image|<test>|\u0000|\ud800/);
  expect(renderCover(p)).toContain('&amp;&lt;test&gt;');
  expect(coverMarkdown(p)).toContain('\\]\\(url\\)');
  expect(readCover('#covers?design=__proto__&speed=NaN&color=bad&font=bad')).toEqual(initialCover);
  expect(coverMarkdown({ title: '' })).toBe('![Project cover](./cover.svg)');
});
it('keeps timing and preview overrides independent from user content', () => {
  const svg = renderCover({ title: '120s', speed: 2 });
  expect(svg).toContain('120s</text>');
  expect(renderCover({ speed: 0 })).toContain('animation:none!important');
  expect(renderCover({ speed: 0.5 })).not.toEqual(svg);
});
it('accepts public repo slugs and rejects untrusted origins before fetch', () => {
  expect(repoPath('https://github.com/acme/Foo.bar.git/')).toBe('acme/Foo.bar');
  expect(repoPath('panxing318/aether-motion')).toBe('panxing318/aether-motion');
  for (const name of [
    'file:///foo',
    '../secret',
    'evil.com/owner/name',
    'https://github.com.fake.org/me/repo',
    'a/..',
    'a/b#x',
  ])
    expect(repoPath(name)).toBeNull();
});
it('generates compact, escaped web component markup with controls', () => {
  const html = embedCode({ ...projectFor('banner'), word: '"><img src=x>', speed: 0.5 });
  expect(html).toContain('scene="banner"');
  expect(html).toContain('speed="0.5"');
  expect(html).toContain('&lt;img src=x&gt;');
  expect(html).not.toContain('<img');
  expect(html).not.toContain('density');
  expect(html).toContain('controls>');
});

it('restores settings alone and discards unrelated source markup', () => {
  const p = {
    ...initialCover,
    title: 'A & B',
    label: '😄'.repeat(34),
    subtitle: '好的'.repeat(44),
    flip: true,
  };
  const svg = renderCover(p);
  const saved = restoreCover(svg + '<script>bad()</script>');
  expect(saved).toEqual(p);
  expect(renderCover(saved!)).not.toContain('bad()');
  expect(restoreCover('<svg/>')).toBeNull();
  expect(restoreCover(svg.replace('design=torus', 'design=unknown'))).toBeNull();
});
