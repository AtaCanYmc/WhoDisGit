# Roadmap

Planned and completed work for WhoDisGit. An item is checked only when it is implemented and tested. Release Please assigns version numbers, so milestones do not name them. The visual redesign is planned in [DESIGN_ROADMAP.md](DESIGN_ROADMAP.md), which proposes changes to milestones F, J and K.

---

## Released

### [1.1.0] - 2026-11-20

- [x] Rate limit banner with a live countdown.
- [x] Snapshot comparison between local sessions.
- [x] Markdown and NDJSON exports.
- [x] Repository filters for creation year and minimum stars.

### [1.0.0] - 2026-08-09

- [x] Follower analysis, repository explorer, CSV and JSON exports, five languages, two themes, PWA manifest and automated deployment.

---

## Foundation (implemented, awaiting review)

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

## Planned

| Milestone | Scope |
| :--- | :--- |
| E. Historical analytics | IndexedDB history with many snapshots per user, retention, growth charts and date ranges. |
| F. Product design | Navigation between views, list virtualization, demo mode, and Lighthouse measurements. |
| G. Developer intelligence | Profile overview that separates measured from derived metrics. |
| H. Comparison | Two profiles side by side with shareable links. |
| I. Repository health | Explainable checks with evidence and an "unknown" state. |
| J. Network intelligence | Accurate terminology in the interface, graph view and watchlists. |
| K. Reports and growth | HTML reports, profile cards, versioned export formats, and page metadata. |

Each milestone starts only after the previous one has been reviewed.
