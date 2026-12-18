import { projectFor, type Project } from './project';

export function embedCode(p: Project) {
  const defaults = projectFor(p.id);
  const escape = (s: string) =>
    s
      .replaceAll('&', '&amp;')
      .replaceAll('"', '&quot;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll("'", '&#39;');
  const attrs = (Object.keys(p) as (keyof Project)[])
    .filter((k) => k === 'id' || p[k] !== defaults[k])
    .map((k) => (k === 'id' ? 'scene' : k) + '="' + escape(String(p[k])) + '"')
    .join(' ');
  return (
    '<script defer src="https://panxing318.github.io/aether-motion/embed.js"></script>\n<aether-motion ' +
    attrs +
    ' controls></aether-motion>'
  );
}
