# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

WhoDisGit is a purely client-side React 18 + TypeScript + Tailwind v4 SPA (Vite) that calls the GitHub REST API from the browser to show who doesn't follow a user back, plus repo stats. There is no backend and no router.

## Commands

```bash
npm run dev            # Vite dev server on http://localhost:3000 (opens a browser)
npm run ci             # type-check, lint, tests with coverage, build, size limits; also the pre-commit hook
npm run lint
npm test               # unit and integration tests
npx vitest run src/domain          # one folder or file
npx vitest run -t "rename"         # tests by name
npm run test:e2e       # Playwright against a fresh production build
npm run test:visual    # screenshots compared with origin/main
npm run check:lighthouse
```

Browser tests need `npx playwright install chromium webkit firefox` once. CI also runs `npm audit` and fails on broken relative links in any `*.md` file.

Every push to `main` deploys to GitHub Pages. Vite's `base: './'` is needed because the site is served from a sub-path.

`tsc` comes from `@typescript/native` (TypeScript 7). The `typescript` package is the TypeScript 6 compatibility build that `typescript-eslint` still needs. Don't merge them until it supports version 7.

## Architecture

Layers, enforced by `eslint.config.js`: `app` and `features` (React) use `services/github`, `storage`, `shared` and `domain`. `domain`, `services`, `storage`, `shared/security` and `shared/export` must not import React. UI code must not touch `fetch` or `localStorage`. Details and decisions: `docs/ARCHITECTURE.md`.

Flow: `useAnalysis` runs one analysis at a time and aborts the previous one. `analyzeProfile` reads the profile, splits the remaining quota (`budget.ts`), and loads the lists through `client.ts` and `pagination.ts`. Each list is a `Dataset`. Relationships and metrics are derived from datasets and never stored.

**Completeness is the central invariant.** A `Dataset` is `complete` or `partial`. `computeRelationships` returns `null` for anything a partial list cannot prove, and `null` must never be shown as zero. Partial data must never become a snapshot or be compared with one.

**Identity** is the numeric GitHub ID. Logins are only a fallback when an ID is missing (`createIdentityMatcher`).

**Pagination** ends when there is no `next` link. Never infer the end from page length.

**Snapshots**: one baseline per user ID, changed only by the user after the first save. Entries from release 1.1 are read but never modified (`docs/STORAGE.md`).

**CSP** is added to the build only (`vite.config.ts`), so check new external resources, inline scripts or inline styles with `npm run test:e2e`, not the dev server.

## Project rules

- Every user-facing string goes in a schema in `src/i18n/translations.ts` and in all 5 languages of `src/i18n/locales/` (`tr`, `en`, `es`, `de`, `fr`): `WorkspaceSchema` and `workspace-*.ts` if only results show it, else `TranslationSchema`. The default language is Turkish. The app loads one language at a time: use `t`, never import a locale. Tests use `src/test/translations.ts`.
- Style with the color and text roles from `src/index.css` (`bg-surface`, `text-muted`, `text-small`). They cover light and dark. Tailwind's own palette is removed, and `src/theme.test.ts` checks this.
- Tokens live in React state only. Never put them in storage, URLs, errors, logs or exports.
- Network calls go only to `https://api.github.com`. The contribution chart is the one third-party image and needs consent. The app is read-only: no write scopes.
- Use `exportRows` for exports and `toSafeExternalUrl` for external links.
- Tests must not reach the network. Use `src/test/fakeGithub.ts`.

## Commits and releases

Use Conventional Commits (`feat(scope): ...`) and branches named `feature/`, `fix/`, `chore/` or `docs/` off `main`.

Release Please derives versions from commit messages and updates `CHANGELOG.md`, `package.json`, `src/version.ts`, `public/manifest.json`, and the lines marked `x-release-please-version` in other files. Don't bump versions by hand or remove those markers.

## Docs

`docs/ENGINEERING_AUDIT.md` lists verified findings and open items. `ROADMAP.md` lists milestones: don't start the next one before the current one has been reviewed. Update the matching document when behavior changes.

`docs/wiki/` mirrors the GitHub Wiki pages with relative `.md` links for repository browsing. Keep it in sync with behavior changes and the canonical documents in `docs/`, `ROADMAP.md`, `DESIGN_ROADMAP.md` and `CHANGELOG.md`.
