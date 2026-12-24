<!-- well-document · audit scorecard: G1:5 G2:5 G3:5 G4:5 G5:5 G6:5 · STATUS: PASS -->

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="./assets/landing-light.webp" />
    <img src="./assets/landing-dark.webp" alt="WhoDisGit start page: the headline Beyond the username, a username field, and two overlapping discs of marks, one mark per account" width="100%" />
  </picture>
</div>

# WhoDisGit

**See who follows you back on GitHub, who does not, and what your repositories add up to.** It runs in your browser, needs no account and is read-only.

[Open the app](https://atacanymc.com.tr/WhoDisGit/) · [Try the demo profile](https://atacanymc.com.tr/WhoDisGit/#demo/network) · [Watch the product video](https://youtu.be/l21Cq_gH0Co)

<div align="center">
  <a href="https://github.com/AtaCanYmc/WhoDisGit/releases"><img src="https://img.shields.io/static/v1?label=version&message=1.7.0&color=blue&style=flat" alt="Latest version" /></a> <!-- x-release-please-version -->
  <a href="https://github.com/AtaCanYmc/WhoDisGit/actions/workflows/ci.yml"><img src="https://github.com/AtaCanYmc/WhoDisGit/actions/workflows/ci.yml/badge.svg" alt="CI Status" /></a>
  <img src="https://img.shields.io/badge/React-18.3-61DAFB?style=flat&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-7-3178C6?style=flat&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Vite-6.4-646CFF?style=flat&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/GitHub_API-v3-181717?style=flat&logo=github&logoColor=white" alt="GitHub API" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue?style=flat" alt="License: MIT" /></a>
</div>

---

## Table of Contents

- [What It Shows](#what-it-shows)
- [Features](#features)
- [Privacy](#privacy)
- [System Architecture](#system-architecture)
- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
  - [Prerequisites](#prerequisites)
  - [Installation and Execution](#installation-and-execution)
  - [Makefile Targets](#makefile-targets)
- [Links to a Result](#links-to-a-result)
- [Deployment](#deployment)
  - [Automated Deployment (GitHub Actions)](#automated-deployment-github-actions)
  - [Manual Deployment](#manual-deployment)
- [Frequently Asked Questions](#frequently-asked-questions)
- [Technical Documentation](#technical-documentation)
- [Governance and Policies](#governance-and-policies)
- [License](#license)

---

## What It Shows

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="./assets/network-light.webp" />
    <img src="./assets/network-dark.webp" alt="Network view of the fictional demo profile: two overlapping discs with one mark per account, and groups of accounts with their counts beside it" width="100%" />
  </picture>
</div>

| View | Content |
| :--- | :--- |
| **Network** | A figure of two overlapping discs, one mark per account, next to the lists: accounts only you follow, accounts that only follow you, both ways, all followers, and everyone you follow |
| **Changes** | New followers, and accounts that no longer follow you, since the baseline saved in your browser, plus saved observations and what changed between them |
| **Repositories** | Stars, forks, languages and dates in a table with search, filters and four sort orders; selected repository details load on demand |
| **Profile** | Main counts with their date and changes since a saved observation, top repositories, filled-in profile fields, milestones, public gists, main language, and an optional contribution chart |

Many tools call everyone who does not follow back an "unfollower". WhoDisGit does not, because such an account may never have followed you. Only the **Changes** view shows who stopped following, and it needs an earlier analysis to compare with.

The screenshots show the fictional demo profile.

### Product Video

[![Watch the WhoDisGit product launch video on YouTube](./brag-output/brag.jpg)](https://youtu.be/l21Cq_gH0Co)

Watch the 90-second product walkthrough on [YouTube](https://youtu.be/l21Cq_gH0Co), recorded from the browser interface using the fictional demo profile.

---

## Features

- **Honest results**: Every list reports whether it is complete. What partial data cannot prove is shown as "Unknown", and lower bounds are marked with `≥`.
- **Matched by GitHub ID**: Renamed accounts do not cause false results.
- **Reliable API use**: Follows pagination links, respects rate limits, retries temporary failures, and can be cancelled.
- **Long lists**: Only the rows near the screen are rendered. Tested with 10,000 accounts.
- **Exports**: CSV, JSON, Markdown and NDJSON, protected against spreadsheet formula injection.
- **Identity card**: A picture of a profile as PNG or SVG, made in your browser. You choose what it shows.
- **Comparison of two profiles**: The same totals and main languages next to each other, from a link that holds only the two names.
- **Local observation history**: Save dated public network and repository observations explicitly in Changes. History is stored in IndexedDB, can be exported or restored through Settings, can be deleted by date or account, shows which accounts, stars, forks and repositories changed between any two observations, charts growth by day, week or month, and accumulates from the time you save it.
- **Local data control**: Export, import or delete everything the app has stored.
- **Accessible**: Keyboard operation, announced list sizes, and automated axe checks in every view. Tests with screen readers are [still open](docs/design/ACCESSIBILITY.md).
- **Five languages and two themes**: Turkish, English, Spanish, German and French, in dark and light.
- **Installable**: Web app manifest with icons for desktop and mobile.

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="./assets/repositories-light.webp" />
    <img src="./assets/repositories-dark.webp" alt="Repositories view of the fictional demo profile: totals, filters, and a table with a bar for the stars of each repository" width="100%" />
  </picture>
</div>

---

## Privacy

- There is no server and no telemetry. The browser talks to GitHub directly.
- A token is optional and needs no scopes. It stays in memory and is never saved or put in a link.
- The contribution chart comes from a third party and loads only after you agree.
- The demo sends no requests to GitHub and stores nothing about the demo profile.

---

## System Architecture

<picture>
  <source media="(prefers-color-scheme: light)" srcset="./assets/diagrams/architecture-light.svg" />
  <img src="./assets/diagrams/architecture-dark.svg" alt="System architecture: the browser sends a username and optional token to the React interface, which calls the GitHub API engine; the engine sends GET requests to api.github.com and passes datasets with a completeness status to the domain layer, which returns derived values to the interface; the interface reads and writes preferences and snapshots, never tokens, in localStorage and exports CSV, JSON, Markdown and NDJSON." width="100%" />
</picture>

---

The diagram shows the existing REST analysis and fixed-baseline flow. Explicit history captures additionally use a local IndexedDB database, with independent export/import and confidence metadata.

## Tech Stack

| Layer | Technology | Version | Purpose |
| :--- | :--- | :---: | :--- |
| **Framework** | React | 18.3 | Component hierarchy and application state |
| **Language** | TypeScript | 7.1 | Type contracts, compile-time safety, and interfaces |
| **Styling** | Tailwind CSS | 4.3 | Responsive design system and dark theme variants |
| **Bundler** | Vite | 6.4 | Development server and production Rollup compilation |
| **Icons** | Lucide React | 1.92 | Tree-shakeable SVG icon components |
| **API Provider** | GitHub REST API | v3 | Data source for profiles, relationships, and repositories |

---

## Quick Start

### Prerequisites

- Node.js 22.22.2 or later in the 22 series, 24.15 or later in the 24 series, or 26 and newer. CI tests all three lines.
- npm

### Installation and Execution

1. Clone the repository:
   ```bash
   git clone https://github.com/AtaCanYmc/WhoDisGit.git
   cd WhoDisGit
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` (or the port displayed in the terminal output).

4. Compile for production:
   ```bash
   npm run build
   ```

### Makefile Targets

A `Makefile` is included for developer convenience:

```bash
make help        # Display all available targets
make install     # Install npm dependencies
make dev         # Run Vite development server
make build       # Compile TypeScript and generate production bundle
make preview     # Locally preview the production build
make type-check  # Execute tsc --noEmit
make lint        # Run ESLint
make test        # Run unit and integration tests
make test-e2e    # Run browser tests
make ci          # Run type-check, lint, tests with coverage, and build
make clean       # Remove build output directory (dist)
make clean-all   # Remove dist and node_modules
make deploy      # Build and deploy to GitHub Pages
```

---

## Links to a Result

Every view has its own address. The part after `#` stays in the browser and is not sent to the web server.

| Address | Opens |
| :--- | :--- |
| `#/octocat/network` | Analysis of `octocat`. Other views: `changes`, `repositories`, `profile`. |
| `#demo/network` | The demo profile, in any of the same views |
| `#compare/octocat/hubot` | Two profiles next to each other, without follower lists |
| `?username=octocat` | Analysis of `octocat`. Works as before, but the server sees the username. |
| `?username=octocat&raw=1` | The result as JSON with a copy button |

```text
https://atacanymc.com.tr/WhoDisGit/#/octocat/repositories
```

Tokens are not accepted in links, because web servers and browser history record addresses.

---

## Deployment

### Automated Deployment (GitHub Actions)

Continuous delivery is automated via `.github/workflows/deploy.yml`.

1. Push commits to the `main` branch.
2. In repository settings, navigate to **Settings > Pages > Build and deployment > Source** and select **GitHub Actions**.
3. Deployments execute on every push to `main`.

### Manual Deployment

To publish directly to the `gh-pages` branch from the terminal:

```bash
npm run deploy
# or: make deploy
```

---

## Frequently Asked Questions

#### Is a GitHub Personal Access Token (PAT) required?
No. Any public GitHub profile can be searched without authentication. Unauthenticated requests are subject to the GitHub IP rate limit of 60 requests per hour. A token without any scopes raises this limit to 5,000 requests per hour.

#### How are credentials stored and handled?
Your token is kept in memory until you close or reload the page, and it is sent only to `https://api.github.com`. It is never saved. Releases up to 1.1 could save it in the browser, and the current version deletes any saved token at startup.

#### Can I unfollow users directly from WhoDisGit?
No. WhoDisGit is strictly read-only. Modifying follow relationships requires the `user:follow` write scope. To minimize security exposure, WhoDisGit does not request write scopes. Links are provided to open user profiles directly on GitHub.

#### What happens when rate limits are exceeded?
The app shows when the limit resets and lets you continue with a token. If some requests are left, but not enough for every list, the app says so, skips the lists it cannot finish, and marks them as incomplete.

#### Can WhoDisGit watch my account while it is closed?
No. It is a static page without a server, so it sees changes only when you run an analysis.

---

## Technical Documentation

Detailed subsystem documentation is maintained in the [`docs/`](docs/README.md) directory:

- [Documentation Index](docs/README.md): Architecture overview and technical document catalog.
- [Wiki Documentation](docs/wiki/Home.md): User guide, Spectral Atlas design pages, developer guide and community pages. The live version is on the [GitHub Wiki](https://github.com/AtaCanYmc/WhoDisGit/wiki).
- [Engineering Audit](docs/ENGINEERING_AUDIT.md): Verified findings and their status.
- [Architecture](docs/ARCHITECTURE.md): Layers, data completeness, identity matching and design decisions.
- [GitHub API Integration](docs/API_INTEGRATION.md): Endpoints, pagination, rate limits and errors.
- [Storage Schema](docs/STORAGE.md): Stored keys, snapshot format and migration.
- [Testing](docs/TESTING.md): Test commands, layout and coverage.
- [Theming and Internationalization](docs/THEMING_AND_I18N.md): Tailwind CSS v4 custom variants and multilingual dictionary architecture.
- [Deployment and CI/CD Pipeline](docs/DEPLOYMENT.md): Two-stage GitHub Pages workflow and asset resolution.

---

## Governance and Policies

- [Repository Audit](docs/REPOSITORY_AUDIT.md): Dated review of repository settings, community files, automation and public metadata.
- [Repository Governance](docs/REPOSITORY_GOVERNANCE.md): Ownership, decision rights, review rules and community governance.
- [Repository Maintenance](docs/REPOSITORY_MAINTENANCE.md): Recurring maintenance schedule and runbooks.
- [Release Guidelines](docs/RELEASE_GUIDELINES.md): Release Please workflow, release checklist and rollback steps.
- [Launch Strategy](docs/LAUNCH_STRATEGY.md): Organic growth plan, readiness gates and channel guidance.
- [Contributing Guide](CONTRIBUTING.md): Branching model, Conventional Commits specification, and PR submission checklist.
- [Security Policy](SECURITY.md): Supported versions matrix, data boundaries, and private vulnerability disclosure workflow.
- [Support](SUPPORT.md): Where to ask questions, report bugs, propose features and report conduct concerns.
- [Changelog](CHANGELOG.md): Historical record of versions, features, and fixes formatted per Keep a Changelog.
- [Roadmap](ROADMAP.md): Current milestone status and planned upcoming releases.
- [Design Roadmap](DESIGN_ROADMAP.md): Milestones, decisions and evidence of the Spectral Atlas redesign.
- [Code of Conduct](CODE_OF_CONDUCT.md): Community participation and enforcement standards.

---

## License

This project is licensed under the [MIT License](LICENSE).

