<div align="center">
  <img src="docs/assets/demo.png" alt="Aether Motion — cinematic motion primitives for React" width="100%" />

  # Aether Motion

  **Make the web feel alive.**

  Eight cinematic motion primitives for React + TypeScript.<br />
  WebGL atmosphere, 3D particles, scroll stories and micro-interactions — with readable source.

  [![CI](https://github.com/panxing318/aether-motion/actions/workflows/ci.yml/badge.svg)](https://github.com/panxing318/aether-motion/actions/workflows/ci.yml)
  [![License: MIT](https://img.shields.io/badge/License-MIT-d6ff5f.svg)](LICENSE)
  [![React 19](https://img.shields.io/badge/React-19-61dafb.svg)](https://react.dev)
  [![TypeScript](https://img.shields.io/badge/TypeScript-ready-3178c6.svg)](https://www.typescriptlang.org)

  **[Live demo](https://panxing318.github.io/aether-motion/) · [Quick start](#quick-start) · [Effects](#the-collection) · [Contributing](CONTRIBUTING.md)**

</div>

## Why Aether?

Most animation demos stop at “looks good in a GIF.” Aether is built to be taken apart, understood and shipped.

- **Eight useful primitives** — not eighty near-identical variants.
- **Real source beside every demo** — inspect and copy it from the playground.
- **No stock footage or image downloads** — the visual system is generated with WebGL, SVG and CSS.
- **Motion with manners** — reduced-motion fallbacks, keyboard-friendly controls and touch support.
- **Performance-aware** — capped pixel ratios, deterministic geometry and off-screen rendering pauses.
- **MIT licensed** — use it in personal and commercial work.

## The collection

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

Open the local URL printed by Vite. Every demo includes a **View source** button.

### Use a primitive in your project

Copy the relevant component from `src/components/effects`, its dependencies and `src/styles/effects.css`. Install the peer libraries:

```bash
npm install react react-dom motion three
```

```tsx
import { AuroraBackground, MagneticButton, MotionProvider } from './aether';
import './aether/styles/effects.css';

export function Hero() {
  return (
    <MotionProvider>
      <section style={{ position: 'relative', minHeight: '80vh', overflow: 'hidden' }}>
        <AuroraBackground colors={['#183d32', '#7653a6', '#d6ff5f']} />
        <div style={{ position: 'relative', padding: '15vh 8vw' }}>
          <h1>Your idea, with atmosphere.</h1>
          <MagneticButton showArrow>Start creating</MagneticButton>
        </div>
      </section>
    </MotionProvider>
  );
}
```

A packaged npm release is on the [roadmap](#roadmap). The source-first workflow is available today and keeps customization simple.

## Scripts

```bash
npm run dev        # Start the playground
npm run build      # Type-check and build the demo
npm run preview    # Preview the production build
npm test           # Run geometry and motion-math tests
npm run build:lib  # Bundle the component library with tsup
```

## Project structure

```text
src/
├── components/
│   ├── effects/       # Copy-ready motion primitives
│   └── ui/            # Playground, source dialog and motion controls
├── hooks/             # Responsive helpers
├── lib/               # Deterministic geometry and motion math
├── styles/            # Effect and playground styles
├── App.tsx            # Interactive documentation
└── index.ts           # Library exports
```

## Performance and accessibility

Aether caps WebGL pixel ratios, pauses particle rendering off-screen, and uses deterministic point clouds to avoid unnecessary regeneration. The demo provides a global motion pause. Components also respond to `prefers-reduced-motion`; scroll scenes become readable static layouts when reduced motion is requested.

For production, profile on your target devices and tune particle count, shader complexity and section length to your content. A smooth demo is a starting point, not a substitute for device testing.

## Design research

The initial direction draws on public interaction patterns seen across Motion, GetLayers, ScrollHaus and Aurelia Sites. Where public metrics exist, they informed the selection: GetLayers listed Relay (387 likes), Lumière (366), Hale & Hone (355), Mirror Hall (176), Tunnel Gallery (154) and Cards Cascade (115) when reviewed on 2026-12-17.

**No proprietary template source, prompt pack, image, video or frame sequence is redistributed here.** Implementations and artwork in this repository were written for Aether. See [docs/research.md](docs/research.md) for links, selection notes and license boundaries.

## Roadmap

- [ ] Publish the component package to npm
- [ ] Add a copy-component CLI
- [ ] Add keyboard-navigable scene controls
- [ ] Add Vue and Svelte adapters
- [ ] Add automated browser and mobile visual checks
- [ ] Grow the collection through community contributions

## Contributing

Good contributions are specific: a new motion idea, a measurable performance improvement, an accessibility fix or a clearer guide. Read [CONTRIBUTING.md](CONTRIBUTING.md) and open an issue before building a large feature.

If Aether saved you time or sparked an idea, **star the repository and share what you made**.

## License

[MIT](LICENSE) © 2026 Muyan. Third-party libraries retain their own licenses.
