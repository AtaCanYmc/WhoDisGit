[← Back to Documentation Index](README.md) · [Root Repository](../README.md)

# Repository Governance

This document defines who decides what, how changes are reviewed, and which rules protect users, contributors and releases. It describes current practice and the repository settings prepared to enforce it.

Related documents: [Repository Audit](REPOSITORY_AUDIT.md), [Repository Maintenance](REPOSITORY_MAINTENANCE.md), [Release Guidelines](RELEASE_GUIDELINES.md), [Launch Strategy](LAUNCH_STRATEGY.md), [Contributing Guide](../CONTRIBUTING.md), [Support Guide](../SUPPORT.md), [Security Policy](../SECURITY.md) and [Code of Conduct](../CODE_OF_CONDUCT.md).

## Current ownership model

WhoDisGit is a single-maintainer project. `AtaCanYmc` is the repository owner and the only collaborator with admin access. There are no teams and no other maintainers at audit time.

`.github/CODEOWNERS` assigns global ownership (`* @AtaCanYmc`) and explicit ownership for `.github/`, `LICENSE`, `SECURITY.md` and `CONTRIBUTING.md`.

| Role | Who | Rights and duties |
| :--- | :--- | :--- |
| Owner and maintainer | `AtaCanYmc` | Repository settings, access, workflows, secrets, rulesets, releases, roadmap approval, security response, moderation, public statements and governance changes |
| Contributor | Anyone submitting a pull request or patch | Proposes focused changes, follows commit and test rules, responds to review, keeps changes within agreed scope |
| Community member | Issue and discussion participants | Reports bugs, asks questions, shares feedback and follows the code of conduct |

A co-maintainer role does not exist yet. If one is added, the owner must review access, update `.github/CODEOWNERS` and this document, and define review coverage before granting write or admin access.

## Decision rights

| Decision | Decision maker | Required process |
| :--- | :--- | :--- |
| Bug fixes, tests and documentation corrections | Maintainer | Pull request, passing checks, scope review |
| Dependency addition or upgrade | Maintainer | Justify need, check license and security, run full CI, keep lockfile changes |
| Architecture, domain rules or storage format | Maintainer | Pull request, tests, update [Architecture](ARCHITECTURE.md) or [Storage](STORAGE.md), respect the completeness invariant |
| Analysis, privacy or data boundary change | Owner | Explicit approval, update [Security Policy](../SECURITY.md), tests and user-facing documentation |
| Release | Maintainer | Merge the Release Please pull request after review and checks; follow [Release Guidelines](RELEASE_GUIDELINES.md) |
| Roadmap milestone approval | Owner | Follow [ROADMAP.md](../ROADMAP.md) and [DESIGN_ROADMAP.md](../DESIGN_ROADMAP.md); start the next milestone only after review |
| Discussions categories and moderation policy | Maintainer | Apply in repository settings and update documentation |
| Public launch, press or community post | Owner | Follow [Launch Strategy](LAUNCH_STRATEGY.md); no paid awards or engagement |
| Governance or access change | Owner | Pull request to this document, verified settings change, dated audit note |
| Vulnerability disclosure and security advisory | Maintainer | Private handling under [Security Policy](../SECURITY.md) |

## Change and review workflow

1. Start from `main` on a branch named `feature/`, `fix/`, `chore/` or `docs/`.
2. Keep one topic per pull request. Update tests and canonical documentation with behavior changes.
3. Use Conventional Commits. Pull request titles should also use Conventional Commit format because squash merge uses the title as the commit message on `main`.
4. Open a pull request targeting `main` and complete the template.
5. Run `npm run ci`. Run `npm run test:e2e` when UI, routes, CSP or browser behavior changes. Tests must not contact GitHub; use `src/test/fakeGithub.ts`.
6. Resolve review comments and keep the branch current. Do not force-push `main`.
7. Merge only after required checks pass. Branch deletion on merge is prepared for future merges.

All three merge methods are enabled: merge commit, squash and rebase. Squash is suitable for a scoped pull request with one clear Conventional Commit title. Merge commits are suitable when each commit on the branch is independently clean and carries a valid message. Release Please pull requests must keep their generated commits and files intact.

## Review and branch enforcement

The repository contains a ruleset named `main` (ID `22861846`). At revalidation it is active with the legacy configuration: a `RepositoryRole` bypass actor, one required approval, no required status checks and no conversation resolution. The [Repository Audit](REPOSITORY_AUDIT.md) records the evidence.

The prepared active ruleset replaces the disabled configuration with these controls:

| Rule | Prepared value |
| :--- | :--- |
| Deletion | Blocked |
| Non-fast-forward push | Blocked |
| Pull request before merge | Required |
| Approving reviews | 0 |
| Code owner review | Not required |
| Review thread resolution | Required |
| Approval for unattributed changes | Not required |
| Allowed merge methods | Merge, squash and rebase |
| Required status checks | `TypeCheck & Build (Node 22)`, `TypeCheck & Build (Node 24)`, `TypeCheck & Build (Node 26)`, `Browser Tests` |
| Strict status checks | Required |
| Bypass actor | None |

`required_approving_review_count` is `0` because the project has no independent reviewer. This keeps pull requests mandatory and makes checks and conversation resolution enforceable without blocking the solo maintainer. The tradeoff is that the solo maintainer can still approve and merge their own pull request after checks pass. Adding a co-maintainer or trusted reviewer is the prerequisite for a non-zero approval rule.

`bypass_actors` is empty, so there is no standing bypass. If an emergency direct change is needed, the owner must disable the ruleset in repository settings, make the change, re-enable the ruleset immediately and record the reason in the next maintenance review. Disabling the ruleset removes all branch protection until restored, so it must stay a break-glass action. Protect the owner account with strong authentication and review repository audit log events for ruleset changes.

The ruleset and its `gh api` command are recorded in [Repository Audit](REPOSITORY_AUDIT.md#prepared-main-ruleset). The required check names already exist on `main`; apply the replacement only after owner approval.

Expected gates before merge:

| Workflow or check | Expected result |
| :--- | :--- |
| `TypeCheck & Build (Node 22)`, `TypeCheck & Build (Node 24)` and `TypeCheck & Build (Node 26)` in `.github/workflows/ci.yml` | Type check, lint, coverage tests and build pass; Node 24 also runs the high-severity dependency audit and relative documentation link check |
| `Browser Tests` in `.github/workflows/ci.yml` | Playwright tests on Chromium pass |
| CodeQL | No unresolved blocking alert |
| Security checks reported by GitHub | Reviewed before merge |

Pull requests created by Release Please need extra attention. `always-update: true` makes Release Please refresh an existing release pull request from current `main` even when its release notes are unchanged, which prevents stale branches and version-file conflicts without manual version edits. GitHub starts `pull_request` workflow runs created from a `GITHUB_TOKEN` pull request in an approval-required state with no jobs, so configure a fine-grained `RELEASE_PLEASE_TOKEN` secret so release pull request checks run normally. See finding A2 in the [Repository Audit](REPOSITORY_AUDIT.md). Do not treat a missing CI result or old check result on a stale branch as a pass.

## Actions supply-chain policy

All third-party workflow actions are pinned to full commit SHAs with readable version comments. Update pins through Dependabot or by resolving the tag to a commit SHA and reviewing the release notes. The repository-level setting that requires SHA pinning can be enabled alongside the ruleset. Repository Actions permissions still allow all actions; narrow them only after confirming the pinned workflows and Pages actions still resolve.

## Commit and pull request rules

- Commit types follow the [Contributing Guide](../CONTRIBUTING.md). Common types are `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test` and `chore`.
- A breaking change uses `!` in the type or a `BREAKING CHANGE` footer and must explain migration or rollback.
- Do not hand-edit versions, tags, release pull request branches or `x-release-please-version` markers.
- Keep generated artifacts such as `dist/`, `coverage/` and test results out of commits.
- Do not commit tokens, credentials, private account data, real follower exports or personal information.
- User-facing strings belong in `src/i18n/translations.ts` for all five locales: Turkish, English, Spanish, German and French.
- Pull requests that change screen behavior must respect light and dark themes and the layer rules in [Architecture](ARCHITECTURE.md).

## Security and data governance

WhoDisGit is a read-only static application. This boundary is a product requirement, not an implementation detail.

- Network calls go only to `https://api.github.com`, except the contribution chart on `ghchart.rshah.org` after explicit consent. Do not add analytics, telemetry, tracking pixels or new third-party calls without owner approval and a security policy update.
- Tokens stay in memory. Never place tokens in storage, URLs, errors, logs, exports, issues, discussions or commits.
- The application never requests write scopes and does not modify GitHub accounts.
- The Content Security Policy is part of the production build. Verify changes with browser tests, not only the dev server.
- Local snapshot imports must keep size limits, validation and field allowlists.
- Report vulnerabilities privately under [Security Policy](../SECURITY.md). Private vulnerability reporting is enabled on the repository. Do not open a public issue for a suspected vulnerability before coordinated disclosure.

Repository access and secret rules:

- Only the owner has admin access. Review collaborator access and repository secrets at least quarterly.
- Repository secrets are not visible in Git. The release workflow reads `RELEASE_PLEASE_TOKEN` when configured and otherwise falls back to `GITHUB_TOKEN`. Never print a secret or token in workflow logs.
- Dependabot security updates, CodeQL, secret scanning and push protection are enabled. Keep them on. If a secret is exposed, revoke it first, then remove it from history and review affected logs or artifacts.
- Workflow permissions are least privilege: CI has `contents: read`, Pages deployment has `contents: read`, `pages: write` and `id-token: write`, and Release Please has `contents: write`, `issues: write` and `pull-requests: write`.

## Release and roadmap governance

- Version numbers, tags, GitHub releases and changelog entries are produced by Release Please from Conventional Commits on `main`. See [Release Guidelines](RELEASE_GUIDELINES.md).
- A push to `main` deploys to GitHub Pages. A release tag does not trigger deployment. Treat every merge to `main` as production-bound.
- `ROADMAP.md` and `DESIGN_ROADMAP.md` require review before the next milestone starts. An item is checked only when implemented and tested.
- Product features that affect privacy or local data need explicit owner approval. Proposals such as shareable cards or README widgets remain proposals until accepted and implemented under the same rules.

## Community governance

Community spaces are the issue tracker, GitHub Discussions, pull requests and the wiki. GitHub Discussions is enabled. [SUPPORT.md](../SUPPORT.md) routes users to bugs, feature proposals, questions, design topics and private security reports.

Target discussion routing once the category update is applied:

| Category | Use |
| :--- | :--- |
| Announcements | Maintainer release and project updates |
| General | Introductions and general project discussion |
| Ideas | Early ideas and improvement suggestions |
| Q&A | Usage questions with an answerable reply |
| Show and Tell | Projects, workflows and displays using WhoDisGit |
| Spectral Atlas | Design, visualization and identity discussion |
| Roadmap | Milestone and priority discussion |
| Feedback | Usability, documentation and bug-adjacent feedback |

Security reports stay private and do not go to Discussions. Reproducible defects belong in the issue tracker using the bug form. Feature proposals can start in Discussions or use the feature request form for a scoped implementation proposal.

Moderation follows the [Code of Conduct](../CODE_OF_CONDUCT.md), with `atacanymc@gmail.com` as the private reporting contact:

- The maintainer may edit, hide, lock or remove content that violates the code of conduct and should explain moderation decisions when appropriate.
- Do not create fake accounts, comments, reactions, testimonials, stars, upvotes or polls to simulate activity.
- Disclose maintainer affiliation when posting in other communities.
- Do not delete criticism without cause. Use it to improve documentation or the product, or answer it with evidence.

GitHub's public APIs do not manage discussion categories or pins. Category changes, moving discussions and pinning are manual web UI actions. The exact steps are in [Repository Audit](REPOSITORY_AUDIT.md#manual-settings-checklist).

## Documentation governance

- Canonical technical and governance documents live in `docs/`. The root `README.md`, `CONTRIBUTING.md`, `SUPPORT.md`, `SECURITY.md`, `ROADMAP.md`, `DESIGN_ROADMAP.md` and `CHANGELOG.md` are also canonical.
- `docs/wiki/` mirrors the separate GitHub Wiki repository. Keep it aligned with behavior and current-release statements. Wiki pages are not deployed by this repository's workflows and require a separate sync.
- Update the documentation index, root README links and affected wiki pages when adding a canonical document.
- Use accurate English prose, verifiable commands and real file paths. Avoid unsupported metrics, unverified claims, promotional filler and long dashes in new text.
- Relative documentation links are checked in CI. External links are reviewed by the author because CI does not validate external availability.
- Release Please updates only the lines marked with its version markers. Do not remove markers or edit those version values by hand.

## Amendment and review

Changes to this document require a pull request and owner approval. When a repository setting changes, update the status in this document and add a dated entry to the [Repository Audit](REPOSITORY_AUDIT.md) rather than rewriting history. Review this document after any change in maintainers, access, repository rules or community structure.

| Date | Change |
| :--- | :--- |
| 2026-12-19 | Initial governance document, based on repository state at `326a389` |
| 2026-12-19 | Revalidated after repository excellence changes: prepared active ruleset, SHA-pinned actions, release token guidance, support guide and conduct contact |
| 2026-12-19 | Revalidated after `c0b7caa`: ruleset observed active with legacy bypass and approval rules, community profile verified at 100 percent, Release Please `always-update` refresh documented |
