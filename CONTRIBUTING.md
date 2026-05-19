# Contributing to gridline

Thank you for your interest in contributing! This document covers how to set up the project locally, our coding conventions, and the process for submitting changes.

---

## Development setup

```bash
git clone https://github.com/joffewilliam/gridline.git
cd gridline
npm install
```

### Scripts

| Command | Description |
|---|---|
| `npm test` | Run the test suite once |
| `npm run test:watch` | Watch mode |
| `npm run test:coverage` | Run with coverage report |
| `npm run build` | Build the distributable |
| `npm run build:watch` | Rebuild on file changes |
| `npm run typecheck` | Type-check without emitting |
| `npm run lint` | Lint with ESLint |

---

## Project layout

```
src/
  types/      Core TypeScript interfaces (no runtime code)
  lib/        Pure utility functions — no React, no side-effects
  hooks/      React hooks built on top of lib/
  components/ React components built on top of hooks/
  index.ts    Public API surface
__tests__/    Unit and integration tests
examples/     Runnable usage examples
docs/         Markdown documentation
```

### Layering rules

- `lib/` must not import React.
- `hooks/` may import from `lib/` but not from `components/`.
- `components/` may import from both `hooks/` and `lib/`.
- Everything imported from `react-virtuoso` stays in `components/Grid.tsx`.

---

## Adding a feature

1. **Open an issue first** for anything beyond a small bug fix. Describe the use-case, not just the implementation.
2. Fork the repo and create a branch: `feat/my-feature` or `fix/issue-number`.
3. Add tests. New functionality that doesn't have tests won't be merged.
4. Keep the public API surface intentional — new props should be opt-in and default to the previous behaviour.
5. Update the relevant docs in `docs/` or the README examples section.
6. Open a pull request against `main`.

---

## Coding style

- TypeScript strict mode is enabled. No `any` in new code without a comment explaining why.
- Prefer `const` functions over `function` declarations in hooks/components.
- Hooks return named fields, not positional arrays (exception: `useState` pairs are fine).
- Write pure functions in `lib/`. If a utility needs React, it belongs in `hooks/`.
- Test file names match `__tests__/<module>.test.ts`.

---

## Commit messages

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add column pinning support
fix: correct null handling in universalCompare
docs: add inline editing example
perf: skip sort when sortState is empty
test: cover extractConstrainedValues with active filters
```

---

## Releasing

Releases are handled by maintainers via the GitHub Actions release workflow. Pushing a `vX.Y.Z` tag triggers a build, test, and publish to npm automatically.

---

## Code of conduct

Be kind. Critique ideas, not people. See [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md).
