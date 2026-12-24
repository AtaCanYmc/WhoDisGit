# Project Structure

This page maps the repository as it exists at version 1.4.0. For layer rules see [Architecture](Architecture.md). For local commands see [Local Development](Local-Development.md).

## Top level

```text
WhoDisGit/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   ├── PULL_REQUEST_TEMPLATE.md
│   ├── CODEOWNERS
│   ├── dependabot.yml
│   └── workflows/
│       ├── ci.yml
│       ├── deploy.yml
│       └── release-please.yml
├── .husky/pre-commit
├── assets/
│   ├── diagrams/*.svg
│   └── landing-*.webp, network-*.webp, repositories-*.webp
├── docs/
│   ├── design/
│   │   ├── evidence/
│   │   ├── tools/
│   │   ├── ACCESSIBILITY.md
│   │   ├── ART_DIRECTION.md
│   │   ├── BRAND_GUIDELINES.md
│   │   ├── DATA_VISUALIZATION.md
│   │   ├── DECISIONS.md
│   │   ├── DESIGN_AUDIT.md
│   │   ├── DESIGN_SYSTEM.md
│   │   ├── MOTION_SPEC.md
│   │   ├── PERFORMANCE_BUDGET.md
│   │   └── VISUAL_QA.md
│   ├── launch/
│   │   ├── media/
│   │   ├── AWARD_ENTRIES.md
│   │   ├── CASE_STUDY.md
│   │   └── MEDIA.md
│   ├── API_INTEGRATION.md
│   ├── ARCHITECTURE.md
│   ├── DEPLOYMENT.md
│   ├── ENGINEERING_AUDIT.md
│   ├── STORAGE.md
│   ├── TESTING.md
│   └── THEMING_AND_I18N.md
├── e2e/app.spec.ts
├── public/
├── src/
├── CHANGELOG.md
├── CONTRIBUTING.md
├── DESIGN_ROADMAP.md
├── LICENSE
├── README.md
├── ROADMAP.md
├── SECURITY.md
├── CODE_OF_CONDUCT.md
├── index.html
├── package.json
├── vite.config.ts
├── vitest setup via src/test/setup.ts
├── playwright.config.ts
├── eslint.config.js
├── tsconfig.json
├── Makefile
└── release-please-config.json, .release-please-manifest.json
```

## Source layout

```text
src/
├── app/
│   ├── App.tsx
│   ├── Dashboard.tsx
│   ├── LoadErrorBoundary.tsx
│   ├── ProfileHeading.tsx
│   ├── ResultView.tsx
│   ├── WorkspaceHeader.tsx
│   ├── route.ts
│   └── urlState.ts
├── domain/
│   ├── analytics.ts
│   ├── conjunction.ts
│   ├── dataset.ts
│   ├── relationships.ts
│   ├── snapshots.ts
│   └── *.test.ts
├── features/
│   ├── accounts/AccountBrowser.tsx
│   ├── analysis/
│   │   ├── AnalysisProgressPanel.tsx
│   │   ├── CompletenessNotice.tsx
│   │   ├── RateLimitBanner.tsx
│   │   ├── RawView.tsx
│   │   ├── errorText.ts
│   │   ├── fields.tsx
│   │   ├── quota.ts
│   │   └── useAnalysis.ts
│   ├── comparison/{ComparisonView.tsx,ComparisonTables.tsx,useComparison.ts}
│   ├── demo/demoProfile.ts
│   ├── history/{ChangesView.tsx,ObservationHistory.tsx,HistoryChanges.tsx,RepositoryHistory.tsx,GrowthSection.tsx,GrowthChart.tsx,DeleteObservationsDialog.tsx,compareWithBaseline.ts}
│   ├── landing/{Landing.tsx,HeroFigure.tsx}
│   ├── network/{NetworkView.tsx,NetworkFigure.tsx}
│   ├── profile/{ProfileView.tsx,ProfileOverview.tsx,ProfileEvidence.tsx,BestRepositories.tsx,ContributionChart.tsx}
│   ├── repositories/{RepositoriesView.tsx,RepositoryDetailsDialog.tsx,RepositoryHealthPanel.tsx}
│   └── settings/{SettingsModal.tsx,LocalDataSection.tsx,usePreferences.ts}
├── i18n/translations.ts, locales/{tr,en,es,de,fr}.ts, locales/workspace-{tr,en,es,de,fr}.ts and tests
├── services/github/
│   ├── analyzeProfile.ts
│   ├── budget.ts
│   ├── collectDataset.ts
│   ├── profileSummaries.ts
│   ├── client.ts
│   ├── errors.ts
│   ├── headers.ts
│   ├── pagination.ts
│   └── schema.ts
├── shared/
│   ├── components/
│   ├── export/{columns.ts,formats.ts,download.ts}
│   ├── hooks/useCopy.ts
│   ├── security/{urls.ts,redact.ts}
│   ├── format.ts
│   └── shared.test.ts
├── storage/
│   ├── browserStorage.ts
│   ├── preferences.ts
│   ├── snapshotStore.ts
│   └── storage.test.ts
├── test/
│   ├── fakeGithub.ts
│   └── setup.ts
├── types/github.ts
├── assets/fonts/
├── index.css
├── theme.test.ts
├── version.ts
├── vite-env.d.ts
└── main.tsx
```

## What each area owns

| Folder | Owns | Does not own |
| :--- | :--- | :--- |
| `app` | Page shell, routing, initialization notices, profile heading, lazy result loading | Network calls, storage calls, domain calculations |
| `domain` | Pure functions and types for completeness, identity matching, analytics, conjunction geometry, snapshot validation and diffing | React, DOM, network, storage |
| `services/github` | API transport, request planning, pagination, schema parsing, error classification | React, storage, UI text |
| `storage` | Safe `localStorage` wrappers, preference keys, snapshot persistence and legacy migration | React, network, UI text |
| `shared/components` | Generic accessible controls, dialog, notices, export buttons, virtual list, conjunction marks | Feature-specific state |
| `shared/security` | Safe external URL validation, credential query stripping, token masking | React, network |
| `shared/export` | Column definitions, four serializers, download helper, drawing and saving of the identity card | React, network |
| `features` | One capability per folder with its UI and hooks | Direct browser globals or raw API access |
| `i18n` | Five-locale typed dictionary and interpolation | Storage or network |
| `test` | Fake GitHub API handlers with Link and quota headers | Production code |

## Public assets

`public/` contains:

- `theme-init.js` for the pre-paint theme choice.
- `manifest.json` with name, the current version, theme colors and icons.
- App icons in PNG and SVG, including maskable variants, favicon and Apple touch icon.
- `social.png`, the current 1200 by 630 social banner used on the wiki Home page.

Repository `assets/` contains README screenshots and architecture diagram SVGs. The legacy pre-Spectral Atlas `banner.svg` was removed.

## Design artifacts

- `docs/design/evidence/` holds baseline, U1 to U7 screenshots, recordings, range tests and comparisons used as milestone evidence.
- `docs/design/tools/` holds capture, layout audit, font subsetting, social image and launch media scripts. `fixture.mjs` provides the deterministic fictional profile used for screenshots.

## Build and configuration files

| File | Role |
| :--- | :--- |
| `vite.config.ts` | React plugin, Tailwind v4 plugin, CSP meta injection for builds only, `base: './'`, Vitest coverage thresholds |
| `playwright.config.ts` | E2E on port 4179 against a fresh production preview, desktop Chrome and Pixel 7 projects |
| `eslint.config.js` | TypeScript, React hooks, layer import restrictions and browser global bans |
| `Makefile` | Shortcuts for the same npm scripts |
| `release-please-config.json` | Release Please package config and version marker files |
| `.github/workflows/ci.yml` | Type-check, lint, coverage, build, audit, Markdown link check, Playwright |
| `.github/workflows/deploy.yml` | GitHub Pages build and deploy on main or master |
| `.github/workflows/release-please.yml` | Release PR, tag and floating major tag |

## Related pages

[Architecture](Architecture.md) | [Local Development](Local-Development.md) | [Testing](Testing.md) | [Deployment](Deployment.md) | [Release Process](Release-Process.md)
