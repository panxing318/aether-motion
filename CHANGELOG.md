# Changelog

## 0.5.0

- Make animated GitHub README covers in the browser, in the single-file offline editor, or from a standalone Node CLI.
- Add 12 original SVG designs, eight color palettes, reduced-motion support, public repo import and editable SVG round trips.
- Add the `aether-motion/covers` entry point and a framework-free custom element for all 80 original motion scenes.
- The landing page now opens the cover editor. The existing player is available at `#showcase`. Studio links remain valid.

## 0.4.0

- Add 68 new works including procedural sculptures, optical shaders, projected particles, kinetic type, mathematical models, physical systems and agent diagrams.
- Search and filter 80 works, open an editor directly and browse the [source index](docs/catalog.md).
- Export a self-contained HTML player from Studio or the CLI.
- Expose `drawAgentTrace`, `sampleTrace`, `TraceSpan` and `models`.
- Add poster generation, a public JSON catalog and checks for duplicate frames and stale metadata.

## 0.3.0

- Replace FX200 with twelve original interactive works and a full-window showcase.
- Add four WebGL 2 works, motion previews, favorites, per-scene editing and scene-specific controls.
- Add a browser check for repeatable frames across three aspect ratios.
- Remove FxCanvas, the FX catalog, legacy renderers and their TypeScript snippet API. Use MotionScene and projectFor for new code.

## 0.3.0 — 2026-12-17

### Added

- FX200 collection: 200 runnable presets and 50 original renderer families, with 40 effects in each category.
- 25 new renderer families covering liquid optics, holographic cloth, dot globes, voxel scenes, neural pulses, kinetic typography, generative circuits, terrain, ocean, clouds and auroras.
- English, 中文, 日本語 and Español interfaces with automatic browser-language detection and persistent selection.
- One-click TSX snippets containing the current effect, palette, speed, intensity and density.
- Core and advanced renderer source dialogs.
- Space to pause and F to toggle fullscreen while the effect stage is focused.
- Snippet-generation tests and expanded 200-effect catalog integrity tests.

### Changed

- Default stage now showcases the new real-time Voxel Cube renderer.
- Preserved `#fx100` as a legacy anchor while introducing the `#fx200` lab URL.
- Updated project metadata, research notes and documentation for the developer reference workflow.

## 0.2.0 — 2026-12-17

### Added

- FX100 playground with 100 runnable generative presets across five categories.
- 25 original Canvas renderers covering optics, particles, typography, generative art and scenes.
- Live speed, intensity, density and six-palette controls.
- Fullscreen, random, previous/next, pause and keyboard stage navigation.
- Search, category filters and locally persisted favorites.
- Viewport-aware thumbnail rendering with capped frame rates.
- `FxCanvas`, catalog, palette and renderer library exports.
- Catalog integrity tests for all 100 presets and 25 renderer families.

### Changed

- Refocused the homepage and documentation around the FX100 collection.
- Kept the original eight motion primitives as a separate core collection.

## 0.1.0 — 2026-12-17

### Added

- Interactive documentation and source-copy workflow.
- WebGL `AuroraBackground` with three configurable palettes.
- Three.js `ParticleField` with orb, torus and galaxy morphing.
- Reversible `ScrollStory`, `CardCascade` and `HorizontalGallery` scenes.
- `MagneticButton`, `TiltCard` and `SplitText` micro-interactions.
- Reduced-motion fallbacks and a global motion pause.
- Deterministic geometry and motion-math tests.
- Library bundling, CI and GitHub Pages deployment workflows.
- MIT license, contribution guide and design-research notes.
