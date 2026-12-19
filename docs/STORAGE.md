[← Back to Documentation Index](README.md) · [Root Repository](../README.md)

# Storage Schema

WhoDisGit stores data only in the browser. Preferences and fixed baselines use localStorage. Explicit observation history uses IndexedDB. All access goes through `src/storage`, with validated file imports and reported write failures.

| Key | Content |
| :--- | :--- |
| `whodisgit_theme` | `dark` or `light`, after an explicit choice. Absent while the theme follows the system. |
| `whodisgit_lang` | `tr`, `en`, `es`, `de` or `fr`, after an explicit choice |
| `whodisgit_username` | Login, only if the user asked to remember it |
| `whodisgit_recent` | Up to five recent logins |
| `whodisgit_snapshot_v2_{userId}` | Snapshot, version 2 |
| `whodisgit_snapshot_{login}` | Snapshot from release 1.1, read only |
| `whodisgit_imported_baselines_v2` | Atomic v2 import bundle, takes precedence over matching individual baseline keys |

Tokens are never stored. A token saved by an older release under `whodisgit_pat` is deleted at startup.

## Snapshot version 2

```json
{
  "version": 2,
  "userId": 583231,
  "login": "octocat",
  "capturedAt": "2026-12-19T10:00:00.000Z",
  "completeness": "complete",
  "verifiedCounts": true,
  "followers": [{ "id": 1, "login": "mojombo" }],
  "following": []
}
```

New baselines carry the optional `verifiedCounts` marker. Older v2 files remain readable, but their completeness is unverified and new-follower claims are withheld until a new verified baseline is captured.

There is one baseline per account. It changes only when the user updates it.

## Migration from release 1.1

Old snapshots have no version, no owner ID and no record of completeness.

- They are read when no version 2 entry exists, with `completeness` set to `unknown`. The interface then warns that "new" followers may be overstated.
- They are not changed or deleted, so returning to release 1.1 keeps them usable.
- Updating the baseline writes a version 2 entry, which takes precedence from then on.

## Export and import

Settings can export all version 2 snapshots to one file:

```json
{ "format": "whodisgit-snapshots", "version": 2, "snapshots": [] }
```

V2 imports are limited to 20 MB. Every entry is validated, only known fields are copied, and one invalid or duplicate entry rejects the whole file. The imported baseline bundle is written in one localStorage operation, so a failed write preserves prior values. Imported entries take precedence over matching individual v2 keys, which remain readable for older releases.

"Delete all local data" removes every key that starts with `whodisgit_` and clears the IndexedDB history stores. Incomplete deletion is reported so the user can retry.

## Historical observations (storage foundation)

The `whodisgit_history` IndexedDB database uses schema version 1 with an observation store keyed by subject ID and capture ID, and an independent pinned baseline store. Each capture contains normalized identities, repository metrics and dataset confidence. Historical v1 export uses `format: whodisgit-history` and includes observations and baseline references. The existing v2 snapshot format is retained.

Migration preserves original localStorage keys, copies validated v2 baselines and legacy baselines, and uses an isolated `legacy:<login>` subject for baselines without a stable owner ID. Historical repository and profile counters are absent from old network-only snapshots. Only baselines carrying the strict-count marker establish verified coverage. Repeated migration and imports are idempotent; conflicting capture IDs or baseline pins and dangling references reject a transaction completely.


Users opt in per capture with **Save observation** in the Changes view. It saves the existing public dataset without additional GitHub calls, including separate source times and partial/unconfirmed coverage. The first capture of an account also copies its older fixed baseline in the same transaction. Later captures do not, so a deleted observation does not come back. No demo observations, tokens, avatar URLs, or biographies enter history. The local history export/import is distinct from the v2 snapshot operations in Settings.

History has a 25 MiB portable file cap, 30 observations per subject, and a 5,000-record global ceiling. A capture or import exceeding capacity fails atomically and preserves existing observations and pinned baselines. No automatic eviction runs.

### Managing observations

The Changes view lists the observations of the open account, newest first, with their counts and coverage. A count from an unverified list is shown as a lower bound.

- **Baseline:** any observation can be pinned. The pin is separate from the fixed v2 baseline, which the changes at the top of the view still use. Comparisons between observations start from the pin.
- **Retention:** the user can keep the newest 5, 10 or 20 and delete the older ones. The pinned observation always stays. Nothing is deleted without a confirmation.
- **Deletion:** by date or for the whole account. Settings lists every account in the history, so that accounts which no longer exist on GitHub can be deleted too. Deleting a pinned observation removes the pin and does not choose another one. Fixed v2 baselines are not affected.

Each operation is one transaction. The list is read again afterwards, because another tab may have changed it. The lazy history module is subject to an independent 10 KB gzip bundle cap.

### Changes between observations

`domain/historyChanges.ts` derives the changes when they are shown. They are never stored.

- **Intervals:** from the pinned observation to the newest one, or from the oldest one when nothing is pinned, and every step from one observation to the next. The user can also choose any two observations.
- **Both directions:** followers and followed accounts, added and removed, matched by numeric ID.
- **Coverage:** a list is compared only when it is verified in both observations. Otherwise its changes are unknown and not zero. The other list can still be compared.
- **Repositories:** matched by ID only, because names change and can be reused (`domain/repositoryChanges.ts`). Star and fork changes are net differences. Counts of a repository in both observations are compared even when a list is not verified. A repository is new or gone only when the list without it is verified. Totals need two verified lists and count only repositories in both. Observations copied from an older baseline have no repositories.
- **Meaning:** a change happened at some time between the two observations. A change that was undone in between is not visible.

### Growth

`domain/growth.ts` makes a series of followers, followed accounts, repositories, stars or forks by day, week or month. It is calculated when shown and never stored.

- **Periods** are in UTC, and weeks start on Monday. Each uses its last observation with a known count, and the date of that observation is shown.
- **Counts:** followers, followed accounts and repositories come from the profile counters, which are exact even when a list is incomplete. Copied baselines have no profile, so only their verified lists count. Stars and forks need a verified repository list. They include every repository listed at that time, so a new repository changes the total.
- **Changes** exist only between neighboring periods. Periods without a count are a gap: it is named in the table and breaks the line of the chart. Nothing is estimated.
- **Percentages** need an earlier count above zero.
