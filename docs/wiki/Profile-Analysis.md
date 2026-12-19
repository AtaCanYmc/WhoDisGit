# Profile Analysis

The Profile view and the shared profile heading present public facts about the analyzed account and derived metrics from its public repositories.

![Profile view in the dark Observatory theme with fictional profile facts](assets/profile-dark.webp)

## Data source

The profile comes from `GET https://api.github.com/users/{username}`. Public repositories come from `GET https://api.github.com/users/{login}/repos?type=owner&sort=updated` with `per_page=100` and pagination. Both use the shared API client described in [GitHub API Integration](GitHub-API-Integration.md).

## Profile heading

At the top of every result view the heading shows the analyzed account's avatar, display name, login and a short data status. The data status includes the collection time and completeness state. Selecting a view updates the document title to include the login and view name. The profile name is the `h1` and receives focus after an analysis the user started.

## Profile facts

The Profile view starts with followers, followed accounts, repositories, total stars and total forks. Each links to the view with the details, and the time of the data is below. Totals from an incomplete repository list are lower bounds.

With a [saved observation](Snapshot-and-Changes.md#observation-history), each count also shows how it changed since the baseline, or since the oldest observation when none is pinned. A change that cannot be known is left out. Growth over time is in the Changes view.

Below that, the Profile view shows these rows when values exist:

| Field | Source | Notes |
| :--- | :--- | :--- |
| Bio | Profile response | Shown as a wider lead paragraph when present |
| Member since | `created_at` | Formatted month and year, with years as a unit when more than zero |
| Location | `location` | Hidden when empty |
| Company | `company` | Hidden when empty |
| Website | `blog` | Rendered only when it passes the safe URL check; displayed without the protocol |
| Sources | Derived from loaded repositories | Count of repositories that are not forks, marked as lower bound if the repository list is partial |
| Primary language | Derived from loaded repositories | Language with the most repositories among loaded items, unknown if repositories are partial because another language could be ahead |
| Gists | `public_gists` | Shows unknown if the field is absent |

The profile heading also renders a hireable label when the profile response has `hireable: true`. The hireable value is not part of the fact list.

### Top repositories

The first five repositories by stars, forks or last push. Forks and archived repositories are left out unless you include them. Equal values share a rank, and the view says how many more have the value of the last one. Repositories without any star or fork are not listed. When the list is incomplete or a value is missing, the view says that a repository may be absent.

### Public profile fields and milestones

The fields list says which of name, bio, location, company and website the owner has filled in. **Unknown** means that GitHub's answer did not have the field. This is not a score.

Milestones are round numbers that the public counts reach: followers, repositories, stars, languages and full years of membership. Only the highest one of each kind is shown. They are defined in `src/domain/profileEvidence.ts` and are not GitHub achievements. A lower bound is enough to reach one.

A button opens the GitHub profile. Links accept only absolute `http` or `https` URLs without embedded credentials, using `toSafeExternalUrl`. A malformed or unsafe value is not rendered as a link.

## Repository metrics

Repository totals are computed by `computeRepoMetrics` in `src/domain/analytics.ts` from the loaded repository dataset. The key metrics used across the workspace are:

- Total stars: sum of `stargazers_count` across loaded repositories.
- Total forks: sum of `forks_count`, treating a missing value as zero.
- Repository count: number of loaded items.
- Source count: repositories where `fork` is false.
- Primary language: most common non-null language by repository count.

When the repository list is partial, totals are lower bounds and the interface uses count formatting that communicates "at least". Because a missing page could change language ranking, primary language becomes unknown instead of naming a leader.

## Contribution chart

The profile page offers an annual contribution chart from the third-party service `ghchart.rshah.org`, but only after explicit consent. Before loading, a notice explains that the service will see the username and the visitor's IP address. The chart is never loaded automatically.

Limits of the chart:

- It is a third-party request outside the `api.github.com` network policy and is loaded only after the user chooses it.
- A profile without a safe GitHub profile link gets no chart, because the service resolves the login on GitHub.
- The chart is an image, so its data is not part of exports or local snapshots.

## Incomplete profile data

The profile endpoint itself must succeed; if it fails, the analysis stops and shows an error. Once the profile is loaded, partial list data still leaves profile facts visible. Completeness notices list which lists are partial and why. Unknown profile fields are shown as unknown rather than zero.

## Address and state

The Profile view is addressable at `#/{login}/profile`. Switching to another view does not repeat the request. A deep link with `?username={login}` loads the Network view by default. See [Routing and Deep Links](Routing-and-Deep-Links.md) and [State Management](State-Management.md).
