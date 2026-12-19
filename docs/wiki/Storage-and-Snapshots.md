# Storage and Snapshots

All local persistence goes through `src/storage`, which wraps `localStorage` reads and writes so blocked, full or corrupted storage never throws into the UI. Canonical repository document: [docs/STORAGE.md](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/STORAGE.md). User-facing view: [Privacy and Local Data](Privacy-and-Local-Data.md).

## Keys

| Key | Content | Written by |
| :--- | :--- | :--- |
| `whodisgit_theme` | `dark` or `light` | `saveThemeChoice` only for explicit choices; removed when choice is System |
| `whodisgit_lang` | `tr`, `en`, `es`, `de` or `fr` | `saveLanguage` after language choice |
| `whodisgit_username` | Remembered login | `saveUsername` when Remember username is used; removed when unchecked or demo |
| `whodisgit_recent` | JSON array of up to five logins | `addRecentSearch` and `removeRecentSearch` |
| `whodisgit_snapshot_v2_{userId}` | Snapshot JSON version 2 | `saveBaseline` after first complete analysis or explicit save |
| `whodisgit_snapshot_{login}` | Legacy snapshot from release 1.1, read only | Never written now; read as fallback |
| `whodisgit_pat` | Legacy token from releases up to 1.1 | Never written now; removed at startup with notice |

Tokens are never stored by current versions. `APP_PREFIX = 'whodisgit_'` is used by delete-all.

## Storage wrappers

`browserStorage.ts`:

- `readItem(key)` returns null on exception.
- `writeItem(key, value)` returns boolean success.
- `removeItem(key)` ignores missing storage.
- `listKeys(prefix)` returns empty array on exception.
- `readJson(key)` parses or returns null on invalid JSON.

Writes that matter to user trust return their result: snapshot save and import check write success and show a storage failure message when false.

## Preferences details

- `loadThemeChoice` returns `dark` or `light` if valid, otherwise `system`. `index.html` loads `public/theme-init.js` before React to apply the same key and fallback and avoid a theme flash. The key and fallback must stay in sync between `theme-init.js` and `preferences.ts`.
- `loadLanguage` returns a supported locale or defaults to Turkish.
- `loadUsername` returns a string or null. The checkbox state initializes from a stored username only when no login came from the route.
- `loadRecentSearches` validates each entry with `isValidLogin`, keeps valid entries and slices to five. `addRecentSearch` deduplicates case-insensitively, puts newest first and caps at five.
- `purgeLegacyToken` reads whether `whodisgit_pat` existed, removes it and returns true so `main.tsx` can queue a startup notice.
- `deleteAllLocalData` iterates `listKeys('whodisgit_')` and removes each.

## Snapshot version 2 format

```json
{
  "version": 2,
  "userId": 583231,
  "login": "octocat",
  "capturedAt": "2026-12-19T10:00:00.000Z",
  "completeness": "complete",
  "followers": [{ "id": 1, "login": "mojombo" }],
  "following": []
}
```

Each account stores only `id` and `login`. Public avatar and profile URLs are derived:

- Avatar: `https://avatars.githubusercontent.com/u/{id}?v=4` when `id > 0`, otherwise `https://avatars.githubusercontent.com/{login}`.
- Profile: `https://github.com/{login}`.

This reduces storage and gives imported files no URL fields to trust.

## Snapshot store behavior

`snapshotStore.ts`:

- `loadBaseline(userId, login)` first reads `whodisgit_snapshot_v2_{userId}` and accepts it only if parsed and its `userId` matches. Otherwise it reads legacy `whodisgit_snapshot_{login.toLowerCase()}`, migrates it and sets completeness to `unknown`. Legacy keys are never modified or deleted, so rollback to 1.1 remains possible.
- `saveBaseline(snapshot)` requires a non-null `userId`, writes key `whodisgit_snapshot_v2_{userId}` and returns the write result.
- `listBaselines()` lists version 2 keys, parses each and filters invalid entries. It powers Settings count, export and import reporting.
- The version 2 prefix differs from legacy because valid logins cannot contain an underscore in that position, so key collisions cannot occur.

One baseline exists per numeric GitHub user ID. A login rename does not create a second baseline.

## Creating and comparing

`compareWithBaseline` in `src/features/history/`:

1. Load baseline for the analysis profile.
2. If absent, create snapshot only if followers and following are both complete. Write it and return status `saved` or `storage_failed`.
3. If present, call `diffSnapshot` with the current followers dataset. If followers are partial, return `diff: null` and status `skipped_partial`.
4. Otherwise return new followers, lost followers, previous capture time and `baselineVerified` (true only when previous completeness was `complete`).

`storeAsBaseline` is used by the manual save action and returns the same statuses. Save is ignored for demo analyses in `useAnalysis`.

## Import and validation

`parseSnapshot` validates untrusted data strictly:

- Value must be an object, version must be numeric 2, login must match `isValidLogin`.
- `userId` must be null for legacy or a positive safe integer; imported files require non-null user IDs.
- `completeness` must be `complete` or `unknown`.
- `capturedAt` must parse as a date; it is normalized with `toISOString`.
- Followers and following must be arrays. Each item must be an object with valid login; a valid positive safe integer ID is kept, anything else becomes 0.
- Only known fields are copied into a new object, so extra properties cannot ride along.

`parseSnapshotFile(text)` requires:

- `text.length <= 20 MB` (`MAX_IMPORT_BYTES = 20 * 1024 * 1024`).
- JSON parse success.
- Object with `format: 'whodisgit-snapshots'`, `version: 2`, array `snapshots`.
- At least one snapshot; every entry parses and has a non-null user ID.

One bad entry rejects the entire file, and `LocalDataSection` also checks `file.size` before reading so oversized files never reach memory. Valid entries replace baselines with the same user ID. A partial write failure reports storage failure.

## Export format

`serializeSnapshots` produces:

```json
{ "format": "whodisgit-snapshots", "version": 2, "snapshots": [ /* version 2 snapshots */ ] }
```

Only version 2 baselines from `listBaselines()` are exported. Legacy entries are not included in backup files.

## Deletion

`deleteAllLocalData` removes every key starting with `whodisgit_`. Settings asks for confirmation before calling it, then clears recent searches and remembered username state in the dashboard. It does not delete anything on GitHub, revoke tokens or affect other origins.

## Related pages

[Snapshot and Changes](Snapshot-and-Changes.md) | [Privacy and Local Data](Privacy-and-Local-Data.md) | [Domain Models](Domain-Models.md) | [Security](Security.md) | [Architecture](Architecture.md)
