[← Back to Documentation Index](README.md) · [Root Repository](../README.md)

# Repository Maintenance

This document lists recurring maintenance for WhoDisGit: what to check, how often, which commands or files provide evidence, and when to update other documents. Governance rules are in [Repository Governance](REPOSITORY_GOVERNANCE.md). Release steps are in [Release Guidelines](RELEASE_GUIDELINES.md). Current findings are in the [Repository Audit](REPOSITORY_AUDIT.md).

## Local baseline

Use Node.js from the supported range in `package.json` (`^22.22.2 || ^24.15.0 || >=26.0.0`). CI runs type check, lint, tests and build on Node 22, 24 and 26; audit, documentation link validation and browser tests run on Node 24.

```bash
npm ci
npm run ci
npx playwright install chromium webkit firefox
npm run test:e2e
```

`npm run ci` runs type check, lint, tests with coverage and the production build. CI also runs `npm audit --audit-level=high`, relative Markdown link validation and Playwright. The Husky pre-commit hook runs `npm run ci`. Browser tests need Chromium, WebKit and Firefox installed once.

## Maintenance schedule

| Cadence | Tasks | Evidence to check |
| :--- | :--- | :--- |
| On every pull request and push | Review CI, CodeQL and dependency checks. Confirm the change has tests and docs. Watch for stalled automated runs. | GitHub Actions run list and pull request checks |
| Weekly | Triage issues, pull requests and discussions. Review Dependabot pull requests and security alerts. Review open release pull requests. Check failed workflows. | Issue and pull request lists, Dependabot, CodeQL, secret scanning, Actions runs |
| Monthly | Refresh repository metadata and the audit snapshot. Review branch hygiene, documentation links, wiki mirror, current-release statements and open maintenance debt. | This document, [Repository Audit](REPOSITORY_AUDIT.md), docs index, wiki mirror, GitHub settings |
| Quarterly | Review collaborators, secrets, Actions permissions, code owner coverage, security policy, supported versions and roadmap status. Confirm recovery and release procedures still match the workflows. | GitHub access and settings pages, `.github/workflows/`, policy documents |
| Before each release | Complete the [Release Guidelines](RELEASE_GUIDELINES.md) checklist. Update current-release statements and test the production build. | Release pull request, CI, browser tests, live site |
| After a behavior or documentation change | Update canonical docs, the docs index and relevant wiki pages in the same pull request or a follow-up before the next release. | Docs link check, review, wiki diff |

## Dependency, security and workflow maintenance

- Dependabot checks npm and GitHub Actions weekly. Each Dependabot pull request needs the same review as a human pull request: read the changelog when risk is unclear, check the lockfile diff, confirm license compatibility with MIT, and run `npm run ci` plus browser tests for runtime or build changes.
- Review Dependabot alerts, CodeQL alerts and secret scanning alerts. Rotate any exposed credential first, then clean history or logs as needed. Follow [Security Policy](../SECURITY.md).
- Keep Node.js support aligned across `package.json` engines, README prerequisites, CI, `CONTRIBUTING.md` and the wiki. The CI matrix covers every declared Node line: 22, 24 and 26.
- Keep workflow actions pinned to full commit SHAs with readable version comments. Dependabot updates the pins. Enable the repository SHA-pinning setting if the owner accepts it, and keep Dependabot compatibility because Dependabot can update SHA pins.
- Release Please pull requests need `RELEASE_PLEASE_TOKEN` configured with fine-grained `Contents`, `Issues` and `Pull requests` write access. Without it, GitHub starts their `pull_request` runs in `action_required` with no jobs. `always-update: true` keeps an existing release pull request refreshed from current `main` even when release notes are unchanged.
- Dependency review and cross-browser Playwright projects were evaluated and are not enabled now. `npm audit`, Dependabot and CodeQL cover dependency checks; adding Firefox or WebKit expands product test scope and CI time. Revisit cross-browser coverage with the design roadmap.
- Do not add analytics, telemetry or third-party network calls for maintenance convenience. The data boundary is documented in [SECURITY.md](../SECURITY.md).

## Issue and pull request triage

- Reproducible defects belong in Issues with the bug form. Questions, design topics and early ideas belong in Discussions. Security reports stay private.
- Use existing labels: `bug`, `documentation`, `enhancement`, `good first issue`, `help wanted`, `question`, `invalid`, `duplicate`, `wontfix`, plus dependency labels from Dependabot. Add area labels only when they will be maintained.
- Label `good first issue` only for a real, scoped task with acceptance criteria, relevant files and a maintainer available to review. Do not create filler issues or label architectural work as beginner-friendly.
- Close duplicates and superseded Dependabot branches with a short reason. Do not leave automated pull requests open indefinitely.
- Require `npm run ci` and relevant browser tests for code changes. Confirm five-locale strings, light and dark theme behavior, documentation updates and no network access in tests.
- Do not merge a release pull request with missing CI results, old check names on a stale branch, or unresolved conflicts. Refresh it through Release Please and confirm the current matrix passes. See finding A2 in the [Repository Audit](REPOSITORY_AUDIT.md).
- Credit external contributors in release notes or pull request discussion when their work lands.

## Discussion and community maintenance

GitHub Discussions is enabled. The approved target categories are Announcements, General, Ideas, Q&A, Show and Tell, Spectral Atlas, Roadmap and Feedback. Category management and pinning are web UI actions because the public API does not expose those mutations.

Current seed discussions:

| Number | Title | Current category | Target category |
| ---: | :--- | :--- | :--- |
| 59 | Welcome to WhoDisGit | General | General, pin |
| 60 | Spectral Atlas Design Journey | Show and tell | Spectral Atlas |
| 61 | Public Product Roadmap | Announcements | Roadmap |
| 62 | Feature Requests and Feedback | Ideas | Feedback |
| 63 | Contributing to WhoDisGit | General | General, optional pin |

Routine tasks:

- Apply the category update using the [manual settings checklist](REPOSITORY_AUDIT.md#manual-settings-checklist): add Spectral Atlas, Roadmap and Feedback, update descriptions, rename Show and tell to Show and Tell, delete the empty Polls category, move discussions 60, 61 and 62, and pin 59 and optionally 63.
- Answer Q&A threads and mark accepted answers when a question is resolved. Turn repeated questions into documentation or product fixes.
- Route reproducible bugs to Issues, feedback and support questions through [SUPPORT.md](../SUPPORT.md), and security reports to the private security process.
- Moderate under the [Code of Conduct](../CODE_OF_CONDUCT.md) using `atacanymc@gmail.com`. Do not create comments, reactions, testimonials or duplicate threads to simulate activity.
- Never ask for stars, upvotes or positive reviews in exchange for anything. Disclose maintainer affiliation in other communities.

## Documentation and wiki maintenance

Canonical documents live in `docs/` and the root repository files. The [Documentation Index](README.md) and root README are the entry points.

- Update the index when adding or renaming a document. The CI relative link checker must pass.
- Keep README screenshots and claims tied to the current release and fictional demo data.
- `docs/wiki/` mirrors the separate GitHub Wiki repository at `https://github.com/AtaCanYmc/WhoDisGit.wiki.git`. There is no automated sync workflow. When behavior or current-release statements change, update both the mirror in `docs/wiki/` and the live GitHub Wiki.
- Wiki pages that state the current release, verified commit, release process, performance numbers or accessibility state need review before each release. Historical pages that name a version should remain accurate for that version.
- Review the root README, documentation index, `CONTRIBUTING.md`, `SUPPORT.md`, `SECURITY.md`, `ROADMAP.md`, `DESIGN_ROADMAP.md` and governance documents for stale claims or broken links during the monthly review.
- Keep English prose direct and evidence-based. Avoid unverified claims, unsupported metrics, promotional filler and long dashes in new text.

## Repository settings and metadata checks

Run `gh api` read-only checks during the monthly or quarterly review. Update [Repository Audit](REPOSITORY_AUDIT.md) when a finding is fixed.

| Check | Current expected state or action |
| :--- | :--- |
| Repository description and homepage | Describe the browser-based, read-only GitHub relationship and repository explorer; homepage points to the live app |
| Topics | Keep the 20 relevant topics accurate; remove unrelated or stale topics |
| Social preview and README image | `public/social.png` is the current social image; repository `og:image` verified identical on 2026-12-19. Recheck after changing the image |
| Manifest and package metadata | Current Spectral Atlas and relationship-explorer wording; keep the Release Please version field intact |
| Open Graph and social fields | Keep title, description, image and alt text accurate; social previews stay English by design |
| Branch ruleset | Current ruleset is active with legacy bypass and one-approval rules; apply the prepared replacement from [Repository Audit](REPOSITORY_AUDIT.md#prepared-main-ruleset) after owner approval |
| Merge settings | All three merge methods enabled; enable `delete_branch_on_merge` after approval |
| Actions permissions | Actions are pinned to full commit SHAs; optionally enable the repository SHA-pinning requirement |
| Security features | Keep Dependabot security updates, CodeQL, secret scanning and push protection enabled; private vulnerability reporting enabled |
| Collaborators and teams | Only `AtaCanYmc` has access. Review quarterly and after any access request |
| Secrets | `RELEASE_PLEASE_TOKEN` required for release PR CI; none configured at revalidation. Review names and owners quarterly without printing values |
| Community profile | Verified 100 percent at `c0b7caa` with `.github/PULL_REQUEST_TEMPLATE.md` detected; the API still reports legacy template fields as `null` while the files remain valid |
| Code of conduct | `atacanymc@gmail.com` is the reporting contact; confirm the mailbox is monitored |
| Discussions categories | Apply the approved category structure and pin the welcome thread |

## Branch hygiene

Merged branches and superseded Dependabot branches remain in the repository because branch deletion on merge is disabled. The audit lists the safe deletion candidates. Review merged branches without changing anything:

```bash
git fetch --prune
git branch --merged main
git branch -r --merged origin/main
```

Delete a branch only after confirming it is merged, closed or superseded and not part of an open pull request. Use `git branch -d BRANCH` for local branches and delete the remote branch through GitHub or `git push origin --delete BRANCH` after verification. Do not delete `release-please--branches--main--components--whodisgit` while PR #57 or a later release pull request is open. After approval, enable `delete_branch_on_merge` so future merged pull requests clean up their branches.

## Monthly review checklist

- [ ] Review open issues, pull requests, discussions and failed workflows.
- [ ] Review Dependabot, CodeQL and secret scanning results.
- [ ] Review the open release pull request and its CI status.
- [ ] Confirm `main` CI and deployment succeeded for the latest merge.
- [ ] Check current-release claims in README, docs and wiki mirror.
- [ ] Refresh `gh api` settings checks and update the Repository Audit.
- [ ] Review stale branches and close superseded automated pull requests.
- [ ] Record follow-up actions as scoped issues only when real work is planned.

## Related documents

- [Repository Audit](REPOSITORY_AUDIT.md): dated findings, evidence and manual settings checklist.
- [Repository Governance](REPOSITORY_GOVERNANCE.md): decision rights and review rules.
- [Release Guidelines](RELEASE_GUIDELINES.md): release, verification and rollback steps.
- [Deployment](DEPLOYMENT.md): GitHub Pages workflow and local build verification.
- [Testing](TESTING.md): test commands, coverage and browser tests.
- [Launch Strategy](LAUNCH_STRATEGY.md): promotion gates and community rules.
