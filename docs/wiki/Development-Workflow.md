# Development Workflow

This page traces a change from branch to production and points to the commands and checks that run along the way. For setup commands and ports see [Local Development](Local-Development.md); for contribution rules see [Contributing](Contributing.md).

## End-to-end flow

1. **Start from `main`.** Create `feature/`, `fix/`, `chore/` or `docs/` branch.
2. **Develop locally.** `npm run dev` starts Vite on port 3000. Remember that CSP is only added in production builds.
3. **Test as you go.** `npm test`, `npx vitest run <path>`, or `npx playwright test` for browser behavior. Tests never call GitHub; they use MSW fakes or the demo profile.
4. **Run the local gate.** `npm run ci` runs type-check, lint, tests with coverage and production build. Husky also runs it on commit.
5. **Review the built output.** `npm run build && npm run preview` serves `dist/` on port 4173. Verify CSP, fonts, relative paths and lazy chunks here.
6. **Open a pull request.** CI runs the Node 22, 24 and 26 `lint-and-build` matrix and `e2e`. All checks must pass. Fill in the pull request template.
7. **Merge to `main`.** Push to `main` deploys to GitHub Pages through the deploy workflow.
8. **Release.** Release Please maintains a release pull request from Conventional Commits. Merging it creates the tag, release and floating major tag.

## Checks per stage

| Stage | Command or workflow | What it verifies |
| :--- | :--- | :--- |
| Local edit | `npm run type-check` | TypeScript 7 native compiler, `--noEmit` |
| Local edit | `npm run lint` | ESLint layer rules, no `console`, no `any`, React hooks |
| Local edit | `npm test` | Unit and integration tests in Node or jsdom |
| Local edit | `npm run test:coverage` | 80 percent overall thresholds and 90 percent branch coverage in `src/domain` |
| Local edit | `npm run build` | `tsc` and Vite production build with CSP injection |
| Local gate and pre-commit | `npm run ci` | Type-check, lint, coverage tests and build |
| Browser | `npm run test:e2e` | Playwright against fresh production preview on port 4179, Chromium, WebKit and Firefox |
| CI `lint-and-build` | `.github/workflows/ci.yml` | The steps above on Node 22, 24 and 26, plus `npm audit --audit-level=high` and the relative Markdown link check on Node 24 |
| CI `e2e` | `.github/workflows/ci.yml` | Playwright with axe checks, CSP violation and unexpected host failures |
| Deploy | `.github/workflows/deploy.yml` | Build and publish `dist/` to GitHub Pages |
| Release | `.github/workflows/release-please.yml` | Release pull request, changelog, tag and major alias |

## Working rules that affect review

- **Update layers where they belong.** Calculations belong in `src/domain`, transport in `src/services/github`, storage in `src/storage`, reusable UI and export or security helpers in `src/shared`, capability UI in `src/features`, composition and routing in `src/app`. See [Architecture](Architecture.md).
- **String and locale changes.** Add keys to all five locales in `src/i18n/translations.ts`. Turkish is the default; missing translations are type errors.
- **Style changes.** Use semantic roles from `src/index.css`. `src/theme.test.ts` rejects raw Tailwind palette classes and hex values outside the stylesheet.
- **Behavior changes.** Add or update tests. For browser behavior, extend `e2e/app.spec.ts` so accessibility, CSP and host checks cover the new state.
- **Documentation changes.** Update the canonical repository document and the matching wiki page. Repository Markdown relative links are validated in CI.
- **Design changes.** The design roadmap has milestones U0 through U8 with evidence requirements in `docs/design/`. Do not mark a milestone approved without linked evidence and owner review.

## Browser test notes

- `playwright.config.ts` starts a fresh production build on port 4179 and does not reuse an existing server.
- Projects cover desktop Chrome and Pixel 7 mobile emulation.
- Every test fails on page errors, Content Security Policy violations and unexpected hosts.
- axe checks run against WCAG 2.1 A and AA in both themes. Passing axe is not full WCAG conformance. See [Accessibility](Accessibility.md).

## Documentation workflow

The wiki is a separate repository (`WhoDisGit.wiki`). Repository `docs/` are canonical for architecture, storage, API behavior and design evidence. Wiki pages summarize and link back to those documents and to `ROADMAP.md`, `DESIGN_ROADMAP.md` and `CHANGELOG.md`, rather than keeping independent roadmaps or changelogs. Changes to the wiki should be reviewed before pushing.

### Wiki maintenance options

No wiki automation is configured. Two options were evaluated:

| Option | How it would work | Auth and permissions | Assessment |
| :--- | :--- | :--- | :--- |
| Canonical source in the main repository | Move wiki-ready pages into the main repo and treat them as the single source, publishing copies to the wiki | Read-only checks need no extra token; publishing needs write access to the wiki repository | Strong single source, but relative images and curated screenshots need a build step, and wiki-only edits must be blocked or synced back |
| Scheduled drift check in the main repository | A workflow on schedule or manual dispatch compares docs, version and roadmap markers and opens an issue when the wiki may be stale | `contents: read`, `issues: write`; default `GITHUB_TOKEN` is enough | Lightweight, no auto-publish, and a maintainer approves every wiki change |
| Auto-publish to the wiki | A workflow pushes generated or curated wiki content after releases | Requires a fine-grained token or deploy key with write access to the wiki repository, stored as a secret, plus concurrency control and a validation gate | Not recommended now: it can overwrite manual edits, needs privileged credentials and would remove explicit approval before publication |

For now, wiki updates stay manual: edit the wiki clone, validate links and assets, review the diff, then push after approval. If a drift check is added later, a failed run should fail visibly through the Actions run and a notification, and it should only open or update an issue rather than writing to the wiki.

## Related pages

[Contributing](Contributing.md) | [Local Development](Local-Development.md) | [Testing](Testing.md) | [Deployment](Deployment.md) | [Release Process](Release-Process.md)
