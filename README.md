# Keyflow

**[Open Keyflow in your browser](https://jserraemilio.github.io/keyflow/)** · No installation required.

Keyflow is a Spanish touch-typing trainer for the Silakka54 split keyboard. Version 0.1.0 teaches the home row in six lessons and 18 short drills. It runs locally and works with a conventional Spanish QWERTY keyboard too.

![Keyflow training screen](docs/devlog/assets/v0.1.0/training.png)

## Run locally

Use Node.js 24 and pnpm 11.25.0. If needed, install pnpm with `npm install --global pnpm@11.25.0`.

```sh
git clone https://github.com/jserraemilio/keyflow.git
cd keyflow
pnpm install --frozen-lockfile
pnpm dev
```

Open the local address printed by Vite. Start typing directly. A dot stands for a space. After a mistake, type the expected character again. Press Esc to pause and choose **Continuar** to resume. Use **Lecciones** to switch lessons and the question mark next to the title to read instructions or choose a drill.

There is no account, backend or telemetry. Fonts are bundled locally. Finished drills and preferences live in IndexedDB for the current browser profile and origin. Changing the local port or opening a different browser will show separate progress. Clearing site data removes it.

## Build and test

```sh
pnpm build
pnpm preview
pnpm test
pnpm exec playwright install chromium
pnpm e2e
```

The build checks strict TypeScript and creates `dist/`. The standalone Playwright suite starts Vite on port 5173 or reuses the project server there. To use a system Chromium instead of downloading one, run `CHROMIUM_PATH=/usr/bin/chromium pnpm e2e`. Set `CAPTURE=1` to refresh the five devlog images. Review the images before committing them.

## GitHub Pages

GitHub Pages serves the root of the `gh-pages` branch over HTTPS. The source remains on `main`. Vite emits relative paths so that the app, fonts and logo work under `/keyflow/`. Local sessions and the hosted site use different origins and do not share progress.

To publish a new version, run the tests and `pnpm build` on the intended source revision. In a separate clean checkout of `gh-pages`, replace the previous build with the contents of `dist/`, keep `.nojekyll`, and push the release commit to `gh-pages`. Check the Pages deployment and verify the live exercise after a reload. Pushing to `main` alone does not publish a release.

## Project notes

React, Vite, TypeScript, Tailwind CSS v4, Lucide, Dexie, Vitest and Playwright. Component state is local to the trainer. The typing engine has no UI dependencies.

- [Architecture and hardware sources](docs/ARCHITECTURE.md)
- [Learning and scoring](docs/LEARNING.md)
- [Release notes and screenshots](docs/devlog/v0.1.0.md)
- [Roadmap](docs/ROADMAP.md) and [changelog](CHANGELOG.md)

The keyboard mapping is provisional. The browser cannot identify your actual finger or resolve firmware-only layer changes.
