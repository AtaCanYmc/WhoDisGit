# Roadmap

Planned and completed work for WhoDisGit. An item is checked only when it is implemented and tested. Release Please assigns version numbers, so milestones do not name them. The previous visual redesign is recorded in [DESIGN_ROADMAP.md](DESIGN_ROADMAP.md).

---

## Released

Full release notes are in [CHANGELOG.md](CHANGELOG.md).

### [1.5.0] - 2026-12-19

- [x] Spectral Identity Card in three formats, PNG and SVG exports, and final interface polish.

### [1.4.0] - 2026-12-19

- [x] Motion that explains changes, layouts for phones, tests in three browser engines.
- [x] Account list with its own scroll area on wide screens, and text at 200%.
- [x] Limits for bundle size and Lighthouse results in CI, and shipped license texts.

### [1.3.0] - 2026-12-18

- [x] Spectral Atlas interface with landing page, demo profile, workspace and the conjunction figure linked to account lists.

### [1.2.0] - 2026-12-18

- [x] Rebuilt analysis foundation for correct, private and tested results.

### [1.1.0] - 2026-11-20

- [x] Rate limit banner with a live countdown.
- [x] Snapshot comparison between local sessions.
- [x] Markdown and NDJSON exports.
- [x] Repository filters for creation year and minimum stars.

### [1.0.0] - 2026-08-09

- [x] Follower analysis, repository explorer, CSV and JSON exports, five languages, two themes, PWA manifest and automated deployment.

---

## Foundation (implemented and released in 1.2.0)

### A. Architecture and correctness

- [x] Split the dashboard into app, feature, domain, service, storage and shared modules.
- [x] Keep domain logic free of React, enforced by lint rules.
- [x] Use one implementation each for exports, sanitizing and storage access.
- [x] Prevent stale responses from replacing newer results.

### B. Security and privacy

- [x] Remove tokens from URLs and persistent storage.
- [x] Ship a Content Security Policy compatible with GitHub Pages.
- [x] Validate snapshot imports and limit their size.
- [x] Add local data export, import and deletion.
- [x] Ask for consent before loading the third-party contribution chart.

### C. GitHub API engine

- [x] `Link` header pagination, deduplication, cancellation and bounded concurrency.
- [x] Primary and secondary rate limits, `Retry-After`, backoff with jitter, and ETag revalidation.
- [x] Request budgets and an explicit completeness state for every dataset.
- [ ] GraphQL adapter. Deferred until the REST engine has proven itself in production.

### D. Testing and quality gates

- [x] Unit, integration, accessibility and browser tests, with coverage thresholds.
- [x] Lint, tests, audit and browser tests in CI.

---


## Product direction

Develop WhoDisGit into a privacy-first GitHub Developer Intelligence Platform for understanding public profiles, observed changes, repositories and connections. Prioritize accurate measurements, transparent provenance and meaningful comparisons before speculative scoring and discovery. Keep anonymous browsing useful and support optional session authentication for explicitly chosen enrichment.

## Audit and scope

Local audit of commit `29c51f7` (package version 1.4.0, with identity card work ahead of that release). The [feature catalog](FEATURE_LIST.md) records the implementation status and source evidence, feature IDs, dependencies, affected files, API registry codes, relative complexity, acceptance criteria and tests for each feature. [Technical feasibility](TECHNICAL_FEASIBILITY.md) defines the API and data constraints; [architecture](ARCHITECTURE.md) covers targeted changes; [design](DESIGN_ROADMAP.md) sets UI criteria; [implementation plan](IMPLEMENTATION_PLAN.md) sequences reviewable PRs.

At the audit baseline, the foundation was substantial: static client-only analysis, paginated and budgeted GitHub requests, interactive overlap diagram and mutuals, a repository table, profile facts, single local baseline, exports and demo. PNG/SVG identity cards were in review at the audit and have since shipped in 1.5.0. The following gaps at that audit determined priority:

- The one-baseline data model cannot support multi-date history. Current changes cover followers only.
- Confidence is overly permissive when pagination reaches the end with a tolerated count mismatch. Optional API data sometimes becomes false or zero, and a missing creation date falls back to update date in the year filter. These can mislead future analytics.
- Snapshot file validation is all-or-nothing but sequential localStorage writes may partially succeed. New history needs atomic persistence and deletion.
- Existing contribution image supplies no structured activity data and requires third-party consent. Public events and authenticated contribution data offer different coverage.
- Existing graph is an interactive two-set relationship visualization. A wider graph requires explicitly sampled additional edges; mutual connections already work.
- Existing navigation has four views, single-profile analysis, and a capped request budget. Comparisons and enrichment need shared resource budgeting.
- Real-device/screen-reader checks and identity card usability remain open in the previous roadmap.

Audit evidence: `src/domain/dataset.ts`, `src/services/github/schema.ts`, `src/domain/analytics.ts`, `src/features/settings/LocalDataSection.tsx`, `src/features/history/compareWithBaseline.ts`, `src/features/profile/ContributionChart.tsx`, `src/app/route.ts` and the catalog. Local Vitest verification: 353 tests in 18 files passed. Desktop Playwright verification was attempted, but the sandbox denied the local preview server port (EPERM on ::1:4179). Public deployment could not be reached via web fetch or shell DNS, so production behavior remains unverified. The UI audit uses the source, existing browser tests and recorded design evidence.

## Implementation progress

- [x] [P0 PR01](https://github.com/AtaCanYmc/WhoDisGit/pull/72) — strict count confidence, verified absence claims and conservative baseline comparison (356 tests and CI passed).
- [x] [P0 PR02](https://github.com/AtaCanYmc/WhoDisGit/pull/73) — optional data and export accuracy (359 tests and CI passed).
- [x] [P0 PR03](https://github.com/AtaCanYmc/WhoDisGit/pull/74) — shared session quota and retry accounting.
- [x] [P0 PR04](https://github.com/AtaCanYmc/WhoDisGit/pull/75) — lazy repository details with shared quota and accessible cancellation.
- [ ] [P0 PR05](https://github.com/AtaCanYmc/WhoDisGit/pull/76) — automated browser and visual checks passed; manual real-device, screen reader and identity card usability review remains open.
- [x] [P0 PR06](https://github.com/AtaCanYmc/WhoDisGit/pull/77) — native history database and atomic transaction tests.
- [x] [P0 PR07](https://github.com/AtaCanYmc/WhoDisGit/pull/78) — versioned history export/import and baseline migration.
- [x] [P0 PR08](https://github.com/AtaCanYmc/WhoDisGit/pull/79) — explicit local capture, portable history, capacity limits and deletion across stores (412 tests and CI passed).
- [x] [P1 PR09](https://github.com/AtaCanYmc/WhoDisGit/pull/82) — history management by date and account, pinned baseline and retention chosen by the user (425 tests and CI passed).
- [x] [Language loading](https://github.com/AtaCanYmc/WhoDisGit/pull/83), before PR10 — only the active language is loaded, which makes room for the texts of P1.
- [x] [P1 PR10](https://github.com/AtaCanYmc/WhoDisGit/pull/84) — follower and following changes between saved observations, with a timeline and unknown instead of zero for unverified lists.
- [x] [P1 PR11](https://github.com/AtaCanYmc/WhoDisGit/pull/85) — net star and fork changes per repository between observations, and repositories that are new, renamed or no longer listed.
- [x] [P1 PR12](https://github.com/AtaCanYmc/WhoDisGit/pull/86) — comparison of any two observations, and growth by day, week and month with visible gaps.
- [x] [P1 PR13](https://github.com/AtaCanYmc/WhoDisGit/pull/87) — overview in the Profile view with dated counts and changes since a saved observation.
- [x] [P1 PR14](https://github.com/AtaCanYmc/WhoDisGit/pull/89) — top repositories with a chosen value and scope, a list of public profile fields, and milestones with their definitions.
- [x] [P1 PR15](https://github.com/AtaCanYmc/WhoDisGit/pull/90) — README and license of one selected repository, read only after a click, with the README text dropped after counting.
- [x] [P1 PR16](https://github.com/AtaCanYmc/WhoDisGit/pull/94) — four maintenance checks with reasons for one selected repository, a chosen time for the last push, and no total while a check is unknown.
- [x] [P1 PR17](https://github.com/AtaCanYmc/WhoDisGit/pull/96) — link and loader for comparing two profiles, with one shared quota and a separate result, error and cancellation for each side.
- [x] [P1 PR18](https://github.com/AtaCanYmc/WhoDisGit/pull/97) — paired tables of measures and languages, a link to copy, and ways to the comparison from the start page and a result.

All P0 implementation tasks are complete on the review branch rebased onto 1.5.0. PR05 manual verification remains open. P1 has started: PR09 closed milestone M1, and PR10 to PR12 close M2. The user approved continuing with PR13 to PR20 (M3 to M6) without a review between them. The linked P0 PRs are stacked drafts; review in order and retarget downstream work to main as its prerequisites merge.

## Prioritized milestones

The feature catalog is the authoritative per-feature specification. Each milestone delivers independently valuable functionality; optional enrichments remain lazy. Release Please assigns versions.

| Milestone | Priority | IDs | Deliverable / release gate |
| --- | --- | --- | --- |
| M0 Reliability and launch closure | P0 | F01, F02, F04, S01 | Confidence, request accounting, known regressions and identity card verified. |
| M1 Local history foundation | P0–P1 | F03, A01 | Atomic versioned persistence, compatible import/export and explicit capture. |
| M2 Historical analytics | P1 | A02, A03, A04 | Compare meaningful time intervals, follower/following and repo growth with coverage. |
| M3 Developer overview | P1 | B01, B02, B03 | Current and historical evidence dashboard, clear public profile checklist and ranked repositories. |
| M4 Repository health | P1 | R02, R01 | Selected-repository evidence and transparent maintenance checks. |
| M5 Comparison and watchlists | P1 | D01, C02 | Two-profile workspace and local tracked profiles, independent of advanced data. |
| M6 Reports | P1 | S02 | Custom local HTML/print PDF and structured report, existing exports preserved. |
| M7 Activity and enrichment | P2 | G01, B04, B05, G07, A05 | Gated authenticated calendar, public event feed, language observations and foreground due capture. |
| M8 Extended repository and comparison analytics | P2 | R03, R04, R05, R06, G05, D02, D03, S03 | Selected repository detail, aligned historical comparison and downloadable reports. |
| M9 Network and discovery | P2 | C01, C04, G02, G04, G06 | Bounded graph, overlap, public search, organization and portfolio tools. |
| M10 Experimental research | P3 | B06, C03, G03, G08, G09 | Separate prototypes and evaluation; release only after validation of evidence, usefulness, privacy and cost. |

### Mapping previous milestones

A–D foundations are released; F01–F04 address new issues, not a rewrite. E maps to M1–M2, F's design delivered in U1–U3, G to M3/M7/M10, H to M5/M8, I to M4/M8, J's terminology and overlap view delivered in U3–U4, with watchlists and wider graph in M5/M9. K's metadata delivered in U2 and card released in U9 (manual review pending); reports map to M6/M8.

### Release decision rules

- P0 precedes expansion of metrics and persistent data. P1 must demonstrate anonymous usefulness with actual source timestamps and coverage. P2 features must be opt-in and bounded. P3 features are gated experiments.
- Keep current CI, browser, accessibility, performance and security gates. New data formats must retain existing import/export compatibility. A reviewed milestone is complete only after relevant tests and documented acceptance evidence.
- No backend or permanent token storage proposed. Historical data accrues through actual observations. Guaranteed closed-browser collection, global network inference and all-GitHub activity histories are outside committed scope.
- Track product success through local usability studies and reproducible fixtures: comprehension of unknown and partial metrics, successful first comparison/report, time to first useful result, capture/import reliability. No telemetry required.
