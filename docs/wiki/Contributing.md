# Contributing

Contributions are welcome. The canonical guide is [CONTRIBUTING.md](https://github.com/AtaCanYmc/WhoDisGit/blob/main/CONTRIBUTING.md), with community standards in [CODE_OF_CONDUCT.md](https://github.com/AtaCanYmc/WhoDisGit/blob/main/CODE_OF_CONDUCT.md). This page summarizes the rules that most often affect a change.

## Before you start

- Read [Architecture](Architecture.md) and [Local Development](Local-Development.md).
- Check [Known Limitations](Known-Limitations.md) and the [Roadmap](Roadmap.md) so work does not duplicate an open milestone without coordination.
- For security issues, do not open a public issue. Follow [Security](Security.md) and report privately.
- Questions and feature discussion can use [GitHub Discussions](https://github.com/AtaCanYmc/WhoDisGit/discussions).

## Branches and commits

Branch from `main` with a lowercase descriptive name:

| Prefix | Use |
| :--- | :--- |
| `feature/` | New capability or enhancement |
| `fix/` | Bug fix |
| `chore/` | Tooling, dependencies or workflow |
| `docs/` | Documentation only |

Commits follow [Conventional Commits](https://www.conventionalcommits.org/) 1.0.0:

```text
<type>(<scope>): <short imperative summary>
```

Allowed types include `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test` and `chore`. Release Please reads these messages to build the changelog and version bump, so write them for users, not just for the diff.

## Code rules

1. **Types:** strict TypeScript, no `any`, no `console`. Put shared contracts in `src/types/github.ts`.
2. **Layers:** `domain`, `services`, `storage`, `shared/security` and `shared/export` must not import React. `app`, `features` and shared components must not call `fetch` or `localStorage` directly. ESLint enforces these rules in `eslint.config.js`.
3. **Completeness:** a partial dataset can never prove a relationship, create a snapshot or be compared with one. Missing data is shown as unknown, never zero.
4. **Identity:** match accounts by numeric GitHub ID, with login fallback only when an ID is missing.
5. **Translations:** every user-facing string must exist in all five locales (`tr`, `en`, `es`, `de`, `fr`) in `src/i18n/translations.ts`, with Turkish as the default.
6. **Styling:** use semantic roles from `src/index.css` such as `bg-surface`, `text-muted` and `text-small`. Raw Tailwind palette classes fail `src/theme.test.ts`.
7. **Privacy:** never store tokens, put them in URLs or logs, or send data to third parties. API calls go only to `https://api.github.com`. The contribution chart from `ghchart.rshah.org` is the single third-party image and needs explicit consent.
8. **Exports and links:** use `exportRows` for exports and `toSafeExternalUrl` for external links.
9. **Tests:** cover new behavior and bug fixes. Tests must not contact the network; use `src/test/fakeGithub.ts`.

## Pull request process

1. Run `npm run ci` before pushing. It is also the Husky pre-commit hook.
2. Run `npm run test:e2e` when changing UI, routing, CSP behavior or storage flows.
3. Rebase on the latest `origin/main`.
4. Open a pull request against `main` and fill in the template: description, changes, type of change, verification commands and checklist.
5. All CI checks must pass: type-check, lint, coverage thresholds, production build, high-severity audit, Markdown relative links and Playwright.

The pull request template asks you to confirm Conventional Commits, documentation updates, all five languages, both themes, no unnecessary dependencies and passing local checks.

## Documentation

When behavior changes, update the matching canonical repository document:

- `docs/ARCHITECTURE.md`, `docs/API_INTEGRATION.md`, `docs/STORAGE.md`, `docs/TESTING.md` or `docs/DEPLOYMENT.md`
- `ROADMAP.md` or `DESIGN_ROADMAP.md` when milestone status changes
- `CHANGELOG.md` is updated by Release Please, not by hand
- The wiki pages that describe the changed behavior

## Code of Conduct

Participation is governed by the Contributor Covenant, version 2.1. Report unacceptable behavior privately to the maintainer at `atacanymc@gmail.com`. See [CODE_OF_CONDUCT.md](https://github.com/AtaCanYmc/WhoDisGit/blob/main/CODE_OF_CONDUCT.md). For other support routes see [SUPPORT.md](https://github.com/AtaCanYmc/WhoDisGit/blob/main/SUPPORT.md).

## Related pages

[Development Workflow](Development-Workflow.md) | [Local Development](Local-Development.md) | [Testing](Testing.md) | [Architecture](Architecture.md) | [Security](Security.md) | [Credits](Credits.md)
