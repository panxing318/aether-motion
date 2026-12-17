# Aether Motion

**80 editable animations, one browser studio.** Type a headline into a moving poster, steer the glints on a 3D sculpture or replay a parallel agent trace. Export a single offline HTML file, render a clip or use the TypeScript source.

[Open Studio](https://panxing318.github.io/aether-motion/#studio?id=banner&word=HELLO) · [Explore 80 works](https://panxing318.github.io/aether-motion/#collection) · [Source index](docs/catalog.md) · [简体中文](README.zh-CN.md)

[![Six live renders of light, typography, particles and geometry](docs/assets/reel.gif)](https://panxing318.github.io/aether-motion/)

## Choose a scene

| [Lotus Engine](https://panxing318.github.io/aether-motion/#studio?id=lotus-engine) | [Dune Sea](https://panxing318.github.io/aether-motion/#studio?id=heat-haze) | [Medusa](https://panxing318.github.io/aether-motion/#studio?id=medusa) |
| --- | --- | --- |
| [![Lotus Engine](public/art/lotus-engine.jpg)](https://panxing318.github.io/aether-motion/#studio?id=lotus-engine) | [![Dune Sea](public/art/heat-haze.jpg)](https://panxing318.github.io/aether-motion/#studio?id=heat-haze) | [![Medusa](public/art/medusa.jpg)](https://panxing318.github.io/aether-motion/#studio?id=medusa) |
| [Scanline](https://panxing318.github.io/aether-motion/#studio?id=type-scan) | [Fourth Axis](https://panxing318.github.io/aether-motion/#studio?id=tesseract) | [Delegation](https://panxing318.github.io/aether-motion/#studio?id=agent-tree) |
| [![Scanline](public/art/type-scan.jpg)](https://panxing318.github.io/aether-motion/#studio?id=type-scan) | [![Fourth Axis](public/art/tesseract.jpg)](https://panxing318.github.io/aether-motion/#studio?id=tesseract) | [![Delegation](public/art/agent-tree.jpg)](https://panxing318.github.io/aether-motion/#studio?id=agent-tree) |
| [Signal Recovery](https://panxing318.github.io/aether-motion/#studio?id=kalman) | [Petrol](https://panxing318.github.io/aether-motion/#studio?id=melt) | [Cassini](https://panxing318.github.io/aether-motion/#studio?id=saturn) |
| [![Signal Recovery](public/art/kalman.jpg)](https://panxing318.github.io/aether-motion/#studio?id=kalman) | [![Petrol](public/art/melt.jpg)](https://panxing318.github.io/aether-motion/#studio?id=melt) | [![Cassini](public/art/saturn.jpg)](https://panxing318.github.io/aether-motion/#studio?id=saturn) |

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

Save this as `src/Poster.tsx` in the checkout.

```tsx
import { MotionScene } from './studio/MotionScene';
import { projectFor } from './studio/project';

const project = { ...projectFor('banner'), word: 'HELLO', format: 2 };

export function Poster() {
  return <MotionScene project={project} />;
}
```

Use `playing={false}` with `time={1.5}` for a specific frame. [Project settings](src/studio/project.ts), [shaders and Canvas drawing](src/art), and the [React library entry point](src/index.ts) are available in the repository.

### Visualize your own timing data

Draw a frame at 180 ms with two parallel tasks. Use the same time unit for all timestamps. Supply a label per lane and use zero-based lanes from 0 through 15.

```ts
import { drawAgentTrace } from './src/index';

const canvas = document.querySelector('canvas')!;
drawAgentTrace(canvas.getContext('2d')!, [
  { name: 'Search', start: 0, end: 230, lane: 0 },
  { name: 'Read', start: 90, end: 350, lane: 1 },
], 180);
```

Call it with a new playhead time to animate or seek. See [the ten educational model functions](src/works/models.ts) and [their tests](src/works/models.test.ts) for numerical examples. Run `npm run build:lib` for ESM, CommonJS and TypeScript declarations. To use a local build in another project, run `npm pack` here and install the resulting tarball there.

## Checks and migration

`npm run typecheck`, `npm test`, `npm run build` and `npm run build:lib` cover the app and library. With Chrome installed, `npm run test:scenes` checks that all three formats for every work draw, animate and reproduce the same frame after seeking.

**Breaking change.** The FX200 catalog, FxCanvas, legacy renderers and snippet helpers have been retired. Use MotionScene and projectFor for new work. Existing integrations can pin the [previous revision](https://github.com/panxing318/aether-motion/tree/aaa39b165fe6803f027a35eef41478b4d4d2b692). The six earlier Studio IDs are accepted, though their visuals have evolved.

[MIT license](LICENSE) · [Design references](docs/research.md) · [Contributing](CONTRIBUTING.md) · [Agent guide](AGENTS.md)
