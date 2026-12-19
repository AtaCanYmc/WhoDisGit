# Proposed architecture

[Existing architecture](docs/ARCHITECTURE.md) remains the baseline. See [roadmap](ROADMAP.md), [catalog](FEATURE_LIST.md), [feasibility](TECHNICAL_FEASIBILITY.md), [design](DESIGN_ROADMAP.md) and [implementation plan](IMPLEMENTATION_PLAN.md).

## Decisions

Preserve React, TypeScript, Vite, static Pages and hash routing. Maintain the enforced app → features → services/storage/shared/domain dependency directions. No state-management, charts, database wrapper or server framework is required initially. Evaluate additional dependencies against measured bundle/performance or maintainability problems. Keep REST transport, redaction, export serialization and existing layout logic.

| Change | Reason | Scope |
| --- | --- | --- |
| F01 confidence model | 5% counter tolerance currently permits absence claims and snapshots | Extend Dataset with reachedEnd and evidence/confidence, retain existing raw fields; use stricter predicate for absence and history, preserve confirmed intersections. Separate optional fields from zero. |
| F02 session coordinator | Comparing two users or enriching repos needs one quota and abort policy | Reuse GithubClient, planRequests and fetchAllPages; track REST core/search separately; pass shared budget to independent feature loads. Keep one memory token per session and cache per credential. |
| F03 IndexedDB repository (implemented in PR06–08) | Single synchronous baseline in localStorage cannot scale; imports currently can partly write | Add small native storage adapter (promise transactions), versioned records, import/export, deletion and migration. Existing preferences remain localStorage. |
| A01–A04 observations and calculations | Baseline only supports follower diff, cannot track multiple dates or repo metrics | Add pure history models/calculations and feature-specific selectors, store observations, derive all metrics when requested. |
| D01 routes and optional feature loads | Existing route only carries one login and one of four tabs | Add typed compare route and preserve existing hash/query/raw/demo semantics. Lazy load expensive views; route changes within a profile reuse analysis. |
| G01 GraphQL | Contribution calendar requires authenticated query | Isolated adapter behind same token/session and explicit activation, POST only allowlisted query document. REST is default; no arbitrary query editor. |

## Data flow

```mermaid
flowchart TD
  UI[Views and feature hooks] --> Session[Shared analysis session]
  Session --> REST[Existing GitHub REST client]
  Session -. opt-in .-> GQL[Read-only GraphQL adapter]
  REST --> Normalize[Validated observations]
  GQL --> Normalize
  Normalize --> Domain[Pure metrics and confidence]
  Normalize -->|opt-in capture| DB[(Local IndexedDB)]
  DB --> Domain
  Domain --> UI
  Domain --> Export[Local report / existing exports]
```

Views publish loading, empty, partial, unavailable, canceled and error states independently. Track request subject ID, credential generation and abort scope so stale completions cannot write to UI or storage. No background enrichment on navigation unless a user opens the specific feature and authorizes the requested scope.

## History schema proposal

- `observations` key [subjectId,captureId], indexes by subjectId and capturedAt. Store schema version, current login, UTC source observation times, origin (live/v2/legacy), profile counts, normalized dataset statuses/warnings, followers/following identities, optional per-repo ID/name/counters/language/created/pushed/archived. No full API body, PAT, location or biography by default.
- `baselines` key subjectId → observation key or legacy reference. Pin independent of collection. Store unverified legacy records with unknown owner until user confirms association. Never infer historical repo metrics from a network-only baseline.
- `watchlists` key subjectId, current login, explicit capture preference and next due date. No token or automatic cross-device sync.
- `settings` remains browser preferences. History is explicitly saved per observation. It is bounded to 30 observations per subject and a 25 MiB portable dataset; the user manages it by date, newest count and account (PR09).

Use versioned transactions for capture/import and cleanup. Generate stable capture identifiers; identical retry ID is idempotent. Validate file size in bytes and record count before transactions; check unique IDs, dates, consistency, known fields and limits. Multi-tab transactions ensure concurrent capture/delete does not leave dangling baseline references. Detect failures and retain in-memory result; do not report success before transaction completion. Persist only on opt-in, keep demo data in memory. Existing v2 behavior remains for users without history opt-in.

Migration F03 reads v2 and legacy records without deleting source keys until successful verified backup and explicit cleanup. Preserve old fixed baseline semantics and rollback path; old snapshots marked with original confidence. Support v2 export unchanged plus new distinct versioned history format with coverage. New import validates the full payload and commits atomically. V2 imports retain their format and use a single localStorage import-bundle write. Existing CSV/JSON/NDJSON/MD shapes stay stable. Delete-all covers both stores plus local caches and due reminders, handle blocked DB deletion and show status.

## Contracts and tests

A normalized observation carries metric value (nullable), unit, source endpoint, observedAt/interval, count and coverage state; derivations retain source reference, methodology/version and input availability. Distinguish measured, lower bound, sample, heuristic and unknown. Imported legacy completeness is uncertain, even if prior counters were tolerated. Dates are UTC internally, presented consistently with locale. Test database upgrades, storage denial/eviction, fixture import compatibility, security of file contents, route roundtrip and session cancellation through normal entry points.

No telemetry by default. Keep token in memory and never put it into links, log messages, IndexedDB or export. Restrict API origin and redirect handling, maintain CSP, escape report content and omit private fields. Preserve existing third-party chart consent. Any external AI, hosted scheduler or publication service requires a separate architecture decision with consent and data minimization.
