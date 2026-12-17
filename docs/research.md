# Design research and license boundaries

Reviewed: **2026-12-17**.

## Selection signals

### GetLayers

Public like counts on the homepage made these the clearest popularity signals:

| Public entry | Likes at review | Pattern carried into Aether |
| --- | ---: | --- |
| Relay | 387 | Product-first motion hierarchy |
| Lumière | 366 | Cinematic atmosphere |
| Hale & Hone | 355 | Editorial pacing and tactile detail |
| AI Studio | 351 | Technical visual language |
| Mirror Hall | 176 | Spatial carousel thinking |
| Tunnel Gallery | 154 | Depth and camera-led scenes |
| Cards Cascade | 115 | Stacked-to-spread card choreography |
| Tress | 41 | Interactive procedural colour |

GetLayers also documents performance, responsive layouts, reduced-motion considerations and source-first workflows. Those engineering constraints informed Aether's implementation checklist.

Sources:
- https://www.getlayers.ai/
- https://www.getlayers.ai/docs
- https://www.getlayers.ai/terms-of-use

### Motion / Edok Studio

The public catalogue demonstrates two useful approaches to scroll storytelling: frame-sequence scrubbing for camera-heavy footage and real-time 3D for lighter product scenes. Aether uses original DOM/CSS and real-time particle scenes rather than copying any frame sequence or template.

Sources:
- https://motion.edokstudio.com/
- https://motion.edokstudio.com/templates
- https://motion.edokstudio.com/license

### ScrollHaus

The curated showcase emphasizes preview-first discovery, reversible scroll interaction, 3D characters and bold type. It does not expose comparable public like counts on the catalogue cards reviewed, so no popularity numbers are claimed here.

Sources:
- https://scrollhaus.ai/
- https://scrollhaus.ai/license/
- https://github.com/amj1994/scrollhaus-free

### Aurelia Sites

Aurelia presents a prompt-driven React/Tailwind workflow and a broad template taxonomy. The public template page did not expose ratings or collection counts during review, so it informed workflow rather than a popularity ranking.

Sources:
- https://aureliasites.com/
- https://aureliasites.com/templates
- https://aureliasites.com/terms

## Second-wave research — FX200

The 0.3 expansion also reviewed Motion's public spring, gesture and scroll-linked animation guidance, the current GetLayers gallery, and the Codrops tutorial/playground indexes. These sources suggested directions such as velocity-aware physics, liquid metaballs, holographic cloth, dot globes, kinetic type, texture displacement, particle trails, PS1-style geometry and optical interference.

Aether translates those broad techniques into independent Canvas algorithms. The second wave adds 25 renderer families and 100 presets; it does not reuse the referenced implementations. Reaction Field is explicitly reaction-inspired rather than a Gray–Scott simulator, and Voxel Cube uses original perspective projection rather than a copied 3D scene.

Additional public references:

- https://motion.dev/
- https://motion.dev/docs/react
- https://www.getlayers.ai/
- https://www.codrops.com/codrops/category/tutorials/
- https://www.codrops.com/codrops/category/playground/

## What is and is not included

Aether contains **new implementations** of general interaction techniques: procedural gradients, point clouds, sticky scroll scenes, card fans, horizontal galleries, magnetic buttons, tilt cards and masked typography.

It does **not** contain proprietary source code, paid prompts, downloaded templates, media, frame sequences, brand assets or copies of the named commercial designs. Public descriptions and visible interaction patterns were used as research references only.

The reviewed commercial licenses generally permit building customized end sites but restrict redistributing the underlying templates, prompts or source libraries. This repository therefore uses an independent MIT-licensed implementation. Anyone adding third-party material in a pull request must document its license and redistribution rights.
