[← Back to Documentation Index](README.md) · [Root Repository](../README.md)

# Storage Schema

WhoDisGit stores data only in the browser's `localStorage`. All access goes through `src/storage`, which validates what it reads and reports failed writes.

| Key | Content |
| :--- | :--- |
| `whodisgit_theme` | `dark` or `light`, after an explicit choice. Absent while the theme follows the system. |
| `whodisgit_lang` | `tr`, `en`, `es`, `de` or `fr`, after an explicit choice |
| `whodisgit_username` | Login, only if the user asked to remember it |
| `whodisgit_recent` | Up to five recent logins |
| `whodisgit_snapshot_v2_{userId}` | Snapshot, version 2 |
| `whodisgit_snapshot_{login}` | Snapshot from release 1.1, read only |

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

Imports are limited to 20 MB. Every entry is validated, only known fields are copied, and one invalid entry rejects the whole file. An imported snapshot replaces the baseline of the same account.

"Delete all local data" removes every key that starts with `whodisgit_`.

## Historical observations (storage foundation)

The `whodisgit_history` IndexedDB database uses schema version 1 with an observation store keyed by subject ID and capture ID, and an independent pinned baseline store. Each capture contains normalized identities, repository metrics and dataset confidence. Historical v1 export uses `format: whodisgit-history` and includes observations and baseline references. The existing v2 snapshot format is retained.

Migration preserves original localStorage keys, copies validated v2 baselines and legacy baselines, and uses an isolated `legacy:<login>` subject for baselines without a stable owner ID. Historical repository and profile counters are absent from old network-only snapshots. Only baselines carrying the strict-count marker establish verified coverage. Repeated migration and imports are idempotent; conflicting capture IDs or baseline pins and dangling references reject a transaction completely.
