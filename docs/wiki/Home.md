![WhoDisGit social banner: a cropped conjunction figure beside the WhoDisGit wordmark and the line See who follows you back](assets/banner-observatory.png)

# WhoDisGit

**See who follows you back on GitHub, who does not, and what your repositories add up to.** Everything runs in your browser. No account, no backend, no telemetry.

| Live app | Interactive demo | Product video | Source | Releases |
| :--- | :--- | :--- | :--- | :--- |
| [atacanymc.com.tr/WhoDisGit](https://atacanymc.com.tr/WhoDisGit/) | [Open the demo profile](https://atacanymc.com.tr/WhoDisGit/#demo/network) | [Watch on YouTube](https://youtu.be/l21Cq_gH0Co) | [AtaCanYmc/WhoDisGit](https://github.com/AtaCanYmc/WhoDisGit) | [whodisgit-v1.4.0](https://github.com/AtaCanYmc/WhoDisGit/releases/tag/whodisgit-v1.4.0) |

Current release: **1.4.0** (verified against commit `81dd32b` on 2026-12-19).

## What it does

WhoDisGit reads public GitHub data directly from `https://api.github.com`. It separates accounts you follow that do not follow you back, accounts that follow you only, and mutual follows. A second view shows repositories and their totals, and a third compares your followers with a baseline stored in this browser.

The product is built around a single rule: **an incomplete list is never shown as a complete answer**. Values that cannot be proven are marked unknown, never zero.

| Area | What you get |
| :--- | :--- |
| Network | Three relation groups, all followers and all followed accounts, search, sorting, copy, profile links and the conjunction figure |
| Conjunction figure | Two discs whose areas match the counts, overlapping by mutual follows, with one mark per account and a linked account list |
| Repositories | Public repositories with totals, filters, sorting and exports |
| Profile | Member since, location, company, website, gists, primary language, sources, followers and following counts |
| Changes | A local baseline per account and a comparison of new and lost followers since that baseline |
| Exports | CSV, JSON, Markdown and NDJSON for the list on screen |
| Settings | Theme, one of five languages, snapshot backup and import, and local data deletion |

## Quick start

1. Open the [live app](https://atacanymc.com.tr/WhoDisGit/) or try the [demo profile](https://atacanymc.com.tr/WhoDisGit/#demo/network).
2. Enter a GitHub username. A token is optional and only needed when the anonymous rate limit is too small.
3. Review Network, Changes, Repositories and Profile. Export any list you need.

For installation, local development and every view, start with [Getting Started](Getting-Started.md).

![WhoDisGit start page in the dark Observatory theme: headline Beyond the username, a username field, and overlapping discs of marks](assets/home-dark.webp)

## Spectral Atlas

Version 1.3.0 introduced the Spectral Atlas identity: two themes, **Observatory** (carbon, bronze, parchment, copper and patina) and **Atlas** (warm paper, deep ink, vermilion and ocean ink), one variable type family, and a conjunction symbol that is also the product figure. Version 1.4.0 added motion, layouts for phones and a shorter account list on wide screens.

The figure is not decorative. Disc area matches follower and following counts, overlap area matches mutual follows, and each mark stands for one account. Shape repeats color so the figure still works without color vision, and the account list remains the accessible version of the same information.

[Explore Spectral Atlas](Spectral-Atlas.md) | [Conjunction Visualization](Conjunction-Visualization.md) | [Data Visualization](Data-Visualization.md) | [Accessibility](Accessibility.md)

![WhoDisGit workspace network view with the conjunction figure beside the account list](assets/demo-network-dark.webp)

## Screenshots

All screenshots on this wiki were captured on 2026-12-19 from the production build of version 1.4.0, using the fictional fixture or demo profile. No real GitHub account data appears in them. See [Screenshots and evidence](#screenshots-and-evidence) below.

![Repository explorer showing fictional repositories, star bars and filters](assets/repositories-dark.webp)

![Changes view showing the local baseline comparison with fictional data](assets/changes-dark.webp)

## Documentation map

| Section | Start here |
| :--- | :--- |
| Overview | [Getting Started](Getting-Started.md), [Quick Start](Quick-Start.md), [Interactive Demo](Interactive-Demo.md), [FAQ](FAQ.md), [Troubleshooting](Troubleshooting.md) |
| User Guide | [User Guide](User-Guide.md), [Profile Analysis](Profile-Analysis.md), [Network Explorer](Network-Explorer.md), [Conjunction Visualization](Conjunction-Visualization.md), [Repository Explorer](Repository-Explorer.md), [Snapshot and Changes](Snapshot-and-Changes.md), [Data Exports](Data-Exports.md), [Personal Access Tokens](Personal-Access-Tokens.md), [Rate Limits](Rate-Limits.md), [Themes and Languages](Themes-and-Languages.md), [Privacy and Local Data](Privacy-and-Local-Data.md) |
| Spectral Atlas | [Spectral Atlas](Spectral-Atlas.md), [Brand Identity](Brand-Identity.md), [Design System](Design-System.md), [Observatory and Atlas](Observatory-and-Atlas.md), [Typography and Color](Typography-and-Color.md), [Data Visualization](Data-Visualization.md), [Motion and Interaction](Motion-and-Interaction.md), [Accessibility](Accessibility.md) |
| Developer Guide | [Architecture](Architecture.md), [Project Structure](Project-Structure.md), [Local Development](Local-Development.md), [GitHub API Integration](GitHub-API-Integration.md), [Domain Models](Domain-Models.md), [State Management](State-Management.md), [Storage and Snapshots](Storage-and-Snapshots.md), [Routing and Deep Links](Routing-and-Deep-Links.md), [Testing](Testing.md), [Performance](Performance.md), [Security](Security.md), [Deployment](Deployment.md), [Release Process](Release-Process.md) |
| Community | [Contributing](Contributing.md), [Development Workflow](Development-Workflow.md), [Roadmap](Roadmap.md), [Design Roadmap](Design-Roadmap.md), [Known Limitations](Known-Limitations.md), [Changelog](Changelog.md), [License](License.md), [Credits](Credits.md) |

The sidebar mirrors this structure. The footer links to the repository, app and release.

## Privacy and security at a glance

- The browser talks directly to `https://api.github.com`. WhoDisGit has no backend, no analytics and no telemetry.
- Tokens stay in memory for the open page. They are never written to storage, links, errors or exports. A legacy token from an older release is deleted at startup.
- Preferences and snapshots live in this browser's `localStorage`. Snapshots contain only numeric IDs and logins, and can be exported, imported or deleted in Settings.
- The production build uses a Content Security Policy that allows scripts only from the site itself and network access only to `https://api.github.com`.
- The one third-party request is the contribution chart from `ghchart.rshah.org`, loaded only after explicit consent.
- External links accept only `http` and `https` URLs without embedded credentials. CSV exports neutralize spreadsheet formulas and exports mask text shaped like GitHub tokens.

Read the full [Security](Security.md) page for the verified controls, threat model and known limits, and [Privacy and Local Data](Privacy-and-Local-Data.md) for the user-facing view.

## Technology

| Part | Choice |
| :--- | :--- |
| UI | React 18.3, TypeScript 7 type checker with TypeScript 6 compatibility build, Tailwind CSS v4 |
| Build | Vite 6 |
| Tests | Vitest 5, Testing Library, MSW, Playwright with axe-core |
| Hosting | GitHub Pages with GitHub Actions |
| Text and icons | Archivo and Geist Mono, self-hosted under SIL OFL 1.1; lucide icons and three custom relation marks |
| License | MIT, copyright 2026 AtaCanYmc |

## Contributing

Contributions follow Conventional Commits, layer rules enforced by ESLint, tests that never reach the network, and the five-locale translation contract. Read [Contributing](Contributing.md) and [Development Workflow](Development-Workflow.md) before opening a pull request. Roadmap status lives in the repository documents [ROADMAP.md](https://github.com/AtaCanYmc/WhoDisGit/blob/main/ROADMAP.md) and [DESIGN_ROADMAP.md](https://github.com/AtaCanYmc/WhoDisGit/blob/main/DESIGN_ROADMAP.md); the wiki pages summarize them and link back rather than maintaining a second roadmap.

## Screenshots and evidence

The screenshots on this wiki were generated in a studio setting from the local production build served by `vite preview`, using `docs/design/tools/capture-launch.mjs`, `docs/design/tools/fixture.mjs` and the fictional demo profile in `src/features/demo/demoProfile.ts`. The live production site was separately checked for version 1.4.0, CSP, the demo route, zero external requests on the demo and no page errors. The contribution chart was not loaded during captures.

The social banner is `public/social.png` from the repository. The legacy pre-Spectral Atlas `assets/banner.svg` was removed from the repository.

Wiki content verified on 2026-12-19 against version 1.4.0.
