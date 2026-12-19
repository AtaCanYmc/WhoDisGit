# User Guide

WhoDisGit has a start page and a workspace with four views. This guide maps the screens, data rules and every day-to-day action. Each section links to a focused page.

![WhoDisGit start page in the dark theme](assets/home-dark.webp)

## Start page

The start page has one primary field, a GitHub username. **Token and options** opens the optional token field, the remember username checkbox and recent searches. The figure on the page uses fictional demo data and is labelled as such.

Actions:

- Submit a username to start an analysis. A leading `@` is removed.
- Open the demo profile to explore the workspace without a request.
- Open Settings for theme, language and local data.
- Select one of the three relation counts in the explanatory section to highlight that relation on the page figure.

## Workspace header

After an analysis starts, the header allows a new username, opens **Token and options**, provides view links and Settings, and returns to the start page. While loading, the primary action is Cancel. A new search aborts the running analysis, including its requests.

The workspace views are addressable:

| View | Hash route | Main content |
| :--- | :--- | :--- |
| Network | `#/{login}/network` | Conjunction figure, relation groups, all followers and following |
| Changes | `#/{login}/changes` | Baseline comparison and baseline save action |
| Repositories | `#/{login}/repositories` | Totals and repository table with filters |
| Profile | `#/{login}/profile` | Profile facts and optional contribution chart |

See [Routing and Deep Links](Routing-and-Deep-Links.md).

## Network view

The Network view is the default result. It contains:

- The conjunction figure beside the account browser on wide screens, or above it on phones.
- Group switches for follows you only (accounts you follow that do not follow back), fans (accounts that follow you only), mutuals, all followers and all following.
- Search, A to Z sorting, copy username, open profile and row selection for the figure.
- Exports for the visible list.

The relation counts are exact only where the data proves them. The count of mutuals can be shown with `>=` when lists are partial. Groups that need a partial list are unavailable and say so. Read [Network Explorer](Network-Explorer.md) and [Conjunction Visualization](Conjunction-Visualization.md) for details.

## Changes view

Changes compares current followers with the baseline stored for the numeric GitHub user ID in this browser. The first complete analysis in a browser becomes the baseline. Later analyses show people who no longer follow you and new followers since the baseline date. Partial lists are never stored or compared. A baseline from release 1.1 is read-only and marked unverified.

See [Snapshot and Changes](Snapshot-and-Changes.md).

## Repositories view

Repositories shows totals for stars, forks, repository count and source repositories, followed by a searchable and sortable table. Filters cover minimum stars and creation year. Up to 100 rows show first; a button reveals the rest. Partial data marks totals as lower bounds. See [Repository Explorer](Repository-Explorer.md).

## Profile view

Profile lists facts from the GitHub user endpoint and derived metrics from the loaded repositories. If the profile has a safe GitHub link, the contribution chart can be loaded after consent. See [Profile Analysis](Profile-Analysis.md).

## Settings

Settings opens as a dialog over the current screen. It contains theme, language and local data controls, including snapshot export, snapshot import and deletion of all WhoDisGit keys. See [Themes and Languages](Themes-and-Languages.md), [Privacy and Local Data](Privacy-and-Local-Data.md) and [Storage and Snapshots](Storage-and-Snapshots.md).

## Accounts and tokens

An optional Personal Access Token raises the API limit and enables free ETag revalidation. It stays in memory only. Use a token without scopes. See [Personal Access Tokens](Personal-Access-Tokens.md) and [Rate Limits](Rate-Limits.md).

## Exports

Every account list and the repository table has export actions for CSV, JSON, Markdown and NDJSON. Exports cover the visible filtered and sorted rows, not the whole dataset if a filter is active. Cells are checked for token-shaped text and CSV formulas. See [Data Exports](Data-Exports.md).

## Data rules in one place

| Rule | Meaning |
| :--- | :--- |
| People are matched by numeric ID | Login is a fallback only when an ID is missing |
| Completeness is explicit | Each of followers, following and repositories is complete or partial |
| Partial data never becomes zero | Unprovable relations are unavailable; partial totals are lower bounds |
| Partial data never becomes a snapshot | Baselines need complete followers and following |
| Derived values are not stored | Relationships and repository metrics are recomputed from datasets |
| Non-reciprocal does not mean unfollowed | Without a stored baseline there is no history |

## Next pages

[Profile Analysis](Profile-Analysis.md) | [Network Explorer](Network-Explorer.md) | [Conjunction Visualization](Conjunction-Visualization.md) | [Repository Explorer](Repository-Explorer.md) | [Snapshot and Changes](Snapshot-and-Changes.md) | [Data Exports](Data-Exports.md)
