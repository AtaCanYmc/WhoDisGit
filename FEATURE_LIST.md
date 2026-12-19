# Feature catalog

Audit baseline: commit `29c51f7`, package version 1.4.0 (identity card commits post-release). [Roadmap](ROADMAP.md) orders delivery; [implementation plan](IMPLEMENTATION_PLAN.md) breaks it into PRs; [feasibility](TECHNICAL_FEASIBILITY.md) defines endpoint codes, access, storage and limits. [Architecture](ARCHITECTURE.md) and [design](DESIGN_ROADMAP.md) define shared contracts.

Status reflects the audit baseline and subsequent P0 implementation updates. I = implemented, P = partial, M = missing, L = previously planned, B = behavior requiring correction. Combinations indicate existing functionality that needs extension. S/M/L/XL are relative engineering sizes (one small PR through several coordinated PRs). Paths below are relative to `src/` unless otherwise noted. Endpoint codes are expanded in the feasibility document; “local” means no incremental API call. Every row includes a release criterion and targeted tests; common quality gates apply to all.

## Verified baseline

| Capability | Status | Source evidence |
| --- | --- | --- |
| Public profile, follower/following/repository analysis | I | `services/github/analyzeProfile.ts`, `schema.ts`, `pagination.ts` |
| Rate limit, bounded parallelism, retries, ETags, abort and progress | I | `services/github/client.ts`, `budget.ts`, `features/analysis/useAnalysis.ts` |
| Relationship lists, mutuals, search, virtualized index, interactive overlap diagram | I | `domain/relationships.ts`, `domain/conjunction.ts`, `features/network/NetworkFigure.tsx`, `features/accounts/AccountBrowser.tsx` |
| Fixed baseline, new/lost followers, explicit baseline replacement | I | `domain/snapshots.ts`, `features/history/compareWithBaseline.ts`, `storage/snapshotStore.ts` |
| Local baseline import/export and delete | I | `features/settings/LocalDataSection.tsx`, `storage/snapshotStore.ts`, `historyDatabase.ts`; v2 import uses one atomic write; history transactions are atomic |
| Repository list, search, sort, minimum stars, year filter, archive/fork labels | I | `features/repositories/RepositoriesView.tsx`, `domain/analytics.ts` |
| Profile facts, stars/forks totals, primary language by repository count | I/P | `features/profile/ProfileView.tsx`, `domain/analytics.ts`; no per-language bytes or contribution totals |
| Contribution image | P | `features/profile/ContributionChart.tsx`; consent-gated third-party image, no numerical dataset |
| CSV, JSON, Markdown, NDJSON, raw view | I | `shared/export/formats.ts`, `features/analysis/RawView.tsx`; existing row contracts must survive |
| Spectral identity card PNG/SVG | I (released in 1.5.0) | `features/card/CardDialog.tsx`, `shared/export/card*.ts`, `e2e/card.spec.ts`; real-device saving/usability still open |
| Hash deep links, demo, themes, translations, accessibility | I/P | `app/route.ts`, `app/ResultView.tsx`, `features/demo/demoProfile.ts`, `i18n/translations.ts`, `index.css`; real screen readers/devices remain open |
| Static Pages, CI, build budgets | I | `.github/workflows/`, `scripts/check-size.mjs`, `scripts/check-lighthouse.mjs`, `vite.config.ts` |

## P0 — foundations

| ID / feature | Status / size | Dependency / API | Affected modules | Acceptance / tests |
| --- | --- | --- | --- | --- |
| F01 Evidence and completeness | I · M | — / U,N,R | domain/dataset, relationships, snapshots; services/github/schema; analysis notices | Separate reached-end, mismatched and verified coverage; no absence claim for mismatch; optional numeric missing stays unknown. Unit fixtures for 1-item shortfalls, excess, missing counters, partial lists, renamed IDs. |
| F02 Shared quota and lazy enrichment | I · M | F01 / U,N,R,Q | services/github/client,budget,pagination; features/analysis | All requests consume one cancellable per-session budget per resource family; no unbounded fan-out; test reset, 429, abort, concurrent views, cache isolation. |
| F03 History DB and migration | I · L | F01 / local | storage/snapshotStore, domain/snapshots, settings | Transactional versioned IndexedDB, v2 and unversioned fixtures preserved, idempotent migration, export/delete include both stores; test quota, interrupted upgrade, concurrent tabs and corrupt imports. |
| F04 Regression and accessibility gates | P · M | — / local | app, shared/components, e2e, scripts, i18n | Verify existing routes, exports/cards, network graph and demo; real-device and screen-reader review; test keyboard, 320px, 200% text, all themes/locales and build budgets. |

## A. Historical analytics

| ID / feature | Status / priority / size | Dependency / API | Affected modules | Acceptance / tests |
| --- | --- | --- | --- | --- |
| A01 Multi-snapshot management | P / P1 / L | F03 / U,N,R | storage, domain/snapshots, features/history, settings | Explicit opt-in capture, browse dates, pin baseline, delete by account/date, export/import; test duplicate capture, retention and failure. |
| A02 History of followers/following and relationship timeline | P / P1 / M | A01,F01 / N | domain/relationships,snapshots, features/history | Added/removed sets for both directions across verified pairs; interval labels, legacy uncertain; test rename, empty sets, missing days, incomplete boundaries. |
| A03 Repository metrics and star/fork history | M / P1 / M | A01 / R | domain/analytics, storage, features/history,repositories | Store per-repo counts by ID and track inventory changes, star/fork net changes only across known samples; test deletions, transfers, missing counts. |
| A04 Daily/weekly/monthly growth and date comparison | L / P1 / M | A02,A03 / local | domain/history (new), features/history | Explicit actual dates, absolute and percent changes, zero denominator unknown, gaps visible, choose any two captures; test UTC boundaries and missing periods. |
| A05 Scheduled capture | M / P2 / M | A01,F02 / U,N,R | features/history, storage | Opt-in due-date reminders and foreground refresh with current token or anonymous; show missed runs; test closed/resumed tab, missed interval, cancel, quota. Guaranteed offline schedules deferred. |

## B. Developer intelligence

| ID / feature | Status / priority / size | Dependency / API | Affected modules | Acceptance / tests |
| --- | --- | --- | --- | --- |
| B01 Overview dashboard and growth | P/L / P1 / M | F01,A04 / U,R,N | features/profile, app/ResultView | Promote facts and metrics with links to detail, timestamp/source/coverage, growth only when history exists; test no data and partial. |
| B02 Public profile completeness and badges | M / P1 / S | F01 / U,R | domain/analytics, features/profile | Show checklist for public fields, optional badges for observable milestones with definitions; test unknown fields and threshold edges; no GitHub achievement inference. |
| B03 Best repositories | P / P1 / S | F01 / R | domain/analytics, features/profile,repositories | Explicit rankings by stars/forks or recent push with ties and filter scope; test archived/fork inclusion and incomplete ranking label. |
| B04 Contribution insights, activity timeline and heatmap | P / P2 / L | F02,G01 / E,G | features/profile/ContributionChart, services/github | Public events timeline and separately authenticated calendar with accessible data table; test empty, truncated feed, query failure and token-free fallback. |
| B05 Language distribution and evolution | P / P2 / L | A01,F02 / L,R | domain/analytics, features/profile, storage | Current primary-language counts plus optional selected-repo byte mix, time series by observation; test null, zero bytes, changing inventory and partial sampling. |
| B06 Transparent Developer Score | M / P3 / M | B01,B02,B04,R01 / local | domain (new rubric), features/profile | Optional evidence score with published components/weights/version and coverage; suppress if required inputs unknown; test reproducible formula, extremes, no skill inference. |

## C. Network intelligence

| ID / feature | Status / priority / size | Dependency / API | Affected modules | Acceptance / tests |
| --- | --- | --- | --- | --- |
| C01 Interactive graph and mutual connections | I/P / P2 / L | F01,F02 / N | features/network, domain/conjunction, relationships | Keep existing overlap figure; optional sampled directed node-link view only for observed edges, keyboard list equivalent; test duplicates, cap, direction, layout. |
| C02 Watchlists and network growth | L / P1 / M | A01,A02 / U,N | storage, features/network, home | Local explicit add/remove, last capture and stale state, manual refresh; test rename, deletion, quota and no automatic requests. |
| C03 Influential connections, clusters and communities | M / P3 / XL | C01,G03 / N,U | domain/network (new), features/network | Opt-in bounded sampled subgraph, degree/cluster algorithm and coverage stated; test deterministic fixture, disconnected nodes, caps; no global influence claims. |
| C04 Network comparison and shared repositories | M / P2 / M | D01,F02 / N,R,K | features/comparison, domain/relationships | Overlap by IDs, denominators defined, shared contributions limited to observed selected repositories; test empty/partial and identity changes. |

## D. Repository intelligence

| ID / feature | Status / priority / size | Dependency / API | Affected modules | Acceptance / tests |
| --- | --- | --- | --- | --- |
| R01 Health and maintenance score, stale detection | L / P1 / L | F01,F02,R02 / R,H | domain/repositoryHealth (new), features/repositories | Show archive/disabled, last push date and explicit inactivity threshold; versioned evidence rubric, unknown checks and no quality claim. Test no push, archived, empty, missing. |
| R02 README, docs and license evidence | M / P1 / M | F02 / H | services/github/schema, features/repositories | On selected repo show README presence, bounded textual checks, detected SPDX/unknown; test 404/403, oversized or hostile markup, NOASSERTION. |
| R03 Repository activity and issue/PR insights | M / P2 / L | F02 / T,I | features/repositories, domain/analytics | Weekly default-branch commit stats, distinct issues and PR counts/time windows, only observed durations; test 202, 204, unsupported, PRs in issues, pagination. |
| R04 Repository comparison | M / P2 / M | R01,R02 / R,H | features/repositories, comparison | Compare selected repos using same rubric and dates; test incomplete and unlike repo types. |
| R05 Dependencies and technology stack | M / P2 / L | R02,F02 / L,H | features/repositories, services/github | Selected bounded manifests/optional authorized SBOM when available; direct declared dependencies, language bytes and explicit unknowns; test malformed files, unavailable graph, malicious code names. |
| R06 Trending observed repositories | M / P2 / M | A03,A04 / local | features/history,repositories | Rank only tracked repos by net stars over comparable observed interval; test missing baseline, ties, removals, different dates. |

## E. Developer comparison

| ID / feature | Status / priority / size | Dependency / API | Affected modules | Acceptance / tests |
| --- | --- | --- | --- | --- |
| D01 Two-profile side-by-side dashboard | L / P1 / L | F01,F02,B01 / U,N,R | app/route, features/comparison (new) | Two independent results, shared budget, profile/repo facts and primary-language comparison, partial/one-side error, responsive layout, hash link contains only logins/view; test same ID, abort, browser history. |
| D02 Activity and growth comparison | M / P2 / M | D01,A04,B04 / local,G,E | features/comparison | Matched units, periods and provenance; no invented historical records; test mismatched periods and calendar permissions. |
| D03 Shareable comparison report | M / P2 / M | D01,S02 / local | features/comparison, shared/export | Offline report with source dates, coverage and chosen sections; test redaction, injection, link reload fetches fresh data. |

## F. Reports and sharing

| ID / feature | Status / priority / size | Dependency / API | Affected modules | Acceptance / tests |
| --- | --- | --- | --- | --- |
| S01 Shareable identity card | I/P / P0 / S | F04 / local | features/card, shared/export/card*, e2e/card.spec.ts | Complete remaining real-device save/usability review of current PNG/SVG; test selection, privacy, fonts, no external calls. |
| S02 Custom developer, repository and network reports | L / P1 / L | F01,B01 / local | features/reports (new), shared/export | Select sections and data; self-contained escaped HTML, print-to-PDF and versioned JSON, preserve existing exports; test offline render, print pagination, redact and fixtures. |
| S03 Extended structured report formats | P / P2 / M | S02,A04 / local | shared/export, domain | Historical rows/report envelope with schema version and coverage; test round-trip and previous CSV/JSON/MD/NDJSON unchanged. |

## G. Advanced features

| ID / feature | Status / priority / size | Dependency / API | Affected modules | Acceptance / tests |
| --- | --- | --- | --- | --- |
| G01 Read-only GraphQL spike | L / P2 / M | F02 / G | services/github (new adapter) | Authenticated allowlisted document, cost/page limits, browser CORS and scope validation, REST fallback; test mutation refusal, partial errors and cost. |
| G02 Developer and repository discovery | M / P2 / M | F02 / S | features/discovery, services/github | Explicit search, bounded results and filters, show incomplete/capped results; test resource quota, debounce, cancel. |
| G03 Similar developers, repository recommendations and technology communities | M / P3 / L | G02,B05,C01 / S,L,N | features/discovery, domain | Explainable similarity on chosen observed language/topics and bounded graph; show sample size and no-match states; test deterministic scores, missing features, caps. |
| G04 Public organization analysis | M / P2 / L | F02,R01 / O,R | features/organizations, services/github | Public repo metrics and visible members only with separate coverage; test hidden membership, user/org route collision and partial. |
| G05 Contributor analysis | M / P2 / M | F02 / K,T | features/repositories | Selected repo contributor counts and observed contributions only, cache/identity limitations disclosed; test anonymous, empty, partial. |
| G06 Developer portfolio | M / P2 / M | B03,S02 / local | features/profile, reports | User-selected public projects, text and links, offline export; test safe URLs and chosen sections. |
| G07 GitHub event insights | P / P2 / M | B04 / E | features/profile, domain | Reuse B04 event data for category counts over retrieved window; test dedupe, delay, truncation. |
| G08 Anomaly detection | M / P3 / M | A04 / local | domain/history, features/history | Flag unusual observed deltas only after sufficient comparable intervals, explain threshold; test missing, sparse, zero variance. |
| G09 Optional AI insights | M / P3 / XL | S02,F04 / local or separately consented provider | isolated feature (new) | Prototype local deterministic summary first; external option only with per-run preview/consent and user-controlled provider, no token/data defaults; test prompt injection, redaction, offline fallback. No dependency on AI for any metric. |

All P3 items are discovery candidates with evidence gates rather than release promises.
