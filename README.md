<div align="center">
  <img src="docs/assets/fx200.png" alt="Aether Motion FX200 — Voxel Cube running with live controls" width="82%" />

  # Aether Motion

  **Make the web feel alive.**

  200 live generative effects. 50 real renderers. Four languages. Zero stock footage.<br />
  Tune the parameters, switch the palette, copy the TypeScript, and ship something worth watching.

  [![CI](https://github.com/panxing318/aether-motion/actions/workflows/ci.yml/badge.svg)](https://github.com/panxing318/aether-motion/actions/workflows/ci.yml)
  [![License: MIT](https://img.shields.io/badge/License-MIT-d6ff5f.svg)](LICENSE)
  [![React 19](https://img.shields.io/badge/React-19-61dafb.svg)](https://react.dev)
  [![TypeScript](https://img.shields.io/badge/TypeScript-ready-3178c6.svg)](https://www.typescriptlang.org)

  **[Enter FX200](https://panxing318.github.io/aether-motion/#fx200) · [Quick start](#quick-start) · [The collection](#fx200--the-collection) · [Contributing](CONTRIBUTING.md)**

</div>

## 200 effects. Built to be used.

FX200 is a developer-focused motion reference station, not a screenshot gallery or a list of names. Every preset is rendered live and can be inspected, tuned, recolored and copied while it runs.

- **200 runnable presets** across optics, particles, typography, generative art and procedural scenes.
- **50 original renderer families** with four distinct presets each — shared architecture, not 200 copy-pasted components.
- **Live controls** for speed, intensity, density and six color palettes.
- **Copy current TSX** with the selected effect, palette and control values already wired in.
- **Renderer source dialogs** for both the core and advanced engines.
- **Four-language interface** — English, 中文, 日本語 and Español — with persistent language selection.
- **Pointer-reactive stage** with previous/next, random, pause and fullscreen controls.
- **Search, category filters and persistent favorites** across the complete collection.
- **Keyboard navigation** — arrow keys switch effects, Space pauses and F enters fullscreen while the stage is focused.
- **MIT licensed** — use it in personal and commercial work.

## FX200 — the collection

| Category | Presets | Examples |
| --- | ---: | --- |
| Optics | 40 | Lenticular, Iris Gallery, Liquid Metal, Holographic Cloth, Stained Glass |
| Particles | 40 | Particle Team, Flow Field, Dot Globe, Voxel Cube, Neural Cathedral |
| Typography | 40 | Particle Text, Text Morph, Kinetic Ring, Cutout Type, Glitch Type |
| Generative | 40 | Pixel Dither, Halftone Dots, Reaction Field, Moire Interference, Circuit Board |
| Scenes | 40 | Depth Card, Blurred Rays, Tunnel Rush, Ocean Waves, Terrain Flyover, Aurora Sky |

The original 20 requested directions remain preserved as source presets. The second wave adds 25 new renderer families and 100 runnable presets inspired by broad public interaction techniques, with independent implementations.

The machine-readable collection lives in [`src/fx/catalog.ts`](src/fx/catalog.ts). The original 25 engines are in [`src/fx/renderers.ts`](src/fx/renderers.ts); the 25 new engines are in [`src/fx/advancedRenderers.ts`](src/fx/advancedRenderers.ts).

## Developer workflow

1. **Preview** any effect on the live stage or in the collection thumbnails.
2. **Tune** speed, intensity, density, pointer response and palette.
3. **Copy TSX** to get the exact current preset as a React component.
4. **Inspect the renderer** when you want to change the underlying drawing algorithm.
5. **Ship it** in your own project under the MIT license.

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
npm install
npm run dev
```

Open the local URL printed by Vite and choose **Explore 200 effects**.

### Use a generative effect

The fastest route is **Copy TSX** on any live stage. To assemble an effect manually:

```tsx
import { FxCanvas, MotionProvider, fxCatalog, fxPalettes } from './aether';
import './aether/styles/fx.css';

export function VisualStage() {
  return (
    <MotionProvider>
      <div style={{ position: 'relative', minHeight: '70vh' }}>
        <FxCanvas
          effect={fxCatalog[124]} // Voxel Cube
          palette={fxPalettes[0]}
          speed={1}
          intensity={1.2}
          density={1}
        />
      </div>
    </MotionProvider>
  );
}
```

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
├── styles/            # Core, effect and FX styles
├── App.tsx            # Interactive documentation
└── index.ts           # Library exports
```

## Performance and accessibility

Aether caps pixel ratios, pauses off-screen particle rendering and uses deterministic geometry to avoid unnecessary regeneration. FX thumbnails render only near the viewport and are capped at 24 fps; the main stage can run at 60 fps. Reduced-motion preferences and the global motion pause freeze generative scenes on a readable frame.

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
