# Testing

WhoDisGit uses Vitest for unit and integration tests and Playwright for browser tests. Tests never contact GitHub; unexpected network requests fail. Canonical repository document: [docs/TESTING.md](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/TESTING.md).

## Commands

| Command | Purpose |
| :--- | :--- |
| `npm test` | Unit and integration tests once |
| `npx vitest run src/domain` | Tests in one folder |
| `npx vitest run -t "rename"` | Tests whose name matches |
| `npm run test:coverage` | Tests with v8 coverage thresholds |
| `npm run test:e2e` | Playwright against a fresh production build |
| `npm run test:visual` | Screenshots compared with `origin/main` or another version |
| `npm run check:size` | Size limits of the build |
| `npm run check:lighthouse` | Lighthouse limits of the build |
| `npx playwright test -g "focus"` | Browser tests matching a name |

Browser tests need three browsers installed once: `npx playwright install chromium webkit firefox`.

## Test layout

- Unit tests sit next to source as `*.test.ts` or `*.test.tsx`.
- Tests run in Node.js by default. Files needing a DOM start with `// @vitest-environment jsdom`.
- `src/test/fakeGithub.ts` provides MSW handlers for the API, including `Link` headers and quota headers.
- `e2e/app.spec.ts` holds browser tests and runs against a fresh production build.
- MSW uses the first matching handler, so specific handlers must come before generic ones.

## Unit and integration coverage

Coverage is configured in `vite.config.ts` with v8:

| Scope | Threshold |
| :--- | :---: |
| Statements, branches, functions, lines overall | 80 percent each |
| Branches in `src/domain/**` | 90 percent |

Excluded from coverage: test files, `src/test/**`, `src/main.tsx`, type declarations.

Examples of what unit tests cover:

- `src/domain/domain.test.ts`: dataset completeness, count tolerance, identity matching by ID and fallback login, relationship partitioning with partial lists, 50,000 by 50,000 performance without quadratic blow-up, repository metrics, filters and sorts.
- `src/domain/conjunction.test.ts`: exact mark counts and bounds for typical, single, all-mutual, no-mutual, nested and highly uneven counts; proportional areas; incomplete layouts; comparison start; nearest mark.
- `src/domain/snapshots.test.ts`: snapshot creation rules, legacy migration, strict validation, import all-or-nothing, diff with partial data.
- `src/services/github/*.test.ts`: URL origin guard, headers, caching, in-flight dedupe, abort behavior, retries and backoff, error classification, pagination with Link headers, budget planning, schema parsing.
- `src/storage/storage.test.ts`: preference validation, legacy token purge, snapshot keys, failed writes, delete all.
- `src/shared/shared.test.ts`: URL safety, credential stripping, token redaction, CSV formula neutralization, Markdown escaping, all export formats.
- `src/i18n/translations.test.ts`: nonempty strings, placeholder interpolation, distinct error titles, counts that read correctly for one, and localized reset times across five locales.
- `src/theme.test.ts`: WCAG 2.2 AA color pairs and rejection of raw Tailwind palette classes or hex values in components.
- `src/features/analysis/*.test.tsx`, `src/features/demo/demoProfile.test.ts`, `src/app/App.test.tsx`, `src/app/route.test.ts`: hook behavior, component states, demo isolation, routing.

## Browser tests

Playwright config:

- Port 4179, `webServer` runs `npm run build` then `npx vite preview --port 4179 --strictPort`, with `reuseExistingServer: false`.
- Projects: `desktop` (Chrome), `mobile` (Pixel 7 emulation), `safari` and `iphone` (WebKit, iPhone 15 emulation) and `firefox`. Run one with `--project=desktop`.
- Fully parallel, 4 workers locally and 2 in CI, `forbidOnly` in CI, list reporter, trace retained on failure.
- Tests run against production output so CSP, relative asset paths and lazy chunks are exercised.

Global checks applied to tests include failure on a page error, a Content Security Policy violation, or a request to an unexpected host. Accessibility checks use `@axe-core/playwright` against WCAG 2.1 A and AA in both themes. Automated checks find only part of all accessibility problems; see [Accessibility](Accessibility.md).

Representative browser test scenarios from `e2e/app.spec.ts`:

- Start page, analysis of a large network without duplicate API requests (1 profile request, 12 follower pages, 12 following pages, 1 repository request in the fixture), and visible grouped counts.
- Exporting what is on screen, including the suggested file name and exported username.
- Removing a token from a link and verifying it is not sent to the host, not stored in local storage and not in the address.
- Clear errors for unknown users and load failure of the lazy result chunk.
- Demo profile opening without network requests and keeping storage clean.
- Keyboard traversal of a 10,000-row list, position announcements and focus order.
- No username leakage to the host for hash routes or legacy query links.
- Reduced motion behavior, selection, cancel and repeated search.
- Axe checks across views, themes and screen sizes.
- Touch: selecting a mark with a tap, the first tap after a drag, a second finger, and field sizes that do not trigger the zoom of iPhones.
- The start page on a phone on its side.

## CI gates

The `lint-and-build` job in `.github/workflows/ci.yml` runs on Node 24:

1. `npm ci`
2. `npm run type-check`
3. `npm run lint`
4. `npm run test:coverage`
5. `npm run build`
6. `npm run check:size`
7. `npm audit --audit-level=high`
8. Python script validating relative Markdown links across `*.md`

The separate `e2e` job runs Chromium, WebKit and Firefox in parallel, each with its own browser install. The `lighthouse` job checks the start page and the demo. On pull requests the `visual` job builds the target branch and the change on the same machine and compares 30 screenshots. It fails when the look changed, also when that was intended, and uploads the differences. Locally, `npm run ci` runs type-check, lint, coverage, build and the size limits, and Husky runs it as a pre-commit hook.

## Gaps and manual review

Not covered by automated tests:

- Real screen readers and people with disabilities.
- Safari itself. Its engine WebKit is tested, and Safari was checked by hand in the iPhone simulator.
- Real phones and performance on mid-range hardware.
- The contribution chart third-party content after consent.
- GitHub API behavior under real production load; tests use MSW fakes.

Design docs record the tested states and gaps in [docs/design/ACCESSIBILITY.md](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/design/ACCESSIBILITY.md) and [docs/design/PERFORMANCE_BUDGET.md](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/design/PERFORMANCE_BUDGET.md).

## Related pages

[Architecture](Architecture.md) | [GitHub API Integration](GitHub-API-Integration.md) | [Domain Models](Domain-Models.md) | [Development Workflow](Development-Workflow.md) | [Accessibility](Accessibility.md)
