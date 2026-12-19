[← Back to Documentation Index](README.md) · [Root Repository](../README.md)

# Repository Governance

This document defines who decides what, how changes are reviewed, and which rules protect users, contributors and releases. It describes current practice and identifies where repository settings do not enforce that practice yet.

Related documents: [Repository Audit](REPOSITORY_AUDIT.md), [Repository Maintenance](REPOSITORY_MAINTENANCE.md), [Release Guidelines](RELEASE_GUIDELINES.md), [Launch Strategy](LAUNCH_STRATEGY.md), [Contributing Guide](../CONTRIBUTING.md), [Security Policy](../SECURITY.md) and [Code of Conduct](../CODE_OF_CONDUCT.md).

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
7. Merge only after required checks pass. Delete the branch after merge when branch cleanup is enabled.

All three merge methods are enabled: merge commit, squash and rebase. Squash is suitable for a scoped pull request with one clear Conventional Commit title. Merge commits are suitable when each commit on the branch is independently clean and carries a valid message. Release Please pull requests must keep their generated commits and files intact.

## Review and branch enforcement

The repository contains a ruleset named `main` (ID 22861846). It is disabled at audit time. No classic branch protection rule exists.

The disabled ruleset defines these controls if enabled:

| Rule | Configured value |
| :--- | :--- |
| Deletion | Blocked |
| Non-fast-forward push | Blocked |
| Pull request before merge | Required |
| Approving reviews | 1 |
| Code owner review | Not required |
| Review thread resolution | Not required |
| Approval for unattributed changes | Required |
| Allowed merge methods | Merge, squash and rebase |
| Bypass actor | Repository role ID 5, always |

Because the repository has one maintainer, enforcing one required approval without a bypass would block the owner from merging. The owner must choose one of these paths and document it:

- Keep a solo-maintainer bypass, enable the ruleset for deletion and non-fast-forward protection, and accept that the approval rule is bypassable by the owner.
- Add a trusted reviewer or co-maintainer, then enforce the approval rule without a maintainer bypass.
- Leave the ruleset disabled and state that review is a policy expectation, not a technical control.

Status checks are configured in workflows, not as required checks in an active ruleset. The expected gate before merge is:

| Workflow or check | Expected result |
| :--- | :--- |
| `lint-and-build` job in `.github/workflows/ci.yml` | Type check, lint, coverage tests, build, high-severity dependency audit and relative documentation links pass |
| `e2e` job in `.github/workflows/ci.yml` | Playwright tests pass |
| CodeQL | No unresolved blocking alert |
| Security checks reported by GitHub | Reviewed before merge |

Pull requests created by Release Please need extra attention. At audit time the release PR CI run can stop in `action_required` with no jobs. See finding A2 in the [Repository Audit](REPOSITORY_AUDIT.md). Do not treat a missing CI result as a pass.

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
- Report vulnerabilities privately under [Security Policy](../SECURITY.md). Do not open a public issue for a suspected vulnerability before coordinated disclosure.

Repository access and secret rules:

- Only the owner has admin access. Review collaborator access and repository secrets at least quarterly.
- Repository secrets are not visible in Git. At audit time no repository secrets are configured, so the Release Please workflow falls back to `GITHUB_TOKEN`. Never print a secret or token in workflow logs.
- Dependabot security updates, CodeQL, secret scanning and push protection are enabled. Keep them on. If a secret is exposed, revoke it first, then remove it from history and review affected logs or artifacts.
- GitHub Actions currently use tag references and permissive repository action settings. The owner should decide whether to require SHA pinning and a narrower allowed-actions policy. Record the decision here when made.

## Release and roadmap governance

- Version numbers, tags, GitHub releases and changelog entries are produced by Release Please from Conventional Commits on `main`. See [Release Guidelines](RELEASE_GUIDELINES.md).
- A push to `main` deploys to GitHub Pages. A release tag does not trigger deployment. Treat every merge to `main` as production-bound.
- `ROADMAP.md` and `DESIGN_ROADMAP.md` require review before the next milestone starts. An item is checked only when implemented and tested.
- Products features that affect privacy or local data need explicit owner approval. Proposals such as shareable cards or README widgets remain proposals until accepted and implemented under the same rules.

## Community governance

Community spaces are the issue tracker, GitHub Discussions, pull requests and the wiki. GitHub Discussions is enabled.

Intended discussion routing once the category update is applied:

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

Moderation follows the [Code of Conduct](../CODE_OF_CONDUCT.md):

- The maintainer may edit, hide, lock or remove content that violates the code of conduct and should explain moderation decisions when appropriate.
- Do not create fake accounts, comments, reactions, testimonials, stars, upvotes or polls to simulate activity.
- Disclose maintainer affiliation when posting in other communities.
- Do not delete criticism without cause. Use it to improve documentation or the product, or answer it with evidence.
- The code of conduct needs a concrete reporting contact. Resolve finding A7 in the [Repository Audit](REPOSITORY_AUDIT.md) before inviting broad community participation.

GitHub's public APIs do not manage discussion categories or pins. Category changes, moving discussions and pinning are manual web UI actions.

## Documentation governance

- Canonical technical and governance documents live in `docs/`. The root `README.md`, `CONTRIBUTING.md`, `SECURITY.md`, `ROADMAP.md`, `DESIGN_ROADMAP.md` and `CHANGELOG.md` are also canonical.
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
