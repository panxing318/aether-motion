# Contributing to Aether Motion

Thanks for helping make motion on the web more thoughtful.

## Start small

1. Search existing issues before opening a duplicate.
2. Open an issue for a substantial feature so the interaction and scope can be discussed first.
3. Fork, create a focused branch and keep unrelated changes out of the pull request.

## Develop

```bash
npm install
npm run dev
npm run typecheck
npm test
npm run build
npm run build:lib
```

Node.js 20.19+ or 22.12+ is required.

## Contribution standards

- Prefer readable code over clever abstractions.
- Keep components independent and props typed.
- Support keyboard/touch where relevant and provide reduced-motion behavior.
- Avoid new media-heavy dependencies and unlicensed assets.
- Pause expensive rendering off-screen and clean up listeners, animation frames and WebGL resources.
- Include tests for deterministic geometry or utility logic.
- Update documentation when changing public props or behavior.

Do not submit copied commercial templates, prompt packs, videos, frame sequences or other material without explicit redistribution rights.

## Pull requests

Explain the user-facing change, how you tested it and any performance or accessibility trade-offs. Include a short screen recording for visual effects when practical. A maintainer may ask for a smaller scope before merging.

## Add a scene

1. Pick a renderer. For a procedural Canvas scene, add a typed `Work` to the corresponding module in [src/works](src/works). The origin is the frame center. The shorter edge is 1080 drawing units. Use `f.t` for radians and `f.u` for cycle progress. Derive randomness from stable seeds.
2. For a GPU scene, supply the surface function in [forms.ts](src/works/forms.ts) or the fragment body in [light.ts](src/works/light.ts). Test with the WebGL 2 context and preview fallback.
3. Keep IDs stable and unique. Describe the visual technique in the note. If adding a group, update the category labels and the source mapping in `scripts/catalog.mjs`.
4. Run `npm run posters -- your-id` and `npm run catalog`. Review the inserted preview, source link and Studio URL. Update the expected collection size in the project test and both READMEs.
5. Run the checks above and `npm run test:scenes` with Chrome. Run `npm run player` to refresh offline exports if you change renderer code while the dev server is running.

## Add an SVG cover

1. Implement an `Art` in [src/covers](src/covers). Return an SVG fragment with a legible first frame, local geometry and CSS keyframes. Keep the subject near the right third of the 1200 × 400 viewBox so the title stays legible. Keep user input out of the fragment.
2. Register the design and default palette in `core.ts`. Give it an example in `scripts/examples.mjs` and run `npm run examples`. Update the expected design count and README.
3. Run `npm run test:covers` and check both orientations. Use `npm run test:embed` for changes to the web component. Both commands use Chrome or `CHROME_PATH`.
