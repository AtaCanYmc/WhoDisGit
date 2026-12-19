# Local Development

This page covers prerequisites, commands, local servers, checks and common development tasks. For contribution rules see [Contributing](Contributing.md) and [Development Workflow](Development-Workflow.md).

## Prerequisites

- Node.js: `engines` allows `^22.22.2 || ^24.15.0 || >=26.0.0`. CI tests Node 22, 24 and 26. Browser tests and deployment use Node 24.
- npm
- Git

Playwright browser tests need Chromium installed once:

```bash
npx playwright install chromium webkit firefox
```

## Setup

```bash
git clone https://github.com/AtaCanYmc/WhoDisGit.git
cd WhoDisGit
npm install
npm run dev
```

`npm run dev` starts Vite on `http://localhost:3000` and opens a browser. The dev server is for fast iteration and does not include the production Content Security Policy, because hot reload needs inline scripts and a WebSocket connection.

## Commands

| Command | What it does |
| :--- | :--- |
| `npm run dev` | Vite dev server on port 3000, opens browser |
| `npm run build` | `tsc` then `vite build`, outputs `dist/` |
| `npm run preview` | Serves the built `dist/` with Vite preview, default port 4173 |
| `npm run type-check` | `tsc --noEmit` using the TypeScript 7 native compiler |
| `npm run lint` | ESLint including layer rules, `no-console` and no `any` |
| `npm test` | Vitest unit and integration tests in Node or jsdom |
| `npm run test:watch` | Vitest watch mode |
| `npm run test:coverage` | Vitest with v8 coverage and thresholds |
| `npm run test:e2e` | Playwright against a fresh production build on port 4179 |
| `npm run ci` | `type-check`, `lint`, `test:coverage`, `build`, `check:size`; also the Husky pre-commit hook |
| `npm run deploy` | `predeploy` builds, then `gh-pages -d dist` publishes manually |
| `make <target>` | Shortcuts such as `make dev`, `make ci`, `make preview`, `make deploy` |

Run one test folder or one test name:

```bash
npx vitest run src/domain
npx vitest run -t "rename"
npx playwright test -g "focus"
```

## Ports and servers

| Server | Port | Notes |
| :--- | ---: | :--- |
| Vite dev | 3000 | Opens browser, no build CSP |
| Vite preview | 4173 by default | Use `--port 4180 --strictPort` for the documented performance runs |
| Playwright preview | 4179 | Config builds and starts preview fresh, `reuseExistingServer: false` |

## TypeScript packages

The project keeps two TypeScript packages intentionally:

- `@typescript/native` aliased as `typescript@^7.0.2` provides the `tsc` binary used by build and type-check.
- `typescript` is aliased to the TypeScript 6 compatibility package so `typescript-eslint` works while it does not support version 7.

Do not merge them until `typescript-eslint` supports version 7.

## CSP in local development

The Content Security Policy is injected only in production builds by `vite.config.ts`. To test CSP behavior, relative asset paths, GitHub Pages sub-path serving and browser tests:

```bash
npm run build
npm run preview
```

or run the Playwright suite. Browser tests fail on any page error, CSP violation or request to an unexpected host.

## Pre-commit hook

Husky runs `npm run ci` before commits. Expect type-check, lint, coverage tests and build to run on every commit. Keep the hook fast by not adding redundant work to `ci`.

## Manual deployment fallback

If workflows are unavailable, `npm run deploy` or `make deploy` builds and pushes `dist/` through the `gh-pages` package. Normal deployments go through GitHub Actions. See [Deployment](Deployment.md).

## Working with documentation

The wiki clone is separate from the main repository. Repository docs live in `docs/` and are validated for relative links inside CI with a Python script. When behavior changes, update the matching canonical document, for example `docs/ARCHITECTURE.md`, `docs/STORAGE.md`, `docs/TESTING.md` or the design documents.

## Common issues

- **Port already in use:** stop the other server or pass a different strict port where supported.
- **Playwright missing browser:** run `npx playwright install chromium webkit firefox`.
- **Font or CSP errors only after build:** check `vite.config.ts` policy directives and reload the preview, not just the dev server.
- **Tests that need DOM:** add `// @vitest-environment jsdom` at the top of the file. Default environment is Node.
- **MSW handlers matching unexpectedly:** order specific handlers before generic ones; MSW uses the first match.
- **Node version mismatch:** check `node -v` against `engines` and CI Node 24.

## Related pages

[Testing](Testing.md) | [Contributing](Contributing.md) | [Development Workflow](Development-Workflow.md) | [Deployment](Deployment.md) | [Project Structure](Project-Structure.md)
