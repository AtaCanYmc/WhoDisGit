# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

WhoDisGit is a purely client-side React 18 + TypeScript + Tailwind v4 SPA (Vite) that calls the GitHub REST API from the browser to show who doesn't follow a user back, plus repo stats. There is no backend and no router.

## Commands

```bash
npm run dev          # Vite dev server on http://localhost:3000 (opens a browser)
npm run type-check   # tsc --noEmit
npm run build        # tsc && vite build -> dist/
npm run ci           # type-check + build; run this before pushing
npm run preview      # serve the production build
```

`make <target>` wraps the same scripts. There is no test runner and no linter: strict `tsc` (including `noUnusedLocals` and `noUnusedParameters`) is the only static check. The Husky pre-commit hook runs type-check and build.

CI also fails on broken relative links in any `*.md` file (inline script in `.github/workflows/ci.yml`).

Every push to `main` deploys to GitHub Pages. Vite's `base: './'` is needed because the site is served from a sub-path.

## Architecture

`src/components/GithubDashboard.tsx` (~1,700 lines) holds nearly everything: all app state, API calls, set computations, snapshot logic, exports, and most of the UI. The other components receive data through props; only `RepositorySection` has substantial logic of its own (repo filtering, sorting and export). There is no state library, data-fetching library or API module.

Data flow, all inside `GithubDashboard`:

1. `runAnalysis(username, pat)` is the single entry point, called by the form and, when `?username=` is in the URL, by the mount effect. It fetches the profile, then followers, following and repos in parallel.
2. `fetchAllPages` pages sequentially through followers/following and throws `ApiError`-shaped objects. `fetchReposAndStars` is best-effort: it swallows errors and stops at 5 pages (500 repos), so star and fork totals are partial for larger accounts.
3. Unfollowers, fans and mutuals are never stored; they are `useMemo` derivations using `Set`s of lowercased logins. Always compare logins lowercased.
4. `currentList` applies the active tab, search and sort. Exports write `currentList`, i.e. what the user currently sees.

Adding a network tab means extending `ActiveTab` in `src/types/github.ts`, the `currentList` branches, and the tab UI.

**Snapshots**: the first analysis of a user saves a baseline to `localStorage` under `whodisgit_snapshot_<lowercased login>`. Later runs diff against it but do not overwrite it; only the "save baseline" button does.

**URL params**: `username`/`user`, `pat`/`token`, and `raw=1`, which replaces the dashboard with a JSON view through an early return. The token is stripped from the URL on mount and must stay out of browser history.

**Rate limits**: a 403 sets `ApiError.rateLimitReset` (Unix seconds), which drives the countdown in `RateLimitBanner`. Unauthenticated quota is 60 requests/hour, and `StrictMode` runs the mount effect twice in dev, so `?username=` links cost double there.

**Theme**: dark mode is a `.dark` class on `<html>` via `@custom-variant` in `src/index.css` (there is no Tailwind config file). The initial-theme logic exists twice, in an inline anti-flash script in `index.html` and in `GithubDashboard`; keep them in sync.

**Export code is duplicated** in `GithubDashboard` (users) and `RepositorySection` (repos), including `sanitizeCsvCell`. A new format or a fix usually has to go in both.

## Project rules

- Every user-facing string goes in `src/i18n/translations.ts`: add the key to `TranslationSchema` and to all 5 locales (`tr`, `en`, `es`, `de`, `fr`). The default language is Turkish. Many code comments are in Turkish too.
- Put shared types in `src/types/github.ts`; avoid `any`.
- Style for both light and dark (`dark:`).
- Network calls go only to `https://api.github.com`: no telemetry or other third-party endpoints. The app is read-only and must not request write scopes.
- Persist the PAT and username only when "remember me" is on.
- Keep the existing security guards: CSV cells through `sanitizeCsvCell` (formula injection), and user-supplied profile URLs through `sanitizeExternalUrl`.

## Commits and releases

Use Conventional Commits (`feat(scope): ...`) and branches named `feature/`, `fix/`, `chore/` or `docs/` off `main`.

Release Please derives versions from commit messages and updates `CHANGELOG.md`, `package.json`, `src/version.ts`, `public/manifest.json`, and the lines marked `x-release-please-version` in other files. Don't bump versions by hand or remove those markers.

## Docs

`docs/` covers architecture, API integration, theming/i18n and deployment, but some details have drifted from the code (for example the type definitions, the recent-searches storage key, which is really `whodisgit_recent`, and the `Language` type, which lives in `translations.ts`). Trust the source when they disagree.
