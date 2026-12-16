<div align="center">
  <img src="docs/assets/fx100.png" alt="Aether Motion FX100 — 100 live generative effects" width="100%" />

  # Aether Motion

  **Make the web feel alive.**

  100 live generative effects + 8 cinematic motion primitives for React + TypeScript.<br />
  Canvas, WebGL, Three.js, shaders and scroll choreography — with readable source.

  [![CI](https://github.com/panxing318/aether-motion/actions/workflows/ci.yml/badge.svg)](https://github.com/panxing318/aether-motion/actions/workflows/ci.yml)
  [![License: MIT](https://img.shields.io/badge/License-MIT-d6ff5f.svg)](LICENSE)
  [![React 19](https://img.shields.io/badge/React-19-61dafb.svg)](https://react.dev)
  [![TypeScript](https://img.shields.io/badge/TypeScript-ready-3178c6.svg)](https://www.typescriptlang.org)

  **[Enter FX100](https://panxing318.github.io/aether-motion/#fx100) · [Quick start](#quick-start) · [The collection](#fx100--the-collection) · [Contributing](CONTRIBUTING.md)**

</div>

## 100 effects. Zero stock footage.

FX100 is an interactive generative-art playground, not a screenshot gallery or a list of ideas. Every preset is rendered live in your browser and can be tuned while it runs.

- **100 runnable presets** across optics, particles, typography, generative art and 3D-style scenes.
- **25 real rendering engines** with four distinct presets each — shared architecture, not 100 copy-pasted components.
- **Live controls** for speed, intensity, density and six color palettes.
- **Pointer-reactive stage** with previous/next, random, pause and fullscreen controls.
- **Search, category filters and persistent favorites** across the complete collection.
- **Keyboard navigation** — arrow keys switch effects, Space pauses and F enters fullscreen when the stage is focused.
- **Readable source** — inspect the renderer and catalog, then take the code apart.
- **MIT licensed** — use it in personal and commercial work.

## FX100 — the collection

| Category | Presets | Examples |
| --- | ---: | --- |
| Optics | 20 | Lenticular, Iris Gallery, Concave, Loupe Zoom, RGB Glitch |
| Particles | 20 | Particle Team, Particle Text, Stipple Shader, Flow Field, Orbit System |
| Typography | 20 | Vapor Type, Elastic Type, Text Morph, Gravity Type, ASCII Ripple |
| Generative | 20 | Pixel Dither, Infinite Grid, Halftone Dots, Swirl Blend, Fractal |
| Scenes | 20 | Elastic Reel, Pond Ripple, Depth Card, Blurred Rays, Warp Grid |

The original 20 requested directions are preserved as source presets and expanded into 100 named variations. The complete machine-readable collection lives in [`src/fx/catalog.ts`](src/fx/catalog.ts); all 25 Canvas renderers live in [`src/fx/renderers.ts`](src/fx/renderers.ts).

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

Open the local URL printed by Vite. Choose **Enter FX100** to launch the playground.

### Use a generative effect

Copy `src/fx/catalog.ts`, `src/fx/renderers.ts`, `src/components/lab/FxCanvas.tsx` and `src/components/ui/MotionProvider.tsx`, or use the library exports from `src/index.ts`.

```tsx
import { FxCanvas, MotionProvider, fxCatalog, fxPalettes } from './aether';
import './aether/styles/fx.css';

export function VisualStage() {
  return (
    <MotionProvider>
      <div style={{ position: 'relative', minHeight: '70vh' }}>
        <FxCanvas
          effect={fxCatalog[26]}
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
npm test           # Run catalog, geometry and motion-math tests
npm run build:lib  # Bundle the component library with tsup
```

## Project structure

```text
src/
├── components/
│   ├── effects/       # Eight copy-ready motion primitives
│   ├── lab/           # FX100 stage, canvas lifecycle and collection browser
│   └── ui/            # Playground, source dialog and motion controls
├── fx/
│   ├── catalog.ts     # 100 typed presets, categories and palettes
│   └── renderers.ts   # 25 original realtime Canvas renderers
├── hooks/             # Responsive helpers
├── lib/               # Deterministic geometry and motion math
├── styles/            # Core, effect and FX100 styles
├── App.tsx            # Interactive documentation
└── index.ts           # Library exports
```

## Performance and accessibility

Aether caps pixel ratios, pauses off-screen particle rendering and uses deterministic geometry to avoid unnecessary regeneration. FX100 thumbnails render only near the viewport and are capped at 24 fps; the main stage can run at 60 fps. Reduced-motion preferences and the global motion pause freeze generative scenes on a readable frame.

For production, profile on your target devices and tune density, renderer complexity and thumbnail count. A smooth demo is a starting point, not a substitute for device testing.

## Design research

The initial direction draws on public interaction patterns seen across Motion, GetLayers, ScrollHaus and Aurelia Sites. Where public metrics exist, they informed selection: GetLayers listed Relay (387 likes), Lumière (366), Hale & Hone (355), Mirror Hall (176), Tunnel Gallery (154) and Cards Cascade (115) when reviewed on 2026-12-17.

**No proprietary template source, prompt pack, image, video or frame sequence is redistributed here.** All renderer implementations and artwork in this repository were written for Aether. See [docs/research.md](docs/research.md) for links, selection notes and license boundaries.

## Roadmap

- [ ] Publish the component package to npm
- [ ] Add a copy-component CLI
- [ ] Add Vue and Svelte adapters
- [ ] Add automated mobile visual regression checks
- [ ] Add WebGL shader versions of selected FX100 renderers
- [ ] Grow the collection through community contributions

## Contributing

Good contributions are specific: a new motion idea, a measurable performance improvement, an accessibility fix or a clearer guide. Read [CONTRIBUTING.md](CONTRIBUTING.md) and open an issue before building a large feature.

If Aether saved you time or sparked an idea, **star the repository and share what you made**.

## License

[MIT](LICENSE) © 2026 Muyan. Third-party libraries retain their own licenses.
