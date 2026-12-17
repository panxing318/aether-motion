# Notes on motion and interaction

The gallery uses original artwork and shader code. These references informed design decisions. Dependencies and licenses are tracked separately in [NOTICE](../NOTICE.md).

## Spatial form

- [Three.js tube frames](https://github.com/mrdoob/three.js/blob/dev/src/geometries/TorusKnotGeometry.js) and [Drei transmission](https://github.com/pmndrs/drei/blob/master/src/core/MeshTransmissionMaterial.tsx) prompted experiments in changing a cross-section along a path and separating color by viewing angle. [Prism Fold](../src/art/surface.ts) sweeps a pleated ellipse and uses procedural light strips. Its coating is an artistic reflection model.
- [LUME](https://github.com/lume/lume/blob/develop/src/core/Element3D.ts) shows how nested transforms compound. Gilded rotates each vane locally before the assembly turns towards the pointer.
- [Two.js](https://github.com/jonobr1/two.js/blob/dev/src/path.js) and [Manim](https://github.com/ManimCommunity/manim/blob/main/manim/animation/composition.py) informed the separation of path geometry and timing. Phosphor samples a pair of oscillators, while Drift Atlas connects simulated paths to a live histogram.

## Choreography

- [Motion Canvas](https://github.com/motion-canvas/motion-canvas/blob/main/packages/core/src/flow/sequence.ts), [Motion](https://github.com/motiondivision/motion/blob/main/packages/motion-dom/src/utils/stagger.ts) and [Anime.js](https://github.com/juliangarnier/anime/blob/master/src/utils/stagger.js) offer complementary ways to offset a sequence. Echo Array computes phase from each tile’s radial distance. No queue of timers is needed to play it backwards.
- [Ola](https://github.com/franciscop/ola), [TweenJS](https://github.com/CreateJS/TweenJS), [Shifty](https://github.com/jeremyckahn/shifty) and [Lottie Web](https://github.com/airbnb/lottie-web) informed the study of interpolation and adjacent animation steps. Redline uses a continuous eased value and a separate carry window for each digit. The editor does not import Lottie files.

## From preview to output

- [Nekt0](https://nekt0-astra.vercel.app/) and [MotionSites](https://motionsites.ai/) inspired the short path from viewing a work to reusing its settings. Every stored thumbnail comes from the same drawing functions as its playable scene.
- [Konva](https://github.com/konvajs/konva) inspired direct positioning. Caption positions are normalized to the frame and can also be changed with sliders.
- [Remotion Skills](https://github.com/remotion-dev/skills) informed the explicit time input for frames and the terminal workflow. [gifenc](https://github.com/mattdesl/gifenc) is the actual GIF encoder used by Studio.
- The [3D tools](https://x.com/unicodef1wn/status/2133094492047560895), [quantitative models](https://x.com/Dan1ro0/status/2133330517143810314) and [animation tools](https://x.com/brunosolenne/status/2133269632144519411) threads helped select the visual studies. Drift Atlas uses synthetic random walks for illustration only.

## Four reading paths through the expanded collection

| Starting point | What to inspect in Aether Motion |
| --- | --- |
| [3D tools](https://x.com/unicodef1wn/status/2133094492047560895) | [React Three Fiber](https://github.com/pmndrs/react-three-fiber) and [SuperSplat](https://github.com/playcanvas/supersplat) helped frame the separation of render time from camera motion. [Clouds](../src/works/clouds.ts) uses perspective division, depth-scaled soft footprints and additive compositing. [gsplat](https://github.com/nerfstudio-project/gsplat) projects anisotropic Gaussian primitives. Our much smaller point renderer uses circular sprites generated from equations. It does not train a model or load a scanned scene. |
| [Ten quantitative models](https://x.com/Dan1ro0/status/2133330517143810314) | Follow the [pure numerical functions](../src/works/models.ts) into the [animated plots](../src/works/quant.ts). The examples cover sampled tail loss, GARCH, hidden state filtering, event intensity, Gaussian updating, Kalman filtering, linear impact, queue imbalance, inventory skew and execution curves. Each illustration uses a simplified model and synthetic inputs. There is no live trading, forecasting or backtesting service. |
| [Animation tools](https://x.com/brunosolenne/status/2133269632144519411) | The [mechanics studies](../src/works/mechanics.ts) link rotations to waveforms, draw ray paths and project four-dimensional geometry. The [type studies](../src/works/lettering.ts) use spatial offsets, masks and per-glyph timing. The same time input drives previews and [file exports](../src/studio/export.ts). |
| [Agent animation list](https://x.com/ethanm876/status/2133277869728301491) | The first URL was shortened to `flohoeller/aff…` in the accessible text. [AffectUI](https://github.com/flohoeller/affectui) is a likely match. Its public agent-tree and model-orbit examples prompted a study of readable execution order. [Agent UI](../src/works/agents.ts) draws its own diagrams. [drawAgentTrace](../src/works/trace.ts) accepts user-provided timing data. |

The collection implements selected techniques. The broader lists also include desktop engines, 3D generation models and integrations that are outside this browser renderer.
