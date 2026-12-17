# Aether Motion

**Edit a motion graphic in your browser. Ship it as React, GIF, PNG or video.**

[Open Studio](https://panxing318.github.io/aether-motion/#studio) · [Explore 200 effects](https://panxing318.github.io/aether-motion/#fx200) · [Quick start](#quick-start) · [简体中文](README.zh-CN.md)

[![CI](https://github.com/panxing318/aether-motion/actions/workflows/ci.yml/badge.svg)](https://github.com/panxing318/aether-motion/actions/workflows/ci.yml)
[![License MIT](https://img.shields.io/badge/License-MIT-ff623b.svg)](LICENSE)

[![Solar Weave, rendered with Aether Motion](docs/assets/weave.gif)](https://panxing318.github.io/aether-motion/#studio?id=solar-weave&duration=3)

## Remix a scene

| Open a live project | Try this |
| --- | --- |
| [Solar Weave](https://panxing318.github.io/aether-motion/#studio?id=solar-weave&duration=3) | Change the palette of a twisting bundle of light. Export a three-second GIF. |
| [Blue Orbit](https://panxing318.github.io/aether-motion/#studio?id=blue-orbit&format=2&text=ORBIT) | Drag the title across a vertical particle poster. |
| [Phase Shift](https://panxing318.github.io/aether-motion/#studio?id=phase-shift) | Scrub the timeline to see circular motion trace a sine wave. |
| [Monte Carlo](https://panxing318.github.io/aether-motion/#studio?id=path-ensemble) | Spread a fan of simulated random walks. This is a visual study with synthetic data. |
| [Pulse Count](https://panxing318.github.io/aether-motion/#studio?id=pulse-count&target=12480&duration=3&format=1) | Change the target number and compare easing curves. |
| [Tidal Mesh](https://panxing318.github.io/aether-motion/#studio?id=tidal-mesh) | Tune the spacing and amplitude of staggered wavefronts. |

![Blue Orbit in Studio](docs/assets/studio.jpg)

All six scenes and the original 200 presets share a timeline, six palettes, draggable text and landscape, square and portrait formats. Browse by category, search by name or save favorites. The interface supports English, 中文, 日本語 and Español.

- **Share link** encodes the project in the URL fragment. Anyone with the link can read the caption. Leave private information out.
- **Copy TSX** gives you a component for this source tree. **Copy AI prompt** generates a brief with the same settings locally.
- **PNG** captures the playhead at 1920 px on the long edge. **GIF** samples the full clip at 15 fps and 640 px. **Video** records in real time at 1280 px, using MP4 or WebM depending on browser support. Keep the tab visible during export. Video frame rate depends on the device.
- Exports use a neutral pointer. Temporary hover offsets are preview-only. Loops may have a visible cut, especially with fractional speeds or a counter reset.
- Focus the preview and press **Space** to pause, **← / →** to switch or **F** for an expanded view. **Esc** exits.

## FX200 — the collection

| Category | Presets | Examples |
| --- | ---: | --- |
| Optics | 40 | Lenticular, Iris Gallery, Liquid Metal, Holographic Cloth, Stained Glass |
| Particles | 40 | Particle Team, Flow Field, Dot Globe, Voxel Cube, Neural Cathedral |
| Typography | 40 | Particle Text, Text Morph, Kinetic Ring, Cutout Type, Glitch Type |
| Generative | 40 | Pixel Dither, Halftone Dots, Reaction Field, Moire Interference, Circuit Board |
| Scenes | 40 | Depth Card, Blurred Rays, Tunnel Rush, Ocean Waves, Terrain Flyover, Aurora Sky |

The machine-readable collection lives in [`src/fx/catalog.ts`](src/fx/catalog.ts). The original 25 engines are in [`src/fx/renderers.ts`](src/fx/renderers.ts); the 25 new engines are in [`src/fx/advancedRenderers.ts`](src/fx/advancedRenderers.ts).

## Eight core motion primitives

| Primitive | What it does | Stack |
| --- | --- | --- |
| `AuroraBackground` | Procedural cinematic gradient with pointer depth and film grain | WebGL / GLSL |
| `ParticleField` | Orb, torus and galaxy point clouds with morphing and parallax | Three.js / shaders |
| `ScrollStory` | Reversible three-chapter object assembly | Motion / sticky scenes |
| `CardCascade` | Scroll-linked card fan with depth and spring smoothing | Motion / CSS 3D |
| `HorizontalGallery` | Vertical scroll drives a horizontal visual reel | Motion / SVG |
| `MagneticButton` | Pointer-aware spring attraction with a touch-safe fallback | Motion |
| `TiltCard` | Perspective tilt with a pointer-following highlight | Motion / CSS |
| `SplitText` | Accessible, one-time masked word reveals | Motion |

## Quick start

Requires **Node.js 20.19+ or 22.12+** and npm.

```bash
git clone https://github.com/panxing318/aether-motion.git
cd aether-motion
npm ci
npm run dev
```

Open the local URL printed by Vite. Choose **Open studio** or select an effect in the gallery.

### Render from a terminal or coding agent

Use local Chrome or set `CHROME_PATH` to a Chromium executable. Each command writes to a new path. A URL is parsed for settings only. Rendering uses your local checkout.

```sh
npm run render -- --list
npm run render -- solar-weave still.png 1.5
npm run render -- '#studio?id=solar-weave&duration=3' weave.gif
npm run render -- '#studio?id=blue-orbit&format=2&duration=3&text=ORBIT' orbit.mp4
```

For video, use the extension supported by your browser. See [the agent guide](AGENTS.md) and [project schema](src/studio/project.ts).

### Use a scene in React

Save this in `src/Poster.tsx` in the checkout.

```tsx
import { MotionScene } from './studio/MotionScene';
import { projectFor } from './studio/project';

const project = { ...projectFor('blue-orbit'), text: 'ORBIT', format: 2 };

export function Poster() {
  return <MotionScene project={project} />;
}
```

For frame-by-frame control, pass `playing={false}` and `time={1.5}` in seconds. The library entry point also exports `drawFrame`, `encodeProject` and `decodeProject`.

For the eight core primitives, install the peer libraries and copy the relevant component from `src/components/effects` plus its dependencies:

```bash
npm install react react-dom motion three
```

## Scripts

```bash
npm run dev        # Start the playground
npm run build      # Type-check and build the demo
npm run preview    # Preview the production build
npm test           # Run catalog, geometry, motion-math and snippet tests
npm run build:lib  # Bundle the component library with tsup
```

## Project structure

```text
src/
├── components/
│   ├── effects/       # Eight copy-ready motion primitives
│   ├── lab/           # FX200 stage, canvas lifecycle and collection browser
│   └── ui/            # Playground, source dialog and motion controls
├── fx/
│   ├── catalog.ts           # 200 typed presets, categories and palettes
│   ├── renderers.ts         # First 25 original Canvas renderers
│   ├── advancedRenderers.ts # Second 25 original Canvas renderers
│   └── snippet.ts           # Current-preset TSX generation
├── i18n/              # English, 中文, 日本語 and Español interface
├── hooks/             # Responsive helpers
├── lib/               # Deterministic geometry and motion math
├── studio/            # Scene player, drawing, project links and local exports
├── styles/            # Core, effect and FX styles
├── App.tsx            # Interactive documentation
└── index.ts           # Library exports
```

## Performance and accessibility

Aether caps pixel ratios, pauses off-screen particle rendering and uses deterministic geometry to avoid unnecessary regeneration. FX thumbnails render only near the viewport and are capped at 24 fps; Studio targets about 30 fps. Reduced-motion preferences and the global motion pause freeze generative scenes on a readable frame.

For production, profile on your target devices and tune density, renderer complexity and thumbnail count. A smooth demo is a starting point, not a substitute for device testing.

## Design research and license boundary

The direction draws on public interaction techniques seen across Motion, GetLayers, ScrollHaus, Aurelia Sites and Codrops. Where public metrics exist, they informed selection; the project does not invent popularity numbers for sites that do not expose comparable metrics.

**No proprietary template source, prompt pack, image, video or frame sequence is redistributed here.** All renderer implementations and artwork in this repository were written for Aether. See [docs/research.md](docs/research.md) for links, selection notes and license boundaries.

## Roadmap

- [ ] Publish the component package to npm
- [ ] Add a copy-component CLI
- [ ] Add Vue and Svelte adapters
- [ ] Add automated mobile visual regression checks
- [ ] Add WebGL shader versions of selected FX200 renderers
- [ ] Grow the collection through community contributions

## Contributing

Good contributions are specific: a new motion idea, a measurable performance improvement, an accessibility fix or a clearer guide. Read [CONTRIBUTING.md](CONTRIBUTING.md) and open an issue before building a large feature.

If Aether saved you time or sparked an idea, **star the repository and share what you made**.

## License

[MIT](LICENSE) © 2026 Muyan. Third-party libraries retain their own licenses.
