# Getting Started

WhoDisGit is a client-side web app for exploring public GitHub follow relationships, repository totals and follower changes between local visits. This page covers using the hosted app, running it locally, the first analysis and where to go next.

## Use the hosted app

Open [https://atacanymc.com.tr/WhoDisGit/](https://atacanymc.com.tr/WhoDisGit/). The default language is Turkish; the language selector in Settings offers Türkçe, English, Español, Deutsch and Français. Theme defaults to the system preference and can be changed in Settings.

No install or account is needed. If you only want to see the interface, choose **Open the demo profile** (Turkish: **Örnek profili aç**). The demo is fictional and makes no network request.

## Run locally

Requirements are Node.js `^22.22.2 || ^24.15.0 || >=26.0.0` (CI uses Node 24), npm and Git.

```bash
git clone https://github.com/AtaCanYmc/WhoDisGit.git
cd WhoDisGit
npm install
npm run dev
```

The Vite dev server opens on `http://localhost:3000`. For a production-like check:

```bash
npm run build
npm run preview
```

`npm run ci` runs type-check, lint, tests with coverage and the production build. See [Local Development](Local-Development.md) for all commands and configuration details.

## Analyze a profile

1. Enter a GitHub username on the start page. A Personal Access Token (PAT) is optional; open **Token and options** if you want to set one or remember the username in this browser.
2. Choose **Start Analysis**. WhoDisGit reads the profile, then followers, following and public repositories from `https://api.github.com`.
3. When the analysis finishes, the workspace opens on Network. Switch between Network, Changes, Repositories and Profile using the view links.

While loading, the page shows real progress for the profile and each list page. You can cancel at any time, and a new search for another user aborts the previous run.

## What each view is for

| View | Address | Purpose |
| :--- | :--- | :--- |
| Network | `#/{login}/network` | Relationship groups, all followers and following, search and the conjunction figure |
| Changes | `#/{login}/changes` | Compare followers with the baseline stored in this browser |
| Repositories | `#/{login}/repositories` | Repository table, totals, filters and sorting |
| Profile | `#/{login}/profile` | Profile facts, primary language, repository metrics and an optional contribution chart |

See [Network Explorer](Network-Explorer.md), [Snapshot and Changes](Snapshot-and-Changes.md), [Repository Explorer](Repository-Explorer.md) and [Profile Analysis](Profile-Analysis.md).

## Try the demo

Open [https://atacanymc.com.tr/WhoDisGit/#demo/network](https://atacanymc.com.tr/WhoDisGit/#demo/network) or choose the demo action on the start page. The demo uses a fixed fictional profile with 136 followers, 74 followed accounts and 112 mutual follows. It draws avatars itself, contains no links to GitHub, makes no API request, stores nothing and never changes your local snapshots. See [Interactive Demo](Interactive-Demo.md).

## If data is incomplete

A list is complete only when pagination reached its last page and the count is consistent with the profile count, within the documented 5 percent tolerance. When a list is partial, the interface labels it and does not compute answers that depend on the missing people. For example, followers that do not follow back are unavailable if the follower list is partial. See [Known Limitations](Known-Limitations.md), [Rate Limits](Rate-Limits.md) and [Conjunction Visualization](Conjunction-Visualization.md).

## Choose a locale and theme

Settings is available from the start page and the workspace header. It includes:

- Theme: System, Dark (Observatory) or Light (Atlas).
- Language: Türkçe, English, Español, Deutsch, Français.
- Local Data: export snapshots, import snapshots and delete all local data.

See [Themes and Languages](Themes-and-Languages.md) and [Privacy and Local Data](Privacy-and-Local-Data.md).

## Next steps

- [Quick Start](Quick-Start.md) for a one-screen checklist.
- [User Guide](User-Guide.md) for every view and control.
- [FAQ](FAQ.md) and [Troubleshooting](Troubleshooting.md) for common questions and errors.
- [Architecture](Architecture.md) for how the app works under the hood.
