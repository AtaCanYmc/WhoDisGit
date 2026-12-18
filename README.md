<!-- well-document · audit scorecard: G1:5 G2:5 G3:5 G4:5 G5:5 G6:5 · STATUS: PASS -->

<div align="center">
  <img src="./assets/banner.svg" alt="WhoDisGit - GitHub Unfollowers and Profile Analytics Dashboard" width="100%" />
</div>

# WhoDisGit: GitHub Unfollowers and Profile Analytics Dashboard

<div align="center">
  <a href="https://github.com/AtaCanYmc/WhoDisGit/releases"><img src="https://img.shields.io/static/v1?label=version&message=1.1.0&color=blue&style=flat" alt="Latest version" /></a> <!-- x-release-please-version -->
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

- [Overview](#overview)
- [System Architecture](#system-architecture)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
  - [Prerequisites](#prerequisites)
  - [Installation and Execution](#installation-and-execution)
  - [Makefile Targets](#makefile-targets)
- [URL Query Parameters and Deep Linking](#url-query-parameters-and-deep-linking)
- [Deployment](#deployment)
  - [Automated Deployment (GitHub Actions)](#automated-deployment-github-actions)
  - [Manual Deployment](#manual-deployment)
- [Frequently Asked Questions](#frequently-asked-questions)
- [Technical Documentation](#technical-documentation)
- [Governance and Policies](#governance-and-policies)
- [License](#license)

---

## Overview

WhoDisGit is a client-side web application built with React, TypeScript, and Tailwind CSS. It communicates directly with the GitHub REST API v3 to analyze follower networks, calculate reciprocity, and aggregate repository statistics.

The application computes three distinct relationship subsets:
- **Unfollowers**: Accounts followed by the target user that do not follow back.
- **Fans**: Accounts following the target user that the user does not follow back.
- **Mutuals**: Accounts where both users follow each other.

The application runs entirely within the client browser. No user data, credentials, or telemetry are transmitted to intermediate servers.

---

## System Architecture

```mermaid
flowchart TD
    User(["Browser"]) -->|"Username, optional token"| App["React interface"]
    App --> Engine["GitHub API engine"]
    Engine -->|"GET requests"| GitHub[("GitHub REST API")]
    GitHub --> Engine
    Engine -->|"Datasets with completeness"| Domain["Relationships, metrics, snapshots"]
    Domain --> App
    App --> Export["CSV, JSON, Markdown, NDJSON"]
    App <-->|"Preferences and snapshots, never tokens"| Storage[("localStorage")]
```

---

## Features

- **Relationship analysis**: Shows who does not follow back, fans, and mutual follows, matched by GitHub ID so that renames cause no false results.
- **Honest results**: Every list reports whether it is complete. Results that cannot be proven from partial data are withheld, not guessed.
- **Follower changes**: Compares each analysis with a snapshot stored in your browser.
- **Reliable API use**: Follows pagination links, respects rate limits, retries temporary failures, and can be cancelled.
- **Optional token**: Works anonymously (60 requests per hour) or with a personal access token (5,000 per hour). The token needs no scopes and stays in memory.
- **No telemetry**: Only GitHub is contacted. The optional contribution chart comes from a third party and loads only after you agree.
- **Repository explorer**: Search, minimum stars, creation year, and sorting.
- **Exports**: CSV, JSON, Markdown and NDJSON, protected against spreadsheet formula injection.
- **Local data control**: Export, import or delete everything the app has stored.
- **Five languages and two themes**: English, Turkish, Spanish, German and French, in dark and light.
- **Installable**: Web app manifest with icons for desktop and mobile.

---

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

- Node.js 22.22.2 or later in the 22 series, 24.15 or later in the 24 series, or 26 and newer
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

## URL Query Parameters and Deep Linking

Links can open an analysis directly. Tokens are not accepted in links, because web servers and browser history record addresses.

| Parameter | Type | Default | Description |
| :--- | :--- | :---: | :--- |
| `username` | String | None | GitHub login handle to query automatically upon mounting. |
| `raw` | Integer (`0` or `1`) | `0` | Setting to `1` shows the result as JSON with a copy button. |

### Example

```text
https://atacanymc.github.io/WhoDisGit/?username=torvalds&raw=0
```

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
No. Any public GitHub profile can be searched without authentication. Unauthenticated requests are subject to the GitHub IP rate limit of 60 requests per hour. Supplying a PAT with public read permissions increases this quota to 5,000 requests per hour.

#### How are credentials stored and handled?
Your token is kept in memory until you close or reload the page, and it is sent only to `https://api.github.com`. It is never saved. Releases up to 1.1 could save it in the browser, and the current version deletes any saved token at startup.

#### Can I unfollow users directly from WhoDisGit?
No. WhoDisGit is strictly read-only. Modifying follow relationships requires the `user:follow` write scope. To minimize security exposure, WhoDisGit does not request write scopes. Links are provided to open user profiles directly on GitHub.

#### What happens when rate limits are exceeded?
The app shows when the limit resets and lets you continue with a token. Lists that your remaining quota cannot complete are skipped and marked as incomplete.

#### Can WhoDisGit watch my account while it is closed?
No. It is a static page without a server, so it sees changes only when you run an analysis.

---

## Technical Documentation

Detailed subsystem documentation is maintained in the [`docs/`](docs/README.md) directory:

- [Documentation Index](docs/README.md): Architecture overview and technical document catalog.
- [Engineering Audit](docs/ENGINEERING_AUDIT.md): Verified findings and their status.
- [Architecture](docs/ARCHITECTURE.md): Layers, data completeness, identity matching and design decisions.
- [GitHub API Integration](docs/API_INTEGRATION.md): Endpoints, pagination, rate limits and errors.
- [Storage Schema](docs/STORAGE.md): Stored keys, snapshot format and migration.
- [Testing](docs/TESTING.md): Test commands, layout and coverage.
- [Theming and Internationalization](docs/THEMING_AND_I18N.md): Tailwind CSS v4 custom variants and multilingual dictionary architecture.
- [Deployment and CI/CD Pipeline](docs/DEPLOYMENT.md): Two-stage GitHub Pages workflow and asset resolution.

---

## Governance and Policies

- [Contributing Guide](CONTRIBUTING.md): Branching model, Conventional Commits specification, and PR submission checklist.
- [Security Policy](SECURITY.md): Supported versions matrix, data boundaries, and private vulnerability disclosure workflow.
- [Changelog](CHANGELOG.md): Historical record of versions, features, and fixes formatted per Keep a Changelog.
- [Roadmap](ROADMAP.md): Current milestone status and planned upcoming releases.
- [Code of Conduct](CODE_OF_CONDUCT.md): Community participation and enforcement standards.

---

## License

This project is licensed under the [MIT License](LICENSE).

