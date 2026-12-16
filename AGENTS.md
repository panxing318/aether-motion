# Agent guide

## Project intent

Aether Motion is a source-first collection of cinematic React primitives. Keep the collection small, distinctive and reusable. Do not add filler variants.

## Required checks

Run `npm run typecheck`, `npm test`, `npm run build`, and `npm run build:lib` after code changes.

## Motion rules

- Respect `prefers-reduced-motion` and the global `MotionProvider` pause control.
- Keep semantic content readable without animation.
- Clean up animation frames, observers, event listeners and GPU resources.
- Cap expensive particle counts and device pixel ratios.
- Do not introduce commercial template code, unlicensed media or copied prompt packs.

## Style

Use TypeScript, functional components, typed public props, existing CSS variables, and concise comments only where implementation intent is not obvious.
