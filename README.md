# Aether Motion

**Twelve interactive studies in light, type and geometry.** Turn a fold of iridescent metal, bend a solar corona or wrap your own words around a spinning cylinder. Each work runs in your browser and opens in an editor.

[Enter the showcase](https://panxing318.github.io/aether-motion/) · [Browse all twelve](https://panxing318.github.io/aether-motion/#collection) · [Open Studio](https://panxing318.github.io/aether-motion/#studio) · [简体中文](README.zh-CN.md)

[![Prism Fold • a rippling iridescent surface rendered by Aether Motion](docs/assets/prism.gif)](https://panxing318.github.io/aether-motion/#studio?id=prism-fold&duration=4)

*Prism Fold · WebGL 2 · [Remix the four-second loop](https://panxing318.github.io/aether-motion/#studio?id=prism-fold&duration=4)*

## Pick a starting point

| [Totality](https://panxing318.github.io/aether-motion/#studio?id=eclipse) | [Blue Hour](https://panxing318.github.io/aether-motion/#studio?id=silk-ridge) | [Type Orbit](https://panxing318.github.io/aether-motion/#studio?id=type-orbit&word=AETHER) |
| --- | --- | --- |
| [![Orange solar corona](public/art/eclipse.jpg)](https://panxing318.github.io/aether-motion/#studio?id=eclipse) | [![Blue ridgelines](public/art/silk-ridge.jpg)](https://panxing318.github.io/aether-motion/#studio?id=silk-ridge) | [![Kinetic type](public/art/type-orbit.jpg)](https://panxing318.github.io/aether-motion/#studio?id=type-orbit) |
| Move the light behind the disc. | Change the spacing of the threads. | Set the ring text to your name. |
| [**Gilded**](https://panxing318.github.io/aether-motion/#studio?id=golden-hour) | [**Star Forge**](https://panxing318.github.io/aether-motion/#studio?id=blue-orbit) | [**Echo Array**](https://panxing318.github.io/aether-motion/#studio?id=echo-array) |
| [![Metallic vanes](public/art/golden-hour.jpg)](https://panxing318.github.io/aether-motion/#studio?id=golden-hour) | [![Spiral galaxy](public/art/blue-orbit.jpg)](https://panxing318.github.io/aether-motion/#studio?id=blue-orbit) | [![Isometric tiles](public/art/echo-array.jpg)](https://panxing318.github.io/aether-motion/#studio?id=echo-array) |
| Twist a sequence of 64 vanes. | Change the density of the spiral arms. | Send a wave across a field of tiles. |

**Showcase** supports arrow keys, Space to pause, F to expand and Esc to return. Drag the thin playback bar to inspect a frame. Save favorites in the collection. Reduced motion starts playback paused.

**Studio** keeps edits per work while the page is open. Pick a landscape, square or portrait frame. Add a caption and drag it into place. Share a link to the settings, copy a React component for this checkout or generate a coding prompt locally. The URL contains the text you enter, so keep private data out of shared links.

| Output | Long edge | Timing |
| --- | ---: | --- |
| PNG | 1920 px | Current playhead |
| GIF | 640 px | Full clip at 15 fps |
| MP4 or WebM | 1280 px | Real-time capture, browser-dependent codec and frame rate |

Keep the tab visible during export. Pointer movement is for preview only. Fractional speeds and number resets can make loop cuts visible. Prism Fold, Totality, Blue Hour and Gilded need WebGL 2 for playback and export. The other eight works use Canvas 2D.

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
npm run render -- prism-fold still.png 1.5
npm run render -- '#studio?id=prism-fold&duration=4' prism.gif
npm run render -- '#studio?id=type-orbit&word=HELLO&format=2&duration=4' type.mp4
```

### Use a scene in React

Save this as `src/Poster.tsx` in the checkout.

```tsx
import { MotionScene } from './studio/MotionScene';
import { projectFor } from './studio/project';

const project = { ...projectFor('type-orbit'), word: 'HELLO', format: 2 };

export function Poster() {
  return <MotionScene project={project} />;
}
```

Use `playing={false}` with `time={1.5}` for a specific frame. [Project settings](src/studio/project.ts), [shaders and Canvas drawing](src/art), and the [React library entry point](src/index.ts) are available in the repository.

## Checks and migration

`npm run typecheck`, `npm test`, `npm run build` and `npm run build:lib` cover the app and library. With Chrome installed, `npm run test:scenes` checks that all three formats for every work draw, animate and reproduce the same frame after seeking.

**Breaking change.** The FX200 catalog, FxCanvas, legacy renderers and snippet helpers have been retired. Use MotionScene and projectFor for new work. Existing integrations can pin the [previous revision](https://github.com/panxing318/aether-motion/tree/aaa39b165fe6803f027a35eef41478b4d4d2b692). The six earlier Studio IDs are accepted, though their visuals have evolved.

[MIT license](LICENSE) · [Design references](docs/research.md) · [Contributing](CONTRIBUTING.md) · [Agent guide](AGENTS.md)
