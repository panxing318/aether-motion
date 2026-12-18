import { parseArgs } from 'node:util';
import { readFileSync, writeFileSync } from 'node:fs';
import {
  restoreCover,
  designs,
  pairings,
  palettes,
  renderCover,
  coverMarkdown,
  typefaces,
  rates,
  initialCover,
  type Cover,
} from './core';

function run() {
  const { values: q } = parseArgs({
    options: {
      title: { type: 'string' },
      subtitle: { type: 'string' },
      label: { type: 'string' },
      color: { type: 'string' },
      design: { type: 'string' },
      font: { type: 'string' },
      flip: { type: 'boolean' },
      speed: { type: 'string' },
      from: { type: 'string' },
      out: { type: 'string', short: 'o' },
      force: { type: 'boolean' },
      package: { type: 'string' },
      list: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  const ids = designs.map((d) => d.id);
  if (q.help || q.list || process.argv.length === 2) {
    console.log(`aether-cover — generate an animated README cover locally

  aether-cover --title "My project" --design ${ids[0]} --color ion
  aether-cover --package package.json --out cover.svg
  aether-cover --title "Hello" --speed 0 --out - > static.svg

--design     ${ids.join(', ')}
--color      ${palettes.join(', ')}
--font       ${typefaces.join(', ')}
--speed      ${rates.join(', ')} (0 disables motion)
--flip       Move type to the right
--from       Restore a previous cover.svg before applying edits
--package    Read project metadata from a local package.json
--title      Project title
--subtitle   One or two lines of description
--label      Small line above the title
--out, -o    File name (default cover.svg), or - for stdout
--force      Replace an existing file`);
    return;
  }
  const meta = q.package ? JSON.parse(readFileSync(q.package, 'utf8')) : {};
  if (q.package && (!meta || typeof meta.name !== 'string'))
    throw Error('Expected a package.json with a name field');
  const saved = q.from ? restoreCover(readFileSync(q.from, 'utf8')) : null;
  if (q.from && !saved) throw Error('Expected an Aether Motion cover.svg');
  const design = q.design ?? saved?.design ?? initialCover.design;
  const cover = {
    title: q.title ?? meta.name ?? saved?.title ?? 'Hello, world',
    label: q.label ?? (typeof meta.license === 'string' ? meta.license : (saved?.label ?? '')),
    subtitle:
      q.subtitle ?? (typeof meta.description === 'string' ? meta.description : (saved?.subtitle ?? '')),
    color: q.color ?? (!q.design && saved ? saved.color : pairings[design]),
    design,
    font: q.font ?? saved?.font ?? initialCover.font,
    flip: q.flip ?? saved?.flip ?? false,
    speed: Number(q.speed ?? saved?.speed ?? 1),
  } as Cover;
  if (
    !ids.includes(cover.design) ||
    !palettes.includes(cover.color) ||
    !typefaces.includes(cover.font) ||
    !rates.includes(cover.speed)
  )
    throw Error('Unknown option value. Run with --list to see valid choices.');
  const svg = renderCover(cover);
  if (q.out === '-') {
    process.stdout.write(svg);
    return;
  }
  const out = q.out || 'cover.svg';
  writeFileSync(out, svg, { flag: q.force ? 'w' : 'wx' });
  console.log('Saved ' + out);
  if (out === 'cover.svg') console.log(coverMarkdown(cover));
}
try {
  run();
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Could not create cover');
  process.exitCode = 1;
}
