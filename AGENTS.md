# Working on Keyflow

Keyflow is a local-first Spanish typing trainer for the Silakka54. Keep the interface in Spanish (Spain) and code, internal docs and tests in English. Follow the scope in docs/ROADMAP.md.

- Use Node 24, pnpm 11 and strict TypeScript. Run `pnpm install --frozen-lockfile`, then `pnpm dev`.
- Keep the engine deterministic. Supply monotonic times from the caller. Evaluate only committed text from the training field. Never capture global keystrokes or transmit training data.
- Keep physical IDs, geometry, firmware codes, OS legends and finger assignments separate. Preserve the 54 switch centres, column stagger and thumb angles. Check the source links in docs/ARCHITECTURE.md before changing geometry.
- Version IndexedDB migrations. Preserve local history and keep lesson IDs stable when editing the course.
- Run `pnpm test`, `pnpm build` and `pnpm e2e`. For browser setup see README.md. Check strict correction, focus loss and reload. Inspect all four desktop sizes and a narrow screen after visual changes.
- Update the relevant docs, changelog and devlog. Use real browser screenshots and relative paths. Keep generated output and secrets out of Git.
