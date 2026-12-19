# Roadmap

The single source of truth for product and engineering milestones is [ROADMAP.md](https://github.com/AtaCanYmc/WhoDisGit/blob/main/ROADMAP.md). The visual identity plan is in [DESIGN_ROADMAP.md](https://github.com/AtaCanYmc/WhoDisGit/blob/main/DESIGN_ROADMAP.md), summarized on [Design Roadmap](Design-Roadmap.md). This wiki page summarizes status and links back; it does not maintain a separate plan.

An item is checked only when implemented and tested. Release Please assigns versions, so milestones do not name versions. Each milestone starts only after the previous one has been reviewed.

## Released versions

From `CHANGELOG.md` and the Releases page:

| Version | Date | Highlights |
| :--- | :--- | :--- |
| 1.4.0 | 2026-12-19 | Motion, layouts for phones, shorter account list on wide screens, text at 200 percent, quality limits in CI |
| 1.3.0 | 2026-12-18 (tag 2026-12-19) | Spectral Atlas interface: landing page, demo profile, workspace with addressable views, conjunction figure linked to account lists |
| 1.2.0 | 2026-12-18 | Foundation rebuild for correct, private and tested analysis; unknown user fixes |
| 1.1.0 | 2026-11-20 | Rate limit countdown, local snapshot comparison, Markdown and NDJSON exports, repository filters, export metadata and security fixes |
| 1.0.0 | 2026-08-09 | Follower analysis, repository explorer, CSV and JSON exports, five languages, themes, PWA manifest, automated CI and Pages deployment |

## Foundation A to D

`ROADMAP.md` and `DESIGN_ROADMAP.md` both record the foundation as implemented and released in 1.2.0:

| Milestone | Items | State |
| :--- | :--- | :--- |
| A. Architecture and correctness | Layer split, domain free of React, unified export and sanitizing, stale response protection | Implemented |
| B. Security and privacy | Token removal from URLs and storage, CSP, snapshot validation and size limit, local data export/import/delete, contribution chart consent | Implemented |
| C. GitHub API engine | Link pagination, deduplication, cancellation, bounded concurrency, primary and secondary rate limits, backoff, ETag revalidation, request budgets, completeness state | Implemented |
| C. GraphQL adapter | Optional GraphQL data source | Open, deferred until the REST engine has proven itself in production |
| D. Testing and quality gates | Unit, integration, accessibility and browser tests, coverage thresholds, CI lint/tests/audit/browser tests | Implemented |

## Planned milestones

These are not implemented in version 1.4.0 and are not claimed as shipped:

| Milestone | Scope | Notes from the design roadmap fit |
| :--- | :--- | :--- |
| E. Historical analytics | IndexedDB history with many snapshots per user, retention, growth charts and date ranges | Independent; current workspace compares two dates only |
| F. Product design | Navigation between views, list virtualization, demo mode and Lighthouse measurements | Replaced by design milestones U1 to U3, which shipped in 1.3.0 |
| G. Developer intelligence | Profile overview that separates measured from derived metrics | After U3, with its components |
| H. Comparison | Two profiles side by side with shareable links | After U7 |
| I. Repository health | Explainable checks with evidence and an "unknown" state | After U7 |
| J. Network intelligence | Accurate terminology in the interface, graph view and watchlists | Terms moved to U3 and graph to U4; watchlists stay in J |
| K. Reports and growth | HTML reports, profile cards, versioned export formats and page metadata | Page metadata moved to U2; reports stay in K after U7 |

## How the design roadmap fits

The owner approved the mapping on 2026-12-19. `ROADMAP.md` keeps its order and links to `DESIGN_ROADMAP.md`. The new interface builds on the existing layers and required no change to `domain`, `services` or `storage`. Work lands as one branch and pull request per milestone with Conventional Commits. See [Design Roadmap](Design-Roadmap.md) for the current U0 to U8 statuses.

## Related pages

[Design Roadmap](Design-Roadmap.md) | [Changelog](Changelog.md) | [Known Limitations](Known-Limitations.md) | [Release Process](Release-Process.md)
