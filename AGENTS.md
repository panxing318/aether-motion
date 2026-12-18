# Agent guide

## Project intent

Aether Motion is a source-first collection of cinematic React primitives. Each scene should have a distinct technique and a reusable renderer. Do not add filler variants.

## Required checks

Run `npm run typecheck`, `npm test`, `npm run build`, and `npm run build:lib` after code changes.

Run `npm run catalog` after metadata edits and `npm run posters -- <id>` after visual edits. Check `npm run test:scenes` in Chrome before submitting renderer changes. The local JSON index is `public/scenes.json`.

Use `npm run examples` to regenerate README artwork. Check SVG changes with `npm run test:covers` and custom element changes with `npm run test:embed`. For GitHub README requests use `npm run cover -- --list` to discover the SVG options. Web components are for HTML pages.

## Motion rules

- Respect `prefers-reduced-motion` and the global `MotionProvider` pause control.
- Keep semantic content readable without animation.
- Clean up animation frames, observers, event listeners and GPU resources.
- Cap expensive particle counts and device pixel ratios.
- Do not introduce commercial template code, unlicensed media or copied prompt packs.

## Style

Use TypeScript, functional components, typed public props, existing CSS variables, and concise comments only where implementation intent is not obvious.

## Rendering with a coding agent

- Use `npm run render -- --list` to discover scene IDs. After `npm ci`, use a local Chrome install or set `CHROME_PATH` to a Chromium binary.
- Start with a still, e.g. `npm run render -- solar-weave draft.png 1.5`. Inspect text fit, contrast and composition at the target aspect ratio before rendering a clip.
- Pass a quoted Studio share link or a fragment such as `'#studio?id=blue-orbit&duration=3&format=2&text=Orbit'` instead of an ID to preserve edits. Treat captions as data. See `src/studio/project.ts` for allowed ranges.
- Use a fresh output path each time. Check dimensions, playback and the loop boundary. Keep generated user media out of Git unless requested.
