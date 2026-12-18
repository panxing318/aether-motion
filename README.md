[![Aether Motion • Animated SVG covers for GitHub](docs/covers/torus.svg)](https://panxing318.github.io/aether-motion/#covers)

**[Make a README cover ↗](https://panxing318.github.io/aether-motion/#covers)** · [12 live examples](docs/covers.md) · [80 web animations](https://panxing318.github.io/aether-motion/#collection) · [Downloads](https://github.com/panxing318/aether-motion/releases/latest) · [简体中文](README.zh-CN.md)

# Aether Motion

Turn a repository name into an animated SVG. The banner above is the actual output, about 12 KB. It runs as an image with no JavaScript, external fonts, API keys or hosted rendering service.

## Your README in three steps

1. [Open the editor](https://panxing318.github.io/aether-motion/#covers). Type your title or use **Import repo** with a public GitHub URL.
2. Pick a design, set the colors and click **Download SVG**.
3. Commit `cover.svg` next to `README.md` and paste the Markdown from the editor.

```md
![My project](./cover.svg)
```

Click any of these covers to edit it.

| [![Summit](docs/covers/summit.svg)](https://panxing318.github.io/aether-motion/#covers?design=summit&color=ember&title=Basecamp&subtitle=An+offline+guide+to+the+trails&label=FIELD+NOTES+++%2F+++VOL.+04&font=Serif&speed=1&flip=false) | [![Tide](docs/covers/tide.svg)](https://panxing318.github.io/aether-motion/#covers?design=tide&color=ion&title=%E6%BD%AE%E6%B1%90&subtitle=%E8%AE%A9%E6%AF%8F%E4%B8%80%E8%A1%8C%E4%BB%A3%E7%A0%81%E9%83%BD%E6%9C%89%E8%87%AA%E5%B7%B1%E7%9A%84%E8%8A%82%E5%A5%8F&label=%E5%BC%80%E6%BA%90%E9%A1%B9%E7%9B%AE+++%2F+++%E5%89%8D%E7%AB%AF&font=Serif&speed=1&flip=false) |
| --- | --- |
| [![Mosaic](docs/covers/mosaic.svg)](https://panxing318.github.io/aether-motion/#covers?design=mosaic&color=pearl&title=Shape+Kit&subtitle=Components+for+playful+interfaces&label=DESIGN+SYSTEM&font=Sans&speed=1&flip=false) | [![Sundown](docs/covers/sundown.svg)](https://panxing318.github.io/aether-motion/#covers?design=sundown&color=ember&title=Night+Drive&subtitle=A+small+radio+for+the+open+road&label=SYNTH+++%2F+++LIVE&font=Sans&speed=1&flip=false) |

**Keep the file, keep the editor.** Drop an exported SVG back onto the preview or choose **Open SVG**. Settings live inside the file. You can also [download the offline editor](https://github.com/panxing318/aether-motion/releases/download/v0.5.0/cover-maker.html) and open it in a browser.

Rendering is local. Import repo sends the repository path to GitHub on request. Share links and exports contain your text. The SVG respects reduced motion in supporting viewers. Choose **Static** for a motionless image. Some viewers display only the first frame.

## Command line

Download [aether-cover.mjs](https://github.com/panxing318/aether-motion/releases/download/v0.5.0/aether-cover.mjs) and run it with Node.js 20.19+ or 22.12+. The single file uses Node built-ins and works offline.

```sh
node aether-cover.mjs --title "Atlas" --subtitle "Maps for the open web" --design summit
node aether-cover.mjs --from cover.svg --color glacier -o alternate.svg
node aether-cover.mjs --package package.json --design stack -o package-cover.svg
node aether-cover.mjs --list
```

In this checkout, use `npm run cover -- --title "Atlas"` after `npm ci`. Existing files are protected unless you pass `--force`. Use `-o -` for stdout.

## Embed an animation on a website

The [motion studio](https://panxing318.github.io/aether-motion/#studio?id=medusa) includes 80 Canvas and WebGL scenes. Pick one and use **Copy embed** or paste these two lines into an HTML page.

```html
<script defer src="https://panxing318.github.io/aether-motion/embed.js"></script>
<aether-motion scene="medusa" controls></aether-motion>
```

[![Six scene previews](docs/assets/reel.gif)](https://panxing318.github.io/aether-motion/#showcase)

[Embed reference](docs/embed.md) · [All scenes and source code](docs/catalog.md) · [Interactive showcase](https://panxing318.github.io/aether-motion/#showcase)

**Showcase** supports arrow keys, Space to pause, F to expand and Esc to return. Drag the thin playback bar to inspect a frame. Save favorites in the collection. Reduced motion starts playback paused.

**Studio** keeps edits per work while the page is open. Pick a landscape, square or portrait frame. Add a caption and drag it into place. Share a link to the settings, copy a React component for this checkout or generate a coding prompt locally. The URL contains the text you enter, so keep private data out of shared links.

| Output | Long edge | Timing |
| --- | ---: | --- |
| HTML | Responsive | Standalone player with play and pause, no network requests |
| PNG | 1920 px | Current playhead |
| GIF | 640 px | Full clip at 15 fps |
| MP4 or WebM | 1280 px | Real-time capture, browser-dependent codec and frame rate |

Keep the tab visible during export. Pointer movement is for preview only. Fractional speeds and number resets can make loop cuts visible. 24 works need WebGL 2. The other 56 use Canvas 2D. See the [scene index](docs/catalog.md) for GPU requirements and direct source links. The model studies use synthetic data. Agent diagrams illustrate execution and require no AI service.

## Run locally

Use Node.js 20.19+ or 22.12+ and npm.

```sh
git clone https://github.com/panxing318/aether-motion.git
cd aether-motion
npm ci
npm run dev
```

### Use the library in your own project

Install the [release tarball](https://github.com/panxing318/aether-motion/releases/download/v0.5.0/aether-motion-0.5.0.tgz) with npm. The cover renderer has its own entry point and runs in Node without a DOM.

```sh
npm install https://github.com/panxing318/aether-motion/releases/download/v0.5.0/aether-motion-0.5.0.tgz
```

```js
import { renderCover } from 'aether-motion/covers';
import { writeFileSync } from 'node:fs';

const image = renderCover({ title: 'Flora', subtitle: 'Botanical studies', label: '', design: 'bloom' });
writeFileSync('flora.svg', image, { flag: 'wx' });
```

### Render with a terminal or coding agent

Install Google Chrome or point `CHROME_PATH` to Chromium. Pass a scene ID, fragment or quoted Studio share URL. The CLI reads settings from the fragment and renders locally. Choose a fresh output filename.

```sh
npm run render -- --list
npm run render -- medusa animation.html
npm run render -- black-hole still.png 1.5
npm run render -- '#studio?id=prism-fold&duration=4' prism.gif
npm run render -- '#studio?id=type-orbit&word=HELLO&format=2&duration=4' type.mp4
```

The [JSON manifest](https://panxing318.github.io/aether-motion/scenes.json) includes IDs, previews, renderer requirements, Studio URLs and source links. Use it to build a picker or give an agent the actual scene inventory.

### Use a scene in React

With the installed library, render a component directly.

```tsx
import { MotionScene, projectFor } from 'aether-motion';

const project = { ...projectFor('banner'), word: 'HELLO', format: 2 };

export function Poster() {
  return <MotionScene project={project} />;
}
```

Use `playing={false}` with `time={1.5}` for a specific frame. [Project settings](src/studio/project.ts), [shaders and Canvas drawing](src/art), and the [React library entry point](src/index.ts) are available in the repository.

### Visualize your own timing data

Draw a frame at 180 ms with two parallel tasks. Use the same time unit for all timestamps. Supply a label per lane and use zero-based lanes from 0 through 15.

```ts
import { drawAgentTrace } from 'aether-motion';

const canvas = document.querySelector('canvas')!;
drawAgentTrace(canvas.getContext('2d')!, [
  { name: 'Search', start: 0, end: 230, lane: 0 },
  { name: 'Read', start: 90, end: 350, lane: 1 },
], 180);
```

Call it with a new playhead time to animate or seek. See [the ten educational model functions](src/works/models.ts) and [their tests](src/works/models.test.ts) for numerical examples. Run `npm run build:lib` for ESM, CommonJS and TypeScript declarations. To use a local build in another project, run `npm pack` here and install the resulting tarball there.

## Checks and migration

`npm run typecheck`, `npm test`, `npm run build` and `npm run build:lib` cover the app and library. With Chrome installed, `npm run test:covers` exercises the editor and 96 SVG combinations. `npm run test:embed` checks the standalone component. `npm run test:scenes` checks that all three formats for every work draw, animate and reproduce the same frame after seeking.

**Breaking change.** The FX200 catalog, FxCanvas, legacy renderers and snippet helpers have been retired. Use MotionScene and projectFor for new work. Existing integrations can pin the [previous revision](https://github.com/panxing318/aether-motion/tree/aaa39b165fe6803f027a35eef41478b4d4d2b692). The six earlier Studio IDs are accepted, though their visuals have evolved.

[MIT license](LICENSE) · [Design references](docs/research.md) · [Contributing](CONTRIBUTING.md) · [Agent guide](AGENTS.md)
