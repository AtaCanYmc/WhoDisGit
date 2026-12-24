# Repository Explorer

The Repositories view shows public repositories owned by the analyzed account with totals, filters, sorting, star bars and exports.

![Repository explorer in the dark theme with fictional repositories, totals and filters](assets/repositories-dark.webp)

## Data and completeness

Repositories come from `/users/{login}/repos?type=owner&sort=updated` with `per_page=100`. An expected count of zero costs no request. Unlike followers and following, a repository list may be loaded partially and still be shown, because partial repository data is useful as a lower bound.

The dataset is complete only if pagination reached the last page and the fetched count is close to `public_repos` within the 5 percent heuristic. If repositories are partial:

- Total stars, total forks, repository count and source count are shown as lower bounds using the count formatter.
- Primary language in the Profile view becomes unknown.
- The empty state distinguishes no public repositories from a failure to load repositories.

## Totals

Four metrics appear above the table:

| Metric | Calculation |
| :--- | :--- |
| Total stars | Sum of `stargazers_count` |
| Total forks | Sum of `forks_count`, with missing values treated as zero |
| Repositories | Number of loaded repository items |
| Sources | Repositories where `fork` is false |

The metric row uses `formatCount` with the completeness flag so partial totals communicate "at least".

## Table

Columns are Name, Language, Stars, Forks, Created and Updated. On wide screens the table shows real column headers and `aria-sort` on the sorted column. On small screens each row becomes a block while keeping table roles for assistive technology.

Each name cell shows:

- Repository name as a safe external link when the URL passes validation, otherwise plain text.
- An archived badge when `archived` is true.
- A fork badge when `fork` is true.
- The description below the name when present.

Stars include a horizontal bar proportional to the repository with the most stars in the loaded data. Bars are neutral `measure` color because copper and patina already carry follow-direction meaning. The accessible star value is printed as text or as a `stars` label on small screens.

Dates use month and year, UTC. Invalid or missing dates show unknown. A missing fork count shows unknown in the table while contributing zero to the total metric.

## Details of one repository

**Details** loads one repository: default branch, last push, stars and forks. The demo has no details because it sends no requests.

### Maintenance checks

The dialog shows four checks with the same weight, each with its reason (version 1 of the rules):

| Check | Met when | Unknown when |
| :--- | :--- | :--- |
| Not archived or disabled | GitHub reports neither | GitHub does not report one of them |
| Last push | The last push is at most 180 days old. You can choose 90 or 365 days | GitHub reports no date. A repository without any push does not meet the check |
| Has a README | GitHub finds one | It was not checked yet, or the request failed |
| Has a license file | GitHub finds one, also when it does not recognize the license | It was not checked yet, or the request failed |

The total appears only when all four checks are known. An archived repository is marked as such, because no new push is expected. When GitHub reports a size of zero, the dialog says that the repository may be empty. The checks say nothing about quality or security. The chosen time is not saved. Rules: `src/domain/repositoryHealth.ts`.

**Check README and license** in that dialog sends two more requests, only after the click:

| Result | README | License |
| :--- | :--- | :--- |
| Found | Size, number of headings and code blocks | Name of the license that GitHub recognizes |
| Found, with limits | Only the size when the file is larger than 256 KB, not Markdown or not readable | A note when GitHub does not recognize the license |
| Not found | GitHub answered 404 | GitHub answered 404 |
| Unknown | The request failed, with the reason | The request failed, with the reason |

The README text is never shown, kept or run. The counts do not rate the quality of a repository. Source: `src/services/github/repositoryEvidence.ts`.

## Search, filters and sorting

Controls above the table:

- Search by name or description.
- Minimum stars: all, 1, 5, 10, 50 or 100.
- Creation year: all, or a year present in the loaded repositories.
- Sort by stars, forks, updated date or name.

The default sort is stars. Ties are handled by the domain filter and sort function. A status line states how many repositories are visible out of the loaded total. When filters match nothing, an empty state explains the mismatch and offers a **Clear filters** button.

The table renders the first 100 visible rows. If more match, a button reveals all matching rows. This avoids virtualization complexity for variable-height rows while keeping large profiles responsive. See decision 21 in `docs/design/DECISIONS.md`.

## Exports

The export buttons export the visible filtered and sorted rows, not all repositories if a filter is active. Available formats are CSV, JSON, Markdown and NDJSON. File names start with `whodisgit-repos-{login}` and use the format extension.

Repository columns:

| Column | Key | Markdown table |
| :--- | :--- | :--- |
| Name | `name` | Included |
| Full Name | `full_name` | Omitted |
| Description | `description` | Included |
| Language | `language` | Included |
| Stars | `stars` | Included |
| Forks | `forks` | Included |
| Is Fork | `is_fork` | Omitted |
| Is Archived | `is_archived` | Omitted |
| URL | `html_url` | Included as safe link |
| Created At | `created_at` | Omitted |
| Updated At | `updated_at` | Omitted |

Markdown omits metadata columns that make a reading table noisy. JSON, NDJSON and CSV include all columns. CSV formula neutralization and token-shaped text masking apply to exports. See [Data Exports](Data-Exports.md).

## Routing

Repositories is addressable at `#/{login}/repositories` and `#demo/repositories`. Switching views reuses the same analysis and does not refetch data. See [Routing and Deep Links](Routing-and-Deep-Links.md).
