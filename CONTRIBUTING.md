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
