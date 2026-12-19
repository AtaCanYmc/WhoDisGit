<!-- well-document · audit scorecard: G1:5 G2:5 G3:5 G4:5 G5:5 G6:5 · STATUS: PASS -->

[← Back to Root Repository](../README.md)

# Technical Documentation Index

This directory contains the engineering documentation, architectural specifications, and integration guides for WhoDisGit.

---

## Documentation Index

| Document | Scope | Target Audience |
| :--- | :--- | :--- |
| [Engineering Audit](ENGINEERING_AUDIT.md) | Verified findings, their evidence and status. | Maintainers |
| [Repository Audit](REPOSITORY_AUDIT.md) | Dated repository settings, community, security, automation and metadata findings. | Maintainers |
| [Repository Governance](REPOSITORY_GOVERNANCE.md) | Ownership, decision rights, review rules, security and community governance. | Maintainers, Contributors |
| [Repository Maintenance](REPOSITORY_MAINTENANCE.md) | Recurring checks for dependencies, workflows, triage, docs, branches and settings. | Maintainers |
| [Release Guidelines](RELEASE_GUIDELINES.md) | Release Please workflow, release checklist, rollback and troubleshooting. | Maintainers, Contributors |
| [Launch Strategy](LAUNCH_STRATEGY.md) | Organic growth plan, readiness gates, channel guidance and measurement without surveillance. | Maintainers |
| [Launch Media](launch/MEDIA.md) | Images, recording, [case study](launch/CASE_STUDY.md) and [award entry drafts](launch/AWARD_ENTRIES.md). | Maintainers |
| [Architecture](ARCHITECTURE.md) | Layers, analysis flow, data completeness and decisions. | Maintainers, Contributors |
| [Storage Schema](STORAGE.md) | Stored keys, snapshot format and migration. | Maintainers, Contributors |
| [Testing](TESTING.md) | Commands, layout, coverage and browser tests. | Contributors |
| [GitHub API Integration](API_INTEGRATION.md) | Endpoints, pagination, budgets, errors and deep links. | Integrators, API Developers |
| [Theming and Internationalization](THEMING_AND_I18N.md) | Tailwind CSS v4 styling, color-scheme synchronization, and 5-locale translation dictionary architecture. | Frontend Developers, Translators |
| [Design Audit](design/DESIGN_AUDIT.md) | Interface review and baseline for the Spectral Atlas redesign. The [Design Roadmap](../DESIGN_ROADMAP.md) lists the other design documents. | Designers, Maintainers |
| [Deployment & Pipeline Guide](DEPLOYMENT.md) | GitHub Actions two-stage deployment pipeline, asset paths, and local deployment workflows. | DevOps, Maintainers |
| [Wiki Documentation](wiki/Home.md) | User guide, Spectral Atlas design pages, developer guide and community pages. This folder mirrors the [GitHub Wiki](https://github.com/AtaCanYmc/WhoDisGit/wiki). | Users, Contributors, Maintainers |

---

## Navigation & Standards

All documents in this directory adhere to the anti-AI-slop governance rules:
- Verifiable reproduction commands.
- Zero inline emojis and no promotional hyperbole.
- Strict period-terminated sentences with no long dashes.
- Grounded file references matching the repository structure.

The `wiki/` folder contains the repository copy of the GitHub Wiki pages. Keep it in sync with the canonical documents in `docs/`, `ROADMAP.md`, `DESIGN_ROADMAP.md` and `CHANGELOG.md` when behavior or guidance changes.
