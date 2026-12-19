# Snapshot and Changes

GitHub does not keep an unfollow history. WhoDisGit can compare your current followers with a baseline it stored earlier in this browser. The result is a difference between two capture dates, not the exact day anything changed.

![Changes view in the dark theme showing a fictional baseline comparison](assets/changes-dark.webp)

## How a baseline is created

The first complete analysis becomes the baseline for the numeric GitHub user ID. Later analyses are compared with that stored baseline. Derived values are never stored; a snapshot contains only the account ID, login, capture time, completeness and the identity pairs of followers and following.

Rules from `createSnapshot`, `diffSnapshot` and `compareWithBaseline`:

- Both followers and following lists must be complete for a snapshot to be created.
- A partial list never becomes a snapshot and never triggers a comparison.
- A demo analysis never stores or changes a snapshot.
- A baseline changes only when the user updates it in the Changes view.
- The baseline is keyed by numeric user ID, so a login change does not create a second baseline. Release 1.1 baselines keyed by login are read only when no version 2 snapshot exists.

The Changes view includes a **Save this analysis as baseline** action (translated in each locale). After a successful save it shows a saved state. If browser storage fails, the app reports the failure instead of pretending the snapshot was stored.

## Reading the comparison

When a complete baseline exists and the current follower list is complete, the view shows:

- The baseline capture date formatted for the current locale.
- People who no longer follow you: in the baseline followers but absent now.
- New followers: in current followers but absent from the baseline.
- The interval between captures, stated as a number of days. The exact day of a change inside that interval cannot be known.
- A button to update the baseline to the current analysis.

People are matched by numeric ID, falling back to login only when an ID is missing. The view uses the same searchable, sortable account browser and exports as the Network view, with groups for no longer following and new followers.

## Observation history

**Save observation** in the Changes view stores the current lists, repository counts and their coverage under the current date, up to 30 per account. Nothing is saved without this button, and the demo has no history.

Below it, the view lists the saved observations of the account, newest first:

- **Use as baseline** pins an observation. The comparison between observations starts there. The changes at the top of the view still use the fixed baseline described above.
- **Delete** removes one observation. You can also keep only the newest 5, 10 or 20, or delete all of the account. The pinned observation stays when older ones are deleted.
- Settings lists every account in the history and deletes it as a whole, even when the account no longer exists on GitHub.

Every deletion asks first and cannot be undone. Export the history in Settings to keep a copy. Details: [Storage schema](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/STORAGE.md).

### Changes between observations

With two or more observations, the view shows who was added and removed between them: new followers, accounts that no longer follow you, newly followed and no longer followed accounts.

- The first entry covers the time from the baseline to the newest observation, or the whole period without a baseline. The others go from one observation to the next. You can also choose any two observations.
- **Repository changes** lists net star and fork changes, and repositories that are new, renamed or no longer listed. A repository that is no longer listed may have been deleted, transferred or made private. The star total of an entry counts only repositories in both observations.
- Each entry shows both dates and the time between them. The exact day of a change is not known, and a change that was undone in between is not visible.
- **Unknown** means that a list was incomplete or unverified in one of the two observations.

### Growth

With two or more observations, **Growth** shows followers, followed accounts, repositories, stars or forks by day, week or month, as a chart and as a table with the same numbers.

- Each period uses its last observation. Periods and dates are in UTC, and weeks start on Monday.
- Changes are shown only between periods that follow each other. Periods without data are named, break the line and are never estimated.
- There is no percentage when the earlier count was zero.

## Legacy snapshots from release 1.1

Release 1.1 stored baselines without a version, owner ID or completeness record. Current versions read those entries as read-only legacy baselines with completeness `unknown`. The Changes view warns that the baseline may be incomplete and that new followers can be overstated. Legacy keys are not modified or deleted, so returning to release 1.1 keeps them usable. Updating the baseline writes a version 2 entry, which then takes precedence.

## Storage format

Version 2 snapshots use the key `whodisgit_snapshot_v2_{userId}`. Stored data and exported files use the shape:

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

Only `id` and `login` are stored per account. Avatar and profile URLs are derived when needed, which saves space and avoids trusting imported URLs. A numeric ID that is not a positive safe integer is stored as 0 and matching falls back to login for that entry.

## Backup, import and limits

Settings includes Local Data actions:

- **Export snapshots** downloads all version 2 snapshots as JSON with format `whodisgit-snapshots`, version 2, and a snapshots array.
- **Import snapshots** accepts the same format. The file limit is 20 MB. Every entry is validated strictly; only known fields are copied. One invalid entry or a snapshot without a user ID rejects the whole file and changes nothing. A valid import replaces the baseline of the same numeric user ID and reports how many snapshots were imported.
- **Delete all local data** removes all keys starting with `whodisgit_`, including snapshots, preferences and recent searches.

Legacy 1.1 snapshots are not part of the version 2 export. See [Storage and Snapshots](Storage-and-Snapshots.md) for parsing and security details.

## Limits to keep in mind

- There is one baseline per account. A timeline with more than two points waits for engineering milestone E, which is planned and not implemented. See [Roadmap](Roadmap.md).
- A comparison needs a complete follower list. If followers are partial, no comparison is shown.
- A legacy baseline may overstate new followers because old versions did not record whether every page was loaded.
- Browser storage can be cleared by the user or the browser, or blocked in private modes. The app does not sync snapshots anywhere.
- The exact time between captures is known from timestamps, but GitHub gives no event timestamps.

## Related pages

[Storage and Snapshots](Storage-and-Snapshots.md) | [Privacy and Local Data](Privacy-and-Local-Data.md) | [Data Exports](Data-Exports.md) | [Troubleshooting](Troubleshooting.md)
