# FAQ

## Does WhoDisGit need a GitHub account?

No. The app reads public GitHub data. An account and token are only useful when the anonymous API quota of 60 requests per hour is not enough for the lists you want.

## Does it show who unfollowed me?

No. GitHub does not record unfollow events. The interface avoids the word "unfollowers" because "you follow only" does not mean those accounts ever followed you back. Changes are shown only after WhoDisGit has stored a complete baseline in this browser and a later analysis is compared with it. The page states the interval between the two captures, not the exact day something changed.

## Where is my token stored?

In React state for the open page only. It is not written to `localStorage`, session storage, the URL, error messages, logs or exports. A legacy token saved by an older release under `whodisgit_pat` is deleted when the app starts. See [Personal Access Tokens](Personal-Access-Tokens.md).

## What data leaves my browser?

During an analysis, the username and, if entered, the token go to `https://api.github.com`. Avatars in real results load from `*.githubusercontent.com`. The contribution chart loads from `ghchart.rshah.org` only after you choose to load it, and that request tells the third party the username and your IP address. GitHub Pages, the site host, sees page requests including the query string, but not the part of the address after `#`, where profile routes live. Full details are in [Security](Security.md).

## Why does a count say at least or unknown?

Lists can be partial when pagination fails, the rate limit runs out or the quota budget saves requests for a list that can finish. A partial list cannot prove that someone is missing, so any relation that depends on it is shown as unavailable or as a lower bound. Missing values are never displayed as zero. See [Known Limitations](Known-Limitations.md).

## Why can a list be marked incomplete when it seems to have loaded?

A dataset is complete only if pagination reached the last page and the fetched count is close to the count on the GitHub profile. GitHub counters can differ slightly, for example because of suspended accounts. WhoDisGit tolerates a shortfall of up to 5 percent and records a warning. Larger differences mark the list partial. The 5 percent rule is a heuristic, not a GitHub guarantee.

## What happens if I analyze someone with more than 10,000 related accounts?

The figure keeps the real disc areas and lets one mark stand for several accounts. The list below the figure still contains every account. Above that limit marks cannot be selected individually in the figure. See [Conjunction Visualization](Conjunction-Visualization.md).

## Does WhoDisGit work offline or as an app?

The build includes a PWA manifest and icons, and the static shell can be installed by browsers that support that. Analyses still need access to `https://api.github.com`. There is no service worker in the repository, so the app is not presented as a full offline application.

## Can I delete what is stored in my browser?

Yes. Open Settings and choose **Delete all local data**. This removes every `whodisgit_` key, including preferences, recent searches and snapshots. It cannot be undone. Export snapshots first if you want a backup. See [Privacy and Local Data](Privacy-and-Local-Data.md).

## Why does Lighthouse accessibility score 100 if accessibility work is still open?

Automated checks cover only part of accessibility. Axe reports no issues in the 83 captured states for version 1.3.0, but screen readers, real phones, Safari, Firefox, Windows contrast themes, 200 percent zoom and testing with people with disabilities remain open. Lighthouse 100 does not equal WCAG conformance. See [Accessibility](Accessibility.md).

## Is this affiliated with GitHub?

No. WhoDisGit is an independent open-source project that uses the public GitHub REST API. It does not write to GitHub and needs no write scopes.

## How do I report a security issue?

Report vulnerabilities privately through [GitHub Private Vulnerability Reporting](https://github.com/AtaCanYmc/WhoDisGit/security/advisories/new) or email `atacanymc@gmail.com`. Do not open a public issue. See [Security](Security.md).
